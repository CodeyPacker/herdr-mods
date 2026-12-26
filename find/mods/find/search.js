// The search: builds ripgrep's arguments, runs it, and reads its JSON output into files and matches.
// ripgrep also works out each match's replacement text, so regex groups ($1) follow its rules.
import { runProgram } from "./programs.js";
import { globs } from "./options.js";

/** @typedef {import("./options.js").Options} Options */

/**
 * One match inside a line. `start` and `end` are positions in the line's text. `byteStart` is
 * the same start counted in bytes, which is how Neovim counts columns.
 * @typedef {{ start: number, end: number, byteStart: number, match: string, replacement: string }} Hit
 */
/** One line with matches. `line` counts from 1. `text` has no line ending. @typedef {{ line: number, text: string, hits: Hit[] }} Line */
/** One file with matches. `path` is as shown (from the root), `abs` is the full path. @typedef {{ path: string, abs: string, lines: Line[] }} FileResult */
/**
 * @typedef {object} SearchResult
 * @property {FileResult[]} files
 * @property {boolean} partial ripgrep's output was cut off, so more matches exist than are listed
 * @property {string | null} error why the search failed, such as a bad regular expression
 * @property {string | null} [replaceBlocked] why these matches can't be replaced, when they can't
 */

/**
 * @typedef {object} Query
 * @property {string} pattern the search text
 * @property {string} replacement the replace text
 * @property {string} root the folder to search
 * @property {string | null} file the current file, for the "This file" scope
 * @property {string | null} [unsavedCopy] a copy of the current file's unsaved text. The "This file" scope reads it in place of the file on disk.
 * @property {Options} options
 */

/** Files larger than this are skipped: the replace step can't read a larger file either. */
const MAX_FILE = "1M";
/** A search that runs longer than this is given up. */
const TIMEOUT_MS = 20000;

/** @returns {SearchResult} */
export function noResult() {
  return { files: [], partial: false, error: null };
}

/** How many matches a result holds. @param {FileResult[]} files */
export function countHits(files) {
  let n = 0;
  for (const f of files) for (const l of f.lines) n += l.hits.length;
  return n;
}

/** @param {Query} q @returns {string[]} */
export function rgArgs(q) {
  const o = q.options;
  const args = ["--json", "--max-filesize", MAX_FILE, o.matchCase ? "--case-sensitive" : "--ignore-case"];
  if (!o.regex) args.push("--fixed-strings");
  if (o.wholeWord) args.push("--word-regexp");
  for (const g of globs(o.include)) args.push("--glob", g);
  for (const g of globs(o.exclude)) args.push("--glob", `!${g}`);
  // Outside regex mode a "$" in the replace text is a plain dollar sign, not a group. In regex
  // mode "$1User" means group 1 then "User", as in VS Code: ripgrep needs that written "${1}User".
  args.push(`--replace=${o.regex ? q.replacement.replace(/\$(\d+)/g, "$${$1}") : q.replacement.replace(/\$/g, "$$$$")}`);
  args.push(`--regexp=${q.pattern}`, "--", o.fileOnly && q.file ? q.unsavedCopy ?? q.file : ".");
  return args;
}

/**
 * The position in `text` that `bytes` bytes of UTF-8 reach. ripgrep counts in bytes, and
 * JavaScript strings count in UTF-16 units.
 * @param {string} text @param {number} bytes
 */
function indexAtByte(text, bytes) {
  let seen = 0;
  let i = 0;
  while (i < text.length && seen < bytes) {
    const code = text.codePointAt(i) ?? 0;
    seen += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
    i += code < 0x10000 ? 1 : 2;
  }
  return i;
}

/** @param {string} path */
const slashes = (path) => path.replace(/\\/g, "/");

/**
 * Reads ripgrep's JSON lines.
 * `noReplacements`: ripgrep left the replacement text out, as versions before 15 do.
 * @param {string} stdout @param {string} root @returns {{ files: FileResult[], finished: boolean, noReplacements: boolean }}
 */
