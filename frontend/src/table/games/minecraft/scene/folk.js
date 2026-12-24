import { CLOTH, EYE, FIRE, GEM, GLOW, LEAF, MATTE, METAL, U, Vox, hash, mat, mixHex, pal, pick } from './vox.js';

// ── who and what stands in the world: figures of jointed parts, facing you; `yaw` turns them ─────────
export class Fig {
  constructor(name) { this.name = name; this.parts = []; this.by = {}; }
  /** A part turns about `pivot` (cells, from its parent's pivot or the feet); `off` is where its grid begins from there. */
  part(name, vox, pivot, off, parent) { const p = { name, vox, pivot, off, parent: parent ? this.by[parent] : null }; this.parts.push(p); this.by[name] = p; return this; }
  /** Things to paint for this figure at `at` (blocks), turned by yaw (degrees), in a pose {part: {r:[x,y,z] degrees, t:[x,y,z] cells}}. */
  items(at, yaw = 0, pose = {}, o = {}) {
    const D = Math.PI / 180, out = [], done = new Map(), k = o.size || 1, root = pose.root || {};
    const R = root.r || [0, 0, 0], T = root.t || [0, 0, 0], s = o.squash || [1, 1, 1];
    const base = mat.all(mat.move(...at), mat.ry(yaw * D), mat.scale(k * s[0], k * s[1], k * s[2]), mat.move(T[0] / U, T[1] / U, T[2] / U), mat.rx(R[0] * D), mat.ry(R[1] * D), mat.rz(R[2] * D));
    for (const p of this.parts) {
      const q = pose[p.name] || {}, r = q.r || [0, 0, 0], t = q.t || [0, 0, 0], up = p.parent ? done.get(p.parent) : base;
      const J = mat.all(up, mat.move((p.pivot[0] + t[0]) / U, (p.pivot[1] + t[1]) / U, (p.pivot[2] + t[2]) / U), mat.rz(r[2] * D), mat.ry(r[1] * D), mat.rx(r[0] * D));
      done.set(p, J);
      if (p.vox && !q.hide) out.push({ vox: p.vox, M: mat.mul(J, mat.move(p.off[0] / U, p.off[1] / U, p.off[2] / U)), tint: o.tint, flash: o.flash, fade: o.fade, lifted: o.lifted, rim: o.rim, edge: o.edge });
    }
    return out;
  }
}
const lights = new WeakMap();
/** What burns in a model's face (EYE), an eye to the left and one to the right: where, in cells, how large, and its colour. */
export function lightsOf(vox) {
  let out = lights.get(vox);
  if (out) return out;
  const all = [], { w, h, d, c } = vox;
  for (let y = 0, i = 0; y < h; y++) for (let z = 0; z < d; z++) for (let x = 0; x < w; x++, i++) if (c[i] >>> 24 === EYE) all.push([x + .5, y + .5, z + .5, c[i] & 0xffffff]);
  const mean = (list, k) => list.reduce((s, q) => s + q[k], 0) / list.length, mid = mean(all, 0), wide = all.length > 1 && Math.max(...all.map((q) => q[0])) - Math.min(...all.map((q) => q[0])) > 1;
  out = (wide ? [all.filter((q) => q[0] < mid), all.filter((q) => q[0] >= mid)] : [all]).filter((l) => l.length).map((l) => ({ at: [0, 1, 2].map((k) => mean(l, k)), n: l.length, hex: l[l.length >> 1][3] }));
  lights.set(vox, out);
  return out;
}
export const FIGS = {}; export const figure = (name, make) => { Object.defineProperty(FIGS, name, { configurable: true, enumerable: true, get() { const f = make(); Object.defineProperty(FIGS, name, { value: f }); return f; } }); };
export const bx = (w, h, d, col, m, j) => new Vox(w, h, d).box(0, 0, 0, w, h, d, col, m, j);

