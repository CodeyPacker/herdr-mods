// Talking to a chat's agent through its bridge (bridge.mjs).
//
// Each real chat has one bridge, a Node program in a hidden Herdr terminal that runs the agent
// and outlives the pane. The pane finds it by the file it writes, <appHome>/data/hey-chat/bridges/
// <chat>.json ({ port, pid, token }), starts one when there is none, and talks to it over a local
// socket: one JSON object per line each way, the first carrying the token. A pane that connects
// gets every event since the bridge started, so a reloaded pane rebuilds the chat from them.
import { exec, hc, readTextFile } from "herdr";
import net from "net";
import { bridgeArgs } from "./bridge-options.js";
import { dataDir, script } from "./common.js";

// Use the detected absolute runtime when the core predates a Node.js installation.
let nodeRuntime = "node";

/** How long after the last event or message a bridge is checked every few seconds for events the socket missed. */
const ACTIVE_MS = 2 * 60 * 1000;
/** A quiet bridge is checked on every nth tick instead. */
const QUIET_EVERY = 10;
/**
 * A bridge from before `replay_end` doesn't say when its replay is done. It counts as done once
 * nothing has arrived for this long, and at the latest SYNC_MAX_MS after connecting.
 */
const SYNC_QUIET_MS = 500, SYNC_MAX_MS = 5000;
/** How long a check for missed events may take before a Node program does it instead. */
const SNAPSHOT_MS = 3000;

/** The bridges' folder. */
function bridgeDir() {
  return `${dataDir()}/bridges`;
}

/**
 * Runs one of the mod's Node programs. Resolves with its exit code, its JSON output (null when
 * there is none) and its trimmed stderr. A program that can't start counts as exit 1.
 * @param {string} name @param {string[]} args
 * @returns {Promise<{ code: number, out: any, stderr: string }>}
 */
async function runScript(name, args) {
  const r = await exec("node", [script(name), ...args]).catch((e) => ({ code: 1, stdout: "", stderr: String(e) }));
  let out = null;
  try { out = JSON.parse(r.stdout); } catch { /* no JSON */ }
  return { code: r.code, out, stderr: String(r.stderr ?? "").trim() };
}

/** Checks the runtime and each agent's sign-in without starting a conversation. */
export async function checkSetup() {
  try {
    const r = await exec("node", [script("setup.mjs")], { timeout: 15000 });
    if (r.code === 0) { const result = JSON.parse(r.stdout); nodeRuntime = result.executable || "node"; return result; }
  } catch { /* Node is missing or cannot run. */ }
  return { node: false, agents: {} };
}

/**
 * Bytes to text, line by line. A line ends at byte 10, which never sits inside a UTF-8
 * character, so a chunk that splits a character is held until its line is whole.
 */
class LineReader {
  constructor() { /** The start of a line whose end hasn't arrived yet. @type {Uint8Array[]} */ this.held = []; }

  /** @param {Uint8Array} bytes @returns {string[]} the complete lines */
  push(bytes) {
    if (!(bytes instanceof Uint8Array)) bytes = Uint8Array.from(bytes);
    const out = [];
    let start = 0;
    // Finding each newline with indexOf is far quicker in Herdr's engine than a loop over every byte.
    for (let end = bytes.indexOf(10); end !== -1; end = bytes.indexOf(10, start)) {
      const part = bytes.subarray(start, end);
      out.push(utf8(this.held.length ? join([...this.held, part]) : part));
      this.held = [];
      start = end + 1;
    }
    if (start < bytes.length) this.held.push(bytes.slice(start));
    return out;
  }
}

/** @param {Uint8Array[]} parts */
function join(parts) {
  const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { all.set(p, at); at += p.length; }
  return all;
}

/** @param {Uint8Array} bytes */
function utf8(bytes) {
  if (typeof TextDecoder !== "undefined") return new TextDecoder().decode(bytes);
  /** @type {string[]} */
  const pieces = [];
  let i = 0;
  while (i < bytes.length) {
    // A run of plain ASCII bytes becomes text in one call, a few thousand at a time.
    let run = i;
    while (run < bytes.length && bytes[run] < 0x80 && run - i < 4096) run++;
    if (run > i) { pieces.push(String.fromCharCode.apply(null, /** @type {any} */ (bytes.subarray(i, run)))); i = run; continue; }
    const b = bytes[i];
    let cp, n;
    if (b >= 0xf0) { cp = b & 0x07; n = 4; }
    else if (b >= 0xe0) { cp = b & 0x0f; n = 3; }
    else { cp = b & 0x1f; n = 2; }
    for (let k = 1; k < n; k++) cp = (cp << 6) | ((bytes[i + k] ?? 0) & 0x3f);
    pieces.push(String.fromCodePoint(cp));
    i += n;
  }
  return pieces.join("");
}

