// A promise of the game (28 December 2026, Novocain): "You feel every blow a turn late." It comes off as your next turn ends,
// your cards on the case first, and the page says so before; a case closed by then never takes it.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { cardUid, endTurnPlan, spendAction } from "@yard/core";
import { BITER, caseOf, enc, end, gameWith, noir, setHand, start, sym, symbolsGoal } from "./verify/helpers.ts";

const game = gameWith({
  cards: [sym("t_lips", "lips")],
  cases: [caseOf("t_blow", { enemies: [BITER], steps: [{ key: "talk", goals: [symbolsGoal(1, "lips")] }] })],
});
const begun = (relics: string[], hp = 50): GameState => start(game, { case: "t_blow", deck: ["duck", "t_lips"], relics, hp });
/** The turn ended with nothing spent, or with the step's card: the health after it, and what the page said would go. */
function ended(from: GameState, card?: number): { readonly s: GameState; readonly hp: number; readonly said: number } {
  const at = setHand(from, [1, 2]), key = spendAction(card === undefined ? [] : [cardUid(card)]);
  const plan = endTurnPlan(game, at, key.t === "endTurn" ? key.payload : "")!;
  const s = end(game, at, card === undefined ? [] : [card]);
  return { s, hp: s.run.hp, said: at.run.hp - plan.lost };
}

describe("a blow felt late", () => {
  it("comes off as the next turn ends, each a turn after it fell, as the page says", () => {
    let [plain, late] = [begun(["pawn_ticket"]), begun(["novocain"])];
    const felt: number[] = [], struck: number[] = [];
    for (let t = 0; t < 4; t++) {
      const [a, b] = [ended(plain), ended(late)];
      expect(b.hp).toBe(b.said);
      felt.push(b.hp), struck.push(a.hp);
      [plain, late] = [a.s, b.s];
    }
    expect(struck[0]).toBeLessThanOrEqual(50);
    expect(struck[3]).toBeLessThan(struck[1]!);
    expect(felt).toEqual([50, ...struck.slice(0, 3)]);
  });

  it("never comes where the case closes first, and takes you where it does not", () => {
    let s = begun(["novocain"], 1);
    while (enc(s).late === undefined) s = ended(s).s;
    expect(ended(s, 2).s.run.hp).toBeGreaterThanOrEqual(1);
    expect(ended(s, 2).s.screen.screen).toBe("reward");
    expect(ended(s).s.screen.screen).toBe("over");
  });

  // Regression (28 December, played by hand): the street gave him back his health, and the 52 he was still to feel took them again.
  it("is gone with the street of Around the Block, which starts over as he came in", () => {
    let s = start(noir, { case: "around_the_block", deck: ["duck", "duck", "duck", "duck", "duck"], relics: ["novocain"], hp: 400 });
    for (const from = enc(s).turn; enc(s).turn < from + 3; s = end(noir, s));
    expect([s.run.hp, enc(s).late]).toEqual([400, undefined]);
    expect(end(noir, s).run.hp).toBe(400);
  });
});
