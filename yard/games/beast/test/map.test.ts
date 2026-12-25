// The plan of the Site (content/map.ts `PLAN`; synthesis 12.6, story 6.1 to 7.3), each act's floor made by the core on
// many dev seeds from that act's rooms (content/fights.ts joins the three acts; A4 r1, the integrator) as
// `content.map-made` reads it at the gate: no fault of its own, every stop on a way to the last fight, a real choice on
// every route, and every kind on the maps of most runs. Then each part of the plan as the bible writes it: the spine,
// the spacing, the three Hard rooms an act, the rooms each kind deals in Act 1, the scenes by row, and the eight measured
// fights. Maps only: whole runs through the plan are the pack's and the acts' tests (pack.test.ts, act1 to act3).

import { describe, expect, it } from "vitest";
import type { ActNo, CaseDef, CaseId, Game, MapState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, dealBeside, dealOnEntry, initialRun, kindPools, makeMap, mapFaults, mapView, minForks, rowOf, seed } from "../../../packages/core/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/seeds.ts";
import { LIMITS } from "../../../harness/targets.ts";
import { leastChoice, strandedStops, unmetRules } from "../../../packages/lint/src/map-made.ts";
import { story } from "../bible/story.ts";
import { FIGHT_KEYS, FIGHT_TIERS, fightId } from "../content/keys.ts";
import type { Foe } from "../content/act1/index.ts";
import { ACT_ONE, SHUT_IN, foeId } from "../content/act1/index.ts";
import { RUTH_HELD, SHUT_IN as SHUT_IN_TWO } from "../content/act2/index.ts";
import { CASES, FLAGS, FOLLOWS, HARD, HOST, LOOSE, ONE_HAND, OWN_ROWS, PIECES, hidersOf, pieceCaseId } from "../content/fights.ts";
import { game as pack } from "../content/index.ts";
import { PLAN, SCENES } from "../content/map.ts";
import { PEOPLE_MET } from "../content/units.ts";
import { caseDataOf } from "../mechanics/cage/data.ts";

/** The pack, whose plan makes each act's floor from that act's rooms. */
const game: Game = pack;
const ACTS: readonly ActNo[] = game.content.acts.map((a) => a.act);

const SEEDS = seedsOf("dev", 300);
const mapOf = (n: number, act: ActNo): MapState => makeMap(game, { ...initialRun(game, { seed: seed(n), difficulty: "regular" }), act }, act);
/** Each act's map on each dev seed, labelled by both. */
const MAPS: readonly (readonly [string, MapState, ActNo])[] = ACTS.flatMap((a) => SEEDS.map((n) => [`${n} (act ${a})`, mapOf(n, a), a] as const));
const caseOf = (id: string): CaseDef => CASES.find((c) => c.id === id)!;

/** How many routes from the start reach each stop. */
function routesTo(map: MapState): Map<string, number> {
  const n = new Map<string, number>();
  for (const s of [...map.stops].sort((a, b) => a.row - b.row)) {
    if (s.row === 0) n.set(s.id, 1);
    for (const t of s.to) n.set(t, (n.get(t) ?? 0) + (n.get(s.id) ?? 0));
  }
  return n;
}

