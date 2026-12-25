// Trying a choice (src/weigh.ts, BRIEF 5.172), on fights whose worth is known.

import { expect, it } from "vitest";
import { weigh } from "../src/weigh.ts";

/** Luck of a fight, the same for whoever fights it: from -0.5 to 0.5. */
const luck = (round: number): number => ((Math.imul(round + 1, 2654435761) >>> 0) / 4294967296) - 0.5;

it("stops with what is plainly worse, and says where two come to the same", () => {
  // The second is better by a tenth in every fight in which it comes up, two of three; the third is the first by another name.
  const play = (which: number, round: number): number => luck(round) + (which === 1 && round % 3 > 0 ? 0.1 : 0) + (which === 3 ? -0.4 + luck(round * 7 + 3) / 4 : 0);
  const its = weigh(4, play);
  expect(its.map((x) => x.verdict)).toEqual(["less", "best", "less", "less"]);
  expect(its[3]!.fights).toBe(12);
  expect(Math.max(...its.map((x) => x.fights))).toBeLessThan(72);
  expect(weigh(2, (_, round) => luck(round)).map((x) => [x.verdict, x.fights])).toEqual([["best", 12], ["same", 12]]);
});

it("fights no more than the better half of a shop's twenty answers to the end", () => {
  // Each a little better than the one before, and each with some luck of its own.
  const its = weigh(20, (which, round) => luck(round) + which / 50 + luck(977 * which + round) / 2);
  expect(its.filter((x) => x.fights > 12).length).toBeLessThanOrEqual(10);
  expect(its.filter((x) => x.fights > 24).length).toBeLessThanOrEqual(5);
  expect(its.findIndex((x) => x.verdict === "best")).toBeGreaterThan(13);
});

it("does not call a winner where luck alone decides", () => {
  let called = 0;
  for (let n = 0; n < 200; n++) called += weigh(2, (which, round) => luck(1000 * n + 77 * which + round)).some((x) => x.verdict === "less") ? 1 : 0;
  expect(called).toBeLessThan(20);
});
