// ── the rest of the folk: the deep, the raid, the compleated and the horrors, and the five players ─────────
import { CLOTH, EYE, FIRE, GEM, GLOW, LEAF, MATTE, METAL, Vox, hash, mixHex, pal } from './vox.js';
import { FIGS, Fig, axe, beast, bx, eyes, figure, handTorch, human, pickaxe, sword } from './folk.js';

/** Paint rows of letters on the front of a head, from its top down. A colour may bring its material: [hex, EYE]. */
const face = (v, x, y, z, s, rows, c) => rows.forEach((row, r) => [...row].forEach((ch, i) => {
  const k = c[ch]; if (k === undefined) return;
  const [hex, m] = Array.isArray(k) ? k : [k, MATTE];
  v.paint(x + i, y + s.hh - 1 - r, z + s.hd - 1, 1, 1, 1, hex, m, 0);
}));
const some = (list, k = 1) => (a, b, c) => pal(list, a >> k, b >> k, c >> k);
/** A pair of wings on a body part: `make(left)` paints one, its root at x = 0. */
const wings = (f, make, at, parent = 'body', open = 16) => {
  for (const s of [-1, 1]) { const v = make(); f.part(s < 0 ? 'wingL' : 'wingR', v, [at[0] * s, at[1], at[2]], [0, -v.h / 2, -v.d / 2], parent); }
  f.rest = { ...f.rest, wingL: { r: [0, 180 + open, 0] }, wingR: { r: [0, -open, 0] } };
  return f;
};
const plume = (w, h, cols, ragged = .3) => () => new Vox(w, h, 1).box(0, 0, 0, w, h, 1, (x, y) => (y < x * .45 || (y < x * .8 && hash(x, 3) < ragged) || y > h - 1 - Math.max(0, x - w * .6) * .6 ? null : pal(cols, x >> 1, y >> 1, 0)), CLOTH);

// ── the deep ──




figure('Ender Dragon', () => {
  const D = [0x2a2338, 0x221c2f, 0x342b46], f = beast('Ender Dragon', { b: [9, 8, 15], h: [8, 7, 9], l: [3, 4, 4], fur: some(D), leg: 0x2a2338, paw: 0x6a5f7c, neck: 11,
    body(v, x, y, z, b) { for (let k = 0; k < 5; k++) v.box(x + 4, 8, z + 1 + k * 3, 1, 2, 2, 0x8f86a3); v.box(x + 2, 5, z + b[2] - 1, 5, 6, 4, some(D)); },
    head(v, x, y, z, h) { const Z = z + h[2] - 1; v.box(x + 1, y, Z + 1, 6, 4, 4, some(D)); v.box(x + 1, y - 1, Z - 1, 6, 1, 6, 0x4a4060); v.paint(x + 2, y + 3, Z + 4, 1, 1, 1, 0x8f86a3); v.paint(x + 5, y + 3, Z + 4, 1, 1, 1, 0x8f86a3); v.paint(x + 1, y + 5, Z, 2, 1, 1, 0xe88cff, EYE, 0); v.paint(x + 5, y + 5, Z, 2, 1, 1, 0xe88cff, EYE, 0); for (const a of [1, 6]) v.box(x + a, y + h[1], z + 1, 1, 3, 2, 0x8f86a3); },
    tail: [new Vox(5, 6, 14).box(0, 1, 4, 5, 4, 10, some(D)).box(1, 2, 0, 3, 3, 4, some(D)).box(2, 5, 5, 1, 1, 2, 0x8f86a3).box(2, 5, 10, 1, 1, 2, 0x8f86a3), [-2.5, -3, -14]] });
  return wings(f, () => new Vox(17, 2, 13).box(0, 0, 0, 17, 2, 13, (x, y, z) => (z > 10 - x * .1 ? (y ? 0x6a5f7c : null) : y ? null : z < 2 + ((x >> 2) % 2) * 2 + x * .25 ? null : x % 5 === 0 ? 0x4a4060 : 0x3a2f52), CLOTH), [4, 8, 1], 'body', 8);
});

// ── the raid ──
const VILLAGER = { size: { hh: 7, bh: 6, lh: 3 } };
const nose = (v, x, y, z, s, c) => v.box(x + 3, y + 1, z + s.hd, 1, 3, 1, c);
figure('Hollowed Villager', () => human('Hollowed Villager', { ...VILLAGER, skin: 0xb9b49c, shirt: 0x5d5148, sleeve: 0x4f453e, legs: 0x433a35, boots: 0x2f2a28,
  body(v, x, y, z, s) { v.box(x + 1, 0, z + s.bd, 4, s.bh - 1, 1, (a, b) => (hash(a, b, 4) > .8 ? null : 0x6b5e53), CLOTH); },
  head(v, x, y, z, s) { v.box(x - 1, y + 4, z - 1, s.hw + 2, 4, s.hd + 1, 0x4b423c, CLOTH); v.cut(x + 5, y + 7, z + 3, 3, 1, 4); face(v, x, y, z, s, ['.......', '.......', 'bbb.bbb', '.kk.kk.', '.kk.kk.', '.......', '..mmm..'], { b: 0x3b332e, k: 0x0f0d12, m: 0x3b332e }); v.paint(x + 1, y + 3, z + s.hd - 1, 1, 1, 1, 0xd8f0ff, EYE, 0); v.paint(x + 5, y + 3, z + s.hd - 1, 1, 1, 1, 0xd8f0ff, EYE, 0); nose(v, x, y, z, s, 0xa39e86); },
  right: pickaxe(0x9a96a8) }));




// ── the compleated: porcelain and black oil ──
const PORC = [0xeef0ea, 0xdfe3de, 0xf8f8f3], OILY = [0x1f1c28, 0x17141f, 0x2a2636];
const drips = (v, x, y, z, w, d, cols = 0x15121c) => { for (let a = 0; a < w; a++) { const n = Math.floor(hash(a, x, 9) * 4); for (let k = 0; k < n; k++) v.paint(x + a, y - k, z + d - 1, 1, 1, 1, cols, METAL, 0); } };
figure('Compleated Villager', () => human('Compleated Villager', { ...VILLAGER, skin: some(PORC, 0), shirt: some(OILY), sleeve: 0x2a2636, legs: 0x1f1c28, boots: 0x9aa3ac, hand: 0x9aa3ac,
  body(v, x, y, z, s) { v.box(x + 1, 0, z + s.bd, 4, s.bh, 1, 0xc9ceca, METAL); v.box(x + 2, 2, z + s.bd, 2, 2, 1, 0x58e0b0, GLOW); },
  head(v, x, y, z, s) { v.box(x - 1, y + 5, z - 1, s.hw + 2, 3, s.hd + 1, some(OILY), METAL); face(v, x, y, z, s, ['.......', '.......', '.......', '.gg.gg.', '.k...k.', '.k...k.', '.kmmmk.'], { g: [0x58e0b0, EYE], k: 0x15121c, m: 0x6a7078 }); nose(v, x, y, z, s, 0xcfd3cc); },
  left: [new Vox(3, 6, 3).box(1, 0, 1, 1, 6, 1, 0xc9ceca, METAL).box(0, 5, 0, 3, 1, 3, 0xc9ceca, METAL), [-1.5, -4, -1]] }));
figure('Phyrexian Walker', () => beast('Phyrexian Walker', { b: [9, 6, 10], h: [6, 5, 6], l: [2, 9, 2], fur: some(PORC), leg: (a, b, c) => (b > 5 ? 0xdfe3de : pal(OILY, a, b, c)), neck: 4,
  body(v, x, y, z, b) { v.box(x + 1, 6, z + 1, 7, 2, 8, some(PORC)); for (const k of [2, 5, 8]) v.box(x + 1, 7, z + k, 7, 1, 1, 0x1f1c28, METAL); v.box(x + 3, 8, z + 4, 3, 1, 3, 0x58e0b0, GLOW); drips(v, x, 3, z, b[0], b[2]); },
  head(v, x, y, z, h) { const Z = z + h[2] - 1; v.box(x + 1, y + 5, z + 2, 4, 1, 4, 0xdfe3de); v.paint(x + 1, y + 2, Z, 1, 2, 1, 0x58e0b0, EYE, 0); v.paint(x + 4, y + 2, Z, 1, 2, 1, 0x58e0b0, EYE, 0); v.box(x + 1, y - 2, Z, 1, 3, 1, 0x1f1c28, METAL); v.box(x + 4, y - 2, Z, 1, 3, 1, 0x1f1c28, METAL); } }));
