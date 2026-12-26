// The streets of the map: from each front door to each that can be gone to from it, and none besides. (the owner, 2026-12-25: "we need to make it
// visually much more clear which houses go to which ones") A street leaves a door to the right along the house's front, climbs or falls in the gap
// between two columns, and comes to the next door from its left: so a fork and a joining show by themselves which way they lead, as points on a
// railway do. Streets of one door share their way until they part; between any others lies as much snow as a street is wide. The village's are trodden
// and a little crooked, the suburb's are bent, the city's have corners.

import type { Box } from "./board.ts";
import { APART } from "./heights.ts";
import { rnd } from "./ink.tsx";
import type { Area } from "./town.ts";

export type Pt = readonly [number, number];
export type Street = { readonly from: string; readonly to: string; readonly points: readonly Pt[]; readonly d: string; /** Where its arrow is, and which way it points. */ readonly arrow: { readonly at: Pt; readonly along: Pt } };
/** What stands at one end of a street: the middle of its front, on the street, and how far its house reaches to each side. */
export type Door = { readonly id: string; readonly x: number; readonly y: number; readonly half: number };
/** The ways between two columns, whose middles are at `left` and `right`. */
export type Gap = { readonly left: number; readonly right: number; readonly ways: readonly (readonly [Door, Door])[] };

const n1 = (n: number): number => Math.round(n * 10) / 10;
const long = (a: Pt, b: Pt): number => Math.hypot(b[0] - a[0], b[1] - a[1]);
const on = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const off = ([x, y]: Pt, b: Box): number => { const dx = Math.max(b.x - x, 0, x - b.x - b.w), dy = Math.max(b.y - y, 0, y - b.y - b.h); return dx + dy > 0 ? Math.hypot(dx, dy) : -Math.min(x - b.x, b.x + b.w - x, y - b.y, b.y + b.h - y); };
function from([x, y]: Pt, line: readonly Pt[]): number {
  let least = Infinity;
  for (let i = 1; i < line.length; i++) { const [ax, ay] = line[i - 1]!, [bx, by] = line[i]!, dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)); least = Math.min(least, (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2); }
  return Math.sqrt(least);
}

/** How wide a place's corners are taken, in u. */
const ROUND: Readonly<Record<Area, number>> = { village: 34, suburb: 40, city: 13 };

/** A line round these corners: where each curve begins and ends, for the pencil, and points along the whole, `step` apart. */
function round(corners: readonly Pt[], r: number, step: number): { readonly curves: readonly (readonly [Pt, Pt, Pt])[]; readonly points: readonly Pt[] } {
  const end = corners.length - 1, curves = corners.slice(1, -1).map((p, i): readonly [Pt, Pt, Pt] => { const a = corners[i]!, b = corners[i + 2]!, la = long(p, a), lb = long(p, b), cut = Math.min(r, i === 0 ? la * 0.9 : la / 2, i + 2 === end ? lb * 0.9 : lb / 2); return [la === 0 ? p : on(p, a, cut / la), p, lb === 0 ? p : on(p, b, cut / lb)]; });
  const points: Pt[] = [], run = (a: Pt, b: Pt): void => { const n = Math.max(1, Math.round(long(a, b) / step)); for (let k = 0; k < n; k++) points.push(on(a, b, k / n)); };
  let at = corners[0]!;
  for (const [a, p, b] of curves) { run(at, a); for (const t of [0, 0.25, 0.5, 0.75]) points.push(on(on(a, p, t), on(p, b, t), t)); at = b; }
  run(at, corners[end]!);
  points.push(corners[end]!);
  return { curves, points };
}

/** Trodden, a lane goes a hand's breadth to this side and that; where two lie on one another, both go there. */
const trod = ([x, y]: Pt, u: number, turn: number): Pt => [x + (Math.sin(y / (9 * u) + turn) + 0.5 * Math.sin((x + y) / (23 * u))) * 1.3 * u, y + (Math.sin(x / (11 * u) + turn) + 0.6 * Math.sin((x - y) / (26 * u) + 2)) * 1.6 * u];

