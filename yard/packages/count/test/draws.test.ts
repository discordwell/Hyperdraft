import { expect, it } from "vitest";
import { came } from "../src/draws.ts";

// Promise: a sum the count tells is the true one (2026-12-23, `count draws`).
it("two cards come together as often as they do", () => {
  // Hands of five of ten: both in one hand 2 times in 9, and in one of the two hands that deal the ten once 4 in 9.
  const { by } = came({ cards: 10, pieces: 2 }, 100_000);
  for (const [turn, share] of [[0, 2 / 9], [1, 4 / 9], [3, 1 - (5 / 9) ** 2]] as const) expect(by[turn]).toBeCloseTo(share, 1.7);
});