figure('Carnophage', () => human('Carnophage', { size: { bw: 7, bh: 6, aw: 2, ad: 2, lh: 4 }, longArm: 2, skin: some([0x9a5a55, 0x8a4c49, 0xa96a62], 0), shirt: some([0x7d3f3d, 0x6e3535], 0), legs: 0x5b2f33, hand: 0xe6dcc8,
  body(v, x, y, z, s) { for (const b of [1, 3]) v.paint(x + 1, b, z + s.bd - 1, 5, 1, 1, 0xe6dcc8); v.box(x + 1, 5, z - 1, 5, 2, 2, 0x8a4c49); },
  head(v, x, y, z, s) { face(v, x, y, z, s, ['.......', '.yk.ky.', '.......', 'kkkkkkk', 'wkwkwkw', 'kwkwkwk'], { y: [0xffd45a, EYE], k: 0x2a1016, w: 0xf3ecdc }); v.box(x + 1, y - 1, z + s.hd - 1, 5, 1, 2, 0x9a5a55); } }));
figure('Phyrexian Crusader', () => human('Phyrexian Crusader', { size: { bw: 8, bh: 6, bd: 4, aw: 3, ad: 3, lh: 4 }, skin: 0xe6e8e2, shirt: some([0xd7dad4, 0xc4c9c4]), sleeve: some([0xc4c9c4, 0xb2b8b5], 0), legs: 0x2a2636, boots: 0xc4c9c4, belt: 0x8f2438,
  body(v, x, y, z, s) { v.box(x + 2, 0, z + s.bd, 4, 6, 1, 0x8f2438, CLOTH); v.box(x + 3, 2, z + s.bd, 2, 3, 1, 0x1f1c28); v.box(x, 0, z - 1, s.bw, s.bh + 1, 1, 0x7a1f33, CLOTH); },
  head(v, x, y, z, s) { v.box(x - 1, y + 1, z - 1, s.hw + 2, 6, s.hd + 2, some([0xe6e8e2, 0xd3d7d1]), METAL); v.box(x + 1, y + 3, z + s.hd, 5, 1, 1, 0x15121c); v.paint(x + 2, y + 3, z + s.hd, 1, 1, 1, 0xff5a4a, EYE, 0); v.paint(x + 4, y + 3, z + s.hd, 1, 1, 1, 0xff5a4a, EYE, 0); v.box(x + 3, y + 7, z, 1, 3, s.hd, 0x8f2438, CLOTH); },
  right: sword(0x2f2b3a, 14, 0x8f2438, 0xd7dad4) }));
figure('Sangromancer', () => wings(human('Sangromancer', { size: { bw: 6, bh: 6 }, skin: 0xe8d6d2, shirt: some([0x7a1f3a, 0x8f2445]), sleeve: 0x5a1830, legs: 0x3a1226, boots: 0x1f1c28, hand: 0xe8d6d2,
  body(v, x, y, z, s) { v.box(x - 1, 0, z, s.bw + 2, 3, s.bd + 1, 0x6a1a33, CLOTH); v.box(x - 1, 5, z - 1, s.bw + 2, 3, 3, 0x2a1020, CLOTH); },
  head(v, x, y, z, s) { v.box(x - 1, y + 4, z - 1, s.hw + 2, 3, s.hd + 1, 0x1f1622); v.box(x - 1, y - 2, z - 1, s.hw + 2, 7, 3, 0x1f1622); eyes(v, x, y, z, s, 0xff4a5a, { h: 1, glow: 1 }); v.paint(x + 2, y + 1, z + s.hd - 1, 3, 1, 1, 0x9a1f33); v.paint(x + 2, y, z + s.hd - 1, 1, 1, 1, 0xffffff); v.paint(x + 4, y, z + s.hd - 1, 1, 1, 1, 0xffffff); },
  left: [new Vox(5, 5, 5).ball(2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 0xff3a55, GLOW), [-2.5, -4, -1]] }), plume(12, 13, [0x5a1830, 0x6e1e3b, 0x4a1428], .6), [1.6, 5, -2.4], 'body', 34));
figure('Glissa, the Traitor', () => human('Glissa, the Traitor', { size: { bw: 6, bh: 6, lh: 5 }, skin: 0x7fa86a, shirt: some([0x3a3a48, 0x2c2b38], 0), sleeve: 0x7fa86a, legs: 0x4b5a48, boots: 0x9aa3ac, hand: 0xc9ceca, belt: 0xc47a3a,
  body(v, x, y, z, s) { v.box(x, 4, z + s.bd, s.bw, 1, 1, 0xc47a3a, METAL); v.box(x - 1, 5, z, s.bw + 2, 1, s.bd, 0xc9ceca, METAL); },
  head(v, x, y, z, s) { const h = some([0xc4622a, 0xd87a3a, 0xa84e22], 0); v.box(x - 1, y + 4, z - 1, s.hw + 2, 3, s.hd + 1, h); v.box(x - 1, y - 4, z - 2, s.hw + 2, 9, 3, h); v.box(x - 3, y + 2, z + 2, 2, 2, 1, 0x7fa86a); v.box(x + s.hw + 1, y + 2, z + 2, 2, 2, 1, 0x7fa86a); eyes(v, x, y, z, s, 0x58e0b0, { h: 1, glow: 1 }); v.paint(x + 1, y + 1, z + s.hd - 1, 1, 1, 1, 0x15121c); v.paint(x + 5, y + 1, z + s.hd - 1, 1, 1, 1, 0x15121c); },
  right: [new Vox(4, 12, 3).box(1, 0, 1, 2, 10, 1, (x, y) => (y > 2 ? 0xc9ceca : 0x1f1c28), METAL).box(1, 10, 1, 1, 2, 1, 0xf1f5f2, METAL), [-2, -2, -1.5]] }));
figure('Sheoldred, the Whispering One', () => {
  const f = human('Sheoldred, the Whispering One', { size: { hw: 7, hh: 7, hd: 6, bw: 7, bh: 8, bd: 4, lh: 9, lw: 2, ld: 2, aw: 2, ad: 2 }, longArm: 2, skin: some(PORC, 0), shirt: some(OILY), sleeve: 0x2a2636, legs: 0x1f1c28, hand: 0xdfe3de,
    body(v, x, y, z, s) { v.box(x + 1, 2, z + s.bd - 1, 5, 5, 1, 0x3a3548, METAL); v.box(x + 3, 4, z + s.bd - 1, 1, 2, 1, 0x58e0b0, GLOW); },
    head(v, x, y, z, s) { face(v, x, y, z, s, ['kkkkkkk', '.......', '.......', '.kk.kk.', '..g.g..', '.......', '..kkk..'], { k: 0x15121c, g: [0x58e0b0, EYE] }); v.box(x - 1, y - 3, z - 1, 9, 9, 3, 0x1f1c28, CLOTH); for (const [a, d] of [[x, -1], [x + 6, 1]]) { v.box(a, y + 7, z + 2, 1, 3, 2, 0x1f1c28, METAL); v.box(a + d, y + 9, z + 2, 1, 3, 2, 0x1f1c28, METAL); v.box(a + d * 2, y + 11, z + 2, 1, 1, 1, 0x3a3548, METAL); } } });
  f.part('belly', new Vox(14, 8, 14).box(0, 0, 0, 14, 8, 14, (x, y, z) => ((x === 0 || x === 13) + (y === 0 || y === 7) + (z === 0 || z === 13) > 1 ? null : pal(OILY, x >> 1, y >> 1, z >> 1)), METAL), [0, 4, -4], [-7, 0, -8]);
  for (const s of [-1, 1]) for (const k of [0, 1, 2]) { const v = new Vox(12, 11, 2).box(0, 0, 0, 12, 11, 2, (x, y) => (x < 7 ? (Math.abs(y - 5 - x * .7) < 1.1 ? 0x2a2636 : null) : Math.abs(y - (10 - (x - 7) * 2.2)) < 1.7 ? 0x3a3548 : null), METAL); f.part(`claw${s}${k}`, v, [s * 5, 1, -1 - k * 4], [0, -1, -1]); (f.rest ??= {})[`claw${s}${k}`] = { r: [0, s > 0 ? -32 + k * 32 : 212 - k * 32, 0] }; }
  return f;
});
figure('Vorinclex, Voice of Hunger', () => beast('Vorinclex, Voice of Hunger', { b: [12, 11, 15], h: [8, 8, 9], l: [4, 7, 4], fur: some([0x5b6b4a, 0x4d5c3e, 0x6c7d57]), leg: some([0x4d5c3e, 0x3f4c34]), paw: 0xe6dcc8, neck: 10,
  body(v, x, y, z, b) { for (let k = 0; k < 5; k++) v.box(x + 5, 11, z + 1 + k * 3, 2, 2 + (k & 1), 2, 0xe6dcc8); v.box(x - 1, 6, z + 9, 14, 5, 5, some([0x3f4c34, 0x35402c])); },
  head(v, x, y, z, h) { const Z = z + h[2] - 1; v.paint(x, y, z, h[0], h[1], h[2], some([0xefe7d6, 0xdfd5c1])); v.box(x + 1, y - 1, Z + 1, 6, 5, 3, 0xe6dcc8); v.paint(x + 1, y + 5, Z, 2, 2, 1, 0x1a1420); v.paint(x + 5, y + 5, Z, 2, 2, 1, 0x1a1420); v.paint(x + 2, y + 5, Z, 1, 1, 1, 0x9dff5a, EYE, 0); v.paint(x + 5, y + 5, Z, 1, 1, 1, 0x9dff5a, EYE, 0); for (const a of [1, 3, 5]) v.box(x + a, y - 2, Z + 3, 1, 2, 1, 0xffffff); for (const [a, d] of [[x - 1, -1], [x + h[0], 1]]) { v.box(a, y + 5, z + 3, 1, 2, 2, 0xcfc4ae); v.box(a + d, y + 6, z + 3, 1, 5, 2, 0xcfc4ae); v.box(a + 2 * d, y + 9, z + 3, 1, 4, 1, 0xe6dcc8); v.box(a + d, y + 4, z + 4, 1, 1, 6, 0xcfc4ae); } } }));