describe("each act's plan is made on every dev seed", () => {
  it("with no fault of its own, every stop on a way to the last fight, and a real choice on every route", () => {
    for (const [n, map] of MAPS) {
      expect(mapFaults(game, map), `seed ${n}`).toEqual([]);
      expect(strandedStops(map), `seed ${n}`).toEqual([]);
      const choice = leastChoice(map);
      expect(choice.forks, `seed ${n}`).toBeGreaterThanOrEqual(minForks(PLAN.rows));
      expect(choice.kindForks, `seed ${n}`).toBeGreaterThanOrEqual(1);
    }
  });

  // Regression (A1 r1, 2026-12-17): `content.map-made` read seeds 1 and 466 faulty, "a route meets 3 forks, fewer
  // than 4". About one try in six meets this plan, and those two seeds are met first at the core's tries 40 and 52, past
  // its old budget of 40 (core run/map.ts MAP_ATTEMPTS).
  it("with no fault on every seed the gate reads, seeds 1 and 466 among them", () => {
    const gate = Array.from({ length: LIMITS["map.seeds"].value }, (_, i) => i + 1);
    expect(gate).toEqual(expect.arrayContaining([1, 466]));
    const faulty = ACTS.flatMap((a) =>
      gate.flatMap((n) => {
        const faults = mapFaults(game, mapOf(n, a));
        return faults.length === 0 ? [] : [`act ${a} seed ${n}: ${faults[0]}`];
      }),
    );
    expect(faulty).toEqual([]);
  });

  it("asks nothing a run cannot meet: each scene on a row of the act, each follow-up after a piece some stop deals", () => {
    expect(unmetRules(game)).toEqual([]);
    expect(PLAN.follows).toBe(FOLLOWS);
  });

  it("puts every kind it names on the maps of most runs", () => {
    const line = LIMITS["map.kind-met"].value;
    for (const k of Object.keys(PLAN.kinds)) {
      const share = MAPS.filter(([, m]) => m.stops.some((s) => s.kind === k)).length / MAPS.length;
      expect(share, k).toBeGreaterThanOrEqual(line);
    }
  });
});

// Regression (a fresh player, 2026-12-22: "Not one was anything else"): the four "?" rooms he opened on the way through
// two acts were all plain fights. Dealt over 2,000 Hard runs, two in three were, and four runs in five opened two in a row.
describe("what is behind a question mark", () => {
  const rooms = ONE_HAND.flat();
  type Opened = { readonly act: ActNo; readonly row: number; readonly holds: CaseId };
  /** The question marks a run opens, dealt in order over all three acts, each act's road taken by `pick` from the ways on. */
  function opened(n: number, pick: (map: MapState, ways: readonly string[]) => string): readonly Opened[] {
    const run = initialRun(game, { seed: seed(n), difficulty: "hard" });
    return ACTS.flatMap((act) => {
      run.act = act;
      const map = (run.map = makeMap(game, run, act));
      const out: Opened[] = [];
      for (let ways: readonly string[] = map.stops.filter((s) => s.row === 0).map((s) => s.id); ways.length > 0; ) {
        dealBeside(game, run);
        const id = pick(map, ways), s = map.stops.find((x) => x.id === id)!;
        map.passed.push(...map.stops.filter((x) => x.row === s.row && x.id !== s.id).map((x) => x.id));
        map.at = s.id;
        map.taken.push(s.id);
        if (s.kind === "odd") {
          const holds = map.dealt![s.id]!;
          run.closed.push(holds);
          out.push({ act, row: s.row, holds });
        }
        ways = s.to;
      }
      return out;
    });
  }
  /** Any way on, by the seed alone; and always toward the most question marks still ahead. */
  const any = (n: number) => { let r = n; return (_: MapState, ways: readonly string[]) => ways[(r = (r * 48271) % 2147483647) % ways.length]!; };
  const most = (map: MapState, ways: readonly string[]): string => {
    const ahead = (id: string): number => { const s = map.stops.find((x) => x.id === id)!; return (s.kind === "odd" ? 1 : 0) + Math.max(0, ...s.to.map(ahead)); };
    return [...ways].sort((a, b) => ahead(b) - ahead(a))[0]!;
  };
  const ROADS = SEEDS.map((n) => opened(n, any(n))), MOST = SEEDS.map((n) => opened(n, most));

  it("is a room one hand long the first time, and after every fight while the act has one he has not met", () => {
    for (const [i, road] of [...ROADS, ...MOST].entries()) {
      const met = new Set<CaseId>();
      for (const [k, { act, row, holds }] of road.entries()) {
        const left = rooms.filter((c) => game.content.cases[c]!.act === act && !met.has(c) && (OWN_ROWS[c] ?? 0) <= row);
        if (left.length > 0 && (k === 0 || !rooms.includes(road[k - 1]!.holds))) expect(rooms, `road ${i}, question mark ${k + 1}`).toContain(holds);
        met.add(holds);
      }
    }
  });

  it("is a plain fight at most one time in three, on roads taken any way", () => {
    const all = ROADS.flat();
    expect(all.length).toBeGreaterThan(600);
    expect(all.filter((x) => !rooms.includes(x.holds)).length / all.length).toBeLessThanOrEqual(1 / 3);
  });

  it("is no room twice, and none of a kind he has met while the act has another", () => {
    for (const road of [...ROADS, ...MOST]) {
      const met: CaseId[] = [];
      for (const { act, row, holds } of road.filter((x) => rooms.includes(x.holds))) {
        expect(met).not.toContain(holds);
        const again = (c: CaseId) => ONE_HAND.some((kind) => kind.includes(c) && kind.some((x) => met.includes(x)));
        if (again(holds)) expect(rooms.filter((c) => game.content.cases[c]!.act === act && (OWN_ROWS[c] ?? 0) <= row && !again(c))).toEqual([]);
        met.push(holds);
      }
    }
  });
});

