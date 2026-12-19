// The slope's map (content/map.ts `MAP`; draft-2 11.1 as synthesis 12 keeps it), made by core on many dev seeds for
// every act of the pack (T4 unit pack, round 1, 2026-12-19): no fault of its own, every stop on a way to the boss, a real
// choice on every route, and every kind on the maps of most runs, as `content.map-made` reads it at the gate. Then each
// part of 11.1 as written: the first row the act's plain fights, the last its rests, the spacing, at most two Unknowns a
// page (LN2043), two hard fights a page or more each reached by two ways, the key's words, and an Unknown's ways on the
// board through the engine.

import { describe, expect, it } from "vitest";
import type { GameState, MapState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP, cloneState, hubOffers, initialRun, legalActions, makeMap, mapFaults, mapView, minForks, newRun, rowOf, seed, step } from "../../../packages/core/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/seeds.ts";
import { LIMITS } from "../../../harness/targets.ts";
import { leastChoice, strandedStops, unmetRules } from "../../../harness/checks/content/map-made.check.ts";
import { story } from "../bible/story.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { FIGHTS, STOP } from "../content/keys.ts";
import { HARD_A_PAGE, KINDS, MAP, UNKNOWNS_A_PAGE } from "../content/map.ts";

const SEEDS = seedsOf("dev", 200);
const ACTS = [1, 2, 3] as const;
const mapOf = (n: number, act: 1 | 2 | 3): MapState => makeMap(game, initialRun(game, { seed: seed(n), difficulty: "regular" }), act);
const MAPS: readonly (readonly [string, MapState])[] = SEEDS.flatMap((n) => ACTS.map((a) => [`seed ${n} act ${a}`, mapOf(n, a)] as const));

/** How many routes from the start reach each stop. */
function routesTo(map: MapState): Map<string, number> {
  const n = new Map<string, number>();
  for (const s of [...map.stops].sort((a, b) => a.row - b.row)) {
    if (s.row === 0) n.set(s.id, 1);
    for (const t of s.to) n.set(t, (n.get(t) ?? 0) + (n.get(s.id) ?? 0));
  }
  return n;
}

/** The fewest Unknowns, the most, and the fewest hard fights any page holds. */
function census(maps: readonly (readonly [string, MapState])[]): { readonly unknownMost: number; readonly hardLeast: number } {
  const unknowns = maps.map(([, m]) => m.stops.filter((s) => s.kind === STOP.unknown).length);
  const hard = maps.map(([, m]) => m.stops.filter((s) => s.kind === STOP.hard).length);
  return { unknownMost: Math.max(...unknowns), hardLeast: Math.min(...hard) };
}

describe("the slope's map is made on every dev seed, every act", () => {
  it("with no fault of its own, every stop on a way to the boss, and a real choice on every route", () => {
    for (const [at, map] of MAPS) {
      expect(mapFaults(game, map), at).toEqual([]);
      expect(strandedStops(map), at).toEqual([]);
      const choice = leastChoice(map);
      expect(choice.forks, at).toBeGreaterThanOrEqual(minForks(MAP.rows));
      expect(choice.kindForks, at).toBeGreaterThanOrEqual(1);
    }
  });

  it("asks nothing a run cannot meet", () => {
    expect(unmetRules(game)).toEqual([]);
  });

  it("puts every kind it names on the maps of most runs", () => {
    const line = LIMITS["map.kind-met"].value;
    for (const k of Object.keys(MAP.kinds)) {
      const share = SEEDS.filter((n) => ACTS.some((a) => MAPS.find(([at]) => at === `seed ${n} act ${a}`)![1].stops.some((s) => s.kind === k))).length / SEEDS.length;
      expect(share, k).toBeGreaterThanOrEqual(line);
    }
  });
});

