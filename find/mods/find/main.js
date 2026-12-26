// find: project find and replace for Neovim, as a Herdr dialog.
//
// Neovim opens it (see nvim.js). Typing searches with ripgrep after a short pause. The list shows
// each file, then its lines with the matches marked, and what they become once Replace has text.
//
// Keys: up/down or ctrl-k/ctrl-j move. enter shows the result in Neovim. tab moves between the
// boxes. ctrl-c, ctrl-w, ctrl-r, ctrl-p and ctrl-f switch the options. ctrl-enter replaces everything
// (asked twice), ctrl-. replaces the selected file or line, ctrl-x takes the selected row off the
// list, ctrl-z undoes the last replace. Each is also a command: `herdr-app do find.<command>`.
// ctrl-, or the gear opens the settings, where the key hints can be hidden and each ctrl key above
// can be turned off or moved to another key. The keys named here are the ones they start with.

import { View, div } from "gpui-kit";
import { v_flex, h_flex, InputState, ScrollHandle } from "gpui-base";
import { props, closeOverlay, nextCommand, settings, checking, window, shared, setShared } from "herdr";
import { colors, SIZE } from "./kit/theme.js";
import { frame, divider } from "./kit/frame.js";
import { hint } from "./kit/legend.js";
import { listNote } from "./kit/list.js";
import { banner } from "./kit/pane.js";
import { textInput, chip, keyButton, hideKeys, spinner } from "./kit/controls.js";
import { Shortcuts } from "./kit/shortcuts.js";
import { sharedStorage } from "./kit/open-as.js";
import { TOGGLES, loadOptions, saveOptions } from "./options.js";
import { search, noResult, countHits } from "./search.js";
import { replaceIn, undo } from "./replace.js";
import { readContext, jump, unsavedFiles, reload } from "./nvim.js";
import { fileRow, lineRow } from "./rows.js";
import { hasRipgrep, setupSteps, setupView } from "./setup.js";

/** @typedef {import("gpui-kit").Context} Context */
/** @typedef {import("gpui-kit").KeyEvent} KeyEvent */
/** @typedef {import("./search.js").FileResult} FileResult */
/** @typedef {import("./search.js").Line} Line */
/** @typedef {import("./options.js").ToggleId} ToggleId */
/** @typedef {"search" | "replace" | "include" | "exclude"} Field */

/** One row of the list: a file, or one of its lines. @typedef {{ file: FileResult, line: Line | null }} Row */

/** The boxes in tab order. */
const FIELDS = /** @type {Field[]} */ (["search", "replace", "include", "exclude"]);
/** A search starts this long after the last keystroke. */
const DEBOUNCE_MS = 160;
/** The list draws at most this many rows. Replace still covers every match found. */
const MAX_ROWS = 400;
/** The search box is focused again this long after the dialog opens, once the app has put the keyboard on it. */
const REFOCUS_MS = 600;
/** The space between two rows. */
const ROW_GAP = 1;
/** The shared-state key that remembers "search without Neovim", so the setup screen is not shown each time. */
const SKIP_NEOVIM = "find.setup.skipNeovim";

/**
 * The keys a user can turn off or change in the settings. Each id is the command its key runs.
 * The keys that move, tab, enter, esc and ctrl-, always work.
 * @type {import("./kit/shortcuts.js").Shortcut[]}
 */
const SHORTCUTS = [
  ...TOGGLES.map((t) => ({ id: `toggle-${t.id}`, key: t.key, what: t.tip.toLowerCase() })),
  { id: "replace-one", key: "ctrl-.", what: "replace this one" },
  { id: "dismiss", key: "ctrl-x", what: "leave this one out" },
  { id: "undo", key: "ctrl-z", what: "undo last replace" },
];

/**
 * The last replace, kept between dialogs so ctrl-z still works after closing and opening again.
 * @type {import("./replace.js").Change[]}
 */
let lastReplace = [];

/** @param {number} n @param {string} one @param {string} [many] */
const count = (n, one, many) => `${n} ${n === 1 ? one : many ?? one + "s"}`;

