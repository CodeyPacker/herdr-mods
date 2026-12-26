// The result rows: one row for each file, then one row for each line with matches in it.
import { div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { SIZE } from "./kit/theme.js";
import { listRow } from "./kit/list.js";
import { tag } from "./kit/pane.js";
import { replacementFor } from "./replace.js";

/** @typedef {import("gpui-kit").Context} Context */
/** @typedef {import("./kit/theme.js").Theme} Theme */
/** @typedef {import("./kit/theme.js").Color} Color */
/** @typedef {import("./search.js").FileResult} FileResult */
/** @typedef {import("./search.js").Line} Line */

/** How much of a line is shown before its first match, and after its last one, in characters. */
const LEAD = 48;
const TAIL = 240;
/** The width of the line number column. */
const NUMBER_WIDTH = 44;

/** `color` at 20%, for the fill behind a match. @param {Color} color @param {Color} fallback */
function soft(color, fallback) {
  return /** @type {Color} */ (/^#[0-9a-f]{6}$/i.test(String(color)) ? `${color}33` : fallback);
}

/** Text as one line of code: tabs take two spaces. @param {string} text */
const flat = (text) => text.replace(/\t/g, "  ");

/**
 * A file's row: its name, its folder, and how many matches it has.
 * @param {Theme} t
 * @param {{ id: string, on: boolean, file: FileResult, click: (cx: Context) => void }} r
 */
export function fileRow(t, r) {
  const at = r.file.path.lastIndexOf("/");
  const name = r.file.path.slice(at + 1);
  const folder = at < 0 ? "" : r.file.path.slice(0, at);
  let count = 0;
  for (const l of r.file.lines) count += l.hits.length;
  return listRow(t, { id: r.id, on: r.on, compact: true, click: r.click })
    .child(div().flex_none().font_medium().text_color(t.foreground).child(name))
    .child(div().flex_1().min_w(0).truncate().text_size(SIZE.small).text_color(t.dim).child(folder))
    .child(tag(t, String(count)));
}

/**
 * A line's row: its number, then its text with each match marked. With `showReplace`, each
 * match is struck through and followed by what it becomes.
 * @param {Theme} t
 * @param {{ id: string, on: boolean, line: Line, mono: string, showReplace: boolean, keepCase: boolean, click: (cx: Context) => void }} r
 */
export function lineRow(t, r) {
  const { text, hits } = r.line;
  const removed = t.ansi1 ?? t.blocked;
  const added = t.ansi2 ?? t.done;
  /** @param {string} s @param {Color} color */
  const plain = (s, color) => div().flex_none().whitespace_nowrap().text_color(color).child(flat(s));
  /** @type {any[]} */
  const pieces = [];
  let lead = text.slice(0, hits[0].start).replace(/^\s+/, "");
  if (lead.length > LEAD) lead = "…" + lead.slice(-LEAD);
  if (lead) pieces.push(plain(lead, t.muted));
  hits.forEach((hit, i) => {
    const match = div().flex_none().whitespace_nowrap().rounded(3).child(flat(hit.match));
    pieces.push(r.showReplace
      ? match.bg(soft(removed, t.raised)).text_color(removed).line_through()
      : match.bg(soft(t.accent, t.selected)).text_color(t.foreground).font_semibold());
    if (r.showReplace) {
      const becomes = replacementFor(hit, r.keepCase);
      if (becomes) pieces.push(div().flex_none().whitespace_nowrap().rounded(3).bg(soft(added, t.raised)).text_color(added).child(flat(becomes)));
    }
    const next = hits[i + 1];
    let after = text.slice(hit.end, next ? next.start : undefined);
    if (!next && after.length > TAIL) after = after.slice(0, TAIL) + "…";
    if (after) pieces.push(plain(after, t.muted));
  });
  return listRow(t, { id: r.id, on: r.on, compact: true, click: r.click })
    .child(div().w(NUMBER_WIDTH).flex_none().text_right().font_family(r.mono).text_size(SIZE.small).text_color(t.dim).child(String(r.line.line)))
    .child(h_flex().flex_1().min_w(0).overflow_hidden().font_family(r.mono).text_size(12).children(pieces));
}
