// What a train card is worth to a deck (mechanics/train/worth.ts, the module's `cardWorth`): most cards
// the run offers scores above a skip at the starter's size, so the measuring player takes cards, and the worth follows
// what the card does. What it adds to a deck (mechanics/train/deck-worth.ts, the module's `deckWorth`) is read from fights.

import { describe, expect, it } from "vitest";
import { PRIOR_RATES, PRIOR_WEIGHTS, cardFeatures, dot } from "../../../packages/sim/src/index.ts";
import { cardDef } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, CINDER, card } from "../content/keys.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { CARD_PRICES } from "../content/prices.ts";
import { deckWorth } from "../mechanics/train/deck-worth.ts";
import { trainCardWorth } from "../mechanics/train/worth.ts";

const worth = (k: CardKey, tier = 0): number => trainCardWorth(game, cardDef(game.content, card(k)), tier);
/** A card reward's take as the prior run policy scores it at the starter's size (the skip scores 0). */
const take = (k: CardKey): number => dot(PRIOR_WEIGHTS, { ...cardFeatures(game, card(k), false, PRIOR_RATES, {} as never), take: 1 });

/** What a card adds to a deck of the ten starters and these. */
const adds = (k: CardKey, ...beside: readonly CardKey[]): number => {
  const deck = [...Array.from({ length: 5 }, () => ["headbutt", "brace"] as const).flat(), ...beside].map((x) => ({ card: card(x), upgraded: false }));
  return deckWorth(game, [...deck, { card: card(k), upgraded: false }]) - deckWorth(game, deck);
};

describe("what a card does to the deck it joins", () => {
  it("a blow is worth less beside five others, and a spender of Heat more beside what makes it", () => {
    const blows = ["rivet_gun", "full_freight", "buckshot", "wrecking_crane", "powder_car"] as const;
    expect(adds("trip_hammer", ...blows)).toBeLessThan(adds("trip_hammer", "cow_pie", "tune_up", "yardmaster", "axle_grease", "copycow"));
    expect(adds("steam_hammer", "coal_shovel", "bellows", "hot_box")).toBeGreaterThan(adds("steam_hammer", "yardmaster", "axle_grease", "copycow"));
  });

  it("the order fights showed: Cowcatcher, Cowhand and Semaphore before Steer Into It, which the prices by its words took first", () => {
    for (const k of ["cowcatcher", "cowhand", "semaphore"] as const) expect(adds(k, "rivet_gun", "mail_car"), k).toBeGreaterThan(adds("ram", "rivet_gun", "mail_car"));
  });

  it("a starter is dropped from a full deck and kept in a thin one, and every card has a price", () => {
    expect(adds("headbutt", "cowhand", "cowcatcher", "rivet_gun")).toBeLessThan(0);
    const thin = ["headbutt", "headbutt", "brace", "brace", "cowhand"].map((x) => ({ card: card(x as CardKey), upgraded: false }));
    expect(deckWorth(game, thin)).toBeGreaterThan(deckWorth(game, thin.slice(1)));
    expect(Object.keys(CARD_PRICES).sort()).toEqual([...CARD_KEYS].sort());
  });
});

describe("a train card's worth to a deck", () => {
  it("most cards the run offers score above a skip at the starter's size, Rivet Gun, Cowcatcher and Dining Car among them", () => {
    const offered = CARD_KEYS.filter((k) => KINDS[k].rarity !== "starter");
    const taken = offered.filter((k) => take(k) > 0);
    expect(taken.length).toBeGreaterThanOrEqual(Math.ceil((offered.length * 3) / 4));
    for (const k of ["rivet_gun", "cowcatcher", "dining_car"] as const) expect(taken, k).toContain(k);
  });

  it("follows what a card does: a tier above is worth more, a direct hit outworths a Heat maker with no spender", () => {
    for (const k of CARD_KEYS) expect(worth(k, 1), k).toBeGreaterThanOrEqual(worth(k, 0));
    expect(worth("rivet_gun")).toBeGreaterThan(worth("coal_shovel"));
    expect(worth("rivet_gun")).toBeGreaterThan(worth("bellows"));
    // A starter is the least of what a run plays, and the Cinder is worth nothing to it.
    expect(worth("headbutt")).toBeLessThan(worth("rivet_gun"));
    expect(trainCardWorth(game, cardDef(game.content, CINDER), 0)).toBe(0);
  });
});