export default class Find extends View {
  /** @param {unknown} _props @param {Context} cx */
  init(_props, cx) {
    this.options = loadOptions();
    /** @type {import("./nvim.js").Context | null} null until the request from Neovim is read */
    this.ctx = null;
    this.result = noResult();
    /** True while ripgrep runs. */
    this.searching = false;
    /** True while a replace or undo writes files. */
    this.busy = false;
    /** Counts searches, so an older one's answer is dropped. */
    this.turn = 0;
    /** @type {number} the selected row */
    this.at = 0;
    /** True after ctrl-enter, until it is pressed again or anything else happens. */
    this.confirming = false;
    /** @type {{ text: string, bad: boolean } | null} what the last action did */
    this.message = null;
    /** True when ripgrep can't be run. The setup screen shows how to install it. */
    this.missingRipgrep = false;
    /** True once the person chose to search without Neovim. */
    this.skipNeovim = shared(SKIP_NEOVIM) === true;
    /** @type {string | null} the setup line copied last */
    this.copied = null;
    this.handle = cx.focus_handle();
    /** The settings panel. A dialog is a new copy each time, so its choices are kept in shared storage. While it is open the frame has the keyboard, so j, k and space reach it. */
    this.shortcuts = new Shortcuts({
      mod: "find", keys: SHORTCUTS, rebind: true, openKey: "ctrl-,", storage: sharedStorage("find"),
      onOpen: () => this.handle.focus(),
      onClose: () => this.focusBack(),
    });
    this.scroll = ScrollHandle.new();
    /** True after the selection moves, until the next render scrolls to it. */
    this.reveal = false;
    /** @type {Field} the box with the keyboard */
    this.field = "search";
    /** @type {Record<Field, any>} */
    this.inputs = {
      search: InputState.new({ placeholder: "Search" }),
      replace: InputState.new({ placeholder: "Replace" }),
      include: InputState.new({ value: this.options.include, placeholder: "Files to include: src/, .ts" }),
      exclude: InputState.new({ value: this.options.exclude, placeholder: "Files to exclude: .json, dist/" }),
    };
    for (const field of FIELDS) {
      const input = this.inputs[field];
      input.on("change", (/** @type {unknown} */ _e, /** @type {Context} */ cx) => this.edited(cx));
      input.on("focus", (/** @type {unknown} */ _e, /** @type {Context} */ cx) => { this.field = field; cx.notify(); });
      input.on("submit", (/** @type {any} */ e, /** @type {Context} */ cx) => this.command(this.shortcuts.open ? "toggle" : e?.secondary ? "replace-all" : "open", cx));
    }
    this.inputs.search.focus();
    cx.timer.after(REFOCUS_MS, () => { if (!this.shortcuts.open) this.focusBack(); });
    // A check loads the view once: it should not read the request or run ripgrep.
    if (checking()) return;
    cx.spawn(async (cx) => {
      this.ctx = await readContext();
      if (this.ctx.search) {
        this.inputs.search.set_value(this.ctx.search);
        // Selected, so typing replaces the word Neovim sent.
        this.inputs.search.set_selected_range({ start: 0, end: this.ctx.search.length });
      }
      if (this.ctx.input === "replace") this.focusField("replace");
      await this.runSearch();
      this.focusSetup();
      cx.notify();
    });
    cx.spawn(async (cx) => {
      this.missingRipgrep = !(await hasRipgrep());
      this.focusSetup();
      cx.notify();
    });
    cx.spawn(async (cx) => {
      for (;;) {
        const c = await nextCommand();
        if (c === "focus") { if (this.shortcuts.open) this.handle.focus(); else this.focusBack(); }
        else if (c) this.command(c, cx);
        cx.notify();
      }
    });
  }

  /** What is still missing before Find works. Nothing missing means the search shows. */
  missing() {
    return { ripgrep: this.missingRipgrep, neovim: Boolean(this.ctx) && !this.ctx?.server && !this.skipNeovim };
  }

  /** Whether the setup screen shows in place of the search. */
  inSetup() {
    const missing = this.missing();
    return missing.ripgrep || missing.neovim;
  }

  /** The boxes are not on the setup screen, so the frame takes the keys there. Not called from render: focus can't move during one. */
  focusSetup() {
    if (this.inSetup()) this.handle.focus();
  }

  /** Puts the keyboard where it belongs when no panel is open: the frame on the setup screen, else the current box. */
  focusBack() {
    if (this.inSetup()) this.handle.focus();
    else this.inputs[this.field].focus();
  }

  /** Looks for ripgrep again, after the person installed it. @param {Context} cx */
  checkAgain(cx) {
    cx.spawn(async (cx) => {
      this.missingRipgrep = !(await hasRipgrep());
      if (!this.inSetup()) { this.inputs[this.field].focus(); await this.runSearch(); }
      cx.notify();
    });
  }

