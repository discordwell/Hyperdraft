// As a fight begins the ten doors over her back fall shut from her head to her tail, and rise again from her tail to her head when it is won (asked for so, 2026-12-23).

import { expect, test } from "vitest";
import { FLANK } from "../look/flank.ts";
import { grownAt, lasts, OPENS, settles, SHUTS, shutAt, stillAt, trembleAt } from "../look/doors.ts";

/** When each leaf first is where it goes, from her tail on, in hundredths of a second. */
const there = (shuts: boolean): readonly number[] => shutAt(shuts, 0).map((_, i) => { let t = 0; while (shuts ? shutAt(true, t / 100)[i]! < 0.9999 : shutAt(false, t / 100)[i]! > 0.0001) t++; return t; });

test("one after another they fall from her head to her tail, and rise from her tail to her head: each strikes when its sound does", () => {
  there(true).toReversed().forEach((t, n) => expect(Math.abs(t / 100 - (SHUTS.runs + n * SHUTS.each)), `falls ${n}`).toBeLessThan(0.011));
  there(false).forEach((t, n) => expect(Math.abs(t / 100 - (OPENS.runs + n * OPENS.each)), `rises ${n}`).toBeLessThan(0.03));
  expect([shutAt(true, 0), shutAt(false, 99)].flat().every((how) => how === 0)).toBe(true); expect([shutAt(true, 99), shutAt(false, 0)].flat().every((how) => how === 1)).toBe(true);
});

test("a leaf has weight: two thirds of its way down in time it has not fallen half of it, and one that rises is quick at first", () => {
  expect(shutAt(true, (2 / 3) * SHUTS.runs)[9]!).toBeLessThan(0.4); expect(shutAt(false, OPENS.runs / 3)[0]!).toBeLessThan(0.45);
});

test("a leaf that is struck by the next one trembles, one that stands does not, and with the last all of her settles by two or three pixels and comes back", () => {
  const next = SHUTS.runs + SHUTS.each, most = (i: number): number => Math.max(...Array.from({ length: 10 }, (_, n) => Math.abs(trembleAt(true, next + n / 200)[i]!)));
  expect(most(9)).toBeGreaterThan(1); expect(most(9)).toBeLessThan(2.5); expect(most(6)).toBe(0);
  const down = Array.from({ length: 90 }, (_, n) => settles(lasts(true) + n / 100)); expect(settles(lasts(true) - 0.01)).toBe(0); expect(Math.max(...down)).toBeGreaterThan(2); expect(Math.max(...down)).toBeLessThan(3); expect(down.every((y) => y >= 0) && down.at(-1)! < 0.05).toBe(true);
});

test("what lies between the leaves is out when all of them lie, and gone when they stand", () => { expect(stillAt(true, lasts(true), 8)).toEqual(Array.from({ length: 8 }, () => 1)); expect(stillAt(false, lasts(false), 8)).toEqual(Array.from({ length: 8 }, () => 0)); });

test("two leaves over each bay, one from either post, and shut they reach over all of it", () => {
  const { doors, bays } = FLANK; expect(doors!.flat.map((q) => q.way)).toEqual(Array.from({ length: 10 }, (_, i) => (i % 2 === 0 ? 1 : -1)));
  bays!.at.toReversed().forEach(({ storeys: [, { x, wide }] }, i) => {
    const [a, b] = [doors!.flat[2 * i]!, doors!.flat[2 * i + 1]!];
    expect(a.at[0]).toBeLessThan(x - wide / 2); expect(b.at[0] + b.cut[2]).toBeGreaterThan(x + wide / 2); expect(a.at[0] + a.cut[2]).toBeGreaterThan(b.at[0]);
    for (const [q, side] of [[a, -1], [b, 1]] as const) expect(Math.abs(q.hinge[0] - (x + (side * wide) / 2))).toBeLessThan(16);
  });
});

test("an arm over her back comes up only when both doors beside it stand, one after another from her tail", () => {
  const doors = FLANK.doors!, posts = FLANK.bays!.roots.above, begins = posts.map(({ x }) => { let t = 0; while (grownAt(t / 100, x, doors) === 0) t++; return t / 100; });
  posts.forEach(({ x }, n) => { const beside = doors.flat.flatMap((q, i) => (Math.abs(q.hinge[0] - x) < 40 ? [i] : [])); expect(beside.length, `post ${n}`).toBeGreaterThan(0); for (const i of beside) expect(shutAt(false, begins[n]!)[i]!, `post ${n}, door ${i}`).toBeLessThan(0.01); });
  expect(begins).toEqual(begins.toSorted((a, b) => a - b)); expect(new Set(begins).size).toBe(posts.length); expect(posts.every(({ x }) => grownAt(9, x, doors) === 1)).toBe(true);
});
