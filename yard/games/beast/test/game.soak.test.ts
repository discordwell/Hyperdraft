// The probe pack's slow tests (`pnpm game:soak`; T4 unit pack): whole runs on the Site's plan from its first row to the
// run's end, on both difficulties, with Tier 0's deep invariants on every step: by the searching player (t2), which wins
// fights and so walks the plan, its rewards, its Rest, Read and Shop rooms and its Stores; and by the greedy policy.
// Dev seeds.
//
// These hold that every run ends and every step is sound, not how far a run goes.

import { describe, expect, it } from "vitest";
import { emptyStats, greedyPolicy, makeBot, playMeasuredRun, playRun, rand, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";

const SEEDS = seedsOf("dev", 6);

describe("whole runs of the probe pack on the Site's plan", () => {
  for (const difficulty of ["regular", "hard"] as const) {
    it(`t2, ${difficulty}: every run ends, past the plan's first rows in some, and every step holds Tier 0's invariants, deep`, () => {
      const stats = emptyStats();
      const fights: number[] = [];
      for (const s of SEEDS) {
        const row = playMeasuredRun(game, s, makeBot(game, { bot: "t2" }), stats, { difficulty, cap: 40_000, tier0: "deep" });
        expect([s, row.result]).not.toEqual([s, "capped"]);
        fights.push(row.encounters);
      }
      expect(Math.max(...fights)).toBeGreaterThan(2);
    });

    it(`greedy, ${difficulty}: every run ends, and every step holds Tier 0's invariants, deep`, () => {
      for (const s of SEEDS) {
        const r = playRun(game, s, difficulty, rand(s), { cap: 40_000, deep: true, policy: greedyPolicy });
        expect([s, r.result]).not.toEqual([s, "capped"]);
      }
    });
  }
});
