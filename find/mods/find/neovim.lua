-- Neovim's side of Herdr's Find mod. Load it from your Neovim config with one line
-- (the mod's setup screen shows the line with the right path for your machine):
--
--   pcall(dofile, vim.fn.expand("~/.config/herdr-app/mods/find/neovim.lua"))
--
-- It adds :HerdrFind and :HerdrReplace, and maps alt-shift-f and alt-shift-h to them.
-- To pick your own keys, set `vim.g.herdr_find_keys = false` before the line above
-- and map the two commands yourself.
--
-- How it works: it writes a small request file that says which Neovim is asking and
-- what to look for, then asks Herdr to open the mod. The mod runs the search and talks
-- back to this Neovim through its server address (v:servername). Needs Neovim 0.10+.

-- The mod reads the same path.
local REQUEST = vim.fs.joinpath(vim.uv.os_homedir(), ".local", "state", "herdr-find", "request.json")

-- Folder to search: the current file's git repo, else Neovim's working folder.
local function project_root()
  local file = vim.api.nvim_buf_get_name(0)
  return (file ~= "" and vim.fs.root(file, ".git")) or vim.fn.getcwd()
end

-- The text to look for: the selection in visual mode, else the word under the cursor.
local function selected_text()
  local mode = vim.fn.mode()
  if mode == "v" or mode == "V" or mode == "\22" then
    local lines = vim.fn.getregion(vim.fn.getpos("v"), vim.fn.getpos("."), { type = mode })
    vim.api.nvim_feedkeys(vim.keycode("<Esc>"), "nx", false)
    return lines[1] or ""
  end
  return vim.fn.expand("<cword>")
end

-- The current buffer's file, or nil for a buffer that is not a file on disk.
local function current_file()
  local file = vim.api.nvim_buf_get_name(0)
  if file == "" or vim.bo.buftype ~= "" or vim.fn.isdirectory(file) == 1 then
    return nil
  end
  return vim.fs.normalize(file)
end

-- input: "search" or "replace", the box to put the cursor in.
local function open(input)
  if vim.fn.executable("herdr-app") == 0 then
    vim.notify("Herdr Find: herdr-app is not on your PATH, so Neovim can't open the dialog.", vim.log.levels.WARN)
    return
  end
  local folder = vim.fs.dirname(REQUEST)
  vim.fn.mkdir(folder, "p")
  local file = current_file()
  -- The mod searches files on disk. Unsaved edits are not there yet, so send
  -- a copy of the buffer's text for the "This file" scope to read.
  local unsaved_copy
  if file and vim.bo.modified then
    unsaved_copy = vim.fs.joinpath(folder, "unsaved-buffer.txt")
    vim.fn.writefile(vim.api.nvim_buf_get_lines(0, 0, -1, false), unsaved_copy)
  end
  local request = {
    server = vim.v.servername,
    root = vim.fs.normalize(project_root()),
    file = file,
    unsaved_copy = unsaved_copy and vim.fs.normalize(unsaved_copy),
    search = selected_text(),
    input = input,
    at = os.time(),
  }
  vim.fn.writefile({ vim.json.encode(request) }, REQUEST)
  vim.system({ "herdr-app", "do", "mod.open", "--name", "find" }, { text = true }, function(out)
    if out.code ~= 0 then
      vim.schedule(function()
        vim.notify("Herdr could not open Find: " .. vim.trim(out.stdout .. out.stderr), vim.log.levels.ERROR)
      end)
    end
  end)
end

vim.api.nvim_create_user_command("HerdrFind", function() open("search") end, { desc = "Find in files, in Herdr" })
vim.api.nvim_create_user_command("HerdrReplace", function() open("replace") end, { desc = "Replace in files, in Herdr" })

if vim.g.herdr_find_keys ~= false then
  vim.keymap.set({ "n", "x" }, "<M-F>", function() open("search") end, { desc = "Find in Files (Herdr)" })
  vim.keymap.set({ "n", "x" }, "<M-H>", function() open("replace") end, { desc = "Replace in Files (Herdr)" })
end
