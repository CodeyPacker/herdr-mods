# Find

A dialog for project find and replace, opened from Neovim. It searches with
ripgrep, lists the matches by file, shows what a replace will write, and
jumps to a result in the Neovim that opened it.

![Find](preview.png)

## What you see

A 920 px wide dialog, 82% of the window tall, using the shared kit's frame:
theme `popover` background, 16 px corners, a 1 px `border`, 22 px padding
and 14 px gaps. The title is "Find" in 16 px semibold. Beside it, 11 px dim
text shows the folder being searched, then "13 matches in 6 files" once
there is a search, or the error in red. A spinner shows while ripgrep runs
or files are written. The settings gear and "Esc" sit at the right.

Three rows of boxes, each 32 px tall:

- Search, then three chips: `Aa` match case, `ab` whole word, `.*` regular
  expression.
- Replace, then the `AB` preserve case chip and a "Replace all" button that
  shows its key.
- "Files to include" and "Files to exclude", then the "This file" chip.

A chip that is on uses the accent color. The box with the keyboard has the
accent border.

Below is a scrolling list. A file row shows the file's name, its folder in
dim text, and its match count at the right. Under it, one row per matching
line: the line number, then the line in the terminals' font with each match
on a highlighted background. With text in Replace, each match is struck
through in red and followed by its replacement in green. The selected row
uses the theme's `selected` background. The list draws at most 400 rows and
says so when there are more.

A banner above the list asks before a replace-all and reports what the last
replace or undo did. A divider and a wrapping line of key hints finish the
dialog. Three of the hints are also buttons.

When something is missing, the setup screen shows in place of all this:
numbered cards, each with a title, two lines of text, the command or code
in a bordered line with a Copy button, and what to do next. The bottom has
one button: "Check again" while ripgrep is missing, else "Search this
folder without Neovim".

## How it behaves

- Neovim opens it with `alt-shift-f` or `:HerdrFind`, and with
  `alt-shift-h` or `:HerdrReplace` for the keyboard in the Replace box. The
  word under the cursor, or the selection, is put in Search and selected,
  so typing replaces it.
- The folder searched is the current file's git repo, else Neovim's working
  folder.
- Typing in any box searches again after 160 ms. An older search's answer
  is dropped.
- Up/down or `ctrl-k`/`ctrl-j` move through the rows and wrap. `tab` and
  `shift-tab` move between the boxes. `enter` shows the selected result in
  Neovim (file, line and column, centered) and closes the dialog.
- `ctrl-c`, `ctrl-w`, `ctrl-r`, `ctrl-p` and `ctrl-f` switch the five
  chips. The choices and the two files boxes are remembered. "This file" is
  not: it starts off each time.
- The files boxes take entries split by commas. `.json` means every file
  with that ending. Anything else is a ripgrep glob: `dist/`, `*.min.js`,
  `src/**`.
- "This file" searches the file Neovim is showing. When that buffer has
  unsaved edits, Neovim sends a copy of its text and that is searched, so
  unsaved lines are found.
- `ctrl-enter` (`cmd-enter` on a Mac) replaces every match. The first press
  asks, the second replaces, anything else cancels. `ctrl-.` replaces the
  selected file or line with no question. `ctrl-x` takes the selected file
  or line off the list, so a replace leaves it alone.
- A file is written only if its matched lines still read as they did in the
  search. A file with unsaved edits in Neovim is skipped and named in the
  message. Line endings and a byte order mark are kept.
- `ctrl-z` puts back the last replace, also after the dialog was closed and
  opened again. It leaves alone any file that changed since.
- After a replace or an undo, Neovim reads the changed files again
  (`checktime`).
- `ctrl-,` or the gear opens the settings: "Show key hints", and a row per
  ctrl key above to turn it off or move it to another key. With the hints
  off, the bottom line and the keys on buttons are left out and the keys
  still work. `esc` closes the settings first, then cancels a replace-all
  question, then closes the dialog.
