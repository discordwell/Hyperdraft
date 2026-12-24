// The chart's ground, worked out from its coasts: how far every point of it is from the shore, how high the land stands
// there, and where the moon is shut out. Numbers only: water.ts and land.ts make the picture of it.

import type { Point } from "../chart.ts";

/** How steeply the chart is looked down on, from the water up, and what that makes of a thing's depth and of its height on the page. */
export const LOOK = (48 * Math.PI) / 180, DEEP = Math.sin(LOOK), TALL = Math.cos(LOOK);
/** Where the moon stands over it, as a way along the page and up: far over its upper left. */
export const MOON = { x: -0.62, y: -0.42, up: 0.66 } as const;

/** Every `step` px a number, from `from` px outside the page on every side. */
export type Ground = {
  readonly step: number; readonly from: number; readonly cols: number; readonly rows: number;
  /** Px to the shore: over 0 on land, under it on the water. */
  readonly inland: Float32Array;
  /** How high the land stands, in px of its own height; under the water less than 0. */
  readonly high: Float32Array;
  /** 0 to 1: how much of the moon is seen from there. */
  readonly moonlit: Float32Array;
};
/** What stands on it that throws a shadow, and a place made level for it. */
export type Stands = { readonly at: Point; readonly wide: number; readonly high: number; readonly level?: { readonly r: number; readonly y: number } };

const STEP = 4, FROM = 60, FAR = 1e9;

/** Which points lie on land: each coast filled row by row. */
function filled(land: readonly (readonly Point[])[], cols: number, rows: number): Uint8Array {
  const on = new Uint8Array(cols * rows);
  for (const coast of land) for (let r = 0; r < rows; r++) {
    const y = r * STEP - FROM + 0.01, cuts: number[] = [];
    for (let i = 0; i < coast.length; i++) {
      const a = coast[i]!, b = coast[(i + 1) % coast.length]!;
      if (a.y > y !== b.y > y) cuts.push(a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x));
    }
    cuts.sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) for (let c = Math.max(0, Math.ceil((cuts[i]! + FROM) / STEP)); c < cols && c * STEP - FROM <= cuts[i + 1]!; c++) on[r * cols + c] = 1;
  }
  return on;
}

/** The square of how far each point is from the nearest one that `is`, by rows and then by columns (Felzenszwalb and Huttenlocher). */
function away(is: (i: number) => boolean, cols: number, rows: number): Float32Array {
  const out = Float32Array.from({ length: cols * rows }, (_, i) => (is(i) ? 0 : FAR)), long = Math.max(cols, rows), f = new Float64Array(long), v = new Int32Array(long), z = new Float64Array(long + 1);
  const line = (n: number, at: (i: number) => number): void => {
    for (let i = 0; i < n; i++) f[i] = out[at(i)]!;
    let k = 0;
    v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
    for (let q = 1; q < n; q++) {
      let s = 0;
      do { const p = v[k]!; s = (f[q]! + q * q - (f[p]! + p * p)) / (2 * q - 2 * p); } while (s <= z[k]! && --k > -1);
      v[++k] = q; z[k] = s; z[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1]! < q) k++; out[at(q)] = (q - v[k]!) ** 2 + f[v[k]!]!; }
  };
  for (let r = 0; r < rows; r++) line(cols, (i) => r * cols + i);
  for (let c = 0; c < cols; c++) line(rows, (i) => i * cols + c);
  return out;
}

/** Lumps that are the same for the same seed, 0 to 1, one about every px of `x` and `y`. */
export function lumps(seed: number): (x: number, y: number) => number {
  const at = (x: number, y: number): number => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const soft = (t: number): number => t * t * (3 - 2 * t);
  return (x, y) => {
    const x0 = Math.floor(x), y0 = Math.floor(y), u = soft(x - x0), v = soft(y - y0);
    const top = at(x0, y0) * (1 - u) + at(x0 + 1, y0) * u, under = at(x0, y0 + 1) * (1 - u) + at(x0 + 1, y0 + 1) * u;
    return top * (1 - v) + under * v;
  };
}

