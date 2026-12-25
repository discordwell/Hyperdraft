// Who sleeps where, over a whole night.

import { expect, it } from "vitest";
import { LAST_STOP, createLog, ensureMap, newRun, seed } from "../../../packages/core/src/index.ts";
import { DEVELOPERS } from "../content/developers.ts";
import { livesHere } from "../content/houses.ts";
import { game } from "./fight.ts";

// Regression (the builder of the doors, 25 December 2026): by Act 3 he had met so many that nobody was left for the house behind its boss.
it("somebody sleeps in the last house of every act, and nobody he has met before", () => {
  for (let n = 1; n <= 20; n++) {
    let met: readonly string[] = [];
    for (const act of [1, 2, 3] as const) {
      const state = newRun(game, { seed: seed(n), difficulty: "regular" }), { run } = state;
      Object.assign(run, { act, map: undefined, mech: { ...run.mech, limit: { ...(run.mech!["limit"] as object), before: met } } });
      const lives = livesHere({ ...run, map: ensureMap({ game, state, log: createLog(false) }) }), last = lives.get(run.map!.stops.find((s) => s.kind === LAST_STOP)!.id);
      expect(last).toBeDefined();
      expect(met).not.toContain(last!.id);
      // As many as there can be: everybody of this act but those who wait at the end of a later one.
      met = [...new Set([...met, ...[...lives.values()].map((d) => d.id)])].slice(0, DEVELOPERS.length - 4);
    }
  }
});
