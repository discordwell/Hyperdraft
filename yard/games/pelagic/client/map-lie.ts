// Where the stops of an act's map lie on its slope, and how the currents between them run (client/map.tsx draws both).
// Every run has its own, always the same for one run: it is made from the act and the map's ways, and from nothing that
// changes on the way down. The rows go down the slope, no current runs over a stop it does not lead to, and every one of
// them runs down.

import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { HIGH, footAt, wideFor } from "../skin/foot-at.ts";
import { sequence } from "../skin/palette.ts";

export type Point = { readonly x: number; readonly y: number };
/** A current: from its first point to its last, bent by the two between them (a cubic's). */
export type Way = readonly [Point, Point, Point, Point];
/** The room there is, in the px of the map's box: how large a stop's picture stands in it, and where the last stop, the act's boss, is. */
export type Ground = { readonly w: number; readonly h: number; readonly picture: { readonly w: number; readonly h: number }; /** How far from a stop's middle a current keeps that does not lead to it, of its picture. */ readonly clear: readonly [across: number, down: number]; /** How far a stop lies from the next on its way, if there is room, of its picture; on a desk her health hangs between them. */ readonly apart: readonly [across: number, down: number]; readonly boss: Point & { readonly rx: number; readonly ry: number }; /** How far down the first row and the last but one before the boss lie, and in the last the stop farthest from him, which lies lowest, so that its current runs under the others. */ readonly from: number; readonly to: number; readonly low: number; /** The room at each side, for the first row and for the last. */ readonly sides: readonly [first: readonly [number, number], last: readonly [number, number]] };
export type Lie = { readonly at: (id: string) => Point; readonly way: (from: string, to: string) => Way };

const seedOf = (text: string): number => [...text].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

/** A place on a current, `t` of the way down it. */
export const along = ([a, b, c, d]: Way, t: number): Point => {
  const u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t;
  return { x: p * a.x + q * b.x + r * c.x + s * d.x, y: p * a.y + q * b.y + r * c.y + s * d.y };
};
const SAMPLES = [0.1, 0.2, 0.29, 0.36, 0.43, 0.5, 0.57, 0.64, 0.71, 0.8, 0.9] as const;

/** It pours down off the one, runs along, and pours down on the next, and never runs up: `bend` is how far it is carried out on the way, `fall` how much of its way down it has behind it before it runs along. */
export const bent = (a: Point, b: Point, bend = 0, fall = 0.72): Way => {
  const dx = b.x - a.x, dy = b.y - a.y;
  return [a, { x: a.x + dx * 0.1 + bend, y: a.y + dy * fall }, { x: b.x - dx * 0.16 + bend * 0.5, y: a.y + dy * (fall - 0.36) }, b];
};

/** A current as the sums below take it: its points one after another, and the room they take. */
type Line = { readonly p: Float64Array; x0: number; x1: number; y0: number; y1: number };
const POINTS = SAMPLES.length + 2;
const lined = (l: Line, w: Way): void => {
  const { p } = l;
  l.x0 = l.y0 = Infinity;
  l.x1 = l.y1 = -Infinity;
  for (let i = 0; i < POINTS; i++) {
    const { x, y } = i === 0 ? w[0] : i === POINTS - 1 ? w[3] : along(w, SAMPLES[i - 1]!);
    p[2 * i] = x;
    p[2 * i + 1] = y;
    l.x0 = Math.min(l.x0, x); l.x1 = Math.max(l.x1, x);
    l.y0 = Math.min(l.y0, y); l.y1 = Math.max(l.y1, y);
  }
};
const crosses = (l: Line, m: Line): boolean => {
  if (l.x1 < m.x0 || m.x1 < l.x0 || l.y1 < m.y0 || m.y1 < l.y0) return false;
  const p = l.p, q = m.p;
  for (let i = 2; i < 2 * POINTS; i += 2) {
    const ax = p[i - 2]!, ay = p[i - 1]!, bx = p[i]!, by = p[i + 1]!, lo = Math.min(ax, bx), hi = Math.max(ax, bx);
    if (hi < m.x0 || lo > m.x1 || by < m.y0 || ay > m.y1) continue;
    for (let j = 2; j < 2 * POINTS; j += 2) {
      const cx = q[j - 2]!, cy = q[j - 1]!, dx = q[j]!, dy = q[j + 1]!;
      // Every current runs down, so the first point of a piece is its highest.
      if (dy < ay || cy > by || Math.max(cx, dx) < lo || Math.min(cx, dx) > hi) continue;
      const c = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax), d = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax);
      const a = (dx - cx) * (ay - cy) - (dy - cy) * (ax - cx), b = (dx - cx) * (by - cy) - (dy - cy) * (bx - cx);
      if (c * d < 0 && a * b < 0) return true;
    }
  }
  return false;
};

