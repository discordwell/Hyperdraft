// How many stops of a kind an act's map holds (harness-HP.md, "Not built"; ask beast T3-map-rules (3)): the third game's
// plan marks three hard rooms a floor, each reachable by more than one way, where the generator placed kinds by weight
// alone (0 to 4 hard rooms on HP's reading, median 1). A map's rules say a kind's count (`MapRules.counts`); the
// generator places to meet it, `mapFaults` names a map that does not, and `content.map-made` fails rules no map can meet.

import { describe, expect, it } from "vitest";
import type { Game, MapRules, MapState } from "../../../packages/core/src/index.ts";
import { initialRun, makeMap, mapFaults, seed } from "../../../packages/core/src/index.ts";
import { mapCensus } from "../../../harness/checks/content/map-made.check.ts";
import { PLAN, game } from "../content/plan.ts";

const withRules = (rules: MapRules): Game => ({ ...game, content: { ...game.content, map: rules } });
const mapOf = (g: Game, n: number): MapState => makeMap(g, initialRun(g, { seed: seed(n), difficulty: "regular" }), 1);

/** How many routes from the start reach each stop. */
function routesTo(map: MapState): Map<string, number> {
  const n = new Map<string, number>();
  for (const s of [...map.stops].sort((a, b) => a.row - b.row)) {
    if (s.row === 0) n.set(s.id, 1);
    for (const t of s.to) n.set(t, (n.get(t) ?? 0) + (n.get(s.id) ?? 0));
  }
  return n;
}

describe("a count of a kind on an act's map", () => {
  it("the plan's three hard fights stand on every seed's map, each reached by more than one way", () => {
    const g = game;
    const seen = new Set<number>();
    for (let n = 1; n <= 300; n++) {
      const map = mapOf(g, n);
      expect(mapFaults(g, map), `seed ${n}`).toEqual([]);
      const hard = map.stops.filter((s) => s.kind === "hard");
      seen.add(hard.length);
      expect(hard.length, `seed ${n}`).toBe(3);
      const ways = routesTo(map);
      for (const s of hard) expect(ways.get(s.id), `seed ${n}, ${s.id}`).toBeGreaterThanOrEqual(2);
    }
    expect([...seen]).toEqual([3]);
  });

  it("names a map that holds too few or too many, or one reached by too few ways", () => {
    const map = mapOf(game, 1);
    const fewer = { ...map, stops: map.stops.map((s) => (s.kind === "hard" ? { ...s, kind: "fight" } : s)) };
    expect(mapFaults(game, fewer)).toContainEqual(expect.stringMatching(/^the map holds 0 hard, fewer than 3$/));
    const loose = withRules({ ...PLAN, counts: { hard: { least: 0, most: 1 } } });
    expect(mapFaults(loose, map)).toContainEqual(expect.stringMatching(/^the map holds 3 hard, more than 1$/));
    const wide = withRules({ ...PLAN, counts: { hard: { least: 3, ways: 1000 } } });
    expect(mapFaults(wide, map).some((f) => /hard, reached by \d+ ways?, fewer than 1000$/.test(f))).toBe(true);
  });

  it("content.map-made fails rules whose count no map can meet", () => {
    const never = withRules({ ...PLAN, counts: { hard: { least: 30 } } });
    const c = mapCensus(never, 20);
    expect(c.faulty).toBe(c.maps);
    expect(c.firstFault?.faults).toContainEqual(expect.stringMatching(/fewer than 30$/));
    // The plan as settled: none.
    expect(mapCensus(game, 40).faulty).toBe(0);
  });
});

describe("a count the rules cannot mean", () => {
  it("is named before any map is made: a kind the map does not name, a least above its most", async () => {
    const { unmetRules } = await import("../../../harness/checks/content/map-made.check.ts");
    expect(unmetRules(withRules({ ...PLAN, counts: { ...PLAN.counts, ghost: { least: 1 } } }))).toEqual(["a count is set for ghost, a kind the map does not name"]);
    expect(unmetRules(withRules({ ...PLAN, counts: { hard: { least: 4, most: 2 } } }))).toEqual(["hard's count asks at least 4 and at most 2"]);
    expect(unmetRules(game)).toEqual([]);
  });
});