figure('Atraxa, Grand Unifier', () => {
  const f = wings(human('Atraxa, Grand Unifier', { size: { hw: 7, hh: 7, hd: 6, bw: 6, bh: 8, bd: 4, lh: 6, lw: 2, ld: 3, aw: 2, ad: 2 }, longArm: 1, skin: some(PORC, 0), shirt: some([0xe6e8e2, 0xcfd4d0]), sleeve: 0xdfe3de, legs: 0x2a2636, boots: 0xc9a24a, hand: 0xc9a24a,
    body(v, x, y, z, s) { v.box(x + 1, 1, z + s.bd - 1, 4, 5, 1, 0x1f1c28, METAL); v.box(x + 2, 3, z + s.bd - 1, 2, 2, 1, 0x58e0b0, GLOW); v.box(x - 1, 7, z, 8, 1, 4, 0xc9a24a, METAL); },
    head(v, x, y, z, s) { face(v, x, y, z, s, ['.......', '.......', '.......', 'kkkkkkk', '..g.g..', '.......', '..kkk..'], { k: 0x15121c, g: [0xffe27a, EYE] }); v.box(x - 1, y + 5, z - 1, 9, 3, 7, 0xc9a24a, METAL); for (const a of [0, 3, 6]) v.box(x + a, y + 8, z + 3, 1, a === 3 ? 4 : 2, 1, 0xf2d27a, METAL); } }), plume(17, 18, [0xf3f1e6, 0xe2dfd2, 0xffffff], .2), [1.6, 6, -2.4], 'body', 22);
  for (const s of [-1, 1]) f.part('low' + s, bx(2, 7, 2, 0xc9ceca, METAL), [s * 4, 4, 0], [-1, -7, -1], 'body');
  f.rest = { ...f.rest, 'low-1': { r: [-50, 0, -14] }, low1: { r: [-50, 0, 14] } }; return f;
});

// ── the horrors ──
figure('Lost Soul', () => {
  const f = new Fig('Lost Soul'), W = [0xcfe6f2, 0xb7d6ea, 0xe4f3fa], v = new Vox(10, 18, 9);
  v.box(1, 3, 1, 8, 14, 7, (x, y, z) => ((x === 1 || x === 8) + (z === 1 || z === 7) + (y > 15) > 1 ? null : pal(W, x >> 1, y >> 1, z >> 1)), CLOTH); v.box(1, 0, 1, 8, 3, 7, (x, y, z) => (hash(x >> 1, z >> 1, 2) * 4 > y + 1 ? null : 0xa4c8e0), CLOTH);
  v.paint(2, 11, 7, 2, 3, 1, 0x1b2a44, MATTE, 0); v.paint(6, 11, 7, 2, 3, 1, 0x1b2a44, MATTE, 0); v.paint(4, 7, 7, 2, 3, 1, 0x1b2a44, MATTE, 0); f.part('body', v, [0, 2, 0], [-5, 0, -4.5]);
  for (const s of [-1, 1]) f.part(s < 0 ? 'armL' : 'armR', new Vox(3, 7, 3).box(0, 0, 0, 3, 7, 3, (x, y) => (y === 0 && x !== 1 ? null : 0xb7d6ea), CLOTH), [s * 5, 10, 1], [-1.5, -6, -1.5], 'body');
  f.rest = { armL: { r: [-50, 0, -16] }, armR: { r: [-50, 0, 16] } }; f.kind = 'float'; return f;
});
figure('Whispering Wraith', () => {
  const f = new Fig('Whispering Wraith'), K = [0x3a3358, 0x2f2949, 0x463e69], v = new Vox(14, 22, 11);
  v.box(1, 0, 1, 12, 13, 9, (x, y, z) => { const r = 6 - y * .22; return Math.abs(x - 6.5) > r || Math.abs(z - 5) > r * .75 || (y < 4 && hash(x >> 1, z >> 1, 6) * 5 > y + 1) ? null : pal(K, x >> 1, y >> 1, z >> 1); }, CLOTH);
  v.box(2, 12, 1, 10, 9, 9, (x, y, z) => ((x === 2 || x === 11) + (y === 20) + (z === 1 || z === 9) > 1 ? null : pal(K, x >> 1, y >> 1, z >> 1)), CLOTH); v.cut(4, 13, 7, 6, 6, 3); v.box(4, 13, 6, 6, 6, 1, 0x0d0a18); v.paint(5, 16, 6, 1, 1, 1, 0x9fe8ff, EYE, 0); v.paint(8, 16, 6, 1, 1, 1, 0x9fe8ff, EYE, 0); v.box(6, 21, 2, 2, 1, 3, 0x2f2949, CLOTH);
  f.part('body', v, [0, 3, 0], [-7, 0, -5.5]); for (const s of [-1, 1]) f.part(s < 0 ? 'armL' : 'armR', new Vox(3, 9, 3).box(0, 2, 0, 3, 7, 3, 0x2f2949, CLOTH).box(1, 0, 1, 1, 2, 1, 0xcfe0ea), [s * 5.5, 12, 1], [-1.5, -8, -1.5], 'body');
  f.rest = { armL: { r: [-76, 0, -10] }, armR: { r: [-76, 0, 10] } }; f.kind = 'float'; return f;
});
figure('Shadow Crawler', () => beast('Shadow Crawler', { b: [6, 5, 12], h: [7, 6, 5], l: [2, 5, 2], fur: some([0x1f1b2b, 0x17141f, 0x292338]), leg: 0x1a1724, paw: 0xcfc8d8, neck: 3,
  body(v, x, y, z) { for (let k = 0; k < 4; k++) v.box(x + 2, 5, z + 1 + k * 3, 2, 1 + (k & 1), 1, 0x3a3350); }, head(v, x, y, z, h) { const Z = z + h[2] - 1; v.paint(x + 1, y + 3, Z, 2, 2, 1, 0xffffff, EYE, 0); v.paint(x + 4, y + 3, Z, 2, 2, 1, 0xffffff, EYE, 0); for (let a = 0; a < 7; a++) v.paint(x + a, y + (a & 1), Z, 1, 1, 1, 0xe9e4d6); } }));
figure('Sleep-Stealer', () => human('Sleep-Stealer', { size: { hw: 7, hh: 7, hd: 6, bw: 5, bh: 7, bd: 3, lh: 7, lw: 2, ld: 2, aw: 1, ad: 2 }, longArm: 4, skin: 0xb8a7d6, shirt: some([0x6a5a96, 0x5c4d86]), sleeve: 0x5c4d86, legs: 0x4a3e70, hand: 0xb8a7d6,
  head(v, x, y, z, s) { face(v, x, y, z, s, ['.......', '.......', '.......', '.kk.kk.', '.kg.gk.', '.......', '.mmmmm.'], { k: 0x1c1430, g: [0xfff2b0, EYE], m: 0x3a2f58 }); v.box(x - 1, y + 6, z - 1, 9, 2, 8, 0xf0ead8, CLOTH); v.box(x, y + 8, z, 7, 2, 6, 0x5b7fd0, CLOTH); v.box(x + 2, y + 10, z + 1, 5, 1, 4, 0x5b7fd0, CLOTH); v.box(x + 6, y + 8, z + 1, 3, 2, 3, 0x5b7fd0, CLOTH); v.box(x + 9, y + 6, z + 1, 2, 2, 2, 0xf0ead8, CLOTH); },
  right: [new Vox(8, 6, 4).box(0, 0, 0, 8, 6, 4, (x, y, z) => ((x === 0 || x === 7) && (y === 0 || y === 5) ? null : pal([0xf5efe2, 0xe6ddcb], x >> 1, y >> 1, z)), CLOTH), [-4, -5, -1]] }));
