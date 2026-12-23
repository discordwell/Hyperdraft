// The piano that was lost stays in the house, and the runs after it see it there (client/engine.ts `profiles`).

import { expect, test } from "vitest";
import { type Profile, SEEN, type Shape, engine } from "../client/engine.ts";
import { leftOn } from "../content/says.ts";

const { profiles } = engine;
const fresh = (seed = 1): Shape["state"] => engine.newRun({ seed, difficulty: "regular", variant: null }, profiles.fresh);
/** A run whose turns are ended until it is lost. */
function lost(seed: number): Shape["state"] {
  let s = fresh(seed);
  for (let n = 0; n < 200; n++) {
    const legal = engine.legal(engine.observe(s)).map((l) => l.key as string);
    const r = engine.step(s, (legal.find((k) => k === "f:end") ?? legal[0]!) as never);
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
    if (engine.ended(r.log) === "lost") return s;
  }
  throw new Error(`run ${seed} was not lost`);
}
/** That run lost on such a floor. */
const lostOn = (floor: number): Shape["state"] => ((s) => ({ ...s, path: [s.chart.stops.find((x) => x.row === floor - 1)!.id] }))(lost(1));

test("a lost run leaves its piano on the floor where it was lost, with the people who got it", () => {
  const s = lost(1);
  const { runs, stays } = profiles.afterRun(profiles.fresh, s, "lost");
  expect(runs).toBe(1);
  expect(stays).toEqual([{ floor: s.path.length, group: s.tally.lostTo, run: 1 }]);
});

test("a run that is won leaves none, and those of the runs before stay where they are", () => {
  const one = profiles.afterRun(profiles.fresh, lostOn(4), "lost");
  const two = profiles.afterRun(one, fresh(), "won");
  expect(two).toEqual({ runs: 2, stays: one.stays });
});

test("the last few are kept, the newest first, through a save", () => {
  let p: Profile = profiles.fresh;
  for (const floor of [2, 5, 3, 9]) p = profiles.afterRun(p, lostOn(floor), "lost");
  expect(p.stays.map((x) => [x.floor, x.run])).toEqual([[9, 4], [3, 3], [5, 2]]);
  expect(p.stays).toHaveLength(SEEN);
  expect(profiles.parse(JSON.parse(JSON.stringify(p)))).toEqual(p);
});

test("a profile from before opens with its count and no piano, and what can't be read is none", () => {
  expect(profiles.parse({ runs: 7 })).toEqual({ runs: 7, stays: [] });
  expect(profiles.parse(null)).toEqual(profiles.fresh);
  expect(profiles.parse({ runs: 2, stays: [{ floor: "3" }, null, { floor: 3, group: "lunch", run: 2 }] })).toEqual({ runs: 2, stays: [{ floor: 3, group: "lunch", run: 2 }] });
});

test("what is said of it is one plain line", () => {
  expect(leftOn(7, "the boy", 1)).toBe("Lost on floor 7 to the boy, 1 run ago.");
  expect(leftOn(12, "the caretaker", 3)).toBe("Lost on floor 12 to the caretaker, 3 runs ago.");
});
