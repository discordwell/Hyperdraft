// A card its module fires is seen by the run policy (harness unit HX-b; ask beast T5-run-blind). The third game's cards act
// through the cage's and the dare's operations, which the policy gave no feature, so its measuring player took Take
// Cover 20 times of 20 and Encore, the census's second card, 0 of 21. A module prices what one play of its card does
// (core Mechanic.cardWorth), and the policy weighs it as it weighs a relic's worth.

import { describe, expect, it } from "vitest";
import type { CardId, Game, Mechanic } from "@yard/core";
import { cardFeatures, deckShares } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const LOOK = "scaffold_look" as CardId;

function priced(worth: number): Game {
  const defining = scaffold.rules.mechanics.defining;
  const m: Mechanic = { ...defining, cardWorth: (_g, card, upgraded) => (card === LOOK ? worth * (upgraded ? 2 : 1) : 0) };
  return { ...scaffold, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, defining: m } } } as Game;
}

describe("a card its module prices", () => {
  it("carries the module's worth of a play as its feature, upgraded as the module says, and none without it", () => {
    const rates = { plays: 10, turns: 5, counts: {}, hooks: {} } as never;
    const shares = {} as ReturnType<typeof deckShares>;
    expect(cardFeatures(priced(4), LOOK, false, rates, shares)["misc"]).toBe(4);
    expect(cardFeatures(priced(4), LOOK, true, rates, shares)["misc"]).toBe(8);
    expect(cardFeatures(scaffold as Game, LOOK, false, rates, shares)["misc"]).toBeUndefined();
  });
});
