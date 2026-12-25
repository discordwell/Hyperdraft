// P-rules' tests for the pool (A3 r1's contract, 2026-12-17; the run's results/A3/r1/p1/contract.md): the bold list's
// changes to the probe's words (synthesis 3: B2, B3, B4, B7, B8), the fixer's F4 copy rule on the probe's powers, the
// probe's trophies worded from data (TT-0.3) and the starter's shape. Each fails by design until P-rules builds it; the
// numbers are the synthesis's rules, the cards' numbers the pack's. P-rules owns this file from here and adds a test for
// each rule it builds.

import { describe, expect, it } from "vitest";
import { cloneState, newRun, rngKeys, rollCardOffer, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";

describe("P-rules: the probe's words and trophies, the rest of what the pool changes", () => {

  // Synthesis 12.4 and B5.14-rarity-boss: the chance of a rare rises a point for each common offered, and a boss offers
  // rares only.
  it("12.4: offers at 55, 38 and 7 (a Hard room 35, 45 and 20), a rare's chance rising for each common, and a boss's offer all rares", () => {
    const eco = game.content.economy;
    expect([eco.offerOdds.normal, eco.offerOdds.elite]).toEqual([
      { common: 5500, uncommon: 3800, rare: 700 },
      { common: 3500, uncommon: 4500, rare: 2000 },
    ]);
    expect(eco.rarePity.perCommon).toBeGreaterThan(0);
    for (const n of [1, 2, 3, 4, 5]) {
      const run = cloneState(newRun(game, { seed: seed(1000000 + n), difficulty: "regular" })).run;
      const offer = rollCardOffer(game, run, rngKeys.firstChoice(), "boss");
      expect(offer.length).toBeGreaterThan(0);
      expect(offer.map((o) => game.content.cards[o.card]!.rarity)).toEqual(offer.map(() => "rare"));
    }
  });
});
