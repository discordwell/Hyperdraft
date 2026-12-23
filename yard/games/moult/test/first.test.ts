// The first hand of a run shows what the game is: no junk, the Crusher, a Cut and a Plate. A new run on Hard was filmed
// (2026-12-23) whose first hand was a card that does nothing, the Crusher and three Plates. Later hands are chance alone.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../players/things.ts";

const SEEDS = Array.from({ length: 100 }, (_, k) => k + 1);
const kind = (card: string) => game.content.cards[card as never]!.type;
const fair = (hand: readonly string[]): boolean => ["crusher", "cut", "plate"].every((c) => hand.includes(c)) && !hand.some((c) => kind(c) === "junk");
function handOf(state: GameState): string[] {
  if (state.screen.screen !== "encounter") throw new Error("not in a fight");
  return state.screen.enc.piles.hand.map((h) => state.run.deck[h.uid]!.card);
}
/** A run walked to its first fight by the first thing it can do. */
function firstFight(n: number, difficulty: Difficulty): GameState {
  let state = newRun(game, { seed: seed(n), difficulty });
  for (let k = 0; k < 60 && state.screen.screen !== "encounter"; k++) {
    const done = step(game, state, legalActions(game, state)[0]!.action);
    if (!done.ok) throw new Error("refused");
    state = done.state;
  }
  return state;
}
function laterFight(n: number): GameState {
  const state = newRun(game, { seed: seed(n), difficulty: "hard" });
  state.run.lastEncounter = "something" as never;
  startEncounter({ game, state, log: createLog(false) }, { caseId: "t_idle" as never, soured: false, street: null });
  return state;
}

describe("the first hand of a run", () => {
  it.each(["regular", "hard"] as const)("%s: the Crusher, a Cut and a Plate, and no junk, whatever the seed", (difficulty) => {
    const hands = SEEDS.map((n) => handOf(firstFight(n, difficulty)));
    expect(hands.filter((hand) => !fair(hand))).toEqual([]);
    expect(new Set(hands.map((hand) => hand.join(" "))).size).toBeGreaterThan(20);
  });
  it("is the same again for the same seed", () => {
    expect(handOf(firstFight(7, "hard"))).toEqual(handOf(firstFight(7, "hard")));
  });
  it("later fights are dealt by chance", () => {
    const hands = SEEDS.map((n) => handOf(laterFight(n)));
    expect(hands.some((hand) => hand.some((c) => kind(c) === "junk"))).toBe(true);
    expect(hands.some((hand) => !hand.includes("crusher"))).toBe(true);
  });
});
