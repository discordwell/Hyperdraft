import { describe, expect, it } from "vitest";
import { came } from "../src/draws.ts";

const choose = (n: number, k: number): number => (k < 0 || k > n ? 0 : Array.from({ length: k }, (_, i) => (n - i) / (i + 1)).reduce((a, b) => a * b, 1));

describe("a million draws", () => {
  // Promise: a sum the count tells is the true one (2026-12-23, `count draws`).
  it("holds both pieces of a pair as often as the sum says", () => {
    for (const cards of [10, 20, 30]) {
      const { by } = came({ cards, pieces: 2 }, 200_000);
      expect(by[0]).toBeCloseTo(choose(cards - 2, 3) / choose(cards, 5), 2);
    }
  });
  // Promise: the same of the hands after the first (2026-12-23).
  it("comes round: in a deck of ten the second hand is the other five", () => {
    const { by } = came({ cards: 10, pieces: 2 }, 200_000);
    // Each two turns deal the ten once, so the pair is together in one of the two hands 4 times in 9.
    expect(by[1]).toBeCloseTo(4 / 9, 2);
    expect(by[3]).toBeCloseTo(1 - (5 / 9) ** 2, 2);
  });
  it("sees the whole deck with enough that draws", () => {
    expect(came({ cards: 10, pieces: 2, draws: 5, each: 2, cost: 0 }, 20_000).by[0]).toBeGreaterThan(0.8);
  });
});
