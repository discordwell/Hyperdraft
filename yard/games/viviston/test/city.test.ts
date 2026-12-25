// Which lights of Viviston are lit: the rules know how many, the picture of the city which ones.

import { expect, test } from "vitest";
import { run } from "../content/index.ts";
import { HARBOUR, staysOf } from "../look/city/order.ts";

const ALL = 40;
/** The lights that are lit when so many are left, in the run of this number. */
const lit = (drawn: number, n: number): number[] => staysOf(drawn, ALL).flatMap((longer, light) => (longer < n ? [light] : []));

test("a run shows the same forty lights in the same order: n left are n lit, one that comes on again is the one that went out, and the harbour goes last", () => {
  const drawn = (seed: number): number => run.observe(run.newRun({ seed, difficulty: "regular" })).city, runs = [1, 2, 3, 77].map(drawn);
  for (const city of runs) {
    for (let n = 0; n <= ALL; n++) {
      expect(lit(city, n)).toHaveLength(n);
      // Of those that are lit one goes, and no other comes on for it: so with that one back the city is as it was.
      expect(lit(city, n)).toEqual(expect.arrayContaining(lit(city, Math.max(0, n - 1))));
    }
    expect(lit(city, 1)).toEqual([HARBOUR]);
  }
  // No two of these runs see the same city half dark.
  expect(new Set(runs.map((city) => lit(city, 20).join())).size).toBe(runs.length);
  // The number is the run's own on every day of it, and nothing is rolled for it.
  const s = run.newRun({ seed: 3, difficulty: "regular" }), before = JSON.stringify(s), later = run.step(s, run.legal(s).find((a) => a.key.startsWith("go:"))!.key);
  expect(run.observe(s).city).toBe(drawn(3)); expect(JSON.stringify(s)).toBe(before);
  if (!later.ok) throw new Error("she could not go");
  expect(run.observe(later.state).city).toBe(drawn(3));
});

