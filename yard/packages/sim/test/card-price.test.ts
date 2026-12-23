// What one more card costs a deck, in trials: a card that does nothing costs health, a strong one saves it, and the
// middle card of the pool is read from the cards' means.

import { describe, expect, it } from "vitest";
import type { CardId, Game, GameState } from "@yard/core";
import { newRun, rewardCards, seed } from "@yard/core";
import { BOT_DEFAULTS } from "../src/index.ts";
import type { CardPrice, PriceRow } from "../src/card-price.ts";
import { cardPrices, middlePrice, priceReport } from "../src/card-price.ts";
import { t2Pilot } from "../src/trials.ts";
import { game as stub } from "../../../games/stub-map/content/index.ts";

/**
 * The map's fixture with one tougher foe a case and cards that cost no energy: a hand is played whole, so a place in it
 * is worth a card.
 */
const game: Game = {
  ...stub,
  content: {
    ...stub.content,
    cards: Object.fromEntries(Object.entries(stub.content.cards).map(([id, c]) => [id, c.type === "junk" ? c : { ...c, base: { ...c.base, cost: 0 } }])) as Game["content"]["cards"],
    enemies: Object.fromEntries(Object.entries(stub.content.enemies).map(([id, e]) => [id, { ...e, hp: 60 }])) as Game["content"]["enemies"],
    cases: Object.fromEntries(Object.entries(stub.content.cases).map(([id, c]) => [id, { ...c, enemies: c.enemies.slice(0, 1) }])) as Game["content"]["cases"],
  },
};

const plain = (p: CardPrice): number => p.roles.find((r) => r.role === "plain")!.asked;

/** A fresh run whose deck is one hand of its cards: three that hit and two that guard. */
function oneHand(): GameState {
  const s = newRun(game, { seed: seed(5), difficulty: "regular" });
  const cards = Object.entries(s.run.deck);
  const some = (kind: string, n: number): typeof cards => cards.filter(([, c]) => c.card.endsWith(kind)).slice(0, n);
  return { ...s, run: { ...s.run, deck: Object.fromEntries([...some("strike", 3), ...some("guard", 2)]) } };
}

describe("a card's price", () => {
  it("is health lost for a dead card in a deck drawn whole each turn, and is read for every card a reward can hold", () => {
    const state = oneHand();
    const before = JSON.stringify(state);
    const prices = cardPrices(game, state, t2Pilot(game, BOT_DEFAULTS, {}), 8, 5);
    expect(JSON.stringify(state)).toBe(before);
    const dead = prices.filter((p) => p.dead);
    expect(dead.map((p) => p.card)).toEqual([game.content.hardJunk]);
    expect(plain(dead[0]!)).toBeGreaterThan(0);
    expect(prices.filter((p) => !p.dead).map((p) => p.card)).toEqual(rewardCards(game).map((c) => c.id));

    // Fewer cards of the pool are some of those, priced alike.
    const some = cardPrices(game, state, t2Pilot(game, BOT_DEFAULTS, {}), 8, 5, 2);
    expect(some).toHaveLength(3);
    expect(prices).toEqual(expect.arrayContaining(some));
  });
});

describe("the middle card", () => {
  const priced = (card: string, x: number): CardPrice => ({ card: card as CardId, tier: 0, dead: card === "dead", roles: [{ role: "plain", lost: x, asked: 2 * x }] });
  const row = (n: number): PriceRow => ({ seed: n, act: 1, prices: [priced("dead", 5), priced("a", -3 + (n % 2)), priced("b", 1 + (n % 2) / 10), priced("c", 4)] });
  const rows = Array.from({ length: 12 }, (_, n) => row(n));

  it("is the median of the cards' means, the dead card left out, with an interval that holds it", () => {
    const m = middlePrice(rows, "plain", "lost");
    expect(m).toMatchObject({ cards: 3, costs: 2 });
    expect(m.price).toBeCloseTo(1.05);
    expect(m.lo).toBeLessThanOrEqual(m.price);
    expect(m.hi).toBeGreaterThanOrEqual(m.price);
    expect(middlePrice(rows, "plain", "asked").price).toBeCloseTo(2.1);
    expect(priceReport(rows)).toContain("dead 5.00 [5.00, 5.00], middle 1.05");
  });
});