  /** Closes the dialog. Placed as a layout block there is nothing to close. */
  close() {
    const overlay = props()?.overlay;
    if (overlay !== undefined) closeOverlay(overlay);
  }

  /** The font for code: the terminals'. */
  mono() {
    const s = /** @type {any} */ (settings());
    return String(s.font_family ?? s.font ?? "JetBrains Mono");
  }

  /** The key that replaces everything: enter with the platform's main modifier, which is cmd on a Mac. */
  replaceAllKey() {
    return window()?.platform === "macos" ? "cmd-enter" : "ctrl-enter";
  }

  /** @param {Field} field */
  focusField(field) {
    this.field = field;
    this.inputs[field].focus();
  }

  /** The list's rows: each file, then its lines. `clipped` when there are more than the list draws. @returns {{ rows: Row[], clipped: boolean }} */
  rows() {
    /** @type {Row[]} */
    const rows = [];
    for (const file of this.result.files) {
      if (rows.length >= MAX_ROWS) return { rows, clipped: true };
      rows.push({ file, line: null });
      for (const line of file.lines) {
        if (rows.length >= MAX_ROWS) return { rows, clipped: true };
        rows.push({ file, line });
      }
    }
    return { rows, clipped: false };
  }

  /** Selects row `i` and scrolls it into view on the next render. @param {number} i */
  select(i) {
    this.at = i;
    this.reveal = true;
  }

  /** A box changed: search again after a pause. @param {Context} cx */
  edited(cx) {
    this.confirming = false;
    this.message = null;
    const turn = ++this.turn;
    cx.timer.after(DEBOUNCE_MS, (cx) => {
      if (turn !== this.turn) return;
      cx.spawn(async (cx) => { await this.runSearch(); cx.notify(); });
    });
    cx.notify();
  }

  /** Searches with what the boxes hold now. An answer that arrives after a newer search started is dropped. */
  async runSearch() {
    if (!this.ctx) return;
    const turn = ++this.turn;
    this.options.include = this.inputs.include.value();
    this.options.exclude = this.inputs.exclude.value();
    saveOptions(this.options);
    const pattern = this.inputs.search.value();
    if (!pattern) { this.result = noResult(); this.searching = false; return; }
    this.searching = true;
    const result = await search({ pattern, replacement: this.inputs.replace.value(), root: this.ctx.root, file: this.ctx.file, unsavedCopy: this.ctx.unsavedCopy, options: this.options });
    if (turn !== this.turn) return;
    this.searching = false;
    this.result = result;
    this.select(Math.min(this.at, Math.max(0, this.rows().rows.length - 1)));
  }

  /** @param {ToggleId} id @param {Context} cx */
  toggle(id, cx) {
    if (id === "fileOnly" && !this.ctx?.file) { this.message = { text: "There is no current file. Open Find from a file in Neovim.", bad: true }; return; }
    this.options[id] = !this.options[id];
    this.confirming = false;
    this.message = null;
    this.at = 0;
    cx.spawn(async (cx) => { await this.runSearch(); cx.notify(); });
  }

  /** Shows the selected result in Neovim and closes. @param {Context} cx */
  open(cx) {
    const row = this.rows().rows[this.at];
    const ctx = this.ctx;
    if (!row || !ctx) return;
    if (!ctx.server) { this.message = { text: "Open Find from Neovim to jump to a result.", bad: true }; return; }
    const server = ctx.server;
    const line = row.line ?? row.file.lines[0];
    cx.spawn(async (cx) => {
      if (await jump(server, row.file.abs, line.line, line.hits[0].byteStart)) this.close();
      else this.message = { text: "Neovim did not answer. It may have closed.", bad: true };
      cx.notify();
    });
  }

