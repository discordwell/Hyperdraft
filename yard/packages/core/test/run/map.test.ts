// The act's map of branching paths (KEPT.md): what its generator promises whatever a game asks of it, held over many seeds.

import { describe, expect, it } from "vitest";
import type { CaseDef, CaseId, EnemyId, Game, MapRules, MapState, MapStop } from "../../src/index.ts";
import { LAST_STOP } from "../../src/content.ts";
import { dealOnEntry, makeMap, mapFaults, nextStops, rowOf } from "../../src/run/map.ts";
import { MAP, game as onMap } from "../../../../games/stub-map/content/index.ts";
import { start, withMap } from "../play.ts";

const plain = Object.values(onMap.content.cases).find((c) => c.tier === "normal")!;
/** Seven plain fights: a Heap alone and beside a Widow, and so on; the first and the last are the same foes under two names. */
const POOL: readonly CaseDef[] = [["heap"], ["heap", "widow"], ["crab"], ["crab", "gull"], ["eel"], ["ray"], ["heap"]].map((foes, i) => ({ ...plain, id: `n${i + 1}` as CaseId, enemies: foes.map((f) => ({ ...plain.enemies[0]!, enemy: f as EnemyId })) }));
const foes = (c: CaseId | null): readonly string[] => POOL.find((x) => x.id === c)?.enemies.map((e) => e.enemy) ?? [];

const RULES: MapRules = MAP;

function mapGame(rules: MapRules): Game {
  const g = withMap(onMap, rules);
  return { ...g, content: { ...g.content, cases: { ...g.content.cases, ...Object.fromEntries(POOL.map((c) => [c.id, c])) } } };
}

const mapOf = (game: Game, s: number): MapState => makeMap(game, start(game, s).run);

/** The rule sets the properties are held under: the defaults, a long and wide act, a narrow one with a spine stop, a game's own spacing. */
const SETS: readonly (readonly [string, MapRules])[] = [
  ["defaults", RULES],
  ["long and wide", { ...RULES, rows: 12, width: [2, 5] }],
  ["narrow, with a stop every path runs through", { ...RULES, rows: 8, width: [2, 3], spacing: { through: { 4: "rest" } } }],
  ["the game's own spacing", { ...RULES, rows: 7, spacing: { first: ["fight", "shop"], notTwice: ["elite"], from: { elite: 1 } } }],
  ["a last fork that is a choice", { ...RULES, rows: 7, spacing: { beforeLast: ["rest", "shop", "study"], lastFork: "rest" }, counts: { shop: { least: 1, most: 3 } } }],
];

const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919 + 1);

/** Where a drawing puts a stop (the shell's RunMap): its place along its row, its row down the page. */
function drawnAt(map: MapState, s: MapStop): { readonly x: number; readonly y: number } {
  const row = rowOf(map, s.row);
  return { x: (row.indexOf(s) + 1) / (row.length + 1), y: s.row };
}

/** Whether two segments cross at a point inside both (sharing an end is not a crossing). */
function cross(a: { x: number; y: number }, b: { x: number; y: number }, c: { x: number; y: number }, d: { x: number; y: number }): boolean {
  const side = (p: { x: number; y: number }, q: { x: number; y: number }, r: { x: number; y: number }) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  const same = (p: { x: number; y: number }, q: { x: number; y: number }) => p.x === q.x && p.y === q.y;
  if (same(a, c) || same(a, d) || same(b, c) || same(b, d)) return false;
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

describe("the generator's promises, over many seeds", () => {
  for (const [name, rules] of SETS) {
    describe(name, () => {
      const game = mapGame(rules);
      const maps = SEEDS.map((s) => mapOf(game, s));

      it("keeps every promise and the game's spacing (mapFaults finds nothing)", () => {
        const broken = maps.flatMap((m, i) => mapFaults(game, m).map((f) => `seed ${SEEDS[i]}: ${f}`));
        expect(broken).toEqual([]);
      });

      it("reaches every stop from the start, and every stop leads to the last fight", () => {
        for (const m of maps) {
          const seen = new Set(rowOf(m, 0).map((s) => s.id));
          for (const id of seen) for (const t of m.stops.find((s) => s.id === id)!.to) seen.add(t);
          expect([seen.size, m.stops.filter((s) => s.to.length === 0).map((s) => s.kind)]).toEqual([m.stops.length, [LAST_STOP]]);
        }
      });

      it("draws with no two paths crossing, stops placed along their rows as the shell's map places them", () => {
        for (const m of maps) {
          const byId = new Map(m.stops.map((s) => [s.id, s]));
          const segs = m.stops.flatMap((s) => s.to.map((t) => [drawnAt(m, s), drawnAt(m, byId.get(t)!)] as const));
          for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) expect(cross(segs[i]![0], segs[i]![1], segs[j]![0], segs[j]![1])).toBe(false);
        }
      });
    });
  }
});

