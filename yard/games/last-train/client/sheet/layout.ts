// Where everything on the act's chart stands (sheet/Sheet.tsx draws it). The line runs to the left: the first stop
// stands at the sheet's right and whoever waits at the end of the line at its left. Pure: no React, no DOM.
//
// Rows keep their order along the line and a row's stops theirs from top to bottom, so no two ways cross. A gap between
// two rows is as wide as the steepest way in it asks, and a stop leans toward the stops it is joined to. Nothing here
// reads what may change on the way (a stop's kind, a row jumped), so the chart stands still all act.
//
// Every length is a CSS pixel; `u` is the size of a stop's picture (1: 72 wide by 66 tall).

import type { ReplayProgress } from "../../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";

export type Pt = readonly [number, number];
export type Place = { readonly x: number; readonly y: number };

/** The way in from the yard, which is no stop: the line the first stop stands on. */
export const YARD = "yard";

/** The chart laid out in a box of `w` by `h`. */
export type Laid = {
  readonly w: number;
  readonly h: number;
  readonly phone: boolean;
  readonly u: number;
  /** How wide whoever waits at the end of the line is drawn, and the sheet's paper margin. */
  readonly bossW: number;
  readonly rim: number;
  /** Where each row stands across the sheet, the last stop's among them. */
  readonly rows: readonly number[];
  /** Each stop's place on its rails, by id, and `YARD`'s. */
  readonly at: Readonly<Record<string, Place>>;
  /** The last stop's id, where the engine meets whoever waits there, and where the rails end. */
  readonly end: string;
  readonly meet: Place;
  readonly stop: Place;
};

export const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));