// The owner, 2026-12-24: "I think it's good to have a few foundation personnel around but I would like more of the enemies to be SCPs": three in four, act by act and
// on any one road. Regression (a player's first act on Hard, 2026-12-25): the pool had the share and his road had not. Seven of its ten fights had people in them, the same guard in four.
describe("who a road meets", () => {
  const met = (id: CaseId): readonly string[] => {
    const c = caseOf(id);
    return [...[c.enemies, ...[...c.waves, ...(c.hardWaves ?? [])].map((w) => w.enemies)].flat().map((e) => e.enemy as string), ...(caseDataOf(pack, id).calls ?? [])];
  };
  /** The fights of one road through an act on Hard, dealt as he enters them, each way on taken by the seed. */
  function road(n: number, act: ActNo): readonly CaseId[] {
    const run = { ...initialRun(game, { seed: seed(n), difficulty: "hard" }), act }, map = (run.map = makeMap(game, run, act)), out: CaseId[] = [];
    let r = n, ways: readonly string[] = map.stops.filter((s) => s.row === 0).map((s) => s.id);
    while (ways.length > 0) {
      dealBeside(game, run);
      const s = map.stops.find((x) => x.id === ways[(r = (r * 48271) % 2147483647) % ways.length])!;
      const holds = s.case ?? map.dealt?.[s.id] ?? (PLAN.kinds[s.kind]?.dealt === undefined ? null : dealOnEntry(game, run, map, s));
      if (holds !== null) { map.dealt = { ...map.dealt, [s.id]: holds }; run.closed.push(holds); out.push(holds); }
      map.passed.push(...map.stops.filter((x) => x.row === s.row && x.id !== s.id).map((x) => x.id));
      map.at = s.id;
      map.taken.push(s.id);
      ways = s.to;
    }
    return out;
  }
  const people = new Set<string>(PEOPLE_MET), scps = (all: readonly string[]): number => all.filter((e) => !people.has(e)).length / all.length;

  it.each([1, 2, 3] as const)("is an SCP three times in four in Act %i, on nearly every road by itself, and no person stands in more than two rooms of it", (act) => {
    const roads = SEEDS.slice(0, 100).map((n) => road(n, act).map(met));
    expect(scps(roads.flat(2))).toBeGreaterThanOrEqual(0.75);
    expect(roads.filter((r) => scps(r.flat()) < 0.75).length).toBeLessThanOrEqual(12);
    expect(Math.min(...roads.map((r) => scps(r.flat())))).toBeGreaterThanOrEqual(0.6);
    const often = roads.flatMap((r) => PEOPLE_MET.filter((p) => r.filter((x) => x.includes(p)).length > 2));
    expect(often.length).toBeLessThanOrEqual(2);
  });
});