/** Where images a chat shows are copied (images.mjs). */
function imagesDir() {
  return `${dataDir()}/images`;
}

/**
 * Saves the clipboard's image for the message box (images.mjs paste), or the image file whose
 * path was pasted. @param {string | null} [file]
 * @returns {Promise<{ path: string, w: number, h: number } | { error: string }>}
 */
export async function pasteImage(file = null) {
  const r = await runScript("images.mjs", ["paste", "--dir", imagesDir(), ...(file ? ["--file", file] : [])]);
  return r.out ?? { error: r.stderr || "Couldn't paste the image." };
}

/**
 * Copies a dropped image file in for the message box (images.mjs file).
 * @param {string} file @returns {Promise<{ path: string, w: number, h: number } | { error: string }>}
 */
export async function imageFile(file) {
  const r = await runScript("images.mjs", ["file", "--dir", imagesDir(), "--file", file]);
  return r.out ?? { error: r.stderr || "Couldn't add the image." };
}

/** Copies a document into the app's saved attachments. */
export async function documentFile(file) {
  const r = await runScript("documents.mjs", ["file", "--dir", `${dataDir()}/files`, "--file", file]);
  return r.out ?? { error: r.stderr || "Couldn't add this file." };
}

/** Checks saved documents and their combined size before sending. */
export async function checkDocuments(files) {
  const r = await runScript("documents.mjs", ["check", "--dir", `${dataDir()}/files`, "--files", JSON.stringify(files)]);
  if (r.code !== 0 || r.out?.error) throw new Error(r.out?.error || r.stderr || "Couldn't read these attachments.");
}

/** Opens a saved attachment in its default app. */
export async function openDocument(path) {
  const r = await runScript("documents.mjs", ["open", "--dir", `${dataDir()}/files`, "--path", path]);
  if (r.code !== 0 || r.out?.error) throw new Error(r.out?.error || r.stderr || "Couldn't open this file.");
}

/** Linked chats use the same session discovery and normal chat view. */
export async function listLinkedChats() {
  const r = await runScript("chat-links.mjs", ["list", "--state", bridgeDir(), "--include-deleted", "true"]);
  if (r.code !== 0) throw new Error(r.out?.error || "Couldn't load linked chats.");
  return Array.isArray(r.out) ? r.out : [];
}

export async function detachLinkedChat(id) {
  const r = await runScript("chat-links.mjs", ["detach", "--state", bridgeDir(), "--chat", id]);
  if (r.code !== 0) throw new Error(r.out?.error || "Couldn't detach linked chats.");
}

/**
 * The skills an agent has loaded in a folder (skills.mjs), for the / menu.
 * @param {string} agent @param {string} cwd
 * @returns {Promise<{ name: string, description: string, path?: string }[]>}
 */
export async function listSkills(agent, cwd) {
  const r = await runScript("skills.mjs", ["--agent", agent, "--cwd", cwd]);
  return r.code === 0 && r.out ? r.out : [];
}

/** @param {string} agent @param {string} cwd @returns {Promise<{ id: string, name: string }[]>} */
export async function listModels(agent, cwd) {
  const r = await exec("node", [script("models.mjs"), agent, cwd]);
  if (r.code !== 0) throw new Error(r.stderr.trim() || "Couldn't load models.");
  return JSON.parse(r.stdout);
}

/**
 * Your existing Claude and Codex sessions, newest first (sessions.mjs list).
 * @returns {Promise<{ agent: string, session: string, cwd: string, file: string, title: string, last: string, lastFrom: string, updatedAt: number }[]>}
 */
export async function listSessions() {
  const r = await runScript("sessions.mjs", ["list"]);
  return r.code === 0 && r.out ? r.out : [];
}

