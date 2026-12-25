// The plan of the Site and whom a road through it meets (KEPT.md: bugs 10 to 13, rulings 3, 4, 13 to 15, 26, 27 and 61).

import { describe, expect, it } from "vitest";
import type { ActNo, CaseId, Difficulty, MapState, RunState } from "../../../packages/core/src/index.ts";
import { caseSlots, dealBeside, dealOnEntry, initialRun, kindPools, makeMap, mapFaults, mapView, rowOf, seed } from "../../../packages/core/src/index.ts";
import { onlyOne } from "../content/canon.ts";
import { HARD, KINDS, ONE_HAND, ONLY_ONES, OWN_ROWS } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { PLAN } from "../content/map.ts";
import { PEOPLE_MET } from "../content/units.ts";
import { caseDataOf, roomOf } from "../mechanics/cage/data.ts";
import { wholeRun } from "./helpers/whole-run.ts";

const ACTS: readonly ActNo[] = [1, 2, 3];
/** Seeds 1 and 466 were read faulty once (2026-12-17): the plan is met late there. */
const SEEDS = [466, ...Array.from({ length: 80 }, (_, i) => i + 1)];
const kase = (id: CaseId) => game.content.cases[id]!;
const nameOf = (id: string): string => game.content.enemies[id as keyof typeof game.content.enemies]!.name;
const MAPS = ACTS.flatMap((act) => SEEDS.map((n) => ({ act, at: `act ${act}, seed ${n}`, map: makeMap(game, { ...initialRun(game, { seed: seed(n), difficulty: "regular" }), act }, act) })));
const stopOf = (map: MapState, id: string) => map.stops.find((s) => s.id === id)!;
const twice = <T,>(xs: readonly T[]): readonly T[] => xs.filter((x, i) => xs.indexOf(x) !== i);

describe("each act's plan", () => {
  it("is made with no fault, on every seed", () => {
    expect(MAPS.flatMap(({ at, map }) => mapFaults(game, map).map((f) => `${at}: ${f}`))).toEqual([]);
  });

  it("has every kind of stop it names on the maps of most runs", () => {
    for (const k of Object.keys(PLAN.kinds)) expect(MAPS.filter(({ map }) => map.stops.some((s) => s.kind === k)).length / MAPS.length, k).toBeGreaterThan(0.5);
  });

  it("stands one Hard room a row or two before the middle room and two after it, each another, and more than one way leads to each", () => {
    for (const { act, at, map } of MAPS) {
      const ways = new Map<string, number>(), hard = map.stops.filter((s) => s.kind === "hard"), middle = map.stops.find((s) => s.kind === "middle")!.row;
      for (const s of [...map.stops].sort((a, b) => a.row - b.row)) for (const t of s.to) ways.set(t, (ways.get(t) ?? 0) + (s.row === 0 ? 1 : ways.get(s.id)!));
      const rows = hard.map((s) => s.row - middle).sort((a, b) => a - b);
      expect([rows.length, rows[0]! === -1 || rows[0]! === -2, rows[1]! > 0], at).toEqual([3, true, true]);
      expect(hard.filter((s) => ways.get(s.id)! < 2), at).toEqual([]);
      expect(hard.map((s) => s.case).sort(), at).toEqual(HARD.filter((c) => kase(c).act === act).sort());
    }
  });

  it("keeps a Rest on some way from each Hard room to the last guard post, one before the middle room in Acts 2 and 3, and one below the boss that every way runs through", () => {
    for (const { act, at, map } of MAPS) {
      const [middle, post] = ["middle", "post"].map((k) => map.stops.find((s) => s.kind === k)!);
      const rests = (id: string): boolean => ((s) => s.row < post!.row && (s.kind === "rest" || s.to.some(rests)))(stopOf(map, id));
      expect(map.stops.filter((s) => s.kind === "hard" && !s.to.some(rests)), at).toEqual([]);
      if (act > 1) expect(map.stops.filter((s) => s.kind === "rest" && s.row < middle!.row).length, at).toBeGreaterThan(0);
      const last = rowOf(map, post!.row + 1);
      expect([post!.to, last.map((s) => s.kind), last[0]!.to], at).toEqual([[last[0]!.id], ["rest"], rowOf(map, post!.row + 2).map((s) => s.id)]);
    }
  });

  it("never has a Hard room as the one way on", () => {
    for (const { at, map } of MAPS) expect(map.stops.filter((s) => s.to.length > 0 && s.to.every((t) => stopOf(map, t).kind === "hard")), at).toEqual([]);
  });

  it.each(ACTS)("deals the middle room and the last guard post of Act %i out of three or more, each met by its share of the runs and none of them anywhere else", (act) => {
    const maps = MAPS.filter((m) => m.act === act).map((m) => m.map), pools = kindPools(game, act, PLAN);
    for (const kind of ["middle", "post"]) {
      const rooms = pools.get(kind)!, met = maps.flatMap((m) => m.stops.filter((s) => s.kind === kind).map((s) => s.case!));
      expect(rooms.length).toBeGreaterThan(2);
      for (const c of rooms) expect(met.filter((x) => x === c).length / met.length, c).toBeGreaterThan(0.5 / rooms.length);
      expect(maps.flatMap((m) => m.stops.filter((s) => s.kind !== kind && rooms.includes(s.case!)))).toEqual([]);
    }
  });

  it("has an SCP lead each Hard room, SCP-173 before Act 1's middle room and SCP-682 last", () => {
    expect(HARD.map((c) => nameOf(kase(c).enemies[0]!.enemy)).filter((n) => !/^SCP-\d+$/.test(n))).toEqual([]);
    const rowsOf = (name: string): number[] => MAPS.flatMap(({ map }) => ((middle) => map.stops.filter((s) => s.kind === "hard" && nameOf(kase(s.case!).enemies[0]!.enemy) === name).map((s) => s.row - middle))(map.stops.find((s) => s.kind === "middle")!.row));
    expect(Math.max(...rowsOf("SCP-173"))).toBeLessThan(0);
    expect([Math.min(...rowsOf("SCP-682")) > 0, HARD.findIndex((c) => nameOf(kase(c).enemies[0]!.enemy) === "SCP-682") >= 6]).toEqual([true, true]);
  });

  it("says ahead what a Rest offers, both ways, and hides the Unknown rooms alone; the Lockers lay out two trophies", () => {
    for (const { at, act, map } of MAPS.filter((_, i) => i % 40 === 0)) {
      const rests = mapView(game, { ...initialRun(game, { seed: seed(1), difficulty: "regular" }), act, map })!.stops.filter((s) => s.kind === "rest");
      expect(rests.length, at).toBeGreaterThan(0);
      for (const s of rests) expect(s.says, at).toMatch(/^heal \d+ .*or make \d+ cards? better$/);
    }
    expect(Object.entries(PLAN.kinds).filter(([, d]) => d.hidden === true).map(([k]) => k)).toEqual(["odd"]);
    expect(PLAN.kinds["stores"]!.does).toEqual({ does: "prize", relics: 2 });
  });
});

