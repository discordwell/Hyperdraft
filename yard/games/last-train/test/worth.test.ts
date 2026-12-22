// What a train card is worth to a deck (mechanics/train/worth.ts, the module's `cardWorth`): most cards
// the run offers scores above a skip at the starter's size, so the measuring player takes cards, and the worth follows
// what the card does.

import { describe, expect, it } from "vitest";
import { PRIOR_RATES, PRIOR_WEIGHTS, cardFeatures, dot } from "../../../packages/sim/src/index.ts";
import { cardDef } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, CINDER, card } from "../content/keys.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { trainCardWorth } from "../mechanics/train/worth.ts";

const worth = (k: CardKey, tier = 0): number => trainCardWorth(game, cardDef(game.content, card(k)), tier);
/** A card reward's take as the prior run policy scores it at the starter's size (the skip scores 0). */
const take = (k: CardKey): number => dot(PRIOR_WEIGHTS, { ...cardFeatures(game, card(k), false, PRIOR_RATES, {} as never), take: 1 });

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
