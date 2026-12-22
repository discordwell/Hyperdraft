// A count of a kind split at a row (`KindCount.before`; beast LN729, the owner, 2026-12-21: "one elite before the
// midpoint choke / then 2 after"): the generator stands the share before the row and the rest after it on every seed,
// and `mapFaults` names a map that does not.

import { describe, expect, it } from "vitest";
import type { Game, MapRules, MapState } from "../../src/index.ts";
import { mapFaults, makeMap } from "../../src/run/map.ts";
import { initialRun } from "../../src/run/new-run.ts";
import { seed } from "../../src/ids.ts";
import { mkAct, mkCase, world } from "./world.ts";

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

// Beast, 2026-12-22: three in four of the later hard rooms led to the next room every route runs through with no rest
// on any way, and whoever came to it hurt ended there.
describe("what must follow a counted kind", () => {
  const rules: MapRules = { ...RULES, spacing: { ...RULES.spacing, through: { 4: "fight", 8: "fight" } }, counts: { elite: { ...RULES.counts!["elite"]!, then: { kind: "rest", before: 8 } } } };
  const game = mapGame(rules);
  /** The kinds met on some way from a stop before the row, itself left out. */
  const on = (map: MapState, id: string, before: number): string[] =>
    map.stops.find((s) => s.id === id)!.to.flatMap((t) => {
      const s = map.stops.find((x) => x.id === t)!;
      return s.row >= before ? [] : [s.kind, ...on(map, t, before)];
    });

  it("stands a rest on some way on from each elite before the row, on every seed, and keeps every other promise", () => {
    for (let n = 1; n <= 200; n++) {
      const map = mapOf(game, n * 7919 + 1);
      expect(mapFaults(game, map), `seed ${n}`).toEqual([]);
      const elites = map.stops.filter((s) => s.kind === "elite");
      expect(elites.length, `seed ${n}`).toBe(3);
      for (const s of elites) expect(on(map, s.id, 8), `seed ${n} ${s.id}`).toContain("rest");
    }
  });

  it("names an elite with no rest on any way on before the row", () => {
    const map = mapOf(game, 1);
    const none = { ...map, stops: map.stops.map((s) => (s.kind === "rest" && s.row < 8 ? { ...s, kind: "fight" } : s)) };
    const elite = map.stops.find((s) => s.kind === "elite")!;
    expect(mapFaults(game, none)).toContainEqual(`${elite.id} is a elite with no rest on any way on before row 9`);
  });
});

// Beast, 2026-12-22: nine of the eleven runs that ended in one hard room had walked into it from the room before with 1 to
// 29 health, and half the maps had a stop that led to a hard room and nowhere else.
describe("a counted kind a player only comes to by choice", () => {
  const game = mapGame({ ...RULES, counts: { elite: { ...RULES.counts!["elite"]!, chosen: true } } });

  it("is never the one way on from any stop, on every seed, and keeps every other promise", () => {
    for (let n = 1; n <= 200; n++) {
      const map = mapOf(game, n * 7919 + 1);
      expect(mapFaults(game, map), `seed ${n}`).toEqual([]);
      const kindOf = new Map(map.stops.map((s) => [s.id, s.kind]));
      expect(map.stops.filter((s) => s.to.length > 0 && s.to.every((t) => kindOf.get(t) === "elite")), `seed ${n}`).toEqual([]);
      expect(map.stops.filter((s) => s.kind === "elite").length, `seed ${n}`).toBe(3);
    }
  });

  it("names a stop that leads to one and nowhere else", () => {
    const map = mapOf(game, 1);
    const elite = map.stops.find((s) => s.kind === "elite")!;
    const from = map.stops.find((s) => s.to.includes(elite.id))!;
    const alone = { ...map, stops: map.stops.map((s) => (s.id === from.id ? { ...s, to: [elite.id] } : s)) };
    expect(mapFaults(game, alone)).toContainEqual(`${from.id} leads to a elite and nowhere else`);
  });
});

// Beast, 2026-12-22: a rest belongs on the first half of its later acts' maps, and the first act's maps were to stay as they were.
describe("a count that names its acts", () => {
  const cases = [mkCase("n1"), mkCase("n2"), mkCase("n3"), mkCase("m1", { act: 2 }), mkCase("m2", { act: 2 }), mkCase("m3", { act: 2 })];
  const twoActs = (rules: MapRules): Game => {
    const g = world({ cases, acts: [mkAct({ act: 1, pool: ["n1", "n2", "n3"] }), mkAct({ act: 2, pool: ["m1", "m2", "m3"] })] });
    return { ...g, content: { ...g.content, map: rules } };
  };
  // The second act here has no elite rooms, so the elites' count names the first.
  const counts: MapRules["counts"] = { elite: { ...RULES.counts!["elite"]!, acts: [1] } };
  const plain = twoActs({ ...RULES, counts });
  const named = twoActs({ ...RULES, counts: { ...counts, rest: { ways: 2, before: { row: 4, least: 3 }, acts: [2] } } });
  const mapIn = (game: Game, act: 1 | 2, s: number): MapState => makeMap(game, { ...initialRun(game, { seed: seed(s), difficulty: "regular" }), act }, act);
  const early = (map: MapState): number => map.stops.filter((s) => s.kind === "rest" && s.row < 4).length;

  it("holds on their maps and leaves every other act's as it was", () => {
    let fewer = 0;
    for (let n = 1; n <= 200; n++) {
      const s = n * 7919 + 1;
      expect(mapIn(named, 1, s), `seed ${n}`).toEqual(mapIn(plain, 1, s));
      const second = mapIn(named, 2, s);
      expect(mapFaults(named, second), `seed ${n}`).toEqual([]);
      expect(early(second), `seed ${n}`).toBeGreaterThanOrEqual(3);
      if (early(mapIn(plain, 2, s)) < 3) fewer++;
    }
    expect(fewer).toBeGreaterThan(0);
  });
});
