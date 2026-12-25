import { expect, it } from "vitest";
import { rules } from "../client/fight/rules.ts";
import type { Fight } from "../client/fight/seam.ts";
import { board, end } from "./board.ts";

// A promise of the game (2026-12-24): what the page says before the turn is ended is what happens. On Hard an Albatross that breaks alone is back whole, and of two that break in one turn neither is.
it.each([1, 2])("says beforehand whether an Albatross will be back, and so it is: %i of three break", (low) => {
  const broken = Array.from({ length: low }, (_, i) => `f${i + 1}`);
  const s = board({ hand: broken.map(() => "palm:5"), on: Object.fromEntries(broken.map((id, i) => [`a${i}`, id])), foes: [1, 2, 3].map((i) => (i <= low ? { kind: "boom", hull: 3 } : "boom")), hard: true });
  const back = broken.filter((id) => rules.returns(rules.ends(s as unknown as Fight).state, id) !== null);
  let next = end(s);
  if ((next.comes ?? []).length > 0) next = end(next);
  expect(back).toHaveLength(low === 1 ? 1 : 0);
  expect(next.foes).toHaveLength(3 - low + back.length);
  expect(next.foes.every((f) => f.hull === f.max)).toBe(true);
});
