import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadCourse, taskFor } from "../mods/practice-range/courses/loader.mjs";
import { checkTask, courseCommand } from "../mods/practice-range/courses/service.mjs";
import { outputText } from "../mods/practice-range/output.js";

test("a statements task's actual output reaches the terminal on success and failure", async t => {
  const root = await mkdtemp(join(tmpdir(), "practice-csharp-output-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const pack = await loadCourse("course:cs-foundations");
  const { task } = taskFor(pack, "course:cs-foundations/task/shape-order");
  const passed = await checkTask(root, pack, task, task.solution);
  assert.equal(passed.passed, true, JSON.stringify(passed));
  assert.match(outputText(passed), /All cases passed/);
  assert.match(outputText(passed), /Your code printed:\nTotal: 6/);

  const failed = await checkTask(root, pack, task, 'Console.WriteLine("My actual output");');
  assert.equal(failed.passed, false);
  assert.match(outputText(failed), /My actual output/);
  assert.equal(outputText(failed).split("My actual output").length - 1, task.fixtures.length, "Each failed case reports the captured output once");
  assert.doesNotMatch(outputText(failed), /Your code printed:/);
  assert.doesNotMatch(outputText(failed), /Your code printed:\nTotal/);

  const thrown = await checkTask(root, pack, task, 'Console.WriteLine("Before error"); throw new InvalidOperationException("Stopped here");');
  assert.equal(thrown.passed, false);
  assert.match(outputText(thrown), /Stopped here/);
  assert.match(outputText(thrown), /Your code printed:\nBefore error/);
});

test("saving the unchanged starter shows its compiler error without recording an attempt", { timeout: 120000 }, async t => {
  const root = await mkdtemp(join(tmpdir(), "practice-csharp-starter-output-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const request = { courseId: "course:cs-foundations", taskId: "course:cs-foundations/task/shape-order" };
  const run = action => courseCommand(root, action, request);
  await run("enroll");
  await run("task");
  let state = await run("check-saved");
  const progress = state.enrollment.tasks[request.taskId];
  assert.match(outputText(progress.previewResult), /CS0841/);
  assert.equal(progress.attempts, 0);
  assert.deepEqual(progress.history, []);
  assert.equal(progress.result, undefined);
  const preview = structuredClone(progress.previewResult);
  state = await run("check-saved");
  assert.deepEqual(state.enrollment.tasks[request.taskId].previewResult, preview);
  assert.equal(state.enrollment.tasks[request.taskId].attempts, 0);
  state = await run("check");
  assert.equal(state.enrollment.tasks[request.taskId].attempts, 1);
  assert.equal(state.enrollment.tasks[request.taskId].previewResult, null);
  await run("reset");
  state = await run("check-saved");
  assert.match(outputText(state.enrollment.tasks[request.taskId].previewResult), /CS0841/);
  assert.equal(state.enrollment.tasks[request.taskId].attempts, 1);
});