const made = new Map<string, Lie>();

export function lieOf(map: MapFacts, act: number, g: Ground): Lie {
  const name = `${act} ${map.paths.map((p) => p.join(">")).join(" ")} ${JSON.stringify(g)}`;
  const known = made.get(name);
  if (known !== undefined) return known;
  const seed = seedOf(`${act} ${map.paths.map((p) => p.join(">")).join(" ")}`);
  // One that will not come right is begun again from elsewhere, and the best of them stays.
  let lie = laid(map, seed, g);
  for (let i = 1; i < 12 && lie.over > 0; i++) {
    const other = laid(map, seed + i, g);
    if (other.over < lie.over) lie = other;
  }
  if (made.size > 12) made.clear();
  made.set(name, lie);
  return lie;
}

/** `over`: how much of it still lies wrong, a current over a stop or a stop on another. */
function laid(map: MapFacts, seed: number, g: Ground): Lie & { readonly over: number } {
  const r = sequence(seed);
  for (let i = 0; i < 4; i++) r();
  const rows = Math.max(1, ...map.stops.map((s) => s.row ?? 0)), gap = (g.to - g.from) / Math.max(1, rows - 2);
  const n = map.stops.length, index = new Map(map.stops.map((s, i) => [s.id, i]));
  const row = map.stops.map((s) => s.row ?? 0), last = row.map((x) => x === rows);
  const span = (k: number): readonly [number, number] => { const t = Math.min(1, k / Math.max(1, rows - 1)); return [g.sides[0][0] + (g.sides[1][0] - g.sides[0][0]) * t, g.sides[0][1] + (g.sides[1][1] - g.sides[0][1]) * t]; };
  const { w: W, h: H } = g.picture;
  /** How far down each stop may lie, at the least and at the most. */
  const down = map.stops.map((s, i): readonly [number, number] => {
    const k = row[i]!, y = g.from + gap * k;
    if (k < rows - 1) return [Math.max(g.from - 6, y - gap * 0.42), Math.min(g.to + gap * 0.2, y + gap * 0.42)];
    const mates = map.stops.filter((x) => x.row === s.row).length, low = g.low - (Math.min(0.7 * H, (1.16 * H) / Math.max(1, mates - 1)) * (s.col ?? 0));
    return [low - 3, low + 3];
  });
  const at: Point[] = map.stops.map((s, i) => {
    if (last[i]) return { x: g.boss.x, y: g.boss.y };
    const mates = map.stops.filter((x) => x.row === s.row).sort((a, b) => (a.col ?? 0) - (b.col ?? 0)), [x0, x1] = span(row[i]!), k = mates.indexOf(s);
    return { x: x0 + ((x1 - x0) * (k + 0.5 + 0.5 * (r() - 0.5))) / mates.length, y: down[i]![0] + (down[i]![1] - down[i]![0]) * (0.3 + 0.4 * r()) };
  });
  const ways = map.paths.flatMap(([a, b]) => (index.has(a) && index.has(b) ? [{ a: index.get(a)!, b: index.get(b)!, bend: (r() - 0.5) * 0.9 * W, fall: 0.72 }] : []));
  const mine = at.map((_, i) => ways.flatMap((w, k) => (w.a === i || w.b === i ? [k] : [])));
  const runs: Way[] = [], lines = ways.map((): Line => ({ p: new Float64Array(2 * POINTS), x0: 0, x1: 0, y0: 0, y1: 0 }));
  // The currents to the boss end at the edge of his dark, each on the side it comes from.
  const ends = (w: { readonly a: number; readonly b: number }): Point => (last[w.b] ? { x: g.boss.x + Math.max(-0.66, Math.min(0.5, (at[w.a]!.x - g.boss.x) / (3 * g.boss.rx))) * g.boss.rx, y: Math.max(g.boss.y - 0.3 * g.boss.ry, at[w.a]!.y + 4) } : at[w.b]!);
  const draw = (k: number): void => {
    const w = ways[k]!;
    runs[k] = bent(at[w.a]!, ends(w), w.bend, w.fall);
    lined(lines[k]!, runs[k]!);
  };
  ways.forEach((_, k) => draw(k));
  /** How badly a current runs into a stop it does not lead to. */
  const over = (k: number, i: number): number => {
    const w = ways[k]!;
    if (w.a === i || w.b === i) return 0;
    const rx = last[i] ? g.boss.rx : g.clear[0] * W, ry = last[i] ? g.boss.ry : (last[w.b] ? 0.5 : g.clear[1]) * H, p = at[i]!, l = lines[k]!;
    if (l.x1 < p.x - rx || l.x0 > p.x + rx || l.y1 < p.y - ry || l.y0 > p.y + ry) return 0;
    let sum = 0;
    for (let j = 0; j < 2 * POINTS; j += 2) {
      const u = (l.p[j]! - p.x) / rx, v = (l.p[j + 1]! - p.y) / ry, d = u * u + v * v;
      if (d < 1) sum += 5 + 34 * (1 - Math.sqrt(d));
    }
    return sum;
  };
  /** What is wrong with where stop `i` is and with the currents `ks`. */
  const wrong = (i: number | null, ks: readonly number[]): number => {
    let sum = 0;
    if (i !== null) {
      const p = at[i]!, [x0, x1] = span(row[i]!);
      sum += 0.3 * (Math.max(0, x0 - p.x) + Math.max(0, p.x - x1)) ;
      for (let j = 0; j < n; j++) {
        if (j === i) continue;
        const q = at[j]!, far = last[j] ? Math.hypot((p.x - q.x) / (g.boss.rx + W / 2), (p.y - q.y) / (g.boss.ry + H / 2)) : Math.hypot((p.x - q.x) / (1.16 * W), (p.y - q.y) / (1.08 * H));
        if (far < 1) sum += 4 + 40 * (1 - far);
      }
      for (let k = 0; k < ways.length; k++) if (!ks.includes(k)) sum += over(k, i);
    }
    for (const k of ks) {
      const w = ways[k]!, a = at[w.a]!, b = at[w.b]!;
      for (let j = 0; j < n; j++) sum += over(k, j);
      // Far enough apart for the current between them to be seen.
      const far = Math.hypot((b.x - a.x) / (g.apart[0] * W), (b.y - a.y) / (g.apart[1] * H));
      if (far < 1) sum += 2 + 16 * (1 - far);
      if (b.y - a.y < 0.5 * gap) sum += 10 + (0.5 * gap - (b.y - a.y)) * 0.6;
      sum += last[w.b] ? 0 : Math.max(0, Math.abs(b.x - a.x) / W - 2.7) * 1.2;
      for (let m = 0; m < ways.length; m++) {
        if (m === k) continue;
        const v = ways[m]!;
        if (v.a === w.a || v.b === w.b || v.a === w.b || v.b === w.a) continue;
        if (crosses(lines[k]!, lines[m]!)) sum += 7;
      }
    }
    return sum;
  };
  const free = at.flatMap((_, i) => (last[i] ? [] : [i]));
  /**
   * How many currents run over a stop, and how many stops lie on another. Regression (a player by finger, 2026-12-28): the den lay on the Mouth, for
   * only the currents were counted, and the moving about ended there (22 of 360 maps on a phone, none now).
   */
  const amiss = (): number => {
    let sum = 0;
    for (const [t, i] of free.entries()) for (const j of free.slice(t + 1)) if (Math.hypot((at[i]!.x - at[j]!.x) / (1.16 * W), (at[i]!.y - at[j]!.y) / (1.08 * H)) < 0.87) sum++;
    for (let k = 0; k < ways.length; k++) for (let i = 0; i < n; i++) if (over(k, i) > 8) sum++;
    return sum;
  };
  // What lies badly is moved a little, over and over, less each round, till nothing does.
  const ROUNDS = 60;
  for (let t = 0; t < ROUNDS; t++) {
    const cool = 1 - t / ROUNDS, heat = 2.2 * cool * cool, reach = 0.25 + cool;
    let bad = 0;
    for (const i of free) {
      let before = wrong(i, mine[i]!);
      if (before < 1) continue;
      bad++;
      const [x0, x1] = span(row[i]!), [y0, y1] = down[i]!;
      for (let k = 0; k < 3 && before >= 1; k++) {
        const was = at[i]!;
        at[i] = { x: Math.max(x0, Math.min(x1, was.x + (r() - 0.5) * 2.2 * W * reach)), y: Math.max(y0, Math.min(y1, was.y + (r() - 0.5) * gap * reach)) };
        mine[i]!.forEach(draw);
        const now = wrong(i, mine[i]!);
        if (now > before + heat * r()) { at[i] = was; mine[i]!.forEach(draw); } else before = now;
      }
    }
    for (const [k, w] of ways.entries()) {
      const before = wrong(null, [k]), { bend, fall } = w;
      if (before < 1) continue;
      bad++;
      w.bend = (r() - 0.5) * 1.5 * W;
      w.fall = 0.42 + 0.56 * r();
      draw(k);
      if (wrong(null, [k]) > before) { Object.assign(w, { bend, fall }); draw(k); }
    }
    if (bad === 0 || (t > 20 && t % 6 === 0 && amiss() === 0)) break;
  }
  const middle = { x: g.w / 2, y: g.h / 2 };
  const found = new Map(ways.map((w, k) => [`${map.stops[w.a]!.id}>${map.stops[w.b]!.id}`, runs[k]!]));
  const place = (id: string): Point => at[index.get(id) ?? -1] ?? middle;
  return { over: amiss(), at: place, way: (a, b) => found.get(`${a}>${b}`) ?? bent(place(a), place(b), 0) };
}

