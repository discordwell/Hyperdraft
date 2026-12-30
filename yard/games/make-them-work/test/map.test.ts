// The map of an act, drawn as a run draws it.

import { expect, test } from "vitest";
import { die } from "../../../packages/run/src/dice.ts";
import type { Stop } from "../../../packages/run/src/index.ts";
import { PLANS } from "../client/plans.ts";
import { CITIES, map } from "../content/cities.ts";

/** 30 December 2026: act 3 had got a stop more, its rooms had been given to one city each, and 42 of 100 ways through it led through the same building twice. */
test("in no act does more than one way in twenty lead through the same building twice", () => {
  for (const act of [1, 2, 3, 4]) {
    let ways = 0, twice = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const stops = map.draw(die({ seed: seed * 7919, rolled: {} } as never, "map" as never), act).stops as readonly Stop<string>[], at = new Map(stops.map((s) => [s.id, s]));
      const go = (s: Stop<string>, past: readonly string[]): void => {
        if (s.kind === "boss") return void (ways++, (twice += new Set(past).size < past.length ? 1 : 0));
        for (const id of s.next) go(at.get(id)!, s.group === undefined ? past : [...past, s.group]);
      };
      for (const s of stops) if (s.row === 0) go(s, []);
    }
    expect(twice / ways, `act ${act}: ${twice} of ${ways}`).toBeLessThan(1 / 20);
  }
});

/** 30 December 2026, seen before anybody met it: the map of a new city threw, for the page draws the town by a plan and there was none. */
test("every city has a plan its map is drawn by", () => {
  expect(Object.keys(CITIES).filter((id) => PLANS[id] === undefined)).toEqual([]);
});
