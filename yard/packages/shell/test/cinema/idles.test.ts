// What one does once in a while as he only stands there (cinema/figure/idles.ts): each of a kind in his turn.

import { describe, expect, it } from "vitest";
import { TURNS, idler } from "../../src/cinema/figure/idles.ts";

/** Who of `clocks` does it, at each picture of so many seconds: each asked by his own clock, `is` what he does then, or null where he is no longer there. */
function seen(clocks: readonly number[], seconds: number, step: number, is: (n: number, t: number) => "stands" | "strikes" | null = () => "stands"): readonly (readonly number[])[] {
  const turns = TURNS(), all = clocks.map((_, n) => idler(turns, n, n / clocks.length, "glances"));
  return Array.from({ length: Math.ceil(seconds / step) }, (_, i) => clocks.flatMap((ahead, n) => {
    const t = (i + 1) * step, does = is(n, t);
    return does !== null && all[n]!(ahead + t, does) !== null ? [n] : [];
  }));
}

describe("what one does as he only stands there", () => {
  // Regression (2026-12-23, seen on film): each breathes by a clock of his own, and only the one whose clock was ahead ever looked at his paper.
  it("is done by each of a kind in his turn and by one at a time, whatever clock each goes by and however slow the pictures are", () => {
    for (const step of [1 / 60, 0.4, 1]) {
      const pictures = seen([0, 700, 1.3], 90, step);
      expect(new Set(pictures.flat()), `every ${step} s`).toEqual(new Set([0, 1, 2]));
      expect(Math.max(...pictures.map((who) => who.length)), `every ${step} s`).toBe(1);
      expect(pictures.filter((who) => who.length > 0).length / pictures.length, `every ${step} s`).toBeLessThan(0.4);
    }
  });

  it("is dropped at once for a blow, begins with nobody who strikes, and goes on where one of them has left the stage", () => {
    const busy = seen([0, 0], 60, 1 / 60, (n) => (n === 0 ? "strikes" : "stands"));
    expect(new Set(busy.flat())).toEqual(new Set([1]));
    const leaves = seen([0, 0, 0], 90, 1 / 60, (n, t) => (n === 1 && t > 8 ? null : "stands")).slice(20 * 60);
    expect(new Set(leaves.flat())).toEqual(new Set([0, 2]));
  });

  it("is never done by a clock that stands still", () => {
    const turns = TURNS(), one = idler(turns, 0, 0, "glances");
    expect(Array.from({ length: 2000 }, () => one(0, "stands")).every((x) => x === null)).toBe(true);
  });
});
