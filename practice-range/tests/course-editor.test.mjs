import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, mkdtemp, writeFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import vm from "node:vm";
import { outputText } from "../mods/practice-range/output.js";
import { courseCommand, enrollmentDirectory, newTaskProgress } from "../mods/practice-range/courses/service.mjs";
import { loadCourse } from "../mods/practice-range/courses/loader.mjs";

const viewSource = (await readFile(new URL("../mods/practice-range/main.js", import.meta.url), "utf8"))
  .replace(/^import .*;\r?\n/gm, "")
  .replace("export default class Syntax extends View", "globalThis.Syntax = class Syntax extends View");
const courseSource = (await readFile(new URL("../mods/practice-range/courses/panel.js", import.meta.url), "utf8"))
  .replace(/^import .*;\r?\n/gm, "")
  .replace("export class CoursePanel", "globalThis.CoursePanel = class CoursePanel");

function harness(editor) {
  const context = vm.createContext({ View: class {}, readingText() {}, checking: () => false, props: () => ({ practiceTab: true }),
    sharedStorage: () => ({ getItem: () => null, setItem() {} }),
    courseCommand: async (_action, request) => ({ course: { id: "course:test", contentVersion: "1" },
      file: `/answers/${request.taskId ?? "first"}/Exercise.cs`, enrollment: { activeTask: request.taskId ?? "first" } }),
  });
  vm.runInContext(viewSource, context);
  vm.runInContext(courseSource, context);
  const opened = [];
  const view = Object.create(context.Syntax.prototype);
  const courses = Object.create(context.CoursePanel.prototype);
  Object.assign(view, { courses, editor, screen: "courses", laidOut: true, setupCompleted: false, busy: "", error: "",
    automaticEditorStarted: true, cancelTutor() {}, updateOutput: async () => {},
    openEditor() { opened.push(this.editorTarget().file); this.automaticEditorStarted = true; },
  });
  Object.assign(courses, { host: view, page: "lesson", busy: "", error: "", data: null,
    profile: { configured: false, knownLanguages: [] }, knownInput: { value: () => "", set_value() {} },
    startWatch() {}, pause() {} });
  return { view, courses, opened, context, cx: { notify() {} } };
}

for (const editor of ["neovim", "vscode"]) test(`${editor} opens on entering course tasks and stays put during checks`, async () => {
  const { courses, opened, cx } = harness(editor);
  await courses.dispatch("task", { taskId: "first" }, cx);
  assert.deepEqual(opened, ["/answers/first/Exercise.cs"]);
  for (const action of ["check", "check-saved", "hint", "status"]) await courses.dispatch(action, {}, cx);
  assert.equal(opened.length, 1, "Checking, asking for help, and refreshing must not steal editor focus");
  await courses.dispatch("task", { taskId: "second" }, cx);
  assert.equal(opened.at(-1), "/answers/second/Exercise.cs");
  await courses.dispatch("open", {}, cx);
  assert.equal(opened.length, 2, "Reading a lesson must not open an editor");
  await courses.dispatch("task", { taskId: "second" }, cx);
  assert.equal(opened.length, 3, "Returning to an exercise opens its editor again");
});

test("reading hides Neovim and the next exercise reuses its existing session", async () => {
  const { view, courses, context, cx } = harness("neovim");
  const panel = { pane: "course-panel", zoomed: false };
  const editor = { pane: "course-editor", terminal: "existing-nvim" };
  const commands = [], files = [], jobs = [];
  context.appCommand = async (command, args) => {
    commands.push({ command, args });
    assert.equal(command, "pane.zoom", "Visibility changes must not close or kill Neovim");
    panel.zoomed = !panel.zoomed;
  };
  context.reuseNeovim = async (server, file) => { assert.equal(server, "existing-server"); files.push(file); return true; };
  context.neovimCommands = async () => true;
  context.neovimPanelKeyCommands = () => [];
  context.run = () => {};
  Object.assign(view, { ownPane: () => panel, editorPane: () => editor, server: "existing-server", layout: { side: "right" },
    openEditor: context.Syntax.prototype.openEditor });
  cx.spawn = callback => jobs.push(callback(cx));
  courses.page = "lesson";
  view.syncCourseEditor(cx);
  await Promise.all(jobs.splice(0));
  assert.equal(panel.zoomed, true);
  view.syncCourseEditor(cx);
  assert.equal(commands.length, 1, "Repeated reading renders must not toggle visibility");

  await courses.dispatch("task", { taskId: "first" }, cx);
  await Promise.all(jobs.splice(0));
  assert.equal(panel.zoomed, false);
  assert.deepEqual(files, ["/answers/first/Exercise.cs"]);
  await courses.dispatch("task", { taskId: "second" }, cx);
  await Promise.all(jobs.splice(0));
  assert.deepEqual(files, ["/answers/first/Exercise.cs", "/answers/second/Exercise.cs"]);
  assert.equal(commands.length, 2, "Consecutive exercises must keep the existing split");
});

