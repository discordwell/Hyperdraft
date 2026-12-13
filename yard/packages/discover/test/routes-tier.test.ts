// The routes measure read at a tier (asks delve T3-routes-tier, A3-scaler-as-run-plays; `discover:routes --tier`): every
// card a deck adds stands at the tier the starter is raised to, so a scaler that counts raised cards is read in a deck
// that holds them; without a tier, the starter's own as before.

import { describe, expect, it } from "vitest";
import { deckOf } from "../src/index.ts";

const base = { deck: [["strike", false, 2], ["guard", false, 2]] as const, relics: [] };

describe("a deck the routes measure reads", () => {
  it("adds each card at the tier it is read at", () => {
    expect(deckOf(base, ["temper", "pick"], false, 2).deck.slice(2)).toEqual([["temper", false, 2], ["pick", false, 2]]);
  });

  it("adds each card at the starter's tier where it reads at none", () => {
    expect(deckOf(base, ["temper"], false).deck.slice(2)).toEqual([["temper", false]]);
  });
});
