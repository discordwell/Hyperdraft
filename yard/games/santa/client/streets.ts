// The streets of the map: from each front door to each that can be gone to from it, and none besides. (the owner, 2026-12-25: "we need to make it
// visually much more clear which houses go to which ones") A street leaves a door to the right along the house's front, climbs or falls in the gap
// between two columns, and comes to the next door from its left: so a fork and a joining show by themselves which way they lead, as points on a
// railway do, and none runs behind a house. The village's are trodden and a little crooked, the suburb's are bent, the city's are straight.

import type { Box } from "./board.ts";
import { rnd } from "./ink.tsx";
import type { Area } from "./town.ts";

export type Pt = readonly [number, number];
export type Street = { readonly from: string; readonly to: string; readonly points: readonly Pt[]; readonly d: string };
/** What stands at one end of a street: the middle of its front, on the street, and how far its house reaches to each side. */
export type Door = { readonly id: string; readonly x: number; readonly y: number; readonly half: number };

const n1 = (n: number): number => Math.round(n * 10) / 10;
const STEPS = 22;

const away = ([x, y]: Pt, b: Box): number => { const dx = Math.max(b.x - x, 0, x - b.x - b.w), dy = Math.max(b.y - y, 0, y - b.y - b.h); return dx + dy > 0 ? Math.hypot(dx, dy) : -Math.min(x - b.x, b.x + b.w - x, y - b.y, b.y + b.h - y); };
const nearest = ([x, y]: Pt, line: readonly Pt[]): number => line.reduce((n, [a, b]) => Math.min(n, (a - x) ** 2 + (b - y) ** 2), Infinity) ** 0.5;

/** Along the front of `a` to `out`, over to `in_`, and along the front of `b`. */
function way(area: Area, a: Door, b: Door, out: number, in_: number, k: number): readonly Pt[] {
  if (Math.abs(a.y - b.y) < 1) return Array.from({ length: STEPS }, (_, i) => [a.x + ((b.x - a.x) * i) / (STEPS - 1), a.y] as const);
  const over: Pt[] = [], n = STEPS - 6, dx = in_ - out;
  for (let i = 0; i <= n; i++) {
    const t = i / n, r = 1 - t;
    over.push(area === "city" ? [out + dx * t, a.y + (b.y - a.y) * t] : [r ** 3 * out + 3 * r * r * t * (out + dx * k) + 3 * r * t * t * (in_ - dx * k) + t ** 3 * in_, (r ** 3 + 3 * r * r * t) * a.y + (3 * r * t * t + t ** 3) * b.y]);
  }
  return [[a.x, a.y], [(a.x + out) / 2, a.y], ...over, [(b.x + in_) / 2, b.y], [b.x, b.y]];
}

/** To the act's last house all go by one avenue, at `x`: along the front of `a`, up or down the avenue, and along the front of `b`. */
function avenue(area: Area, a: Door, b: Door, x: number, round: number): readonly Pt[] {
  const s = Math.sign(b.y - a.y), bend = (from: Pt, by: Pt, to: Pt): readonly Pt[] => (area === "city" ? [by] : [0, 0.25, 0.5, 0.75, 1].map((t): Pt => [from[0] * (1 - t) ** 2 + 2 * by[0] * t * (1 - t) + to[0] * t * t, from[1] * (1 - t) ** 2 + 2 * by[1] * t * (1 - t) + to[1] * t * t]));
  return [[a.x, a.y], [(a.x + x - round) / 2, a.y], ...bend([x - round, a.y], [x, a.y], [x, a.y + s * round]), [x, (a.y + b.y) / 2], ...bend([x, b.y - s * round], [x, b.y], [x + round, b.y]), [(b.x + x + round) / 2, b.y], [b.x, b.y]];
}

/** The line through these points, as a path: smooth, or with corners cut off a little in the city. */
export function lineOf(area: Area, points: readonly Pt[], round: number): string {
  if (area === "city") {
    // Only its corners count.
    const turn = points.filter((p, i) => { const q = points[i - 1], r = points[i + 1]; return q === undefined || r === undefined || Math.abs((p[0] - q[0]) * (r[1] - q[1]) - (p[1] - q[1]) * (r[0] - q[0])) > 1; });
    return turn.reduce((d, p, i) => {
      const q = turn[i - 1], r = turn[i + 1];
      if (q === undefined) return `M${n1(p[0])} ${n1(p[1])}`;
      if (r === undefined) return `${d}L${n1(p[0])} ${n1(p[1])}`;
      const cut = (to: Pt): Pt => { const l = Math.hypot(to[0] - p[0], to[1] - p[1]), c = Math.min(round, l / 2) / (l || 1); return [p[0] + (to[0] - p[0]) * c, p[1] + (to[1] - p[1]) * c]; }, [ax, ay] = cut(q), [bx, by] = cut(r);
      return `${d}L${n1(ax)} ${n1(ay)}Q${n1(p[0])} ${n1(p[1])} ${n1(bx)} ${n1(by)}`;
    }, "");
  }
  return points.reduce((d, p, i) => {
    if (i === 0) return `M${n1(p[0])} ${n1(p[1])}`;
    const a = points[i - 2] ?? points[i - 1]!, b = points[i - 1]!, c = points[i + 1] ?? p;
    return `${d}C${n1(b[0] + (p[0] - a[0]) / 6)} ${n1(b[1] + (p[1] - a[1]) / 6)} ${n1(p[0] - (c[0] - b[0]) / 6)} ${n1(p[1] - (c[1] - b[1]) / 6)} ${n1(p[0])} ${n1(p[1])}`;
  }, "");
}

