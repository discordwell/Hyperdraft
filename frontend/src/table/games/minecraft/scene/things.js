import { CLOTH, EYE, FIRE, GEM, GLOW, LEAF, MATTE, METAL, Vox, WATER, hash, mixHex, pal, pick } from './vox.js';
import { FIGS, Fig } from './folk.js';
import { COL, ORES, rock } from './land.js';

// ── what is built, dug and carried ──────────────────────────────────────────
export const still = (name, v, o = {}) => { const f = new Fig(name); f.part('all', v, [0, 0, 0], [-v.w / 2, 0, -v.d / 2]); f.kind = 'still'; f.vox = v; Object.assign(f, o); return f; };
const BRICK = [0xe2d9c8, 0xd3c9b7, 0xefe7d8, 0xc7bcab], BLACK = [0x5a5163, 0x4d4556, 0x675d71, 0x433b4b];
const LOG = [0x8b5e42, 0x7a5038, 0x9b6c4d], PLANK = [0xc79660, 0xb98852, 0xd3a56f];
const masonry = (list, joint, bw = 7, bh = 4) => (x, y, z) => { const r = Math.floor(y / bh), s = (x + (r & 1 ? 4 : 0)), t = (z + (r & 1 ? 4 : 0)); return y % bh === bh - 1 ? joint : (s % bw === 0 && t % bw !== 0) || (t % bw === 0 && s % bw !== 0) ? joint : pal(list, Math.floor(s / bw), r, Math.floor(t / bw), 2); };

/** Cracks: dark lines that wander over a thing, deeper and with pieces missing the more it has lost (0 to 1). */
export function cracked(v, lost, seed = 1) {
  if (lost <= 0) return v;
  const o = new Vox(v.w, v.h, v.d); o.c.set(v.c);
  const runs = Math.ceil(lost * 9);
  for (let k = 0; k < runs; k++) {
    let x = Math.floor(v.w * (.25 + .5 * hash(k, seed, 1))), y = Math.floor(v.h * (.3 + .5 * hash(k, seed, 2))), dx = hash(k, seed, 3) > .5 ? 1 : -1, dy = hash(k, seed, 4) > .5 ? 1 : -1;
    const top = k % 3 === 2, len = 7 + Math.floor(lost * 9);
    for (let i = 0; i < len; i++) {
      if (hash(k, i, 5, seed) > .45) x += dx; if (hash(k, i, 6, seed) > .4) y += dy;
      if (top) { for (let q = v.h - 1; q > 0; q--) if (o.at(x, q, y)) { o.put(x, q, y, 0x1d1826, MATTE, 0); break; } }
      else for (let q = v.d - 1; q >= 0; q--) if (o.at(x, y, q)) { o.put(x, y, q, 0x1d1826, MATTE, 0); if (lost > .45 && hash(k, i, 7) > .55) { o.box(x, y, q, 1, 1, 1, -1); if (o.at(x, y, q - 1)) o.put(x, y, q - 1, 0x1d1826, MATTE, 0); } break; }
      for (const X of [0, v.w - 1]) if (k % 4 === 1) for (let a = X, s = X ? -1 : 1; a >= 0 && a < v.w; a += s) if (o.at(a, y, x % v.d)) { o.put(a, y, x % v.d, 0x1d1826, MATTE, 0); break; }
    }
  }
  if (lost > .3) for (let k = 0; k < lost * 7; k++) { const x = Math.floor(hash(k, seed, 8) * v.w), z = Math.floor(v.d - 1 - hash(k, seed, 9) * v.d * .6), s = 2 + Math.floor(hash(k, seed, 10) * 2.6); for (let y = v.h - 1; y > v.h * .35; y--) if (o.at(x, y, z)) { o.cut(x - 1, y - s + 1, z - 1, s + 1, s, s + 1); break; } }
  return o;
}