/** Somebody on two legs. Sizes in cells; `head(v,x,y,z)` paints and dresses the head whose box begins there. */
export function human(name, o) {
  const s = { hw: 7, hh: 6, hd: 6, bw: 6, bh: 5, bd: 4, lh: 4, lw: 3, ld: 3, aw: 2, ad: 3, ...o.size }, f = new Fig(name), g = 5;
  const leg = () => { const v = bx(s.lw, s.lh, s.ld, o.legs); if (o.boots) v.box(0, 0, 0, s.lw, Math.ceil(s.lh * .4), s.ld, o.boots); return v; };
  f.part('legL', leg(), [-s.lw / 2 - .02, s.lh, 0], [-s.lw / 2, -s.lh, -s.ld / 2]); f.part('legR', leg(), [s.lw / 2 + .02, s.lh, 0], [-s.lw / 2, -s.lh, -s.ld / 2]);
  const body = new Vox(s.bw + 4, s.bh + 4, s.bd + 6); body.box(2, 0, 3, s.bw, s.bh, s.bd, o.shirt); if (o.belt) body.box(2, 0, 3, s.bw, 1, s.bd, o.belt); if (o.body) o.body(body, 2, 0, 3, s);
  f.part('body', body, [0, s.lh, 0], [-s.bw / 2 - 2, 0, -s.bd / 2 - 3]);
  const arm = (left) => { const v = bx(s.aw, s.bh + (o.longArm || 0), s.ad, o.sleeve ?? o.shirt); v.box(0, 0, 0, s.aw, 1 + (s.bh > 5 ? 1 : 0), s.ad, o.hand ?? o.skin); if (o.arm) o.arm(v, left); return v; };
  const ah = s.bh + (o.longArm || 0);
  f.part('armL', arm(true), [-s.bw / 2 - s.aw / 2, s.bh - .5, 0], [-s.aw / 2, -ah + .5, -s.ad / 2], 'body'); f.part('armR', arm(false), [s.bw / 2 + s.aw / 2, s.bh - .5, 0], [-s.aw / 2, -ah + .5, -s.ad / 2], 'body');
  const h = new Vox(s.hw + 2 * g, s.hh + 2 * g, s.hd + 2 * g); h.box(g, g, g, s.hw, s.hh, s.hd, o.skin); o.head?.(h, g, g, g, s);
  f.part('head', h, [0, s.bh, 0], [-s.hw / 2 - g, -g, -s.hd / 2 - g], 'body');
  // what the hands hold: `right` and `left` are [vox, off] with the grip at the origin
  for (const [k, arm] of [['right', 'armR'], ['left', 'armL']]) if (o[k]) f.part(k, o[k][0], [0, -ah + 1.5, 0], o[k][1], arm);
  if (o.back) f.part('back', o.back[0], [0, s.bh, -s.bd / 2], o.back[1], 'body');
  f.size = s; f.kind = 'human'; return f;
}
export const eyes = (v, x, y, z, s, col, o = {}) => { const Z = z + s.hd - 1, r = y + (o.row ?? 2), a = o.in ?? 1, h = o.h ?? 2, m = o.glow ? EYE : MATTE; for (const X of [x + a, x + s.hw - 1 - a]) v.paint(X, r, Z, 1, h, 1, col, m, 0); if (o.white) { v.paint(x + a - 1 + (o.whiteIn ? 2 : 0), r, Z, 1, h, 1, o.white, MATTE, 0); v.paint(x + s.hw - a - (o.whiteIn ? 2 : 0), r, Z, 1, h, 1, o.white, MATTE, 0); } };

export const sword = (blade, len = 11, hilt = 0x5b3a2a, guard = 0xe6b84a) => { const v = new Vox(5, len + 5, 3); v.box(2, 0, 1, 1, 3, 1, hilt); v.box(0, 3, 0, 5, 1, 3, guard, METAL); v.box(1, 4, 1, 3, len, 1, (x, y) => (x === 2 ? mixHex(blade, 0x5a6a80, .28) : y === len + 3 ? null : blade), METAL, .02); v.box(2, len + 4, 1, 1, 1, 1, blade, METAL); return [v, [-2.5, -1.5, -1.5]]; };
export const axe = (blade = 0xcfd3df, len = 11) => { const v = new Vox(7, len + 1, 2); v.box(1, 0, 0, 1, len, 1, 0x7d5238); v.box(2, len - 5, 0, 3, 4, 1, blade, METAL); v.box(5, len - 6, 0, 1, 6, 1, mixHex(blade, 0xffffff, .5), METAL); return [v, [-1.5, -2.5, -.5]]; };
export const pickaxe = (head = 0xcfd3df) => { const v = new Vox(11, 12, 2); v.box(5, 0, 0, 1, 11, 1, 0x7d5238); v.box(2, 10, 0, 7, 1, 1, head, METAL); v.box(1, 9, 0, 2, 1, 1, head, METAL); v.box(8, 9, 0, 2, 1, 1, head, METAL); v.box(0, 7, 0, 1, 2, 1, head, METAL); v.box(10, 7, 0, 1, 2, 1, head, METAL); return [v, [-5.5, -2.5, -.5]]; };
export const handTorch = () => { const v = new Vox(3, 9, 3); v.box(1, 0, 1, 1, 6, 1, 0x7d5238); v.box(0, 6, 0, 3, 1, 3, 0xffc65a, FIRE); v.box(1, 7, 1, 1, 2, 1, 0xffe9a0, FIRE); return [v, [-1.5, -1.5, -1.5]]; };

