// Turns the pictures of the others' ships into what the fight draws them from: for each a colour (WebP with alpha) and a relief of four grey tiles: normal x, normal y,
// height, and what is told of a place by its people: how far it glows by itself (the Drawn, the Poured, the Still), or how far it is a limb (the Hollow).
//   node craft.mjs <folder of the painted ones> <folder of the modelled ones> [id ...]       Never two at once: all write `art/index.json`.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { blur, clamp, close, filled, inflate, load, put, resize, smooth, tiles, trimmed } from './pix.mjs';
import { CRAFT } from './craft-list.mjs';

const [painted, modelled, ...only] = process.argv.slice(2);
if (modelled === undefined) throw new Error('say where the pictures are');
/** The long side of a picture, and the room left round the ship in it, in pixels, and how many of them there may be in all. */
const LONG = { web: 880, planes: 1000, slab: 1000, glass: 1000, round: 1000 }, ROOM = 26, MOST = 560000;
const file = (id) => [join(modelled, `${id}.png`), join(painted, `${CRAFT[id].picture ?? id}.webp`)].slice(...(CRAFT[id].modelled ? [0, 1] : [1])).find((f) => existsSync(f)) ?? null;

/** Cropped to what is there, with a little room round it, and lighter in the dark: they are small, and stand before the night. */
function taken(from, { form, lift }) {
  const crop = trimmed(from), [w, h] = crop.split(/[x+]/).map(Number), k = Math.min(1, (LONG[form] - 2 * ROOM) / Math.max(w, h), Math.sqrt(MOST / (w * h))), W = Math.round((w * k) / 4) * 4, H = Math.round((h * k) / 4) * 4, p = load(from, W, H, crop), m = ROOM + (ROOM & 1), o = { w: W + 2 * m, h: H + 2 * m };
  o.d = new Uint8ClampedArray(o.w * o.h * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, j = ((y + m) * o.w + x + m) * 4; for (let c = 0; c < 3; c++) o.d[j + c] = 255 * (p.d[i + c] / 255) ** lift; o.d[j + 3] = 255 * smooth(0.03, 0.97, p.d[i + 3] / 255); }
  return o;
}
const half = (f, p, w, h) => resize(blur(f, p.w, p.h, 1), p.w, p.h, w, h);