describe("what a game asks of its maps", () => {
  const at = (m: MapState, id: string): MapStop => m.stops.find((s) => s.id === id)!;
  const kinds = (m: MapState, s: MapStop): string[] => s.to.map((t) => at(m, t).kind);
  const elites = (m: MapState): MapStop[] => m.stops.filter((s) => s.kind === "elite");
  /** Every road from a stop on, itself first. */
  const roads = (m: MapState, s: MapStop): MapStop[][] => (s.to.length === 0 ? [[s]] : s.to.flatMap((t) => roads(m, at(m, t)).map((r) => [s, ...r])));
  const all = (m: MapState): MapStop[][] => rowOf(m, 0).flatMap((s) => roads(m, s)).map((r) => r.filter((s) => s.case !== null));
  const next = (m: MapState): [MapStop, MapStop][] => all(m).flatMap((r) => r.slice(1).map((s, i): [MapStop, MapStop] => [r[i]!, s]));
  const same = ([a, b]: [MapStop, MapStop]): boolean => a.kind === "fight" && b.kind === "fight" && foes(a.case).join() === foes(b.case).join();
  const isFork = (ways: string[], kind: string): boolean => ways.includes(kind) && (ways.length === 1 || new Set(ways).size > 1);

  const { fight, ...others } = MAP.kinds, pool = { ...fight!, does: { does: "fight", tier: "normal", cases: POOL.map((c) => c.id) } } as const;
  const fights: MapRules = { ...RULES, kinds: { fight: pool, ...others }, width: [2, 3], spacing: { first: ["fight"], notTwice: ["elite", "rest", "shop", "study"], from: { fight: 0, elite: 2, rest: 2, shop: 1, study: 1 } } };
  const long: MapRules = { ...RULES, rows: 10, width: [3, 4], spacing: { through: { 4: "fight", 8: "fight" }, from: { elite: 2 } }, counts: { elite: { least: 3, most: 3, ways: 2 } } };
  const counted = (more: object): MapRules => ({ ...long, counts: { elite: { ...long.counts!["elite"]!, ...more } } });
  const last: MapRules = { ...RULES, rows: 7, spacing: { beforeLast: ["rest", "shop", "study"] } };
  const early: MapRules = { ...RULES, rows: 7, spacing: { from: { rest: 4 } } };

  it.each<[string, MapRules, MapRules, (m: MapState) => boolean]>([
    // Mothlight, 2026-12-22: the last fork was a rest or a rest. 2026-12-24: 45 of 85 beginners ended in the second room of an act, with no way to health before it.
    ["a last fork between a rest and something else", last, { ...last, spacing: { ...last.spacing, lastFork: "rest" } }, (m) => rowOf(m, 5).every((s) => isFork(kinds(m, s), "rest"))],
    ["a rest to turn to on an early row", early, { ...early, spacing: { ...early.spacing, forks: [{ row: 1, kind: "rest", acts: [1] }] } }, (m) => rowOf(m, 0).every((s) => isFork(kinds(m, s), "rest"))],
    // 2026-12-13: a road met one fight twice. Later, a row had one fight twice, and one room came twice running under two names; 2026-12-23: and one beast in two line-ups.
    ["no fight twice on a road", fights, { ...fights, once: true }, (m) => all(m).every((r) => r.every((a, i) => a.kind !== "fight" || !r.slice(0, i).some((b) => b.case === a.case)))],
    ["no fight beside or right after one with the same foes", fights, { ...fights, apart: true }, (m) => !next(m).some(same) && m.stops.every((a) => rowOf(m, a.row).every((b) => a.col >= b.col || !same([a, b])))],
    ["no foe in two fights running", { ...fights, apart: true }, { ...fights, apart: "foe" }, (m) => !next(m).some(([a, b]) => foes(a.case).some((f) => foes(b.case).includes(f)))],
    // LN729: one hard fight before the middle, and the others after it. 2026-12-22: no rest on any way on from one; one that was the only way on.
    ["one hard fight before the middle and two after it", long, counted({ before: { row: 4, least: 1, most: 1 } }), (m) => elites(m).filter((s) => s.row < 4).length === 1 && elites(m).length === 3],
    ["a rest on a way on from every hard fight", long, counted({ then: { kind: "rest", before: 8 } }), (m) => elites(m).every((s) => roads(m, s).some((r) => r.some((x) => x.kind === "rest" && x.row < 8)))],
    ["a hard fight only by choice", long, counted({ chosen: true }), (m) => m.stops.every((s) => s.to.length === 0 || kinds(m, s).some((k) => k !== "elite"))],
  ])("%s: on every map where it is asked, and not on all where it is not", (_what, without, asked, holds) => {
    const g = mapGame(asked), before = mapGame(without), seeds = SEEDS.slice(0, 100);
    for (const s of seeds) {
      const m = mapOf(g, s);
      expect([holds(m), mapFaults(g, m)], `seed ${s}`).toEqual([true, []]);
    }
    expect(seeds.every((s) => holds(mapOf(before, s)))).toBe(false);
  });

  it("a fight dealt as it is entered keeps to it too", () => {
    const g = mapGame({ ...fights, once: true, apart: "foe", kinds: { fight: { ...pool, dealt: "entered" }, ...others } });
    for (const s of SEEDS.slice(0, 100)) {
      const { run } = start(g, s);
      let m = makeMap(g, run);
      const met: CaseId[] = [];
      for (let ways = nextStops(m); ways[0]!.kind !== LAST_STOP; ways = nextStops(m)) {
        const to = ways[s % ways.length]!, c = to.kind === "fight" ? dealOnEntry(g, run, m, to) : to.case;
        m = { ...m, at: to.id, taken: [...m.taken, to.id], ...(to.kind === "fight" ? { dealt: { ...m.dealt, [to.id]: c! } } : {}) };
        if (c !== null) met.push(c);
      }
      const again = met.filter((c, i) => foes(c).length > 0 && (met.indexOf(c) < i || (i > 0 && foes(c).some((x) => foes(met[i - 1]!).includes(x)))));
      expect(again, `seed ${s}: ${met}`).toEqual([]);
    }
  });
});

