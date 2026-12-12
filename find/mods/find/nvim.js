// The link to Neovim. Neovim writes a small request file and opens this mod. The file says which
// Neovim asked (its server address), the project folder, the current file and the text to look for.
// The mod talks back with `nvim --server <address> --remote-expr`, which runs one expression
// in that Neovim and prints the result.
import { home, readTextFile, focused } from "herdr";
import { runProgram } from "./programs.js";

/**
 * Where this search runs. `server` is null when the mod was not opened from Neovim: results
 * can still be listed and replaced, but not jumped to.
 * `unsavedCopy` is a file holding the current buffer's text, sent when that buffer has unsaved edits.
 * @typedef {{ server: string | null, root: string, file: string | null, unsavedCopy: string | null, search: string, input: "search" | "replace" }} Context
 */

/** The request file. Neovim's side writes the same path. */
export const requestPath = () => `${home()}/.local/state/herdr-find/request.json`;
/** A request older than this is from an earlier press, not the one that opened this dialog. */
const FRESH_MS = 15000;
const CALL_TIMEOUT_MS = 5000;

/** @param {string} path */
const slashes = (path) => path.replace(/\\/g, "/");

/** @returns {Promise<Context>} */
export async function readContext() {
  /** @type {any} */
  let request = null;
  try { request = JSON.parse((await readTextFile(requestPath())) ?? "null"); } catch { /* no request */ }
  const fresh = request && typeof request.at === "number" && Math.abs(Date.now() - request.at * 1000) < FRESH_MS;
  if (fresh && typeof request.root === "string" && request.root) {
    return {
      server: typeof request.server === "string" && request.server ? request.server : null,
      root: slashes(request.root),
      file: typeof request.file === "string" && request.file ? slashes(request.file) : null,
      unsavedCopy: typeof request.unsaved_copy === "string" && request.unsaved_copy ? slashes(request.unsaved_copy) : null,
      search: typeof request.search === "string" ? request.search : "",
      input: request.input === "replace" ? "replace" : "search",
    };
  }
  // Opened by a Herdr key or the palette: search the focused pane's folder.
  return { server: null, root: slashes(focused()?.cwd ?? home()), file: null, unsavedCopy: null, search: "", input: "search" };
}

/** A Vimscript string. @param {string} text */
const quote = (text) => `'${text.replace(/'/g, "''")}'`;

/**
 * Runs one Vimscript expression in that Neovim and returns what it printed, or null if it failed.
 * @param {string} server @param {string} expression
 */
async function ask(server, expression) {
  try {
    // --headless keeps the asking nvim from drawing a screen. Without it the answer is screen codes.
    const out = await runProgram("nvim", ["--headless", "--server", server, "--remote-expr", expression], { timeout: CALL_TIMEOUT_MS });
    return out.code === 0 ? out.stdout : null;
  } catch {
    return null;
  }
}

/**
 * Shows a file in Neovim with the cursor on a match. `byteColumn` counts bytes from 0.
 * @param {string} server @param {string} path @param {number} line @param {number} byteColumn
 * @returns {Promise<boolean>} whether Neovim answered
 */
export async function jump(server, path, line, byteColumn) {
  const steps = [
    // Remember where the cursor was, so ctrl-o goes back.
    `execute("normal! m'")`,
    // A file that is already showing is left as it is: editing it again fails when it has unsaved edits.
    `(bufadd(${quote(path)}) == bufnr('%') ? '' : execute('edit ' . fnameescape(${quote(path)})))`,
    `execute('call cursor(${line}, ${byteColumn + 1})')`,
    `execute('normal! zz')`,
  ];
  return (await ask(server, steps.join(" . "))) !== null;
}

/**
 * The files with unsaved edits in Neovim, as lowercase full paths with forward slashes.
 * @param {string | null} server @returns {Promise<Set<string>>}
 */
export async function unsavedFiles(server) {
  if (!server) return new Set();
  const out = await ask(server, "json_encode(map(getbufinfo({'bufmodified': 1}), {_, b -> b.name}))");
  try {
    const names = /** @type {unknown[]} */ (JSON.parse(out ?? "[]"));
    return new Set(names.filter((n) => typeof n === "string" && n).map((n) => slashes(String(n)).toLowerCase()));
  } catch {
    return new Set();
  }
}

/** Has Neovim read changed files from disk again. @param {string | null} server */
export async function reload(server) {
  if (server) await ask(server, "execute('checktime')");
}
