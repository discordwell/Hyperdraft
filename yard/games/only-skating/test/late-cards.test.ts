// Half the cards offered in Act 2 come fixed and all of them from Act 3 on, a rare never (content/index.ts
// `upgradedOfferByAct`): an offer late in a run is worth more than an Ollie she has had fixed.
import { expect, it } from "vitest";
import type { RngKey } from "../../../packages/core/src/index.ts";
import { newRun, rollCardOffer, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

/** Of the cards of 200 offers in an act: the share that come fixed, common and uncommon together, then rare. */
function fixedIn(act: 1 | 2 | 3 | 4, tier: "normal" | "elite" | "boss" | "rare"): readonly (number | null)[] {
  const { run } = newRun(game, { seed: seed(11), difficulty: "hard" });
  const all = Array.from({ length: 200 }, (_, i) => rollCardOffer(game, { ...structuredClone(run), act }, `late-cards:${act}:${i}` as unknown as RngKey, tier)).flat();
  const share = (rare: boolean): number | null => {
    const of = all.filter((c) => (game.content.cards[c.card]!.rarity === "rare") === rare);
    return of.length === 0 ? null : of.filter((c) => c.tier > 0).length / of.length;
  };
  return [share(false), share(true)];
}

it("offers half its cards fixed in Act 2, all from Act 3 on, none in Act 1, and never a rare", () => {
  for (const tier of ["normal", "elite"] as const) {
    expect(fixedIn(1, tier)).toEqual([0, 0]);
    const [half, rare] = fixedIn(2, tier);
    expect(Math.abs(half! - 0.5), tier).toBeLessThan(0.08);
    expect(rare).toBe(0);
    for (const act of [3, 4] as const) expect(fixedIn(act, tier), `${tier}, Act ${act}`).toEqual([1, 0]);
  }
  // What a boss pays, and a place that pays a rare card.
  for (const tier of ["boss", "rare"] as const) expect(fixedIn(3, tier)).toEqual([null, 0]);
});
