// Content.tuning: the numbers bible part 1 section 9's forks vary. Each knob
// changes what the real noir rules do, through `withTuning`, the way the
// playtest bots fork a game.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { cardUid, legalActions, observe, withTuning } from "@yard/core";
import { act, caseOf, edit, enc, flatEvents, gameWith, POST, setHand, start, sym, symbolsGoal } from "./helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const game = gameWith({
  cases: [
    caseOf("t_post", { enemies: [POST], heatTurn: 5, steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] }),
    caseOf("t_lips", { enemies: [POST], steps: [{ key: "a", goals: [symbolsGoal(1, "lips")] as never }, { key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] }),
  ],
  cards: [sym("t_boot", "boot"), sym("t_lens", "lens"), sym("t_lips", "lips"), sym("t_key", "key"), sym("t_book", "book"), sym("t_bootlens", "boot", "lens"), sym("t_lipskey", "lips", "key")],
});

const deck = (...first: string[]) => [...first, ...Array.from({ length: 10 }, () => "t_book")];
const begin = (g: typeof game, c: string, first: string[]) => start(g, { case: c, deck: deck(...first) });
const endEvents = (g: typeof game, s: GameState, spend: number[]) => flatEvents(act(g, s, { t: "endTurn", spend: spend.map(cardUid), optionalFirst: false }).events);
const wildsOf = (events: ReturnType<typeof endEvents>, e: string) => (events.find((x) => x.e === e)?.["wilds"] as number | undefined) ?? 0;
const widestSpend = (g: typeof game, s: GameState) => Math.max(...legalActions(g, s).map((l) => (l.action.t === "endTurn" ? l.action.spend.length : 0)));

describe("tuning (section 9's forks)", () => {
  it("the defaults are section 3.1's numbers", () => {
    expect(game.content.tuning).toEqual({ spendLimit: 2, draw: 5, hunch: { threshold: 4, wilds: 1, allFive: 2 }, floor: { minSpent: 2, wilds: 1 }, drunkFree: 2, heatTurnOffset: 0 });
  });

  it("spendLimit (Fork 1): a limit of 3 offers three-card spends", () => {
    expect(widestSpend(game, begin(game, "t_post", []))).toBe(2);
    const g = withTuning(game, { spendLimit: 3 });
    expect(widestSpend(g, begin(g, "t_post", []))).toBe(3);
  });

  it("draw (Fork 1): 6 cards drawn each turn", () => {
    const g = withTuning(game, { draw: 6 });
    expect(enc(begin(game, "t_post", [])).piles.hand.length).toBe(5);
    expect(enc(begin(g, "t_post", [])).piles.hand.length).toBe(6);
  });

  it("hunch.threshold (Fork 2): Hunch at 3 different symbols", () => {
    const hand = (g: typeof game) => setHand(begin(g, "t_post", ["t_bootlens", "t_lips"]), [1, 2]);
    expect(wildsOf(endEvents(game, hand(game), [1, 2]), "hunch")).toBe(0);
    const g = withTuning(game, { hunch: { threshold: 3, wilds: 1, allFive: 2 } });
    expect(wildsOf(endEvents(g, hand(g), [1, 2]), "hunch")).toBe(1);
  });

  it("hunch.wilds and hunch.allFive: what 4 and all 5 different symbols give", () => {
    const g = withTuning(game, { hunch: { threshold: 4, wilds: 2, allFive: 3 } });
    const four = setHand(begin(g, "t_post", ["t_bootlens", "t_lipskey"]), [1, 2]);
    expect(wildsOf(endEvents(g, four, [1, 2]), "hunch")).toBe(2);
    const five = edit(setHand(begin(g, "t_post", ["t_bootlens", "t_lipskey", "t_book"]), [1, 2, 3]), (c) => void (enc(c).turnState.spendDelta = 1));
    expect(wildsOf(endEvents(g, five, [1, 2, 3]), "hunch")).toBe(3);
  });

  it("floor null (Fork 4): no Floor at all", () => {
    const hand = (g: typeof game) => setHand(begin(g, "t_lips", ["t_boot", "t_boot"]), [1, 2]);
    expect(wildsOf(endEvents(game, hand(game), [1, 2]), "floor")).toBe(1);
    const g = withTuning(game, { floor: null });
    expect(wildsOf(endEvents(g, hand(g), [1, 2]), "floor")).toBe(0);
  });

  it("floor.minSpent and floor.wilds: one spent card is enough, and it pays 2", () => {
    const g = withTuning(game, { floor: { minSpent: 1, wilds: 2 } });
    const s = setHand(begin(g, "t_lips", ["t_boot"]), [1]);
    expect(wildsOf(endEvents(g, s, [1]), "floor")).toBe(2);
  });

  it("drunkFree (Fork 3): with 3 free, Drunk 3 costs no spend", () => {
    const limit = (g: typeof game) => {
      const v = observe(g, edit(begin(g, "t_post", []), (c) => void (enc(c).player.drunk = 3))).screen;
      return v.view === "encounter" ? v.spendLimit : -1;
    };
    expect(limit(game)).toBe(1);
    expect(limit(withTuning(game, { drunkFree: 3 }))).toBe(2);
  });

  it("heatTurnOffset (Fork 6): every Heat turn moves, never before turn 1", () => {
    expect(enc(begin(game, "t_post", [])).heatTurn).toBe(5);
    expect(enc(begin(withTuning(game, { heatTurnOffset: 2 }), "t_post", [])).heatTurn).toBe(7);
    expect(enc(begin(withTuning(game, { heatTurnOffset: -9 }), "t_post", [])).heatTurn).toBe(1);
  });
});
