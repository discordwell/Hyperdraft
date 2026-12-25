// The strength measure's seed pools never share a fight (2026-12-10). A confirm pool that
// replays the dev pool's fights confirms nothing: on the scaffold's three cases the measure's seed 2 replayed 69 of seed
// 1's 99 fights, because pools sat 10,000 seeds apart and a pool of 33 shuffles spans 33,000.

import { describe, expect, it } from "vitest";
import { fightSeed } from "../src/lab.ts";
import { strengthSeedBase } from "../src/strength.ts";
import type { Gauntlet } from "../src/types.ts";

/** Every fight seed of the pool `seed` reads, for a game of `cases` cases at `fights` fights an arm (the bin's shape). */
function pool(seed: number, cases: number, fights = 100): Set<number> {
  const shuffles = Math.max(1, Math.floor(fights / cases));
  const g: Gauntlet = { fights: Array.from({ length: cases }, (_, i) => ({ case: `c${i}`, difficulty: "hard", hp: 60 })), shuffles, seedBase: strengthSeedBase(seed, shuffles), death: 24 };
  const out = new Set<number>();
  for (let i = 0; i < cases; i++) for (let k = 0; k < shuffles; k++) out.add(fightSeed(g, i, k));
  return out;
}

const shared = (a: Set<number>, b: Set<number>): number => [...a].filter((x) => b.has(x)).length;

describe("the strength measure's seed pools", () => {
  // Bug 2026-12-10: a second reading played 69 of the first one's 99 fights over again.
  it("share no fight, on a game of three cases as on one of many", () => {
    for (const cases of [1, 3, 7, 20, 66]) {
      const pools = Array.from({ length: 20 }, (_, s) => pool(s + 1, cases));
      for (let a = 0; a < pools.length; a++) for (let b = a + 1; b < pools.length; b++) expect(shared(pools[a]!, pools[b]!), `${cases} cases, seeds ${a + 1} and ${b + 1}`).toBe(0);
    }
    // The soak's shape: 48 fights over the scaffold's three cases.
    expect(shared(pool(1, 3, 48), pool(2, 3, 48))).toBe(0);
  });

  it("keeps the base of seed 1, and of every seed on a game of ten cases or more, so the readings on record stand", () => {
    for (const shuffles of [1, 5, 10, 16, 33]) expect(strengthSeedBase(1, shuffles)).toBe(7_110_000);
    for (const seed of [1, 2, 3, 4]) for (const shuffles of [1, 5, 10]) expect(strengthSeedBase(seed, shuffles)).toBe(7_100_000 + 10_000 * seed);
  });
});
