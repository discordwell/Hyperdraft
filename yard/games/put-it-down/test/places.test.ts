// The places between the fights that are this game's own.

import { expect, test } from "vitest";
import type { RunState } from "../../../packages/run/src/index.ts";
import { type Mine, game } from "../content/index.ts";

const { rules } = game;
/** A floor where nobody is home, come to with so much of the morning and of the health left. */
const home = (gold: number, health: number): RunState<Mine> => ({ ...rules.newRun({ seed: 1, difficulty: "regular" }), place: { at: "rest" }, gold, health });
const keys = (s: RunState<Mine>): readonly string[] => rules.legal(s).map((a) => a.key);
function after(s: RunState<Mine>, ...acts: readonly string[]): RunState<Mine> {
  for (const key of acts) {
    const r = rules.step(s, key);
    if (!r.ok) throw new Error(r.why);
    s = r.state;
  }
  return s;
}

test("where nobody is home it is put down as often as the morning lasts, 20 minutes for 3 rungs, and only going on leaves", () => {
  const twice = after(home(100, 5), "rest:down", "rest:down");
  expect([twice.gold, twice.health, twice.place]).toEqual([60, 11, { at: "rest" }]);
  expect(after(twice, "leave").place).toEqual({ at: "chart" });
});

test("tuning a key takes 30 minutes and comes back to the same floor", () => {
  const s = after(home(70, 16), "rest:tune", "pick:c1");
  expect([s.gold, s.deck[0]!.level, s.place, s.asks]).toEqual([40, 1, { at: "rest" }, []]);
  expect(keys(s)).toEqual(["rest:tune", "leave"]);
});

test("what there is no time for, or no need of, can't be done, and the page says which", () => {
  const shut = (s: RunState<Mine>) => ((p) => ("at" in p && p.at === "rest" && "offers" in p ? p.offers.map((x) => x.shut) : null))(rules.observe(s).page);
  expect(shut(home(25, 16))).toEqual(["heal", "pay"]);
  expect(keys(home(10, 5))).toEqual(["leave"]);
});

test("a morning spent to its last minute where nobody is home is as gone as one spent in a fight", () => {
  expect(after(home(20, 5), "rest:down").own.late).toBe(true);
  expect(after(home(21, 5), "rest:down").own.late).toBe(false);
});
