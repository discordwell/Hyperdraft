// As a fight begins the ten doors over her back fall shut from her head to her tail, and rise again from her tail to her head when it is won (asked for so, 2026-12-23).

import { expect, test } from "vitest";
import { FLANK } from "../look/flank.ts";
import { HEARD, knock, RUNS, shutAt } from "../look/doors.ts";

/** When each leaf comes to rest, from her tail on, in thousandths of a second. */
const rests = (shuts: boolean): readonly number[] => shutAt(shuts, 0).map((_, i) => { let ms = 0; while (shutAt(shuts, ms / 1000)[i] !== (shuts ? 1 : 0)) ms++; return ms; });

test("one after another, half a second in all: shut from her head to her tail, open from her tail to her head, and each comes to rest as it is heard", () => {
  // The sound has the nth of ten at n times 50 ms, and begins a little after the first leaf does.
  const heard = Array.from({ length: 10 }, (_, n) => Math.round(1000 * HEARD) + 50 * (n + 1));
  for (const [i, ms] of rests(true).toReversed().entries()) expect(Math.abs(ms - heard[i]!)).toBeLessThanOrEqual(1);
  for (const [i, ms] of rests(false).entries()) expect(Math.abs(ms - heard[i]!)).toBeLessThanOrEqual(1);
  expect(shutAt(true, 0).every((how) => how === 0) && shutAt(false, 0).every((how) => how === 1)).toBe(true);
});

test("the knock through her comes with the last of them, and is soon over", () => {
  expect(knock(RUNS - 0.01)).toBe(0); expect(Math.max(...[0.02, 0.04, 0.06].map((t) => knock(RUNS + t)))).toBeGreaterThan(2); expect(Math.abs(knock(RUNS + 0.5))).toBeLessThan(0.1);
});

test("two leaves over each bay, one from either post, and shut they reach over all of it", () => {
  const { doors, bays } = FLANK; expect(doors!.flat.map((q) => q.way)).toEqual(Array.from({ length: 10 }, (_, i) => (i % 2 === 0 ? 1 : -1)));
  bays!.at.toReversed().forEach(({ storeys: [, { x, wide }] }, i) => {
    const [a, b] = [doors!.flat[2 * i]!, doors!.flat[2 * i + 1]!];
    expect(a.at[0]).toBeLessThan(x - wide / 2); expect(b.at[0] + b.cut[2]).toBeGreaterThan(x + wide / 2); expect(a.at[0] + a.cut[2]).toBeGreaterThan(b.at[0]);
    for (const [q, side] of [[a, -1], [b, 1]] as const) expect(Math.abs(q.hinge[0] - (x + (side * wide) / 2))).toBeLessThan(16);
  });
});