// ---- the map in its box ---------------------------------------------------------------------------------------------------

type Size = { readonly w: number; readonly h: number };
/** Where a map is laid: over a desk's whole page, or down a phone's. */
export type Laid = "desk" | "phone";

/** The boss in a slope's drawing `w` by `h`: his middle and how far his dark reaches. */
const bossIn = ({ w, h }: Size): Ground["boss"] => {
  const wide = wideFor(w, h), { x, y, k } = footAt(wide);
  return { x: (x * w) / wide, y: (y * h) / HIGH, rx: (190 * k * w) / wide, ry: (95 * k * h) / HIGH };
};
const ground = (w: number, h: number, more: Omit<Ground, "w" | "h" | "boss">): Ground => ({ w, h, boss: bossIn({ w, h }), ...more });
/** The size each is laid out in once; a page of another size has the same map, stretched. The left edge is left free for the line that hangs there. A phone's first stops stand under the run's signs (frame.ts `cornerRoom`), which covered the third of them. */
const GROUNDS: Readonly<Record<Laid, Ground>> = {
  desk: ground(1728, 900, { picture: { w: 100, h: 69 }, clear: [0.7, 0.74], apart: [1.4, 1.9], from: 66, to: 640, low: 750, sides: [[160, 1230], [300, 1090]] }),
  phone: ground(820, 900, { picture: { w: 88, h: 62 }, clear: [0.64, 0.64], apart: [1.3, 1.5], from: 82, to: 648, low: 730, sides: [[112, 770], [112, 520]] }),
};
/** How high a map is drawn that scrolls. */
export const highOf = (laid: Laid): number => GROUNDS[laid].h;