export const MAKE = {
  Wall(side) {
    const w = 16, d = 15, v = new Vox(w, 16, d), c = side ? masonry(BLACK, 0x2c2534) : masonry(BRICK, 0xa99b8a);
    v.box(0, 0, 0, w, 12, d, c); v.box(0, 11, 0, w, 1, d, (x, y, z) => pal(side ? BLACK : BRICK, x >> 1, y, z >> 1, 4));
    if (side) { for (const [x, z] of [[1, 2], [6, 2], [11, 2], [1, 10], [6, 10], [11, 10]]) { v.box(x, 12, z, 3, 2, 3, (a, b, e) => pal(BLACK, a, b, e)); v.box(x + 1, 14, z + 1, 1, 2, 1, 0xe6dcc8); } }
    else for (const x of [0, 6, 12]) { v.box(x, 12, 0, 4, 3, 4, c); v.box(x, 12, d - 4, 4, 3, 4, c); }
    if (!side) { v.box(5, 0, d - 1, 1, 1, 1, 0x9a8c7b); for (const [x, y] of [[2, 9], [3, 8], [3, 9], [12, 3], [13, 3], [13, 4]]) v.put(x, y, d - 1, 0x7fae58, LEAF); }
    return v;
  },
  'Iron Door'() { const v = new Vox(16, 19, 9); v.box(0, 0, 0, 16, 19, 9, masonry(BRICK, 0xa99b8a)); v.cut(3, 0, 5, 10, 16, 4); v.box(3, 0, 3, 10, 16, 3, (x, y) => (y % 5 === 4 || x === 7 ? 0x8b93a6 : pal([0xdfe4ee, 0xd2d8e4], x >> 1, y >> 1, 1)), METAL); v.box(4, 10, 5, 3, 3, 1, 0x2f3a55); v.box(9, 10, 5, 3, 3, 1, 0x2f3a55); v.box(10, 6, 6, 1, 2, 1, 0xf2c14a, METAL); return v; },
  Bed(side) { // the second life: long, soft, plainly a bed
    const v = new Vox(17, 13, 14), q = side ? [0xb5283f, 0xa3213a, 0xc4364a] : [0x2f7fd0, 0x2a72bf, 0x3b8cda], m = (x) => (side ? x : 16 - x), B = (x, y, z, w, h, d, c, k) => v.box(side ? 17 - x - w : x, y, z, w, h, d, c, k);
    const wood = side ? 0x4a3540 : 0x8b5e42; for (const z of [0, 12]) { B(0, 0, z, 2, 11, 2, wood); B(15, 0, z, 2, 6, 2, wood); } B(0, 3, 1, 1, 7, 12, (x, y, z) => pal(side ? [0x54404b, 0x49363f] : LOG, x, y, z >> 1)); B(16, 2, 1, 1, 3, 12, wood); B(1, 2, 0, 15, 2, 14, wood);
    B(1, 4, 1, 15, 2, 12, 0xf5efe2, CLOTH); B(1, 6, 2, 4, 2, 10, 0xffffff, CLOTH); B(5, 6, 0, 11, 1, 14, (x, y, z) => pal(q, x >> 1, 0, z >> 1), CLOTH); B(5, 4, 13, 11, 2, 1, (x, y) => pal(q, x >> 1, y, 1), CLOTH); B(5, 6, 0, 2, 1, 14, 0xf5efe2, CLOTH); B(5, 4, 13, 2, 2, 1, 0xf5efe2, CLOTH); B(9, 7, 3, 6, 1, 8, (x, y, z) => pal(q, x >> 1, 3, z >> 1), CLOTH);
    return v;
  },
  'Crafting Table'() { const v = new Vox(16, 18, 14); v.box(1, 0, 1, 14, 9, 12, (x, y, z) => (x === 1 || x === 14 || z === 12 || z === 1) && (y % 9 === 8) ? 0x6e4630 : pal(PLANK, x >> 2, y >> 1, z >> 2)); for (const x of [1, 13]) for (const z of [1, 11]) v.box(x, 0, z, 2, 9, 2, 0x7a5038); v.box(0, 9, 0, 16, 2, 14, (x, y, z) => (x === 0 || x === 15 || z === 0 || z === 13 ? 0x7a5038 : pal([0xd9ad78, 0xcb9d66], x >> 2, y, z >> 1))); v.box(4, 3, 13, 8, 1, 1, 0xcfd6e2, METAL); v.box(3, 3, 13, 1, 3, 1, 0x7a5038); v.box(6, 5, 13, 5, 1, 1, 0x4b342b);
    v.box(2, 11, 3, 1, 1, 7, 0x7a5038); v.box(1, 11, 9, 3, 2, 2, 0xb9c0cf, METAL); v.box(7, 11, 2, 7, 1, 5, 0xf4ead2, CLOTH); v.box(8, 11, 3, 5, 1, 3, (x, y, z) => ((x + z) & 1 ? 0x5b86b8 : null)); v.box(8, 11, 9, 4, 3, 3, masonry(BRICK, 0xa99b8a, 4, 3)); v.box(12, 11, 10, 2, 5, 2, 0x5b9ad0, GEM); return v; },
  Furnace() { const v = new Vox(16, 20, 14); v.box(1, 0, 0, 14, 13, 13, masonry([0x9c97a6, 0x8d8898, 0xaba6b3], 0x635e70)); v.box(3, 1, 12, 10, 6, 2, 0x5a5566); v.cut(4, 2, 10, 8, 4, 4); v.box(4, 2, 9, 8, 1, 4, 0x3a3444); v.box(4, 2, 10, 8, 3, 2, (x, y, z) => (hash(x, y, z) > .3 ? 0xffa030 : 0xffd868), FIRE); v.box(4, 9, 13, 8, 1, 1, 0x3a3444); v.box(10, 13, 2, 4, 6, 4, masonry([0x8d8898, 0x7d788a], 0x5a5566, 4, 3)); v.box(11, 18, 3, 2, 1, 2, 0x2b2635); return v; },
  'Farm Plot'() { const v = new Vox(16, 16, 20); v.box(0, 0, 0, 16, 2, 20, (x, y, z) => (x === 0 || x === 15 || z === 0 || z === 19 ? 0x8b5e42 : z % 4 === 1 ? 0x5a3a2c : 0x6f4a37)); v.box(0, 1, 9, 16, 1, 2, 0x46a5c4, WATER); for (let x = 1; x < 15; x++) for (const z of [3, 4, 6, 7, 12, 13]) { const h = 5 + Math.floor(hash(x, z) * 4); for (let k = 0; k < h; k++) v.put(x, 2 + k, z, k > h - 4 ? pal([0xf2c94c, 0xffdc6e, 0xe0b03a], x, k, z) : pal([0xb7a93e, 0xa2b548], x, k, z), LEAF, .08); } for (let x = 2; x < 15; x += 4) { v.box(x, 2, 16, 3, 3, 3, pal([0xf08a28, 0xe57a1c], x, 0, 0)); v.box(x + 1, 5, 17, 1, 1, 1, 0x5f8a3e); } return v; },
  Chest() { const v = new Vox(14, 12, 12); v.box(0, 0, 0, 14, 11, 11, (x, y, z) => (x === 0 || x === 13 || y === 0 || y === 6 || y === 10 ? 0x6e4630 : pal([0xb87a42, 0xa86d38, 0xc68a50], x >> 2, y >> 1, z >> 2))); v.box(6, 5, 11, 2, 3, 1, 0xf2c14a, METAL); for (const x of [2, 11]) v.paint(x, 0, 0, 1, 11, 11, 0xd9a441, METAL); return v; },
  'Village Watchtower'() { const v = new Vox(17, 36, 17); for (const [x, z] of [[1, 1], [13, 1], [1, 13], [13, 13]]) v.box(x, 0, z, 3, 27, 3, (a, b, c) => pal(LOG, a, b >> 1, c)); v.box(2, 0, 2, 13, 5, 13, masonry(BRICK, 0xa99b8a, 5, 3)); for (const y of [9]) { v.box(1, y, 14, 15, 1, 1, 0x7a5038); v.box(1, y, 2, 15, 1, 1, 0x7a5038); } for (let k = 0; k < 9; k++) { v.put(4 + k, 6 + k, 15, 0x9b6c4d); v.put(12 - k, 6 + k, 15, 0x9b6c4d); }
    v.box(0, 15, 0, 17, 2, 17, (x, y, z) => pal(PLANK, x >> 2, y, z >> 1)); for (const z of [0, 16]) v.box(0, 17, z, 17, 3, 1, (x, y) => (y === 19 || x % 4 === 0 ? 0x9b6c4d : null)); for (const x of [0, 16]) v.box(x, 17, 0, 1, 3, 17, (x1, y, z) => (y === 19 || z % 4 === 0 ? 0x9b6c4d : null)); for (let k = 0; k < 5; k++) v.box(k * 2 - 1, 27 + k, k * 2 - 1, 19 - k * 4, 1, 19 - k * 4, (x, y, z) => pal([0x2f7fc6, 0x2a72b4, 0x3a8dd3], x >> 1, y, z >> 1)); v.box(8, 32, 8, 1, 4, 1, 0xf2c14a, METAL);
    v.box(6, 17, 6, 5, 4, 4, 0x5a78a8); v.box(6, 21, 6, 5, 4, 4, 0xd8a27e); v.box(5, 24, 5, 7, 2, 6, 0xaeb5c6, METAL); v.box(4, 20, 10, 9, 1, 1, 0x7d5238); return v; },
  Beacon() { const v = new Vox(16, 24, 16); v.box(0, 0, 0, 16, 4, 16, (x, y, z) => (y === 3 ? 0xf1e6cf : pal([0xe3ddd2, 0xd6cfc4], x >> 2, y, z >> 2)), METAL); v.box(2, 4, 2, 12, 2, 12, 0x3d3a5a); for (const [x, z] of [[2, 2], [13, 2], [2, 13], [13, 13]]) v.box(x, 6, z, 1, 10, 1, 0xdff6ff, METAL); for (const y of [15]) { v.box(2, y, 2, 12, 1, 1, 0xdff6ff, METAL); v.box(2, y, 13, 12, 1, 1, 0xdff6ff, METAL); v.box(2, y, 2, 1, 1, 12, 0xdff6ff, METAL); v.box(13, y, 2, 1, 1, 12, 0xdff6ff, METAL); } v.ball(8, 11, 8, 3.4, 4.6, 3.4, (x, y, z) => pal([0x7df0e6, 0xa8fff4, 0x5fdce0], x, y, z), GLOW); return v; },
  'Monster Spawner'() { const v = new Vox(16, 17, 16); v.box(0, 0, 0, 16, 2, 16, (x, y, z) => pal(BLACK, x >> 1, y, z >> 1)); const bar = (x, y, z, w, h, d) => v.box(x, y, z, w, h, d, 0x3a3f58, METAL); for (const a of [1, 5, 10, 14]) { bar(a, 2, 1, 1, 13, 1); bar(a, 2, 14, 1, 13, 1); bar(1, 2, a, 1, 13, 1); bar(14, 2, a, 1, 13, 1); } for (const y of [5, 10, 15]) { bar(1, y, 1, 14, 1, 1); bar(1, y, 14, 14, 1, 1); bar(1, y, 1, 1, 1, 14); bar(14, y, 1, 1, 1, 14); } bar(1, 15, 1, 14, 1, 14); v.box(6, 2, 6, 4, 2, 4, 0xff7a3c, FIRE); v.box(7, 4, 7, 2, 2, 2, 0xffc65a, FIRE); v.box(5, 6, 6, 6, 5, 5, (x, y, z) => pal([0x6fa35c, 0x5a8a4c], x, y, z)); v.box(6, 8, 10, 1, 1, 1, 0xffe06a, EYE); v.box(9, 8, 10, 1, 1, 1, 0xffe06a, EYE); return v; },
  Torch() { const v = new Vox(6, 17, 6); v.box(1, 0, 1, 4, 2, 4, (x, y, z) => pal(BRICK, x, y, z)); v.box(2, 2, 2, 2, 9, 2, (x, y, z) => pal(LOG, x, y >> 1, z)); v.box(1, 10, 1, 4, 1, 4, 0x3a3444); v.box(1, 11, 1, 4, 2, 4, 0xff9a30, FIRE); v.box(2, 13, 2, 2, 2, 2, 0xffd868, FIRE); v.box(2, 15, 2, 1, 1, 1, 0xfff0b0, FIRE); return v; },
  Lamp() { const v = new Vox(11, 26, 7); v.box(1, 0, 1, 5, 2, 5, (x, y, z) => pal(COL.cobble, x, y, z)); v.box(2, 2, 2, 3, 20, 3, (x, y, z) => pal(LOG, x, y >> 1, z)); v.box(2, 21, 2, 8, 2, 3, 0x7a5038); v.box(8, 20, 3, 1, 1, 1, 0x3a3444, METAL); v.box(6, 19, 1, 5, 1, 5, 0x3a3444, METAL); v.box(7, 15, 2, 3, 4, 3, 0xffb648, FIRE); v.box(6, 14, 1, 5, 1, 5, 0x3a3444, METAL); for (const [a, b] of [[6, 1], [10, 1], [6, 5], [10, 5]]) v.box(a, 15, b, 1, 4, 1, 0x3a3444, METAL); return v; },
};
const cacheT = {};
/** The figure of a card in the world: a mob, or a thing with its cracks. */
export function thing(name, side = 0, lost = 0) {
  if (FIGS[name]) return FIGS[name];
  const step = lost <= 0 ? 0 : Math.ceil(lost * 4), k = name + side + '/' + step;
  return cacheT[k] ??= still(name, cracked(MAKE[name](side), step / 4, name.length + side));
}