// you: a builder in blue with a sunflower scarf
figure('You', () => human('You', {
  size: { hw: 8, hh: 7, hd: 7, bw: 8, bh: 7, bd: 5, lh: 5, lw: 4, ld: 4, aw: 3, ad: 3 }, skin: 0xe0a47c, shirt: 0x2f7fd0, sleeve: 0xf4ead6, legs: 0x4a4668, boots: 0x7a4a34, belt: 0x5d3a2b,
  body(v, x, y, z, s) { v.box(x + 3, 0, z + s.bd - 1, 2, 1, 1, 0xf2c14a, METAL); v.box(x - 1, s.bh - 1, z - 1, s.bw + 2, 2, s.bd + 2, 0xf6b92f, CLOTH); v.box(x + 1, 2, z - 2, 3, s.bh - 2, 1, 0xf6b92f, CLOTH); v.box(x + 1, 1, z - 3, 2, 3, 1, 0xe9a51f, CLOTH); v.box(x + 1, 2, z + s.bd, 2, 4, 1, 0xf6b92f, CLOTH); v.paint(x + s.bw - 3, 1, z + s.bd - 1, 1, s.bh - 2, 1, 0x7d5238); v.paint(x, 1, z + s.bd - 1, 1, s.bh - 2, 1, 0x2566ad); },
  head(v, x, y, z, s) {
    const H = [0x5b3626, 0x6b4130, 0x4d2d20], h = (a, b, c) => pal(H, a, b, c >> 1);
    v.box(x - 1, y + 5, z - 1, s.hw + 2, 3, s.hd + 1, h); v.box(x - 1, y + 2, z - 1, s.hw + 2, 4, 4, h); v.box(x, y + 7, z, s.hw - 1, 2, s.hd - 1, h); v.box(x + 2, y + 9, z + 1, 3, 1, 3, h); v.box(x + 4, y + 6, z + s.hd, 4, 2, 1, h); v.box(x + 5, y + 5, z + s.hd, 2, 1, 1, h); v.box(x, y + 6, z + s.hd, 3, 2, 1, h);
    const Z = z + s.hd - 1; for (const a of [1, 5]) { v.paint(x + a, y + 2, Z, 1, 2, 1, 0xffffff, MATTE, 0); v.paint(x + a + 1, y + 2, Z, 1, 2, 1, 0x2a4a7a, MATTE, 0); } v.paint(x + 3, y + 1, Z, 2, 1, 1, 0xb87358, MATTE, 0); v.paint(x + 3, y, Z, 2, 1, 1, 0xa05848, MATTE, 0); v.paint(x + 1, y + 1, Z, 1, 1, 1, 0xe8927a); v.paint(x + 6, y + 1, Z, 1, 1, 1, 0xe8927a);
  },
  right: sword(0xe8f1fa, 12), back: (() => { const [v] = pickaxe(0xaeb6c8); return [v, [-5.5, -9, -1.6]]; })(),
}));
// the other side: horned, in crimson and black iron
figure('Raider', () => human('Raider', {
  size: { hw: 8, hh: 7, hd: 7, bw: 9, bh: 7, bd: 5, lh: 5, lw: 4, ld: 4, aw: 3, ad: 4 }, skin: 0x9aa58d, shirt: 0x3a3142, sleeve: 0x4a3f54, legs: 0x2c2633, boots: 0x5a4a44, belt: 0xd9a441, hand: 0x8d977f,
  body(v, x, y, z, s) { v.box(x - 1, s.bh - 2, z - 1, s.bw + 2, 3, s.bd + 1, 0xc22b43, CLOTH); v.box(x - 1, 0, z - 2, s.bw + 2, s.bh + 1, 1, (a, b) => (b === 0 && a & 1 ? null : 0xa8223a), CLOTH); v.paint(x + 3, 2, z + s.bd - 1, 3, 3, 1, 0xe6dcc8); v.paint(x + 4, 3, z + s.bd - 1, 1, 1, 1, 0x1d1722); },
  arm(v) { v.paint(0, v.h - 2, 0, 3, 2, 4, 0x8c8296, METAL); },
  head(v, x, y, z, s) {
    const I = [0x57505f, 0x4a4353, 0x655d6e], h = (a, b, c) => pal(I, a >> 1, b, c >> 1);
    v.box(x - 1, y + 4, z - 1, s.hw + 2, 4, s.hd + 2, h, METAL); v.box(x - 1, y + 1, z - 1, 2, 4, s.hd, h, METAL); v.box(x + s.hw - 1, y + 1, z - 1, 2, 4, s.hd, h, METAL); v.box(x + 3, y + 2, z + s.hd, 2, 3, 1, h, METAL); v.box(x + 1, y + 8, z + 1, s.hw - 2, 1, s.hd - 2, h, METAL);
    for (const [a, d] of [[x - 2, -1], [x + s.hw + 1, 1]]) { v.box(a, y + 5, z + 2, 1, 2, 2, 0xe9dfca); v.box(a + d, y + 6, z + 2, 1, 2, 2, 0xe9dfca); v.box(a + 2 * d, y + 7, z + 2, 1, 3, 2, 0xf3ead8); }
    const Z = z + s.hd - 1; v.paint(x + 1, y + 2, Z, 2, 1, 1, 0xffb13b, EYE, 0); v.paint(x + 5, y + 2, Z, 2, 1, 1, 0xffb13b, EYE, 0); v.paint(x + 1, y + 3, Z, 6, 1, 1, 0x5c6652); v.box(x + 1, y - 2, z + s.hd - 1, 6, 2, 1, 0x4c3c39); v.box(x + 2, y - 4, z + s.hd - 1, 4, 2, 1, 0x4c3c39); v.paint(x + 1, y, Z, 6, 1, 1, 0x5a4742);
  }, right: axe(0xc9ccd8, 14),
}));