/** A map laid in its box, in the box's px. */
export type Chart = Size & { readonly tap: number; readonly picture: Size; readonly boss: Ground["boss"]; readonly at: (id: string) => Point; readonly way: (from: string, to: string) => Way };
export function chartOf(map: MapFacts, act: number, box: Size, laid: Laid): Chart {
  const g = GROUNDS[laid], lie = lieOf(map, act, g), boss = bossIn(box);
  const sx = box.w / g.w, sy = box.h / g.h, k = Math.max(0.7, Math.min(1.12, sx, sy * 1.06));
  const last = new Set(map.stops.filter((s) => s.kind === "last").map((s) => s.id));
  const to = (p: Point): Point => ({ x: p.x * sx, y: p.y * sy }), off = { x: boss.x - g.boss.x * sx, y: boss.y - g.boss.y * sy };
  return {
    ...box, boss,
    tap: laid === "desk" ? Math.max(PHONE.tap, 58 * k) : PHONE.tap,
    picture: { w: g.picture.w * k, h: g.picture.w * k * 0.75 },
    at: (id) => (last.has(id) ? { x: boss.x, y: boss.y } : to(lie.at(id))),
    way: (a, b) => {
      const w = lie.way(a, b), [p, q, r, s] = [to(w[0]), to(w[1]), to(w[2]), to(w[3])];
      return last.has(b) ? [p, q, { x: r.x + 0.6 * off.x, y: r.y + 0.6 * off.y }, { x: s.x + off.x, y: s.y + off.y }] : [p, q, r, s];
    },
  };
}