export function parse(stdout, root) {
  /** @type {FileResult[]} */
  const files = [];
  /** @type {FileResult | null} */
  let current = null;
  let finished = false;
  let noReplacements = false;
  for (const raw of stdout.split("\n")) {
    if (!raw) continue;
    let event;
    // A cut-off last line is not valid JSON. `finished` stays false then.
    try { event = JSON.parse(raw); } catch { continue; }
    const data = event.data;
    if (event.type === "summary") finished = true;
    if (event.type !== "match" || typeof data?.path?.text !== "string" || typeof data?.lines?.text !== "string") continue;
    const path = slashes(data.path.text).replace(/^\.\//, "");
    // A full path comes back when one file was searched, a path from the root otherwise.
    const abs = /^([a-z]:)?\//i.test(path) ? path : `${slashes(root).replace(/\/$/, "")}/${path}`;
    if (!current || current.abs !== abs) {
      current = { path: abs === path ? shortPath(path, root) : path, abs, lines: [] };
      files.push(current);
    }
    const whole = data.lines.text;
    const text = whole.replace(/\r?\n$/, "");
    /** @type {Hit[]} */
    const hits = [];
    for (const sub of data.submatches ?? []) {
      if (typeof sub?.match?.text !== "string") continue;
      if (typeof sub.replacement?.text !== "string") noReplacements = true;
      hits.push({
        start: indexAtByte(whole, sub.start),
        end: indexAtByte(whole, sub.end),
        byteStart: sub.start,
        match: sub.match.text,
        replacement: typeof sub.replacement?.text === "string" ? sub.replacement.text : "",
      });
    }
    // A match that runs past the line's end (a regex matching the line break) can't be replaced line by line.
    const inLine = hits.filter((h) => h.end <= text.length && h.end > h.start);
    if (inLine.length) current.lines.push({ line: data.line_number, text, hits: inLine });
  }
  // ripgrep searches files side by side, so their order changes from run to run. Sort by path, as VS Code does.
  const kept = files.filter((f) => f.lines.length).sort((x, y) => x.path.localeCompare(y.path));
  return { files: kept, finished, noReplacements };
}

/** `path` from `root` when it is inside it. @param {string} path @param {string} root */
function shortPath(path, root) {
  const base = slashes(root).replace(/\/$/, "") + "/";
  return path.toLowerCase().startsWith(base.toLowerCase()) ? path.slice(base.length) : path;
}

/** @param {Query} q @returns {Promise<SearchResult>} */
export async function search(q) {
  let out;
  try {
    out = await runProgram("rg", rgArgs(q), { cwd: q.root, timeout: TIMEOUT_MS });
  } catch (e) {
    const why = String(/** @type {any} */ (e)?.message ?? e);
    return { files: [], partial: false, error: `Could not run ripgrep (rg): ${why}` };
  }
  // ripgrep exits with 1 for "no matches" and 2 for an error, such as a bad regular expression.
  if (out.code > 1 && !out.stdout) return { files: [], partial: false, error: firstLine(out.stderr) || `ripgrep failed (exit code ${out.code}).` };
  const { files, finished, noReplacements } = parse(out.stdout, q.root);
  /** @type {string | null} */
  let replaceBlocked = null;
  if (noReplacements) {
    // An older ripgrep. Plain text needs no help: every match becomes the replace text. A regular
    // expression's groups can't be worked out here, so those matches are kept as they are.
    if (q.options.regex) replaceBlocked = "Replacing with a regular expression needs ripgrep 15 or newer.";
    for (const f of files) for (const l of f.lines) for (const h of l.hits) h.replacement = q.options.regex ? h.match : q.replacement;
  }
  // Matches found in the copy of the unsaved text belong to the current file.
  if (q.options.fileOnly && q.file && q.unsavedCopy) {
    for (const f of files) { f.abs = q.file; f.path = shortPath(q.file, q.root); }
  }
  return { files, partial: !finished, error: null, replaceBlocked };
}

/** @param {string} text */
function firstLine(text) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  // ripgrep explains a bad regex over several lines. The last one says what is wrong.
  return lines.length ? lines[lines.length - 1].replace(/^error:\s*/i, "") : "";
}