figure('Ratman', () => { const f = human('Ratman', { size: { bw: 6, bh: 5 }, skin: some([0x8a7466, 0x7b675a], 0), shirt: 0x5a6a4a, sleeve: 0x8a7466, legs: 0x4f433b, hand: 0xe0a99c, boots: 0xe0a99c,
  body(v, x, y, z, s) { v.box(x, 1, z + s.bd, 6, 1, 1, 0xd9a441); },
  head(v, x, y, z, s) { v.box(x + 2, y, z + s.hd, 3, 3, 3, 0x9a8576); v.box(x + 3, y + 2, z + s.hd + 3, 1, 1, 1, 0xf09aa0); v.box(x + 3, y - 1, z + s.hd + 2, 1, 1, 1, 0xffffff); for (const a of [x - 1, x + 5]) { v.box(a, y + 5, z + 2, 3, 4, 1, 0x7b675a); v.box(a + 1, y + 6, z + 3, 1, 2, 1, 0xe0a99c); } v.paint(x + 1, y + 3, z + s.hd - 1, 1, 1, 1, 0xff5a4a, EYE, 0); v.paint(x + 5, y + 3, z + s.hd - 1, 1, 1, 1, 0xff5a4a, EYE, 0); },
  back: [new Vox(8, 9, 6).ball(4, 4, 3, 4, 4, 3, some([0xa88a5c, 0x97794e], 0), CLOTH).box(3, 7, 2, 2, 2, 2, 0x6e4630), [-4, -7, -6]] });
  f.part('tail', new Vox(2, 2, 12).box(0, 0, 0, 2, 2, 12, 0xe0a99c), [0, 1, -2], [-1, -1, -11], 'body'); f.rest = { tail: { r: [-24, 0, 0] } }; return f; });
figure('Wither Skeleton', () => human('Wither Skeleton', { size: { bw: 5, bh: 7, bd: 3, lw: 2, ld: 2, lh: 6, aw: 1, ad: 2 }, skin: some([0x3a3644, 0x302c39], 0), shirt: 0x2b2833, legs: 0x3a3644, sleeve: 0x3a3644, hand: 0x3a3644,
  body(v, x, y, z, s) { for (const b of [1, 3, 5]) v.paint(x, b, z, s.bw, 1, s.bd, 0x15131b); },
  head(v, x, y, z, s) { face(v, x, y, z, s, ['.......', '.......', '.kk.kk.', '.kr.rk.', '...k...', '.w.w.w.'], { k: 0x0f0d14, r: [0xffa84a, EYE], w: 0x9a96a8 }); }, right: sword(0x77738a, 13, 0x4a4040, 0x5a5666) }));
figure('The Old Watcher', () => human('The Old Watcher', { size: { hw: 9, hh: 8, hd: 7, bw: 7, bh: 8, bd: 5, lh: 5, aw: 2, ad: 2 }, longArm: 2, skin: some([0x6d6a78, 0x5f5c6b]), shirt: some([0x4a4456, 0x3f394a]), sleeve: 0x3f394a, legs: 0x35303f, hand: 0xa8a2b0,
  body(v, x, y, z, s) { v.box(x - 1, 0, z - 1, s.bw + 2, 4, s.bd + 2, (a, b) => (b === 0 && a % 3 === 0 ? null : 0x3f394a), CLOTH); v.box(x + 1, 3, z + s.bd - 1, 5, 5, 1, some([0xb9b4bd, 0xa8a2b0], 0), CLOTH); },
  head(v, x, y, z, s) { v.box(x - 1, y + 4, z - 1, s.hw + 2, 5, s.hd + 1, some([0x4a4456, 0x3f394a]), CLOTH); v.box(x + 1, y + 1, z + s.hd - 1, 7, 6, 1, 0xf0ead8, GLOW); v.box(x + 3, y + 2, z + s.hd, 3, 4, 1, 0xf2a03a, EYE); v.box(x + 4, y + 3, z + s.hd, 1, 2, 1, 0x14101c, MATTE); v.box(x + 2, y - 4, z + s.hd - 2, 5, 5, 2, some([0xb9b4bd, 0xcfcad2], 0), CLOTH); },
  right: [new Vox(5, 24, 5).box(2, 0, 2, 1, 22, 1, 0x5a4634).box(1, 20, 1, 3, 3, 3, 0xf2a03a, GLOW).box(1, 23, 1, 3, 1, 3, 0x3a3444, METAL), [-2.5, -8, -2.5]] }));
figure('The Man from the Fog', () => human('The Man from the Fog', { size: { hw: 6, hh: 7, hd: 6, bw: 6, bh: 9, bd: 4, lh: 8, lw: 3, ld: 3, aw: 2, ad: 2 }, longArm: 2, skin: 0xe6ebee, shirt: some([0x3f4a57, 0x38424e]), sleeve: 0x38424e, legs: 0x2c343d, boots: 0x1f252c, hand: 0xe6ebee,
  body(v, x, y, z, s) { v.box(x + 2, 3, z + s.bd - 1, 2, 6, 1, 0xe6ebee); v.box(x + 2, 4, z + s.bd, 1, 4, 1, 0x1f252c); },
  head(v, x, y, z, s) { v.box(x - 2, y + 6, z - 2, 10, 1, 10, 0x252c34, CLOTH); v.box(x, y + 7, z, 6, 4, 6, 0x2c343d, CLOTH); v.paint(x, y + 7, z, 6, 1, 6, 0x7d8b98, CLOTH); v.paint(x + 1, y + 3, z + s.hd - 1, 1, 1, 1, 0xc3cdd4); v.paint(x + 4, y + 3, z + s.hd - 1, 1, 1, 1, 0xc3cdd4); } }));
figure('Cave Dweller', () => human('Cave Dweller', { size: { hw: 7, hh: 6, hd: 7, bw: 5, bh: 7, bd: 4, lh: 6, lw: 2, ld: 2, aw: 1, ad: 2 }, longArm: 6, skin: some([0xd9cdbf, 0xcabdaf], 0), shirt: some([0xcabdaf, 0xbcae9f], 0), sleeve: 0xcabdaf, legs: 0xbcae9f, hand: 0x8a5a55,
  body(v, x, y, z, s) { for (const b of [2, 4]) v.paint(x, b, z + s.bd - 1, 5, 1, 1, 0xa39484); },
  head(v, x, y, z, s) { face(v, x, y, z, s, ['.......', '.kk.kk.', '.kg.gk.', 'rrrrrrr', 'rwrwrwr', 'rrrrrrr'], { k: 0x2a1c22, g: [0xffffff, EYE], r: 0x6a1a26, w: 0xffffff }); } }));
figure('Skinwalker', () => human('Skinwalker', { size: { hw: 5, hh: 6, hd: 6, bw: 6, bh: 7, bd: 4, lh: 7, lw: 2, ld: 3, aw: 2, ad: 2 }, longArm: 4, skin: some([0xefe7d6, 0xdfd5c1], 0), shirt: some([0x5a4334, 0x4c382b]), sleeve: 0x4c382b, legs: 0x4c382b, hand: 0x2a1f1a, boots: 0x2a1f1a,
  body(v, x, y, z, s) { v.box(x, 5, z - 1, 6, 4, s.bd + 2, some([0x6b5140, 0x5a4334], 0)); },
  head(v, x, y, z, s) { v.box(x + 1, y, z + s.hd, 3, 4, 3, 0xefe7d6); v.box(x + 1, y + 1, z + s.hd + 3, 3, 1, 1, 0x2a1f1a); v.paint(x, y + 3, z + s.hd - 1, 1, 2, 1, 0x1a1218); v.paint(x + 4, y + 3, z + s.hd - 1, 1, 2, 1, 0x1a1218); v.paint(x, y + 3, z + s.hd - 1, 1, 1, 1, 0xff7a4a, EYE, 0); v.paint(x + 4, y + 3, z + s.hd - 1, 1, 1, 1, 0xff7a4a, EYE, 0); for (const [a, d] of [[x, -1], [x + 4, 1]]) { v.box(a, y + 6, z + 2, 1, 2, 1, 0xa88a6a); v.box(a + d, y + 7, z + 2, 1, 3, 1, 0xa88a6a); v.box(a + 2 * d, y + 9, z + 2, 1, 3, 1, 0xb89a78); v.box(a + 3 * d, y + 8, z + 2, 1, 1, 1, 0xb89a78); v.box(a, y + 9, z + 2, 1, 2, 1, 0xb89a78); } } }));

