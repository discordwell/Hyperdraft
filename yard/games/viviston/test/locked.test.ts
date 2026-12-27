// The card of a prison ship, and of the ship at the way out, shows who is locked up there before she goes: whoever it shows asks to
// come aboard when the ship is beaten, and where it shows nobody, nobody does. (Asked for by the lead, 2026-12-23.)

import { expect, test } from "vitest";
import type { Prisoner } from "../rules/types.ts";
import { quick, wander } from "./quick.ts";


test("in whole runs, too, whatever has been met on the way", () => {
  let named = 0;
  for (let seed = 1; seed <= 9; seed++) {
    let told: ReadonlyMap<string, Prisoner | null> = new Map(), fights = false;
    wander(seed, (s) => {
      if (s.place.at === "chart" && s.asks.length === 0) told = new Map(quick.observe(s).chart.stops.flatMap((x) => (x.pays === null ? [] : [[x.id, x.pays.person]])));
      const over = fights && s.place.at !== "fight";
      fights = s.place.at === "fight";
      const says = told.get(s.at);
      if (!over || says === undefined) return;
      const who = s.asks.flatMap((a) => (a.ask === "aboard" ? a.who : []));
      expect(who).toHaveLength(says?.is === "person" || says?.is === "stranger" ? 1 : 0);
      if (says?.is !== "person") return;
      expect(who).toEqual([says.id]);
      named++;
    });
  }
  expect(named).toBeGreaterThan(8);
});
