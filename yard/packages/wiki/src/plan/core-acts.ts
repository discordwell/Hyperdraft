// The acts of a game on core as its own generator lays them (core run/map.ts `makeMap`): two thousand maps of each act,
// the same ones at every build, and one way walked through each at random. What stands where, how many of each a way
// passes, which fights are met and real ways to plan by are counted from those.

import type { ActNo, CaseId, Game, MapState, MapStop, RunState } from "@yard/core";
import { LAST_STOP, actRulesOf, caseAt, dealOnEntry, initialRun, makeMap, nextStops, seed, spacingOf } from "@yard/core";
import { BOSS, stopGroups, stopOfKind } from "./core-stops.ts";
import type { StopGroup } from "./core-stops.ts";
import { rolls } from "./held.ts";
import type { Act, Count, StopId } from "./plan.ts";

const MAPS = 2000;

/** One act as its maps show it. `met`: how often a way met each fight, by the kind of stop it stood at. */
export type Laid = Pick<Act, "rows" | "holds" | "passes" | "length" | "where" | "ways"> & { readonly met: ReadonlyMap<StopId, ReadonlyMap<CaseId, number>> };

type Tally = Record<StopId, number>;
const tally = (stops: readonly StopId[]): Tally => {
  const out: Tally = {};
  for (const s of stops) out[s] = (out[s] ?? 0) + 1;
  return out;
};

/** The least, the most and the mean of each kind over these counts, a kind that one of them lacks counted as none there. */
function counts(all: readonly Tally[], kinds: readonly StopId[]): Record<StopId, Count> {
  const out: Record<StopId, Count> = {};
  for (const k of kinds) {
    const ns = all.map((t) => t[k] ?? 0);
    const most = Math.max(...ns);
    if (most > 0) out[k] = { least: Math.min(...ns), most, mean: ns.reduce((a, b) => a + b, 0) / ns.length };
  }
  return out;
}

/** The way through a map that passes the most of a kind of stop, or with `sign` -1 the fewest; of two alike, the one nearest the middle of the map. */
function extreme(map: MapState, of: (s: MapStop) => boolean, sign: 1 | -1): { readonly n: number; readonly way: readonly MapStop[] } {
  const byId = new Map(map.stops.map((s) => [s.id, s]));
  const memo = new Map<string, { readonly n: number; readonly way: readonly MapStop[] }>();
  const best = (outs: readonly MapStop[]) => outs.map(from).reduce((a, b) => (sign * b.n > sign * a.n ? b : a));
  const from = (s: MapStop): { readonly n: number; readonly way: readonly MapStop[] } => {
    const known = memo.get(s.id);
    if (known !== undefined) return known;
    const own = of(s) ? 1 : 0;
    const on = s.to.length === 0 ? { n: 0, way: [] } : best(s.to.map((id) => byId.get(id)!));
    const out = { n: own + on.n, way: [s, ...on.way] };
    memo.set(s.id, out);
    return out;
  };
  return best(nextStops({ stops: map.stops, at: null }));
}

/** Walks a map to its last fight, any way on as likely, each fight dealt as the game deals it. The run is a copy's. */
function walk(game: Game, run: RunState, map: MapState, below: (n: number) => number): { readonly way: MapStop[]; readonly cases: (CaseId | null)[] } {
  const way: MapStop[] = [];
  const cases: (CaseId | null)[] = [];
  for (let on = nextStops(map); on.length > 0; on = nextStops(map)) {
    const s = on[below(on.length)]!;
    map.at = s.id;
    map.taken.push(s.id);
    const kind = actRulesOf(game, run.act)!.kinds[s.kind];
    if (kind?.dealt === "entered" && s.case === null) {
      const dealt = dealOnEntry(game, run, map, s);
      if (dealt !== null) map.dealt = { ...map.dealt, [s.id]: dealt };
    }
    const met = s.kind === LAST_STOP ? null : caseAt(map, s);
    if (met !== null) run.closed.push(met);
    way.push(s);
    cases.push(met);
  }
  return { way, cases };
}

