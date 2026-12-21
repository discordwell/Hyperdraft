// A count of a kind split at a row (`KindCount.before`; beast LN729, the owner, 2026-12-21: "one elite before the
// midpoint choke / then 2 after"): the generator stands the share before the row and the rest after it on every seed,
// and `mapFaults` names a map that does not.

import { describe, expect, it } from "vitest";
import type { Game, MapRules, MapState } from "../../src/index.ts";
import { mapFaults, makeMap } from "../../src/run/map.ts";
import { initialRun } from "../../src/run/new-run.ts";
import { seed } from "../../src/ids.ts";
import { mkCase, world } from "./world.ts";

const RULES: MapRules = {
  kinds: {
    fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 5 },
    elite: { does: { does: "fight", tier: "elite" }, word: "Elite fight", weight: 2 },
    rest: { does: { does: "rest" }, word: "Rest", weight: 2 },
  },
  last: { word: "Last fight" },
  rows: 10,
  width: [3, 4],
  spacing: { through: { 4: "fight" }, from: { elite: 2 } },
  counts: { elite: { least: 3, most: 3, ways: 2, before: { row: 4, least: 1, most: 1 } } },
};

function mapGame(rules: MapRules): Game {
  const g = world({ cases: [mkCase("n1"), mkCase("n2"), mkCase("n3")] });
  return { ...g, content: { ...g.content, map: rules } };
}

const mapOf = (game: Game, s: number): MapState => makeMap(game, initialRun(game, { seed: seed(s), difficulty: "regular" }));

describe("a kind's count split at a row", () => {
  const game = mapGame(RULES);

  it("stands one elite before the row and two from it on every seed, and keeps every other promise", () => {
    for (let n = 1; n <= 200; n++) {
      const map = mapOf(game, n * 7919 + 1);
      expect(mapFaults(game, map), `seed ${n}`).toEqual([]);
      const elites = map.stops.filter((s) => s.kind === "elite");
      expect([elites.filter((s) => s.row < 4).length, elites.filter((s) => s.row >= 4).length], `seed ${n}`).toEqual([1, 2]);
    }
  });

  it("names a map with too few or too many before the row", () => {
    const map = mapOf(game, 1);
    const early = map.stops.find((s) => s.kind === "elite" && s.row < 4)!;
    const none = { ...map, stops: map.stops.map((s) => (s.id === early.id ? { ...s, kind: "fight" } : s)) };
    expect(mapFaults(game, none)).toContainEqual("the map holds 0 elite before row 5, fewer than 1");
    const late = map.stops.find((s) => s.kind === "fight" && s.row > 0 && s.row < 4 && s.id !== early.id)!;
    const two = { ...map, stops: map.stops.map((s) => (s.id === late.id ? { ...s, kind: "elite" } : s)) };
    expect(mapFaults(game, two)).toContainEqual("the map holds 2 elite before row 5, more than 1");
  });

  it("without a split, stands the count anywhere the spacing lets it, as before", () => {
    const { before: _, ...whole } = RULES.counts!["elite"]!;
    const g = mapGame({ ...RULES, counts: { elite: whole } });
    const spread = new Set<number>();
    for (let n = 1; n <= 200; n++) {
      const map = mapOf(g, n * 7919 + 1);
      expect(mapFaults(g, map), `seed ${n}`).toEqual([]);
      spread.add(map.stops.filter((s) => s.kind === "elite" && s.row < 4).length);
    }
    expect(spread.size).toBeGreaterThan(1);
  });
});
