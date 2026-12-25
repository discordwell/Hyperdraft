// The lean of the offers (content/lean.ts): which builds a deck leans to, and that a fight's cards come up so.

import { describe, expect, it } from "vitest";
import type { CardUid, RunState } from "../../../packages/core/src/index.ts";
import { initialRun, seed } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/cards/index.ts";
import { game } from "../content/index.ts";
import { card } from "../content/keys.ts";
import { LEAN, offerWeight, wantsHeat } from "../content/lean.ts";

/** A run that has found these cards, in this order. */
function found(keys: readonly CardKey[], n = 1): RunState {
  const run = structuredClone(initialRun(game, { seed: seed(n), difficulty: "regular" })) as RunState;
  const first = Math.max(...Object.keys(run.deck).map(Number)) + 1;
  keys.forEach((k, i) => (run.deck[(first + i) as CardUid] = { ...Object.values(run.deck)[0]!, uid: (first + i) as CardUid, card: card(k) }));
  return run;
}

/** The first of a plain fight's three cards: the lean is the same at every place. */
const FIRST: Parameters<typeof offerWeight>[3] = { place: 0, of: 3, tier: "normal", roll: () => 0 };

describe("the lean of the offers", () => {

  it("leans to what makes Heat, three times as much, while the deck holds a card that uses it and none that makes it", () => {
    const weighs = (deck: readonly CardKey[], k: CardKey): number => offerWeight(game, found(deck), card(k), FIRST);
    expect(wantsHeat(found([]))).toBe(false);
    expect(wantsHeat(found(["steam_hammer"]))).toBe(true);
    expect(wantsHeat(found(["steam_hammer", "hot_lunch"]))).toBe(false);
    // Condenser gives back what was spent: with nothing that makes any there is none to give.
    expect(wantsHeat(found(["steam_hammer", "condenser"]))).toBe(true);
    // Whatever build the maker is of, and nothing else moves.
    for (const maker of ["coal_shovel", "hot_lunch", "cow_chips", "shake_the_grate"] as const) expect(weighs(["steam_hammer"], maker), maker).toBe(LEAN.maker * weighs([], maker));
    for (const other of ["steam_hammer", "condenser", "mail_car"] as const) expect(weighs(["steam_hammer"], other), other).toBe(weighs([], other));
    expect(weighs(["steam_hammer", "coal_shovel"], "hot_lunch")).toBe(weighs([], "hot_lunch"));
  });
});
