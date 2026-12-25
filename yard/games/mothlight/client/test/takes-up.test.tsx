// Pip's own time on the sea (skin/goes-on.ts).

import { expect, it } from "vitest";
import { makeGoesOn } from "../skin/goes-on.ts";

// Regression (a film of the first boss, 2026-12-24): the title had been open a while, the sea's clock began again with the
// fight, and Pip's own time was below zero for as long: it stood still, and the flash in its lantern grew over all of it.
it("goes on from its picture through every fight, though the sea's clock begins again with each", () => {
  const title = { ms: 4000 }, own = makeGoesOn(null);
  own.at(60, null);
  expect(own.at(60.03, title)).toEqual({ time: 4, stirs: 0 });
  let was = own.at(65, title);
  expect(was.time).toBeCloseTo(8.97);
  expect(was.stirs).toBe(1);
  for (const sea of [0, 0.03, 0.06, 5, 0.02, 0.05]) {
    const now = own.at(sea, title);
    expect(now.time).toBeGreaterThanOrEqual(was.time);
    expect(now.stirs).toBe(1);
    was = now;
  }
});
