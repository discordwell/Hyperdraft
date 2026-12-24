// The story a run begins with, by its times (opening.ts).

import { expect, it } from "vitest";
import { DIVE_MS, GUTTERS, OUT_AT, SETTLED, aloftAt, settledAt } from "../opening.ts";

it("has all three beacons burn as it begins, and puts them out one after another, the one beside Pip last", () => {
  expect(aloftAt(0, null, null).lit).toEqual([1, 1, 1]);
  const burn = (ms: number): number => aloftAt(ms, null, null).lit.filter((x) => x > 0).length;
  expect([burn(OUT_AT[0] - 1), burn(OUT_AT[0] + GUTTERS), burn(OUT_AT[1] + GUTTERS), burn(OUT_AT[2] + GUTTERS)]).toEqual([3, 2, 1, 0]);
  expect(aloftAt(OUT_AT[2], null, null).lit).toEqual([0, expect.any(Number), 1]);
});

it("keeps nobody who reads fast: gone on from at once, the beacons are out before the second page is read", () => {
  expect(aloftAt(1000, 700, null).lit).toEqual([0, 0, 0]);
  expect(aloftAt(200, null, DIVE_MS).leap.z).toBeLessThan(0);
});

it("stands still as each page ends", () => {
  expect([SETTLED.lit, SETTLED.cover, SETTLED.eyes]).toEqual([[0, 0, 0], 1, 0]);
  expect([settledAt(0).raised, settledAt(1).raised, settledAt(1).eyes]).toEqual([0, 1, 1]);
});
