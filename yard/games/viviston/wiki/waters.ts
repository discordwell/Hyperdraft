// The charts of an act, as the rules draw them: a few dozen, drawn once, and what can be read off them. How far each kind
// of stop stands from the gate, how many there are, who stands there how often, and how many days a route takes.

import type { Book } from "../rules/book.ts";
import { drawChart, ways } from "../rules/chart.ts";
import { loose } from "../rules/dice.ts";
import type { Chart, Rank, StopKind } from "../rules/types.ts";
import type { Step } from "./odds.ts";

type Lists = Pick<Book, "groups" | "numbers">;

/** A chart as numbers: the gate first, the boss last. */
export type Water = {
  readonly chart: Chart;
  /** Days from the gate to each stop, over whatever lies between. */
  readonly far: readonly number[];
};
export const waterOf = (chart: Chart): Water => {
  const to = ways(chart, chart.stops[0]?.id ?? "", (s) => s.kind !== "boss");
  return { chart, far: chart.stops.map((s) => to.get(s.id)?.days ?? 0) };
};
export const sample = (b: Lists, act: number, n: number, seed = 7): Water => waterOf(drawChart(loose(seed + act * 1000 + n), b, act));

/** Stops of a kind on these charts: how many of a hundred stand so many days from the gate, and how many there are on a chart, least and most. */
export function standing(waters: readonly Water[], kind: StopKind, group?: string): { readonly days: readonly number[]; readonly least: number; readonly most: number; readonly share: number } {
  const days: number[] = [];
  const counts: number[] = [];
  let all = 0;
  for (const w of waters) {
    let here = 0;
    w.chart.stops.forEach((s, i) => {
      if (s.kind !== kind || (group !== undefined && s.group !== group)) return;
      const d = w.far[i] as number;
      days[d] = (days[d] ?? 0) + 1;
      here++;
      all++;
    });
    counts.push(here);
  }
  return { days: Array.from({ length: days.length }, (_, i) => (days[i] ?? 0) / Math.max(1, all)), least: Math.min(...counts), most: Math.max(...counts), share: counts.filter((n) => n > 0).length / Math.max(1, counts.length) };
}
/** Of the stops of a kind on these charts, the share that has at least one of each other kind a single lane away. */
export function beside(waters: readonly Water[], kind: StopKind): ReadonlyMap<StopKind, number> {
  const out = new Map<StopKind, number>();
  let all = 0;
  for (const { chart } of waters) {
    const kinds = new Map(chart.stops.map((s) => [s.id, s.kind]));
    for (const s of chart.stops) {
      if (s.kind !== kind) continue;
      all++;
      for (const k of new Set(s.lanes.map((l) => kinds.get(l.to) as StopKind))) out.set(k, (out.get(k) ?? 0) + 1);
    }
  }
  return new Map([...out].map(([k, n]) => [k, n / Math.max(1, all)]));
}
export const groupsOn = (w: Water, rank: Rank): string[] => w.chart.stops.flatMap((s) => (s.kind === rank && s.group !== null ? [s.group] : []));

// ---------------------------------------------------------------------------
// How long a route takes. A stop that is not made yet cannot be sailed past, so a way may bring stops nobody asked for.

/** `extra`: stops made that the route does not name. `short`: stops of the route the chart does not have. */
export type Trip = { readonly days: number; readonly extra: number; readonly short: number };

/** Ways kept at each step of the search. */
const WIDE = 60;
/** Stops nobody asked for that a way may have to pass, at most: the shortest way out has up to six of them. */
const MORE = 12;
/** What a stop too many weighs against days, when two ways are compared. */
const STRAY = 2.5;

/** The quickest way found through as many stops of each kind as the route has, from the gate to the boss. */
export function trip({ chart }: Water, steps: readonly Step[]): Trip {
  const { stops } = chart;
  const n = stops.length;
  const index = new Map(stops.map((s, i) => [s.id, i]));
  const lanes = stops.map((s) => s.lanes.map((l) => [index.get(l.to) as number, l.days] as const));
  const want: Partial<Record<StopKind, number>> = {};
  for (const s of steps) want[s.kind] = (want[s.kind] ?? 0) + 1;
  let short = 0;
  for (const k of Object.keys(want) as StopKind[]) {
    const has = stops.filter((s) => s.kind === k).length;
    if ((want[k] ?? 0) > has) { short += (want[k] ?? 0) - has; want[k] = has; }
  }
  const need = Object.values(want).reduce((a, b) => a + b, 0);
  type At = { readonly at: number; readonly been: number; readonly left: Partial<Record<StopKind, number>>; readonly todo: number; readonly days: number; readonly extra: number };
  /** Days to every stop she can reach over open water; the stop reached need not be open. */
  const reach = (from: number, been: number): number[] => {
    const best = new Array<number>(n).fill(99);
    best[from] = 0;
    const todo = [from];
    while (todo.length > 0) {
      let k = 0;
      for (let i = 1; i < todo.length; i++) if ((best[todo[i] as number] as number) < (best[todo[k] as number] as number)) k = i;
      const at = todo.splice(k, 1)[0] as number;
      if (((been >> at) & 1) === 0) continue;
      for (const [to, d] of lanes[at] as (readonly [number, number])[]) {
        const days = (best[at] as number) + d;
        if (days < (best[to] as number)) { best[to] = days; if (!todo.includes(to)) todo.push(to); }
      }
    }
    return best;
  };
  const far = stops.map((_, i) => ways(chart, (stops[i] as { id: string }).id, () => true).get((stops[n - 1] as { id: string }).id)?.days ?? 0);
  const score = (s: At): number => s.days + s.extra * STRAY + 0.35 * (far[s.at] as number) + s.todo * 2;
  let beam: At[] = [{ at: 0, been: 1, left: want, todo: need, days: 0, extra: 0 }];
  let best: At | null = null;
  const worth = (s: At): number => s.days + s.extra * STRAY;
  for (let depth = 0; depth < need + MORE && beam.length > 0; depth++) {
    const next = new Map<string, At>();
    for (const s of beam) {
      const to = reach(s.at, s.been);
      for (let i = 1; i < n; i++) {
        const d = to[i] as number;
        if (d >= 99 || ((s.been >> i) & 1) === 1) continue;
        if (i === n - 1) {
          const end: At = { ...s, at: i, days: s.days + d };
          if (s.todo === 0 && (best === null || worth(end) < worth(best))) best = end;
          continue;
        }
        const kind = (stops[i] as { kind: StopKind }).kind;
        const wanted = (s.left[kind] ?? 0) > 0;
        const t: At = { at: i, been: s.been | (1 << i), left: wanted ? { ...s.left, [kind]: (s.left[kind] as number) - 1 } : s.left, todo: s.todo - (wanted ? 1 : 0), days: s.days + d, extra: s.extra + (wanted ? 0 : 1) };
        if (best !== null && worth(t) >= worth(best)) continue;
        const key = `${i} ${t.been}`;
        const had = next.get(key);
        if (had === undefined || score(t) < score(had)) next.set(key, t);
      }
    }
    beam = [...next.values()].sort((a, b) => score(a) - score(b)).slice(0, WIDE);
  }
  return { days: best?.days ?? 0, extra: best?.extra ?? 0, short };
}

/** Days spent lying still for this many things done in one quiet water: one, then two, then three. */
export const lying = (things: number): number => (things * (things + 1)) / 2;
