// Turns the pictures of the others' ships into what the fight draws them from: for each a colour (WebP with alpha) and a relief of four grey tiles: normal x, normal y, height, and how far a place glows
// by itself (engines, a garden behind glass, a shutter that is open).
//   node craft.mjs <folder of the paintings> [id ...]       Never two at once: all write `art/index.json`.
import { existsSync, readdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { blur, clamp, close, filled, inflate, load, put, resize, smooth, tiles, trimmed } from './pix.mjs';
import { CRAFT } from './craft-list.mjs';
import { shape } from './shapes.mjs';

const [painted, ...only] = process.argv.slice(2);
if (painted === undefined) throw new Error('say where the pictures are');
/** The long side of a picture, and the room left round the ship in it, in pixels, and how many of them there may be in all. */
const LONG = 1000, ROOM = 26, MOST = 560000;
/** The largest are drawn three times as large. */
const VAST = { long: 1700, most: 1250000 };
/** The last painting of it. Under its own id only those with a number are of the three peoples. */
function file(id) {
  const stem = join(painted, CRAFT[id].picture ?? `craft/${id}`), at = dirname(stem), name = basename(stem), all = existsSync(at) ? readdirSync(at) : [];
  const n = Math.max(CRAFT[id].picture === undefined || !all.includes(`${name}.webp`) ? 0 : 1, ...all.map((f) => (f.startsWith(`${name}-`) ? Number(/^(\d+)\.webp$/.exec(f.slice(name.length + 1))?.[1] ?? 0) : 0)));
  return n === 0 ? null : join(at, n === 1 ? `${name}.webp` : `${name}-${n}.webp`);
}

/** Cropped to what is there, with a little room round it, and lighter in the dark: they are small, and stand before the night. */
function taken(from, lift, long = LONG, most = MOST) {
  const crop = trimmed(from), [w, h] = crop.split(/[x+]/).map(Number), k = Math.min(1, (long - 2 * ROOM) / Math.max(w, h), Math.sqrt(most / (w * h))), W = Math.round((w * k) / 4) * 4, H = Math.round((h * k) / 4) * 4, p = load(from, W, H, crop), m = ROOM + (ROOM & 1), o = { w: W + 2 * m, h: H + 2 * m };
  o.d = new Uint8ClampedArray(o.w * o.h * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, j = ((y + m) * o.w + x + m) * 4; for (let c = 0; c < 3; c++) o.d[j + c] = 255 * (p.d[i + c] / 255) ** lift; o.d[j + 3] = 255 * smooth(0.03, 0.97, p.d[i + 3] / 255); }
  return o;
}
const half = (f, p, w, h) => resize(blur(f, p.w, p.h, 1), p.w, p.h, w, h);

/** What it is in the light, from the picture alone. */
function relief(p, form) {
  const w = p.w >> 1, h = p.h >> 1, n = p.w * p.h, a = new Float32Array(n), lum = new Float32Array(n), hot = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const [r, g, b] = [p.d[i * 4] / 255, p.d[i * 4 + 1] / 255, p.d[i * 4 + 2] / 255], l = 0.3 * r + 0.55 * g + 0.15 * b, most = Math.max(r, g, b), sat = most <= 0 ? 0 : (most - Math.min(r, g, b)) / most;
    a[i] = p.d[i * 4 + 3] / 255; lum[i] = l * a[i];
    hot[i] = a[i] * smooth(0.5, 0.78, sat) * smooth(0.16, 0.42, most);
  }
  const A = half(a, p, w, h), L = half(lum, p, w, h), k = w / 500, sw = w >> 1, sh = h >> 1;
  const body = (m) => blur(resize(inflate(resize(m, w, h, sw, sh), sw, sh), sw, sh, w, h).map((x) => x * 2), w, h, 1.5 * k);
  const round = body(filled(blur(A, w, h, 1), w, h)), own = body(A), flat = { planes: 0.012, slab: 0.06, glass: 0.10, round: 0.16 }[form] * w, fine = { planes: 0.5, slab: 1.1, glass: 0.45, round: 1 }[form];
  const l1 = blur(L, w, h, 0.6 * k), l2 = blur(L, w, h, 2.6 * k), l3 = blur(L, w, h, 9 * k), w2 = blur(A, w, h, 2.6 * k), w3 = blur(A, w, h, 9 * k), T = new Float32Array(w * h), Z = new Float32Array(w * h); let top = 1e-3;
  for (let i = 0; i < T.length; i++) {
    const z = flat * (1 - Math.exp(-round[i] / flat)), m2 = l2[i] / Math.max(0.2, w2[i]), m3 = l3[i] / Math.max(0.2, w3[i]);
    Z[i] = z; if (z > top) top = z;
    T[i] = z * 0.9 + Math.min(own[i], 6 * k) * 0.3 + fine * k * (7.5 * (l1[i] - m2 * Math.min(1, w2[i])) + 13 * (m2 - m3) * smooth(0.3, 0.9, w2[i]));
  }
  const nx = new Float32Array(w * h), ny = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const e = (dx, dy) => T[clamp(y + dy, 0, h - 1) * w + clamp(x + dx, 0, w - 1)], gx = ((e(1, 0) - e(-1, 0)) / 2 + (e(1, 1) - e(-1, 1) + e(1, -1) - e(-1, -1)) / 8) / 1.5, gy = ((e(0, 1) - e(0, -1)) / 2 + (e(1, 1) - e(1, -1) + e(-1, 1) - e(-1, -1)) / 8) / 1.5, l = Math.hypot(gx, gy, 1);
    nx[y * w + x] = 0.5 - (0.498 * gx) / l; ny[y * w + x] = 0.5 + (0.498 * gy) / l;
  }
  return tiles(w, h, [nx, ny, Z.map((z) => z / top), lamps(half(hot, p, w, h), L, w, h, k)]);
}
/** What glows by itself: the hot colours, and whatever is so bright beside them that it is white with heat. */
function lamps(hot, L, w, h, k) { const near = blur(hot, w, h, 5 * k); return hot.map((x, i) => clamp(Math.max(x, smooth(0.10, 0.3, near[i]) * smooth(0.5, 0.75, L[i])))); }

for (const id of only.length > 0 ? only : Object.keys(CRAFT)) {
  const it = CRAFT[id]; if (it === undefined) throw new Error(`no ship is called ${id}`);
  const from = it.shape === undefined ? file(id) : null; if (from === null && it.shape === undefined) { console.log(id, 'has not come'); continue; }
  const vast = it.vast === true || (it.size ?? 1) > 2, drawn = it.shape === undefined ? null : shape(...it.shape), p = drawn?.p ?? taken(from, it.lift ?? 0.78, ...(vast ? [VAST.long, VAST.most] : []));
  const facts = Object.fromEntries(['size', 'hold', 'marks'].flatMap((k) => (it[k] === undefined ? [] : [[k, it[k]]])));
  put('foe', id, p, drawn?.relief ?? relief(p, it.form), { glows: true, gun: it.gun ?? [0.5, 0.5], ...facts }, { most: vast ? 230 : 90 });
}
close();