// ── what the names call for, in shapes of our own ──
/** A walking powder keg: painted staves, two hoops, a lit fuse and four stub feet. */
figure('Creeper', () => {
  const f = new Fig('Creeper'), G = [0x4f9a6a, 0x438a5e, 0x5fae79], H = 0x3a3644;
  const stave = (x, y, z) => { const a = Math.atan2(z - 5.5, x - 5.5); return pal(G, Math.floor(a * 3.2), 0, 7); };
  const round = (h, r, col, m) => new Vox(12, h, 12).box(0, 0, 0, 12, h, 12, (x, y, z) => (Math.hypot(x - 5.5, z - 5.5) < r(y) ? col(x, y, z) : null), m);
  const b = round(6, (y) => 5 + Math.min(1, y * .4), stave); b.paint(0, 1, 0, 12, 1, 12, H, METAL); 
  f.part('body', b, [0, 3, 0], [-6, 0, -6]);
  const v = round(12, (y) => (y < 6 ? 6 - Math.max(0, y - 3) * .4 : y === 6 ? 4.2 : 0), (x, y, z) => (y === 6 ? 0xc99a62 : stave(x, y, z))); v.paint(0, 4, 0, 12, 1, 12, H, METAL);
  for (const a of [2, 7]) { v.box(a, 1, 10, 3, 3, 1, 0x1f2a24); v.paint(a + 1, 1, 10, 1, 2, 1, 0xffd45a, EYE, 0); }
  for (const [x, y] of [[2, -1], [3, 0], [4, -1], [5, 0], [6, -1], [7, 0], [8, -1], [9, 0]]) b.box(x, 4 + y, 11, 1, 1, 1, 0x1f2a24);
  v.box(5, 7, 5, 2, 1, 2, H); v.box(6, 8, 6, 1, 2, 1, 0xe6dcc8); v.box(7, 9, 6, 1, 1, 1, 0xe6dcc8); v.box(7, 10, 6, 1, 1, 1, 0xffe9a0, FIRE); v.box(7, 11, 6, 1, 1, 1, 0xff8a2a, FIRE);
  f.part('head', v, [0, 6, 0], [-6, 0, -6], 'body');
  for (const [n, x, z] of [['FL', -3, 3], ['FR', 3, 3], ['BL', -3, -3], ['BR', 3, -3]]) f.part('leg' + n, bx(3, 3, 3, (a, b1) => (b1 === 0 ? H : 0x8a5f3c)), [x, 3, z], [-1.5, -3, -1.5]);
  f.kind = 'creep'; return f;
});
figure('Hidden Creeper', () => FIGS.Creeper);
/** Out of the field at night, in what he was buried in. */
const STRAW = [0xe0b65a, 0xcfa24a, 0xecc870];
figure('Zombie', () => human('Zombie', { size: { hw: 7, hh: 6, hd: 6, bw: 7, bh: 6, bd: 4 }, skin: some([0x93a889, 0x869b7d, 0xa0b495], 0), shirt: some([0xb0623a, 0xa15631], 0), legs: 0x57483f, boots: 0x6f7f6a, hand: 0x93a889, belt: 0x3d322c,
  arm(v, left) { if (left) v.paint(0, 0, 0, 2, 5, 3, 0x93a889); }, body(v, x, y, z, s) { v.box(x + 1, 0, z + s.bd, 1, 6, 1, 0x57483f); v.box(x + 5, 0, z + s.bd, 1, 6, 1, 0x57483f); v.paint(x + 3, 2, z + s.bd - 1, 2, 2, 1, 0xd9b26a); },
  head(v, x, y, z, s) { v.box(x - 2, y + 5, z - 2, s.hw + 4, 1, s.hd + 4, (a, b, c) => (hash(a, c, 2) > .9 ? null : pal(STRAW, a, 0, c >> 1))); v.box(x + 1, y + 6, z + 1, 5, 2, 4, some(STRAW, 0)); v.paint(x + 1, y + 6, z + 1, 5, 1, 4, 0x8f2438); face(v, x, y, z, s, ['.......', '.......', '.kk....', '.yk.kk.', '.......', '..kwk..'], { k: 0x2b2a26, y: [0xffe06a, EYE], w: 0xf0ead8 }); } }));
figure('Zombie Child', () => human('Zombie Child', { size: { hw: 7, hh: 6, hd: 6, bw: 4, bh: 3, bd: 3, lh: 2, lw: 2, ld: 2, aw: 1, ad: 2 }, skin: some([0x9db292, 0x8fa585], 0), shirt: 0xe0c48a, legs: 0x57483f,
  head(v, x, y, z, s) { v.box(x - 1, y + 3, z - 1, s.hw + 2, 4, 5, some([0xc2574a, 0xb24a3f], 0), CLOTH); v.box(x, y + 6, z, s.hw, 1, s.hd, 0xc2574a, CLOTH); v.box(x + 5, y + 7, z - 1, 2, 2, 2, 0xf2ead8); face(v, x, y, z, s, ['.......', '.......', '.......', '.y...y.', '.......', '..kwk..'], { k: 0x2b2a26, y: [0xffe06a, EYE], w: 0xf0ead8 }); } }));
/** The night itself, on two long legs: stars go round in it, and two slits look out. */
figure('Enderman', () => { const N = some([0x2b2a5e, 0x24234f, 0x343370], 0), stars = (v) => v.paint(0, 0, 0, v.w, v.h, v.d, (x, y, z) => (hash(x, y, z, 31) > .955 ? 0xe9ecff : null), GEM, 0);
  const f = human('Enderman', { size: { hw: 5, hh: 9, hd: 5, bw: 6, bh: 8, bd: 4, lh: 9, lw: 2, ld: 2, aw: 1, ad: 2 }, longArm: 6, skin: N, shirt: N, legs: N, sleeve: N, hand: 0xb9c4ff,
    body(v, x, y, z, s) { v.box(x - 1, 5, z - 1, s.bw + 2, 3, s.bd + 2, (a, b, c) => (b === 5 && hash(a, c, 4) > .5 ? null : 0x3d3b82), CLOTH); stars(v); },
    head(v, x, y, z, s) { v.box(x + 1, y + 9, z - 1, 3, 2, 4, N); v.box(x + 1, y + 10, z - 3, 2, 2, 3, N); stars(v); v.paint(x, y, z + s.hd - 1, 5, 9, 1, N); for (const a of [1, 3]) v.paint(x + a, y + 3, z + s.hd - 1, 1, 4, 1, 0xc05cff, EYE, 0); } });
  return f; });
