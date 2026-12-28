// The card of a prison ship, and of the ship at the way out, says that somebody is locked up there before she goes: then somebody asks to
// come aboard when the ship is beaten, and where it says nothing of it, nobody does. (Asked for by the lead, 2026-12-23. Who it is it says no more since 2026-12-28.)

import { expect, test } from "vitest";
import type { Prisoner } from "../rules/types.ts";
import { quick, wander } from "./quick.ts";

test("in whole runs, too, whatever has been met on the way", () => {
  let some = 0;
  for (let seed = 1; seed <= 9; seed++) {
    let told: ReadonlyMap<string, Prisoner | null> = new Map(), fights = false;
    wander(seed, (s) => {
      if (s.place.at === "chart" && s.asks.length === 0) told = new Map(quick.observe(s).chart.stops.flatMap((x) => (x.pays === null ? [] : [[x.id, x.pays.person]])));
      const over = fights && s.place.at !== "fight";
      fights = s.place.at === "fight";
      const says = told.get(s.at);
      if (!over || says === undefined) return;
      const who = s.asks.flatMap((a) => (a.ask === "aboard" ? a.who : []));
      expect(who).toHaveLength(says?.is === "stranger" ? 1 : 0);
      some += who.length;
    });
  }
  expect(some).toBeGreaterThan(0);
});