test("course editor opening waits for the pane and requires a configured editor and file", async () => {
  const { view, courses, opened, cx } = harness("neovim");
  view.laidOut = false;
  await courses.dispatch("task", {}, cx);
  assert.equal(opened.length, 0);
  view.laidOut = true;
  view.startAutomaticEditor(cx);
  assert.equal(opened.length, 1);
  view.automaticEditorStarted = false;
  view.editor = null;
  view.startAutomaticEditor(cx);
  assert.equal(opened.length, 1);
  view.editor = "neovim";
  courses.data.file = null;
  view.startAutomaticEditor(cx);
  assert.equal(opened.length, 1);
});

test("a successful course update refreshes catalog versions before returning to the list", async () => {
  const { courses, context, cx } = harness("neovim");
  const old = { id: "course:test", enrolledVersion: "1", contentVersion: "2", versions: ["1"] };
  const current = { ...old, enrolledVersion: "2", versions: ["1", "2"] };
  courses.catalog = [old];
  courses.page = "catalog";
  context.courseCommand = async action => {
    if (action === "update-version") return { migrated: { courseId: old.id, contentVersion: "2" } };
    if (action === "list") return { courses: [current] };
    return { course: { id: old.id, contentVersion: "2" }, enrollment: {} };
  };
  await courses.dispatch("update-version", { courseId: old.id, contentVersion: "1", to: "2" }, cx);
  assert.equal(courses.error, "");
  assert.equal(courses.page, "modules");
  assert.equal(courses.data.course.contentVersion, "2");
  assert.equal(courses.catalog[0].enrolledVersion, "2");
  assert.deepEqual(courses.catalog[0].versions, ["1", "2"]);
  courses.back(cx);
  assert.equal(courses.page, "catalog");
  assert.equal(courses.catalog[0], current, "Back must show the refreshed summary, without its update button");
});

test("the Neovim output pane displays an ungraded starter run", async () => {
  const { view, courses, context } = harness("neovim");
  const rendered = [];
  Object.assign(context, {
    outputText,
    neovimOutputCommands: (_visible, text) => [text],
    neovimCommands: async (_server, commands) => rendered.push(...commands),
  });
  Object.assign(view, { server: "editor-server", layout: { output: true } });
  courses.page = "task";
  courses.data = { enrollment: { activeTask: "steps", tasks: { steps: { previewResult: {
    title: "Some cases need a correction", fixtures: [{ id: "morning", title: "Printed output", details: ["6000\n6000"] }],
  } } } } };
  await context.Syntax.prototype.updateOutput.call(view);
  assert.match(rendered[0], /6000\n6000/);
  assert.doesNotMatch(rendered[0], /Save your file/);
});

function lessonHarness(steps, tasks, current = 0) {
  const h = harness("neovim"), calls = [], jobs = [];
  const lesson = { id: "values", steps };
  h.courses.page = "lesson";
  h.courses.data = { course: { lessons: [lesson] }, enrollment: { position: { moduleId: "values", step: current }, tasks } };
  h.courses.dispatch = async (action, request) => { calls.push({ action, ...request }); };
  h.courses.run = (action, request) => calls.push({ action, ...request });
  h.cx.spawn = callback => jobs.push(callback(h.cx));
  return { ...h, calls, jobs };
}

test("Continue skips the completed two-exercise launch page and reaches the next unfinished exercise", async () => {
  const h = lessonHarness([
    { kind: "modification", task: "walk" },
    { kind: "independent", tasks: ["bill", "weather"] },
    { kind: "debugging", task: "money" },
  ], { walk: { passes: 1 }, bill: { passes: 1 }, weather: { passes: 1 } });
  h.courses.advance(1, h.cx);
  await Promise.all(h.jobs);
  assert.deepEqual(h.calls, [
    { action: "seen", moduleId: "values", step: 0 },
    { action: "seen", moduleId: "values", step: 1 },
    { action: "open", moduleId: "values", step: 2 },
  ]);
});

