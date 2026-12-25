// The acts of a game on core as its own generator lays them (core run/map.ts `makeMap`): twelve hundred maps of each act,
// the same ones at every build, and one way walked through each at random. What stands where, how many of each a way
// passes, which fights are met and real ways to plan by are counted from those.

import type { ActNo, CaseId, Game, MapState, MapStop, RunState } from "@yard/core";
import { LAST_STOP, actRulesOf, bossCase, caseAt, dealBeside, dealOnEntry, initialRun, makeMap, mapFaults, nextStops, seed, spacingOf } from "@yard/core";
import { BOSS, HIDDEN, eachKind, stopGroups, stopOfKind } from "./core-stops.ts";
import type { Apart, StopGroup } from "./core-stops.ts";
import { rolls } from "./held.ts";
import type { Act, Count, StopId } from "./plan.ts";

/** The maps read of an act; and of one whose rules hardly any try meets, where core makes a map 120 times over (Pelagic keeps its three plain fights of an act apart). */
const MAPS = 1200;
const FEWER = 300;

/** So many maps of an act as are made in a few seconds: core tries a map again until it meets the game's own rules, and in most games does within a few tries. */
function mapsOf(game: Game, runs: readonly RunState[], act: ActNo): readonly RunState[] {
  const some = runs.slice(0, 60);
  const soon = some.filter((from) => mapFaults(game, makeMap(game, { ...from, act }, act, 12)).length === 0).length;
  return 2 * soon < some.length ? runs.slice(0, FEWER) : runs;
}

/**
 * One act as its maps show it. `met`: how often a way met each fight, by the kind of stop it stood at, or what that stop
 * turned out to be where the map hides it. `behind`: how many of each stood behind a hidden stop, row by row.
 */
export type Laid = Pick<Act, "rows" | "holds" | "passes" | "length" | "where" | "ways"> & { readonly met: ReadonlyMap<StopId, ReadonlyMap<CaseId, number>>; readonly behind?: readonly Tally[] };

