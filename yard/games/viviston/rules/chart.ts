// The chart of an act: how it is drawn, and how she travels on it.
//
// Stops lie scattered. Lanes join near neighbours and never cross. She comes in at the gate on the left; the boss is on
// the right. What every chart promises stands in `faults`, which the drawing and the tests both ask.

import type { Book, Numbers, Range } from "./book.ts";
import { type Die, pick, rollAt, some } from "./dice.ts";
import type { Chart, Group, Rank, Stop, StopKind } from "./types.ts";

/** How many times as wide as it is high the chart was measured. */
export const SHAPE = 1.8;

export function stopOf(chart: Chart, id: string): Stop {
  const s = chart.stops.find((x) => x.id === id);
  if (!s) throw new Error(`no stop "${id}"`);
  return s;
}

// ---------------------------------------------------------------------------
// Travelling.

/** A way along lanes: every stop on it, both ends too. */
export type Way = { readonly days: number; readonly way: readonly string[] };

/** The shortest way from one stop to every other, over no stop that `through` refuses. */
export function ways(chart: Chart, from: string, through: (s: Stop) => boolean): ReadonlyMap<string, Way> {
  const by = new Map(chart.stops.map((s) => [s.id, s]));
  const best = new Map<string, Way>([[from, { days: 0, way: [from] }]]);
  const done = new Set<string>();
  for (;;) {
    let at: string | null = null;
    for (const [id, w] of best) if (!done.has(id) && (at === null || w.days < (best.get(at) as Way).days)) at = id;
    if (at === null) return best;
    done.add(at);
    const here = by.get(at) as Stop;
    if (at !== from && !through(here)) continue;
    const w = best.get(at) as Way;
    for (const lane of here.lanes) {
      const had = best.get(lane.to);
      if (!had || w.days + lane.days < had.days) best.set(lane.to, { days: w.days + lane.days, way: [...w.way, lane.to] });
    }
  }
}

/** What a stop costs to reach from where she is. */
export type Journey = Way & {
  /** The first stop on the way that she would have to make before this one; null: one press goes there. */
  readonly halts: string | null;
};

/** The way to every stop she has not made: over open water only where there is one, else over whatever lies between. */
export function journeys(chart: Chart, at: string, been: readonly string[]): ReadonlyMap<string, Journey> {
  const open = ways(chart, at, (s) => been.includes(s.id));
  const any = ways(chart, at, (s) => s.kind !== "boss");
  const out = new Map<string, Journey>();
  for (const s of chart.stops) {
    if (been.includes(s.id)) continue;
    const w = open.get(s.id);
    if (w) out.set(s.id, { ...w, halts: null });
    else {
      const over = any.get(s.id) as Way;
      out.set(s.id, { ...over, halts: over.way.slice(1, -1).find((id) => !been.includes(id)) ?? null });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Drawing.

type Point = { readonly x: number; readonly y: number };
const far = (a: Point, b: Point): number => Math.hypot((a.x - b.x) * SHAPE, a.y - b.y);

/** A lane longer than the first takes two days, longer than the second three, in shares of the chart's height: most take one, and three is the price of a real short cut. */
export const LONG = { two: 0.44, three: 0.56 };
const MARGIN = { x: 0.045, y: 0.09 };
/** No two stops are nearer than this. */
const APART = 0.19;
/** No lane passes a third stop nearer than this. */
const CLEAR = 0.075;
/** The share of lanes left out, where that cuts nothing off. */
const LEFT_OUT = 0.3;

const daysOf = (a: Point, b: Point): number => 1 + (far(a, b) > LONG.two ? 1 : 0) + (far(a, b) > LONG.three ? 1 : 0);

/** Points scattered evenly: each the one of a few tries that is farthest from the others. */
function scatter(d: Die, n: number): Point[] {
  const gate = { x: MARGIN.x, y: 0.3 + 0.4 * d() };
  const boss = { x: 1 - MARGIN.x, y: 0.3 + 0.4 * d() };
  const out: Point[] = [gate, boss];
  while (out.length < n) {
    let best: Point | null = null;
    let room = -1;
    for (let i = 0; i < 6; i++) {
      const p = { x: MARGIN.x + 0.02 + d() * (1 - 2 * MARGIN.x - 0.04), y: MARGIN.y + d() * (1 - 2 * MARGIN.y) };
      const near = Math.min(...out.map((q) => far(p, q)));
      if (near > room) [best, room] = [p, near];
    }
    out.push(best as Point);
  }
  return [gate, ...out.slice(2), boss];
}

/** How near a point is to the line between two others. */
function beside(p: Point, a: Point, b: Point): number {
  const [ax, bx, px] = [a.x * SHAPE, b.x * SHAPE, p.x * SHAPE];
  const len = (bx - ax) ** 2 + (b.y - a.y) ** 2;
  const t = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (p.y - a.y) * (b.y - a.y)) / len));
  return Math.hypot(px - ax - t * (bx - ax), p.y - a.y - t * (b.y - a.y));
}

