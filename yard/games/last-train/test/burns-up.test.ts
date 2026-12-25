// What a carriage deals as it burns up.

import { expect, it } from "vitest";
import { hits, idle, scene } from "./helpers/scene.ts";

// A test player's run, 25 December: a foe the fire felled set off a hit that felled the next, and the fire then stopped the
// game on that one, wherever a card of the run has a foe join.
it("the fire of a carriage passes over a foe that what it set off has felled", () => {
  const s = scene({ cars: ["buffalo_wings", "youre_hired", "brace"], alight: { 3: 1 }, foes: [hits(3, 3), hits(3, 10), idle(200)] });
  // The one left: the Buffalo Wings twice, the fire, and the next turn's pass, 2 and 6.
  expect(s.end().foes).toEqual([0, 0, 200 - 2 * 12 - 3 - (2 + 6)]);
});
