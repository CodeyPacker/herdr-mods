// Runs a program by name, and finds it when Herdr can't. Herdr's PATH can differ from the
// user's: on Windows a program installed since Herdr started (ripgrep from winget, say) is
// missing, and on macOS and Linux so is a folder that only the shell's start-up files add
// (Homebrew, ~/.cargo/bin). Then the full path is looked up once and remembered.
import { exec, window } from "herdr";

/** @typedef {import("herdr").ExecResult} ExecResult */

/** The full path of each program that had to be looked up. Shared by every copy of the mod. @type {Map<string, string>} */
const found = new Map();

/** @param {unknown} e */
const message = (e) => String(/** @type {any} */ (e)?.message ?? e);

/**
 * The program's full path. On Windows, from the PATH on record for the machine and the user.
 * On macOS and Linux, from the user's own shell started as a login shell.
 * @param {string} name a plain program name, such as "rg" @returns {Promise<string | null>}
 */
async function locate(name) {
  if (!/^[\w.-]+$/.test(name)) return null;
  if (window()?.platform !== "windows") {
    try {
      const out = await exec("sh", ["-c", `"\${SHELL:-sh}" -lc "command -v ${name}"`]);
      // Start-up files can print their own lines first. The path is the last line.
      const path = out.stdout.trim().split("\n").pop()?.trim() ?? "";
      return out.code === 0 && path.startsWith("/") ? path : null;
    } catch {
      return null;
    }
  }
  const script = `$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User'); `
    + `(Get-Command ${name} -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source`;
  for (const shell of ["pwsh", "powershell.exe"]) {
    try {
      const out = await exec(shell, ["-NoProfile", "-NonInteractive", "-Command", script]);
      const path = out.stdout.trim();
      if (out.code === 0 && path) return path;
    } catch { /* try the next shell */ }
  }
  return null;
}

/**
 * Like Herdr's exec, but a program Herdr can't find by name is looked up and run by its full path.
 * @param {string} name @param {string[]} args @param {{ cwd?: string, timeout?: number }} [options]
 * @returns {Promise<ExecResult>}
 */
export async function runProgram(name, args, options) {
  const known = found.get(name);
  try {
    return await exec(known ?? name, args, options);
  } catch (e) {
    if (known || !/not found/i.test(message(e))) throw e;
    const path = await locate(name);
    if (!path) throw e;
    found.set(name, path);
    return exec(path, args, options);
  }
}
