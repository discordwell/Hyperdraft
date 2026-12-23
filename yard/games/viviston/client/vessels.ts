// The ways of the chart as vessels: they leave a stop along the line everything flows in, part from one another, and end in
// the next. How thick one is says what it is to her now.

import type { At, Between, Laid, Room } from "./orbit.ts";
import { dealt } from "./shapes.ts";

/**
 * What a way is to her: she came along it; one press takes her along it; not yet; or nothing is left at either end of it.
 * `lit`: the way to the stop that is pointed at, `later`: what of it lies beyond a stop she has to make first.
 */
export type Flow = "gone" | "open" | "next" | "been" | "later" | "lit";
/** Half as thick as each is, in the page's own pixels. */
const THICK: Readonly<Record<Flow, number>> = { gone: 0.45, open: 1.3, next: 4.6, been: 2.6, later: 4.4, lit: 6.4 };

const STEPS = 40;
const dist = (p: At, q: At): number => Math.hypot(p.x - q.x, p.y - q.y);
const f = (n: number): string => n.toFixed(1);
const line = (points: readonly At[]): string => points.map((p) => `${f(p.x)} ${f(p.y)}`).join("L");

/** From `a` to `b`. `flow`: how far it leaves and ends along the line from left to right; 0 is straight. */
function curve(a: At, b: At, flow: number): At[] {
  if (a.x > b.x) return curve(b, a, flow).reverse();
  const long = dist(a, b) || 1;
  const [ux, uy] = [(b.x - a.x) / long, (b.y - a.y) / long];
  // One that goes nearly straight up or down only leans a little.
  const k = flow * (0.3 + 0.7 * ux);
  const [hx, hy] = [ux + (1 - ux) * k, uy * (1 - k)];
  const h = (long * (0.26 + 0.2 * ux)) / (Math.hypot(hx, hy) || 1);
  const [p, q] = [{ x: a.x + hx * h, y: a.y + hy * h }, { x: b.x - hx * h, y: b.y - hy * h }];
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = i / STEPS, s = 1 - t;
    const [A, B, C, D] = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
    return { x: A * a.x + B * p.x + C * q.x + D * b.x, y: A * a.y + B * p.y + C * q.y + D * b.y };
  });
}

/** Every way of a chart, as round as it can be without coming so near to another, or to a stop it does not go to, that it could be taken for it: straight, no two cross and none touches a stop (`rules/chart.ts`). */
export function grow(stops: ReadonlyMap<string, At>, ways: readonly Between[], room: Room): Laid[] {
  const spot = (id: string): At => stops.get(id) ?? { x: 0, y: 0 };
  const flows = ways.map(() => 1);
  const lines = ways.map((w) => curve(spot(w.a), spot(w.b), 1));
  for (let round = 0; round < 16; round++) {
    const less = new Set<number>();
    ways.forEach((w, i) => {
      const points = lines[i] as At[];
      for (const [id, at] of stops) if (id !== w.a && id !== w.b && points.some((p) => dist(p, at) < room.clear)) less.add(i);
      for (let j = i + 1; j < ways.length; j++) {
        const v = ways[j] as Between;
        const shared = [w.a, w.b].filter((id) => id === v.a || id === v.b).map(spot);
        const free = (p: At): boolean => shared.every((s) => dist(p, s) > room.near);
        const others = (lines[j] as At[]).filter(free);
        if (points.some((p) => free(p) && others.some((q) => dist(p, q) < room.apart))) { less.add(i); less.add(j); }
      }
    });
    if (less.size === 0) break;
    for (const i of less) {
      const w = ways[i] as Between;
      flows[i] = round > 11 ? 0 : (flows[i] as number) * 0.76;
      lines[i] = curve(spot(w.a), spot(w.b), flows[i] as number);
    }
  }
  return ways.map((w, i) => {
    const points = lines[i] as At[];
    const along = points.reduce<number[]>((all, p, k) => [...all, k === 0 ? 0 : (all[k - 1] as number) + dist(p, points[k - 1] as At)], []);
    const all = along[STEPS] as number;
    return {
      ...w, fall: {
        d: `M${line(points)}`, points,
        at(t) {
          const want = Math.max(0, Math.min(1, t)) * all;
          let k = 1;
          while (k < STEPS && (along[k] as number) < want) k++;
          const [p, q, s0, s1] = [points[k - 1] as At, points[k] as At, along[k - 1] as number, along[k] as number];
          const m = (want - s0) / (s1 - s0 || 1), l = dist(p, q) || 1;
          return { p: { x: p.x + (q.x - p.x) * m, y: p.y + (q.y - p.y) * m }, across: { x: -(q.y - p.y) / l, y: (q.x - p.x) / l } };
        },
      },
    };
  });
}