figure("Steve's Helper", () => human("Steve's Helper", {
  skin: 0xd39a74, shirt: 0x4f9a56, legs: 0x6a5145, boots: 0x4b342b, belt: 0x4b342b,
  head(v, x, y, z, s) { const h = (a, b, c) => pal([0xb4622c, 0xc67138, 0xa35626], a, b, c); v.box(x - 1, y + 4, z - 1, s.hw + 2, 3, s.hd + 1, h); v.box(x, y + 7, z, s.hw, 1, s.hd - 1, h); v.box(x - 1, y + 1, z - 1, s.hw + 2, 4, 3, h); eyes(v, x, y, z, s, 0x2b2330); v.box(x, y - 1, z + s.hd - 1, s.hw, 2, 2, h); v.box(x + 1, y - 2, z + s.hd - 1, s.hw - 2, 1, 2, h); v.box(x + 3, y + 1, z + s.hd, 1, 2, 1, 0xc48a64); },
  right: axe(), back: (() => { const v = new Vox(10, 4, 4).box(0, 0, 0, 10, 4, 4, (a, b, c) => ((b === 0 || b === 3) && (c === 0 || c === 3) ? null : a === 0 || a === 9 ? 0xe2b77e : pal([0x7a5240, 0x8b604b], a >> 1, b, c))); return [v, [-5, -4, -3.6]]; })(),
}));
figure("Alex's Scout", () => human("Alex's Scout", {
  skin: 0xf0c09a, shirt: 0x7fb05a, sleeve: 0xf0e4cc, legs: 0x7a5a44, boots: 0x55505f, belt: 0x4b342b,
  head(v, x, y, z, s) { const h = (a, b, c) => pal([0xe8833a, 0xf09a4e, 0xd8722c], a, b >> 1, c); v.box(x - 1, y + 4, z - 1, s.hw + 2, 3, s.hd + 1, h); v.box(x, y + 7, z, s.hw, 1, s.hd, h); v.box(x - 1, y, z - 1, 2, 5, 4, h); v.box(x + s.hw - 1, y, z - 1, 2, 5, 4, h); v.box(x + 2, y + 1, z - 3, 3, 5, 3, h); v.box(x + 2, y - 3, z - 4, 3, 5, 2, h); v.box(x + 4, y + 4, z + s.hd, 3, 2, 1, h); eyes(v, x, y, z, s, 0x2f6b45); },
  right: handTorch(),
}));
figure('Villager Mason', () => human('Villager Mason', {
  skin: 0xc99070, shirt: 0x8d6a55, sleeve: 0x7a5a48, legs: 0x6e5344, boots: 0x3d2f2c, size: { hh: 7, bh: 6, lh: 3 },
  body(v, x, y, z, s) { v.box(x, 0, z + s.bd, s.bw, s.bh - 1, 1, 0xe9e2d2, CLOTH); v.box(x + 1, 1, z + s.bd, 1, 2, 1, 0xd0c6b2); },
  head(v, x, y, z, s) { v.box(x - 1, y + 5, z - 1, s.hw + 2, 2, s.hd + 2, 0xd9d2c4, CLOTH); v.box(x, y + 7, z, s.hw, 2, s.hd, 0xece6d8, CLOTH); eyes(v, x, y, z, s, 0x3d6a3a, { row: 3, h: 1, white: 0xffffff, whiteIn: 1 }); v.paint(x + 1, y + 4, z + s.hd - 1, 5, 1, 1, 0x4a3328); v.box(x + 2, y + 1, z + s.hd, 3, 3, 2, 0xb97d60); v.box(x + 2, y, z + s.hd, 3, 1, 1, 0xb97d60); },
  right: (() => { const v = new Vox(5, 7, 2); v.box(2, 0, 0, 1, 3, 1, 0x7d5238); v.box(1, 3, 0, 3, 3, 1, 0xcfd6e2, METAL); v.box(2, 6, 0, 1, 1, 1, 0xcfd6e2, METAL); return [v, [-2.5, -1, -.5]]; })(), left: (() => [bx(6, 3, 4, (a, b, c) => pal([0xc06a50, 0xb35d45], a >> 1, b, c)), [-3, -1, -1]])(),
}));
figure('Village Guard', () => human('Village Guard', {
  skin: 0xd8a27e, shirt: 0xb9bfce, legs: 0x4a5a86, boots: 0x3a3646, sleeve: 0x2f7fc6,
  head(v, x, y, z, s) { v.box(x - 1, y + 3, z - 1, s.hw + 2, 4, s.hd + 1, 0xaeb5c6, METAL); v.box(x, y + 7, z, s.hw, 1, s.hd, 0xc6ccda, METAL); v.box(x + 3, y + 8, z, 1, 2, s.hd, 0x2f7fc6, CLOTH); eyes(v, x, y, z, s, 0x2b2330, { row: 1 }); },
  right: (() => { const v = new Vox(3, 18, 1); v.box(1, 0, 0, 1, 15, 1, 0x7d5238); v.box(0, 14, 0, 3, 2, 1, 0xdfe6f0, METAL); v.box(1, 16, 0, 1, 2, 1, 0xdfe6f0, METAL); return [v, [-1.5, -5, -.5]]; })(), left: [bx(6, 8, 1, (a, b) => (a === 0 || a === 5 || b === 0 || b === 7 ? 0xe9edf4 : a === 2 || a === 3 || b === 4 ? 0xf6b92f : 0x2f7fc6), METAL), [-3, -3, 1.6]],
}));
figure('Skeleton Archer', () => human('Skeleton Archer', {
  size: { bw: 5, bh: 6, bd: 3, lw: 2, ld: 2, lh: 5, aw: 1, ad: 2 }, skin: 0xe9e4d6, shirt: 0xd6cfbe, legs: 0xdcd6c6, sleeve: 0xdcd6c6, hand: 0xe9e4d6,
  body(v, x, y, z, s) { for (const b of [1, 3]) v.paint(x, b, z, s.bw, 1, s.bd, 0x5a5464); v.box(x - 1, 5, z - 1, s.bw + 2, 1, s.bd + 2, 0x8f2438, CLOTH); v.box(x, 0, z - 2, 2, 7, 2, 0x6a4a3a); v.box(x, 7, z - 2, 1, 2, 1, 0xe2574c); v.box(x + 1, 7, z - 1, 1, 2, 1, 0xe2574c); },
  head(v, x, y, z, s) { const Z = z + s.hd - 1; for (const a of [1, 4]) { v.paint(x + a, y + 2, Z, 2, 2, 1, 0x26202e, MATTE, 0); v.paint(x + a + (a === 1 ? 1 : 0), y + 2, Z, 1, 1, 1, 0xff5a4a, EYE, 0); } v.paint(x + 3, y + 1, Z, 1, 1, 1, 0x4a4352); v.paint(x + 1, y, Z, 5, 1, 1, (a) => (a & 1 ? 0x4a4352 : 0xe9e4d6)); v.box(x - 1, y + 4, z - 1, s.hw + 2, 2, s.hd + 1, 0x8f2438, CLOTH); v.box(x, y + 6, z, s.hw, 1, s.hd - 1, 0xa32c42, CLOTH); v.box(x + 1, y - 1, z - 1, s.hw - 2, 5, 1, 0x7d1f32, CLOTH); },
  left: (() => { const v = new Vox(2, 16, 5); v.box(0, 5, 3, 1, 6, 1, 0x8b5a3a); v.box(0, 3, 2, 1, 2, 1, 0x8b5a3a); v.box(0, 11, 2, 1, 2, 1, 0x8b5a3a); v.box(0, 1, 1, 1, 2, 1, 0x9c6a46); v.box(0, 13, 1, 1, 2, 1, 0x9c6a46); v.box(0, 1, 0, 1, 14, 1, 0xf2ecdf); return [v, [-.5, -8, 0]]; })(),
}));
figure('Snow Golem', () => {
  const f = new Fig('Snow Golem'), W = [0xf6fbff, 0xe9f2fa, 0xffffff], s = (a, b, c) => pal(W, a >> 1, b >> 1, c >> 1), round = (n, h) => new Vox(n, h, n).box(0, 0, 0, n, h, n, (a, b, c) => ((a === 0 || a === n - 1) + (b === 0 || b === h - 1) + (c === 0 || c === n - 1) > 1 ? null : s(a, b, c)));
  f.part('body', round(11, 7), [0, 0, 0], [-5.5, 0, -5.5]); const c = round(9, 6); c.paint(4, 1, 8, 1, 1, 1, 0x3a3444); c.paint(4, 4, 8, 1, 1, 1, 0x3a3444); f.part('chest', c, [0, 6.6, 0], [-4.5, 0, -4.5], 'body');
  const v = new Vox(12, 14, 12), p = (a, b, c1) => mixHex(pal([0xf08a28, 0xe57a1c, 0xf79a3a], a, 0, c1), 0x9c4410, a % 3 === 1 ? .22 : 0); v.box(2, 1, 2, 8, 7, 8, p); v.box(3, 8, 3, 6, 1, 6, p); v.box(5, 9, 5, 2, 2, 2, 0x5f8a3e); v.box(7, 9, 5, 2, 1, 1, 0x5f8a3e);
  for (const a of [3, 7]) { v.paint(a, 5, 9, 2, 2, 1, 0xffe27a, GLOW, 0); } v.paint(3, 2, 9, 6, 1, 1, 0xffe27a, GLOW, 0); v.paint(4, 3, 9, 1, 1, 1, 0xffe27a, GLOW, 0); v.paint(7, 3, 9, 1, 1, 1, 0xffe27a, GLOW, 0); v.paint(5, 4, 9, 2, 1, 1, 0xffd060, GLOW, 0);
  f.part('head', v, [0, 5.6, 0], [-6, -1, -6], 'chest');
  const st = () => { const a = new Vox(9, 6, 2); for (let k = 0; k < 8; k++) a.box(k, Math.floor(k * .5), 0, 1, 1, 1, 0x7a5240); a.box(6, 4, 0, 1, 2, 1, 0x7a5240); return a; };
  f.part('armR', st(), [4, 3.5, 0], [0, 0, -.5], 'chest'); f.part('armL', st(), [-4, 3.5, 0], [0, 0, -.5], 'chest'); f.rest = { armL: { r: [0, 180, 0] } }; f.kind = 'snow'; return f;
});
// four legs: `o` gives body, head and leg boxes
export function beast(name, o) {
  const f = new Fig(name), { b, h, l } = o, body = new Vox(b[0] + 6, b[1] + 8, b[2] + 8); body.box(3, 0, 4, b[0], b[1], b[2], o.fur); o.body?.(body, 3, 0, 4, b);
  f.part('body', body, [0, l[1], 0], [-b[0] / 2 - 3, 0, -b[2] / 2 - 4]);
  const g = 6, hv = new Vox(h[0] + 2 * g, h[1] + 2 * g, h[2] + 2 * g); hv.box(g, g, g, h[0], h[1], h[2], o.face ?? o.fur); o.head(hv, g, g, g, h);
  f.part('head', hv, [0, o.neck ?? b[1] - 1, b[2] / 2 - 1], [-h[0] / 2 - g, -h[1] / 2 - g, -g], 'body');
  const px = b[0] / 2 - l[0] / 2, pz = b[2] / 2 - l[2] / 2; [['FL', -px, pz], ['FR', px, pz], ['BL', -px, -pz], ['BR', px, -pz]].forEach(([n, x, z]) => { const v = bx(l[0], l[1], l[2], o.leg ?? o.fur); if (o.paw) v.box(0, 0, 0, l[0], 1, l[2], o.paw); f.part('leg' + n, v, [x, l[1] + .4, z], [-l[0] / 2, -l[1] - .4, -l[2] / 2]); });
  if (o.tail) f.part('tail', o.tail[0], [0, b[1] - 1, -b[2] / 2], o.tail[1], 'body');
  f.kind = 'beast'; f.legs = l; return f;
}
figure('Panda Forager', () => { const f = beast('Panda Forager', { b: [9, 8, 13], h: [9, 8, 7], l: [3, 4, 3], fur: (a, b, c) => (c < 8 && c > 4 || c > 13 ? 0x2f2b38 : pal([0xf7f3ea, 0xece6da], a >> 1, b >> 1, c >> 1)), face: (a, b, c) => pal([0xf9f5ec, 0xefe9de], a >> 1, b >> 1, c >> 1), leg: 0x2f2b38, neck: 6,
  body(v, x, y, z, b) { v.paint(x, 0, z + b[2] - 4, b[0], b[1], 4, 0x2f2b38); }, head(v, x, y, z, h) { const Z = z + h[2] - 1; for (const a of [0, 6]) { v.box(x + a, y + h[1] - 1, z + 1, 3, 3, 2, 0x2f2b38); v.paint(x + a + (a ? 0 : 0), y + 3, Z, 3, 3, 1, 0x2f2b38); } v.paint(x + 1, y + 4, Z, 1, 1, 1, 0xffffff, MATTE, 0); v.paint(x + 7, y + 4, Z, 1, 1, 1, 0xffffff, MATTE, 0); v.box(x + 3, y + 1, z + h[2], 3, 3, 1, 0xf2ece0); v.paint(x + 4, y + 3, z + h[2], 1, 1, 1, 0x2f2b38); for (let k = 0; k < 9; k++) v.box(x - 2 + k, y + (k >> 2), z + h[2] + 1, 1, 1, 1, k % 3 === 2 ? 0x86b04a : 0x9cc85c, LEAF); v.box(x + 7, y + 3, z + h[2] + 1, 2, 2, 1, 0x7fc04e, LEAF); } }); f.big = 1; return f; });