test("unfinished tasks and teaching steps remain in the lesson flow", async () => {
  for (const step of [
    { kind: "independent", tasks: ["bill", "unfinished"] },
    { kind: "prediction", task: "bill" },
    { kind: "independent", task: "bill", questions: ["prediction"] },
    { kind: "modification", task: "bill", example: "new-example" },
    { kind: "debugging", task: "bill", examples: ["new-example"] },
  ]) {
    const h = lessonHarness([{}, step, {}], { bill: { passes: 1 } });
    h.courses.advance(1, h.cx);
    await Promise.all(h.jobs);
    assert.deepEqual(h.calls, [
      { action: "seen", moduleId: "values", step: 0 },
      { action: "open", moduleId: "values", step: 1 },
    ]);
  }
});

test("Previous skips a completed exercise page to reach earlier teaching material", async () => {
  const h = lessonHarness([{}, { kind: "independent", task: "bill" }, {}], { bill: { passes: 1 } }, 2);
  h.courses.advance(-1, h.cx);
  await Promise.all(h.jobs);
  assert.deepEqual(h.calls, [{ action: "open", moduleId: "values", step: 0 }]);
});

test("completed exercise pages at the end finish the module without reopening them", async () => {
  const h = lessonHarness([{}, { kind: "independent", task: "bill" }], { bill: { passes: 1 } });
  h.courses.advance(1, h.cx);
  await Promise.all(h.jobs);
  assert.deepEqual(h.calls, [
    { action: "seen", moduleId: "values", step: 0 },
    { action: "seen", moduleId: "values", step: 1 },
  ]);
  assert.equal(h.courses.page, "modules");
});

test("returning from the final passed exercise finishes the module without a redundant launch page", async () => {
  const h = lessonHarness([{}, { kind: "debugging", task: "money" }], { money: { passes: 1 } }, 1);
  h.courses.page = "task";
  h.courses.back(h.cx);
  await Promise.all(h.jobs);
  assert.deepEqual(h.calls, [{ action: "seen", moduleId: "values", step: 1 }]);
  assert.equal(h.courses.page, "modules");
});

test("returning from a passed exercise continues to unread teaching material", async () => {
  const h = lessonHarness([{ kind: "modification", task: "walk" }, { kind: "explanation", text: "New material" }], { walk: { passes: 1 } });
  h.courses.page = "task";
  h.courses.back(h.cx);
  await Promise.all(h.jobs);
  assert.deepEqual(h.calls, [
    { action: "seen", moduleId: "values", step: 0 },
    { action: "open", moduleId: "values", step: 1 },
  ]);
});

test("returning from an unfinished exercise still shows its launch page", async () => {
  const h = lessonHarness([{ kind: "debugging", task: "money" }], { money: { passes: 0 } });
  h.courses.page = "task";
  h.courses.back(h.cx);
  await Promise.all(h.jobs);
  assert.deepEqual(h.calls, [{ action: "open", moduleId: "values", step: 0 }]);
});

for (const action of ["open", "status"]) test(`${action} skips the saved completed final C# step using the real course service`, async t => {
  const root = await mkdtemp(join(tmpdir(), "practice-completed-lesson-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const courseId = "course:cs-foundations", moduleId = `${courseId}/module/values`;
  const pack = await loadCourse(courseId);
  const lesson = pack.lessons.find(lesson => lesson.id === moduleId), step = lesson.steps.length - 1;
  const state = await courseCommand(root, "enroll", { courseId });
  state.enrollment.position = { moduleId, step };
  state.enrollment.modules[moduleId] = { seen: Array.from({ length: step }, (_, index) => index), questions: {} };
  for (const task of lesson.tasks) state.enrollment.tasks[task.id] = { ...newTaskProgress(), attempts: 1, passes: 1, independentPasses: 1 };
  await writeFile(join(enrollmentDirectory(root, pack), "enrollment.json"), JSON.stringify(state.enrollment));
  const h = harness("neovim");
  h.context.courseCommand = (next, request) => courseCommand(root, next, request);
  h.courses.page = "lesson";
  h.courses.data = state;
  await h.courses.dispatch(action, { moduleId, step }, h.cx);
  assert.equal(h.courses.error, "");
  assert.equal(h.courses.page, "modules", "A completed final task must not open its launch page again");
  const saved = await courseCommand(root, "status", { courseId });
  assert.ok(saved.enrollment.modules[moduleId].seen.includes(step));
  assert.equal(saved.enrollment.tasks[lesson.tasks[0].id].passes, 1);
});
