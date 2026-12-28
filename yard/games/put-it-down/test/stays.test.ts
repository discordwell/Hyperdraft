// The piano that was lost stays in the house, and the runs after it see it there (client/engine.ts `profiles`).

import { expect, test } from "vitest";
import { SEEN, type Shape, engine } from "../client/engine.ts";

const { profiles } = engine;
/** A run whose turns are ended until it is lost. */
const lost = (seed: number): Shape["state"] => {
  let s = engine.newRun({ seed, difficulty: "regular", variant: null }, profiles.fresh);
  while (s.place.at !== "end") {
    const legal = engine.legal(engine.observe(s)).map((l) => l.key as string), r = engine.step(s, (legal.find((k) => k === "f:end") ?? legal[0]!) as never);
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
  }
  return s;
};

test("a lost run leaves its piano on its floor with the people who got it, the last few are kept, and a run that is won leaves none", () => {
  const s = lost(1), once = profiles.afterRun(profiles.fresh, s, "lost"), many = [2, 3, 4, 5].map(lost).reduce((p, run) => profiles.afterRun(p, run, "lost"), once);
  expect(once.stays).toEqual([{ floor: s.path.length, group: s.tally.lostTo, run: 1 }]);
  expect([many.runs, many.stays.map((x) => x.run)]).toEqual([5, Array.from({ length: SEEN }, (_, i) => 5 - i)]);
  expect(profiles.afterRun(many, s, "won")).toEqual({ runs: 6, stays: many.stays });
  expect(profiles.parse(JSON.parse(JSON.stringify(many)))).toEqual(many);
});
test("a profile from before opens with its count, and what can't be read is none", () => {
  expect([profiles.parse({ runs: 7 }), profiles.parse(null), profiles.parse({ runs: 2, stays: [{ floor: "3" }, null] })]).toEqual([{ runs: 7, stays: [] }, profiles.fresh, { runs: 2, stays: [] }]);
});
