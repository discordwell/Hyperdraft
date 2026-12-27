// Where her hands lie on a ship when there are many of them.
import { expect, it } from "vitest";
import { leaning } from "../fight/grasp.ts";

const SIZE = 21.8, part = { at: { x: 302, y: 215 }, palm: { x: 352, y: 284 } }, turned = { at: part.at, palm: { x: 251, y: 284 } }, bare = { at: { x: 366, y: 165 }, palm: { x: 361, y: 216 } };

// Regression (2026-12-26): on a Snatcher the frame of a Rebuttal leaned over the palm beside it, and nothing of that hand was seen.
it("a hand with a part leans away from the hand it would hide, and only then", () => {
  expect(leaning([[part, turned], [bare]], SIZE)).toEqual([1, 0]);
  expect(leaning([[part, turned]], SIZE), "alone it stays as it is").toEqual([0]);
  expect(leaning([[part, turned], [{ at: { x: 560, y: 165 }, palm: { x: 560, y: 216 } }]], SIZE), "the next one is far off").toEqual([0, 0]);
});