/** A suit of plates with a stove where the heart would be. */
figure('Iron Golem', () => {
  const I = [0xa9b4c4, 0x9aa6b8, 0xb8c2d0], P = (a, b, c) => ((a % 5 === 0 && b % 5 === 0) ? 0x6b7688 : pal(I, a >> 2, b >> 2, c >> 2)), f = human('Iron Golem', { size: { hw: 7, hh: 6, hd: 6, bw: 13, bh: 10, bd: 7, lh: 6, lw: 4, ld: 5, aw: 4, ad: 5 }, longArm: 4, skin: P, shirt: P, legs: 0x6b7688, hand: 0x5a6478, boots: 0x5a6478, sleeve: P,
    body(v, x, y, z, s) { v.cut(x, 0, z, 2, 3, s.bd); v.cut(x + s.bw - 2, 0, z, 2, 3, s.bd); v.paint(x, 9, z, s.bw, 1, s.bd, 0xc98a3c, METAL); v.box(x + 3, 2, z + s.bd - 1, 7, 5, 2, 0x4a5468, METAL); v.box(x + 4, 3, z + s.bd, 5, 3, 1, (a) => ((a & 1) ? 0xff9a3a : 0x3a3444), FIRE); v.box(x + 2, 10, z, 2, 3, 2, 0x5a6478, METAL); v.box(x + 2, 12, z, 2, 1, 2, 0x3a3444); },
    arm(v) { v.box(0, 5, 0, 4, 1, 5, 0xc98a3c, METAL); v.box(0, v.h - 3, 0, 4, 3, 5, 0x8a96aa, METAL); },
    head(v, x, y, z, s) { v.box(x + 1, y + 6, z + 1, 5, 1, 4, P); v.box(x, y + 2, z + s.hd, 7, 1, 1, 0x3a3444); v.box(x + 1, y + 2, z + s.hd - 1, 5, 2, 1, 0x1f1c28); v.paint(x + 2, y + 3, z + s.hd - 1, 1, 1, 1, 0xffc65a, EYE, 0); v.paint(x + 4, y + 3, z + s.hd - 1, 1, 1, 1, 0xffc65a, EYE, 0); v.box(x + 3, y + 7, z, 1, 2, 5, 0xc98a3c, METAL); } }); f.big = 1.35; return f;
});
figure('Pillager Patrol', () => human('Pillager Patrol', { size: { hh: 7, bh: 6, bw: 7 }, skin: 0xb9835f, shirt: 0x6e4a3a, sleeve: 0x8a5d46, legs: 0x3d3a4c, boots: 0x2c2733, belt: 0xd9a441,
  body(v, x, y, z, s) { v.box(x - 1, 4, z - 1, s.bw + 2, 2, s.bd + 2, 0x4c3a5a, CLOTH); v.box(x + 1, 1, z + s.bd, 1, 4, 1, 0xd9a441, METAL); },
  head(v, x, y, z, s) { v.box(x - 1, y + 4, z - 1, s.hw + 2, 4, s.hd + 1, 0x4c3a5a, CLOTH); v.box(x - 1, y, z - 1, s.hw + 2, 5, 3, 0x4c3a5a, CLOTH); v.box(x, y, z + s.hd - 1, s.hw, 3, 2, (a, b) => (b === y && (a & 1) ? null : 0xc23b43), CLOTH); eyes(v, x, y, z, s, 0x22202c, { row: 3, h: 1, white: 0xffffff, whiteIn: 1 }); },
  back: (() => { const v = new Vox(9, 22, 2); v.box(4, 0, 0, 1, 22, 1, 0x7d5238); v.box(0, 11, 1, 9, 10, 1, (a, b) => (b < 14 && Math.abs(a - 4) < 14 - b ? null : 0xc23b43), CLOTH); v.paint(2, 15, 1, 5, 1, 1, 0xf6e7c6); v.paint(4, 17, 1, 1, 3, 1, 0xf6e7c6); v.paint(3, 18, 1, 3, 1, 1, 0xf6e7c6); return [v, [-4.5, -7, -2]]; })(),
  right: (() => { const v = new Vox(9, 3, 11); v.box(4, 0, 0, 1, 2, 10, 0x7d5238); v.box(0, 1, 8, 9, 1, 1, 0x8c8296, METAL); v.box(0, 1, 6, 1, 1, 2, 0x8c8296, METAL); v.box(8, 1, 6, 1, 1, 2, 0x8c8296, METAL); v.box(4, 2, 2, 1, 1, 9, 0xf2ecdf); return [v, [-4.5, -1, -2]]; })(),
}));
/** A bee of a postman: striped, on four thin wings, a parcel in its arms. */
figure('Allay Courier', () => wings(human('Allay Courier', {
  size: { hw: 7, hh: 6, hd: 6, bw: 5, bh: 5, bd: 4, lh: 2, lw: 2, ld: 2, aw: 1, ad: 2 }, skin: 0xffd66e, shirt: (x, y) => (y & 1 ? 0x5a3b2a : 0xf6b93b), legs: 0x5a3b2a, sleeve: 0xf6b93b,
  head(v, x, y, z, s) { v.box(x, y + 6, z, 7, 2, 6, 0x2f7fc6, CLOTH); v.box(x, y + 6, z + 6, 7, 1, 2, 0x25619a, CLOTH); v.box(x + 3, y + 7, z + 6, 1, 1, 1, 0xf6e7c6); face(v, x, y, z, s, ['.......', '.......', '.k...k.', '.k...k.', 'p..m..p'], { k: 0x2b2036, m: 0xb5702f, p: 0xf79a6a }); },
  left: [new Vox(6, 5, 5).box(0, 0, 0, 6, 5, 5, (x, y, z) => (x === 0 || x === 5 || y === 0 || y === 4 ? 0x6e4630 : pal([0xb87a42, 0xc68a50], x, y, z))).paint(2, 2, 4, 2, 1, 1, 0xf2c14a, METAL), [-1, -2.5, -1]],
}), () => new Vox(9, 10, 1).box(0, 0, 0, 9, 10, 1, (x, y) => ((y > 4 ? (x - 5) ** 2 / 16 + (y - 7) ** 2 / 6 : (x - 3.5) ** 2 / 9 + (y - 2.5) ** 2 / 4) < 1.05 || (x < 3 && y === 5) ? 0xe6f6ff : null), GEM), [1.8, 5, -2], 'body', 28));
/** An old fish of the deep, all mouth, a lamp hung before it. */
figure('Elder Guardian', () => {
  const f = new Fig('Elder Guardian'), S = [0x4c6f7f, 0x416272, 0x5a8090], b = new Vox(20, 18, 20).ball(10, 9, 9, 8.6, 7.6, 8.8, some(S)); b.paint(3, 1, 0, 14, 4, 20, 0x9fb8ae);
  b.box(4, 4, 15, 12, 4, 5, -1); b.ball(10, 6, 11, 6, 3, 5, 0x3a1626); for (const [x, h] of [[4, 2], [6, 3], [9, 2], [11, 3], [14, 2]]) b.box(x, 4, 16, 1, h, 1, 0xf6efdd); for (const x of [5, 8, 12, 14]) b.box(x, 7, 16, 1, 1, 1, 0xf6efdd);
  for (const x of [3, 14]) { b.box(x, 10, 14, 3, 3, 3, 0xf6efdd); b.paint(x + 1, 10, 16, 1, 2, 1, 0x1a1626, MATTE, 0); } b.box(3, 13, 14, 4, 1, 3, 0x35525f); b.box(13, 13, 14, 4, 1, 3, 0x35525f);
  f.part('body', b, [0, 3, 0], [-10, -1, -9]);
  f.part('lamp', new Vox(3, 9, 12).box(1, 0, 0, 1, 6, 1, 0x35525f).box(1, 6, 1, 1, 1, 7, 0x35525f).box(1, 5, 8, 1, 1, 1, 0x35525f).box(0, 2, 7, 3, 3, 3, 0xbff7ff, GLOW), [0, 15, 3], [-1.5, 0, 0], 'body');
  f.part('tail', new Vox(3, 12, 7).box(1, 4, 3, 1, 4, 4, some(S, 0)).box(1, 0, 0, 1, 12, 3, (a, c) => (Math.abs(c - 5.5) < 1.5 ? null : 0xd98a4a)), [0, 7, -8], [-1.5, -6, -6], 'body');
  for (const s of [-1, 1]) { f.part(s < 0 ? 'finL' : 'finR', new Vox(6, 6, 1).box(0, 0, 0, 6, 6, 1, (x, y) => (Math.abs(y - 3) > 1 + x * .4 ? null : 0xd98a4a)), [8 * s, 6, 0], [0, -3, 0], 'body'); }
  f.rest = { finL: { r: [0, 200, 0] }, finR: { r: [0, -20, 0] } }; f.kind = 'float'; return f;
});
/** It cannot see and does not need to: a bear of stone, crystals grown through its back. */
figure('Warden', () => human('Warden', {
  size: { hw: 11, hh: 8, hd: 8, bw: 13, bh: 9, bd: 7, lh: 4, lw: 5, ld: 5, aw: 5, ad: 5 }, longArm: 3, skin: some([0x5b6478, 0x4f586c, 0x687287]), shirt: some([0x5b6478, 0x4a5366, 0x646e83]), legs: 0x434b5d, hand: 0xd8d2c4, boots: 0x3a4152,
  body(v, x, y, z, s) { v.paint(x + 3, 0, z + s.bd - 1, 7, 7, 1, 0x7d879a); v.paint(x + 5, 1, z + s.bd - 1, 3, 4, 1, (a, b) => ((a - x === 6) || b === 2 || b === 3 ? 0x3fe6dc : 0x2a5f6e), EYE, 0); },
  arm(v) { v.box(0, v.h - 3, 1, 5, 3, 4, 0x727c91); v.paint(0, 0, 0, 5, 1, 5, 0xe9e2d2); },
  back: (() => { const v = new Vox(13, 13, 6); for (const [a, b, c, h] of [[1, 2, 2, 6], [4, 1, 1, 10], [7, 2, 2, 8], [10, 1, 1, 6], [6, 0, 0, 5], [3, 0, 3, 5]]) v.box(a, b, c, 2, h, 2, (x, y) => (y > b + h - 3 ? 0xf0d9ff : 0xa06be0), GEM); return [v, [-6.5, -6, -4]]; })(),
  head(v, x, y, z, s) { const Z = z + s.hd; v.box(x + 2, y, Z, 7, 4, 3, 0x7d879a); v.box(x + 4, y + 3, Z + 3, 3, 1, 1, 0x232836); v.box(x + 2, y, Z + 2, 7, 1, 1, 0x232836); for (const a of [2, 5, 8]) v.paint(x + a, y + 1, Z + 2, 1, 1, 1, 0xf6efdd); for (const a of [x, x + 8]) v.box(a, y + 7, z + 2, 3, 3, 2, 0x4f586c); v.paint(x + 1, y + 5, Z - 1, 3, 1, 1, 0x3a4152); v.paint(x + 7, y + 5, Z - 1, 3, 1, 1, 0x3a4152); v.box(x + 5, y + 7, z + 1, 1, 4, 1, 0xc79bff, GEM); v.box(x + 4, y + 7, z + 4, 1, 3, 1, 0xa06be0, GEM); },
}));
/** Something that has moved into a shell and watches from it on two stalks. */
figure('Shulker Sentry', () => {
  const f = new Fig('Shulker Sentry'), C = [0xe8a27c, 0xdc9068, 0xf2b692], ridge = (x, y, z) => (Math.floor(Math.hypot(x - 7.5, z - 4) * .8) & 1 ? pal(C, x >> 1, y, z >> 1) : 0xf6dcc2);
  const half = (h, up) => new Vox(16, h, 16).box(0, 0, 0, 16, h, 16, (x, y, z) => { const r = (x - 7.5) ** 2 / 60 + (z - 7) ** 2 / 56 + (up ? y / h : 1 - (y + 1) / h) ** 2 * .75; return r > 1 ? null : ridge(x, y, z); });
  f.part('body', half(6, false), [0, 0, 0], [-8, 0, -8]); f.part('head', new Vox(8, 9, 6).box(0, 0, 0, 8, 4, 6, some([0x6fae9f, 0x5f9d90], 0)), [0, 4, 1], [-4, 0, -3], 'body');
  const e = f.by.head.vox; for (const x of [1, 5]) { e.box(x, 4, 3, 1, 2, 1, 0x6fae9f); e.box(x - (x > 1 ? 0 : 1), 5, 3, 3, 3, 3, 0xf8f4e6); e.paint(x + (x > 1 ? 1 : 0), 6, 5, 1, 1, 1, 0x231a33, MATTE, 0); } e.paint(3, 1, 5, 2, 1, 1, 0x35665c);
  f.part('lid', half(6, true), [0, 8, -6], [-8, 0, -2], 'body'); f.rest = { lid: { r: [-34, 0, 0] } }; f.kind = 'float'; return f;
});
/** A night moth with a whole face on its wings. */
figure('Phantom', () => {
  const f = new Fig('Phantom'), B = [0x8c7f9c, 0x7b6f8c, 0x9d90ab];
  f.part('body', new Vox(6, 6, 14).box(1, 1, 0, 4, 4, 14, (x, y, z) => (z % 3 === 0 ? 0x5e5470 : pal(B, x, y, z >> 1))).box(0, 0, 9, 6, 6, 4, some([0xd8cfe0, 0xc9bfd4], 0)), [0, 5, 0], [-3, -2, -7]);
  const h = new Vox(9, 9, 6).box(1, 0, 0, 7, 5, 5, some(B)); for (const x of [1, 6]) h.box(x, 1, 4, 2, 3, 2, 0xffe06a, EYE); for (const x of [2, 6]) { h.box(x, 5, 3, 1, 3, 1, 0x5e5470); h.box(x + (x > 4 ? 1 : -1), 7, 3, 1, 2, 1, 0x5e5470); }
  f.part('head', h, [0, 0, 6], [-4.5, -2, 0], 'body');
  wings(f, () => new Vox(16, 2, 14).box(0, 1, 0, 16, 1, 14, (x, _, z) => { if (z > 13 - Math.abs(x - 10) * .4 || z < Math.max(0, 5 - x * .8) + (x > 12 ? x - 12 : 0)) return null; const r = Math.hypot(x - 9.5, z - 7.5); return r < 1.2 ? 0x231a33 : r < 2.6 ? 0xf2c14a : r < 3.6 ? 0x4a4060 : x > 13 ? 0xd8cfe0 : pal(B, x >> 1, 0, z >> 1); }, CLOTH), [2, 1, 1], 'body', 6);
  f.kind = 'float'; return f;
});
/** A street lamp's fire that would not go out: it left with the lantern. */
figure('Blaze', () => {
  const f = new Fig('Blaze'), K = 0x3a3444, v = new Vox(12, 17, 12);
  v.ball(6, 6, 6, 4, 4.6, 4, (x, y, z) => (hash(x, y, z, 2) > .5 ? 0xffb63a : 0xff8a2a), FIRE); for (const [x, z] of [[1, 1], [10, 1], [1, 10], [10, 10]]) v.box(x, 1, z, 1, 10, 1, K, METAL);
  v.box(0, 0, 0, 12, 1, 12, K, METAL); v.box(0, 11, 0, 12, 1, 12, K, METAL); v.box(2, 12, 2, 8, 1, 8, 0x4c465a, METAL); v.box(4, 13, 4, 4, 1, 4, K, METAL); v.box(4, 14, 5, 1, 2, 1, K, METAL).box(7, 14, 5, 1, 2, 1, K, METAL).box(4, 16, 5, 4, 1, 1, K, METAL);
  for (const x of [3, 7]) v.box(x, 5, 10, 2, 3, 1, 0xfffbe0, EYE); v.box(4, 3, 10, 4, 1, 1, 0xfffbe0, EYE); f.part('head', v, [0, 8, 0], [-6, 0, -6]);
  f.part('spin', new Vox(20, 6, 20).box(0, 0, 0, 20, 6, 20, (x, y, z) => { for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; if (Math.abs(x - (9.5 + Math.cos(a) * 8.6)) < 1.1 && Math.abs(z - (9.5 + Math.sin(a) * 8.6)) < 1.1 && Math.abs(y - (k & 1 ? 3.5 : 1.5)) < 1.1) return k & 1 ? 0xffb63a : 0xff7a2a; } return null; }, FIRE), [0, 5, 0], [-10, 0, -10]);
  f.part('smoke', new Vox(8, 8, 8).box(2, 0, 2, 4, 8, 4, (x, y, z) => (hash(x, y, z, 3) > .72 ? 0xffa030 : null), FIRE), [0, 0, 0], [-4, 0, -4]); f.kind = 'float'; return f;
});
/** Three goats' skulls on one cold wind. */
figure('Wither', () => {
  const f = new Fig('Wither'), B = [0xe9e2d2, 0xdad2c0, 0xf3eddf], K = [0x3a3a5c, 0x2f2f4e, 0x484872];
  const skull = (n) => { const v = new Vox(n + 8, n + 8, n + 6), q = 4; v.box(q, 2, 1, n, n, n - 1, some(B, 0)); v.box(q + 1, 0, n - 1, n - 2, n - 2, 4, some(B, 0)); v.box(q + 1, 1, n + 2, 1, 1, 1, 0x2b2440); v.box(q + n - 2, 1, n + 2, 1, 1, 1, 0x2b2440); for (const x of [q, q + n - 2]) { v.box(x, n - 2, n - 1, 2, 2, 1, 0x1f1c33); v.paint(x + (x > q ? 0 : 1), n - 2, n - 1, 1, 1, 1, 0x8ff0ff, EYE, 0); }
    for (const s of [-1, 1]) { const x = s < 0 ? q - 1 : q + n; v.box(x, n, 2, 1, 2, 2, 0x6d6484); v.box(x + s, n + 1, 1, 1, 3, 2, 0x5c5474); v.box(x + 2 * s, n + 3, 1, 1, 3, 1, 0x6d6484); } return v; };
  f.part('body', new Vox(22, 16, 12).box(0, 0, 0, 22, 16, 12, (x, y, z) => { const t = y / 16, r = 1.2 + t * 3.4 + Math.sin(y * 1.3) * .8, cx = 10.5 + Math.sin(y * .8) * 1.4 * (1 - t); if (y > 11 && Math.abs(x - 10.5) < 9.5 && Math.abs(z - 5.5) < 2 && y < 14) return pal(K, x >> 1, y, z); return Math.hypot(x - cx, z - 5.5) < r && (y + Math.floor(Math.atan2(z - 5.5, x - cx) * 2)) % 4 !== 0 ? pal(K, x >> 1, y >> 1, z >> 1) : null; }, CLOTH), [0, 2, 0], [-11, 0, -6]);
  f.part('head', skull(7), [0, 15, 0], [-7.5, -2, -3], 'body'); f.part('headL', skull(5), [-9, 13, 0], [-6.5, -2, -2], 'body'); f.part('headR', skull(5), [9, 13, 0], [-6.5, -2, -2], 'body');
  f.rest = { headL: { r: [0, -20, 8] }, headR: { r: [0, 20, -8] } }; f.kind = 'float'; return f;
});
figure('Compleated Steve', () => human('Compleated Steve', { size: { hw: 8, hh: 7, hd: 7, bw: 7, bh: 6, bd: 4, lh: 4, lw: 3, ld: 3, aw: 3, ad: 3 }, skin: 0xb98a70, shirt: 0xc9a06a, legs: 0x4b3b33, boots: 0x1f1c28, hand: 0x1f1c28,
  body(v, x, y, z, s) { v.box(x + 1, 0, z + s.bd, 5, 5, 1, 0x7a4a34, CLOTH); v.paint(x + 3, 0, z, 4, 6, 5, some(OILY, 0), METAL); drips(v, x, 5, z, 7, s.bd); },
  arm(v, left) { if (!left) v.box(0, 0, 0, 3, v.h, 3, some(OILY, 0), METAL); },
  head(v, x, y, z, s) { const R = some([0x8f3b2c, 0x7d3226], 0); v.box(x - 1, y + 6, z - 1, s.hw + 2, 2, s.hd + 1, R); v.box(x + 1, y + 8, z, 5, 2, s.hd - 1, R); v.paint(x + 4, y, z, 4, 6, s.hd, some(PORC, 0)); face(v, x, y, z, s, ['........', '........', '........', '.wb..gg.', '.wb..kk.', '...nnk.k', 'rrrr.k..'], { w: 0xffffff, b: 0x3a5a3a, g: [0x58e0b0, EYE], k: 0x15121c, n: 0x9a6c55, r: 0x8f3b2c }); v.box(x + 7, y + 7, z + 3, 1, 3, 2, 0xdfe3de); },
  right: sword(0x8fd9c0, 10, 0x1f1c28, 0x6a7078) }));
