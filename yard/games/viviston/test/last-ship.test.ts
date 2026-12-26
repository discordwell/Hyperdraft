// Who lies at the end of each act is known from the first day of a run, and is the one she meets there.

import { expect, test } from "vitest";
import { book } from "../content/index.ts";
import type { RunState } from "../rules/types.ts";
import { begin, press, quick, wander } from "./quick.ts";

const LAST = Object.keys(book.groups).filter((id) => book.groups[id]?.act === book.numbers.acts && book.groups[id]?.rank === "boss");
const endOf = (s: RunState): string | null => s.chart.stops.find((x) => x.kind === "boss")?.group ?? null;
/** The same run as the last act begins. */
const atLast = (s: RunState): RunState => press({ ...s, act: book.numbers.acts - 1, asks: [], place: { at: "seam" } }, "on");

test("who lies before the city is known on the first day, stays the same on every day, and is met at the end of the last act; so it is with the acts before", () => {
  for (const seed of [1, 2]) {
    const s = begin(seed), { last, bosses } = quick.observe(s);
    expect(LAST).toContain(last); expect(bosses).toHaveLength(book.numbers.acts);
    wander(seed, (now) => { expect(quick.observe(now).last).toBe(last); expect(endOf(now)).toBe(bosses[now.act - 1]); }, s);
    expect(endOf(atLast(s))).toBe(last);
  }
});