/** A number from a string, the same every time. */
export function hash(s: string): number {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** Numbers from 0 to 1, one after another, the same every time for a seed. */
export function numbers(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Stop = MapFacts["stops"][number];
const rowOf = (s: Stop): number => s.row ?? 0;

/** An act's own ways, each from a row to the next. A way that jumps a row (an event's) is none: it is drawn over the chart and moves nothing on it. */
export type Ways = readonly (readonly [string, string])[];
export function ownWays(map: MapFacts): Ways {
  const row = new Map(map.stops.map((s) => [s.id, rowOf(s)]));
  return map.paths.filter(([a, b]) => row.get(b) === row.get(a)! + 1);
}

/** What tells one act's chart from another's all act long: its stops and its own ways, never a stop's kind. */
export const chartKey = (map: MapFacts, act: number, ways: Ways): string => `${act}|${map.stops.map((s) => `${s.id}@${s.row}.${s.col}`).join(" ")}|${ways.map((w) => w.join(">")).join(" ")}`;

/** The whole act laid out in a box of `w` by `h`; `phone`: with no margin of paper, and its stops larger for their room. */
export function layOut(map: MapFacts, act: number, box: { readonly w: number; readonly h: number }, phone: boolean, ways: Ways = ownWays(map)): Laid {
  const { w: W, h: H } = box;
  const row = new Map(map.stops.map((s) => [s.id, rowOf(s)]));
  const rows: Stop[][] = [];
  for (const s of map.stops) (rows[rowOf(s)] ??= []).push(s);
  for (const r of rows) r.sort((a, b) => (a.col ?? 0) - (b.col ?? 0));
  const last = rows.length - 1;
  const gaps = last - 1;
  const free = (s: Stop): boolean => rowOf(s) > 0 && rowOf(s) < last - 1;

  // Along the line, from the sheet's right edge: the room before the first stop, the rows, and whoever waits past them.
  const rim = phone ? 0 : 10 * (W / 1696);
  const bossW = W * (phone ? 0.19 : 0.2);
  const pad = phone ? 6 : rim + 14;
  const far = W - pad - bossW - (phone ? 24 : 44);
  // As large as the rows leave room for along the line, and four stops of one row over each other, clear of each other
  // with the track between them in sight. Regression (a player's look, 2026-12-23): on the short chart over a Berth's
  // cards a full row's stops stood on one another, the two she could go to among them.
  const [head, under] = phone ? [20, 14] : [70, 34];
  const u = Math.min((((far - W * 0.1) / 10) * (phone ? 0.72 : 0.67)) / 72, (H - rim - head - under) / (66 + 3 * 116));
  const lead = rim + (phone ? 166 : 160) * u;
  const mean = (far - lead) / gaps;

  // Up and down: a row's stops as far apart as the fullest row's, then drawn to the stops they are joined to and held
  // off from their neighbours, as springs would.
  const top = 66 * u + head;
  const foot = H - rim - under;
  const mid = (top + foot) / 2 + (phone ? 6 : 10);
  const wide = Math.min((foot - top) / 3, mean * 1.7);
  const least = Math.min(wide, 100 * u);
  const y: Record<string, number> = {};
  for (const r of rows) r.forEach((s, i) => (y[s.id] = mid + (i - (r.length - 1) / 2) * wide));
  const near = new Map<string, string[]>(map.stops.map((s) => [s.id, []]));
  for (const [a, b] of ways) {
    near.get(a)!.push(b);
    near.get(b)!.push(a);
  }
  const between = rows.filter((r) => free(r[0]!));
  for (let k = 0, moved = 1; k < 400 && moved > 0.02; k++) {
    moved = 0;
    for (const r of between) {
      const was = r.map((s) => y[s.id]!);
      const go = r.map((s, i) => {
        const by = near.get(s.id)!;
        let f = by.length === 0 ? 0 : (by.reduce((a, t) => a + (y[t]! - y[s.id]!), 0) / by.length) * 0.5;
        if (i > 0) f += Math.max(0, wide - (y[s.id]! - y[r[i - 1]!.id]!)) * 0.55;
        if (i < r.length - 1) f -= Math.max(0, wide - (y[r[i + 1]!.id]! - y[s.id]!)) * 0.55;
        return f;
      });
      r.forEach((s, i) => (y[s.id]! += go[i]! * 0.35));
      // Over a row of three or four, setting one pair apart may close the pair before it.
      for (let set = true, round = 1; set && round < 2 * r.length; round++) {
        set = false;
        for (let i = 1; i < r.length; i++) {
          const short = least - (y[r[i]!.id]! - y[r[i - 1]!.id]!);
          if (short <= 0) continue;
          y[r[i]!.id]! += short / 2;
          y[r[i - 1]!.id]! -= short / 2;
          set = true;
        }
      }
      const over = Math.max(0, top - y[r[0]!.id]!);
      const low = Math.max(0, y[r.at(-1)!.id]! - foot);
      for (const s of r) y[s.id]! += over - low;
      moved = Math.max(moved, ...r.map((s, i) => Math.abs(y[s.id]! - was[i]!)));
    }
  }
  // The sheet is filled from top to foot, whatever this act's shape.
  const mids = map.stops.filter(free).map((s) => y[s.id]!);
  const lo = Math.min(...mids);
  const hi = Math.max(...mids);
  const k = hi === lo ? 1 : Math.min(1.25, (foot - top) / (hi - lo));
  const c = clamp((lo + hi) / 2, top + ((hi - lo) * k) / 2, foot - ((hi - lo) * k) / 2);
  for (const id of Object.keys(y)) y[id] = c + (y[id]! - (lo + hi) / 2) * k;

  const steep = Array.from({ length: gaps }, (_, i) => Math.max(0, ...ways.filter(([a]) => row.get(a) === i).map(([a, b]) => Math.abs(y[b]! - y[a]!))));
  const want = steep.map((d) => 1 + (0.75 * d) / wide);
  const sum = want.reduce((a, b) => a + b, 0);
  const along = [lead];
  want.forEach((n, i) => along.push(along[i]! + (n / sum) * (far - lead)));
  along.push(W - pad - bossW / 2);

  const at: Record<string, Place> = {};
  for (const s of map.stops) {
    const r = numbers(hash(`${act}${s.id}`));
    const [dx, dy] = free(s) ? [(r() - 0.5) * mean * 0.1, (r() - 0.5) * 6 * u] : [0, 0];
    at[s.id] = { x: W - along[rowOf(s)]! - dx, y: y[s.id]! + dy };
  }
  const end = (map.stops.find((s) => s.kind === LAST_STOP) ?? map.stops.at(-1)!).id;
  const first = at[rows[0]![0]!.id]!;
  at[YARD] = { x: W + 30 * u, y: first.y };
  return { w: W, h: H, phone, u, bossW, rim, rows: along.map((x) => W - x), at, end, meet: { x: pad + bossW * 0.84, y: at[end]!.y }, stop: { x: rim + 4 * u, y: at[end]!.y } };
}

/**
 * The middle of the way from one stop to the next: flat out of a stop, a bend, flat into the next. A steep way bends at
 * once and a level one late, so that two ways out of one stop (or into one) stand apart for as long as they can.
 */
export function way(p: Place, q: Place, u: number): readonly Pt[] {
  const on = q.x < p.x ? -1 : 1;
  const a = p.x + on * 10 * u;
  const b = q.x - on * 10 * u;
  const k = clamp(Math.abs(q.y - p.y) / Math.abs(b - a) / 2.4, 0, 1);
  const c = (b - a) * (0.52 - 0.34 * k);
  const out: Pt[] = [[p.x, p.y]];
  for (let i = 0; i <= 36; i++) {
    const t = i / 36;
    const m = 1 - t;
    out.push([m * m * m * a + 3 * m * m * t * (a + c) + 3 * m * t * t * (b - c) + t * t * t * b, p.y + (q.y - p.y) * (3 * m * t * t + t * t * t)]);
  }
  out.push([q.x, q.y]);
  return out;
}

// ---- how each stop and each way stands ---------------------------------------------------------------------------

/** here: she stands at it. taken: behind her, done. open: she can go there now. ahead: a way still leads there. shut: none does. */
export type StopState = "here" | "taken" | "open" | "ahead" | "shut";
export type Way = { readonly a: string; readonly b: string; readonly state: Exclude<StopState, "here">; readonly pts: readonly Pt[] };

/** The chart as it stands now: each stop and each way by what she can still do with it. */
export type Stood = {
  readonly here: string | null;
  readonly of: Readonly<Record<string, StopState>>;
  readonly ways: readonly Way[];
};

/** How far along the act she is: the stops she has taken, in order. */
export const takenOf = (map: MapFacts): readonly string[] => map.stops.filter((s) => s.been === "taken").sort((a, b) => rowOf(a) - rowOf(b)).map((s) => s.id);

/** The stops a way still leads to from where she stands, those that wait for her to choose something here among them. */
function reached(map: MapFacts): ReadonlySet<string> {
  const to = new Map<string, string[]>();
  for (const [a, b] of map.paths) to.set(a, [...(to.get(a) ?? []), b]);
  const shut = new Set((map.shut ?? []).map((r) => `${r.from}>${r.to}`));
  const gone = new Set(map.stops.filter((s) => s.been !== undefined || s.lifted !== undefined).map((s) => s.id));
  const seen = new Set<string>();
  const go = (id: string): void => {
    if (seen.has(id) || gone.has(id)) return;
    seen.add(id);
    for (const t of to.get(id) ?? []) if (!shut.has(`${id}>${t}`)) go(t);
  };
  const first = map.at === null ? map.stops.filter((s) => rowOf(s) === 0).map((s) => s.id) : (to.get(map.at) ?? []).filter((t) => !shut.has(`${map.at}>${t}`));
  for (const id of [...(map.next ?? []), ...first]) go(id);
  return seen;
}

export function standing(map: MapFacts, laid: Laid): Stood {
  const here = map.at;
  const taken = takenOf(map);
  const next = new Set(map.next ?? []);
  const still = reached(map);
  const of: Record<string, StopState> = {};
  for (const s of map.stops) of[s.id] = s.id === here ? "here" : s.been === "taken" ? "taken" : next.has(s.id) ? "open" : still.has(s.id) ? "ahead" : "shut";
  const shut = new Set((map.shut ?? []).map((r) => `${r.from}>${r.to}`));
  const stateOf = (a: string, b: string): Way["state"] => {
    const i = taken.indexOf(a);
    if (i >= 0 && taken[i + 1] === b) return "taken";
    if (shut.has(`${a}>${b}`)) return "shut";
    if (a === here && next.has(b)) return "open";
    return (a === here || still.has(a)) && still.has(b) ? "ahead" : "shut";
  };
  const pts = (a: string, b: string) => way(laid.at[a]!, laid.at[b]!, laid.u);
  const first = map.stops.filter((s) => rowOf(s) === 0);
  return {
    here,
    of,
    ways: [
      ...first.map((s): Way => ({ a: YARD, b: s.id, state: here !== null ? (s.been === "taken" ? "taken" : "shut") : next.has(s.id) ? "open" : "ahead", pts: pts(YARD, s.id) })),
      ...map.paths.map(([a, b]): Way => ({ a, b, state: stateOf(a, b), pts: pts(a, b) })),
      { a: laid.end, b: "", state: "ahead", pts: [[laid.at[laid.end]!.x, laid.at[laid.end]!.y], [laid.stop.x, laid.stop.y]] },
    ],
  };
}

/** The ways she can still take. */
const liveWays = (stood: Stood): readonly Way[] => stood.ways.filter((w) => w.b !== "" && (w.state === "ahead" || w.state === "open"));

/** The stops a stop still leads to, itself among them: what is left of the act once she has gone there. */
export function onFrom(stood: Stood, id: string): ReadonlySet<string> {
  const live = liveWays(stood);
  const seen = new Set([id]);
  for (const at of seen) for (const w of live) if (w.a === at) seen.add(w.b);
  return seen;
}

/**
 * The chart as it would stand with her at a stop she can go to: every stop and way ahead that it does not lead to is
 * shut. The others she can go to now stay as they are.
 */
export function wentTo(stood: Stood, id: string): Stood {
  const on = onFrom(stood, id);
  const of = Object.fromEntries(Object.entries(stood.of).map(([s, state]) => [s, state === "ahead" && !on.has(s) ? "shut" : state] as const));
  return { here: id, of, ways: stood.ways.map((w) => (w.state === "ahead" && !on.has(w.a) ? { ...w, state: "shut" } : w)) };
}

/** Every way ahead of her. */
export const waysAhead = (stood: Stood): readonly Way[] => stood.ways.filter((w) => w.state === "ahead" && w.b !== "");

/** Every way that still leads to a stop ahead, traced back to her: what resting on the stop lights. */
export function waysTo(stood: Stood, id: string): readonly Way[] {
  const back = new Set([id]);
  const live = liveWays(stood);
  for (let grown = true; grown; ) {
    grown = false;
    for (const w of live)
      if (back.has(w.b) && !back.has(w.a)) {
        back.add(w.a);
        grown = true;
      }
  }
  return live.filter((w) => back.has(w.a) && back.has(w.b));
}

/**
 * The stops marked that one way can pass, in the order they were pressed: a mark no way joins to a later one is off.
 * Regression (a player's look, 2026-12-23): two that could not both be reached both kept their rings, the older one
 * with no line to it.
 */
export function joined(stood: Stood, marks: readonly string[]): readonly string[] {
  const kept: string[] = [];
  for (const m of [...marks].reverse()) {
    const on = onFrom(stood, m);
    if (kept.every((k) => on.has(k) || onFrom(stood, k).has(m))) kept.unshift(m);
  }
  return kept;
}

/**
 * The steps of a way planned that are settled, each `a>b`: those every way through her marks takes. On the others she
 * has yet to choose, and the pencil only shows the levellest. Regression (a player's look, 2026-12-23): one stop marked
 * drew a whole line through stops she had never picked, though other ways led there too.
 */
export function settled(stood: Stood, on: readonly string[], marks: readonly string[]): ReadonlySet<string> {
  const live = liveWays(stood);
  const way = [stood.here ?? YARD, ...on];
  /** How many ways lead from one stop to another. */
  const known = new Map<string, number>();
  const many = (a: string, b: string): number => {
    if (a === b) return 1;
    const key = `${a}>${b}`;
    const n = known.get(key) ?? live.reduce((sum, w) => (w.a === a ? sum + many(w.b, b) : sum), 0);
    known.set(key, n);
    return n;
  };
  const steps = new Set<string>();
  for (let i = 1, from = way[0]!; i < way.length; i++) {
    const to = way.slice(i).find((id) => marks.includes(id));
    if (to === undefined) break;
    const [a, b] = [way[i - 1]!, way[i]!];
    if (many(from, a) * many(b, to) === many(from, to)) steps.add(`${a}>${b}`);
    if (b === to) from = to;
  }
  return steps;
}

/**
 * The way through the stops marked: of all the ways on, the one that passes the most of them (the last pressed first),
 * then the levellest. It ends at the last one marked on it. `marks` in the order they were pressed.
 */
export function plotted(map: MapFacts, laid: Laid, stood: Stood, marks: readonly string[]): readonly string[] {
  const live = marks.filter((m) => stood.of[m] === "ahead" || stood.of[m] === "open");
  if (live.length === 0) return [];
  const row = new Map(map.stops.map((s) => [s.id, rowOf(s)]));
  const to = new Map<string, string[]>();
  for (const w of stood.ways) if (w.b !== "" && (w.state === "ahead" || w.state === "open")) to.set(w.a, [...(to.get(w.a) ?? []), w.b]);
  const last = live.at(-1);
  const far = Math.max(...live.map((m) => row.get(m)!));
  type Best = { readonly n: number; readonly bend: number; readonly way: readonly string[] };
  const known = new Map<string, Best>();
  const best = (id: string): Best => {
    const had = known.get(id);
    if (had !== undefined) return had;
    const own = live.includes(id) ? (id === last ? 100 : 1) : 0;
    let b: Best = { n: own, bend: 0, way: [id] };
    if ((row.get(id) ?? 0) < far)
      for (const t of to.get(id) ?? []) {
        const x = best(t);
        const via: Best = { n: own + x.n, bend: x.bend + Math.abs(laid.at[t]!.y - laid.at[id]!.y), way: [id, ...x.way] };
        if (b.way.length === 1 || via.n > b.n || (via.n === b.n && via.bend < b.bend)) b = via;
      }
    known.set(id, b);
    return b;
  };
  const from = to.get(stood.here ?? YARD) ?? [];
  const all = from.map(best).sort((a, b) => b.n - a.n || a.bend - b.bend)[0];
  if (all === undefined) return [];
  const on = [...all.way];
  while (on.length > 0 && !live.includes(on.at(-1)!)) on.pop();
  return on;
}

// ---- the run along a way -----------------------------------------------------------------------------------------

/**
 * The run to a stop pressed, in ms: she starts, she stops, and the page goes on (beats.tsx holds it as long). At a
 * station the page comes as she comes to a stand (`brakes`), so that what it gives can be taken as soon as on the
 * chart's own board, where it stood before.
 */
export const RUN = { go: 70, brakes: 540, end: 600, all: 650 } as const;

/** How far into it a replay stands, in ms at Normal: Fast and a press hurry her as they do all the replay plays. */
export const ranMs = (p: ReplayProgress | null): number => (p === null ? 0 : Math.min(RUN.all, p.t / p.factor));

/** When she slows, where the page she runs to has no picture yet: half way. */
export const SLOWS = 335;

/**
 * Where in her run she is `ms` after the press: at the ms itself, and slower from `late` on, never quite there, where the
 * page she runs to still waits for its picture (arrive.ts `MOST_MS`).
 */
export function runsAt(ms: number, late: number | null): number {
  if (late === null || ms < late) return Math.min(RUN.all, ms);
  const left = Math.max(0, RUN.end - late), on = ms - late;
  return late + left * (0.25 * (1 - Math.exp(-on / (0.25 * left || 1))) + 0.35 * (1 - Math.exp(-on / 2500)));
}

/** The place `t` (0 to 1) along a line of points, and which way it runs there, in radians. */
export function alongWay(pts: readonly Pt[]): (t: number) => { readonly x: number; readonly y: number; readonly turn: number } {
  const lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  const all = lens.at(-1)!;
  return (t) => {
    const l = all * t;
    const i = Math.max(1, lens.findIndex((x) => x >= l - 1e-6));
    const f = clamp((l - lens[i - 1]!) / (lens[i]! - lens[i - 1]! || 1), 0, 1);
    const a = pts[i - 1]!;
    const b = pts[i]!;
    return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, turn: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  };
}

// ---- the keys ----------------------------------------------------------------------------------------------------

export type Turn = "on" | "back" | "up" | "down";

/**
 * The stop an arrow key goes to from the one it is on (null: from her), or null where there is none that way. The keys
 * follow the chart: on along a way to the stop nearest in height, back along one, and up and down a row, over the stops
 * she can go to or mark.
 */
export function keyTo(map: MapFacts, laid: Laid, stood: Stood, from: string | null, turn: Turn): string | null {
  const live = (id: string): boolean => stood.of[id] === "open" || stood.of[id] === "ahead";
  const on = from !== null && live(from) ? from : null;
  const y = laid.at[on ?? stood.here ?? YARD]!.y;
  const nearest = (ids: readonly string[]): string | null => [...ids].sort((a, b) => Math.abs(laid.at[a]!.y - y) - Math.abs(laid.at[b]!.y - y))[0] ?? null;
  const ways = stood.ways.filter((w) => w.state === "open" || w.state === "ahead");
  if (on === null) return turn === "back" ? null : nearest(ways.filter((w) => w.a === (stood.here ?? YARD) && live(w.b)).map((w) => w.b));
  if (turn === "on") return nearest(ways.filter((w) => w.a === on && live(w.b)).map((w) => w.b));
  if (turn === "back") return nearest(ways.filter((w) => w.b === on && live(w.a)).map((w) => w.a));
  const row = map.stops.find((s) => s.id === on)?.row;
  return nearest(map.stops.filter((s) => s.row === row && live(s.id) && (turn === "up" ? laid.at[s.id]!.y < y : laid.at[s.id]!.y > y)).map((s) => s.id));
}
