import { mod, fake } from './support/mod.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const { BridgeSearch } = await mod('agent.js');

/** Fakes the search program. Returns the sessions each start of it was asked for. */
function fakeProgram(answer) {
  const starts = [];
  fake('herdr', { exec: async (_program, args) => {
    const sessions = JSON.parse(args[args.indexOf('--sessions') + 1]);
    starts.push(sessions.map(s => s.session));
    await new Promise(resolve => setImmediate(resolve));
    return answer(sessions);
  } });
  return starts;
}
const portOf = ({ session }) => ({ port: Number(session) });
const found = sessions => ({ code: 0, stdout: JSON.stringify(sessions.map(portOf)), stderr: '' });

test('chats that look for their bridge together share one program, and each gets its own answer', async () => {
  const starts = fakeProgram(found);
  const search = new BridgeSearch();
  const ids = Array.from({ length: 10 }, (_, i) => String(i));
  const answers = await Promise.all(ids.map(id => search.find('claude', id)));
  assert.deepEqual(answers.map(a => a.port), ids.map(Number));
  assert.equal(starts.length, 2, 'the first chat, then everyone who asked meanwhile');
  assert.equal((await search.find('codex', '42')).port, 42, 'a later search still runs');
});

test('a very long list is split between programs', async () => {
  const starts = fakeProgram(found);
  const search = new BridgeSearch();
  await Promise.all(Array.from({ length: 450 }, (_, i) => search.find('claude', String(i))));
  assert.ok(starts.every(s => s.length <= 200));
  assert.equal(starts.flat().length, 450);
});

test('a failed search finds nothing, and one that cannot start fails its chats but not the next search', async () => {
  const search = new BridgeSearch();
  fakeProgram(() => ({ code: 1, stdout: '', stderr: 'broken' }));
  assert.equal(await search.find('claude', '1'), null);
  fake('herdr', { exec: async () => { throw new Error('node is missing'); } });
  await assert.rejects(search.find('claude', '1'), /node is missing/);
  fakeProgram(found);
  assert.equal((await search.find('claude', '7')).port, 7);
});

/** A stand-in for a running bridge: it checks the token, then replays these events. Saves its file in `state`. */
async function runningBridge(t, state, chat, agent, events, marksEnd = true) {
  const server = createServer(sock => {
    sock.on('error', () => {});
    sock.once('data', data => {
      const hello = JSON.parse(data);
      assert.equal(hello.token, `token-${chat}`);
      if (marksEnd && hello.replayEnd) events = [...events, { type: 'replay_end' }];
      sock.write(events.map(ev => `${JSON.stringify(ev)}\n`).join(''));
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const { port } = server.address();
  await writeFile(join(state, `${chat}.json`), JSON.stringify({ port, agent, token: `token-${chat}` }));
  return port;
}

test('one search finds each running bridge, new or old, and skips stopped ones', async t => {
  const state = await mkdtemp(join(tmpdir(), 'hey-chat-search-'));
  t.after(() => rm(state, { recursive: true, force: true }));
  const current = await runningBridge(t, state, 'current', 'claude', [{ type: 'ready', session: null }, { type: 'session', id: 'one' }]);
  const older = await runningBridge(t, state, 'older', 'codex', [{ type: 'ready', session: 'two' }], false);
  await writeFile(join(state, 'stopped.json'), JSON.stringify({ port: 1, agent: 'claude' }));
  const wanted = [{ agent: 'claude', session: 'gone' }, { agent: 'codex', session: 'two' }, { agent: 'claude', session: 'one' }, { agent: 'codex', session: 'one' }];
  const script = fileURLToPath(new URL('../mods/hey-chat/bridge.mjs', import.meta.url));
  const { stdout } = await promisify(execFile)(process.execPath, [script, 'find', '--state', state, '--sessions', JSON.stringify(wanted)]);
  const answers = JSON.parse(stdout);
  assert.deepEqual(answers.map(a => a?.port ?? null), [null, older, current, null]);
  assert.equal(answers[2].file, join(state, 'current.json'), 'the pane reads the token from this file later');
});
