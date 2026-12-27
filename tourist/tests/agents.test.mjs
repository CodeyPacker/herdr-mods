// Run with: node --experimental-vm-modules --test tourist/tests/*.test.mjs
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import test from "node:test";
import * as constants from "../mods/tourist/constants.js";

const source = await readFile(new URL("../mods/tourist/agent.js", import.meta.url), "utf8");
const DAY = 24 * 60 * 60 * 1000;

/** Loads agent.js on a fake Windows. `installed` is what its PowerShell lookup prints. */
async function load(installed, storage = new Map()) {
  const app = { installed, storage, now: 1_000_000, lookups: [], reply: "" };
  const localStorage = {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key),
  };
  const context = vm.createContext({ localStorage, Date: { now: () => app.now } });
  const herdr = {
    window: () => ({ platform: "windows" }), appHome: () => "/app",
    exec: async (_exe, args, { on }) => {
      if (args.at(-1).includes("Get-Command")) app.lookups.push(on);
      return { code: 0, stdout: app.installed };
    },
    hc: async args => ({ code: 0, stdout: JSON.stringify(args[0] === "run" ? { address: "job" } : { ended: true }) }),
    readTextFile: async path => path.endsWith(".out.json") ? app.reply : "", writeTextFile: async () => {},
  };
  const fakes = { herdr, "fs/promises": { mkdir: async () => {}, unlink: async () => {} }, "./constants.js": constants };
  const module = new vm.SourceTextModule(source, { context });
  await module.link(specifier => {
    const values = fakes[specifier];
    return new vm.SyntheticModule(Object.keys(values), function () {
      for (const [name, value] of Object.entries(values)) this.setExport(name, value);
    }, { context });
  });
  await module.evaluate();
  return Object.assign(app, module.namespace);
}

test("the installed agents are looked up once a day for each machine, even after a restart", async () => {
  const app = await load("claude.exe\r\ncodex.cmd\r\n");
  assert.deepEqual([...(await app.findAgents(null)).agents], ["claude", "codex"]);
  await app.findAgents(null);
  await app.findAgents("devbox");
  await app.findAgents("devbox");
  assert.deepEqual(app.lookups, [null, "devbox"]);

  const restarted = await load("claude.exe\r\n", app.storage);
  restarted.now += DAY - 1;
  assert.deepEqual([...(await restarted.findAgents(null)).agents], ["claude", "codex"]);
  assert.equal(restarted.lookups.length, 0);
  restarted.now += 1;
  assert.deepEqual([...(await restarted.findAgents(null)).agents], ["claude"]);
  assert.equal(restarted.lookups.length, 1);
});

test("the last picked agent is still used when the agents are remembered", async () => {
  const app = await load("claude.exe\r\ncodex.cmd\r\n");
  assert.equal((await app.findAgents(null)).agent, "claude");
  app.rememberAgent("codex");
  assert.equal((await app.findAgents(null)).agent, "codex");
  assert.equal(app.lookups.length, 1);
});

test("finding no agent is not remembered", async () => {
  const app = await load("");
  assert.equal((await app.findAgents(null)).agent, null);
  app.installed = "claude.exe\r\n";
  assert.equal((await app.findAgents(null)).agent, "claude");
});

test("an agent that returns nothing is looked up again, and one that answers is not", async () => {
  const app = await load("claude.exe\r\n");
  await app.findAgents(null);
  app.reply = JSON.stringify({ result: "Hello", session_id: "s" });
  assert.equal(await new app.AgentSession("claude", "/repo").ask("Hi"), "Hello");
  await app.findAgents(null);
  assert.equal(app.lookups.length, 1);
  app.reply = "";
  await assert.rejects(new app.AgentSession("claude", "/repo").ask("Hi"));
  await app.findAgents(null);
  assert.equal(app.lookups.length, 2);
});