// the five materials as blocks
const MATS = ['wood', 'stone', 'iron', 'redstone', 'diamond'];
function matShape(m) {
  if (m === 'wood') return new Vox(8, 7, 8).box(0, 0, 0, 8, 7, 8, (x, y, z) => { if ((x === 0 || x === 7) && (y === 0 || y === 6)) return null; if (z === 7 || z === 0) { const r = Math.floor(Math.max(Math.abs(x - 3.5), Math.abs(y - 3) + .5)); return r > 2 ? 0x74492f : r === 2 ? 0xf0cd92 : r === 1 ? 0xcf9a58 : 0xf0cd92; } return pal([0x8b5e42, 0x6f472f, 0xa07050], x, y >> 3, y); });
  if (m === 'stone') { const v = new Vox(8, 7, 8).box(0, 0, 0, 8, 7, 8, (x, y, z) => { const e = (x === 0 || x === 7) + (y === 0 || y === 6) + (z === 0 || z === 7); return e > 1 && hash(x, y, z, 61) > .35 ? null : pal([0x7c7893, 0x69657f, 0x8b87a0, 0x5b5771], x >> 1, y >> 1, z >> 1, 7); }); for (const [x, y] of [[2, 5], [3, 4], [3, 3], [4, 2], [5, 2]]) v.put(x, y, 7, 0x3d3a52); return v; }
  if (m === 'iron') return new Vox(10, 5, 7).box(0, 0, 0, 10, 5, 7, (x, y, z) => { const i = y >> 1; if (x < i || x > 9 - i || z < i || z > 6 - i) return null; return y === 4 ? 0xffffff : x === i || z === 6 - i ? pal([0xdfe5ef, 0xd0d8e5], x, y, z) : 0xb4bfd2; }, METAL, .02);
  if (m === 'redstone') { const v = new Vox(9, 9, 8), c = (x, y, z) => pal([0xf2384c, 0xd01f3c, 0xff6d6d], x, y >> 1, z); v.box(3, 0, 3, 3, 8, 3, c, GEM); v.box(4, 8, 4, 1, 1, 1, 0xff9a94, GEM); v.box(0, 0, 4, 2, 5, 2, c, GEM); v.box(6, 0, 1, 2, 6, 2, c, GEM); v.box(6, 0, 5, 2, 4, 2, c, GEM); v.box(1, 0, 1, 2, 3, 2, c, GEM); v.box(2, 0, 6, 2, 2, 2, c, GEM); return v; }
  const v = new Vox(9, 8, 9); [1, 3, 5, 7, 9, 9, 7, 5].forEach((w, y) => { const o = (9 - w) / 2; v.box(o, y, o, w, 1, w, (x, _, z) => (w > 3 && (x === o || x === o + w - 1) && (z === o || z === o + w - 1) ? null : y > 5 ? pal([0xd9fffb, 0xaaf6f0], x >> 1, y, z >> 1) : pal([0x62e0de, 0x3cc4cc, 0x8df0ea], x >> 1, y >> 1, z >> 1)), GEM); }); return v;
}
const cubeCache = {}; export const cube = (m) => (cubeCache[m] ??= still(m, matShape(m)));

