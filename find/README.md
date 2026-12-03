# find

Find and replace across a project, opened from Neovim: the matches listed by file, each one marked, with a preview of what a replace will write.

![find](preview.png)

Press `alt-shift-f` in Neovim (or run `:HerdrFind`) and type. The matches list by file, and `enter` shows the selected one in Neovim. With text in Replace, each match shows what it becomes. `ctrl-enter` replaces everything after asking once, `ctrl-.` replaces the selected file or line, and `ctrl-z` undoes the last replace.

`ctrl-c` match case, `ctrl-w` whole word, `ctrl-r` regular expression, `ctrl-p` preserve case, `ctrl-f` search only the current file. Two boxes take the files to include and to leave out, such as `src/, .ts` and `.json, dist/`. Arrows or `ctrl-j`/`ctrl-k` move, `tab` goes to the next box.

`ctrl-,` or the gear opens the settings: hide the key hints, turn a key off, or move it to another key.

## Needs

- [ripgrep](https://github.com/BurntSushi/ripgrep) (`rg`). Replacing with a regular expression needs ripgrep 15 or newer.
- Neovim 0.10 or newer, with one line in its config.

You do not have to look these up. Open Find once from Herdr's command palette ("Find: Find in files") and the dialog shows what is missing, each step with a Copy button: the install command for your system, and the line for your Neovim config.

## Install

Tell your agent:

```text
Read ~/.config/herdr-app/AGENTS.md, then add this mod: https://github.com/CodeyPacker/herdr-mods/tree/main/find
```

By hand: copy `mods/find` (or symlink it) into `~/.config/herdr-app/mods/`, then add this line to your Neovim config:

```lua
pcall(dofile, vim.fn.expand("~/.config/herdr-app/mods/find/neovim.lua"))
```

To also open Find from Herdr without Neovim, add the key from [`keys.json`](keys.json) to your `~/.config/herdr-app/keys.json`. It then searches the focused pane's folder, and results can't be opened in Neovim.

[`RECIPE.md`](RECIPE.md) has the full details, including what it runs on your machine.
