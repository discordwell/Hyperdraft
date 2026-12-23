// What many test files read and each would make again: made by the first file that asks, once in a run of these tests,
// and read by the others. 21 files each made the scripted frames, most of a minute apiece on a busy machine
// (2026-12-22). It is kept as JSON, so each file reads a copy of its own, and what one does to it no other sees.
//
// The default export is vitest's globalSetup (../vitest.config.ts): the run's folder for them, gone when the run ends.

import { closeSync, existsSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { makeDir, removeDir } from "../../../../packages/tmp/src/index.ts";

const DIR_ENV = "DELVE_TEST_ONCE";

export default function setup(): () => void {
  const dir = makeDir("delve-once-");
  process.env[DIR_ENV] = dir;
  return () => removeDir(dir);
}

/** How long a file waits for another that is making it, before it makes its own: one stopped as it made it never ends. */
const WAIT_MS = 240_000;

const sleep = (ms: number): void => void Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/** Whether this file is the one to make it: the lock is taken by whoever creates it. */
function takes(lock: string): boolean {
  try {
    closeSync(openSync(lock, "wx"));
    return true;
  } catch {
    return false;
  }
}

/** `make()`, plain JSON, under a name of its own. */
export function once<T>(name: string, make: () => T): T {
  const dir = process.env[DIR_ENV];
  if (dir === undefined) return make();
  const file = join(dir, `${name}.json`);
  const lock = `${file}.lock`;
  const until = Date.now() + WAIT_MS;
  while (!existsSync(file)) {
    if (takes(lock)) {
      try {
        writeFileSync(`${file}.part`, JSON.stringify(make()));
        renameSync(`${file}.part`, file);
      } finally {
        rmSync(lock);
      }
    } else if (Date.now() > until) return make();
    else sleep(100);
  }
  return JSON.parse(readFileSync(file, "utf8")) as T;
}
