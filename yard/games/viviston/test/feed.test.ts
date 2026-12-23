// The way back of a run that has nearly bled out: on the chart she eats a container.

import { expect, test } from "vitest";
import type { RunState } from "../rules/types.ts";
import { begin, must, press, quick } from "./quick.ts";

const at = (o: Partial<RunState>): RunState => ({ ...begin(3), ...o });
const offered = (s: RunState) => { const { page } = quick.observe(s); return "at" in page && page.at === "chart" ? page.feed : undefined; };

test("with little blood a container and a day give 12, and the press does what it says", () => {
  const s = at({ blood: 6 }), said = offered(s), next = press(s, "feed");
  expect(said).toEqual({ n: 12, containers: s.containers - 1, days: 1, after: { lights: s.lights - 1, blood: 18, harder: 0 } });
  expect([next.blood, next.containers, next.day, next.lights, next.at]).toEqual([18, s.containers - 1, s.day + 1, s.lights - 1, s.at]);
});

test("it never brings her past half her blood, and is not there for a run that is well or has no container", () => {
  expect(press(at({ blood: 30 }), "feed").blood).toBe(35);
  for (const o of [{ blood: 35 }, { blood: 70 }, { blood: 6, containers: 0 }]) {
    expect(offered(at(o))).toBeNull();
    expect(quick.legal(at(o)).some((a) => a.key === "feed")).toBe(false);
  }
});

test("in the dark the day costs blood as every day does, and it is offered while it gives more than that", () => {
  const s = at({ blood: 6, lights: 0 });
  expect(press(s, "feed").blood).toBe(offered(s)?.after.blood);
  expect(press(s, "feed").blood).toBe(15);
});

test("it rolls no dice: it can be taken back, and what lies ahead stays the same", () => {
  const s = at({ blood: 6 }), { state, reveals } = must(s, "feed");
  expect(reveals).toBe(false);
  expect(state.dice).toEqual(s.dice);
  expect(state.chart).toEqual(s.chart);
});
