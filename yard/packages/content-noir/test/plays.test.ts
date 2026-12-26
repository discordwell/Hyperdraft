// A turn has an end (rule 160, from the maintainer's ruling of 2026-12-03 on loops: "You can play at most 30 cards in one
// turn", on screen only once it is near), and a card that says "Once a turn." is not drawn back in its turn (rule 196).

import { expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { cardUid, legalActions, spendAction } from "@yard/core";
import { POST, accepted, act, caseOf, enc, gameWith, play, see, setHand, skill, start, symbolsGoal } from "./verify/helpers.ts";

const g = gameWith({ cards: [skill("again", [], [{ op: "draw", n: 1 }])], cases: [caseOf("post", { enemies: [POST], steps: [{ key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] }] as never })] });
const plays = (s: GameState) => legalActions(g, s).filter((l) => l.action.t === "play");
const next = (s: GameState): GameState => act(g, s, spendAction([])).state;

it("two free cards that draw each other stop at the limit, which the page counts from when it is near, and start again next turn", () => {
  const { limit, shownFrom } = g.content.economy.playsPerTurn!;
  let s = start(g, { case: "post", deck: ["again", "again"] });
  const shown: (string | null)[] = [];
  for (let first = plays(s)[0]; first !== undefined && shown.length < 100; first = plays(s)[0]) {
    s = act(g, s, first.action).state;
    shown.push(see(s, g).plays?.text ?? null);
  }
  expect([enc(s).turnState.played, enc(s).piles.hand.length > 0]).toEqual([limit, true]);
  expect(shown).toEqual(Array.from({ length: limit }, (_, i) => (i + 1 < shownFrom ? null : `Plays this turn: ${i + 1} of ${limit}`)));
  expect([see(next(s), g).plays, plays(next(s)).length > 0]).toEqual([null, true]);
});

it("a card for once a turn stays in the discard pile until the turn ends, whatever shuffles it, and is not played again if it comes to hand", () => {
  const file = { card: "case_file", upgraded: true }, hand = (s: GameState) => enc(s).piles.hand.map((h) => Number(h.uid)).sort();
  // The other draws nothing, both piles empty; Case File shuffles it back in; its next draw finds only Case File.
  const spun = [2, 1, 2].reduce((s, c) => play(g, s, c), start(g, { case: "post", deck: [file, "again", "duck"] }));
  expect([hand(spun), enc(spun).piles.discard.map(Number).sort(), hand(next(spun))]).toEqual([[3], [1, 2], [1, 2, 3]]);
  const back = setHand(play(g, start(g, { case: "post", deck: [file, "duck", "duck"] }), 1), [1, 2, 3]);
  expect([plays(back).length, accepted(g, back, { t: "play", card: cardUid(1), target: null })]).toEqual([2, false]);
});