/** What a people's things are in the light, from the picture alone. */
function relief(p, { people, form, spars: told = null }) {
  const w = p.w >> 1, h = p.h >> 1, n = p.w * p.h, a = new Float32Array(n), lum = new Float32Array(n), hot = new Float32Array(n), pale = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const [r, g, b] = [p.d[i * 4] / 255, p.d[i * 4 + 1] / 255, p.d[i * 4 + 2] / 255], l = 0.3 * r + 0.55 * g + 0.15 * b, most = Math.max(r, g, b), sat = most <= 0 ? 0 : (most - Math.min(r, g, b)) / most;
    a[i] = p.d[i * 4 + 3] / 255; lum[i] = l * a[i];
    hot[i] = a[i] * smooth(0.5, 0.78, sat) * smooth(0.16, 0.42, r) * (r > b * 1.5 ? 1 : 0);
    pale[i] = a[i] * smooth(0.26, 0.46, l) * (1 - smooth(0.42, 0.6, sat));
  }
  const A = half(a, p, w, h), L = half(lum, p, w, h), k = w / 500, sw = w >> 1, sh = h >> 1;
  const body = (m) => blur(resize(inflate(resize(m, w, h, sw, sh), sw, sh), sw, sh, w, h).map((x) => x * 2), w, h, 1.5 * k);
  // A line is thinner than this many pixels, a spar or a limb is not: what goes when everything that thin is taken away and the rest grown again.
  const thick = (m, r, most) => blur(blur(m, w, h, r).map((x) => (x > most ? 1 : 0)), w, h, r).map((x) => smooth(0.12, 0.4, x));
  const bone = blur(half(pale, p, w, h), w, h, 1), spars = form !== 'web' ? null : told !== null ? drawnIn(new Float32Array(w * h), told, w, h) : thick(bone, 2.2 * k, 0.4).map((x, i) => x * smooth(0.06, 0.3, bone[i]));
  const round = form === 'web' ? body(spars) : body(filled(blur(A, w, h, 1), w, h)), own = form === 'web' ? round : body(A), flat = { web: 0.012, planes: 0.012, slab: 0.06, glass: 0.10, round: 0.16 }[form] * w, fine = { web: 0.5, planes: 0.5, slab: 1.1, glass: 0.45, round: 1 }[form];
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
  const height = form === 'web' ? spars : Z.map((z) => z / top);
  return tiles(w, h, [nx, ny, height, people === 'hollow' ? limbs(p, A, w, h, k) : lamps(half(hot, p, w, h), L, w, h, k)]);
}
/** What glows by itself: the hot colours, and whatever is so bright beside them that it is white with heat. */
function lamps(hot, L, w, h, k) { const near = blur(hot, w, h, 5 * k); return hot.map((x, i) => clamp(Math.max(x, smooth(0.10, 0.3, near[i]) * smooth(0.5, 0.75, L[i])))); }
/** A limb: thin, dark and smooth, out of the body or across it. */
function limbs(p, A, w, h, k) {
  const n = p.w * p.h, soot = new Float32Array(n);
  for (let i = 0; i < n; i++) { const [r, g, b] = [p.d[i * 4] / 255, p.d[i * 4 + 1] / 255, p.d[i * 4 + 2] / 255], most = Math.max(r, g, b); soot[i] = (p.d[i * 4 + 3] / 255) * smooth(0.52, 0.34, most) * smooth(0.45, 0.25, most <= 0 ? 0 : (most - Math.min(r, g, b)) / Math.max(0.12, most)); }
  // The body is what stays when everything thinner than a limb is taken away.
  const solid = blur(blur(A, w, h, 11 * k).map((x) => (x > 0.80 ? 1 : 0)), w, h, 11 * k).map((x) => smooth(0.10, 0.34, x)), s = half(soot, p, w, h);
  const m = A.map((x, i) => x * (1 - solid[i]) * smooth(0.3, 0.7, s[i] / Math.max(0.1, x)));
  // What is not long is no limb: the rim of the body has dark points too.
  const seen = new Uint8Array(w * h), reach = 0.13 * w;
  for (let i = 0; i < m.length; i++) if (!seen[i] && m[i] > 0.25) {
    const q = [i]; let x0 = w, x1 = 0, y0 = h, y1 = 0; seen[i] = 1;
    for (let n = 0; n < q.length; n++) { const j = q[n], x = j % w, y = (j / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const t = (y + b) * w + x + a; if (x + a >= 0 && x + a < w && y + b >= 0 && y + b < h && !seen[t] && m[t] > 0.25) { seen[t] = 1; q.push(t); } } }
    if (Math.hypot(x1 - x0, y1 - y0) < reach || q.length / Math.hypot(x1 - x0, y1 - y0) < 1.6) for (const j of q) m[j] = 0;
  }
  return blur(m.map((x) => (x > 0.25 ? x : 0)), w, h, 2 * k).map((x, i) => smooth(0.06, 0.3, x) * smooth(0.05, 0.4, A[i]));
}
/** Spars the picture alone doesn't tell from what is wound round them: from where to where, and half how thick, in shares of its width. */
function drawnIn(spars, list, w, h) {
  for (const [ax, ay, bx, by, r] of list) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const px = x - ax * w, py = y - ay * h, dx = (bx - ax) * w, dy = (by - ay) * h, t = clamp((px * dx + py * dy) / (dx * dx + dy * dy)), d = Math.hypot(px - dx * t, py - dy * t) / w; spars[y * w + x] = Math.max(spars[y * w + x], smooth(r * 1.5, r, d)); }
  return spars;
}

for (const id of only.length > 0 ? only : Object.keys(CRAFT)) {
  const it = CRAFT[id], from = file(id); if (it === undefined) throw new Error(`no ship is called ${id}`);
  if (from === null) { console.log(id, 'has not come'); continue; }
  const p = taken(from, { form: it.form, lift: it.lift ?? { drawn: 0.72, poured: 0.72, still: 0.74, hollow: 0.88 }[it.people] });
  put(it.gear ? 'gear' : 'foe', id, p, relief(p, it), { people: it.people, ...(it.form === 'web' ? { web: true } : {}), gun: it.gun ?? [0.5, 0.5], ...(it.marks ? { marks: it.marks } : {}) }, { most: 90 });
}
close();