/** The one who was here before you: snow for hair, a coat of the old mine, and nothing in the eyes but light. */
figure('Herobrine', () => human('Herobrine', { size: { hw: 7, hh: 7, hd: 6, bw: 7, bh: 9, bd: 4, lh: 6, lw: 3, ld: 3, aw: 2, ad: 3 }, longArm: 2, skin: some([0xc3c7d6, 0xb4b9ca], 0), shirt: some([0x3b3f5c, 0x32364f], 0), sleeve: 0x3b3f5c, hand: 0xc3c7d6, legs: 0x272a40, boots: 0x1c1e30,
  body(v, x, y, z, s) { v.box(x - 1, 0, z - 1, s.bw + 2, 4, s.bd + 2, (a, b, c) => ((a > x + 1 && a < x + 5 && c > z + 2) || (b === 0 && hash(a, c, 6) > .5) ? null : 0x32364f), CLOTH); v.box(x - 1, 7, z - 1, s.bw + 2, 2, s.bd + 2, 0xe8ecf6, CLOTH); for (const b of [2, 4, 6]) v.paint(x + 3, b, z + s.bd - 1, 1, 1, 1, 0xd9dcea, METAL); },
  head(v, x, y, z, s) { const W = some([0xf4f6fb, 0xe2e6f0], 0); v.box(x - 1, y + 5, z - 1, s.hw + 2, 3, s.hd + 1, W); v.box(x - 1, y - 2, z - 1, s.hw + 2, 7, 3, W); v.box(x + 1, y + 8, z + 1, 4, 1, 3, W); v.box(x - 1, y + 2, z + 2, 1, 3, 3, W); v.box(x + s.hw, y + 2, z + 2, 1, 3, 3, W); face(v, x, y, z, s, ['.......', '.......', '.kk.kk.', '.wk.kw.', '.kk.kk.', '.......', '..nnn..'], { k: 0x5a5f7c, w: [0xffffff, EYE], n: 0x8a90a8 }); },
  left: handTorch() }));

