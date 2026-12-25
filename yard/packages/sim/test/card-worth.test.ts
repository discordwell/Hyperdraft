// A card its module fires is seen by the run policy (harness unit HX-b; ask beast T5-run-blind). The third game's cards act
// through the cage's and the dare's operations, which the policy gave no feature, so its measuring player took Take
// Cover 20 times of 20 and Encore, the census's second card, 0 of 21. A module prices what one play of its card does
// (core Mechanic.cardWorth), and the policy weighs it as it weighs a relic's worth.
//
// A card whose face only hands it to its module is weighed by the run policy too (last-train T5 r1 finding 1): the fourth
// game's train plays every card through one `mech` operation, so the policy read each as its cost and the take, below a
// skip, and every harness player skipped every card reward. Such a card carries its own feature for a fit to value
// (`moduleCardKey`), and the worth its module states (Mechanic.cardWorth).

import { describe, expect, it } from "vitest";
import type { CardDef, CardId, Game, Mechanic } from "@yard/core";
import { PRIOR_RATES, PRIOR_WEIGHTS, cardFeatures, deckShares, dot, firedByModule, moduleCardKey, ratesIn } from "../src/index.ts";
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

const MOD = scaffold.rules.mechanics.defining.id;
const face = { cost: 1, keywords: [], effect: [{ op: "mech", id: MOD, ev: "play", n: 0 }] };
const PLAYED = { id: "scaffold_played" as CardId, name: "Played", rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: face, upgraded: face, mech: { [MOD]: { key: "played" } } } as unknown as CardDef;
const pricedPlayed: Mechanic = { ...scaffold.rules.mechanics.defining, cardWorth: (_g, card, upgraded) => (card === PLAYED.id ? 8 + (upgraded ? 1 : 0) : 0) };
const withCard = (m: Mechanic): Game => ({ ...scaffold, content: { ...scaffold.content, cards: { ...scaffold.content.cards, [PLAYED.id]: PLAYED } }, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, defining: m } } }) as Game;
const take = (game: Game, upgraded = false): number => dot(PRIOR_WEIGHTS, { ...cardFeatures(game, PLAYED.id, upgraded, PRIOR_RATES, {} as never), take: 1 });

describe("a card its module plays through a mech operation", () => {
  it("is a card its module fires, and carries its own feature", () => {
    expect(firedByModule(PLAYED)).toBe(true);
    expect(cardFeatures(withCard(pricedPlayed), PLAYED.id, false, PRIOR_RATES, {} as never)[moduleCardKey(PLAYED.id)]).toBe(1);
    // A face with an operation of the chassis is no such card.
    expect(firedByModule({ ...PLAYED, base: { ...face, effect: [...face.effect, { op: "block", amount: 5 }] } } as unknown as CardDef)).toBe(false);
  });

  // Stays: Last Train: every player passed every card, 13 December 2026.
  it("scores below a skip where no module prices it, and above where its module says what it is worth", () => {
    expect(take(withCard(scaffold.rules.mechanics.defining))).toBeLessThan(0);
    expect(take(withCard(pricedPlayed))).toBeGreaterThan(0);
    expect(take(withCard(pricedPlayed), true)).toBeGreaterThan(take(withCard(pricedPlayed)));
  });
});

describe("a card in a game that prices the whole deck", () => {
  // Worth 5 beside one of its own, 1 alone, and less than nothing for a fourth card of any kind.
  const pairs: Mechanic = { ...scaffold.rules.mechanics.defining, deckWorth: (_g, deck) => { const n = deck.filter((c) => c.card === LOOK).length; return (n === 0 ? 0 : n === 1 ? 1 : 6) - 3 * Math.max(0, deck.length - 3); } };
  const paired = { ...scaffold, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, defining: pairs } } } as Game;
  const other = Object.keys(scaffold.content.cards).find((c) => c !== LOOK && scaffold.content.cards[c as CardId]!.type !== "junk") as CardId;
  const inDeck = (cards: readonly CardId[]): number => cardFeatures(paired, LOOK, false, { ...ratesIn(paired, { rates: PRIOR_RATES }, cards.map((card, uid) => ({ uid, card, upgraded: false })) as never, []), plays: cards.length }, {} as never)["misc"]!;

  it("is worth what it adds to the deck it joins, its own weight there with it", () => {
    expect(inDeck([other])).toBe(1);
    expect(inDeck([LOOK])).toBe(5);
    expect(inDeck([LOOK, other, other])).toBe(2);
    expect(inDeck([other, other, other])).toBeLessThan(0);
  });

  it("carries nothing for the pick itself, so a card that adds nothing is passed", () => {
    expect(ratesIn(scaffold as Game, { rates: PRIOR_RATES }, [], []).deck).toBeUndefined();
  });
});
