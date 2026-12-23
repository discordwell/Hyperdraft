// The Hall Miner a notch of the King's calls steps onto her course (2026-12-22, as asked: "he takes the block furthest right
// that has not fired yet in this Work, and what lies there does not fire until he is felled"): of 22 decks that came to the
// King with 45 health or more he ended 3, and more health had made him longer and no harder.

import type { CourseState, FoeState } from "../../types.ts";

/** The Hall Miners who stand on a block. */
const men = (c: CourseState): FoeState[] => Object.values(c.foes ?? {}).filter((me) => me.ask === "hallminer" && me.at !== undefined);

/**
 * The block the next one steps onto: of those with none of his fellows on them the last the Work has yet to come to, an
 * empty one too; where it has come to them all, or none is under way, the last there is. Null with one on every block.
 */
export function stepsTo(c: CourseState): number | null {
  const taken = new Set(men(c).map((me) => me.at));
  const free = Array.from({ length: c.len }, (_, b) => b).filter((b) => !taken.has(b));
  return free.findLast((b) => b >= (c.yet ?? 0)) ?? free.at(-1) ?? null;
}

/** Whether one of them stands on any of `width` blocks from `at`: nothing there does anything, a dig neither. */
export const trodden = (c: CourseState, at: number, width = 1): boolean => at >= 0 && men(c).some((me) => at <= me.at! && me.at! < at + width);

/** The block nearest to `at` with none of them on it, of two as near the one further left; `at` itself with one on every block. */
export function clearOf(c: CourseState, at: number): number {
  const free = Array.from({ length: c.len }, (_, b) => b).filter((b) => !trodden(c, b));
  return free.reduce((best, b) => (best === null || Math.abs(b - at) < Math.abs(best - at) ? b : best), null as number | null) ?? at;
}

/** The course has closed up over the block `gone`: a man right of it goes with his block, and one who stood on it steps onto another. */
export function stepAside(c: CourseState, gone: number): void {
  const off = men(c).filter((me) => me.at === gone);
  for (const me of off) delete me.at;
  for (const me of men(c)) if (me.at! > gone) me.at! -= 1;
  for (const me of off) {
    const to = stepsTo(c);
    if (to !== null) me.at = to;
  }
}