type Way = (map: MapState, on: readonly string[]) => string;
/** Any way on, by the seed alone; and always toward the most question marks still ahead. */
const any = (n: number): Way => ((r) => (_, on) => on[(r = (r * 48271) % 2147483647) % on.length]!)(n);
const toUnknown: Way = (map, on) => {
  const ahead = (id: string): number => ((s) => (s.kind === "odd" ? 1 : 0) + Math.max(0, ...s.to.map(ahead)))(stopOf(map, id));
  return [...on].sort((a, b) => ahead(b) - ahead(a))[0]!;
};
type Fight = { readonly act: ActNo; readonly row: number; readonly kind: string; readonly holds: CaseId };
/** The fights of a run through all three acts, dealt as he comes to them. */
function road(n: number, difficulty: Difficulty, pick: Way): readonly Fight[] {
  const run: RunState = initialRun(game, { seed: seed(n), difficulty });
  return ACTS.flatMap((act) => {
    run.act = act;
    const map = (run.map = makeMap(game, run, act)), out: Fight[] = [];
    for (let on: readonly string[] = rowOf(map, 0).map((s) => s.id); on.length > 0; ) {
      dealBeside(game, run);
      const s = stopOf(map, pick(map, on)), holds = s.case ?? map.dealt?.[s.id] ?? (PLAN.kinds[s.kind]?.dealt === undefined ? null : dealOnEntry(game, run, map, s));
      if (holds !== null) {
        map.dealt = { ...map.dealt, [s.id]: holds };
        run.closed.push(holds);
        out.push({ act, row: s.row, kind: s.kind, holds });
      }
      map.passed.push(...rowOf(map, s.row).filter((x) => x !== s).map((x) => x.id));
      map.at = s.id;
      map.taken.push(s.id);
      on = s.to;
    }
    return out;
  });
}
const ROADS = SEEDS.map((n) => road(n, "hard", any(n)));

