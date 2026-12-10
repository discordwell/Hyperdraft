// Drive Home's count (docs/yard/delve/mechanic/synthesis.md 2.4, 6.1, promise 25; T3 round 4, LN44, LN62), in one
// place: the Work fires it (work.ts, the op `hitStanding`), the leaf prices what one more thing standing adds to it
// (value.ts), and its words and the forecast say it. The T4 architect wrote it (round 3, 2026-12-10); a unit that needs
// it changed says so to the integrator.

import type { CourseState } from "../types.ts";

/**
 * The things standing on the course now, as Drive Home counts them when it fires: built, on a block (`at` >= 0), not
 * lying flat. A thing built to its left in the same Work counts (the Work built it before it fires); one laid to its
 * right in the same Work does not yet. A Lampstone beside the course (`at` -1) holds no block and does not count; nor
 * does a Raise the Fold lying flat. A drystone wall at no health has left the course, so it is not in `c.built`. A
 * spike standing counts, as any thing does (round 4, `driveSpikes`).
 */
export function standingCount(c: CourseState): number {
  return c.built.filter((b) => b.at >= 0 && !b.flat).length;
}

/** Drive Home's hits, in sizes, for `n` things standing: n(n+1)/2, never under once (n = 0..4: 1, 1, 3, 6, 10). */
export function risingTimes(n: number): number {
  return Math.max(1, (n * (n + 1)) / 2);
}

/**
 * What the `rank`th thing standing adds to Drive Home's hits, in sizes (from 1): the first adds nothing over Drive Home
 * alone, the second 2, the third 3 (1, 3, 6). The leaf's term for the count prices each thing by it (6.1).
 */
export function risingAdds(rank: number): number {
  return rank < 1 ? 0 : risingTimes(rank) - risingTimes(rank - 1);
}