  /**
   * Replaces the matches in `files`, then searches again.
   * @param {FileResult[]} files @param {Context} cx
   */
  replace(files, cx) {
    if (this.busy || !files.length || !this.ctx) return;
    if (this.result.replaceBlocked) { this.confirming = false; this.message = { text: this.result.replaceBlocked, bad: true }; return; }
    const server = this.ctx.server;
    this.busy = true;
    this.confirming = false;
    cx.spawn(async (cx) => {
      const outcome = await replaceIn(files, this.options.preserveCase, await unsavedFiles(server));
      await reload(server);
      if (outcome.changes.length) lastReplace = outcome.changes;
      const did = outcome.changes.length ? `Replaced ${count(outcome.replaced, "match", "matches")} in ${count(outcome.changes.length, "file")}.` : "Nothing was replaced.";
      const skipped = outcome.skipped.length
        ? ` Skipped ${count(outcome.skipped.length, "file")}: ${outcome.skipped.slice(0, 3).map((s) => `${s.path} (${s.why})`).join(", ")}${outcome.skipped.length > 3 ? ", …" : ""}.`
        : "";
      const undoKey = this.shortcuts.shown("undo");
      this.message = { text: did + skipped + (outcome.changes.length && undoKey ? ` ${undoKey} undoes it.` : ""), bad: outcome.skipped.length > 0 };
      this.busy = false;
      await this.runSearch();
      cx.notify();
    });
  }

  /** Puts back the text from before the last replace. @param {Context} cx */
  undoLast(cx) {
    if (this.busy) return;
    if (!lastReplace.length) { this.message = { text: "There is no replace to undo.", bad: false }; return; }
    const changes = lastReplace;
    const server = this.ctx?.server ?? null;
    lastReplace = [];
    this.busy = true;
    cx.spawn(async (cx) => {
      const { restored, kept } = await undo(changes);
      await reload(server);
      this.message = { text: `Restored ${count(restored, "file")}.` + (kept ? ` ${count(kept, "file")} changed since the replace and stayed as they are.` : ""), bad: kept > 0 };
      this.busy = false;
      await this.runSearch();
      cx.notify();
    });
  }

  /** Takes the selected file or line off the list, so a replace leaves it alone. */
  dismiss() {
    const row = this.rows().rows[this.at];
    if (!row) return;
    if (row.line) row.file.lines = row.file.lines.filter((l) => l !== row.line);
    if (!row.line || !row.file.lines.length) this.result.files = this.result.files.filter((f) => f !== row.file);
    this.select(Math.min(this.at, Math.max(0, this.rows().rows.length - 1)));
  }

  /** @param {string} c @param {Context} cx */
  command(c, cx) {
    // Esc with the settings open closes them, not the dialog. The panel takes its own commands.
    if (c === "cancel" && this.shortcuts.open) { this.shortcuts.back(); return; }
    if (this.shortcuts.command(c)) return;
    if (c === "setup") { this.skipNeovim = false; setShared(SKIP_NEOVIM, false); this.copied = null; this.focusSetup(); return; }
    if (this.inSetup()) {
      // On the setup screen, enter does the screen's main button.
      if (c === "cancel") this.close();
      else if (c === "check" || (c === "open" && this.missingRipgrep)) this.checkAgain(cx);
      else if (c === "skip" || c === "open") { this.skipNeovim = true; setShared(SKIP_NEOVIM, true); this.inputs[this.field].focus(); }
      return;
    }
    const rows = this.rows().rows;
    const wasConfirming = this.confirming;
    if (c !== "replace-all") this.confirming = false;
    if (c === "down" && rows.length) this.select((this.at + 1) % rows.length);
    else if (c === "up" && rows.length) this.select((this.at - 1 + rows.length) % rows.length);
    else if (c === "open") this.open(cx);
    else if (c === "next-field") this.focusField(FIELDS[(FIELDS.indexOf(this.field) + 1) % FIELDS.length]);
    else if (c === "prev-field") this.focusField(FIELDS[(FIELDS.indexOf(this.field) + FIELDS.length - 1) % FIELDS.length]);
    else if (c === "dismiss") this.dismiss();
    else if (c === "undo") this.undoLast(cx);
    else if (c === "replace-one") {
      const row = rows[this.at];
      if (row) this.replace([row.line ? { ...row.file, lines: [row.line] } : row.file], cx);
    } else if (c === "replace-all") {
      if (!this.result.files.length || this.busy) return;
      if (this.result.partial) this.message = { text: "There are more matches than could be listed. Narrow the search before replacing.", bad: true };
      else if (wasConfirming) this.replace(this.result.files, cx);
      else { this.confirming = true; this.message = null; }
    } else if (c === "cancel") {
      if (!wasConfirming) this.close();
    } else if (c.startsWith("toggle-")) {
      const toggle = TOGGLES.find((t) => t.id === c.slice(7));
      if (toggle) this.toggle(toggle.id, cx);
    }
  }

