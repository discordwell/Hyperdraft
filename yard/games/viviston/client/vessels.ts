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
const THICK: Readonly<Record<Flow, number>> = { gone: 0.45, open: 1.25, next: 3.9, been: 5.2, later: 4.4, lit: 5.4 };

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

/** Fine vessels that lead nowhere. They stand only on a way she has come along, where nobody looks for one, and never reach near another way or a stop. */
export function twigs(key: string, ways: readonly { readonly points: readonly At[]; readonly been: boolean }[], stops: readonly At[]): string[] {
  const r = dealt(`${key}/twigs`);
  return ways.flatMap(({ points, been }, w) => {
    if (!been) return [];
    return [0.24, 0.6].flatMap((t, k) => {
      const i = Math.round((t + (r() - 0.5) * 0.1) * (points.length - 1));
      const [p, q] = [points[i] as At, points[i + 1] as At];
      const [side, long, lean] = [(k + w) % 2 === 0 ? 1 : -1, 44 + r() * 30, 0.8 + r() * 0.4];
      const l = dist(p, q) || 1;
      const [tx, ty] = [(q.x - p.x) / l, (q.y - p.y) / l];
      const [nx, ny] = [-ty * side, tx * side];
      const to = (a: number, b: number): At => ({ x: p.x + tx * a * long + nx * b * long, y: p.y + ty * a * long + ny * b * long });
      const end = to(lean + 0.1, 0.62);
      const near = [to(0.4, 0.4), end].some((e) => stops.some((s) => dist(s, e) < 46) || ways.some((v, j) => j !== w && v.points.some((x) => dist(x, e) < 20)));
      if (near) return [];
      const [c1, c2] = [to(0.4, 0.02), to(lean * 0.72, 0.16)];
      return [`M${f(p.x)} ${f(p.y)}C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${f(end.x)} ${f(end.y)}`];
    });
  });
}
