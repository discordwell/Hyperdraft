// One command at a time writes a file of rows: a second would play the same runs again and write each of them twice.

import { linkSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { atEnd } from "../../tmp/src/index.ts";

/** What a command says of a file another one holds; a command that started it knows by these words to wait. */
export const HELD = "is being written by another command";

/** Takes `file` for this process until it ends, by `<file>.lock`; or names the process that has it and still runs. */
export function holdFile(file: string): { readonly heldBy: number } | null {
  const lock = `${file}.lock`;
  // Linked in place with the number already in it: a command started at the same moment never finds the lock empty.
  const mine = `${lock}.${process.pid}`;
  writeFileSync(mine, String(process.pid));
  try {
    for (let tries = 0; ; tries++) {
      try {
        linkSync(mine, lock);
        break;
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "EEXIST" || tries > 3) throw e;
        const pid = pidIn(lock);
        // Let go since. The lock is not removed: it may be a third command's by now.
        if (pid === null) continue;
        if (alive(pid)) return { heldBy: pid };
        rmSync(lock, { force: true });
      }
    }
  } finally {
    rmSync(mine, { force: true });
  }
  atEnd(() => rmSync(lock, { force: true }));
  return null;
}

/** Whether a process that still runs has `file`. */
export function isHeld(file: string): boolean {
  const pid = pidIn(`${file}.lock`);
  return pid !== null && alive(pid);
}

/** Null: there is no lock, or it was let go between the look and the read. */
function pidIn(lock: string): number | null {
  try {
    return Number(readFileSync(lock, "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}

function alive(pid: number): boolean {
  if (!Number.isInteger(pid) || pid < 1) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "EPERM";
  }
}