/** Where the light comes from on this chart: from the left and above. */
const SUN: At = { x: -0.5, y: -0.866 };
export type Vessel = { readonly body: string; readonly shade: string; readonly light: string; readonly half: number };
/** One way as thick as it is now, wider where it joins: all of it, the side away from the light, and the line along the side towards it. */
export function vessel(points: readonly At[], flow: Flow, scale = 1): Vessel {
  const half = THICK[flow] * scale;
  const n = points.length - 1;
  const along = points.reduce<number[]>((all, p, i) => [...all, i === 0 ? 0 : (all[i - 1] as number) + dist(p, points[i - 1] as At)], []);
  const all = along[n] as number;
  const flare = flow === "gone" ? 0 : 2.6 * scale;
  const [left, right, dark, lit]: [At[], At[], At[], At[]] = [[], [], [], []];
  points.forEach((p, i) => {
    const [a, b] = [points[Math.max(0, i - 1)] as At, points[Math.min(n, i + 1)] as At];
    const l = dist(a, b) || 1;
    const nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l;
    const s = along[i] as number;
    const r = half + flare * (Math.exp(-s / (17 * scale)) + Math.exp(-(all - s) / (17 * scale)));
    const to = (k: number): At => ({ x: p.x + nx * k, y: p.y + ny * k });
    // How much this side is turned to the light: where the way runs along with it, neither is.
    const sun = nx * SUN.x + ny * SUN.y;
    left.push(to(r));
    right.push(to(-r));
    dark.push(to(-Math.sign(sun) * r * (1 - 0.78 * Math.abs(sun))));
    lit.push(to(sun * r * 0.52));
  });
  const away = points.map((_, i) => { const [a, b] = [left[i] as At, right[i] as At]; return (a.x - b.x) * SUN.x + (a.y - b.y) * SUN.y > 0 ? b : a; });
  return { half, body: `M${line([...left, ...right.reverse()])}Z`, shade: `M${line([...dark, ...away.reverse()])}Z`, light: `M${line(lit.slice(2, -2))}` };
}

/** The fine ends that leave the ways and lead nowhere: each runs along with its way first, bends off and thins out. None comes near a stop, another way or what lies in `not`. */
export function twigs(ways: readonly Laid[], stops: readonly At[], not: readonly At[], scale = 1): string[] {
  const taken = ways.flatMap((w) => w.fall.points.map((p) => ({ p, w })));
  return ways.flatMap((way) => {
    const r = dealt(`${way.a}/${way.b}/twig`);
    return [0.3, 0.52, 0.72].flatMap((share) => {
      const [from, side, long, bend] = [share + (r() - 0.5) * 0.12, r() < 0.5 ? -1 : 1, (62 + r() * 84) * scale, 0.5 + r() * 0.7];
      const { p, across } = way.fall.at(from), on = { x: across.y, y: -across.x };
      const points: At[] = [];
      let at = p, angle = Math.atan2(on.y, on.x);
      const N = 16;
      for (let i = 0; i <= N; i++) {
        points.push(at);
        angle += (side * bend * (i < N * 0.55 ? 1 : -0.7)) / N * 1.7;
        at = { x: at.x + (Math.cos(angle) * long) / N, y: at.y + (Math.sin(angle) * long) / N };
      }
      const clear = points.every((q, i) => stops.every((s) => dist(q, s) > 46 * scale) && not.every((s) => dist(q, s) > 40 * scale) && taken.every(({ p: o, w }) => (w === way ? i < 9 || dist(q, o) > 9 * scale : dist(q, o) > 15 * scale)));
      if (!clear) return [];
      const edge = (k: number): At[] => points.map((q, i) => { const a = points[Math.max(0, i - 1)] as At, b = points[Math.min(N, i + 1)] as At, l = dist(a, b) || 1, w = k * 1.25 * scale * (1 - i / N) ** 0.8; return { x: q.x - ((b.y - a.y) / l) * w, y: q.y + ((b.x - a.x) / l) * w }; });
      return [`M${line([...edge(1), ...edge(-1).reverse()])}Z`];
    });
  });
}