describe("the plan as the bible writes it (story 6.1 to 6.3, synthesis 12.6)", () => {
  it("is eleven rows of three or four rooms, the cold open, the middle room, the last guard post and the Rest row one room each, then the boss", () => {
    for (const [n, map] of MAPS) {
      expect(rowOf(map, 0).map((s) => s.kind), `seed ${n}`).toEqual(["open"]);
      expect(rowOf(map, 5).map((s) => s.kind), `seed ${n}`).toEqual(["middle"]);
      expect(rowOf(map, 9).map((s) => s.kind), `seed ${n}`).toEqual(["post"]);
      expect(rowOf(map, 10).map((s) => s.kind), `seed ${n}`).toEqual(["rest"]);
      expect(rowOf(map, 11).map((s) => s.kind), `seed ${n}`).toEqual([LAST_STOP]);
      for (const r of [1, 2, 3, 4, 6, 7, 8]) expect(rowOf(map, r).length, `seed ${n} row ${r + 1}`).toBeGreaterThanOrEqual(3);
    }
  });

  // T5 r5 triage F5: three or four Rest rooms off the one guard post, each only the way on to the boss, were a chooser
  // with one choice; the Rest row is now where every route meets (story 6.1's table), and its choice is sleep or a page.
  it("gives the Rest row under the stair one bunk room, reached from the last guard post, leading only to the boss", () => {
    for (const [n, map] of MAPS) {
      const row = rowOf(map, 10);
      expect(rowOf(map, 9)[0]!.to, `seed ${n}`).toEqual(row.map((s) => s.id));
      expect(row[0]!.to, `seed ${n}`).toEqual(rowOf(map, 11).map((s) => s.id));
    }
  });

  it("keeps Hard, Rest, Shop and Lockers rooms off the bible's rows 2 and 3, and Unknown rooms off its row 1", () => {
    for (const [n, map] of MAPS) {
      for (const r of [1, 2]) for (const s of rowOf(map, r)) expect(["hard", "rest", "shop", "stores"], `seed ${n} ${s.id}`).not.toContain(s.kind);
      for (const s of rowOf(map, 0)) expect(s.kind, `seed ${n} ${s.id}`).not.toBe("odd");
    }
  });

  it("never puts two Hard, Rest, Shop or Lockers rooms in a row along a path", () => {
    for (const [n, map] of MAPS) {
      const byId = new Map(map.stops.map((s) => [s.id, s]));
      for (const s of map.stops) if (["hard", "rest", "shop", "stores"].includes(s.kind)) for (const t of s.to) expect(byId.get(t)!.kind, `seed ${n} ${s.id}>${t}`).not.toBe(s.kind);
    }
  });

  // 2026-12-21, beast LN729, the owner: "one elite before the midpoint choke / then 2 after"; LN730, "maybe like 1-2
  // steps before". In LN33's place (rows 7 to 9): one on the bible's row 4 or 5, two on its rows 7 to 9.
  it("marks three Hard rooms a floor, one a row or two before the middle room (LN729, LN730) and two after it, each reached by more than one way (LN39)", () => {
    for (const [n, map, act] of MAPS) {
      const hard = map.stops.filter((s) => s.kind === "hard");
      expect(hard.length, `seed ${n}`).toBe(3);
      const rows = hard.map((s) => s.row).sort((a, b) => a - b);
      expect([3, 4], `seed ${n} (act ${act}) ${rows.join(" ")}`).toContain(rows[0]);
      for (const r of rows.slice(1)) expect([6, 7, 8], `seed ${n} (act ${act}) ${rows.join(" ")}`).toContain(r);
      const ways = routesTo(map);
      for (const s of hard) expect(ways.get(s.id), `seed ${n} ${s.id}`).toBeGreaterThanOrEqual(2);
      // The act's three Hard rooms, each once: which to leave for the gate is a choice between them.
      expect(hard.map((s) => s.case).sort(), `seed ${n}`).toEqual(HARD.filter((c) => caseOf(c).act === act).sort());
    }
  });

  // 2026-12-22: runs that ended at the last guard post (row 9) came to it at half health, and three in four of the later
  // Hard rooms had led there with no Rest on any way between.
  it("leaves a Rest on some way from each Hard room to the last guard post", () => {
    for (const [n, map] of MAPS) {
      const byId = new Map(map.stops.map((s) => [s.id, s]));
      const rests = (id: string): boolean => {
        const s = byId.get(id)!;
        return s.row < 9 && (s.kind === "rest" || s.to.some(rests));
      };
      for (const s of map.stops) if (s.kind === "hard") expect(s.to.some(rests), `seed ${n} ${s.id}`).toBe(true);
    }
  });

  // 2026-12-22: two maps in five had none, and test runs came to Act 3's first room with 66 health and to its fifth with 19.
  it("stands a Rest before the middle room in Acts 2 and 3, reached by more than one way", () => {
    for (const [n, map, act] of MAPS) {
      if (act === 1) continue;
      const routes = routesTo(map);
      const rests = map.stops.filter((s) => s.kind === "rest" && s.row < 5);
      expect(rests.length, `seed ${n}`).toBeGreaterThanOrEqual(1);
      for (const s of rests) expect(routes.get(s.id), `seed ${n} ${s.id}`).toBeGreaterThanOrEqual(2);
    }
  });

  // 2026-12-22: nine of the eleven runs One to One ended had walked into it from The White Room with 1 to 29 health.
  it("never has a Hard room as the one way on", () => {
    for (const [n, map] of MAPS) {
      const kindOf = new Map(map.stops.map((s) => [s.id, s.kind]));
      for (const s of map.stops) if (s.to.length > 0) expect(s.to.some((t) => kindOf.get(t) !== "hard"), `seed ${n} ${s.id}`).toBe(true);
    }
  });

  it("names each kind in the key's plain words, and hides only the Unknown room", () => {
    const words = Object.fromEntries(Object.entries(PLAN.kinds).map(([k, d]) => [k, d.word]));
    // The last guard post is worded Fight, as the cold open and the middle room are; its room is named on the plan (ask
    // T7-post-word: "Guard post" is the trade's talk, on the voice page's list, and a word the key does not have).
    expect(words).toEqual({ fight: "Fight", hard: "Hard fight", odd: "Unknown", stores: "Lockers", rest: "Rest", shop: "Shop", open: "Fight", middle: "Fight", post: "Fight" });
    expect([PLAN.last.word, PLAN.unknown]).toEqual(["Boss", "Unknown"]);
    expect(Object.entries(PLAN.kinds).filter(([, d]) => d.hidden === true).map(([k]) => k)).toEqual(["odd"]);
    // T5 r8, looker-first-timer F6: a choice of two (LN319).
    expect(PLAN.kinds["stores"]!.does).toEqual({ does: "prize", relics: 2 });
    expect(Object.entries(PLAN.kinds).filter(([, d]) => d.named === true).map(([k]) => k)).toEqual(["middle", "post"]);
  });

  // 2026-12-12, beast LN125: the bunk room is one kind, sleep or a page, one or the other (story 6.4).
  it("offers sleep or a page at a Rest room, one or the other, as one kind (LN125)", () => {
    expect(PLAN.kinds["rest"]!.does).toEqual({ does: "either", of: ["rest", "study"] });
    const bunks = Object.entries(PLAN.kinds).filter(([, d]) => ["rest", "study", "either"].includes(d.does.does)).map(([k]) => k);
    expect(bunks).toEqual(["rest"]);
  });

  it("says ahead what each Rest room offers, both ways, from the act's start (LN22)", () => {
    for (const [n, map, act] of MAPS.filter((_, i) => i % SEEDS.length < 7)) {
      const run = { ...initialRun(game, { seed: seed(0), difficulty: "regular" }), act, map };
      const rests = mapView(game, run)!.stops.filter((s) => s.kind === "rest");
      expect(rests.length, `seed ${n}`).toBeGreaterThan(0);
      for (const s of rests) expect(s.says, `seed ${n} ${s.id}`).toMatch(/^heal \d+ at most, or make \d+ cards? better$/);
    }
  });
});