/** Where a lane is mined, richer the deeper it has been dug. */
function lode(lane, depth, side) {
  const v = new Vox(20, 30, 13);
  if (lane === 0) { // a felled trunk, and what is cut from it
    const bark = (x, y, z) => pal(LOG, x, y >> 1, z), ring = (cx, cz) => (x, y, z) => { const r = Math.max(Math.abs(x + .5 - cx), Math.abs(z + .5 - cz)); return Math.floor(r) % 2 ? 0xd9a868 : 0xefcb92; };
    v.box(1, 0, 1, 10, 9, 9, bark); v.box(0, 0, 0, 12, 2, 11, bark); v.box(2, 9, 2, 8, 1, 7, ring(6, 5.5)); v.box(5, 10, 5, 1, 7, 1, 0x7a5038); v.box(5, 14, 5, 5, 4, 1, 0xdfe4ee, METAL);
    const n = depth; for (let k = 0; k < n; k++) { const x = 12 + (k === 2 ? 2 : (k % 2) * 4), y = k === 2 ? 4 : 0; v.box(x, y, 2, 4, 4, 10, (a, b, c) => (c === 11 ? ((a - x === 1 || a - x === 2) && (b - y === 1 || b - y === 2) ? 0xd9a868 : 0xefcb92) : bark(a, b, c))); }
  } else {
    const g = lane === 1 ? COL.stone : COL.deep, s = rock(g), h = 9 + depth * 2;
    v.box(1, 0, 1, 17, h, 9, (x, y, z) => { const e = (x === 1 || x === 17) + (y >= h - 2) + (z === 9); return e > 1 && hash(x >> 1, y >> 1, z >> 1) > .35 ? null : mixHex(s(x, y, z), 0xffffff, lane === 1 ? .1 : .06); });
    v.box(4, h - 1, 2, 9, 3, 6, (x, y, z) => (hash(x >> 1, y, z >> 1, 2) > .25 ? mixHex(s(x, y, z), 0xffffff, .14) : null)); v.box(0, 0, 8, 19, 3, 4, (x, y, z) => (hash(x >> 1, y >> 1, z >> 1, 4) > .45 ? s(x + 5, y, z) : null));
    const put = (kind, spots) => spots.forEach(([x, y, w, q], i) => { for (let a = 0; a < w; a++) for (let b = 0; b < q; b++) for (let z = 12; z > 0; z--) if (v.at(x + a, y + b, z)) { v.put(x + a, y + b, z + (hash(a, b, i) > .5 ? 1 : 0), pick(ORES[kind], hash(a, b, i, 3)), kind === 'iron' ? METAL : GEM, .05); v.put(x + a, y + b, z, pick(ORES[kind], hash(a, b, i, 3)), kind === 'iron' ? METAL : GEM, .05); break; } });
    if (lane === 1) { if (depth > 1) put('iron', [[4, 4, 3, 2], [12, 7, 2, 2]]); if (depth > 2) put('iron', [[8, 9, 3, 2], [14, 3, 2, 2]]); }
    else { put('iron', [[3, 5, 3, 2]]); put('redstone', [[11, 4, 3, 2], [8, 8, 2, 2]]); if (depth > 1) put('redstone', [[14, 8, 2, 3]]); if (depth > 2) put('diamond', [[6, 10, 3, 3], [12, 11, 2, 2]]); }
  }
  return v;
}
const lodes = {}; export const lodeFig = (lane, depth, side) => (lodes[lane + '/' + depth] ??= still('lode', lode(lane, depth, side)));