describe("what is behind a question mark", () => {
  const rooms = ONE_HAND.flat(), odd = (r: readonly Fight[]) => r.filter((x) => x.kind === "odd");
  const all = [...ROADS, ...SEEDS.slice(0, 40).map((n) => road(n, "hard", toUnknown))].map(odd);

  it("is a plain fight at most one time in three", () => {
    const met = ROADS.flatMap(odd);
    expect(met.length).toBeGreaterThan(160);
    expect(met.filter((x) => !rooms.includes(x.holds)).length / met.length).toBeLessThanOrEqual(1 / 3);
  });

  it("is a room one hand long the first time and after every fight, no room twice, and none of a kind he has met while the act has another", () => {
    for (const road of all) {
      const met: CaseId[] = [];
      for (const [k, { act, row, holds }] of road.entries()) {
        // One with somebody in it whom he has met behind another question mark is no room for him any more.
        const known = met.flatMap((c) => ONLY_ONES[c] ?? []), mine = rooms.filter((c) => kase(c).act === act && (OWN_ROWS[c] ?? 0) <= row);
        const left = mine.filter((c) => !met.includes(c) && !(ONLY_ONES[c] ?? []).some((x) => known.includes(x)));
        // Where an act had no Unknown room left that he could still meet, a Fight stood there, and the next act does not know it.
        const last = road[k - 1], lent = last !== undefined && last.act !== act && !KINDS.odd.includes(last.holds);
        if (left.length > 0 && !lent && (last === undefined || !rooms.includes(last.holds))) expect(rooms).toContain(holds);
        const again = (c: CaseId): boolean => ONE_HAND.some((kind) => kind.includes(c) && kind.some((x) => met.includes(x)));
        if (rooms.includes(holds)) expect([met.includes(holds), again(holds) ? mine.filter((c) => !again(c)) : []]).toEqual([false, []]);
        met.push(holds);
      }
    }
  });
});

describe("who a road meets", () => {
  // 2026-12-25: the pool had the share and his road had not. Seven of its ten fights had people in them, the same guard in four.
  it.each(ACTS)("is an SCP three times in four in Act %i, on nearly every road by itself, and hardly ever a person stands in more than two rooms of it", (act) => {
    const met = (id: CaseId): readonly string[] => [...[kase(id), ...kase(id).waves, ...(kase(id).hardWaves ?? [])].flatMap((x) => x.enemies.map((e) => e.enemy as string)), ...(caseDataOf(game, id).calls ?? [])];
    const people = new Set<string>(PEOPLE_MET), scps = (xs: readonly string[]): number => xs.filter((e) => !people.has(e)).length / xs.length;
    const roads = ROADS.map((r) => r.filter((x) => x.act === act).map((x) => met(x.holds)));
    expect(scps(roads.flat(2))).toBeGreaterThanOrEqual(0.75);
    expect(roads.filter((r) => scps(r.flat()) < 0.75).length).toBeLessThanOrEqual(roads.length / 8);
    expect(Math.min(...roads.map((r) => scps(r.flat())))).toBeGreaterThanOrEqual(0.6);
    expect(roads.flatMap((r) => PEOPLE_MET.filter((p) => r.filter((x) => x.includes(p)).length > 2)).length).toBeLessThan(roads.length / 12);
  });
});

// BRIEF 5.161 and 5.164 (2026-12-25), on whole runs, each fight won, by every sort of way: whom he makes for or keeps away from.
describe.each(Object.entries({ any: {}, fights: { fight: 1 }, unknown: { odd: 2, fight: 1 }, hard: { hard: 1 }, past: { hard: -1, fight: 1 } }))("a run that likes %s", (_, likes: Readonly<Record<string, number>>) => {
  const runs = Array.from({ length: 8 }, (_x, i) => wholeRun(300 + i, i % 2 === 0 ? "hard" : "regular", (kind) => likes[kind] ?? 0));
  /** Everybody in a room who is the only one there is, each as often as he stands there. */
  const alone = (c: CaseId): readonly string[] => roomOf(game, kase(c)).flatMap((e) => onlyOne(e) ?? []);
  const OUT = PLAN.meetsOnce!.out!;

  it("holds nobody twice who is the only one there is, and no room twice", () => {
    for (const { fights } of runs) expect([twice(fights.map((f) => f.case)), twice(fights.flatMap((f) => alone(f.case)))]).toEqual([[], []]);
  });

  it("meets who got out only once his Hard room lies behind, twice an act at most, and he waits at the gate no longer", () => {
    for (const { fights, state } of runs) {
      const out = fights.filter((f) => OUT.rooms[f.case] !== undefined);
      expect(out.filter((f) => !f.loose.includes(OUT.rooms[f.case]!) || state.run.flags.includes(OUT.rooms[f.case]!))).toEqual([]);
      for (const act of ACTS) expect(out.filter((f) => f.act === act).length).toBeLessThanOrEqual(OUT.most);
    }
    if (likes["hard"] !== 1) expect(runs.some(({ fights }) => fights.some((f) => OUT.rooms[f.case] !== undefined))).toBe(true);
  });

  it("is offered a trophy that is an SCP once, taken or left, and never one it met or meets", () => {
    for (const { fights, offers } of runs) {
      const is = offers.flatMap((o) => [...new Set(o)].flatMap((r) => game.content.relics[r]!.is ?? [])), met = new Set(fights.flatMap((f) => alone(f.case)));
      expect([twice(is), is.filter((x) => met.has(x))]).toEqual([[], []]);
    }
  });
});

it("no room holds two of one of whom there is one, on either setting", () => {
  expect(Object.values(game.content.cases).flatMap((c) => twice(caseSlots(c).flatMap((s) => onlyOne(s.enemy) ?? [])).map((who) => `${c.id}: ${who}`))).toEqual([]);
});
