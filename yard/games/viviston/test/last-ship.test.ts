// Who lies before the city is known from the first day of a run, and is the one she meets there; on Hard another one lies behind it.

import { expect, test } from "vitest";
import { book, run } from "../content/index.ts";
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
  const seeds = Array.from({ length: 400 }, (_, i) => i + 1), of = seeds.map((seed) => run.observe(run.newRun({ seed, difficulty: "regular" })).last);
  for (const id of LAST) expect(Math.abs(of.filter((x) => x === id).length / seeds.length - 1 / LAST.length)).toBeLessThan(0.07);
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

/** The run as the fight with the last ship stands. */
const before = (s: RunState): RunState => {
  const there = atLast(s), { stops } = there.chart, end = stops.find((x) => x.kind === "boss")!, next = stops.find((x) => x.lanes.some((l) => l.to === end.id))!;
  return press({ ...there, at: next.id, been: [...there.been, next.id] }, `go:${end.id}`);
};
const fights = (s: RunState): string | null => (s.place.at === "fight" ? s.place.group : null);

test("on Hard another of the last ships lies behind the first, and comes as soon as that one is broken, with nothing mended between the two", () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const s = begin(seed), { last, second } = quick.observe(s);
    expect(LAST.filter((id) => id !== last)).toContain(second);
    const first = before({ ...s, blood: 41, containers: 2 }); expect(fights(first)).toBe(last); expect(first.blood).toBeLessThan(first.bloodMax);
    const then = press(first, "f:graze");
    expect([fights(then), then.asks, quick.ended(then)]).toEqual([second, [], null]);
    // What the first left her is what she meets the other with.
    const left = [first.blood - 10, first.containers - 1]; expect([then.blood, then.containers]).toEqual(left);
    const setupOf = (x: RunState) => (x.place as unknown as { fight: { setup: { blood: number; containers: number; group: string; follows?: true } } }).fight.setup, setup = setupOf(then); expect([setup.group, setup.blood, setup.containers]).toEqual([second, ...left]);
    // Both are on the way she came, the one she is at last (found 2026-12-25: whoever was lost at the second was shown lost at the first).
    expect(quick.observe(press(then, "f:lose")).road.slice(-2)).toEqual([last, second].map((group) => ({ act: 3, kind: "boss", group })));
    // The first is told that another comes, and the other that none does.
    expect([setupOf(first).follows, setup.follows]).toEqual([true, undefined]);
    expect(quick.ended(press(then, "f:hold"))).toBe("won"); expect(quick.ended(press(then, "f:lose"))).toBe("lost");
  }
});
test("on Regular, and in a run saved before there were two, the first is the last", () => {
  const { second, ...old } = begin(4); expect(second).toBeDefined();
  for (const s of [begin(4, "regular"), old as RunState]) { expect(quick.observe(s).second).toBeNull(); expect(quick.ended(press(before(s), "f:hold"))).toBe("won"); }
});