/** How much of two boxes lies on each other, each by its middle, in px of area. */
const shared = (p: Point, a: Size, q: Point, b: Size): number => Math.max(0, (a.w + b.w) / 2 - Math.abs(p.x - q.x)) * Math.max(0, (a.h + b.h) / 2 - Math.abs(p.y - q.y));

/**
 * Where she waits before an act's first stop, `wide` px wide: by the stops she may go to and over none of them, clear of
 * those further down where there is room. Regression (the lead, 2026-12-23): she hung in the middle between the first two,
 * and where they lay 108 px apart she and her health hid both.
 */
export function waitsAt(map: MapFacts, chart: Chart, first: readonly string[], wide: number): Point {
  const near = first.map(chart.at), others = map.stops.filter((s) => !first.includes(s.id)).map((s) => chart.at(s.id));
  const her = { w: wide, h: 0.9 * wide };
  const y = Math.max(0.45 * wide, Math.min(...near.map((p) => p.y)) - 6);
  const from = Math.max(0.07 * chart.w + wide / 2, Math.min(...near.map((p) => p.x)) - 1.5 * wide), to = Math.min(chart.w - wide / 2, Math.max(...near.map((p) => p.x)) + 1.5 * wide);
  const cost = (x: number): number => {
    const over = (ps: readonly Point[]): number => ps.reduce((n, p) => n + shared({ x, y }, her, p, chart.picture), 0);
    return 4 * over(near) + over(others) + near.reduce((n, p) => n + Math.abs(p.x - x), 0) / near.length;
  };
  const places = Array.from({ length: Math.max(1, Math.floor((to - from) / 4) + 1) }, (_, i) => from + 4 * i);
  return { x: places.reduce((best, x) => (cost(x) < cost(best) ? x : best)), y };
}
