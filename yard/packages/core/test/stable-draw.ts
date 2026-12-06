// Rule 129's promise for a draw from a pool (rng.ts drawFrom, rollFrom) and
// a shuffle, checked over every candidate: a candidate that leaves changes
// the draw only where it would have been drawn. Used by the rule 129 tests.

import { expect } from "vitest";

export const SEEDS = Array.from({ length: 30 }, (_, i) => i + 1);

/**
 * Rule 129's two promises for one draw, over every candidate of the pool.
 * `draw(gone)` is the draw with `gone` out of the pool (null: the whole
 * pool). Without a candidate it did not draw, it draws the same in the same
 * places. Without one it drew, the places before that one's are unchanged,
 * every other candidate it drew is drawn again, and one other takes the
 * missing one's room. Returns how many candidates of each kind were checked.
 */
export function expectStable<T>(label: string, pool: readonly T[], draw: (gone: T | null) => readonly T[]): { drawn: number; notDrawn: number } {
  const all = draw(null);
  let drawn = 0;
  let notDrawn = 0;
  for (const gone of pool) {
    const without = draw(gone);
    const at = all.indexOf(gone);
    if (at === -1) {
      expect(without, `${label}: ${String(gone)} out of the pool, not drawn`).toEqual(all);
      notDrawn++;
      continue;
    }
    drawn++;
    const why = `${label}: ${String(gone)} out of the pool, drawn in place ${at} of [${all.join(",")}], now [${without.join(",")}]`;
    expect(without.slice(0, at), why).toEqual(all.slice(0, at));
    expect(without, why).not.toContain(gone);
    expect(without.length, why).toBe(all.length);
    for (const kept of all) if (kept !== gone) expect(without, why).toContain(kept);
  }
  return { drawn, notDrawn };
}

/** Sums the counts over the seeds, and checks both promises were put to the test. */
export function overSeeds(check: (n: number) => { drawn: number; notDrawn: number }): void {
  let drawn = 0;
  let notDrawn = 0;
  for (const n of SEEDS) {
    const c = check(n);
    drawn += c.drawn;
    notDrawn += c.notDrawn;
  }
  expect(drawn).toBeGreaterThan(10);
  expect(notDrawn).toBeGreaterThan(10);
}

