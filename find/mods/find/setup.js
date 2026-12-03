// The setup screen: what is still missing before Find works, each step with the text to copy.
// It shows when ripgrep is not installed, and when the dialog was opened without Neovim.
import { div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { appHome, home, window } from "herdr";
import { SIZE } from "./kit/theme.js";
import { card } from "./kit/pane.js";
import { toolButton } from "./kit/controls.js";
import { runProgram } from "./programs.js";

/** @typedef {import("gpui-kit").Context} Context */
/** @typedef {import("./kit/theme.js").Theme} Theme */

/**
 * One step. `copy` is the command or code to paste somewhere. `more` are other forms of it,
 * such as the same install on another Linux.
 * @typedef {{ id: string, title: string, text: string[], copy: string, more?: { label: string, copy: string }[], after: string }} Step
 */

/** Whether ripgrep runs. A missing program rejects, which reads as "no". */
export async function hasRipgrep() {
  try { return (await runProgram("rg", ["--version"], { timeout: 5000 })).code === 0; } catch { return false; }
}

/** @param {string} path */
const slashes = (path) => path.replace(/\\/g, "/");

/** The line for a Neovim config that loads this mod's Neovim side, with this machine's path. */
export function neovimLine() {
  const base = slashes(home()).replace(/\/$/, "");
  let path = `${slashes(appHome()).replace(/\/$/, "")}/mods/find/neovim.lua`;
  // "~" reads better and Neovim expands it on every system.
  if (path.toLowerCase().startsWith(base.toLowerCase() + "/")) path = "~" + path.slice(base.length);
  return `pcall(dofile, vim.fn.expand("${path}"))`;
}

/** @returns {Step} */
function ripgrepStep() {
  const platform = window()?.platform;
  const common = {
    id: "ripgrep",
    title: "Install ripgrep",
    text: ["Find searches with ripgrep (rg). It is not installed, or Herdr can't find it.", "Run this in a terminal:"],
    after: "Then press Check again.",
  };
  if (platform === "windows") return { ...common, copy: "winget install BurntSushi.ripgrep.MSVC" };
  if (platform === "macos") return { ...common, copy: "brew install ripgrep" };
  return {
    ...common,
    copy: "sudo apt install ripgrep",
    more: [{ label: "Fedora", copy: "sudo dnf install ripgrep" }, { label: "Arch", copy: "sudo pacman -S ripgrep" }],
  };
}

/** @returns {Step} */
function neovimStep() {
  const config = window()?.platform === "windows" ? "%LOCALAPPDATA%\\nvim\\init.lua" : "~/.config/nvim/init.lua";
  return {
    id: "neovim",
    title: "Connect Neovim",
    text: [
      "Find is opened from Neovim, so it knows your project, your current file and where to jump.",
      `Paste this line into your Neovim config (${config}):`,
    ],
    copy: neovimLine(),
    after: "Restart Neovim, then press alt-shift-f in it, or run :HerdrFind. Needs Neovim 0.10 or newer.",
  };
}

/**
 * The steps still to do, in order.
 * @param {{ ripgrep: boolean, neovim: boolean }} missing @returns {Step[]}
 */
export function setupSteps(missing) {
  /** @type {Step[]} */
  const steps = [];
  if (missing.ripgrep) steps.push(ripgrepStep());
  if (missing.neovim) steps.push(neovimStep());
  return steps;
}

/**
 * A line of code with a Copy button.
 * @param {Theme} t @param {{ id: string, code: string, label?: string, mono: string, copied: boolean, copy: (cx: Context) => void }} c
 */
function codeLine(t, c) {
  return h_flex().flex_none().gap(8).items_center().px(10).py(6).rounded(SIZE.rowRadius).border_1().border_color(t.border).bg(t.background)
    .when(Boolean(c.label), (el) => el.child(div().flex_none().w(48).text_size(SIZE.small).text_color(t.dim).child(c.label ?? "")))
    .child(div().flex_1().min_w(0).truncate().font_family(c.mono).text_size(12).text_color(t.foreground).child(c.code))
    .child(toolButton(t, { id: c.id, tip: "Copy to the clipboard", click: c.copy }).px(10).text_size(SIZE.small)
      .text_color(c.copied ? t.accent : t.foreground).child(c.copied ? "Copied" : "Copy"));
}

/**
 * The steps as numbered cards.
 * @param {Theme} t
 * @param {{ steps: Step[], mono: string, copied: string | null, onCopy: (id: string, text: string, cx: Context) => void }} o
 *   `copied`: the id of the line copied last, which shows "Copied".
 */
export function setupView(t, o) {
  return v_flex().id("find-setup").flex_1().min_h(0).overflow_y_scrollbar().gap(12).children(o.steps.map((step, i) => {
    const lines = [{ id: `find-copy-${step.id}`, code: step.copy, label: step.more ? "Ubuntu" : undefined }]
      .concat((step.more ?? []).map((m) => ({ id: `find-copy-${step.id}-${m.label}`, code: m.copy, label: m.label })));
    return card(t, { id: `find-step-${step.id}` })
      .child(div().text_size(SIZE.title).font_semibold().text_color(t.foreground).child(`${i + 1}. ${step.title}`))
      .children(step.text.map((line) => div().text_size(SIZE.text).text_color(t.muted).child(line)))
      .children(lines.map((l) => codeLine(t, { ...l, mono: o.mono, copied: o.copied === l.id, copy: (cx) => o.onCopy(l.id, l.code, cx) })))
      .child(div().text_size(SIZE.text).text_color(t.muted).child(step.after));
  }));
}