export type Tally = Record<StopId, number>;
export const tally = (stops: readonly StopId[]): Tally => {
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

/** Walks a map to its last fight, any way on as likely, each fight dealt as the game deals it and closed in the run. */
function walk(game: Game, run: RunState, map: MapState, below: (n: number) => number): { readonly way: MapStop[]; readonly cases: (CaseId | null)[] } {
  const way: MapStop[] = [];
  const cases: (CaseId | null)[] = [];
  const ways = (): MapStop[] => (dealBeside(game, run), nextStops(map));
  for (let on = ways(); on.length > 0; on = ways()) {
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

/**
 * What the table of an act cannot show, a line for each: which kinds never stand twice in a row, and how many hard fights
 * a map lets him choose. Which stop a kind may stand at, and which one always, the table says.
 */
function where(game: Game, act: ActNo, groups: readonly StopGroup[], rows: readonly Tally[], hard: readonly number[]): string[] {
  const here = groups.filter((g) => rows.some((r) => (r[g.id] ?? 0) > 0));
  const apart = new Set(spacingOf(actRulesOf(game, act)!, act).notTwice);
  const twice = here.filter((g) => g.kinds.every((k) => apart.has(k)));
  return [
    ...(twice.length === 0 ? [] : [`Never twice in a row: ${twice.map((g) => g.word).join(", ")}.`]),
    ...hardShares(hard, "maps", "fight"),
  ];
}

/** How many of the maps let him pass so many hard fights, in a line; what every one allows is no news. */
export function hardShares(hard: readonly number[], of: string, fight: string): string[] {
  const past = [...new Set(hard)].sort((a, b) => a - b).flatMap((n) => {
    const share = Math.round((100 * hard.filter((h) => h >= n).length) / hard.length);
    return n > 0 && share >= 1 && share < 100 ? [{ n, share }] : [];
  });
  return past.length === 0 ? [] : [`${past[0]!.share} ${of} in 100 have a way through ${past[0]!.n} hard ${past[0]!.n === 1 ? fight : `${fight}s`}${past.slice(1).map((p) => `, ${p.share} through ${p.n}`).join("")}.`];
}

type Way = { readonly n: number; readonly stops: readonly StopId[] };

/** An act counted: `rows`, what stood at each stop over all of them; `holds`, each one's whole; `ways`, a way through each, and the ones with the `most` and the `fewest` hard fights, each with how many. */
export function countedAct(c: { readonly kinds: readonly StopId[]; readonly rows: readonly Tally[]; readonly holds: readonly Tally[]; readonly ways: readonly (readonly StopId[])[]; readonly most: readonly Way[]; readonly fewest: readonly Way[]; readonly met: Laid["met"]; readonly where: (shares: readonly Tally[], most: readonly number[]) => readonly string[] }): Laid {
  const shares = c.rows.map((r) => {
    const all = Object.values(r).reduce((a, b) => a + b, 0);
    return Object.fromEntries(c.kinds.flatMap((k) => (r[k] === undefined ? [] : [[k, r[k] / all] as const])));
  });
  const passes = counts(c.ways.map(tally), c.kinds);
  const off = (way: readonly StopId[]): number => {
    const t = tally(way);
    return Object.entries(passes).reduce((sum, [k, n]) => sum + ((t[k] ?? 0) - n.mean) ** 2, 0);
  };
  const usual = c.ways.reduce((a, b) => (off(b) < off(a) ? b : a));
  /** The way in the middle, of all of them in order of how many hard fights such a way passes. */
  const middle = (all: readonly Way[]) => [...all].sort((a, b) => a.n - b.n)[all.length >> 1]!.stops;
  const length = c.ways.map((w) => w.length);
  return {
    rows: shares,
    holds: counts(c.holds, c.kinds),
    passes,
    length: { least: Math.min(...length), most: Math.max(...length), mean: length.reduce((a, b) => a + b, 0) / length.length },
    where: c.where(shares, c.most.map((m) => m.n)),
    ways: [
      { name: "The usual way", stops: usual },
      ...(c.most.some((m) => m.n > 0) ? [{ name: "Most hard fights", stops: middle(c.most) }, { name: "Fewest hard fights", stops: middle(c.fewest) }] : []),
    ],
    met: c.met,
  };
}

/** The runs whose maps are read: one a seed, as each starts. */
export const layings = (game: Game): readonly RunState[] => Array.from({ length: MAPS }, (_, i) => initialRun(game, { seed: seed(i + 1), difficulty: "regular" }));

/**
 * The acts of a game on a map, all read from the same runs, each act by what a run has met in those before it: which
 * fight a stop turns out to be may hang on that (core `MapRules.some`, `follows`). Regression (2026-12-22): each act was
 * read as a run's first, so of Everybody Back In's Unknowns 25 and 21 in 100 were fights in Acts 2 and 3, where whole
 * runs give 36 and 35.
 */
export function layActs(game: Game, runs: readonly RunState[] = layings(game), apart?: Apart): ReadonlyMap<ActNo, Laid> {
  let going = runs;
  return new Map(
    game.content.acts.map(({ act }) => {
      going = mapsOf(game, going, act).map((run) => ({ ...run, act, closed: [...run.closed] }));
      return [act, layAct(game, going, act, apart)] as const;
    }),
  );
}

/** An act read from its maps, one a run; each run has closed what it met on its way when this is done. */
function layAct(game: Game, runs: readonly RunState[], act: ActNo, apart?: Apart): Laid {
  const rules = actRulesOf(game, act)!;
  const groups = stopGroups(rules, apart);
  const idOf = stopOfKind(groups);
  const id = (s: MapStop): StopId => idOf.get(s.kind)!;
  /** What a stop is once he stands at it, where the map hides that until then. */
  const turnsOut = stopOfKind(eachKind(groups));
  const kinds = [...groups.map((g) => g.id), BOSS];
  const isHard = new Set(groups.filter((g) => g.as === "hard").map((g) => g.id));
  const hard = (s: MapStop): boolean => isHard.has(id(s));
  const rows: Tally[] = [];
  const behind: Tally[] = [];
  const holds: Tally[] = [];
  const ways: StopId[][] = [];
  const met = new Map<StopId, Map<CaseId, number>>();
  const most: Way[] = [];
  const fewest: Way[] = [];
  runs.forEach((run, i) => {
    const map = makeMap(game, run, act);
    run.map = map;
    for (const s of map.stops) {
      const row = (rows[s.row] ??= {});
      row[id(s)] = (row[id(s)] ?? 0) + 1;
      if (id(s) !== HIDDEN) continue;
      const as = turnsOut.get(s.kind)!;
      const here = (behind[s.row] ??= {});
      here[as] = (here[as] ?? 0) + 1;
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
      const as = turnsOut.get(s.kind)!;
      const at = met.get(as) ?? new Map<CaseId, number>();
      at.set(cases[k]!, (at.get(cases[k]!) ?? 0) + 1);
      met.set(as, at);
    });
  });
  // Any of those an act may end with, each as likely (core run/deal.ts). Regression (2026-12-22): only the first run's was
  // read, so Mothlight's plan named one boss of the two in Acts 2 and 3, and said it stood there every time.
  met.set(BOSS, new Map(runs.map((run) => [bossCase(game, run), 1])));
  return { ...countedAct({ kinds, rows, holds, ways, most, fewest, met, where: (shares, n) => where(game, act, groups, shares, n) }), behind: Array.from(behind, (row) => row ?? {}) };
}
