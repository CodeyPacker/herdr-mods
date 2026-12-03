import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { courseCommand } from "../mods/practice-range/courses/service.mjs";
import { loadCourse, listCourses, taskFor } from "../mods/practice-range/courses/loader.mjs";
import { canMigrate, migrateState } from "../mods/practice-range/courses/migrate.mjs";
import { courseSource } from "../mods/practice-range/languages/csharp/source.mjs";

const courseId = "course:cs-foundations", moduleId = `${courseId}/module/types`;
/** Compiler errors from building the editor project in a folder, or "" when it builds. */
function editorBuild(folder) {
  const result = spawnSync("dotnet", ["build", "Practice.csproj", "--nologo", "--verbosity", "quiet"], { cwd: folder, encoding: "utf8", timeout: 120000 });
  return result.status === 0 ? "" : [...new Set((result.stdout + result.stderr).match(/error \w+: [^\[\r\n]*/g) ?? ["build failed"])].join("\n");
}

test("the C# course pack is complete, registered and written for programmers new to object-oriented programming", async () => {
  const pack = await loadCourse(courseId);
  assert.equal(pack.languageId, "csharp");
  assert.equal(pack.preview, true);
  assert.equal(pack.title, "C#");
  assert.deepEqual(pack.audience, ["Already programs, new to object-oriented programming"]);
  assert.equal(pack.modules.length, 22);
  assert.ok(pack.modules.every(entry => entry.status === "available"));
  assert.equal(pack.lessons.length, 22);
  const tasks = pack.lessons.flatMap(lesson => lesson.tasks);
  assert.equal(tasks.length, 48);
  assert.equal(pack.readiness.length, 4);
  // D11: no project and no capstone.
  assert.equal(pack.project, undefined);
  for (const task of [...tasks, ...pack.readiness.map(group => group.task)]) {
    assert.ok(["statements", "members", "types"].includes(task.mode), task.id);
    assert.equal(task.checkLabels.length, task.checks.length, `${task.id} needs a plain label for every check`);
    assert.equal(task.workspace, undefined, `${task.id} must be a single-file task`);
    assert.equal(task.typeChecks, undefined);
  }
  // The course teaches C# on its own terms. Learner-facing text does not lean on another language.
  const text = JSON.stringify({ lessons: pack.lessons.map(({ intro, steps, questions, tasks }) => ({ intro, steps, questions,
    tasks: tasks.map(({ title, prompt, hints, feedback, checkLabels }) => ({ title, prompt, hints, feedback, checkLabels })) })),
    readiness: pack.readiness.map(({ task }) => [task.prompt, task.hints, task.feedback]) });
  assert.doesNotMatch(text, /TypeScript|JavaScript|Python|\bJava\b|another language|other languages/i);
  assert.doesNotMatch(text, /tracker|task board/i, "D11: no task tracker theme");
  const summary = (await listCourses()).find(course => course.id === courseId);
  assert.deepEqual([summary.languageId, summary.available, summary.total], ["csharp", 22, 22]);
});

test("the 1.x C# course starts fresh and keeps earlier versions loadable", async () => {
  const previous = await loadCourse(courseId, "0.5.4-preview.1");
  const current = await loadCourse(courseId);
  assert.equal(current.contentVersion, "1.1.0-preview.1");
  assert.equal(previous.modules.length, 19);
  assert.equal(canMigrate(previous, current), false, "The redesigned course has no progress mapping from earlier versions");
  assert.deepEqual(current.readiness.find(group => group.id === "R4").modules,
    ["exceptions", "generics", "async"].map(key => `${courseId}/module/${key}`));
});

test("the C# course keeps prerequisites, task placement and assessments connected", async () => {
  const pack = await loadCourse(courseId);
  const draft = JSON.parse(await readFile(new URL("../course-drafts/csharp/manifest.json", import.meta.url), "utf8"));
  const modules = new Map(pack.modules.map(module => [module.id, module]));
  const concepts = id => {
    const seen = new Set();
    const visit = moduleId => {
      for (const prerequisite of modules.get(moduleId).prerequisites) {
        if (seen.has(prerequisite)) continue;
        seen.add(prerequisite);
        visit(prerequisite);
      }
    };
    visit(id);
    return new Set([...seen].flatMap(moduleId => modules.get(moduleId).teaches));
  };
  for (const lesson of pack.lessons) {
    assert.ok(lesson.requires.every(concept => concepts(lesson.id).has(concept)), `${lesson.id} requires concepts taught by a prerequisite`);
    const referenced = new Set(lesson.steps.flatMap(step => [...(step.task ? [step.task] : []), ...(step.tasks ?? [])]));
    if (lesson.review?.task) referenced.add(lesson.review.task);
    for (const task of lesson.tasks) {
      const localId = task.id.slice(task.id.lastIndexOf("/task/") + 6);
      assert.ok(referenced.has(task.id) || referenced.has(localId), `${task.id} appears in a lesson step or review`);
    }
    const lessonTaskIds = new Set(lesson.tasks.map(task => task.id));
    const questionIds = new Set(lesson.questions.map(question => question.id));
    for (const outcome of lesson.outcomes) {
      const assessments = Array.isArray(outcome.assessment) ? outcome.assessment : [outcome.assessment];
      for (const assessment of assessments) {
        const localTaskId = assessment.slice(assessment.lastIndexOf("/task/") + 6);
        assert.ok(lessonTaskIds.has(assessment) || lessonTaskIds.has(`${courseId}/task/${assessment}`) ||
          lessonTaskIds.has(`${courseId}/task/${localTaskId}`) || questionIds.has(assessment),
        `${lesson.id} outcome ${outcome.id} assessment ${assessment} resolves in that lesson`);
      }
    }
  }
  const moduleIds = new Set(pack.modules.map(module => module.id));
  const taskIds = new Set(pack.lessons.flatMap(lesson => lesson.tasks.map(task => task.id)));
  for (const outcome of draft.outcomes) {
    const assessments = Array.isArray(outcome.assessment) ? outcome.assessment : [outcome.assessment];
    for (const assessment of assessments) assert.ok(moduleIds.has(assessment) || taskIds.has(assessment), `${outcome.id} assessment ${assessment} resolves`);
  }
  const order = pack.modules.map(module => module.id);
  const position = key => order.indexOf(`${courseId}/module/${key}`);
  assert.ok(position("delegates") < position("linq"));
  assert.ok(position("delegates") < position("async"));
  assert.ok(position("records") < position("nulls"));
  assert.equal(position("shape"), 0);
  assert.equal(position("async"), order.length - 1);
  // The object-oriented concept modules come before the C# detail they prepare for.
  assert.ok(position("objects") < position("classes"));
  assert.ok(position("classes") < position("encapsulation"));
  assert.ok(position("encapsulation") < position("construction"));
  assert.ok(position("construction") < position("statics"));
  assert.ok(position("interfaces") < position("base-classes"));
  assert.ok(position("base-classes") < position("inheritance"));
  assert.ok(position("inheritance") < position("design"));
});

test("the 1.1 C# course accepts 1.0 progress and adds object-oriented modules no test can skip", async () => {
  const previous = await loadCourse(courseId, "1.0.2-preview.1");
  const current = await loadCourse(courseId);
  assert.equal(previous.modules.length, 15);
  assert.equal(canMigrate(previous, current), true);
  const kept = `${courseId}/task/classes-book`;
  const passed = { attempts: 2, passes: 1, independentPasses: 1, history: [{ passed: true }], result: { passed: true } };
  const state = { contentVersion: previous.contentVersion, tasks: { [kept]: structuredClone(passed) }, modules: {} };
  const next = migrateState(state, previous, current, 45);
  assert.deepEqual(next.tasks[kept], passed);
  const added = ["objects", "encapsulation", "construction", "statics", "interfaces", "base-classes", "design"];
  const addedTasks = current.lessons.filter(lesson => added.some(key => lesson.id.endsWith(`/module/${key}`))).flatMap(lesson => lesson.tasks.map(task => task.id));
  assert.equal(addedTasks.length, 19);
  for (const id of addedTasks) assert.equal(next.tasks[id], undefined, `${id} starts without completion evidence`);
  const skippable = new Set(current.readiness.flatMap(group => group.modules));
  for (const key of added) assert.equal(skippable.has(`${courseId}/module/${key}`), false, key);
  // Every 1.0 lesson is unchanged, so saved positions and answers stay valid.
  for (const lesson of previous.lessons) assert.deepEqual(current.lessons.find(item => item.id === lesson.id), lesson, lesson.id);
});

test("a C# course runs examples and checks a saved answer against every case", { timeout: 240000 }, async t => {
  const root = await mkdtemp(join(tmpdir(), "practice-course-csharp-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const pack = await loadCourse(courseId);
  const run = (action, value = {}) => courseCommand(root, action, { courseId, ...value });
  // Find steps by what they hold, so removing a step elsewhere in a module does not move these.
  const stepWith = (module, id) => pack.lessons.find(lesson => lesson.id === module).steps
    .findIndex(step => step.task === id || step.tasks?.includes(id) || step.questions?.includes(id));
  await run("enroll");
  await run("open", { moduleId, step: stepWith(moduleId, "predict-numbers") });
  let state = await run("question", { moduleId, questionId: "predict-numbers", choice: 0 });
  assert.equal(state.enrollment.modules[moduleId].questions["predict-numbers"].correct, true);

  state = await run("example", { moduleId, exampleId: "numbers" });
  assert.equal(state.enrollment.modules[moduleId].examples.numbers.passed, true);
  assert.match(state.enrollment.modules[moduleId].examples.numbers.details.join("\n"), /3\n-3\n-1\n2\nTrue/);
  state = await run("example", { moduleId, exampleId: "decimal-literal" });
  assert.equal(state.enrollment.modules[moduleId].examples["decimal-literal"].passed, true);
  assert.match(state.enrollment.modules[moduleId].examples["decimal-literal"].details.join("\n"), /CS0664/);
  assert.deepEqual(state.enrollment.tasks, {}, "Examples and questions are not coding evidence");

  // A statements task with three supplied cases.
  const taskId = `${courseId}/task/types-share`, { task } = taskFor(pack, taskId);
  await run("open", { moduleId, step: stepWith(moduleId, taskId) });
  state = await run("task", { taskId });
  assert.match(state.file, /Exercise\.cs$/);
  assert.match(await readFile(state.file, "utf8"), /int billDollars = 7;[\s\S]*int personCount = 2;/);
  assert.doesNotMatch(state.file, /%/, "MSBuild misreads % in a path, which would break the C# editor project beside the answer");
  state = await run("check-saved", { taskId });
  assert.equal(state.enrollment.tasks[taskId].attempts, 0, "An unchanged starter is not an attempt");
  assert.equal(state.enrollment.tasks[taskId].previewResult.fixtures.length, 3);
  await writeFile(state.file, "double shareDollars = billDollars / personCount;\n");
  state = await run("check", { taskId });
  let progress = state.enrollment.tasks[taskId];
  assert.equal(progress.result.passed, false);
  assert.match(JSON.stringify(progress.result), /Case odd/);
  assert.match(JSON.stringify(progress.result), /Check 1 failed: `shareDollars` must be bill divided by people/, "A failed check shows its plain label");
  await writeFile(state.file, courseSource({ ...task, declarations: task.fixtures[0].declarations }, task.solution));
  state = await run("check", { taskId });
  progress = state.enrollment.tasks[taskId];
  assert.equal(progress.result.passed, true);
  assert.equal(progress.result.fixtures.length, 3);
  assert.equal(progress.attempts, 2);
  // The editor project beside the answer knows the supplied values, so an editor reports no false errors.
  assert.equal(editorBuild(dirname(state.file)), "", "A correct statements answer must build in the editor project");

  // A members task that uses supplied record types.
  const laneId = `${courseId}/task/patterns-lane`;
  await run("open", { moduleId: `${courseId}/module/patterns`, step: stepWith(`${courseId}/module/patterns`, laneId) });
  state = await run("task", { taskId: laneId });
  assert.match(await readFile(state.file, "utf8"), /public record Order[\s\S]*public static class Practice/);
  const lane = taskFor(pack, laneId).task;
  await writeFile(state.file, courseSource({ ...lane, declarations: lane.fixtures[0].declarations }, lane.solution));
  state = await run("check", { taskId: laneId });
  assert.equal(state.enrollment.tasks[laneId].result.passed, true);
  assert.equal(state.enrollment.tasks[laneId].independentPasses, 1);
  assert.equal(editorBuild(dirname(state.file)), "", "A correct members answer must build with its visible types and class wrapper");

  // A types task: the answer and the supplied base class build together in the editor project.
  const cardId = `${courseId}/task/inheritance-urgent-card`;
  await run("open", { moduleId: `${courseId}/module/inheritance`, step: stepWith(`${courseId}/module/inheritance`, cardId) });
  state = await run("task", { taskId: cardId });
  assert.match(await readFile(state.file, "utf8"), /public class Notice/);
  assert.doesNotMatch(await readFile(join(dirname(state.file), "Supplied.cs"), "utf8"), /class Notice/);
  assert.equal(editorBuild(dirname(state.file)), "", "A types starter must build in the editor project with its supplied base class");

  // The last module's task: two reads started together, with cancellation passed through.
  const parallelId = `${courseId}/task/async-parallel`, parallel = taskFor(pack, parallelId).task;
  await run("open", { moduleId: `${courseId}/module/async`, step: stepWith(`${courseId}/module/async`, parallelId) });
  state = await run("task", { taskId: parallelId });
  state = await run("check", { taskId: parallelId });
  assert.equal(state.enrollment.tasks[parallelId].result.passed, false, "The starter must not pass the last module's task");
  await writeFile(state.file, courseSource({ ...parallel, declarations: parallel.fixtures[0].declarations }, parallel.solution));
  state = await run("check", { taskId: parallelId });
  assert.equal(state.enrollment.tasks[parallelId].result.passed, true);
});