type Pair = readonly [number, number];

/** Pairs of neighbours: no other stop lies in the circle between them, so no two of their lanes cross. */
function neighbours(ps: readonly Point[]): Pair[] {
  const out: Pair[] = [];
  for (let i = 0; i < ps.length; i++) {
    for (let j = i + 1; j < ps.length; j++) {
      const [a, b] = [ps[i] as Point, ps[j] as Point];
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const r = far(a, b) / 2;
      if (ps.every((p, k) => k === i || k === j || (far(p, mid) >= r && beside(p, a, b) >= CLEAR))) out.push([i, j]);
    }
  }
  return out;
}

/** Whether every stop can be reached from the gate without passing the boss, who is the last. */
function joined(n: number, pairs: readonly Pair[]): boolean {
  const met = new Set([0]);
  const todo = [0];
  for (let at = todo.pop(); at !== undefined; at = todo.pop()) {
    if (at === n - 1) continue;
    for (const [a, b] of pairs) {
      const to = a === at ? b : b === at ? a : at;
      if (!met.has(to)) {
        met.add(to);
        todo.push(to);
      }
    }
  }
  return met.size === n;
}

/** Water without anybody in it: places and lanes. Null when this throw of the dice was no good. */
function water(d: Die, n: number): Stop[] | null {
  const ps = scatter(d, n);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (far(ps[i] as Point, ps[j] as Point) < APART) return null;
  let pairs = neighbours(ps);
  if (!joined(n, pairs)) return null;
  const lanes = (i: number): number => pairs.filter((p) => p.includes(i)).length;
  for (const p of some(d, pairs, Math.round(pairs.length * LEFT_OUT))) {
    const without = pairs.filter((q) => q !== p);
    if (lanes(p[0]) > 2 && lanes(p[1]) > 2 && joined(n, without)) pairs = without;
  }
  const id = (i: number): string => `s${i}`;
  return ps.map((p, i) => ({
    id: id(i), x: round(p.x), y: round(p.y), kind: i === 0 ? "gate" : i === n - 1 ? "boss" : "signal", group: null,
    lanes: pairs.flatMap(([a, b]) => (a === i || b === i ? [{ to: id(a === i ? b : a), days: daysOf(ps[a] as Point, ps[b] as Point) }] : [])),
  }));
}
const round = (n: number): number => Math.round(n * 1000) / 1000;

/** What a chart promises, in days. The rules' tests and the drawing read the same numbers. */
export const PROMISES: { short: Range; all: Range; kinds: number; haven: number } = { short: [4, 6], all: [15, 18], kinds: 2, haven: 3 };

/** The days between every two stops, by their places in the chart, without passing the boss, who is the last. */
type Days = readonly (readonly number[])[];
const NO_WAY: number = 99;

function daysOver(chart: Chart): Days {
  const n = chart.stops.length;
  const at = new Map(chart.stops.map((s, i) => [s.id, i]));
  const days = chart.stops.map((_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : NO_WAY)));
  chart.stops.forEach((s, i) => s.lanes.forEach((l) => void ((days[i] as number[])[at.get(l.to) as number] = l.days)));
  for (let k = 0; k < n - 1; k++) {
    const over = days[k] as number[];
    for (const row of days) {
      const to = row[k] as number;
      if (to === NO_WAY) continue;
      for (let j = 0; j < n; j++) if (to + (over[j] as number) < (row[j] as number)) row[j] = to + (over[j] as number);
    }
  }
  return days;
}

