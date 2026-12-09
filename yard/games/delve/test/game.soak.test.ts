// The probe pack's slow tests (`pnpm game:soak`; T4 unit pack): whole runs from the first fight to the run's end on
// both difficulties, with Tier 0's deep invariants on every step: by the searching player (t2), which wins fights and
// so plays the board, the rewards and the fights the leads open; and by the greedy policy. Dev seeds.
//
// Until X4b's `starterTier` lands a run starts bare (T4 architect, open 1), and no run of either player clears the
// Fell: these hold that every run ends and every step is sound, not how far a run goes.

import { describe, expect, it } from "vitest";
import { emptyStats, greedyPolicy, makeBot, playMeasuredRun, playRun, rand } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

describe("whole runs of the probe pack", () => {
  for (const difficulty of ["regular", "hard"] as const) {
    it(`t2, ${difficulty}: every run ends, past the first fight in some, and every step holds Tier 0's invariants, deep`, () => {
      const stats = emptyStats();
      const fights: number[] = [];
      for (const s of SEEDS) {
        const row = playMeasuredRun(game, s, makeBot(game, { bot: "t2" }), stats, { difficulty, cap: 20_000, tier0: "deep" });
        expect([s, row.result]).not.toEqual([s, "capped"]);
        fights.push(row.encounters);
      }
      expect(Math.max(...fights)).toBeGreaterThan(1);
    });

    it(`greedy, ${difficulty}: every run ends, and every step holds Tier 0's invariants, deep`, () => {
      for (const s of SEEDS) {
        const r = playRun(game, s, difficulty, rand(s), { cap: 20_000, deep: true, policy: greedyPolicy });
        expect([s, r.result]).not.toEqual([s, "capped"]);
      }
    });
  }
});
