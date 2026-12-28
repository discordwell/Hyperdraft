// A promise of the game (28 December 2026, Torn Photograph): "Two symbols that fit nothing make one that does." An odd one
// waits for the next until the case ends, and the hand they lay in still fits nothing.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { cardUid, endTurnPlan, spendAction } from "@yard/core";
import { caseOf, enc, end, gameWith, setHand, start, sym, symbolsGoal } from "./verify/helpers.ts";

const game = gameWith({
  cards: [sym("t_boot", "boot"), sym("t_two", "boot", "boot")],
  cases: [caseOf("t_talk", { steps: [{ key: "talk", goals: [symbolsGoal(9, "lips")] }] })],
});
const begun = (): GameState => start(game, { case: "t_talk", deck: ["t_boot", "t_boot", "t_boot", "t_two", "t_two", "t_two"], relics: ["torn_photograph"], hp: 400 });
const placed = (s: GameState): number => enc(s).progress.beats[0]!.steps[0]!.placed;
/** The turn ended with these cards alone in the hand and all of them spent: what the page said would lie on the step, what lies there, and how many wait. */
function spent(from: GameState, ...uids: number[]): { readonly s: GameState; readonly is: readonly (number | undefined)[] } {
  const at = setHand(from, uids);
  const key = spendAction(uids.map(cardUid));
  const said = endTurnPlan(game, at, key.t === "endTurn" ? key.payload : "")!.landing.steps[0]?.adds ?? 0;
  const s = end(game, at, uids);
  return { s, is: [said, placed(s) - placed(from), enc(s).misfits] };
}

describe("symbols that fit nothing", () => {
  it("make a wild two by two, and an odd one waits for the next turn's", () => {
    const one = spent(begun(), 1);
    expect(one.is).toEqual([0, 0, 1]);
    expect(spent(one.s, 2).is).toEqual([1, 1, undefined]);
  });

  it("make it on top of the wild a hand that fits nothing gets", () => {
    expect(spent(begun(), 1, 4).is).toEqual([2, 2, 1]);
    expect(spent(begun(), 4, 5).is).toEqual([3, 3, undefined]);
  });
});
