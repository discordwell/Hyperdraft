// Whoever plays for the first time meets the keys one would know this game by (content/index.ts `MEETS`).

import { expect, test } from "vitest";
import { cardsAfter } from "../../../packages/run/src/parts/offers.ts";
import { engine } from "../client/engine.ts";
import { MEETS, book } from "../content/index.ts";

test("in somebody's first run they are among the first three keys offered, and in a later one the dice say", () => {
  const met = (runs: number): number => Array.from({ length: 20 }, (_, seed) => cardsAfter(book, engine.newRun({ seed, difficulty: "regular", variant: null }, { runs, stays: [] }), "fight", 3).map((c) => c.id))
    .filter((ids) => new Set(ids).size === 3 && MEETS.every((id) => ids.includes(id))).length;
  expect(met(0)).toBe(20);
  expect(met(1)).toBeLessThan(20);
});