/** What is wrong with the water: how far it is from the gate to the boss, and past every stop. */
function waterFaults(days: Days): string[] {
  const short = days[0]?.at(-1) as number;
  if (short < PROMISES.short[0] || short > PROMISES.short[1]) return [`the short way is ${short} days`];
  const all = roundTrip(days);
  return all < PROMISES.all[0] || all > PROMISES.all[1] ? [`seeing every stop takes ${all} days`] : [];
}

/**
 * How many fights of an act, counted from the way in, are soft though they don't lie beside it. In the first act the
 * first two she makes are to learn in (the lead, 2026-12-22: a run ended in its second, on day 4). It takes three: she
 * may pass one by.
 */
const GENTLE: readonly number[] = [3];
/** Where only soft groups stand: beside the way in, and at the nearest fights of the first act. */
export function gentle(stops: readonly Stop[], act: number, days: Days = daysOver({ stops })): ReadonlySet<string> {
  const far = (s: Stop): number => (days[0] as readonly number[])[stops.indexOf(s)] as number;
  const near = stops.filter((s) => s.kind === "fight").sort((a, b) => far(a) - far(b)).slice(0, GENTLE[act - 1] ?? 0);
  return new Set([...(stops[0] as Stop).lanes.map((l) => l.to), ...near.map((s) => s.id)]);
}

/** The act that asks for parts. There every way to the boss has so many ordinary fights at least, and one of them with a ship that asks for something. No two on the chart ask for the same, and there is a way past each: so there are two, and she chooses which one she is made for (asked for so, 2026-12-24). */
const ASKED = { act: 2, fights: 2 };

/** The fewest stops of this sort she can have made before each stop. */
function before(stops: readonly Stop[], counts: (s: Stop) => boolean): ReadonlyMap<string, number> {
  const least = new Map(stops.map((s, i) => [s.id, i === 0 ? 0 : Infinity]));
  for (let news = true; news;) {
    news = false;
    for (const s of stops) if (s.kind !== "boss") for (const { to } of s.lanes) {
      const n = (least.get(s.id) as number) + (counts(s) ? 1 : 0);
      if (n < (least.get(to) as number)) { least.set(to, n); news = true; }
    }
  }
  return least;
}

/** What is wrong with who stands where. */
function kindFaults({ stops }: Chart, days: Days, groups: Book["groups"], act: number): string[] {
  const out: string[] = [];
  const lateOf = (s: Stop): number => (s.group === null ? 0 : groups[s.group]?.late ?? 0);
  const by = new Map(stops.map((s) => [s.id, s]));
  const boss = stops.length - 1;
  const [from, back] = [days[0] as readonly number[], days[boss] as readonly number[]];
  for (const { to } of (stops[0] as Stop).lanes) if (FIGHTS_FIRST(act) ? by.get(to)?.kind !== "fight" : by.get(to)?.kind === "hard") out.push(`${to} is no first stop`);
  for (const id of gentle(stops, act, days)) {
    const s = by.get(id) as Stop;
    if (s.kind === "fight" && s.group !== null && groups[s.group]?.soft !== true) out.push(`${id} is no early fight`);
  }
  if (stops.some((s) => lateOf(s) > 0)) { const met = before(stops, (s) => s.kind === "fight" || s.kind === "hard"); for (const s of stops) if ((met.get(s.id) as number) < lateOf(s)) out.push(`${s.id} comes too early`); }
  if (act === ASKED.act) {
    const end = stops[boss]?.id as string, asksOf = (s: Stop): string | undefined => (s.kind === "fight" && s.group !== null ? groups[s.group]?.asks : undefined), asked = stops.flatMap((s) => asksOf(s) ?? []);
    if ((before(stops, (s) => s.kind === "fight").get(end) as number) < ASKED.fights) out.push(`a way to the boss has fewer than ${ASKED.fights} fights`);
    if ((before(stops, (s) => asksOf(s) !== undefined).get(end) as number) < 1) out.push("a way to the boss passes nobody who asks for anything");
    if (new Set(asked).size < asked.length) out.push("two ask for the same");
    for (const id of new Set(asked)) if ((before(stops, (s) => asksOf(s) === id).get(end) as number) > 0) out.push(`no way goes past ${id}`);
  }
  stops.forEach((s, i) => {
    if (s.kind === "hard" && (from[i] as number) + (back[i] as number) <= (from[boss] as number)) out.push(`hard ${s.id} stands on the short way`);
    const near = new Set(s.lanes.map((l) => l.to));
    for (const id of [...near]) for (const l of by.get(id)?.lanes ?? []) near.add(l.to);
    near.delete(s.id);
    const kinds = new Set([...near].map((id) => by.get(id)?.kind).filter((k) => k !== "gate"));
    if (kinds.size < PROMISES.kinds) out.push(`from ${s.id} only one kind is near`);
    if (i !== boss && !stops.some((x, j) => (x.kind === "quiet" || x.kind === "port") && ((days[i] as readonly number[])[j] as number) <= PROMISES.haven)) out.push(`no haven near ${s.id}`);
  });
  return out;
}