  /** @param {KeyEvent} e @param {Context} cx */
  key(e, cx) {
    // The settings panel takes its opening key, and every key while it is open.
    if (this.shortcuts.key(e, cx)) return;
    const k = e.keystroke;
    const m = e.modifiers;
    // Ctrl with a letter is read from the key and its modifiers, so it works however the app spells the keystroke.
    const ctrl = m.control && !m.shift && !m.alt && !m.platform ? e.key : "";
    // A shortcut's key comes first, since the user can change it. One that is turned off is none of them.
    const c = this.shortcuts.idFor(k)
      || (k === "down" || ctrl === "j" ? "down"
      : k === "up" || ctrl === "k" ? "up"
      : k === "escape" ? "cancel"
      : k === "enter" && this.inSetup() ? "open"
      : k === "tab" ? "next-field"
      : k === "shift-tab" ? "prev-field"
      : "");
    if (!c) return;
    this.command(c, cx);
    cx.notify();
    cx.stop_propagation();
  }

  /** The line under the title: what the search found, or why it failed. @param {import("./kit/theme.js").Theme} t @param {boolean} clipped */
  details(t, clipped) {
    const el = h_flex().flex_1().min_w(0).gap(6).items_center().text_size(SIZE.small).text_color(t.dim);
    if (this.searching || this.busy) return el.child(spinner(t)).child(this.busy ? "Writing files" : "Searching");
    if (this.result.error) return el.child(div().truncate().text_color(t.ansi1 ?? t.blocked).child(this.result.error));
    if (!this.inputs.search.value()) return el.child(div().truncate().child(this.ctx ? this.ctx.root : ""));
    const hits = countHits(this.result.files);
    if (!hits) return el.child("No matches");
    const found = `${this.result.partial ? "More than " : ""}${count(hits, "match", "matches")} in ${count(this.result.files.length, "file")}`;
    return el.child(div().truncate().child(found + (clipped ? `, first ${MAX_ROWS} rows shown` : "")));
  }

  /** The line under the title, with the settings gear at its right. @param {any} line @param {import("./kit/theme.js").Theme} t */
  withGear(line, t) {
    return h_flex().flex_1().min_w(0).gap(8).items_center().child(line).child(this.shortcuts.button(t));
  }

  /** The setup screen. @param {import("./kit/theme.js").Theme} t */
  renderSetup(t) {
    const missing = this.missing();
    const hints = this.shortcuts.showHints;
    const steps = setupSteps(missing);
    const details = div().flex_1().min_w(0).truncate().text_size(SIZE.small).text_color(t.dim)
      .child(`Setup: ${count(steps.length, "step")} left`);
    return frame(t, { id: "find", title: "Find", handle: this.handle, onKey: (e, cx) => this.key(e, cx), fill: true, details: this.withGear(details, t) })
      .child(setupView(t, {
        steps,
        mono: this.mono(),
        copied: this.copied,
        onCopy: (id, text, cx) => { cx.write_to_clipboard(text); this.copied = id; cx.notify(); },
      }))
      .child(divider(t))
      .child(h_flex().flex_none().gap(8).items_center()
        .when(missing.ripgrep, (el) => el.child(keyButton(t, "find-setup-check", "enter", "Check again", true, (cx) => { this.command("check", cx); cx.notify(); })))
        .when(!missing.ripgrep, (el) => el.child(keyButton(t, "find-setup-skip", "enter", "Search this folder without Neovim", true, (cx) => { this.command("skip", cx); cx.notify(); })))
        .child(div().flex_1())
        .when(hints, (el) => el.child(div().text_size(SIZE.small).child(hint(t, ["esc", "close"])))))
      .when(this.shortcuts.open, (el) => this.shortcuts.guard(el).child(this.shortcuts.panel(t)));
  }

