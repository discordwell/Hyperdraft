// The `client` project's setup file (vitest.config.ts), read again before each of its test files. They share a worker, and the
// page asks for parts of itself without waiting for them: the sounds with the first press, a drawer's words. One still on its
// way as a file ends is refused, and the next file, asking for the same just then, was refused with it: `audio/heard` did not
// load behind `encounter/first-lift` in one run of four (25 December 2026). So a file is over when all it asked for is here.
//
// Nor may it leave the page as one he has just gone back to (pace.ts `isBack`), which makes no sound and plays nothing:
// `encounter/fx` heard no symbol fly behind `encounter/rule-slip` in one run of five (25 December 2026).

import { afterAll, vi } from "vitest";
import { isBack } from "../src/shared/app/pace.ts";

afterAll(async () => {
  await vi.dynamicImportSettled();
  if (isBack()) throw new Error("this file goes back by UNDO and ends before the page stands (pace.ts goesBack): the next one in its worker makes no sound. Give it a requestAnimationFrame that fires, and wait until isBack() is false");
});