/** Everything a chart promises and does not keep. */
export function faults(chart: Chart, groups: Book["groups"], act: number): string[] {
  const days = daysOver(chart);
  return [...waterFaults(days), ...kindFaults(chart, days, groups, act)];
}

/** The days it takes to see every stop of a chart and end at the boss: very nearly the least there is, which the tests hold it against. */
export const daysForAll = (chart: Chart): number => roundTrip(daysOver(chart));

/** Each stop is put where it lengthens the way least, and then pieces of the way are moved and turned while that shortens it. */
function roundTrip(days: Days): number {
  const n = days.length;
  const d = (a: number, b: number): number => (days[a] as readonly number[])[b] as number;
  let way = [0, n - 1];
  const left = new Set(Array.from({ length: n - 2 }, (_, i) => i + 1));
  while (left.size > 0) {
    let best = { i: 0, at: 0, more: Number.POSITIVE_INFINITY };
    for (const i of left) {
      for (let at = 1; at < way.length; at++) {
        const [a, b] = [way[at - 1] as number, way[at] as number];
        const more = d(a, i) + d(i, b) - d(a, b);
        if (more < best.more) best = { i, at, more };
      }
    }
    way.splice(best.at, 0, best.i);
    left.delete(best.i);
  }
  const shorter = (): number[] | null => {
    for (let i = 1; i < n - 1; i++) {
      for (let j = i; j < n - 1; j++) {
        const [before, first, last, next] = [way[i - 1] as number, way[i] as number, way[j] as number, way[j + 1] as number];
        const cut = d(before, first) + d(last, next) - d(before, next);
        // The piece turned round where it is, or put in between two others, either way round.
        if (d(before, last) + d(first, next) < d(before, first) + d(last, next)) return [...way.slice(0, i), ...way.slice(i, j + 1).reverse(), ...way.slice(j + 1)];
        for (let at = 1; at < n; at++) {
          if (at >= i && at <= j + 1) continue;
          const [a, b] = [way[at - 1] as number, way[at] as number];
          const straight = d(a, first) + d(last, b) - d(a, b);
          const turned = d(a, last) + d(first, b) - d(a, b);
          if (Math.min(straight, turned) >= cut) continue;
          const piece = way.slice(i, j + 1);
          if (turned < straight) piece.reverse();
          return at < i ? [...way.slice(0, at), ...piece, ...way.slice(at, i), ...way.slice(j + 1)] : [...way.slice(0, i), ...way.slice(j + 1, at), ...piece, ...way.slice(at)];
        }
      }
    }
    return null;
  };
  for (let next = shorter(); next; next = shorter()) way = next;
  return way.reduce((sum, x, i) => (i === 0 ? 0 : sum + d(way[i - 1] as number, x)), 0);
}

/** A run begins with a fight, whichever way she goes: somebody new had to choose a person, a find and wares by words that nothing had shown them yet (asked for so, 2026-12-23). */
const FIGHTS_FIRST = (act: number): boolean => act === 1;
/** The kinds as they came, but with a fight at each of the stops named; null: there are too few. */
function fightsAt(kinds: readonly StopKind[], at: readonly number[]): StopKind[] | null {
  const out = [...kinds], spare = out.flatMap((k, i) => (k === "fight" && !at.includes(i) ? [i] : []));
  for (const i of at) {
    if (out[i] === "fight") continue;
    const from = spare.pop();
    if (from === undefined) return null;
    [out[i], out[from]] = ["fight", out[i] as StopKind];
  }
  return out;
}

