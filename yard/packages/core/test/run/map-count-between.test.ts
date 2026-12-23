// A counted kind that some way on always lets off (`KindCount.between`; Last Train, 2026-12-23): from each hard fight
// there is a way round the next one, or a rest on the way to it. The generator keeps it on every seed, `mapFaults` names a
// map that does not, and a game that does not ask for it is given maps without it.

import { describe, expect, it } from "vitest";
import type { Game, MapRules, MapState, MapStop } from "../../src/index.ts";
import { LAST_STOP } from "../../src/index.ts";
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
  width: [2, 4],
  counts: { elite: { least: 3, most: 3, ways: 2, between: "rest" } },
};

function mapGame(rules: MapRules): Game {
  const g = world({ cases: [mkCase("n1"), mkCase("n2"), mkCase("n3")] });
  return { ...g, content: { ...g.content, map: rules } };
}

const mapOf = (game: Game, n: number): MapState => makeMap(game, initialRun(game, { seed: seed(n * 7919 + 1), difficulty: "regular" }));

/** The elites every way from which leads into another with no rest between, each way walked to its end. */
function held(map: Pick<MapState, "stops">): string[] {
  const on = (s: MapStop): MapStop[] => s.to.map((t) => map.stops.find((x) => x.id === t)!);
  const walks = (s: MapStop): string[][] => (s.kind === LAST_STOP ? [[]] : on(s).flatMap((x) => walks(x).map((w) => [x.kind, ...w])));
  const first = (w: readonly string[]): string | undefined => w.find((k) => k === "elite" || k === "rest");
  return map.stops.filter((s) => s.kind === "elite" && walks(s).every((w) => first(w) === "elite")).map((s) => s.id);
}

/** A map drawn by hand: each stop's kind and its ways on, row by row, the last fight after them. */
function drawn(rows: readonly (readonly (readonly [string, ...number[]])[])[]): Pick<MapState, "stops"> {
  const id = (r: number, c: number): string => `${r + 1}${"abcd"[c]}`;
  const stops = rows.flatMap((row, r) => row.map(([kind, ...to], c): MapStop => ({ id: id(r, c), row: r, col: c, kind, case: null, to: to.map((x) => id(r + 1, x)) })));
  return { stops: [...stops, { id: id(rows.length, 0), row: rows.length, col: 0, kind: LAST_STOP, case: null, to: [] }] };
}

describe("a counted kind with a way on that lets it off", () => {
  const game = mapGame(RULES);

  it("leaves no elite whose every way leads into another before a rest, on any seed, and keeps every other promise", () => {
    for (let n = 1; n <= 300; n++) {
      const map = mapOf(game, n);
      expect(mapFaults(game, map), `seed ${n}`).toEqual([]);
      expect(held(map), `seed ${n}`).toEqual([]);
      expect(map.stops.filter((s) => s.kind === "elite"), `seed ${n}`).toHaveLength(3);
    }
  });

  it("is off where the game does not ask: its maps hold such elites, and none is a fault", () => {
    const { between: _, ...open } = RULES.counts!["elite"]!;
    const plain = mapGame({ ...RULES, counts: { elite: open } });
    const maps = Array.from({ length: 300 }, (_x, n) => mapOf(plain, n + 1));
    expect(maps.filter((m) => held(m).length > 0).length).toBeGreaterThan(0);
    expect(maps.flatMap((m) => mapFaults(plain, m))).toEqual([]);
  });

  it("names the elite with no way off, and lets one off for a way round, a rest before the next, or the last fight", () => {
    const named = (map: Pick<MapState, "stops">): string[] => mapFaults(game, map).filter((f) => f.includes("every way from which"));
    const says = (id: string): string => `${id} is a elite every way from which leads into another with no rest between`;
    // One way on, and straight into the next; both ways of a fork into it; the second itself runs on to the last fight.
    expect(named(drawn([[["elite", 0]], [["fight", 0]], [["elite", 0]]]))).toEqual([says("1a")]);
    expect(named(drawn([[["elite", 0, 1]], [["fight", 0], ["fight", 0]], [["elite", 0]]]))).toEqual([says("1a")]);
    // A way round it, a rest on the way to it, and a rest past it, which is too late.
    expect(named(drawn([[["elite", 0]], [["fight", 0, 1]], [["elite", 0], ["fight", 0]]]))).toEqual([]);
    expect(named(drawn([[["elite", 0]], [["rest", 0]], [["elite", 0]]]))).toEqual([]);
    expect(named(drawn([[["elite", 0]], [["fight", 0]], [["elite", 0]], [["rest", 0]]]))).toEqual([says("1a")]);
  });
});
