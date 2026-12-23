// Where the ships lie that wait at a stop of the chart: beside its badge, clear of every way, of every stroke of a day,
// of the other stops and of one another (asked for so, 2026-12-23).

import type { At, Laid } from "./orbit.ts";
import { daysOn } from "./orbit.ts";

/** Where some ships lie: `n` of them, `wide` each, round the badge at `at`, whose outer edge is `edge` from its middle. */
export type Host = { readonly id: string; readonly at: At; readonly edge: number; readonly n: number; readonly wide: number };
export type Rect = { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number };
/** What stands on the chart besides. `page`: where ships can lie at all, `not`: what lies over the page there. */
export type Sea = { readonly stops: readonly { readonly id: string; readonly at: At; readonly edge: number }[]; readonly ways: readonly Laid[]; readonly page: Rect; readonly not: readonly Rect[]; /** The size of the page's drawing: 1 on a desk. */ readonly scale: number };
/** Where each ship of a stop has its middle, and how wide each is. */
export type Moored = { readonly wide: number; readonly at: readonly At[] };

/** What a painting of a ship fills of its width: they are all long and low. */
export const HULL = { w: 0.95, h: 0.5 };
/** Half a stroke of a day, lit. */
export const STROKE = 10;

type Box = Rect;
const boxOf = (c: At, wide: number): Box => ({ x0: c.x - (wide * HULL.w) / 2, x1: c.x + (wide * HULL.w) / 2, y0: c.y - (wide * HULL.h) / 2, y1: c.y + (wide * HULL.h) / 2 });
const meets = (a: Box, b: Rect, room: number): boolean => a.x0 - room < b.x1 && a.x1 + room > b.x0 && a.y0 - room < b.y1 && a.y1 + room > b.y0;
const holds = (b: Box, p: At, room: number): boolean => p.x > b.x0 - room && p.x < b.x1 + room && p.y > b.y0 - room && p.y < b.y1 + room;
const gap = (b: Box, p: At): number => Math.hypot(Math.max(b.x0 - p.x, 0, p.x - b.x1), Math.max(b.y0 - p.y, 0, p.y - b.y1));

/** Every point of the ways and of their strokes, near enough to one another that no ship fits between two. */
export function inkOf(ways: readonly Laid[], scale: number): At[] {
  const along = (a: At, b: At): At[] => {
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 5));
    return Array.from({ length: n + 1 }, (_, i) => ({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n }));
  };
  const long = STROKE * scale;
  return ways.flatMap((w) => [
    ...w.fall.points.flatMap((p, i, all) => (i === 0 ? [] : along(all[i - 1] as At, p))),
    ...daysOn(w).flatMap(({ p, across: q }) => along({ x: p.x - q.x * long, y: p.y - q.y * long }, { x: p.x + q.x * long, y: p.y + q.y * long })),
  ]);
}

/** The ways `n` ships can lie to one another, about their middle: `a` from one to the next beside it, `b` to the next under it. */
function groups(n: number, a: number, b: number): readonly (readonly At[])[] {
  const line = (x: number, y: number): At[] => Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * x, y: (i - (n - 1) / 2) * y }));
  if (n === 1) return [line(0, 0)];
  const top = Math.ceil(n / 2);
  const rows = (first: number): At[] => Array.from({ length: n }, (_, i) => (i < first ? { x: (i - (first - 1) / 2) * a, y: -b / 2 } : { x: (i - first - (n - first - 1) / 2) * a, y: b / 2 }));
  return [line(a, 0), ...(n > 2 ? [rows(top), rows(n - top)] : []), line(a * 0.5, b), line(-a * 0.5, b), line(0, b)];
}

const TURNS = 24;
/** Where the ships of every stop lie. The largest look for their place first. */
export function moor(hosts: readonly Host[], { stops, ways, page, not, scale }: Sea): ReadonlyMap<string, Moored> {
  const ink = inkOf(ways, scale);
  const lying: Box[] = [];
  const out = new Map<string, Moored>();
  const room = { ink: 5 * scale, ship: 5 * scale, stop: 7 * scale };
  for (const host of [...hosts].sort((a, b) => b.wide * b.n - a.wide * a.n || (a.id < b.id ? -1 : 1))) {
    const { at, edge, n } = host;
    let least = Infinity;
    let best: Moored = { wide: host.wide, at: [] };
    for (const small of [1, 0.88, 0.76, 0.66]) {
      const wide = host.wide * small;
      const near = ink.filter((p) => Math.hypot(p.x - at.x, p.y - at.y) < edge + 90 * scale + wide * n);
      for (const [order, group] of groups(n, wide * HULL.w + 6 * scale, wide * HULL.h + 6 * scale).entries()) {
        for (let k = 0; k < TURNS; k++) {
          const angle = (k / TURNS) * 2 * Math.PI, u = { x: Math.cos(angle), y: Math.sin(angle) };
          const put = (d: number): At[] => group.map((g) => ({ x: at.x + u.x * d + g.x, y: at.y + u.y * d + g.y }));
          let d = edge;
          while (put(d).some((c) => gap(boxOf(c, wide), at) < edge + room.stop)) d += 3 * scale;
          for (let step = 0; step < 6; step++) {
            const centres = put(d + step * 7 * scale);
            // Straight under its stop is where a ship is looked for first.
            const likes = (1 - small) * 150 + step * 7 + order * 3 + (1 - u.y) * 9 + centres.reduce((sum, c) => sum + Math.hypot(c.x - at.x, c.y - at.y), 0) / n / scale / 4;
            if (likes >= least) continue;
            const boxes = centres.map((c) => boxOf(c, wide));
            const hits = boxes.reduce((sum, b) => sum
              + near.filter((p) => holds(b, p, room.ink)).length
              + lying.filter((o) => meets(b, o, room.ship)).length * 30
              + stops.filter((s) => gap(b, s.at) < s.edge + room.stop).length * 30
              // It would be taken for a ship of that stop.
              + stops.filter((s) => s.id !== host.id && gap(b, s.at) - s.edge < gap(b, at) - edge).length * 12
              + not.filter((o) => meets(b, o, 4 * scale)).length * 30
              + (b.x0 < page.x0 || b.x1 > page.x1 || b.y0 < page.y0 || b.y1 > page.y1 ? 40 : 0), 0);
            const cost = likes + hits * 200;
            if (cost < least) [least, best] = [cost, { wide, at: centres }];
          }
        }
      }
    }
    out.set(host.id, best);
    lying.push(...best.at.map((c) => boxOf(c, best.wide)));
  }
  return out;
}
