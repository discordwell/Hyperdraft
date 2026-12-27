// Something long and heavy wrapped in cloth: soft long folds, drawn tight by four straps, and the shape under it only to be
// guessed. Smooth, no planes (asked for so, 2026-12-23). It is a height field, made once, some rows in every picture:
// how it hangs in the dark, and what each light adds.

import { SPENDS, clamp, mix } from "../scene.ts";

/** Lengths are in units of half its greatest height; it is so long, and the sheets have so much room round it. */
export const LONG = 6.8, PAD = 0.24, WIDE = LONG + 2 * PAD, HIGH = 2.3 + 2 * PAD;
/** Half its height along it. */
const GIRTH = [[0, 0.2], [0.025, 0.42], [0.12, 0.54], [0.26, 0.62], [0.36, 0.86], [0.48, 0.98], [0.58, 0.92], [0.68, 0.66], [0.84, 0.56], [0.95, 0.5], [0.985, 0.36], [1, 0.16]] as const;
const STRAPS = [0.14, 0.37, 0.62, 0.87] as const, STRAP = 0.0125;
const CLOTH = [164, 153, 128] as const, BAND = [116, 78, 52] as const;
type V3 = readonly [number, number, number];
const unit = ([x, y, z]: V3): V3 => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
const ease = (q: number): number => q * q * (3 - 2 * q);
const girth = (u: number): number => { for (let i = 1; i < GIRTH.length; i++) { const [b, y] = GIRTH[i]!, [a, x] = GIRTH[i - 1]!; if (u <= b) return mix(x, y, ease((u - a) / (b - a))); } return 0; };

/** What does not change from row to row. */
type Column = { readonly r: number; readonly pleat: number; readonly drape: number; readonly phase: number; readonly slope: number; readonly tied: number; readonly hard: number };
function column(u: number): Column {
  if (u <= 0 || u >= 1) return { r: 0, pleat: 0, drape: 0, phase: 0, slope: 0, tied: 0, hard: 0 };
  let near = 9, which = 0; STRAPS.forEach((s, i) => { const d = Math.abs(u - s); if (d < near) { near = d; which = i; } });
  const side = u > STRAPS[which]! ? 1 : 0, span = which + side, a = STRAPS[span - 1] ?? 0, b = STRAPS[span] ?? 1, q = clamp((u - a) / (b - a)), slack = Math.sin(Math.PI * q);
  return { r: girth(u) * (1 - 0.11 * Math.exp(-((near / 0.02) ** 2)) + 0.035 * slack), pleat: 0.055 * Math.exp(-near / 0.034), drape: 0.115 * slack ** 0.6, phase: span * 2.3, slope: (span % 2 === 0 ? 1 : -1) * (q - 0.5) * 3.4, tied: near < STRAP ? 1 : 0, hard: Math.exp(-(((u - 0.48) / 0.1) ** 2)) };
}
/** A soft ridge and a long hollow. */
const ridge = (x: number): number => { const s = 0.5 + 0.5 * Math.sin(x); return s * s; };
function height(c: Column, y: number): number {
  const v = y / c.r;
  if (c.r <= 0 || v <= -1 || v >= 1) return 0;
  const body = (1 - Math.abs(v) ** 2.5) ** (1 / 2.2), rim = Math.min(1, (1 - Math.abs(v)) * 5);
  // Something with an edge is in there, two thirds up.
  const under = 0.1 * c.hard / (1 + Math.exp((v + 0.3) * 16)) * rim;
  if (c.tied > 0) return c.r * body * 0.86 + 0.05 * rim;
  return c.r * body * 0.86 + under + rim * (c.pleat * (Math.sin(v * 9 + c.phase) + 0.6 * Math.sin(v * 17 + c.phase * 3)) + c.drape * (ridge(v * 5.6 + c.slope * 0.8 + c.phase) + 0.55 * ridge(v * 9.7 - c.slope * 0.55 + c.phase * 2) - 0.6));
}

/** A light: the way to it, and along which stretch it lies. */
export type Lamp = { readonly way: V3; readonly on: number };
export type Cloth = { readonly fine: number; readonly dark: HTMLCanvasElement; readonly lit: readonly HTMLCanvasElement[]; readonly done: () => boolean };
/** Begins one, `fine` dots to a unit; every `done()` makes some more of it, until it says true. */
export function cloth(fine: number, lamps: readonly Lamp[]): Cloth {
  const w = Math.ceil(WIDE * fine), h = Math.ceil(HIGH * fine), sheet = (): HTMLCanvasElement => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const dark = sheet(), lit = lamps.map(sheet), all = [dark, ...lit].map((c) => c.getContext("2d")!), ways = lamps.map(({ way }) => unit(way)), sun = unit([-0.5, -0.7, 0.35]);
  const cols = Array.from({ length: w + 1 }, (_, x) => column((x / fine - PAD) / LONG)), pools = lamps.map(({ on }) => Float32Array.from({ length: w }, (_, x) => Math.exp(-((((x / fine - PAD) / LONG - on) / 0.2) ** 2))));
  let row = 0, last: Float32Array | null = null;
  const line = (y: number): Float32Array => Float32Array.from(cols, (c) => height(c, y / fine - HIGH / 2));
  const some = (): void => {
    const rows = Math.min(6, h - row), images = all.map((g) => g.createImageData(w, rows));
    last ??= line(row);
    for (let j = 0; j < rows; j++) {
      const now: Float32Array = last, next = line(row + j + 1), y = (row + j + 0.5) / fine - HIGH / 2;
      for (let x = 0; x < w; x++) {
        const c = cols[x]!, edge = c.r <= 0 ? 0 : clamp((c.r - Math.abs(y)) * fine + 0.5);
        if (edge <= 0) continue;
        const [nx, ny, nz] = unit([-(now[x + 1]! - now[x]!) * fine, -(next[x]! - now[x]!) * fine, 1]), skin = c.tied > 0 ? BAND : CLOTH, at = (j * w + x) * 4, deep = 0.55 + 0.45 * clamp(now[x]! * 1.3);
        const far = 0.12 * deep + 0.3 * Math.max(0, nx * sun[0] + ny * sun[1] + nz * sun[2] - 0.45);
        for (let i = 0; i < images.length; i++) {
          let much = far;
          if (i > 0) { const [a, b, d] = ways[i - 1]!, l = Math.max(0, nx * a + ny * b + nz * d); much = (0.16 + 0.84 * l) * pools[i - 1]![x]! * 0.62 * deep; }
          const to = images[i]!.data; to[at] = skin[0] * much; to[at + 1] = skin[1] * much; to[at + 2] = skin[2] * much; to[at + 3] = 255 * edge;
        }
      }
      last = next;
    }
    images.forEach((im, i) => all[i]!.putImageData(im, 0, row));
    row += rows;
  };
  return { fine, dark, lit, done: () => { const until = performance.now() + SPENDS; while (row < h) { some(); if (performance.now() > until) break; } return row >= h; } };
}
