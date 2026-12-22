import re
def cut(js, name):
    i=js.index("figure('%s'"%name); 
    # to the next line that begins with "figure(" or "// " or "const " or "export" or blank+...
    m=re.compile(r'\n(?=(figure\(|// |const |export |\n))').search(js, i)
    return js[:i]+js[m.end():].lstrip('\n') if False else js[:i]+js[m.start()+1:]
f=open('folk.js').read()
for n in ['Zombie','Zombie Child','Pillager Patrol','Enderman','Iron Golem','Creeper','Hidden Creeper']: f=cut(f,n)
open('folk.js','w').write(f)
g=open('folk2.js').read()
for n in ['Allay Courier','Elder Guardian','Warden','Shulker Sentry','Phantom','Blaze','Wither','Compleated Steve','Herobrine']: g=cut(g,n)
new = r'''
// ── what the names call for, in shapes of our own ──
/** A walking powder keg: painted staves, two hoops, a lit fuse and four stub feet. */
figure('Creeper', () => {
  const f = new Fig('Creeper'), G = [0x4f9a6a, 0x438a5e, 0x5fae79], H = 0x3a3644;
  const stave = (x, y, z) => { const a = Math.atan2(z - 5.5, x - 5.5); return pal(G, Math.floor(a * 3.2), 0, 7); };
  const round = (h, r, col, m) => new Vox(12, h, 12).box(0, 0, 0, 12, h, 12, (x, y, z) => (Math.hypot(x - 5.5, z - 5.5) < r(y) ? col(x, y, z) : null), m);
  const b = round(6, (y) => 5 + Math.min(1, y * .4), stave); b.paint(0, 1, 0, 12, 1, 12, H, METAL); b.paint(4, 3, 10, 4, 1, 2, 0xe8f1e0); b.paint(5, 4, 10, 1, 1, 2, 0xe8f1e0); b.paint(7, 2, 10, 1, 1, 2, 0xe8f1e0);
  f.part('body', b, [0, 3, 0], [-6, 0, -6]);
  const v = round(12, (y) => (y < 6 ? 6 - Math.max(0, y - 3) * .4 : y === 6 ? 4.2 : 0), (x, y, z) => (y === 6 ? 0xc99a62 : stave(x, y, z))); v.paint(0, 4, 0, 12, 1, 12, H, METAL);
  for (const a of [2, 7]) { v.box(a, 1, 10, 3, 3, 1, 0x1f2a24); v.paint(a + 1, 1, 10, 1, 2, 1, 0xffd45a, EYE, 0); }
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
figure('Enderman', () => { const N = some([0x2b2a5e, 0x24234f, 0x343370], 0), stars = (v) => v.paint(0, 0, 0, v.w, v.h, v.d, (x, y, z) => (hash(x, y, z, 31) > .955 ? 0xe9ecff : null), EYE, 0);
  const f = human('Enderman', { size: { hw: 5, hh: 9, hd: 5, bw: 6, bh: 8, bd: 4, lh: 9, lw: 2, ld: 2, aw: 1, ad: 2 }, longArm: 6, skin: N, shirt: N, legs: N, sleeve: N, hand: 0xb9c4ff,
    body(v, x, y, z, s) { v.box(x - 1, 5, z - 1, s.bw + 2, 3, s.bd + 2, (a, b, c) => (b === 5 && hash(a, c, 4) > .5 ? null : 0x3d3b82), CLOTH); stars(v); },
    head(v, x, y, z, s) { v.box(x + 1, y + 9, z - 1, 3, 2, 4, N); v.box(x + 1, y + 10, z - 3, 2, 2, 3, N); stars(v); for (const a of [1, 3]) v.paint(x + a, y + 3, z + s.hd - 1, 1, 4, 1, 0xd9e2ff, EYE, 0); } });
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
  body(v, x, y, z, s) { v.paint(x + 3, 0, z + s.bd - 1, 7, 7, 1, 0x7d879a); },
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
'''
i=g.index('// ── the five who play ──')
g=g[:i]+new.lstrip('\n')+'\n'+g[i:]
g=g.replace("import { Fig, axe,","import { FIGS, Fig, axe,")
open('folk2.js','w').write(g)
v=open('view.ts').read()
open('view.ts','w').write(v)