// A game's gate asks `mapFaults` of its maps: what it is to find, it finds.
describe("a map broken by hand is found out", () => {
  const game = mapGame(RULES), base = mapOf(game, 1), [first, second] = [rowOf(base, 0), rowOf(base, 1)];
  const line = Array.from({ length: RULES.rows + 1 }, (_, row): MapStop => ({ id: `${row + 1}a`, row, col: 0, kind: row === RULES.rows ? LAST_STOP : row === RULES.rows - 1 ? "rest" : "fight", case: row < RULES.rows - 1 ? POOL[row]!.id : null, to: row === RULES.rows ? [] : [`${row + 2}a`] }));
  const edit = (f: (s: MapStop) => MapStop): MapStop[] => base.stops.map(f);
  it.each<[string, MapStop[]]>([
    ["cannot be reached", edit((s) => (s.row === 0 ? { ...s, to: [second[0]!.id] } : s))],
    ["cross", edit((s) => (s === first[0] ? { ...s, to: [second.at(-1)!.id] } : s === first.at(-1) ? { ...s, to: [second[0]!.id] } : s))],
    ["two in a row", edit((s) => (s === rowOf(base, 2)[0] || s.id === rowOf(base, 2)[0]!.to[0] ? { ...s, kind: "elite" } : s))],
    ["forks, fewer than", line],
  ])("%s", (says, stops) => {
    expect(mapFaults(game, { ...base, stops }).join("\n")).toContain(says);
  });
});
