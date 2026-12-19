// The tries `makeMap` makes before the last stands (run/map.ts `MAP_ATTEMPTS`). Each try is keyed by the seed, the act
// and its place, so a map met within fewer tries is the same at any budget, and a larger budget changes only a map that
// failed every try of a smaller one. Held on the map's fixture pack (games/stub-map). Beast's A1 (2026-12-17): the
// budget went from 40 to 120, which may move no map a game already met.

import { describe, expect, it } from "vitest";
import type { MapState } from "../../src/index.ts";
import { initialRun, makeMap, mapFaults, seed } from "../../src/index.ts";
import { game } from "../../../../games/stub-map/content/index.ts";

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const mapAt = (n: number, attempts?: number): MapState => makeMap(game, initialRun(game, { seed: seed(n), difficulty: "regular" }), 1, attempts);
const met = (map: MapState): boolean => mapFaults(game, map).length === 0;

describe("the map's budget of tries", () => {
  it("makes the same map at any budget for a seed whose first try is met", () => {
    const first = SEEDS.filter((n) => met(mapAt(n, 1)));
    expect(first.length).toBeGreaterThan(0);
    for (const n of first) {
      expect(mapAt(n, 40), `seed ${n}`).toEqual(mapAt(n, 1));
      expect(mapAt(n), `seed ${n}`).toEqual(mapAt(n, 1));
    }
  });

  it("moves no map that forty tries met", () => {
    for (const n of SEEDS) {
      const forty = mapAt(n, 40);
      if (met(forty)) expect(mapAt(n), `seed ${n}`).toEqual(forty);
    }
  });

  it("meets with more tries a map that fewer could not", () => {
    const missed = SEEDS.filter((n) => !met(mapAt(n, 1)));
    expect(missed.length).toBeGreaterThan(0);
    for (const n of missed) expect(mapFaults(game, mapAt(n)), `seed ${n}`).toEqual([]);
  });

  it("makes one try at a budget of none or less", () => {
    expect(mapAt(1, 0)).toEqual(mapAt(1, 1));
  });
});
