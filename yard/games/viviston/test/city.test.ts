// Which lights of Viviston are lit: the rules know how many, the picture of the city which ones.

import { expect, test } from "vitest";
import type { CityHangs } from "../client/berths.ts";
import { book, run } from "../content/index.ts";
import { beforeOf, rectOf, secondRect, shapeOf } from "../look/city/before.ts";
import { CITY, lampOf } from "../look/city/draw.ts";
import { GREAT, HARBOUR, staysOf } from "../look/city/order.ts";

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

const LAST = Object.keys(book.groups).filter((id) => book.groups[id]?.act === book.numbers.acts && book.groups[id]?.rank === "boss");
test("a light that the ship before the city hides goes out after all that are in sight, but for the six great ones", () => {
  const hidden = new Set<number>();
  for (const id of LAST) for (const near of ["far", "middle"] as const) {
    const page = { x: 500, y: 500 * CITY, w: 1000, near } as CityHangs; for (const at of [rectOf(beforeOf(id, near)!, page), secondRect(shapeOf(id)!, page, null)!]) for (let q = 0; q < 40; q++) { const lamp = lampOf(near, q); if (Math.abs(lamp.x - at.x) < at.w && Math.abs(lamp.y - at.y) < at.h && !GREAT.has(q)) hidden.add(q); }
  }
  expect(hidden.size).toBeGreaterThan(0);
  for (const city of [1, 2, 3, 77]) {
    const stays = staysOf(city, 40), seen = stays.filter((_, q) => !GREAT.has(q) && !hidden.has(q));
    for (const q of hidden) expect(stays[q]).toBeLessThan(Math.min(...seen));
  }
});