figure('Wolf Pack', () => beast('Wolf Pack', { b: [6, 6, 12], h: [7, 6, 5], l: [2, 5, 2], fur: (a, b, c) => pal(b > 3 ? [0x9ba0b0, 0x8d92a4] : [0xdfe1e6, 0xd2d5dd], a, b, c >> 1), leg: 0xd2d5dd, neck: 6,
  body(v, x, y, z, b) { v.box(x - 1, 1, z + b[2] - 5, b[0] + 2, 6, 5, (a, b1, c) => pal([0xb0b4c2, 0xc3c6d1, 0xa2a7b6], a, b1, c)); v.box(x - 1, 2, z + b[2] - 1, b[0] + 2, 5, 1, 0x2f7fc6, CLOTH); }, head(v, x, y, z, h) { const Z = z + h[2] - 1; v.box(x, y + 6, z + 1, 2, 3, 2, 0x8d92a4); v.box(x + 5, y + 6, z + 1, 2, 3, 2, 0x8d92a4); v.paint(x, y + 3, Z, 7, 3, 1, 0x9ba0b0); eyes(v, x, y, z, { hw: 7, hd: 5 }, 0x22202c, { row: 3, h: 1, white: 0xffd45a }); v.box(x + 2, y, z + h[2], 3, 3, 3, 0xe6e8ec); v.paint(x + 3, y + 2, z + h[2] + 2, 1, 1, 1, 0x22202c); v.paint(x + 2, y, z + h[2] + 2, 3, 1, 1, 0x8a3a44); },
  tail: [new Vox(3, 3, 8).box(0, 0, 0, 3, 3, 8, (a, b, c) => (c < 2 ? 0xf0f1f4 : 0x9ba0b0)), [-1.5, -1.5, -8]] }));
