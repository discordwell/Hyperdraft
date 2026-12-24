// The slope's map (content/map.ts), made on many seeds for every act: every stop is on a way to the boss, every route has a
// real choice on it, and each kind of stop stands only where a player may meet it.

import { describe, expect, it } from "vitest";
import type { GameState, MapState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP, cloneState, dealOnEntry, hubOffers, initialRun, legalActions, makeMap, mapFaults, mapView, minForks, newRun, rowOf, seed, step } from "../../../packages/core/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/seeds.ts";
import { LIMITS } from "../../../harness/targets.ts";
import { leastChoice, strandedStops, unmetRules } from "../../../packages/lint/src/map-made.ts";
import { story } from "../bible/story.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { FIGHTS, STOP } from "../content/keys.ts";
import { HARD_A_PAGE, SHOPS_A_PAGE, KINDS, MAP, UNKNOWNS_A_PAGE } from "../content/map.ts";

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
  it("with every stop on a way to the boss, a real choice on every route, and no fight beside itself or right after itself but on the few pages that three plain fights cannot fill so", () => {
    const short: string[] = [];
    for (const [at, map] of MAPS) {
      const faults = mapFaults(game, map);
      expect(faults.filter((x) => !/just fought|beside it/.test(x)), at).toEqual([]);
      expect(strandedStops(map), at).toEqual([]);
      const choice = leastChoice(map);
      expect(choice.forks, at).toBeGreaterThanOrEqual(minForks(MAP.rows));
      expect(choice.kindForks, at).toBeGreaterThanOrEqual(1);
      if (faults.length > 0) short.push(`${at}: ${faults.join("; ")}`);
    }
    expect(short.length / MAPS.length, short.slice(0, 5).join("\n")).toBeLessThan(0.08);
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

describe("a page of the map", () => {
  it("is eleven rows of two or three stops: plain fights first, rests last, then the boss alone", () => {
    for (const [at, map] of MAPS) {
      for (const s of rowOf(map, 0)) expect(s.kind, at).toBe(STOP.fight);
      expect(rowOf(map, 10).map((s) => s.kind).every((k) => k === STOP.rest), at).toBe(true);
      expect(rowOf(map, 11).map((s) => s.kind), at).toEqual([LAST_STOP]);
      for (let r = 0; r < 11; r++) expect([2, 3], `${at} row ${r + 1}`).toContain(rowOf(map, r).length);
    }
  });

  it("deals each fight as it is entered, of its act and its tier: one the road has not met while there is one, and never the one just fought", () => {
    for (const [at, made] of MAPS) {
      const run = { ...initialRun(game, { seed: seed(1), difficulty: "regular" }), act: made.act };
      const map = structuredClone(made);
      const met: Record<string, string[]> = { [STOP.fight]: [], [STOP.hard]: [] };
      const last: string[] = [];
      for (let s = map.stops[0]!; s.kind !== LAST_STOP; s = map.stops.find((x) => x.id === s.to[last.length % s.to.length])!) {
        map.taken.push(s.id);
        if (s.kind !== STOP.fight && s.kind !== STOP.hard) continue;
        const tier = s.kind === STOP.hard ? "elite" : "normal";
        const pool = FIGHTS.filter((f) => f.act === map.act && f.tier === tier).map((f) => fightId(f.key));
        const dealt = dealOnEntry(game, run, map, s)!;
        map.dealt = { ...map.dealt, [s.id]: dealt };
        expect(pool, `${at} ${s.id}`).toContain(dealt);
        expect(dealt, `${at} ${s.id}`).not.toBe(last.at(-1));
        if (pool.some((c) => !met[s.kind]!.includes(c))) expect(met[s.kind], `${at} ${s.id}`).not.toContain(dealt);
        met[s.kind]!.push(dealt);
        last.push(dealt);
      }
    }
  });

  it("keeps each kind off the rows before its own, and never meets a hard fight, a rest, the shop or a Treasure twice in a row", () => {
    const from = { [STOP.hard]: 2, [STOP.rest]: 2, [STOP.shop]: 1, [STOP.treasure]: 4, [STOP.unknown]: 1 } as Record<string, number>;
    for (const [at, map] of MAPS) {
      const byId = new Map(map.stops.map((s) => [s.id, s]));
      for (const s of map.stops) {
        expect(s.row, `${at} ${s.id} ${s.kind}`).toBeGreaterThanOrEqual(from[s.kind] ?? 0);
        if ([STOP.hard, STOP.rest, STOP.shop, STOP.treasure].includes(s.kind as never)) for (const t of s.to) expect(byId.get(t)!.kind, `${at} ${s.id}>${t}`).not.toBe(s.kind);
      }
    }
  });

  it(`holds at most ${UNKNOWNS_A_PAGE} Unknowns a page, and at least ${HARD_A_PAGE.least} hard fights, each reached by ${HARD_A_PAGE.ways} ways or more`, () => {
    for (const [at, map] of MAPS) {
      expect(map.stops.filter((s) => s.kind === STOP.unknown).length, at).toBeLessThanOrEqual(UNKNOWNS_A_PAGE);
      const hard = map.stops.filter((s) => s.kind === STOP.hard);
      expect(hard.length, at).toBeGreaterThanOrEqual(HARD_A_PAGE.least);
      const ways = routesTo(map);
      for (const s of hard) expect(ways.get(s.id), `${at} ${s.id}`).toBeGreaterThanOrEqual(HARD_A_PAGE.ways);
      // Regression (counted on the Mac, 2026-12-24): "Another way always leads past it", and on 447 of 600 maps none did.
      const kind = new Map(map.stops.map((s) => [s.id, s.kind]));
      for (const s of map.stops) if (s.to.some((t) => kind.get(t) === STOP.hard)) expect(s.to.some((t) => kind.get(t) !== STOP.hard), `${at} past the hard fight after ${s.id}`).toBe(true);
    }
    const c = census(MAPS);
    expect(c.unknownMost).toBe(UNKNOWNS_A_PAGE);
  });

  it(`holds ${SHOPS_A_PAGE.least} shop a page or more, so that no act's catch is good for nothing`, () => {
    for (const [at, map] of MAPS) expect(map.stops.filter((s) => s.kind === STOP.shop).length, at).toBeGreaterThanOrEqual(SHOPS_A_PAGE.least);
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