describe("the map as draft-2 11.1 writes it", () => {
  it("is eleven rows of two or three stops: the act's three plain fights first, rests last, then the boss alone", () => {
    for (const [at, map] of MAPS) {
      const act = map.act;
      const plain = FIGHTS.filter((f) => f.act === act && f.tier === "normal").map((f) => fightId(f.key));
      for (const s of rowOf(map, 0)) {
        expect(s.kind, at).toBe(STOP.fight);
        expect(plain, at).toContain(s.case);
      }
      expect(rowOf(map, 10).map((s) => s.kind).every((k) => k === STOP.rest), at).toBe(true);
      expect(rowOf(map, 11).map((s) => s.kind), at).toEqual([LAST_STOP]);
      for (let r = 0; r < 11; r++) expect([2, 3], `${at} row ${r + 1}`).toContain(rowOf(map, r).length);
    }
  });

  it("deals each fight stop a case of its act and its tier", () => {
    for (const [at, map] of MAPS)
      for (const s of map.stops.filter((x) => x.kind === STOP.fight || x.kind === STOP.hard)) {
        const kase = game.content.cases[s.case!]!;
        expect([kase.act, kase.tier], `${at} ${s.id}`).toEqual([map.act, s.kind === STOP.hard ? "elite" : "normal"]);
      }
  });

  it("keeps each kind off the rows before its own, and never meets a hard fight, a rest, the cleaners or a Treasure twice in a row", () => {
    const from = { [STOP.hard]: 2, [STOP.rest]: 2, [STOP.shop]: 1, [STOP.treasure]: 4, [STOP.unknown]: 1 } as Record<string, number>;
    for (const [at, map] of MAPS) {
      const byId = new Map(map.stops.map((s) => [s.id, s]));
      for (const s of map.stops) {
        expect(s.row, `${at} ${s.id} ${s.kind}`).toBeGreaterThanOrEqual(from[s.kind] ?? 0);
        if ([STOP.hard, STOP.rest, STOP.shop, STOP.treasure].includes(s.kind as never)) for (const t of s.to) expect(byId.get(t)!.kind, `${at} ${s.id}>${t}`).not.toBe(s.kind);
      }
    }
  });

  it(`holds at most ${UNKNOWNS_A_PAGE} Unknowns a page (LN2043), and at least ${HARD_A_PAGE.least} hard fights, each reached by ${HARD_A_PAGE.ways} ways or more`, () => {
    for (const [at, map] of MAPS) {
      expect(map.stops.filter((s) => s.kind === STOP.unknown).length, at).toBeLessThanOrEqual(UNKNOWNS_A_PAGE);
      const hard = map.stops.filter((s) => s.kind === STOP.hard);
      expect(hard.length, at).toBeGreaterThanOrEqual(HARD_A_PAGE.least);
      const ways = routesTo(map);
      for (const s of hard) expect(ways.get(s.id), `${at} ${s.id}`).toBeGreaterThanOrEqual(HARD_A_PAGE.ways);
    }
    const c = census(MAPS);
    expect(c.unknownMost).toBe(UNKNOWNS_A_PAGE);
  });

  it("break: the Unknowns' count taken off, caught by the census above: a page holds three", () => {
    const loose = { ...game, content: { ...game.content, map: { ...MAP, counts: { [STOP.hard]: HARD_A_PAGE } } } };
    const maps = SEEDS.flatMap((n) => ACTS.map((a) => [`seed ${n} act ${a}`, makeMap(loose, initialRun(loose, { seed: seed(n), difficulty: "regular" }), a)] as const));
    expect(census(maps).unknownMost).toBeGreaterThan(UNKNOWNS_A_PAGE);
  });

  it("names each kind in the page key's words, and hides only the Unknown", () => {
    const key = (path: string): string | undefined => story.strings?.find((s) => s.path === path)?.text;
    const pathOf: Record<string, string> = { [STOP.fight]: "fight", [STOP.hard]: "hard-fight", [STOP.unknown]: "unknown", [STOP.treasure]: "treasure", [STOP.shop]: "shop", [STOP.rest]: "rest" };
    for (const [k, d] of Object.entries(KINDS)) expect(d.word, k).toBe(key(`page/key/${pathOf[k]}`));
    expect(MAP.last.word).toBe(key("page/key/boss"));
    expect(MAP.unknown).toBe(key("page/key/unknown"));
    expect(Object.entries(KINDS).filter(([, d]) => d.hidden === true).map(([k]) => k)).toEqual([STOP.unknown]);
    for (const [at, map] of MAPS.slice(0, 20)) {
      const view = mapView(game, { ...initialRun(game, { seed: seed(1), difficulty: "regular" }), map });
      // The pack's Unknown is core's own kind id, so the page shows it as itself and says nothing of what it holds.
      const hidden = view!.stops.filter((s) => s.kind === UNKNOWN_STOP);
      expect(hidden.length, at).toBe(map.stops.filter((s) => s.kind === STOP.unknown).length);
      for (const s of hidden) expect(s.says, at).toBe("");
      expect(view!.kinds[UNKNOWN_STOP], at).toBe(MAP.unknown);
    }
  });
});

describe("an Unknown on the run's own board", () => {
  /** A run of the seed standing on the board before the first Unknown of Act 1's map, the stops before it walked. */
  function beforeAnUnknown(n: number): { readonly state: GameState; readonly stop: string } | null {
    const s = cloneState(newRun(game, { seed: seed(n), difficulty: "regular" }));
    const map = s.run.map!;
    const unknown = map.stops.filter((x) => x.kind === STOP.unknown).sort((a, b) => a.row - b.row)[0];
    if (unknown === undefined) return null;
    const parent = map.stops.find((x) => x.to.includes(unknown.id));
    if (parent === undefined) return null;
    map.at = parent.id;
    map.taken = [parent.id];
    s.screen = { screen: "board" };
    s.run.day = parent.row + 2;
    return { state: s, stop: unknown.id };
  }

  it("waits on the act's Unknown's ways, two or three, each forced, and goes on once one is taken", () => {
    let met = 0;
    for (const n of SEEDS.slice(0, 20)) {
      const at = beforeAnUnknown(n);
      if (at === null) continue;
      const go = legalActions(game, at.state).find((l) => l.action.t === "travel" && l.action.stop === at.stop);
      expect(go, `seed ${n}`).toBeDefined();
      const r = step(game, at.state, go!.action);
      if (!r.ok) throw new Error(r.rejected.reason);
      const ways = hubOffers(game, r.state.run).filter((h) => h.offer.forced === true);
      expect([2, 3], `seed ${n}`).toContain(ways.length);
      // No way on but the ways while they are listed.
      expect(legalActions(game, r.state).filter((l) => l.action.t === "travel"), `seed ${n}`).toEqual([]);
      met++;
    }
    expect(met).toBeGreaterThan(10);
  });
});