figure('Ravager', () => { const f = beast('Ravager', { b: [12, 11, 17], h: [10, 10, 8], l: [4, 6, 4], fur: (a, b, c) => pal([0x6b6675, 0x5f5a69, 0x787283], a >> 1, b >> 1, c >> 1), leg: 0x55505f, paw: 0x3a3642, neck: 8,
  body(v, x, y, z, b) { v.box(x - 1, 6, z + 3, b[0] + 2, 6, 8, 0xa8223a, CLOTH); v.paint(x - 1, 6, z + 3, b[0] + 2, 1, 8, 0xe0a93c, CLOTH); v.box(x + 1, 12, z + 4, b[0] - 2, 2, 6, 0x6a4632); v.paint(x, 9, z + 13, b[0], 2, 4, 0x4a4552); }, head(v, x, y, z, h) { const Z = z + h[2] - 1; v.paint(x + 1, y + 6, Z, 2, 2, 1, 0xff7a3c, EYE, 0); v.paint(x + 7, y + 6, Z, 2, 2, 1, 0xff7a3c, EYE, 0); v.paint(x, y + 8, Z, 10, 1, 1, 0x3a3642); v.box(x + 3, y + 2, z + h[2], 4, 5, 2, 0x8a8394); v.paint(x + 1, y + 1, Z, 8, 1, 1, 0x2a2630); v.box(x, y - 1, z + 2, 10, 2, h[2], 0x55505f); for (const a of [1, 8]) v.box(x + a, y + 1, z + h[2], 1, 2, 1, 0xf3ead8); for (const [a, d] of [[x - 1, -1], [x + 10, 1]]) { v.box(a, y + 7, z + 2, 1, 3, 3, 0xe9dfca); v.box(a + d, y + 8, z + 3, 1, 3, 3, 0xe9dfca); v.box(a + 2 * d, y + 9, z + 5, 1, 2, 4, 0xf3ead8); } } }); f.big = 1.2; return f; });
