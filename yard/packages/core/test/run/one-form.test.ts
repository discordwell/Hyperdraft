// Two content fields pelagic's T4 fixer added (2026-12-19), each a game's to set: a card of one form (CardCommon
// `oneForm`; pelagic's sources beyond the basic ones, which a Rest practised and nothing changed) is never offered by the
// Study, and a module's head for a face (Mechanic `cardHead`; pelagic has no energy for a face's cost to say) is set on
// every face it says. A game that uses neither plays as before: the same Study offers, and no face carries a head.

import { describe, expect, it } from "vitest";
import type { CardId, Game, GameState } from "../../src/index.ts";
import { deckCards, legalActions, newRun, observe, seed } from "../../src/index.ts";
import { noir } from "../../../content-noir/src/index.ts";

const game = noir as unknown as Game;

function studying(g: Game): GameState {
  const s = newRun(g, { seed: seed(3), difficulty: "regular" });
  return { ...s, screen: { screen: "study", left: 1 } };
}
const offered = (g: Game, s: GameState): CardId[] => legalActions(g, s).flatMap((l) => (l.action.t === "upgrade" ? [s.run.deck[l.action.card]!.card] : []));

describe("a card of one form", () => {
  it("is never offered by the Study; every other card is, as before", () => {
    const s = studying(game);
    const before = offered(game, s);
    const one = deckCards(s.run)[0]!.card;
    const marked: Game = { ...game, content: { ...game.content, cards: { ...game.content.cards, [one]: { ...game.content.cards[one]!, oneForm: true } } } };
    expect(before).toContain(one);
    expect(offered(marked, s)).toEqual(before.filter((c) => c !== one));
  });
});

describe("a module's head for a face", () => {
  it("is on no face of a game whose modules say none", () => {
    const s = studying(game);
    const deck = observe(game, { ...s, screen: { screen: "board" } }).run.deck;
    expect(deck.length).toBeGreaterThan(0);
    for (const face of deck) expect("head" in face).toBe(false);
  });
});