/** The street round these corners, as it is drawn and as it is walked. */
export function streetOf(area: Area, corners: readonly Pt[], u: number, seed: string): Pick<Street, "points" | "d"> {
  const { curves, points } = round(corners, ROUND[area] * u, 9 * u), p1 = ([x, y]: Pt): string => `${n1(x)} ${n1(y)}`;
  if (area !== "village") return { points, d: `M${p1(corners[0]!)}${curves.map(([a, p, b]) => `L${p1(a)}Q${p1(p)} ${p1(b)}`).join("")}L${p1(corners.at(-1)!)}` };
  const turn = rnd(seed, 71) * 6, lane = points.map((p) => trod(p, u, turn));
  return { points: lane, d: lane.reduce((d, p, i) => { if (i === 0) return `M${p1(p)}`; const a = lane[i - 2] ?? lane[i - 1]!, b = lane[i - 1]!, c = lane[i + 1] ?? p; return `${d}C${p1([b[0] + (p[0] - a[0]) / 6, b[1] + (p[1] - a[1]) / 6])} ${p1([p[0] - (c[0] - b[0]) / 6, p[1] - (c[1] - b[1]) / 6])} ${p1(p)}`; }, "") };
}

type Course = { readonly corners: readonly Pt[]; readonly points: readonly Pt[]; /** The same with few points, and how high it reaches up and down. */ readonly rough: readonly Pt[]; readonly high: number; readonly low: number; readonly bad: number };

/** Every course a way can take in its gap, the best first as far as the houses go. */
function courses(area: Area, [a, b]: readonly [Door, Door], { left, right }: Gap, walls: readonly Box[], wide: number, u: number): readonly Course[] {
  const dy = b.y - a.y, d = Math.abs(dy), first = left + 16 * u, last = right - 16 * u, out: Course[] = [], r = ROUND[area] * u, likes = area === "city" ? 0.42 : area === "suburb" ? 0.3 : 0.4;
  const near = walls.filter((w) => w.x < right + 40 * u && w.x + w.w > left - 40 * u && w.y < Math.max(a.y, b.y) + wide && w.y + w.h > Math.min(a.y, b.y) - wide);
  const take = (x1: number, x2: number, bad: number): void => {
    const corners: readonly Pt[] = d < 1 ? [[a.x, a.y], [b.x, b.y]] : [[a.x, a.y], [x1, a.y], [x2, b.y], [b.x, b.y]], { points, curves } = round(corners, r, 11 * u);
    // Between a house and a street there is a hand of snow.
    for (const p of points) if (bad < 600) for (const w of near) bad += Math.max(0, wide * 0.5 + 4.5 * u - off(p, w)) ** 2 * (0.5 / u ** 2);
    out.push({ corners, points, rough: [corners[0]!, ...curves.flatMap(([p, q, s]) => [p, on(on(p, q, 0.5), on(q, s, 0.5), 0.5), s]), corners.at(-1)!], high: Math.min(a.y, b.y), low: Math.max(a.y, b.y), bad });
  };
  if (d < 1) { take(a.x, b.x, 0); return out; }
  for (const slope of [0, 0.14, 0.28, 0.42, 0.6, 0.85, 1.3, 2, 3]) {
    const over = slope * d;
    if (over > last - first) break;
    // From a grid that all the ways of the gap share, by the one end or by the other, so that two streets of one door lie on one another.
    for (const back of [false, true]) for (let x = first; x <= last; x += 8 * u) {
      const x1 = back ? x - over : x, x2 = back ? x : x + over;
      if (x1 < first || x2 > last) continue;
      take(x1, x2, Math.abs(slope - likes) * (d < 60 * u ? 2 : 14) + (Math.abs((x1 + x2) / 2 - (left + right) / 2) / u) * 0.05 + (d < 70 * u ? (Math.max(0, 40 * u - over) / u) * 0.3 : 0));
    }
  }
  return out.sort((p, q) => p.bad - q.bad);
}

/** How much two streets are in one another's way, `kin` if they begin or end at the same door: those lie on one another or part, and any others keep a street's width of snow between them. */
function meets(p: Course, q: Course, kin: boolean, u: number, most: number): number {
  let bad = 0;
  for (const at of p.points) { if (at[1] < q.high - APART * u || at[1] > q.low + APART * u) continue; const d = from(at, q.rough) / u; if (d < APART) bad += kin ? (d < 4 ? 0 : 0.8 + (1 - d / APART) * 2.4) : 1.5 + (1 - d / APART) ** 2 * 60; if (bad > most) break; }
  return bad;
}

