// Where each stop of a map stands on its page. The maker of the map lays tracks that never cross (content/tracks.ts); here
// they are laid so that it can be seen: a road goes up more than across, passes no stop but its own two, and two out of one
// stop part to either side of it.

import type { MapView } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import { hashId } from "../../../../packages/shell/src/art/seed.ts";
import { PLACES } from "../../content/tracks.ts";

export type Point = { readonly x: number; readonly y: number };
export type Room = { readonly w: number; readonly h: number; readonly u: number; readonly phone: boolean };
type Chart = Pick<MapView, "stops" | "rows" | "paths">;

/** How far down the page the lower edge of the boss's picture is, and how much of it lies under the first stops; and the middle of the map across it. */
export const HANGS = 206, FOOT = 134;
export const middleOf = ({ w, u }: Pick<Room, "w" | "u">): number => Math.min(w / 2 + 182 * u, w - 626 * u);

/** All of what follows is in the measure of the page, `--u`. How wide a place is before the stops are moved, and how far from the middle one may stand. */
const PLACE = 104, OUT = 530;
/** How far a road goes across from row to row, at the least and at the most; what is between two stops of a row, between any two, and between a road and a stop it only passes; and how far to its side each of two roads parts. */
const LEAST = 58, MOST = 92, BESIDE = 100, APART = 62, PAST = 37, PARTS = 30;
/** How far a stop is moved at a time, across and up or down; how far off the line of its row it may come to stand; and how often all of them are gone through at the most. */
const STEPS = [...[-96, -48, -24, -12, -6, 6, 12, 24, 48, 96].map((x) => [x, 0] as const), [0, -4], [0, 4]] as const, OFF = 9, PASSES = 10;

/** What it is worth that `n` falls short of what it should be. */
const short = (n: number, wants: number): number => (n < wants ? (wants - n) ** 2 : 0);
/** Moves each stop a little at a time to where its roads and its neighbours have it best: `x` and `y` by the stop's place in the map's list. */
function settle(map: Chart, x: number[], y: number[]): void {
  const place = new Map(map.stops.map((s, i) => [s.id, i])), home = [...x], line = map.stops.map((s) => -s.row * STEP);
  const rows = Array.from({ length: map.rows }, (_, r) => map.stops.filter((s) => s.row === r).sort((a, b) => a.col - b.col).map((s) => place.get(s.id)!));
  const roads = rows.slice(1).map((_, r) => map.paths.map(([a, b]) => [place.get(a)!, place.get(b)!] as const).filter(([a]) => rows[r]!.includes(a)));
  /** Two roads out of one stop, or into one: that stop, and their other ends. */
  const forks = roads.map((of) => ([0, 1] as const).flatMap((end) => [...new Set(of.map((r) => r[end]))].flatMap((i) => { const ends = of.filter((r) => r[end] === i).map((r) => r[1 - end]!); return ends.length === 2 ? [[i, ends[0]!, ends[1]!] as const] : []; })));
  /** How near a road, drawn as a bough is (tree.tsx `curve`), comes to a stop it only passes, as what that costs. */
  const passes = (a: number, b: number, i: number): number => {
    const from = x[a]!, to = x[b]!, at = x[i]!;
    if (at < Math.min(from, to) - PAST || at > Math.max(from, to) + PAST) return 0;
    let near = PAST;
    for (let t = 0.14; t < 0.9; t += 0.12) {
      const s = 1 - t, on = t * t * (3 - 2 * t), up = s * s * s + 1.14 * s * s * t + 1.86 * s * t * t;
      near = Math.min(near, Math.hypot(from + (to - from) * on - at, y[b]! + (y[a]! - y[b]!) * up - y[i]!));
    }
    return short(near, PAST);
  };
  const inRow = (row: readonly number[]): number => row.reduce((n, i, k) => n + 0.004 * (x[i]! - home[i]!) ** 2 + 40 * (short(OUT, Math.abs(x[i]!)) + short(OFF, Math.abs(y[i]! - line[i]!))) + (k === 0 ? 0 : 30 * short(x[i]! - x[row[k - 1]!]!, BESIDE)), 0);
  /** Between a row and the next. */
  const over = (r: number): number => {
    if (roads[r] === undefined) return 0;
    const low = rows[r]!, high = rows[r + 1]!;
    let n = 0;
    for (const a of low) for (const b of high) n += 20 * short(Math.hypot(x[a]! - x[b]!, y[a]! - y[b]!), APART);
    for (const [a, b] of roads[r]!) {
      const across = Math.abs(x[b]! - x[a]!);
      n += short(across, LEAST) + 1.5 * short(MOST, across);
      for (const i of low) if (i !== a) n += 20 * passes(a, b, i);
      for (const i of high) if (i !== b) n += 20 * passes(a, b, i);
    }
    for (const [i, a, b] of forks[r]!) n += 2 * (short(x[i]! - Math.min(x[a]!, x[b]!), PARTS) + short(Math.max(x[a]!, x[b]!) - x[i]!, PARTS));
    return n;
  };
  const cost = (r: number): number => inRow(rows[r]!) + over(r - 1) + over(r);
  const order = rows.flatMap((row, r) => row.map((i) => [i, r] as const));
  for (let pass = 0, moved = true; moved && pass < PASSES; pass++) {
    moved = false;
    for (const [i, r] of pass % 2 === 0 ? order : [...order].reverse()) {
      const wasX = x[i]!, wasY = y[i]!;
      let best: readonly [number, number] = [0, 0], least = cost(r) - 0.01;
      for (const by of STEPS) {
        [x[i], y[i]] = [wasX + by[0], wasY + by[1]];
        const n = cost(r);
        if (n < least) [best, least] = [by, n];
      }
      [x[i], y[i]] = [wasX + best[0], wasY + best[1]];
      moved ||= best[0] !== 0 || best[1] !== 0;
    }
  }
}