/** How each act's land rises: how steeply, how far, and how broken it is. */
const RISES: Readonly<Record<number, { readonly steep: number; readonly most: number; readonly broken: number }>> = { 1: { steep: 1.15, most: 96, broken: 0.75 }, 2: { steep: 0.95, most: 74, broken: 0.45 }, 3: { steep: 1.7, most: 132, broken: 1.05 } };

export function groundOf(act: number, seed: number, w: number, h: number, land: readonly (readonly Point[])[], stands: readonly Stands[]): Ground {
  const cols = Math.ceil((w + 2 * FROM) / STEP) + 1, rows = Math.ceil((h + 2 * FROM) / STEP) + 1, on = filled(land, cols, rows);
  const toLand = away((i) => on[i] === 1, cols, rows), toWater = away((i) => on[i] === 0, cols, rows), noise = lumps(seed + act * 31), { steep, most, broken } = RISES[act]!;
  const inland = new Float32Array(cols * rows), high = new Float32Array(cols * rows), moonlit = new Float32Array(cols * rows).fill(1);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, x = c * STEP - FROM, y = r * STEP - FROM, s = STEP * (Math.sqrt(toWater[i]!) - Math.sqrt(toLand[i]!));
    inland[i] = s;
    // Hills over a low shore, their ridges where two slopes of the noise meet.
    const ridge = 1 - Math.abs(2 * noise(x / 46, y / 34) - 1), lump = noise(x / 19 + 40, y / 15 + 9), up = s * steep * (1 - broken * 0.62 + broken * (0.85 * ridge + 0.5 * lump));
    high[i] = s <= 0 ? Math.max(-26, s * 0.9) : 5 * (1 - Math.exp(-s / 5)) + most * (1 - Math.exp(-up / most));
  }
  for (const { at, level } of stands) if (level !== undefined) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, d = Math.hypot(c * STEP - FROM - at.x, (r * STEP - FROM - at.y) / DEEP);
    if (d > level.r * 2 || high[i]! <= 0) continue;
    const k = Math.min(1, Math.max(0, (level.r * 2 - d) / level.r)), soft = k * k * (3 - 2 * k);
    high[i] = high[i]! + (level.y - high[i]!) * soft;
  }
  // From every point toward the moon: what stands in the way of it.
  const over = Float32Array.from(high), { x: mx, y: my, up } = MOON, along = Math.hypot(mx, my / DEEP), rise = up / along;
  for (const { at, wide, high: tall } of stands) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (Math.hypot(c * STEP - FROM - at.x, (r * STEP - FROM - at.y) / DEEP) < wide) over[r * cols + c]! += tall;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, foot = Math.max(0, high[i]!);
    let least = 1;
    for (let k = 1; k <= 34; k++) {
      const far = k * STEP * 1.6, cc = Math.round(c + ((mx / along) * far) / STEP), rr = Math.round(r + ((my / along) * far) / STEP);
      if (cc < 0 || rr < 0 || cc >= cols || rr >= rows) break;
      const clear = foot + 2 + far * rise - over[rr * cols + cc]!;
      least = Math.min(least, 0.5 + clear / (2 + far * 0.12));
      if (least <= 0) break;
    }
    moonlit[i] = Math.max(0, least);
  }
  return { step: STEP, from: FROM, cols, rows, inland, high, moonlit };
}

/** One of its numbers at a point of the page, between the four round it. */
export function readAt({ step, from, cols, rows }: Ground, of: Float32Array, x: number, y: number): number {
  const c = Math.min(cols - 1.001, Math.max(0, (x + from) / step)), r = Math.min(rows - 1.001, Math.max(0, (y + from) / step)), c0 = Math.floor(c), r0 = Math.floor(r), u = c - c0, v = r - r0, i = r0 * cols + c0;
  return (of[i]! * (1 - u) + of[i + 1]! * u) * (1 - v) + (of[i + cols]! * (1 - u) + of[i + cols + 1]! * u) * v;
}
