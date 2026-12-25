import { describe, expect, it } from "vitest";
import type { CardView, EncounterView } from "@yard/core";
import { servesOf } from "../../src/encounter/serves.ts";

const step = (key: string, accepts: readonly string[], filled = false) => ({ key, filled, goals: [{ goal: "symbols", accepts, count: 2 }] });
const enc = (...beats: ReturnType<typeof step>[][]) => ({ beats: beats.map((steps) => ({ steps })), optional: null, drinking: { relief: { deadSpendsWild: false } } }) as unknown as EncounterView;
const cards: Record<number, readonly string[]> = { 1: ["lens", "key"], 2: ["book"], 3: ["boot"], 4: [], 5: ["wild"] };
const faceOf = (uid: number) => ({ symbols: cards[uid] }) as unknown as CardView;

describe("what serves the case", () => {
  it("stands up what has a symbol for the open step, and lets it sink as that step closes", () => {
    const one = enc([step("a", ["lens", "book"])], [step("b", ["boot"])]);
    const first = servesOf(one, one.beats, [1, 2, 3, 4, 5], faceOf);
    expect([...first.up]).toEqual([1, 2, 5]);
    expect([...first.lit].sort()).toEqual(["book", "lens", "wild"]);
    const then = enc([step("a", ["lens", "book"], true)], [step("b", ["boot"])]);
    // As presented, not as it already is: the symbols that close it are still on their way.
    expect([...servesOf(then, one.beats, [1, 2, 3, 4, 5], faceOf).up]).toEqual([1, 2, 5]);
    expect([...servesOf(then, then.beats, [1, 2, 3, 4, 5], faceOf).up]).toEqual([3, 5]);
  });

  it("leaves the row lying where two steps are open and nearly every card would stand: only the symbols say it", () => {
    const two = enc([step("a", ["lens"]), step("b", ["boot", "book"])]);
    const s = servesOf(two, two.beats, [1, 2, 3, 4], faceOf);
    expect(s.up.size).toBe(0);
    expect(s.lit.has("boot") && s.lit.has("lens")).toBe(true);
    expect([...servesOf(two, two.beats, [1, 4, 4], faceOf).up]).toEqual([1]);
  });

  // Regression (a newcomer on Hard, 2026-12-25): the book on a Sleeve Card stayed dark and filled the optional step.
  it("lights what the optional step takes until that is full, and stands no card up for it", () => {
    const beside = (filled: boolean) => ({ ...enc([step("a", ["lens"])]), optional: step("side", ["book"], filled) }) as unknown as EncounterView;
    const of = (e: EncounterView) => servesOf(e, e.beats, [1, 2, 3], faceOf);
    expect([of(beside(false)).lit.has("book"), of(beside(true)).lit.has("book")]).toEqual([true, false]);
    expect([...of(beside(false)).up]).toEqual([1]);
  });
});
