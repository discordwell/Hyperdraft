// The lab's forced arms name a way on a map by the kind of stop it leads to ("travel:elite"), never by the stop's place
// ("travel:1b"): a place is one map's, so an arm forced on it meant nothing on the next seed's map (HO check, from
// HO-C's report; packages/discover/src/harvest.ts kindOf).

import { describe, expect, it } from "vitest";
import { LAST_STOP, legalActions, mapView, newRun, seed } from "../../../packages/core/src/index.ts";
import { kindOf } from "../../../packages/discover/src/harvest.ts";
import { MAP, game } from "../content/index.ts";

describe("the lab's kind of a way on", () => {
  it("is travel:<the stop's kind> for every way on, on many seeds", () => {
    const kinds = new Set(Object.keys(MAP.kinds));
    let seen = 0;
    for (let n = 1; n <= 40; n++) {
      const state = newRun(game, { seed: seed(n), difficulty: "regular" });
      const view = mapView(game, state.run);
      expect(view, `seed ${n}: a map`).not.toBeNull();
      const ways = legalActions(game, state).filter((l) => l.action.t === "travel");
      for (const w of ways) {
        const stop = view!.stops.find((s) => s.id === (w.action as { stop: string }).stop)!;
        const { kind, item } = kindOf(game, state, w.action);
        expect(kind).toBe(`travel:${stop.kind}`);
        expect(kinds.has(stop.kind) || stop.kind === LAST_STOP).toBe(true);
        expect(item).toBeNull();
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(40);
  });
});