figure('Spider', () => {
  const f = new Fig('Spider'), S = [0x4a3c44, 0x3d3139, 0x574850], s = (a, b, c) => pal(S, a >> 1, b >> 1, c >> 1), ab = new Vox(10, 9, 10).box(0, 0, 0, 10, 8, 10, (a, b, c) => ((a === 0 || a === 9) + (b === 0 || b === 7) + (c === 0 || c === 9) > 1 ? null : s(a, b, c))); ab.paint(4, 7, 2, 2, 1, 6, 0xc22b43); ab.paint(3, 7, 4, 4, 1, 2, 0xc22b43);
  f.part('body', bx(6, 5, 5, s), [0, 4, 0], [-3, 0, -2.5]); f.part('tail', ab, [0, 1, -2], [-5, -1, -9.5], 'body'); const h = bx(7, 6, 6, s); for (const [a, b, w] of [[0, 3, 2], [5, 3, 2], [2, 4, 1], [4, 4, 1]]) h.paint(a, b, 5, w, 1, 1, 0xff4a4a, EYE, 0); h.paint(2, 0, 5, 1, 2, 1, 0xe9dfca); h.paint(4, 0, 5, 1, 2, 1, 0xe9dfca); f.part('head', h, [0, 2, 2], [-3.5, -2, 0], 'body');
  for (const d of [-1, 1]) for (let k = 0; k < 4; k++) { const v = new Vox(12, 9, 2); for (let q = 0; q < 6; q++) v.box(q, 3 + Math.floor(q * .8), 0, 1, 1, 2, s); for (let q = 6; q < 12; q++) v.box(q, Math.max(0, 7 - Math.floor((q - 5) * 1.25)), 0, 1, 2, 2, s); f.part('leg' + (d < 0 ? 'L' : 'R') + k, v, [d * 2.5, 0, 1.6 - k * 1.3], [0, 0, -1]); f.by['leg' + (d < 0 ? 'L' : 'R') + k].yaw = d > 0 ? -(k - 1.4) * -24 : 180 + (k - 1.4) * -24; }
  f.rest = {}; for (const p of f.parts) if (p.yaw !== undefined) f.rest[p.name] = { r: [0, p.yaw, 0] }; f.kind = 'spider'; return f;
});