describe("the rooms each kind deals in Act 1 (story 7.1)", () => {
  const pools = kindPools(game, 1, PLAN);

  it("deals the cold opens from four, and the middle room, the guard post and the Hard rooms from three each", () => {
    expect(pools.get("open")).toHaveLength(4);
    expect(ACT_ONE.act.coldOpens).toEqual(pools.get("open"));
    expect(pools.get("middle")!.map((c) => caseOf(c).name)).toEqual(["The Night Shift's Lockers", "The Barricade", "A Thousand Crates"]);
    expect(pools.get("post")!.map((c) => caseOf(c).name)).toEqual(["Cell Nine", "Knock, Knock", "Click, Click"]);
    // A4 r3 (LN703, LN729): the three famous SCPs, SCP-173 before the middle room; the Grey Man is the boss (LN701).
    expect(pools.get("hard")!.map((c) => caseOf(c).name)).toEqual(["Keep Looking", "Don't Look", "Bear Hugs"]);
    expect(caseOf(ACT_ONE.act.boss.fallback).name).toBe("The Grey Man");
  });

  // A4 r3: Side by Side is a plain fight (the Hard rooms are famous SCPs, LN703), and a room kept out of the runs is in no pool.
  it("deals every Fight and Unknown piece of the act as he enters, each no lower than the bible's row for it", () => {
    for (const kind of ["fight", "odd"] as const) expect([...pools.get(kind)!].sort()).toEqual(PIECES.filter((p) => p.kind === kind && caseOf(pieceCaseId(p)).act === 1).map(pieceCaseId).sort());
    expect([PLAN.kinds["fight"]!.dealt, PLAN.kinds["odd"]!.dealt, PLAN.kinds["hard"]!.dealt]).toEqual(["entered", "beside", undefined]);
    // Every pool piece of the bible stands from its own row (the bible's row less one), and no other piece has one.
    const probes = new Set(PIECES.filter((p) => p.kind === "probe").map((p) => p.scene));
    const pool = story.scenes.filter((s) => s.act === 1 && !probes.has(s.key) && (s.slot === "pool" || s.slot === "elite" || s.slot === "follow-up"));
    const byScene = new Map(PIECES.map((p) => [p.scene, pieceCaseId(p)]));
    expect(Object.fromEntries(pool.map((s) => [byScene.get(s.key)!, s.day - 1]))).toEqual(ACT_ONE.caseRows);
    expect(PLAN.caseRows).toBe(OWN_ROWS);
    // Every act's rooms stand no lower than their own rows.
    for (const [n, map] of MAPS) for (const s of map.stops) if (s.case !== null) expect(OWN_ROWS[s.case] ?? 0, `seed ${n} ${s.id}`).toBeLessThanOrEqual(s.row);
  });

  // 2026-12-23: every way runs through these two rows, and each was one fight in every run.
  // 2026-12-24: Heart to Heart is a fourth last guard post of Act 2, where it had followed Lab Four.
  it.each([1, 2, 3] as const)("stands one of three rooms on the middle row and one of three or four on the last guard post's of Act %i, each met by its share of the runs, and none of them anywhere else", (at) => {
    const maps = MAPS.filter(([, , act]) => act === at).map(([, m]) => m);
    const pools = kindPools(game, at, PLAN);
    for (const [row, kind] of [[5, "middle"], [9, "post"]] as const) {
      const rooms = pools.get(kind)!;
      expect(rooms).toHaveLength(at === 2 && kind === "post" ? 4 : 3);
      const met = maps.map((m) => rowOf(m, row)[0]!.case!);
      for (const c of rooms) expect(met.filter((x) => x === c).length / maps.length, c).toBeGreaterThan(0.6 / rooms.length);
      const elsewhere = new Set(maps.flatMap((m) => m.stops.filter((s) => s.row !== row).map((s) => s.case)));
      for (const c of rooms) expect(elsewhere.has(c), c).toBe(false);
    }
  });

  it("sets a flag only for a Hard room walked past", () => {
    expect(PLAN.passed).toBe(LOOSE);
    expect(Object.keys(LOOSE).sort()).toEqual([...HARD].sort());
    // Every act's Hard rooms' flags, and Ruth held (Act 2's middle room, set as it closes). A4 r3: and the two SCP-3125's
    // second fight sets, read by the ending (LN697, LN715: the script won, a limb of it in a cell).
    const gate = Object.values(pack.content.cases).flatMap((c) => {
      const g = caseDataOf(pack, c.id).gate;
      return g?.fight === "whole" ? [g.won, g.kept] : g?.fight === "doorman" && g.out !== undefined ? [g.out] : [];
    });
    expect(new Set(gate).size).toBe(3);
    expect(FLAGS.map((f) => f.id).sort()).toEqual([...Object.values(LOOSE), RUTH_HELD, ...[...Object.values(SHUT_IN), ...Object.values(SHUT_IN_TWO)].map((x) => x!.flag), ...new Set(gate)].sort());
  });
});