  /** @param {Context} _cx */
  render(_cx) {
    const t = colors();
    // The "Show key hints" option: off, the buttons and the bottom line leave their keys out.
    hideKeys(!this.shortcuts.showHints);
    if (this.inSetup()) return this.renderSetup(t);
    const { rows, clipped } = this.rows();
    this.at = Math.max(0, Math.min(this.at, rows.length - 1));
    const replacing = this.inputs.replace.value() !== "" && !this.result.replaceBlocked;
    const mono = this.mono();
    const hits = countHits(this.result.files);
    if (this.reveal && rows.length) { this.scroll.scroll_to_item(this.at); this.reveal = false; }

    /** @param {Field} field */
    const box = (field) => textInput(t, this.inputs[field], this.field === field).flex_1().min_w(0);
    /** @param {ToggleId} id */
    const toggleChip = (id) => {
      const toggle = TOGGLES.find((x) => x.id === id) ?? TOGGLES[0];
      return chip(t, { id: `find-${id}`, label: toggle.label, on: this.options[id], click: (cx) => { this.toggle(id, cx); cx.notify(); } })
        .tooltip(this.shortcuts.shown(`toggle-${id}`) ? `${toggle.tip} (${this.shortcuts.shown(`toggle-${id}`)})` : toggle.tip);
    };
    /** A key hint that also does its command when clicked. @param {string} key @param {string} what @param {string} c */
    const action = (key, what, c) => hint(t, [key, what], { id: `find-do-${c}`, click: (cx) => { this.command(c, cx); cx.notify(); } });
    const hints = this.shortcuts.showHints;
    /** The hints of the shortcuts that are on, with the key each is on now. */
    const shortcutHints = ["replace-one", "dismiss", "undo"].filter((id) => this.shortcuts.shown(id))
      .map((id) => action(this.shortcuts.shown(id), SHORTCUTS.find((s) => s.id === id)?.what ?? "", id));
    /** Without Neovim connected, the way back to the setup screen. It stays when the key hints are hidden. */
    const offerSetup = Boolean(this.ctx) && !this.ctx?.server;

    const list = v_flex().id("find-list").flex_1().min_h(0).overflow_y_scrollbar().track_scroll(this.scroll).gap(ROW_GAP);
    const note = this.result.error ? "The search failed"
      : !this.inputs.search.value() ? "Type to search"
      : this.searching ? "Searching"
      : "No matches";

    return frame(t, { id: "find", title: "Find", handle: this.handle, onKey: (e, cx) => this.key(e, cx), fill: true, details: this.withGear(this.details(t, clipped), t) })
      .child(h_flex().flex_none().gap(8).items_center()
        .child(box("search")).child(toggleChip("matchCase")).child(toggleChip("wholeWord")).child(toggleChip("regex")))
      .child(h_flex().flex_none().gap(8).items_center()
        .child(box("replace")).child(toggleChip("preserveCase"))
        .child(keyButton(t, "find-replace-all", this.replaceAllKey(), "Replace all", hits > 0 && !this.busy, (cx) => { this.command("replace-all", cx); cx.notify(); })))
      .child(h_flex().flex_none().gap(8).items_center()
        .child(box("include")).child(box("exclude")).child(toggleChip("fileOnly")))
      .when(this.confirming, (el) => el.child(banner(t, `Replace ${count(hits, "match", "matches")} in ${count(this.result.files.length, "file")}? Press ${this.replaceAllKey()} again to replace, or esc to cancel.`, t.accent)))
      .when(Boolean(this.message) && !this.confirming, (el) => el.child(banner(t, this.message?.text ?? "", this.message?.bad ? (t.ansi3 ?? t.foreground) : t.foreground)))
      .child(rows.length
        ? list.children(rows.map((row, i) => {
          const click = (/** @type {Context} */ cx) => { this.select(i); cx.notify(); };
          return row.line
            ? lineRow(t, { id: `find-row-${i}`, on: i === this.at, line: row.line, mono, showReplace: replacing, keepCase: this.options.preserveCase, click })
            : fileRow(t, { id: `find-row-${i}`, on: i === this.at, file: row.file, click });
        }))
        : list.child(listNote(t, note)))
      .when(hints || offerSetup, (el) => el.child(divider(t)).child(h_flex().flex_none().flex_wrap().gap(12).text_size(SIZE.small)
        .when(hints, (row) => row
          .child(hint(t, ["↑/↓", "move"]))
          .child(action("enter", "open in Neovim", "open"))
          .child(hint(t, ["tab", "next box"]))
          .children(shortcutHints)
          .child(hint(t, ["ctrl-,", "settings"])))
        .when(offerSetup, (row) => row.child(hint(t, ["setup", "connect Neovim"], { id: "find-do-setup", click: (cx) => { this.command("setup", cx); cx.notify(); } })))
        .when(hints, (row) => row.child(hint(t, ["esc", "close"])))))
      .when(this.shortcuts.open, (el) => this.shortcuts.guard(el).child(this.shortcuts.panel(t)));
  }
}
