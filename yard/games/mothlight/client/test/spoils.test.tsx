// What a fight pays, as things thrown up out of the water (../spoils.ts): every button there is one of them, and the boat
// counts exactly what was paid.

import { describe, expect, it } from "vitest";
import { TURNS, shared, thrown } from "../spoils.ts";

describe("what a fight pays", () => {
  it("throws one button for each that is paid, and no two that follow each other are alike", () => {
    for (let nth = 1; nth < 40; nth++)
      for (const n of [1, 2, 4, 6, 9]) {
        const all = thrown(n, nth);
        expect(all).toHaveLength(n);
        all.slice(1).forEach((t, i) => expect(t.kind).not.toBe(all[i]!.kind));
        for (const t of all) { expect(t.up).toBeGreaterThan(100); expect(t.dy).toBeGreaterThan(0); expect(t.turns % TURNS).toBe(0); }
      }
  });

  it("falls elsewhere after the next fight", () => {
    expect(thrown(3, 1).map((t) => Math.round(t.dx))).not.toEqual(thrown(3, 2).map((t) => Math.round(t.dx)));
  });

  it("brings all of a sum, however few things bring it", () => {
    for (const n of [1, 2, 5, 8, 23]) for (const among of [1, 2, 3, 7]) expect(shared(n, among).reduce((a, b) => a + b, 0)).toBe(n);
  });
});