// ── the five who play ──
const BIG = { hw: 8, hh: 7, hd: 7, bw: 8, bh: 7, bd: 5, lh: 5, lw: 4, ld: 4, aw: 3, ad: 3 };
const scarf = (v, x, z, s, c) => { v.box(x - 1, s.bh - 1, z - 1, s.bw + 2, 2, s.bd + 2, c, CLOTH); v.box(x + 1, 2, z - 2, 3, s.bh - 2, 1, c, CLOTH); };
const HERO = {
  builder: { skin: 0xe0a47c, shirt: 0x2f7fd0, sleeve: 0xf4ead6, legs: 0x4a4668, boots: 0x7a4a34, belt: 0x5d3a2b, scarf: 0xf6b92f,
    head(v, x, y, z, s) { const h = some([0x5b3626, 0x6b4130, 0x4d2d20], 0); v.box(x - 1, y + 5, z - 1, s.hw + 2, 3, s.hd + 1, h); v.box(x - 1, y + 2, z - 1, s.hw + 2, 4, 4, h); v.box(x, y + 8, z, s.hw - 1, 1, s.hd - 1, h); v.box(x + 3, y + 6, z + s.hd, 4, 2, 1, h); face(v, x, y, z, s, ['........', '........', '........', '.wb..wb.', '.wb..wb.', '...nn...', '...mm...'], { w: 0xffffff, b: 0x2a4a7a, n: 0xb87358, m: 0xa0523c }); } },
  miner: { skin: 0xc78c66, shirt: 0xd98a3a, sleeve: 0xefe3cc, legs: 0x3f5a78, boots: 0x3a3444, belt: 0x3a3444, scarf: 0x35a59a,
    head(v, x, y, z, s) { v.box(x - 1, y + 5, z - 1, s.hw + 2, 3, s.hd + 2, 0xf2c14a, METAL); v.box(x - 1, y + 5, z + s.hd + 1, s.hw + 2, 1, 1, 0xd9a441, METAL); v.box(x, y + 8, z, s.hw, 1, s.hd, 0xf2c14a, METAL); v.box(x + 3, y + 6, z + s.hd + 1, 2, 2, 1, 0xfff4c0, GLOW); face(v, x, y, z, s, ['........', '........', '........', '.wb..wb.', '.wb..wb.', 'hhhnnhhh', 'hhhhhhhh'], { w: 0xffffff, b: 0x3a5a3a, n: 0xa9704e, h: 0x7a4a2e }); v.box(x + 1, y - 2, z + s.hd - 1, 6, 2, 1, 0x7a4a2e); } },
  raider: { skin: 0x9aa58d, shirt: 0x3a3142, sleeve: 0x4a3f54, legs: 0x2c2633, boots: 0x5a4a44, belt: 0xd9a441, hand: 0x8d977f, scarf: 0xc22b43, wide: 9,
    head(v, x, y, z, s) { const h = some([0x57505f, 0x4a4353, 0x655d6e]); v.box(x - 1, y + 4, z - 1, s.hw + 2, 4, s.hd + 2, h, METAL); v.box(x - 1, y + 1, z - 1, 2, 4, s.hd, h, METAL); v.box(x + s.hw - 1, y + 1, z - 1, 2, 4, s.hd, h, METAL); v.box(x + 3, y + 2, z + s.hd, 2, 3, 1, h, METAL); v.box(x + 1, y + 8, z + 1, s.hw - 2, 1, s.hd - 2, h, METAL); for (const [a, d] of [[x - 2, -1], [x + s.hw + 1, 1]]) { v.box(a, y + 5, z + 2, 1, 2, 2, 0xe9dfca); v.box(a + d, y + 6, z + 2, 1, 2, 2, 0xe9dfca); v.box(a + 2 * d, y + 7, z + 2, 1, 3, 2, 0xf3ead8); } face(v, x, y, z, s, ['........', '........', '........', '........', '.yy..yy.', '........', '.kkkkkk.'], { y: [0xffb13b, EYE], k: 0x4c3c39 }); } },
  compleated: { skin: PORC[0], shirt: some(OILY), sleeve: 0xc9ceca, legs: 0x1f1c28, boots: 0x9aa3ac, belt: 0x58a088, hand: 0x9aa3ac, scarf: 0x2f8a78,
    head(v, x, y, z, s) { v.box(x - 1, y + 5, z - 1, s.hw + 2, 3, s.hd + 1, some(OILY), METAL); v.box(x - 1, y - 2, z - 1, s.hw + 2, 8, 3, some(OILY), METAL); face(v, x, y, z, s, ['........', '........', 'g......g', '.kk..kk.', '.gg..gg.', '.k....k.', '.k.kk.k.'], { k: 0x15121c, g: [0x58e0b0, EYE] }); v.box(x + 3, y + 8, z + 4, 2, 2, 2, 0x58e0b0, GLOW); } },
  horrors: { skin: 0xc9bfc8, shirt: some([0x4a3a63, 0x3f3156]), sleeve: 0x3f3156, legs: 0x2c2440, boots: 0x1f1a2c, belt: 0xa88a5c, scarf: 0x6a5a96,
    head(v, x, y, z, s) { const h = some([0x4a3a63, 0x3f3156, 0x554470]); v.box(x - 1, y, z - 1, s.hw + 2, 9, s.hd + 1, h, CLOTH); v.box(x, y + 9, z, s.hw, 1, s.hd - 2, h, CLOTH); v.cut(x + 1, y, z + s.hd - 1, 6, 6, 2); v.box(x + 1, y, z + s.hd - 2, 6, 6, 1, 0x1a1426); face(v, x, y, z - 1, s, ['........', '........', '........', '..w..w..', '........'], { w: [0xfff2b0, EYE] }); v.box(x - 1, y + 6, z + s.hd, s.hw + 2, 2, 1, h, CLOTH); } },
};
const HEROES = new Map();
/** A player as it goes about: by its deck, by what it wears, and with its side's colour at its neck. */
export function hero(deck, { weapon, armor, tool } = {}, foe = false) {
  const key = [deck, weapon, armor, tool, foe].join('/');
  let f = HEROES.get(key);
  if (f) return f;
  const o = HERO[deck] ?? HERO.miner, size = { ...BIG, bw: o.wide ?? 8 };
  const iron = /diamond/i.test(weapon ?? '') ? 0x7df0e6 : 0xe8f1fa;
  f = human('hero', { ...o, size, ...(armor && { sleeve: 0x58dcdc }),
    body(v, x, y, z, s) {
      if (armor) { v.box(x - 1, 0, z - 1, s.bw + 2, s.bh, s.bd + 2, some([0x58dcdc, 0x7df0e6, 0x49c8cc]), GEM); v.box(x + 2, 2, z + s.bd, s.bw - 4, 3, 1, 0xc9fff8, GEM); }
      scarf(v, x, z, s, foe ? 0xd32f45 : 0x3b8cda); v.box(x + 3, 0, z + s.bd + (armor ? 0 : -1), 2, 1, 1, 0xf2c14a, METAL);
    },
    right: weapon ? sword(iron, /diamond/i.test(weapon) ? 14 : 12) : deck === 'raider' ? axe(0x9a96a8, 10) : deck === 'horrors' ? handTorch() : undefined,
    back: tool ? (() => { const [v] = pickaxe(0xf0dccb); return [v, [-5.5, -9, -1.6]]; })() : undefined });
  HEROES.set(key, f);
  return f;
}