/** From row to row on a page of its full height: they are settled on that, and stand so on every other too. */
const STEP = 42.4;
/** The last map that was settled, `off` how far above or below its row's line each stop is: it takes some twenty milliseconds, and the page and the sheet over another both ask. */
let settled: { readonly seed: number; readonly x: readonly number[]; readonly off: readonly number[] } | null = null;

/** Where each stop stands: its row up the page and its place across it, a little out of line, as boughs are. */
export function spotsOf(map: Chart, room: Room): ReadonlyMap<string, Point> {
  const { w, h, u, phone } = room, seed = hashId(map.stops.map((s) => s.id + s.kind).join());
  const loose = (id: string, by: number): number => ((hashId(`${seed}:${id}`) >> by) % 100) / 50 - 1;
  if (phone) {
    const step = (w - 246) / (map.rows - 1);
    return new Map(map.stops.map((s) => [s.id, s.kind === LAST_STOP ? { x: w - 70, y: h / 2 } : { x: 64 + s.row * step, y: h / 2 + (s.col - (PLACES - 1) / 2) * ((h - 84) / (PLACES - 1)) + loose(s.id, 0) * 4 }]));
  }
  const foot = h / u - FOOT, step = (foot - HANGS) / map.rows, mid = middleOf(room);
  if (settled?.seed !== seed) {
    const x = map.stops.map((s) => (s.kind === LAST_STOP ? 0 : (s.col - (PLACES - 1) / 2) * PLACE + loose(s.id, 0) * 10)), y = map.stops.map((s) => loose(s.id, 8) * 5 - s.row * STEP);
    settle(map, x, y);
    settled = { seed, x, off: y.map((n, i) => n + map.stops[i]!.row * STEP) };
  }
  const { x, off } = settled;
  return new Map(map.stops.map((s, i) => [s.id, { x: mid + x[i]! * u, y: (s.kind === LAST_STOP ? HANGS : foot - s.row * step + off[i]!) * u }]));
}

type Column = { readonly x: number; readonly w: number };
/** How much room the words of a stop want, px, whatever the page is drawn at; a hard fight's tell of the `who` that may be there. */
export const roomOfWords = (kind: string, who: number): { readonly w: number; readonly h: number } => (kind === "hard" ? { w: 480, h: 140 + 58 * who } : { w: kind === "shop" || kind === "rest" ? 480 : kind === "chest" ? 360 : 280, h: 120 });
/**
 * The column the words of a stop stand beside, level with it, so that they hide nothing of the roads that are lit: as wide
 * as those are where the words are high, `clear` round them. None where neither side of it has the room within `leaf`.
 */
export function besideLit(stop: Point, lit: readonly { readonly from: Point; readonly to: Point }[], words: { readonly w: number; readonly h: number }, leaf: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }, clear: number): Column | null {
  const half = words.h / 2 + clear, mid = Math.max(leaf.y + half, Math.min(leaf.y + leaf.h - half, stop.y));
  let left = stop.x - clear, right = stop.x + clear;
  for (const { from, to } of lit) {
    const share = (y: number): number => Math.max(0, Math.min(1, (y - from.y) / (to.y - from.y || 1))), a = share(mid + half), b = share(mid - half);
    if (a === b) continue;
    for (const k of [a, b]) { const x = from.x + (to.x - from.x) * k; left = Math.min(left, x - clear); right = Math.max(right, x + clear); }
  }
  const sides = [...(leaf.x + leaf.w - right >= words.w ? [{ x: left, w: right - left, off: right - stop.x }] : []), /* So wide that there is no room at its right. */ ...(left - leaf.x >= words.w ? [{ x: left, w: leaf.w, off: stop.x - left }] : [])];
  return sides.sort((a, b) => a.off - b.off)[0] ?? null;
}
