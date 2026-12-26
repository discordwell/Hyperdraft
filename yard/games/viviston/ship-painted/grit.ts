// One small picture of noise that repeats, made here: what lines part by, glass cracks along and foil folds in. Reading it is many times cheaper than working it out for every point.
import { whole } from "../ship/slices.ts";
import type { GL } from "./gl.ts";

const SIZE = 256, CELLS = 8;
const hash = (x: number, y: number, n: number): number => { let h = Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263) ^ Math.imul(n + 1, 2147483647 - 58); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const wrap = (i: number, n: number): number => ((i % n) + n) % n;
/** Soft noise with `of` lumps from edge to edge. */
const soft = (x: number, y: number, of: number, n: number): number => {
  const u = (x / SIZE) * of, v = (y / SIZE) * of, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, f = s * s * (3 - 2 * s), g = t * t * (3 - 2 * t), at = (a: number, b: number): number => hash(wrap(a, of), wrap(b, of), n);
  return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g;
};
const cloud = (x: number, y: number, n: number): number => Math.max(0, Math.min(1, 0.5 + 1.75 * (soft(x, y, 6, n) * 0.5 + soft(x, y, 13, n + 1) * 0.28 + soft(x, y, 29, n + 2) * 0.22 - 0.5)));
let made: Uint8Array | null = null;
/** Four things for each point: how far it is from the edge of its cell, the number of its cell, and two clouds. */
export function* gritting(): Generator<void, Uint8Array> {
  if (made !== null) return made;
  const out = new Uint8Array(SIZE * SIZE * 4), step = SIZE / CELLS, middle = (i: number, j: number): readonly [number, number] => { const a = wrap(i, CELLS), b = wrap(j, CELLS); return [(i + 0.12 + 0.76 * hash(a, b, 1)) * step, (j + 0.12 + 0.76 * hash(a, b, 2)) * step]; };
  for (let y = 0; y < SIZE; y++) { if (y % 8 === 0) yield; for (let x = 0; x < SIZE; x++) {
    const ci = Math.floor(x / step), cj = Math.floor(y / step); let best = 1e9, at: readonly [number, number, number, number] = [0, 0, 0, 0];
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { const [mx, my] = middle(i, j), d = (mx - x) ** 2 + (my - y) ** 2; if (d < best) { best = d; at = [mx, my, i, j]; } }
    let edge = 1e9;
    for (let j = at[3] - 2; j <= at[3] + 2; j++) for (let i = at[2] - 2; i <= at[2] + 2; i++) if (i !== at[2] || j !== at[3]) { const [mx, my] = middle(i, j), dx = mx - at[0], dy = my - at[1], l = Math.hypot(dx, dy); edge = Math.min(edge, (((mx + at[0]) / 2 - x) * dx + ((my + at[1]) / 2 - y) * dy) / l); }
    out.set([Math.min(255, (edge / step) * 480), 255 * hash(wrap(at[2], CELLS), wrap(at[3], CELLS), 5), 255 * cloud(x, y, 10), 255 * cloud(x, y, 20)], (y * SIZE + x) * 4);
  } }
  return (made = out);
}
export function grit(gl: GL): WebGLTexture {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, SIZE, SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, whole(gritting())); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  return t;
}
