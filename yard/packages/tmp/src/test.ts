// A test's temp folder, removed when its test file ends. vitest drops an afterAll registered while a file runs (in a
// beforeAll or a test), so the hook is registered once for every file, by setup.ts, and covers a folder made anywhere.
// It is a tempDir too: a worker killed before its file ends removes it (vitest ends its fork workers with SIGTERM), a
// worker thread a test starts hands it to the test's thread, and a process a test starts removes it when it ends.

import { isMainThread } from "node:worker_threads";
import { afterAll } from "vitest";
import { handed, removeDir, tempDir } from "./index.ts";

const made = new Set<string>();
let armed = false;

if (isMainThread)
  handed.addEventListener("message", (e) => {
    if (armed) made.add(String((e as MessageEvent).data));
  });

/** setup.ts's, for each test file: removes the folders testDir made in it, after the file's own last hook. */
export function armTestFile(): void {
  armed = true;
  afterAll(() => {
    for (const dir of made) removeDir(dir);
    made.clear();
  });
}

/** A new folder in the OS temp folder, removed when this test file ends, whatever its tests did. */
export function testDir(prefix: string): string {
  const dir = tempDir(prefix);
  if (armed) made.add(dir);
  return dir;
}