/**
 * A session's full history as bridge events (sessions.mjs read). A positive `max` limits
 * it to that many user turns. With `before`, only events before that time are returned.
 * @param {string} agent @param {string} file @param {number} before @param {number} [max]
 * @returns {Promise<any[]>}
 */
export async function readSession(agent, file, before, max = 0) {
  const r = await runScript("sessions.mjs", ["read", "--agent", agent, "--file", file, "--before", String(before || 0), "--max", String(max), "--images", imagesDir()]);
  return r.code === 0 && r.out ? r.out : [];
}

/**
 * Removes a session for good (sessions.mjs delete): Claude's file and folder, or `codex delete --force`.
 * @param {string} agent @param {string} session @param {string | null} file
 * @returns {Promise<{ ok: boolean, message: string }>}
 */
export async function deleteSession(agent, session, file) {
  const r = await runScript("sessions.mjs", ["delete", "--agent", agent, "--session", session, ...(file ? ["--file", file] : [])]);
  return r.out ?? { ok: false, message: r.stderr || "Couldn't delete it." };
}

/**
 * Deletes a quick chat for good: stops each chat's bridge, deletes its session, then removes the
 * chat's folder (only one inside the quick chats folder). Runs as one Node program, so it finishes
 * even after the pane is gone. @param {any[]} chats @param {string} folder
 */
export function forgetQuick(chats, folder) {
  const list = chats.map((c) => ({ chat: c.id, agent: c.agent, session: c.session ?? null, file: c.file ?? null }));
  return exec("node", [script("sessions.mjs"), "forget", "--folder", folder, "--state", bridgeDir(), "--chats", JSON.stringify(list)]);
}

/** True when a bridge answers on that port. @param {number} port */
async function reachable(port) {
  try { const s = await net.connect("127.0.0.1", port); s.close(); return true; } catch { return false; }
}

/** How many sessions one search asks for. Many more could pass Windows' limit on a command's length. */
const SEARCH_MAX = 200;

/**
 * Finds running bridges by session (bridge.mjs find). Opening the pane looks for every chat at
 * once, and starting a program for each made that slow. So only one search runs at a time, and
 * the chats that ask meanwhile share the next one. Each view has its own.
 */
export class BridgeSearch {
  constructor() {
    /** @type {{ agent: string, session: string, resolve: (found: any) => void, reject: (error: unknown) => void }[]} */
    this.waiting = [];
    this.searching = false;
  }

  /** The session's running bridge (its file's contents and place), or null. @param {string} agent @param {string} session @returns {Promise<any>} */
  find(agent, session) {
    return new Promise((resolve, reject) => {
      this.waiting.push({ agent, session, resolve, reject });
      if (!this.searching) this.searchAll();
    });
  }

  /** Searches until no chat is waiting. */
  async searchAll() {
    this.searching = true;
    while (this.waiting.length) {
      const asked = this.waiting.splice(0, SEARCH_MAX);
      const sessions = asked.map(({ agent, session }) => ({ agent, session }));
      try {
        const r = await exec("node", [script("bridge.mjs"), "find", "--state", bridgeDir(), "--sessions", JSON.stringify(sessions)]);
        const found = r.code === 0 ? JSON.parse(r.stdout) : [];
        asked.forEach((a, i) => a.resolve(found[i] ?? null));
      } catch (error) {
        for (const a of asked) a.reject(error);
      }
    }
    this.searching = false;
  }
}

/**
 * One chat's link to its bridge.
 * `onEvent(ev, cx)` gets each bridge event, and `{ type: "synced" }` once the bridge has replayed
 * what came before. `onClose(cx)` runs when the link drops.
 */
export class Bridge {
  /**
   * @param {{ chat: string, agent: string, cwd: string, session: string | null, model?: string | null }} o
   * @param {(ev: any, cx: any) => void} onEvent @param {(cx: any) => void} onClose
   * @param {BridgeSearch} [search] shared by a view's chats
   */
  constructor(o, onEvent, onClose, search = new BridgeSearch()) {
    this.search = search;
    this.chat = o.chat; this.agent = o.agent; this.cwd = o.cwd; this.session = o.session;
    this.model = o.model ?? null;
    this.permissions = o.permissions ?? null;
    this.title = o.title ?? "";
    this.onEvent = onEvent; this.onClose = onClose;
    /** @type {import("net").Socket | null} */
    this.sock = null;
    this.closed = false;
    /** @type {number | null} */
    this.port = null;
    this.startedAt = 0;
    this.protocol = 1;
    /** The bridge's file and the token in it, which the bridge asks for first. @type {string | null} */
    this.file = null;
    /** @type {string | null} */
    this.token = null;
    this.received = 0;
    this.lastEventAt = 0;
    /** The last event after the replay: replayed old events don't make a chat active. */
    this.lastLiveAt = 0;
    this.lastWriteAt = 0;
    this.quietTicks = 0;
    this.catchUpBusy = false;
    this.watch = null;
    /** The first connection's replay has been passed on. */
    this.synced = false;
    this.connectedAt = 0;
    /** Counts the quiet checks, so a check knows whether a read came after it was armed. */
    this.reads = 0;
  }

