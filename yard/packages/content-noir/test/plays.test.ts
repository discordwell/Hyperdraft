// A turn has no stop but what its cards cost (rule 160 went on 28 December 2026: it stopped a turn at 30 cards), and a card that says
// "Once a turn." is not drawn back in its turn (rule 196).

import { expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { cardUid, legalActions, spendAction } from "@yard/core";
import { POST, accepted, act, caseOf, enc, gameWith, play, see, setHand, skill, start, symbolsGoal } from "./verify/helpers.ts";

const g = gameWith({ cards: [skill("again", [], [{ op: "draw", n: 1 }])], cases: [caseOf("post", { enemies: [POST], steps: [{ key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] }] as never })] });
const plays = (s: GameState) => legalActions(g, s).filter((l) => l.action.t === "play");
const next = (s: GameState): GameState => act(g, s, spendAction([])).state;

it("free cards that draw each other are played as often as he likes, and no count of them is shown", () => {
  let s = start(g, { case: "post", deck: ["again", "again"] });
  for (let i = 0; i < 60; i++) {
    s = act(g, s, plays(s)[0]!.action).state;
    expect(see(s, g).plays).toBe(null);
  }
  expect(enc(s).turnState.played).toBe(60);
});

it("a card for once a turn stays in the discard pile until the turn ends, whatever shuffles it, and is not played again if it comes to hand", () => {
  const file = { card: "case_file", upgraded: true }, hand = (s: GameState) => enc(s).piles.hand.map((h) => Number(h.uid)).sort();
  // The other draws nothing, both piles empty; Case File shuffles it back in; its next draw finds only Case File.
  const spun = [2, 1, 2].reduce((s, c) => play(g, s, c), start(g, { case: "post", deck: [file, "again", "duck"] }));
  expect([hand(spun), enc(spun).piles.discard.map(Number).sort(), hand(next(spun))]).toEqual([[3], [1, 2], [1, 2, 3]]);
  const back = setHand(play(g, start(g, { case: "post", deck: [file, "duck", "duck"] }), 1), [1, 2, 3]);
  expect([plays(back).length, accepted(g, back, { t: "play", card: cardUid(1), target: null })]).toEqual([2, false]);
});
