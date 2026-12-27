// The way back of a run that has nearly bled out: on the chart she eats a container (asked for so, 2026-12-23).

import { expect, test } from "vitest";
import type { RunState } from "../rules/types.ts";
import { begin, must, quick } from "./quick.ts";

const offered = (s: RunState) => { const { page } = quick.observe(s); return "at" in page && page.at === "chart" ? page.feed : undefined; };

test("where it is offered it does what it says, and it can be taken back; a run that is well or has no container isn't offered it", () => {
  const s = begin(3);
  for (const lights of [s.lights, 5]) for (const blood of [1, 6, 20, 30]) {
    const low = { ...s, blood, lights }, said = offered(low)!, { state, reveals } = must(low, "feed");
    expect({ ...said, n: 0 }).toEqual({ n: 0, containers: state.containers, days: state.day - low.day, after: { lights: state.lights, blood: state.blood, harder: said.after.harder } });
    expect(state.blood).toBeGreaterThan(blood);
    expect([reveals, state.dice, state.chart]).toEqual([false, low.dice, low.chart]);
  }
  for (const well of [{ ...s, blood: s.bloodMax }, { ...s, blood: 6, containers: 0 }]) expect([offered(well), quick.legal(well).some((a) => a.key === "feed")]).toEqual([null, false]);
});