- Opened without Neovim (the command palette's "Find: Find in files", or
  the key in `keys.json`), the setup screen shows the line for the Neovim
  config. "Search this folder without Neovim" skips it from then on and
  searches the focused pane's folder. A "setup" link at the bottom brings
  the step back. When ripgrep can't be run, the screen shows the install
  command for the system first.

## Built from

- `mods/find/main.js` is the dialog: its state, keys and layout.
  `options.js` holds the toggles, `search.js` ripgrep's arguments and its
  output, `replace.js` writing, undo and preserve case, `nvim.js` the
  request file and the calls into Neovim, `programs.js` finding `rg` and
  `nvim` when Herdr's PATH is out of date, `rows.js` the list rows,
  `setup.js` the setup screen, and `kit/` the shared UI parts.
- `mods/find/neovim.lua` is Neovim's side, loaded with
  `pcall(dofile, vim.fn.expand("~/.config/herdr-app/mods/find/neovim.lua"))`.
  It adds `:HerdrFind` and `:HerdrReplace` and maps `alt-shift-f` and
  `alt-shift-h`. `vim.g.herdr_find_keys = false` before that line leaves
  the keys to you.
- `mod.json`: `place: "none"`, title "Find", a dialog overlay with width
  920, height 0.82 and `frame: "none"`, and one palette entry that runs
  `mod.open` with `name: "find"`. `keys.json` maps `ctrl-a f` to
  `mod.open:find`.
- The request: Neovim writes `~/.local/state/herdr-find/request.json`, then
  runs `herdr-app do mod.open --name find`.

  ```json
  { "server": "<v:servername>", "root": "<folder to search>", "file": "<current file or null>", "search": "<text to look for>", "input": "search", "at": 1764700000 }
  ```

  `at` is `os.time()`, and a request older than 15 seconds is ignored.
  `input` is `"search"` or `"replace"`. `unsaved_copy` is the path of a file
  holding the buffer's text, sent when the buffer has unsaved edits.
- Search: `rg --json --max-filesize 1M`, with `--fixed-strings` unless the
  regular expression chip is on, `--word-regexp`, `--glob` per files entry
  and `--replace` for the preview. Replacements are read from ripgrep's
  output, not worked out in the mod.
- Neovim calls: `nvim --headless --server <address> --remote-expr <expr>`,
  for the jump, the list of unsaved buffers and `checktime`.
- Uses `props`, `exec`, `readTextFile`, `writeTextFile`, `shared`,
  `setShared`, `nextCommand`, `closeOverlay`, `appHome` and `window` from
  `herdr`, and native InputState and ScrollHandle. Arguments are separate
  array items, never shell strings. Every key is also a command:
  `herdr-app do find.<command>`.
- Saved in Herdr's shared state: `find.options` (the chips and files
  boxes), `find.saved.settings` (the settings panel) and
  `find.setup.skipNeovim`.
- `preview.png` is the screenshot-based promotional image. `thumbnail.png`
  holds the same artwork.

## Watch out

- Needs ripgrep on the machine Herdr runs on. Replacing with a regular
  expression needs ripgrep 15 or newer: older versions do not report what
  each match becomes, and the mod then refuses to replace.
- Needs Neovim 0.10 or newer and `herdr-app` on Neovim's PATH.
- Replace writes files on disk. Replaced files are not in Neovim's own undo
  history: use `ctrl-z` in the dialog, or git.
- Files over 1 MiB are not searched, so they are never replaced.
- When there are more matches than could be listed, replace-all is refused
  until the search is narrowed.
- Herdr binds `alt-shift-h` itself, so inside Herdr that key does not reach
  Neovim. `:HerdrReplace` works, or map another key.
- It reads one small file in `~/.local/state/herdr-find/`, and looks up
  `rg` and `nvim` through the login shell (PowerShell on Windows) when they
  are not on Herdr's PATH. It contacts nothing on the network.
- Built and tested on Windows, and its search and replace code on Linux.
  macOS is untested.