  /** Says the replay is done, once. @param {any} cx */
  markSynced(cx) {
    if (this.synced) return;
    this.synced = true;
    this.onEvent({ type: "synced" }, cx);
    cx.notify();
  }

  /** For a bridge that doesn't send `replay_end`: marks the replay done once reads go quiet. @param {any} cx */
  waitForQuiet(cx) {
    if (this.synced) return;
    const read = ++this.reads;
    cx.timer.after(SYNC_QUIET_MS, (/** @type {any} */ cx) => {
      if (this.reads === read || Date.now() - this.connectedAt >= SYNC_MAX_MS) this.markSynced(cx);
    });
  }

  /**
   * True when this tick should look for missed events. A bridge that had an event or a message in
   * the last two minutes is checked on every tick. A quiet one is checked on every tenth.
   */
  dueForCatchUp() {
    if (Date.now() - Math.max(this.lastLiveAt, this.lastWriteAt) < ACTIVE_MS) { this.quietTicks = 0; return true; }
    return this.quietTicks++ % QUIET_EVERY === 0;
  }

  /**
   * The bridge's events after the first `after`, over a connection of their own. Rejects when the
   * bridge is too old to know snapshots, or when the connection stalls.
   * @param {any} cx @param {number} after @returns {Promise<{ events: any[], startedAt?: number }>}
   */
  async snapshot(cx, after) {
    /** @type {import("net").Socket | null} */
    let sock = null;
    const read = async () => {
      sock = await net.connect("127.0.0.1", /** @type {number} */ (this.port));
      await sock.write(`${JSON.stringify({ role: "pane", snapshot: true, after, ...(this.token ? { token: this.token } : {}) })}\n`);
      const reader = new LineReader(), events = [];
      for (;;) {
        const bytes = await sock.read(65536);
        if (!bytes || bytes.length === 0) throw new Error("The bridge's replay is incomplete.");
        for (const line of reader.push(bytes)) {
          const ev = JSON.parse(line);
          if (ev.type === "replay_end") return { events, startedAt: ev.startedAt };
          events.push(ev);
        }
      }
    };
    const tooLate = new Promise((_, reject) => cx.timer.after(SNAPSHOT_MS, () => reject(new Error("The bridge's replay timed out."))));
    try { return await Promise.race([read(), tooLate]); } finally { sock?.close(); }
  }

  /**
   * The same from a Node program (bridge-events.mjs), which works even when Herdr's own sockets
   * stall. Only the fallback, since starting a program can freeze Herdr's window for a moment.
   * @param {number} after @returns {Promise<{ events: any[], startedAt?: number } | null>}
   */
  async snapshotByProgram(after) {
    // The bridge's file goes first when known: the helper reads the token from it.
    const r = await exec("node", [script("bridge-events.mjs"), ...(this.file ? [this.file] : []), String(this.port), String(after)], { timeout: 5000 });
    return r.code === 0 ? JSON.parse(r.stdout) : null;
  }

  /** Recover events even if the native socket's pending read never settles. */
  async catchUp(cx) {
    if (this.closed || !this.sock || this.catchUpBusy || Date.now() - this.lastEventAt < 5000) return;
    this.catchUpBusy = true;
    const sock = this.sock, startedAt = this.startedAt, after = this.received;
    try {
      const replay = await this.snapshot(cx, after).catch(() => this.snapshotByProgram(after));
      if (!replay || this.closed || this.sock !== sock || this.startedAt !== startedAt) return;
      if (replay.startedAt && replay.startedAt !== startedAt) return;
      for (let i = 0; i < replay.events.length; i++) {
        if (after + i < this.received) continue;
        this.onEvent(replay.events[i], cx);
        this.received++;
        this.lastEventAt = Date.now();
        if (this.synced) this.lastLiveAt = this.lastEventAt;
      }
      cx.notify();
    } finally { this.catchUpBusy = false; }
  }