/** Every way of `paths` as a street `wide` px wide: of all the courses one can take, the one that keeps clear of the houses and of the other streets. */
export function layStreets(area: Area, paths: readonly (readonly [Door, Door])[], houses: readonly Box[], wide: number, u: number, seed: string, last: { readonly id: string; readonly by: number } | null): readonly Street[] {
  const laid: { readonly from: string; readonly to: string; readonly points: readonly Pt[] }[] = [];
  // Bent ones the flattest first, and the steep find their way round them; straight ones the longest first, and the short run along with them.
  const rise = ([a, b]: readonly [Door, Door]): number => Math.abs(a.y - b.y) * (area === "city" ? -1 : 1);
  for (const [a, b] of [...paths].sort((p, q) => rise(p) - rise(q))) {
    const span = b.x - a.x, dy = b.y - a.y, near = houses.filter((h) => h.x < b.x + b.half + wide && h.x + h.w > a.x - wide && h.y < Math.max(a.y, b.y) + wide && h.y + h.h > Math.min(a.y, b.y) - wide);
    const beside = laid.filter((s) => { const p = s.points[0]!, q = s.points.at(-1)!; return p[0] < b.x && q[0] > a.x && Math.min(p[1], q[1]) < Math.max(a.y, b.y) + 2 * wide && Math.max(p[1], q[1]) > Math.min(a.y, b.y) - 2 * wide; });
    if (b.id === last?.id && Math.abs(dy) > 60 * u) { laid.push({ from: a.id, to: b.id, points: avenue(area, a, b, last.by, 26 * u) }); continue; }
    let best = way(area, a, b, a.x + 0.3 * span, b.x - 0.3 * span, 0.5), least = Infinity;
    const outs = Math.abs(dy) < 1 ? [0] : [0.04, 0.12, 0.2, 0.28, 0.36, 0.44, 0.5], ins = Math.abs(dy) < 1 ? [0] : [0.04, 0.12, 0.2, 0.28, 0.36, 0.44, 0.5];
    // In the city they climb at a few slopes and no others, so that two that begin or end together lie on one another.
    for (const o of outs) for (const i of area === "city" && Math.abs(dy) > wide * 2.2 ? [0.5, 0.42, 0.35, 0.29, 0.24, 0.19, 0.14, 0.09].map((slope) => 1 - o - (slope * Math.abs(dy)) / span) : ins) for (const k of area === "city" ? [0] : [0.36, 0.5, 0.7]) {
      if (i < 0 || i > 0.56 || o + i > 0.86) continue;
      const line = way(area, a, b, a.x + o * span, b.x - i * span, k);
      let bad = Math.abs(dy) < 1 ? 0 : area === "city" ? Math.abs((span * (1 - o - i)) / Math.abs(dy) - 0.5) * 30 : (o + i) * 46 + Math.max(0, 0.3 - (span * (1 - o - i)) / Math.abs(dy)) * 160;
      for (const p of line) {
        for (const h of near) bad += Math.max(0, wide * 0.5 + 3 * u - away(p, h)) ** 2 * 0.6;
        // Two that have nothing to do with one another keep apart; two of one door part soon, and two to one door join and do not run side by side.
        for (const s of beside) { const d = nearest(p, s.points); bad += s.from === a.id || s.to === b.id ? (d > 5 * u && d < wide * 1.35 ? 0.9 : 0) : Math.max(0, wide * 1.4 - d) ** 2 * 0.5; }
        if (bad >= least) break;
      }
      if (bad < least) { least = bad; best = line; }
    }
    laid.push({ from: a.id, to: b.id, points: best });
  }
  return laid.map((s) => {
    // Trodden, it goes a hand's breadth to this side and that, but at a door it is where all the others are.
    const points = area !== "village" ? s.points : s.points.map(([x, y], i): Pt => { const e = Math.min(1, Math.min(i, s.points.length - 1 - i) / 5), t = `${seed}${s.from}${s.to}`; return [x + Math.sin(i * 0.9 + rnd(t, 1) * 6) * 1.5 * u * e, y + Math.sin(i * 0.7 + rnd(t, 2) * 6) * 2.6 * u * e]; });
    return { ...s, points, d: lineOf(area, points, 9 * u) };
  });
}
