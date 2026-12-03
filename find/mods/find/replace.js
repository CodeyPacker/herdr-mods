// Replace: rewrites the matched lines of a file on disk, and can put the old text back.
// A file is only written when it still holds the lines the search saw.
import { readTextFile, writeTextFile } from "herdr";

/** @typedef {import("./search.js").FileResult} FileResult */
/** @typedef {import("./search.js").Line} Line */
/** @typedef {import("./search.js").Hit} Hit */

/** One file a replace changed: its text before and after, so the change can be undone. @typedef {{ abs: string, path: string, before: string, after: string }} Change */
/**
 * What a replace did. `skipped` lists the files left alone, each with the reason.
 * @typedef {{ changes: Change[], replaced: number, skipped: { path: string, why: string }[] }} Outcome
 */

/**
 * The replacement in the match's capitals, as VS Code's Preserve Case does: ALL CAPS, all
 * lower, or Capitalized.
 * @param {string} match @param {string} text
 */
export function preserveCase(match, text) {
  if (match.toUpperCase() === match && match.toLowerCase() !== match) return text.toUpperCase();
  if (match.toLowerCase() === match && match.toUpperCase() !== match) return text.toLowerCase();
  if (/^\p{Lu}/u.test(match)) return text.slice(0, 1).toUpperCase() + text.slice(1);
  return text;
}

/** The text a match becomes. @param {Hit} hit @param {boolean} keepCase */
export function replacementFor(hit, keepCase) {
  return keepCase ? preserveCase(hit.match, hit.replacement) : hit.replacement;
}

/**
 * `text` with these lines' matches replaced, or null when a line no longer reads as it did in
 * the search.
 * @param {string} text the file's text @param {Line[]} lines @param {boolean} keepCase
 */
export function rewrite(text, lines, keepCase) {
  const rows = text.split("\n");
  for (const l of lines) {
    const row = rows[l.line - 1];
    if (row === undefined) return null;
    const cr = row.endsWith("\r") ? "\r" : "";
    // A file can start with a byte order mark. ripgrep leaves it out of the first line.
    const mark = l.line === 1 && row.startsWith("﻿") ? "﻿" : "";
    let body = row.slice(mark.length, row.length - cr.length);
    if (body !== l.text) return null;
    // From the last match back, so earlier positions stay right.
    for (const hit of l.hits.slice().sort((a, b) => b.start - a.start)) {
      body = body.slice(0, hit.start) + replacementFor(hit, keepCase) + body.slice(hit.end);
    }
    rows[l.line - 1] = mark + body + cr;
  }
  return rows.join("\n");
}

/**
 * Replaces the matches in each file. `unsaved` are files with unsaved edits in Neovim, as
 * lowercase full paths: they are skipped, because writing under them would clash.
 * @param {FileResult[]} files @param {boolean} keepCase @param {Set<string>} unsaved
 * @returns {Promise<Outcome>}
 */
export async function replaceIn(files, keepCase, unsaved) {
  /** @type {Outcome} */
  const outcome = { changes: [], replaced: 0, skipped: [] };
  for (const file of files) {
    if (unsaved.has(file.abs.toLowerCase())) { outcome.skipped.push({ path: file.path, why: "unsaved edits in Neovim" }); continue; }
    let before;
    try { before = await readTextFile(file.abs); } catch { before = null; }
    if (before === null) { outcome.skipped.push({ path: file.path, why: "could not be read" }); continue; }
    const after = rewrite(before, file.lines, keepCase);
    if (after === null) { outcome.skipped.push({ path: file.path, why: "changed since the search" }); continue; }
    if (after === before) continue;
    try {
      await writeTextFile(file.abs, after, before);
    } catch {
      outcome.skipped.push({ path: file.path, why: "could not be written" });
      continue;
    }
    outcome.changes.push({ abs: file.abs, path: file.path, before, after });
    for (const l of file.lines) outcome.replaced += l.hits.length;
  }
  return outcome;
}

/**
 * Puts the old text back. A file changed since the replace is left alone.
 * @param {Change[]} changes @returns {Promise<{ restored: number, kept: number }>}
 */
export async function undo(changes) {
  let restored = 0;
  let kept = 0;
  for (const c of changes) {
    try { await writeTextFile(c.abs, c.before, c.after); restored += 1; } catch { kept += 1; }
  }
  return { restored, kept };
}
