// The search options: each toggle with its key, and where the choices are remembered.
import { shared, setShared } from "herdr";

/**
 * @typedef {object} Options
 * @property {boolean} matchCase upper and lower case must match
 * @property {boolean} wholeWord the match must be a whole word
 * @property {boolean} regex the search text is a regular expression
 * @property {boolean} preserveCase the replacement takes each match's capitals
 * @property {boolean} fileOnly search only the file Neovim is showing
 * @property {string} include files to search, as written in the box
 * @property {string} exclude files to leave out, as written in the box
 */

/** @typedef {"matchCase" | "wholeWord" | "regex" | "preserveCase" | "fileOnly"} ToggleId */

/**
 * The toggles in the order shown. `label` is the chip's text, `tip` says what it does,
 * `key` turns it on and off.
 * @type {{ id: ToggleId, label: string, tip: string, key: string }[]}
 */
export const TOGGLES = [
  { id: "matchCase", label: "Aa", tip: "Match case", key: "ctrl-c" },
  { id: "wholeWord", label: "ab", tip: "Whole word", key: "ctrl-w" },
  { id: "regex", label: ".*", tip: "Regular expression", key: "ctrl-r" },
  { id: "preserveCase", label: "AB", tip: "Preserve case when replacing", key: "ctrl-p" },
  { id: "fileOnly", label: "This file", tip: "Search only the current file", key: "ctrl-f" },
];

/** The shared-state key the choices are kept under. A new dialog is a new copy, so they can't live on the view. */
const KEY = "find.options";

/** @returns {Options} */
export function loadOptions() {
  const saved = /** @type {any} */ (shared(KEY)) ?? {};
  return {
    matchCase: saved.matchCase === true,
    wholeWord: saved.wholeWord === true,
    regex: saved.regex === true,
    preserveCase: saved.preserveCase === true,
    // The scope starts as the whole project each time, as in VS Code.
    fileOnly: false,
    include: typeof saved.include === "string" ? saved.include : "",
    exclude: typeof saved.exclude === "string" ? saved.exclude : "",
  };
}

/** @param {Options} o */
export function saveOptions(o) {
  const { fileOnly: _scope, ...kept } = o;
  setShared(KEY, kept);
}

/**
 * Turns a files box into ripgrep globs. Entries are split by commas. ".json" means every file
 * with that ending, anything else is a glob as written ("dist/", "*.min.js", "src/**").
 * @param {string} text @returns {string[]}
 */
export function globs(text) {
  return text.split(",").map((part) => part.trim()).filter(Boolean)
    .map((part) => (/^\.[\w-]+$/.test(part) ? `*${part}` : part));
}
