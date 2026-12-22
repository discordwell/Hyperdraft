// One command at a time writes a file of rows: a second would play the same runs again. The one that writes keeps its
// process id in `<file>.lock` beside it; a lock whose process is gone holds nothing.

import { linkSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { atEnd } from "../../tmp/src/index.ts";

/** Another command writes the file. A command that starts this one knows it by these words. */
export const HELD = "is being written by another command";
export class Held extends Error {}

/** Holds `file` until this process ends, or throws Held. */
export function holdFile(file: string): void {
  const lock = `${file}.lock`;
  const mine = `${lock}.${process.pid}`;
  // Made whole and then put in its place: whoever finds a lock there finds a process in it.
  writeFileSync(mine, String(process.pid));
  try {
    while (!placed(mine, lock)) {
      const its = lockIn(file);
      if (its === null) continue;
      if (alive(its)) throw new Held(`${file} ${HELD} (process ${its})`);
      rmSync(lock, { force: true });
    }
  } finally {
    rmSync(mine, { force: true });
  }
  atEnd(() => rmSync(lock, { force: true }));
}

/** Whether a command writes `file` now. */
export function isHeld(file: string): boolean {
  const its = lockIn(file);
  return its !== null && alive(its);
}

/** The process the file's lock names; null where there is no lock. */
function lockIn(file: string): number | null {
  try {
    return Number(readFileSync(`${file}.lock`, "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return null;
  }
}

function placed(from: string, to: string): boolean {
  try {
    linkSync(from, to);
    return true;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
    return false;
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
