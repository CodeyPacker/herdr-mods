# find

Project find and replace for Neovim, as a Herdr dialog. Press a key in Neovim, type, and the matches list by file with each match marked. With text in Replace, each match shows what it becomes.

Search runs [ripgrep](https://github.com/BurntSushi/ripgrep) (`rg`). Replacing with a regular expression needs ripgrep 15 or newer: older versions do not report what each match becomes. Replace writes the files on disk, then has Neovim read them again.

## Keys

| Key | What it does |
|---|---|
| `up` / `down`, `ctrl-k` / `ctrl-j` | Move through the rows |
| `enter` | Show the selected result in Neovim and close |
| `tab` / `shift-tab` | Next or previous box |
| `ctrl-c` | Match case |
| `ctrl-w` | Whole word |
| `ctrl-r` | Regular expression |
| `ctrl-p` | Preserve case when replacing |
| `ctrl-f` | Search only the current file |
| `ctrl-enter` (`cmd-enter` on a Mac) | Replace all. Press it twice: the first press asks |
| `ctrl-.` | Replace the selected file, or the selected line |
| `ctrl-x` | Take the selected file or line off the list, so a replace leaves it alone |
| `ctrl-z` | Undo the last replace |
| `esc` | Close |

The two files boxes take entries split by commas. `.json` means every file with that ending. Anything else is a ripgrep glob: `dist/`, `*.min.js`, `src/**`.

## What replace does and does not do

- A file is written only if its matched lines still read as they did in the search.
- A file with unsaved edits in Neovim is skipped and named in the message.
- Files over 1 MiB are not searched, so they are never replaced.
- Undo (`ctrl-z`) puts back the last replace. It leaves alone any file that changed since.
- Replaced files are not in Neovim's own undo history.

## Neovim's side

Neovim writes `~/.local/state/herdr-find/request.json`, then runs `herdr-app do mod.open --name find`:

```json
{ "server": "<v:servername>", "root": "<folder to search>", "file": "<current file or null>", "search": "<text to look for>", "input": "search", "at": 1764700000 }
```

`at` is `os.time()`. A request older than 15 seconds is ignored, and the mod then searches the focused pane's folder without a Neovim to jump to. `input` is `"search"` or `"replace"`: the box that gets the cursor. When the current buffer has unsaved edits, add `unsaved_copy`: the path of a file holding the buffer's text. "This file" then searches that text, so unsaved lines are found.

`mods/find/neovim.lua` does all of this. It adds `:HerdrFind` and `:HerdrReplace`, and maps alt-shift-f and alt-shift-h to them. Set `vim.g.herdr_find_keys = false` before loading it to map the commands yourself. It needs Neovim 0.10 or newer.

## Install

1. Copy `mods/find` (or link it) into `~/.config/herdr-app/mods/`.
2. Open the command palette in Herdr and run "Find: Find in files".

The dialog then shows what is still missing, each step with a Copy button:

- ripgrep, with the install command for your system (`winget`, `brew`, `apt`, `dnf` or `pacman`).
- The one line for your Neovim config that loads `neovim.lua`:

```lua
pcall(dofile, vim.fn.expand("~/.config/herdr-app/mods/find/neovim.lua"))
```

Without Neovim connected, "Search this folder without Neovim" searches the focused pane's folder. Results then can't be opened in Neovim.

## Files

| File | What it holds |
|---|---|
| `main.js` | The dialog: its state, keys and layout |
| `options.js` | The toggles, their keys, and where the choices are remembered |
| `search.js` | ripgrep's arguments and reading its output |
| `replace.js` | Writing replacements, undo, preserve case |
| `setup.js` | The setup screen: the missing steps and their text to copy |
| `neovim.lua` | Neovim's side: the commands, the keys, the request file |
| `nvim.js` | The request file and the calls back into Neovim |
| `programs.js` | Finding `rg` and `nvim` when Herdr's PATH is out of date |
| `rows.js` | Drawing the file rows and the line rows |
| `kit/` | The shared kit, copied by `scripts/sync-kit.mjs` |