describe("the acts' cases", () => {
  // The acts' own kinds and waves are each act's test's (act1 to act3); every case deals only things of the pack.
  it("are each won by clearing the room, with no step, and deal only things the pack has", () => {
    for (const c of CASES) {
      expect(c.beats, c.id).toEqual([]);
      expect(c.enemies.length, c.id).toBeGreaterThan(0);
      for (const e of [...c.enemies, ...c.waves.flatMap((w) => w.enemies)]) expect(game.content.enemies[e.enemy], `${c.id} ${e.enemy}`).toBeDefined();
    }
    expect(new Set(CASES.map((c) => c.id)).size).toBe(CASES.length);
  });

  it("hold the eight measured fights under keys.ts' ids, with the things and tiers keys.ts writes for them", () => {
    // Four of them hold numbers of the wiki in the place of people since 2026-12-24 (content/act1).
    const want: Readonly<Record<string, readonly Foe[]>> = {
      moths: ["shoes", "moth", "shoes"], guards: ["hut", "guard"], drain: ["hands", "hands", "moth"], chairs: ["bear", "guard", "bear"],
      drains: ["lizard", "guard"], eyes: ["eyes", "moth"], monitor: ["monitor", "guard"], boss: ["grey"],
    };
    for (const k of FIGHT_KEYS) {
      const c = caseOf(fightId(k));
      expect(c, k).toBeDefined();
      expect([...c.enemies, ...c.waves.flatMap((w) => w.enemies)].map((e) => e.enemy), k).toEqual(want[k]!.map(foeId));
      expect(c.tier, k).toBe(FIGHT_TIERS[k]);
    }
  });

  // 2026-12-23, the coordinator, on the owner's "There are a lot of words and they just mean nothing": "NO LINE BEFORE OR
  // AFTER A FIGHT." A boss says his one line as he comes in (Act 1's others say none). A room one hand long says its rule on
  // its button and nowhere else (as asked, 2026-12-24). The Doorman says his as he lets himself out and nothing before it (2026-12-23, as asked).
  it("take each name from the bible, and say nothing but a boss's one line", () => {
    const said: string[] = [];
    for (const p of PIECES) {
      const c = caseOf(pieceCaseId(p));
      const { title } = story.scenes.find((x) => x.key === p.scene)!;
      // The front gate is three cases, one for each way the Doorman fights there: the later two add theirs to the name.
      const g = caseDataOf(pack, c.id).gate, comes = g?.fight === "doorman" ? g.comes : undefined;
      expect(comes === undefined || comes === "queue" ? c.name : c.name.split(":")[0], p.key).toBe(title);
      expect(c.told, p.key).toBeUndefined();
      if (p.kind === "boss" && comes === undefined && SHUT_IN[p.key] === undefined && SHUT_IN_TWO[p.key] === undefined) {
        expect(c.opening?.who, p.key).toEqual({ by: "enemy", enemy: c.enemies[0]!.enemy });
        said.push(c.opening!.says);
      } else expect(c.opening, p.key).toBeNull();
    }
    expect(said).toHaveLength(2);
  });

  it("say which of their things hide where the bible hides one: two among a thousand crates", () => {
    const hiding = CASES.filter((c) => c.act === 1 && hidersOf(c).length > 0);
    expect(hiding.map((c) => c.name)).toEqual(["A Thousand Crates"]);
    for (const c of hiding) for (const e of hidersOf(c)) expect(c.enemies.map((x) => x.enemy), c.id).toContain(e);
    expect(hidersOf(caseOf(fightId("moths")))).toEqual([]);
  });
});

describe("the scenes by row", () => {
  it("say the bible's lines in order, two to a picture, each by its speaker", () => {
    for (const s of SCENES) {
      const said = s.panels.flatMap((slot) => {
        const says = slot[0].says;
        return says === null ? [] : "who" in says ? [says] : [...says];
      });
      const bible = story.scenes.find((x) => x.key === s.id)!.lines!;
      expect(said.map((l) => l.says)).toEqual(bible.map((l) => l.text));
      expect(said.map((l) => l.who === HOST)).toEqual(bible.map((l) => l.by === "player"));
      for (const slot of s.panels) expect(slot[0].panel).toBe(`scene/${s.id}`);
    }
  });
});
