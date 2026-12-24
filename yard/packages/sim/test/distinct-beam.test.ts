// The turn search's beam with one node of each outcome (T2Params.distinct; ask beast T5-search-order). On the third
// game a search five times as wide beat the reference on 5.1% of 650 turn starts, and on every one the reference's beam
// at the depth that dropped the wide line held 10 nodes of 1 to 4 outcomes: the same cards in another order, or the
// other copy of an equal card, each kept as a line of its own. Here four copies of the card that ranks best alone and
// one other card, the other first in the hand (so each copy played leaves one hand: outcomeKey reads the hand's order):
// at a beam of 2 the plain beam keeps two copies of the first and never grows a line that starts with the other; the
// distinct beam keeps one of each and does.

import { describe, expect, it } from "vitest";
import type { Action, CardId, Game, GameState } from "@yard/core";
import { caseId, cardId } from "@yard/core";
import { noir } from "./fixtures/first-game.ts";
import { T2_DEFAULTS, encounterState, searchTurn } from "../src/index.ts";

const game = noir as unknown as Game;
const JAB = cardId("jab");
const DUCK = cardId("duck");

function start(deck: readonly CardId[]): GameState {
  return encounterState(game, { caseId: caseId("somebodys_been_in_her_room"), difficulty: "regular", soured: false, deck: deck.map((card) => ({ card, upgraded: false })), relics: [], flags: [], hp: 60 }, 11);
}

const cardOf = (s: GameState, a: Action | undefined): string | null => (a !== undefined && a.t === "play" ? s.run.deck[a.card]!.card : null);

describe("the turn search's beam, one node of each outcome", () => {
  // Which of the two ranks better alone decides which is copied four times.
  const one = searchTurn(game, start([JAB, DUCK]), { ...T2_DEFAULTS, beam: 10 }, { steps: 0 });
  const alone = (id: CardId) => Math.max(...one.plans.filter((p) => p.plays.length === 1 && cardOf(start([JAB, DUCK]), p.plays[0]) === id).map((p) => p.value));
  const [best, other] = alone(JAB) >= alone(DUCK) ? [JAB, DUCK] : [DUCK, JAB];
  const s = start([best, best, best, best, other]);
  if (s.screen.screen === "encounter") {
    const hand = s.screen.enc.piles.hand;
    s.screen.enc.piles.hand = [...hand.filter((h) => s.run.deck[h.uid]!.card === other), ...hand.filter((h) => s.run.deck[h.uid]!.card !== other)];
  }
  const startsWithOther = (distinct: boolean) =>
    searchTurn(game, s, { ...T2_DEFAULTS, beam: 2, maxNodes: 200, chanceSamples: 0, distinct }, { steps: 0 }).plans.some((p) => p.plays.length >= 2 && cardOf(s, p.plays[0]) === other);

  it("the plant: at a beam of 2 the plain beam keeps two copies of one card and grows no line from the other", () => {
    expect(s.screen.screen === "encounter" && s.screen.enc.piles.hand.length).toBe(5);
    expect(startsWithOther(false)).toBe(false);
  });

  it("the distinct beam keeps one of each and grows the other's line", () => {
    expect(startsWithOther(true)).toBe(true);
  });
});