  /** Takes a bridge's facts from its file's contents. Returns its port, or null. @param {any} saved @param {string} file */
  adopt(saved, file) {
    this.startedAt = Number(saved.startedAt) || 0;
    this.protocol = Number(saved.protocol) || 1;
    this.token = typeof saved.token === "string" ? saved.token : null;
    this.file = file;
    return Number(saved.port) || null;
  }

  /**
   * The port of this chat's running bridge, or null. Sets `startedAt` to when that bridge started.
   * With `search`, a bridge that runs the same session under another chat id is found too.
   * @param {boolean} [search]
   */
  async running(search = true) {
    const file = `${bridgeDir()}/${this.chat}.json`;
    const text = await readTextFile(file).catch(() => null);
    let port = null;
    try { port = this.adopt(JSON.parse(text ?? ""), file); } catch { /* none */ }
    if (port && await reachable(port)) return port;
    if (!search || !this.session) return null;
    const found = await this.search.find(this.agent, this.session);
    if (!found) return null;
    return this.adopt(found, typeof found.file === "string" ? found.file.replace(/\\/g, "/") : null);
  }

  /** Starts the bridge in a hidden terminal and waits for its port. @param {any} cx */
  async launch(cx) {
    let record;
    try { record = JSON.parse(await readTextFile(`${dataDir()}/links/${this.chat}.json`) ?? "null"); } catch { /* no saved link */ }
    if (record?.deleted) throw new Error("This chat was deleted. Choose another conversation.");
    const args = bridgeArgs({ chat: this.chat, agent: this.agent, cwd: this.cwd, state: bridgeDir(), session: this.session, model: this.model, title: this.title, permissions: this.permissions });
    const r = await hc(["run", "--bg", "--no-parent", "--outlive-parent", "--cwd", this.cwd, "--label", "hey-chat=bridge", "--json", "--",
      nodeRuntime, script("bridge.mjs"), ...args]);
    if (r.code !== 0) throw new Error(r.stderr.trim() || "Couldn't start the bridge.");
    for (let i = 0; i < 50; i++) {
      await new Promise((done) => cx.timer.after(100, done));
      // The new bridge writes this chat's own file, so there is no other to search for.
      const port = await this.running(false);
      if (port) return port;
    }
    throw new Error("The bridge didn't start. Is node installed?");
  }

  /** Connects and recovers a dropped socket, skipping events already received from the same bridge. @param {any} cx */
  async open(cx) {
    const port = (await this.running()) ?? (await this.launch(cx));
    this.port = port;
    const startedAt = this.startedAt;
    this.received = 0;
    let retries = 0, connected = false;
    this.watch = cx.timer.every(3000, (cx) => {
      if (!this.dueForCatchUp()) return;
      cx.spawn(async (cx) => {
        try { await this.catchUp(cx); } catch (error) { console.error("Chat replay check failed:", error); }
      });
    });
    while (!this.closed) {
      let sock = null;
      let connectedAt = 0;
      try {
        sock = await net.connect("127.0.0.1", port);
        if (this.closed) { sock.close(); return; }
        this.sock = sock;
        // replayEnd: the bridge marks where its replay ends with { type: "replay_end" }.
        await sock.write(`${JSON.stringify({ role: "pane", replayEnd: true, ...(this.token ? { token: this.token } : {}) })}\n`);
        connected = true;
        connectedAt = Date.now();
        this.connectedAt ||= connectedAt;
        this.onEvent({ type: "connection", state: "connected" }, cx);
        cx.notify();
        this.waitForQuiet(cx);
        const reader = new LineReader();
        let replayed = 0;
        for (;;) {
          let bytes;
          // Herdr's read gives up after 30 quiet seconds, but the socket still works: read again
          // instead of reconnecting, which would make the bridge send the whole chat once more.
          try { bytes = await sock.read(65536); } catch (e) { if (/timed out/i.test(String(e))) continue; throw e; }
          if (!bytes || bytes.length === 0) break;
          for (const line of reader.push(bytes)) {
            let ev = null;
            try { ev = JSON.parse(line); } catch { continue; }
            // The marker isn't an event: it doesn't count toward what was received.
            if (ev.type === "replay_end") { this.markSynced(cx); continue; }
            if (replayed++ < this.received) continue;
            this.onEvent(ev, cx);
            this.received++;
            this.lastEventAt = Date.now();
            if (this.synced) this.lastLiveAt = this.lastEventAt;
            retries = 0;
          }
          this.waitForQuiet(cx);
          cx.notify();
        }
      } catch (e) {
        if (!connected && retries === 0) throw e;
      } finally {
        try { sock?.close(); } catch { /* already closed */ }
        this.sock = null;
      }
      if (this.closed) return;
      if (connectedAt && Date.now() - connectedAt >= 5000) retries = 0;
      this.onEvent({ type: "connection", state: "reconnecting" }, cx);
      cx.notify();
      if (++retries > 3) break;
      await new Promise((done) => cx.timer.after(250 * retries, done));
      if (this.closed) return;
      const running = await this.running().catch(() => null);
      // A replacement bridge has a different replay. Let the pane rebuild from it normally.
      if (running !== port || this.startedAt !== startedAt) break;
    }
    if (!this.closed) {
      this.watch?.cancel();
      this.onEvent({ type: "connection", state: "disconnected" }, cx);
      this.onClose(cx);
    }
  }