// ── how it stands tells what it can do ──
const turned = (a, b) => ({ r: [0, 1, 2].map((i) => (a?.r?.[i] || 0) + (b?.r?.[i] || 0)), t: [0, 1, 2].map((i) => (a?.t?.[i] || 0) + (b?.t?.[i] || 0)) });
export function poseOf(f, how, t = 0) {
  const s = f.size || {}, b = Math.sin(t * 2.2) * .5, P = {}, rests = how === 'sit' || how === 'cheer';
  if (f.kind === 'human') {
    if (how === 'sit') Object.assign(P, { root: { t: [0, -(s.lh - s.ld / 2 - .3), 0] }, legL: { r: [-88, 14, 0] }, legR: { r: [-88, -14, 0] }, body: { r: [-6, 0, 0] }, head: { r: [16, -14, 13] }, armL: { r: [-26, 0, 0] }, armR: { r: [-30, 0, 0] }, right: { r: [84, 0, 0] }, left: { r: [40, 0, 0] } });
    else if (how === 'guard') Object.assign(P, { legL: { r: [14, 0, 0] }, legR: { r: [-14, 0, 0] }, body: { r: [4, 0, 0] }, armL: { r: [-46, 0, 0] }, armR: { r: [-58 + b, 0, 0] }, right: { r: [36, 0, 0] }, left: { r: [46, 0, 0] }, head: { r: [-3, 0, 0] } });
    else if (how === 'held') Object.assign(P, { legL: { r: [26, 0, -8] }, legR: { r: [-22, 0, 8] }, body: { r: [6, 0, 0] }, armL: { r: [-34, 0, -52] }, armR: { r: [-158, 0, 12] }, right: { r: [66, 0, 0] }, head: { r: [-6, 0, 0] } });
    else if (how === 'strike') Object.assign(P, { legL: { r: [32, 0, 0] }, legR: { r: [-36, 0, 0] }, body: { r: [20, -20, 0] }, armL: { r: [30, 0, 0] }, armR: { r: [-78, 0, 0] }, right: { r: [62, 0, 0] }, head: { r: [-14, 14, 0] } });
    else if (how === 'walk') Object.assign(P, { legL: { r: [28 * Math.sin(t * 9), 0, 0] }, legR: { r: [-28 * Math.sin(t * 9), 0, 0] }, armL: { r: [-24 * Math.sin(t * 9), 0, 0] }, armR: { r: [-30, 0, 0] }, right: { r: [30, 0, 0] } });
    else if (how === 'work') Object.assign(P, { legL: { r: [10, 0, 0] }, legR: { r: [-16, 0, 0] }, body: { r: [16, 0, 0] }, armL: { r: [-64, 0, 0] }, armR: { r: [-112, 0, 0] }, right: { r: [44, 0, 0] } });
    else if (how === 'roar') Object.assign(P, { legL: { r: [12, 0, -10] }, legR: { r: [-12, 0, 10] }, body: { r: [-12, 0, 0] }, armL: { r: [-34, 0, -74] }, armR: { r: [-34, 0, 74] }, right: { r: [40, 0, 0] }, head: { r: [-22, 0, 0] } });
    else if (how === 'cheer') Object.assign(P, { legL: { r: [6, 0, -9] }, legR: { r: [-6, 0, 9] }, body: { r: [-5, 0, 0] }, armL: { r: [-22 + b, 0, -38] }, armR: { r: [-172 - b * 3, 0, -26] }, right: { r: [160, 0, 0] }, head: { r: [-9, 0, 0] } }); // what it has in its hand points at the sky
    else Object.assign(P, { armL: { r: [4, 0, -4] }, armR: { r: [-24, 0, 4] }, right: { r: [44, 0, 0] }, head: { r: [b, 0, 0] } });
    if (f.name.startsWith('Zombie') && !rests) { P.armL = { r: [-84, 0, 0] }; P.armR = { r: [-78, 0, 0] }; }
    if (f.name === 'Skeleton Archer' && how !== 'sit') { P.armL = { r: [-88, 0, 0] }; P.left = { r: [88, 0, 0] }; P.armR = { r: [-80, -34, 0] }; }
    if (f.name === 'Pillager Patrol' && how !== 'sit') { P.armR = { r: [-82, 0, 0] }; P.right = { r: [82, 0, 0] }; P.armL = { r: [-70, 30, 0] }; }
    if (f.name === 'Pillager Patrol' && how === 'sit') P.right = { r: [38, 0, 0] };
    if (f.name === 'Village Guard' && how !== 'sit') { P.armR = { r: [-30, 0, 0] }; P.right = { r: [30, 0, 0] }; P.armL = { r: [-60, 0, 0] }; P.left = { r: [60, 0, 0] }; }
    if (f.name === 'Iron Golem') { delete P.right; if (!rests) { P.armL = { r: [-10, 0, -3] }; P.armR = { r: [-16, 0, 3] }; } }
    if (f.name === 'Enderman' && !rests) { P.armL = { r: [-6, 0, 0] }; P.armR = { r: [-10, 0, 0] }; }
  } else if (f.kind === 'beast') {
    const h = f.legs[1];
    if (how === 'sit') Object.assign(P, { root: { t: [0, -h + 1, 0] }, legFL: { r: [-86, 10, 0], t: [0, -.4, 1] }, legFR: { r: [-86, -10, 0], t: [0, -.4, 1] }, legBL: { r: [-80, 24, 0] }, legBR: { r: [-80, -24, 0] }, head: { r: [16, 8, 6], t: [0, -2.4, 0] }, tail: { r: [20, 30, 0] } });
    else if (how === 'roar' || how === 'cheer') Object.assign(P, { root: { r: [-16, 0, 0] }, legFL: { r: [-34, 0, 0] }, legFR: { r: [-18, 0, 0] }, legBL: { r: [16, 0, 0] }, legBR: { r: [16, 0, 0] }, head: { r: [-20, 0, 0] }, tail: { r: [-40, 0, 0] } });
    else if (how === 'strike') Object.assign(P, { root: { r: [-10, 0, 0] }, legFL: { r: [-40, 0, 0] }, legFR: { r: [-30, 0, 0] }, legBL: { r: [30, 0, 0] }, legBR: { r: [24, 0, 0] }, head: { r: [14, 0, 0] } });
    else Object.assign(P, { legFL: { r: [-10, 0, 0] }, legFR: { r: [8, 0, 0] }, legBL: { r: [10, 0, 0] }, legBR: { r: [-8, 0, 0] }, head: { r: [b, 0, 0] }, tail: { r: [-24, 0, 0] } });
  } else if (f.kind === 'snow') { P.armR = { r: [0, -30, how === 'sit' ? -34 : 8] }; P.armL = { r: [0, 30, how === 'sit' ? 34 : -8] }; if (how === 'sit') { P.head = { r: [20, 0, 6] }; P.body = { r: [0, 0, 0] }; } } else if (f.kind === 'creep') {
    if (how === 'strike') Object.assign(P, { body: { r: [10, 0, 0] }, legFL: { r: [-30, 0, 0] }, legBR: { r: [-30, 0, 0] }, legFR: { r: [30, 0, 0] }, legBL: { r: [30, 0, 0] } }); if (how === 'sit') Object.assign(P, { root: { t: [0, -2, 0] }, legFL: { r: [-70, 0, 0], t: [0, -1, 0] }, legFR: { r: [-70, 0, 0], t: [0, -1, 0] }, legBL: { r: [70, 0, 0], t: [0, -1, 0] }, legBR: { r: [70, 0, 0], t: [0, -1, 0] }, head: { r: [16, 0, 0] } });
  } else if (f.kind === 'spider') { if (how === 'sit') { P.root = { t: [0, -2.4, 0] }; P.head = { r: [16, 0, 0] }; } else P.body = { r: [-6, 0, 0] }; }
  for (const k in f.rest || {}) P[k] = turned(f.rest[k], P[k]);
  return P;
}