/** Where each kind may stand and how many hard fights a map lets him choose, a line for each: the stops by the game's own words. */
function where(game: Game, act: ActNo, groups: readonly StopGroup[], rows: readonly Tally[], hard: readonly number[]): string[] {
  const boss = rows.length - 1;
  const here = groups.filter((g) => rows.some((r) => (r[g.id] ?? 0) > 0));
  const first = new Map(here.map((g) => [g, rows.findIndex((r) => (r[g.id] ?? 0) > 0)]));
  const always = rows.flatMap((r, i) => here.flatMap((g) => (i < boss && r[g.id] === 1 ? [`Stop ${i + 1}: always ${g.word}.`] : [])));
  const late = [...new Set(first.values())].filter((i) => i > 0 && i < boss - 1).sort((a, b) => a - b);
  const apart = new Set(spacingOf(actRulesOf(game, act)!, act).notTwice);
  const twice = here.filter((g) => g.kinds.every((k) => apart.has(k)));
  // How many maps let him pass so many hard fights; what every map allows is no news.
  const past = [...new Set(hard)].sort((a, b) => a - b).flatMap((n) => {
    const share = Math.round((100 * hard.filter((h) => h >= n).length) / hard.length);
    return n > 0 && share >= 1 && share < 100 ? [{ n, share }] : [];
  });
  return [
    ...always,
    ...late.map((i) => `From stop ${i + 1} on: ${here.filter((g) => first.get(g) === i).map((g) => g.word).join(", ")}.`),
    ...(twice.length === 0 ? [] : [`Never twice in a row: ${twice.map((g) => g.word).join(", ")}.`]),
    ...(past.length === 0 ? [] : [`${past[0]!.share} maps in 100 have a way through ${past[0]!.n} hard ${past[0]!.n === 1 ? "fight" : "fights"}${past.slice(1).map((p) => `, ${p.share} through ${p.n}`).join("")}.`]),
  ];
}

/** The runs whose maps are read: one a seed, as each starts. */
export const layings = (game: Game): readonly RunState[] => Array.from({ length: MAPS }, (_, i) => initialRun(game, { seed: seed(i + 1), difficulty: "regular" }));

/** An act read from its maps. */
export function layAct(game: Game, runs: readonly RunState[], act: ActNo): Laid {
  const rules = actRulesOf(game, act)!;
  const groups = stopGroups(rules);
  const idOf = stopOfKind(groups);
  const id = (s: MapStop): StopId => idOf.get(s.kind)!;
  const kinds = [...groups.map((g) => g.id), BOSS];
  const isHard = new Set(groups.filter((g) => g.as === "hard").map((g) => g.id));
  const hard = (s: MapStop): boolean => isHard.has(id(s));
  const rows: Tally[] = [];
  const holds: Tally[] = [];
  const ways: StopId[][] = [];
  const met = new Map<StopId, Map<CaseId, number>>();
  const most: { readonly n: number; readonly stops: readonly StopId[] }[] = [];
  const fewest: { readonly n: number; readonly stops: readonly StopId[] }[] = [];
  runs.forEach((from, i) => {
    const run: RunState = { ...from, act, closed: [] };
    const map = makeMap(game, run, act);
    run.map = map;
    for (const s of map.stops) {
      const row = (rows[s.row] ??= {});
      row[id(s)] = (row[id(s)] ?? 0) + 1;
    }
    holds.push(tally(map.stops.map(id)));
    const [top, low] = [extreme(map, hard, 1), extreme(map, hard, -1)];
    most.push({ n: top.n, stops: top.way.map(id) });
    fewest.push({ n: low.n, stops: low.way.map(id) });
    const next = rolls(i * 31 + act);
    const { way, cases } = walk(game, run, map, (n) => Math.floor(next() * n));
    ways.push(way.map(id));
    way.forEach((s, k) => {
      if (cases[k] === null) return;
      const at = met.get(id(s)) ?? new Map<CaseId, number>();
      at.set(cases[k]!, (at.get(cases[k]!) ?? 0) + 1);
      met.set(id(s), at);
    });
  });
  const shares = rows.map((r) => {
    const all = Object.values(r).reduce((a, b) => a + b, 0);
    return Object.fromEntries(kinds.flatMap((k) => (r[k] === undefined ? [] : [[k, r[k] / all] as const])));
  });
  const passes = counts(ways.map(tally), kinds);
  const off = (way: readonly StopId[]): number => {
    const t = tally(way);
    return Object.entries(passes).reduce((sum, [k, c]) => sum + ((t[k] ?? 0) - c.mean) ** 2, 0);
  };
  const usual = ways.reduce((a, b) => (off(b) < off(a) ? b : a));
  /** The way of the map in the middle, of all the maps in order of how many hard fights such a way passes. */
  const middle = (all: readonly { readonly n: number; readonly stops: readonly StopId[] }[]) => [...all].sort((a, b) => a.n - b.n)[all.length >> 1]!.stops;
  const length = ways.map((w) => w.length);
  return {
    rows: shares,
    holds: counts(holds, kinds),
    passes,
    length: { least: Math.min(...length), most: Math.max(...length), mean: length.reduce((a, b) => a + b, 0) / length.length },
    where: where(game, act, groups, shares, most.map((m) => m.n)),
    ways: [
      { name: "The usual way", stops: usual },
      ...(most.some((m) => m.n > 0) ? [{ name: "Most hard fights", stops: middle(most) }, { name: "Fewest hard fights", stops: middle(fewest) }] : []),
    ],
    met,
  };
}
