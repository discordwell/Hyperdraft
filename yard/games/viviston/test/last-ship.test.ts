// Who lies before the city is known from the first day of a run, and is the one she meets there.

import { expect, test } from "vitest";
import { book, run } from "../content/index.ts";
import { beforeRect } from "../look/city/before.ts";
import { CITY, lampOf } from "../look/city/draw.ts";
import { GREAT, staysOf } from "../look/city/order.ts";
import { drawChart } from "../rules/chart.ts";
import { die, newDice } from "../rules/dice.ts";
import type { RunState } from "../rules/types.ts";
import { begin, press, quick, wander } from "./quick.ts";

const LAST = Object.keys(book.groups).filter((id) => book.groups[id]?.act === book.numbers.acts && book.groups[id]?.rank === "boss");
const endOf = (s: RunState): string | null => s.chart.stops.find((x) => x.kind === "boss")?.group ?? null;
/** The same run as the last act begins. */
const atLast = (s: RunState): RunState => press({ ...s, act: book.numbers.acts - 1, asks: [], place: { at: "seam" } }, "on");

test("who lies before the city is known on the first day, stays the same on every day, and is met at the end of the last act", () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const s = begin(seed), { last } = quick.observe(s);
    expect(LAST).toContain(last);
    wander(seed, (now) => { expect(quick.observe(now).last).toBe(last); if (now.act === book.numbers.acts) expect(endOf(now)).toBe(last); }, s);
    expect(endOf(atLast(s))).toBe(last);
  }
});
test("each of them is as likely as the others, and nothing is rolled for it that anything else of the run hangs on", () => {
  const seeds = Array.from({ length: 1500 }, (_, i) => i + 1), of = seeds.map((seed) => run.observe(run.newRun({ seed, difficulty: "regular" })).last);
  for (const id of LAST) expect(Math.abs(of.filter((x) => x === id).length / seeds.length - 1 / LAST.length)).toBeLessThan(0.04);
  // The rest of the last chart is what the same dice drew before anybody knew who lies at its end.
  const [dice, again] = [newDice(9), newDice(9)], without = drawChart(die(dice, "chart"), book, 3);
  for (const id of LAST) { const chart = drawChart(die({ ...again, rolled: { ...again.rolled } }, "chart"), book, 3, id); expect(chart.stops.map((x) => (x.kind === "boss" ? { ...x, group: endOf({ chart: without } as RunState) } : x))).toEqual(without.stops); }
});
test("a run saved before that knows of nobody until its last act, and draws one there", () => {
  const { last: _, ...old } = begin(4);
  expect(quick.observe(old).last).toBeNull();
  const there = atLast(old);
  expect(LAST).toContain(endOf(there)); expect(quick.observe(there).last).toBeNull();
});
test("a light that the ship before the city hides goes out after all that are in sight, but for the six great ones", () => {
  const hidden = new Set<number>();
  for (const id of LAST) for (const near of ["far", "middle"] as const) {
    const at = beforeRect(id, { x: 500, y: 500 * CITY, w: 1000, near } as Parameters<typeof beforeRect>[1])!;
    for (let q = 0; q < 40; q++) { const lamp = lampOf(near, q); if (Math.abs(lamp.x - at.x) < at.w && Math.abs(lamp.y - at.y) < at.h && !GREAT.has(q)) hidden.add(q); }
  }
  expect(hidden.size).toBeGreaterThan(0);
  for (const city of [1, 2, 3, 77]) {
    const stays = staysOf(city, 40), seen = stays.filter((_, q) => !GREAT.has(q) && !hidden.has(q));
    for (const q of hidden) expect(stays[q]).toBeLessThan(Math.min(...seen));
  }
});