/** The streets of one gap, laid together, and how much too near one another those are that have nothing to do with one another. */
function layGap(area: Area, gap: Gap, walls: readonly Box[], wide: number, u: number): readonly [readonly Course[], number] {
  const { ways } = gap, all = ways.map((w) => courses(area, w, gap, walls, wide, u)), now = all.map((c) => c[0]!);
  const kin = (n: number, m: number): boolean => ways[n]![0].id === ways[m]![0].id || ways[n]![1].id === ways[m]![1].id;
  const span = (n: number): readonly [number, number] => [Math.min(ways[n]![0].y, ways[n]![1].y), Math.max(ways[n]![0].y, ways[n]![1].y)], by = ways.map((_, n) => ways.flatMap((__, m) => (m !== n && span(m)[0] < span(n)[1] + APART * u && span(m)[1] > span(n)[0] - APART * u ? [m] : [])));
  const steep = ways.map((_, n) => n).sort((n, m) => span(m)[1] - span(m)[0] - span(n)[1] + span(n)[0]);
  for (let round_ = 0; round_ < 6; round_++) {
    let moved = false;
    for (const n of steep) {
      let least = Infinity, best = now[n]!;
      for (const c of all[n]!) {
        if (c.bad >= least) break;
        let bad = c.bad;
        for (const m of by[n]!) { bad += meets(c, now[m]!, kin(n, m), u, least - bad); if (bad >= least) break; }
        if (bad < least) { least = bad; best = c; }
      }
      if (best !== now[n]) { now[n] = best; moved = true; }
    }
    if (!moved) break;
  }
  let near = 0;
  now.forEach((c, n) => { for (const m of by[n]!) if (!kin(n, m)) for (const p of c.points) near += Math.max(0, APART - 6 - from(p, now[m]!.rough) / u); });
  return [now, near];
}

/** Where a street's arrow is seen best: where it runs alone, near its middle, and no house stands before it. */
function arrowOn(points: readonly Pt[], others: readonly (readonly Pt[])[], walls: readonly Box[], u: number, level: boolean): Street["arrow"] {
  let best = Math.floor(points.length / 2), most = -Infinity;
  for (let i = 2; i < points.length - 2; i++) {
    const p = points[i]!, alone = Math.min(34 * u, ...others.map((o) => from(p, o))) / u, clear = Math.min(14 * u, ...walls.map((w) => off(p, w))) / u, slant = level ? 0 : Math.abs(points[i + 1]![1] - points[i - 1]![1]) / (long(points[i - 1]!, points[i + 1]!) || 1);
    const good = alone + clear * 2 + slant * 14 - (Math.abs(i / (points.length - 1) - 0.5) * 16);
    if (good > most) { most = good; best = i; }
  }
  const a = points[best - 1]!, b = points[best + 1]!, l = long(a, b) || 1;
  return { at: points[best]!, along: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
}

/** Every way as a street `wide` px wide, and how much too near one another they are. To the act's `last` house all go by one avenue, `by` px from the left: along their own front, up or down the avenue, and along the front of the last. */
export function layStreets(area: Area, gaps: readonly Gap[], walls: readonly Box[], wide: number, u: number, seed: string, last: { readonly id: string; readonly by: number } | null): { readonly streets: readonly Street[]; readonly near: number } {
  const out: Street[] = [];
  let near = 0;
  for (const gap of gaps) {
    const toLast = gap.ways.filter(([, b]) => b.id === last?.id), rest = gap.ways.filter(([, b]) => b.id !== last?.id);
    for (const [a, b] of toLast) {
      const by = last!.by, dy = b.y - a.y, s = Math.sign(dy), corners: readonly Pt[] = Math.abs(dy) < 1 ? [[a.x, a.y], [b.x, b.y]] : [[a.x, a.y], [by, a.y], [by, b.y], [b.x, b.y]];
      out.push({ from: a.id, to: b.id, ...streetOf(area, corners, u, seed), arrow: Math.abs(dy) < 1 ? { at: [by + 34 * u, b.y], along: [1, 0] } : { at: [by, a.y + s * Math.min(Math.abs(dy) * 0.55, 62 * u)], along: [0, s] } });
    }
    const [found, close] = layGap(area, { ...gap, ways: rest }, walls, wide, u), laid = found.map((c) => streetOf(area, c.corners, u, seed));
    near += close;
    rest.forEach(([a, b], n) => out.push({ from: a.id, to: b.id, ...laid[n]!, arrow: arrowOn(laid[n]!.points, laid.filter((_, m) => m !== n).map((s) => s.points), walls, u, Math.abs(a.y - b.y) < 24 * u) }));
  }
  return { streets: out, near };
}