/** What stands in an act: every kind as often as the numbers say, and a few more of the kinds that vary. */
function manifest(d: Die, numbers: Numbers): StopKind[] {
  const out = Object.entries(numbers.stops).flatMap(([kind, n]) => Array.from({ length: n }, () => kind as StopKind));
  return [...out, ...some(d, numbers.extra, numbers.more)];
}

/** Of the groups that ask for the same only the last, which is dealt out first. */
const apart = (ids: readonly string[], groups: Book["groups"]): string[] =>
  ids.filter((id, i) => { const asks = groups[id]?.asks; return asks === undefined || ids.findLastIndex((x) => groups[x]?.asks === asks) === i; });

const ofAct = (groups: Book["groups"], act: number, rank: Rank): string[] => Object.keys(groups).filter((id) => groups[id]?.act === act && groups[id]?.rank === rank);
/** Which roll of the seed says who lies before the city at the end of the last act. No stream of the run rolls it, so what those roll stays as it was. */
const LAST_ROLL = 41;
/** Who that is, from the first day of a run: each as likely as the others (asked for so, 2026-12-24). */
export const lastOf = (seed: number, book: Pick<Book, "groups" | "numbers">): string => pick(() => rollAt(seed, LAST_ROLL), ofAct(book.groups, book.numbers.acts, "boss"));

const SECOND_ROLL = 42;
/** Who lies behind it on Hard: another one, each of those as likely as the others (asked for so, 2026-12-24). */
export const secondOf = (seed: number, book: Pick<Book, "groups" | "numbers">): string => pick(() => rollAt(seed, SECOND_ROLL), ofAct(book.groups, book.numbers.acts, "boss").filter((id) => id !== lastOf(seed, book)));

/** Tries before new water is thrown, and before the drawing gives up: it never has. */
const TRIES = { kinds: 60, water: 4000 };

/** `last`: who lies across the end of it, if that is known already. The die is rolled for him all the same, so that everything else on the chart is as it was. */
export function drawChart(d: Die, book: Pick<Book, "groups" | "numbers">, act: number, last?: string): Chart {
  const of = (rank: Rank, soft?: boolean): string[] => ofAct(book.groups, act, rank).filter((id) => soft === undefined || (book.groups[id]?.soft === true) === soft);
  const rolled = pick(d, of("boss")), boss = last ?? rolled;
  for (let i = 0; i < TRIES.water; i++) {
    const kinds = manifest(d, book.numbers);
    const stops = water(d, kinds.length + 2);
    if (!stops) continue;
    const days = daysOver({ stops });
    if (waterFaults(days).length > 0) continue;
    for (let j = 0; j < TRIES.kinds; j++) {
      const drawn = some(d, kinds, kinds.length), order = FIGHTS_FIRST(act) ? fightsAt(drawn, (stops[0] as Stop).lanes.map((l) => stops.findIndex((s) => s.id === l.to) - 1)) : drawn;
      if (order === null) break;
      const placed = stops.map((s, k): Stop => (s.kind === "gate" || s.kind === "boss" ? s : { ...s, kind: order[k - 1] as StopKind }));
      const first = gentle(placed, act, days);
      const needSoft = placed.filter((s) => s.kind === "fight" && first.has(s.id)).length;
      const softs = some(d, of("fight", true), needSoft);
      if (softs.length < needSoft) continue;
      const others = apart(some(d, of("fight").filter((id) => !softs.includes(id)), placed.length), book.groups);
      const hards = some(d, of("hard"), placed.length);
      const chart = {
        stops: placed.map((s): Stop => ({
          ...s,
          group: s.kind === "boss" ? boss : s.kind === "hard" ? (hards.pop() ?? null) : s.kind === "fight" ? ((first.has(s.id) ? softs.pop() : others.pop()) ?? null) : null,
        })),
      };
      if (chart.stops.some((s) => (s.kind === "fight" || s.kind === "hard") && s.group === null)) throw new Error(`act ${act} has too few groups`);
      if (kindFaults(chart, days, book.groups, act).length === 0) return chart;
    }
  }
  throw new Error("no chart keeps its promises");
}
