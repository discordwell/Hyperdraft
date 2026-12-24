// What lies on the blocks of the course (2026-12-24): ice, sand, a stone a foe left, the marks her tools have made, a drilled
// hole and the light of this turn. Each is kept by its block, from 0. So it stays where it is when a foe pushes the things
// along the row, and when a foe takes a block it goes with it.

import type { CourseState } from "../types.ts";

/** The course has closed up over the block `gone`: what lay there is gone with it, and what lay right of it has come along. */
export function closeOver(c: CourseState, gone: number): void {
  const now = (block: number): readonly number[] => (block === gone ? [] : [block > gone ? block - 1 : block]);
  for (const kind of ["sand", "stones", "marks", "holes"] as const) {
    const on = c[kind];
    if (on !== undefined) c[kind] = Object.fromEntries(Object.entries(on).flatMap(([block, n]) => now(Number(block)).map((b) => [String(b), n])));
  }
  if (c.rime.at !== undefined) {
    const at = c.rime.at.flatMap(now);
    c.rime = { ...c.rime, n: c.rime.n - (c.rime.at.length - at.length), at };
  }
  if (c.shines !== undefined) c.shines = c.shines.flatMap(now);
}
