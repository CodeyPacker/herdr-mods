import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadCourse, taskFor } from "../mods/practice-range/courses/loader.mjs";
import { checkTask, courseCommand, enrollmentDirectory } from "../mods/practice-range/courses/service.mjs";
import { createHash } from "node:crypto";
import { courseSource, answerSource, checkingSource } from "../mods/practice-range/languages/csharp/source.mjs";
import { prepareWorkspace, runScratch } from "../mods/practice-range/languages/csharp/runner.mjs";

const pack = await loadCourse("course:cs-foundations");
const tasks = [...pack.lessons.flatMap(lesson => lesson.tasks), ...pack.readiness.map(group => group.task)];
const exercise = task => ({ ...task, declarations: task.fixtures[0].declarations });
async function folder(t) {
  const root = await mkdtemp(join(tmpdir(), "csharp-visible-inputs-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
}

test("all course and readiness exercises retain the learner's code when adding visible setup", () => {
  assert.equal(tasks.length, 67);
  for (const task of tasks) {
    assert.ok(task.starter.split("\n").some(line => line.trim() && !line.trim().startsWith("//")), `${task.id} needs a code starter`);
    for (const answer of [task.starter, task.solution, "// My unsaved approach\nint customValue = 42;\n"]) {
      const source = courseSource(exercise(task), answer);
      assert.equal(answerSource(source, task), answer, task.id);
      assert.doesNotMatch(source, /<\/?supplied>|Example inputs\. Checks also use different values\./);
      assert.equal(courseSource(exercise(task), source), source, `${task.id} must not duplicate setup`);
    }
  }
  const weather = taskFor(pack, "course:cs-foundations/task/values-shelf-label").task;
  const source = courseSource(exercise(weather), weather.starter);
  assert.match(source, /string cityName = "Oslo";/);
  assert.match(source, /int temperature = 3;/);
  assert.doesNotMatch(source, /using static Given|class Given/);
  assert.match(source, /string weatherLabel = "";/);
});

test("opening an existing answer adds the inputs without losing edits or leaving duplicate definitions", async t => {
  const root = await folder(t), file = join(root, "Exercise.cs");
  const task = taskFor(pack, "course:cs-foundations/task/values-share-hours").task;
  const answer = "// My calculation\ndouble shareDollars = billDollars * 1.0 / personCount;\n";
  await writeFile(file, answer);
  await writeFile(join(root, "Supplied.cs"), task.fixtures[0].declarations);
  await prepareWorkspace(file, { major: 8 }, exercise(task));
  const first = await readFile(file, "utf8");
  assert.match(first, /int billDollars = 7;[\s\S]*int personCount = 2;/);
  assert.equal(answerSource(first, task), answer);
  assert.doesNotMatch(await readFile(join(root, "Supplied.cs"), "utf8"), /billDollars|personCount/);
  await prepareWorkspace(file, { major: 8 }, exercise(task));
  assert.equal(await readFile(file, "utf8"), first);
});

test("the complete visible files for all 67 reference answers compile together", { timeout: 120000 }, async t => {
  const root = await folder(t);
  const code = tasks.map((task, index) => {
    let source = courseSource(exercise(task), task.solution);
    if (task.mode === "statements") source = `public static class Example { public static void Run() {\n${source}\n} }`;
    return `namespace Exercise${index} {\n${source}\n}`;
  }).join("\n");
  const result = await runScratch(root, `Console.WriteLine("All exercise files compile.");\n${code}`);
  assert.equal(result.passed, true, JSON.stringify(result));
});

test("checks replace visible sample values with every test case and still reject incorrect division", { timeout: 120000 }, async t => {
  const root = await folder(t);
  const task = taskFor(pack, "course:cs-foundations/task/values-share-hours").task;
  const source = courseSource(exercise(task), task.solution).replace("int billDollars = 7;", "int billDollars = 999;");
  const result = await checkTask(root, pack, task, source);
  assert.equal(result.passed, true, JSON.stringify(result));
  assert.equal(result.fixtures.length, 3);
  const wrong = courseSource(exercise(task), "double shareDollars = billDollars / personCount;\n");
  assert.equal((await checkTask(root, pack, task, wrong)).passed, false);
});

test("compiler line numbers continue to match the visible answer file", () => {
  const task = taskFor(pack, "course:cs-foundations/task/values-share-hours").task;
  const source = courseSource(exercise(task), "double shareDollars = missing;\n");
  const { source: generated } = checkingSource(exercise(task), source);
  const answer = generated.split('#line 1 "Exercise.cs"\n')[1].split("\n#line default")[0];
  assert.equal(answer.indexOf("double shareDollars"), answerSource(source, task, true).indexOf("double shareDollars"));
  assert.equal(answer.split("\n").findIndex(line => line.includes("missing")), source.split("\n").findIndex(line => line.includes("missing")));
});

test("reopening a marked answer removes generated comments and keeps the learner's calculation", async t => {
  const root = await folder(t), file = join(root, "Exercise.cs");
  const task = taskFor(pack, "course:cs-foundations/task/values-share-hours").task;
  const old = "// <supplied>\n// Example inputs. Checks also use different values.\nint billDollars = 7;\nint personCount = 2;\n// </supplied>\n// Replace 0 with the calculation using billDollars and personCount.\ndouble shareDollars = billDollars * 1.0 / personCount;\n";
  await writeFile(file, old);
  await prepareWorkspace(file, { major: 8 }, exercise(task));
  assert.equal(await readFile(file, "utf8"), "int billDollars = 7;\nint personCount = 2;\n\ndouble shareDollars = billDollars * 1.0 / personCount;\n");
});

test("formatting, changed sample values, and comments do not require visible markers", () => {
  for (const task of tasks) {
    const source = courseSource(exercise(task), task.solution);
    const formatted = source.replaceAll("{\n", "{  \n").replaceAll("\n", "\r\n");
    assert.equal(answerSource(formatted, task), task.solution.replaceAll("{\n", "{  \n").replaceAll("\n", "\r\n"), task.id);
    assert.equal(courseSource(exercise(task), formatted), formatted, task.id);
  }
  const task = taskFor(pack, "course:cs-foundations/task/values-shelf-label").task;
  const source = courseSource(exercise(task), task.solution).replace('string cityName = "Oslo";', 'string cityName = "A; // B";');
  assert.equal(answerSource(source, task), task.solution);
});

test("removing old generated comments does not record another attempt or clear the result", async t => {
  const root = await folder(t), taskId = "course:cs-foundations/task/values-share-hours";
  const request = { courseId: pack.id, taskId };
  await courseCommand(root, "enroll", request);
  const state = await courseCommand(root, "task", request);
  const body = "// Replace 0 with the calculation using billDollars and personCount.\ndouble shareDollars = billDollars * 1.0 / personCount;\n";
  const hash = createHash("sha256").update(body).digest("hex");
  const progress = state.enrollment.tasks[taskId];
  Object.assign(progress, { attempts: 1, passes: 1, independentPasses: 1, checkedHash: hash, result: { passed: true, sourceHash: hash } });
  await writeFile(join(enrollmentDirectory(root, pack), "enrollment.json"), JSON.stringify(state.enrollment));
  await writeFile(state.file, `// <supplied>\n// Example inputs. Checks also use different values.\nint billDollars = 7;\nint personCount = 2;\n// </supplied>\n${body}`);
  await courseCommand(root, "task", request);
  const after = await courseCommand(root, "check-saved", request);
  assert.equal(after.enrollment.tasks[taskId].attempts, 1);
  assert.equal(after.enrollment.tasks[taskId].result.passed, true);
  assert.equal(after.enrollment.tasks[taskId].checkedHash, after.sourceHash);
  assert.doesNotMatch(await readFile(state.file, "utf8"), /<supplied>|Example inputs|Replace 0/);
});
