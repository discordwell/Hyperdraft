// The lean of the offers (content/lean.ts): which builds a deck leans to, and that a fight's cards come up so.

import { describe, expect, it } from "vitest";
import type { CardUid, RunState } from "../../../packages/core/src/index.ts";
import { caseId, encounterKey, initialRun, rngKeys, rollCardOffer, seed } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/cards/index.ts";
import { buildOf } from "../content/cards/index.ts";
import { game } from "../content/index.ts";
import { card } from "../content/keys.ts";
import { LEAN, leansTo, offerWeight, wantsHeat } from "../content/lean.ts";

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
  it("starts with the third card found, and goes to the two builds held most, the one taken from last where two are held alike", () => {
    expect(leansTo(found([]))).toEqual([]);
    expect(leansTo(found(["mail_car", "milk_run"]))).toEqual([]);
    expect(leansTo(found(["mail_car", "coal_shovel", "milk_run"]))).toEqual(["dining", "firebox"]);
    expect(leansTo(found(["coal_shovel", "mail_car", "cowhand"]))).toEqual(["herd", "dining"]);
    expect(leansTo(found(["mail_car", "milk_run", "cowhand", "coal_shovel", "bellows"]))).toEqual(["firebox", "dining"]);
  });

  it("counts a tool among the cards found and leans to no tools", () => {
    expect(leansTo(found(["rivet_gun", "full_freight", "cow_pie"]))).toEqual([]);
    expect(leansTo(found(["rivet_gun", "full_freight", "mail_car"]))).toEqual(["dining"]);
  });

  it("is what a fight's three cards come up by: those builds' cards about 1.6 times as often, and no rarity moved", () => {
    const count = (deck: readonly CardKey[]) => {
      const by: Record<string, number> = {};
      for (let n = 1; n <= 4000; n++) for (const o of rollCardOffer(game, found(deck, n), rngKeys.offer(encounterKey(caseId("lean"), null)), "normal")) for (const k of [buildOf(o.card as string as CardKey), game.content.cards[o.card]!.rarity]) by[k] = (by[k] ?? 0) + 1;
      return by;
    };
    const even = count(["mail_car", "firebox_blast"]);
    const leant = count(["mail_car", "milk_run", "firebox_blast"]);
    const share = (b: string): number => leant[b]! / even[b]!;
    // The odds of a leaning card over another's, whatever the pool holds of each.
    expect(share("dining") / share("tools")).toBeGreaterThan(LEAN.weight / LEAN.other - 0.25);
    expect(share("dining") / share("tools")).toBeLessThan(LEAN.weight / LEAN.other + 0.25);
    expect(Math.abs(share("rare") - 1)).toBeLessThan(0.1);
  });

  it("leans to what makes Heat, three times as much, while the deck holds a card that uses it and none that makes it", () => {
    const weighs = (deck: readonly CardKey[], k: CardKey): number => offerWeight(game, found(deck), card(k), FIRST);
    expect(wantsHeat(found([]))).toBe(false);
    expect(wantsHeat(found(["steam_hammer"]))).toBe(true);
    expect(wantsHeat(found(["steam_hammer", "hot_lunch"]))).toBe(false);
    // Condenser gives back what was spent: with nothing that makes any there is none to give.
    expect(wantsHeat(found(["steam_hammer", "condenser"]))).toBe(true);
    // Whatever build the maker is of, and nothing else moves.
    for (const maker of ["coal_shovel", "hot_lunch", "cow_chips", "kindling", "shake_the_grate"] as const) expect(weighs(["steam_hammer"], maker), maker).toBe(LEAN.maker * weighs([], maker));
    for (const other of ["steam_hammer", "condenser", "mail_car"] as const) expect(weighs(["steam_hammer"], other), other).toBe(weighs([], other));
    expect(weighs(["steam_hammer", "coal_shovel"], "hot_lunch")).toBe(weighs([], "hot_lunch"));
  });
});