  /** @param {any} msg */
  async write(msg) {
    if (!this.sock) throw new Error("Not connected to the bridge.");
    this.lastWriteAt = Date.now();
    await this.sock.write(`${JSON.stringify(msg)}\n`);
  }

  /**
   * @param {string} text @param {{ path: string, w: number, h: number }[]} [images]
   * @param {{ name: string, path: string } | null} [skill] a Codex skill picked from the / menu
   */
  send(text, images = [], skill = null, id = null, files = []) { return this.write({ type: "send", text, images, ...(this.permissions ? { permissions: this.permissions } : {}), ...(files.length ? { files } : {}), ...(skill ? { skill } : {}), ...(id ? { id } : {}) }); }
  /** Sends a queued message into the active turn. @param {string} id */
  sendNow(id) { return this.write({ type: "send_now", id }); }
  /** How often the agent asks first: ask, edits, auto or full. @param {string} level */
  setPermissions(level) { this.permissions = level; return this.write({ type: "permissions", level }); }
  markSeen() { return this.write({ type: "link_seen" }); }
  updateLinkMetadata(title) { return this.write({ type: "link_metadata", title }); }
  /** Retries a failed turn by its bridge-owned failure id. */
  retryTurn(id) { return this.write({ type: "retry_turn", id }); }
  /** Changes a message that is still waiting in the queue. */
  editQueued(id, text, skill = null) { return this.write({ type: "queue_edit", id, text, skill }); }
  /** Removes a message that is still waiting in the queue. */
  removeQueued(id) { return this.write({ type: "queue_remove", id }); }
  /** Answers the agent's questions: each question id's answers. @param {string} id @param {Record<string, string[]>} answers */
  answer(id, answers) { return this.write({ type: "answer", id, answers }); }
  stop() { return this.write({ type: "stop" }); }
  /** @param {string} id @param {"allow" | "deny"} behavior @param {boolean} always */
  decide(id, behavior, always) { return this.write({ type: "decide", id, behavior, always }); }

  /** Ends the bridge (and its agent) for good. */
  async quit() {
    const r = await exec("node", [script("bridge.mjs"), "quit", "--chat", this.chat, "--state", bridgeDir(), "--agent", this.agent, ...(this.session ? ["--resume", this.session] : [])]);
    if (r.code !== 0) throw new Error(r.stderr.trim() || "Couldn't stop the chat's agent.");
  }

  /** Drops the link. The bridge keeps running for a later pane. */
  close() {
    this.closed = true;
    this.watch?.cancel();
    try { this.sock?.close(); } catch { /* already closed */ }
    this.sock = null;
  }
}

/** @param {string} action @param {string} target */
export async function outputFileAction(action, target) {
  const r = await exec("node", [script("output-files.mjs"), action, target], { timeout: 10000 });
  const result = JSON.parse(r.stdout);
  if (result.error) throw new Error(result.error);
  return result;
}
