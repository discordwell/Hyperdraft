/**
 * What stands on the Minecraft board, as boxes: our own figures in the spirit of a world of blocks. One unit is one small
 * voxel; a figure of the board is about 25 high. Each looks at the eye (z-) when it is not turned.
 */
import { Model, noise } from './trace.mjs';

const make = (build) => () => {
  const m = new Model();
  build(m);
  return m;
};

// ── parts ───────────────────────────────────────────────────────────────────

const EYES = {
  plain: ['..........', '..........', '..........', '.wk....kw.', '.wk....kw.', '....nn....', '....nn....', '...mmmm...', '..........'],
  brow: ['..........', '..........', '.bbb..bbb.', '.wk....kw.', '.wk....kw.', '....nn....', '....nn....', '...mmmm...', '..........'],
  dead: ['..........', '..........', '..........', '.kk....kk.', '.kr....rk.', '....kk....', '..........', '..kmkmkk..', '...k..k...'],
  glow: ['..........', '..........', '..........', '.gg....gg.', '.gg....gg.', '..........', '..........', '..........', '..........'],
  hollow: ['..........', '..........', '.kkk..kkk.', '.kkk..kkk.', '.kgk..kgk.', '....kk....', '..........', '.kkkkkkkk.', '..k.k.k...'],
};
const PAL = { w: '#ffffff', k: '#1b1a24', b: '#4a3222', n: '#c98d6b', m: '#8a4a3d', r: '#d8303c', g: '#7df6ff' };

/** A person: big head, short legs. `arms` and `legs` are degrees forward: [their right hand (picture left), left hand]. */
function person(m, o) {
  const { skin = '#e3ab84', top = '#3a9d95', legs = '#3c4a78', shoes = '#2c2f40', hair = null, face = EYES.plain, pal = {}, arms = [0, 0], step = [0, 0],
    sleeve = top, wide = 9, tall = 8, head = [10, 9, 9], tilt = {}, held = [null, null], spread = [4, 4], on = null, coat = null } = o;
  const [hw, hh, hd] = head;
  const side = [-1, 1];
  side.forEach((s, i) => m.turn({ x: step[i], at: [s * 2.3, 6, 0] }, () => {
    m.put(s * 2.3, 0, 0, 4, 2, 4.6, shoes);
    m.put(s * 2.3, 2, 0, 3.8, 4.5, 4, legs);
  }));
  m.put(0, 6, 0, wide, tall, 5, top, o.body);
  if (coat) m.put(0, 3.4, 0, wide + 0.8, tall - 2.4, 5.8, coat);
  side.forEach((s, i) => m.turn({ x: -arms[i], z: s * spread[i], at: [s * (wide / 2 + 1.6), 6 + tall - 1.4, 0] }, () => {
    const x = s * (wide / 2 + 1.6);
    m.put(x, 6 + tall - 5, 0, 3.4, 5, 3.8, sleeve);
    m.put(x, 6 + tall - 8, 0, 3.1, 3, 3.5, o.glove ?? skin);
    if (held[i]) m.move(x, 6 + tall - 7, -1, () => held[i](m));
  }));
  m.turn({ ...tilt, at: [0, 6 + tall, 0] }, () => {
    m.put(0, 6 + tall, 0, hw, hh, hd, skin, { front: face, pal: { ...PAL, ...pal } });
    if (hair) {
      const y = 6 + tall + hh;
      m.put(0, y - 2.4, 0.3, hw + 0.8, 3, hd + 0.8, hair);
      m.put(0, y - 7, hd / 2 - 0.6, hw + 0.8, 7, 2.2, hair);
      side.forEach((s) => m.put(s * (hw / 2 + 0.05), y - 5.6, 1.4, 1, 5, hd - 2.2, hair));
    }
    on?.(m, 6 + tall, hh);
  });
}

const stick = (m, long = 14, c = '#8b5a33') => m.box(-0.8, -4, -0.8, 1.6, long, 1.6, c);
const sword = (blade, edge = blade, long = 13) => (m) => m.turn({ x: 62 }, () => {
  m.box(-0.8, -3, -0.8, 1.6, 4, 1.6, '#5b3a2a');
  m.box(-3, 1, -1, 6, 1.5, 2, edge);
  m.box(-1.3, 2.5, -0.5, 2.6, long, 1, blade, { grain: 0.12 });
  m.box(-0.5, 2.5 + long, -0.5, 1, 1.4, 1, blade);
});
const pick = (c) => (m) => m.turn({ x: 40 }, () => {
  stick(m, 15);
  m.box(-1, 10, -1, 2, 2.4, 2, c);
  m.box(-5, 9.6, -0.8, 4, 2, 1.6, c);
  m.box(1, 9.6, -0.8, 4, 2, 1.6, c);
  m.box(-6.4, 7.8, -0.8, 1.8, 2.4, 1.6, c);
  m.box(4.6, 7.8, -0.8, 1.8, 2.4, 1.6, c);
});
const axe = (c) => (m) => m.turn({ x: 40 }, () => {
  stick(m, 14);
  m.box(-1, 7.5, -5, 2, 4.4, 5, c);
});
const flame = (m, y = 0) => {
  m.put(0, y, 0, 2.6, 2.6, 2.6, '#ffb52e', { glow: 3, grain: 0 });
  m.put(0, y + 1.6, 0, 1.4, 2.8, 1.4, '#fff1a8', { glow: 4, grain: 0 });
  m.lamp(0, y + 3, 0, '#ffb65c', 2.2);
};
const torchIn = (m) => { stick(m, 11); m.move(0, 7, 0, () => flame(m)); };
const bow = (m) => m.turn({ x: 80 }, () => {
  m.box(-0.8, -6, -1, 1.6, 12, 1.6, '#7a4d2c');
  m.box(-0.8, 5, 0, 1.6, 2, 3, '#7a4d2c');
  m.box(-0.8, -7, 0, 1.6, 2, 3, '#7a4d2c');
  m.box(-0.2, -6, 2.6, 0.4, 12, 0.4, '#e9e4d2');
  m.box(-0.4, -0.4, -8, 0.8, 0.8, 11, '#d8c9a0');
  m.box(-1, -1, -9.4, 2, 2, 1.8, '#9aa3ad');
});

const specks = (base, spots, share = 0.12, seed = 1) => (face, u, v) => (noise(u + seed * 13, v, face.length * 7) < share ? spots[Math.floor(noise(v, u, seed) * spots.length)] : base);
/** Ore: lumps of a colour in stone. */
const lumps = (base, spot, light, seed) => (face, u, v) => {
  const cu = Math.floor(u / 4), cv = Math.floor(v / 4);
  if (noise(cu, cv, seed, face.length) > 0.42) return base;
  const du = u % 4, dv = v % 4;
  const on = du < 3 && dv < 3 && !(du === 2 && dv === 2);
  return on ? (du === 0 && dv === 2 ? light : spot) : base;
};
const bricks = (a, b, long = 6, high = 3) => (_f, u, v) => (v % high === 0 || (u + (Math.floor(v / high) % 2) * (long / 2)) % long === 0 ? b : a);
const planks = (a, b) => (_f, u, v) => (v % 4 === 0 || (u + Math.floor(v / 4) * 5) % 11 === 0 ? b : a);

// ── what is crafted, blocks and buildings ───────────────────────────────────

const OAK = planks('#c08a52', '#94633a');
const STONE = '#8d949c';
const DEEP = '#4d5266';

export const MODELS = {
  'Torch': make((m) => {
    m.put(0, 0, 0, 7, 2, 7, '#7e868f');
    m.put(0, 2, 0, 2.4, 12, 2.4, '#94633a');
    m.put(0, 13, 0, 3.6, 2, 3.6, '#5a3d2b');
    m.move(0, 15, 0, () => flame(m));
  }),
  'Wall': make((m) => {
    m.put(0, 0, 0, 22, 17, 8, bricks('#9aa2ab', '#6d757f'));
    for (const x of [-8.5, 0, 8.5]) m.put(x, 17, 0, 5, 4, 8, bricks('#a6aeb6', '#747c86'));
  }),
  'Bed': bed('#2b8fae', '#1f6e88'),
  'Bed foe': bed('#c2385a', '#962843'),
  'Iron Sword': make((m) => blade(m, '#dfe6ec', '#aeb9c4')),
  'Diamond Sword': make((m) => blade(m, '#5fe6dc', '#25aeb4')),

  'Crafting Table': make((m) => {
    m.put(0, 0, 0, 18, 14, 16, OAK, { top: ['bbbbbbbb', 'baaaaaab', 'baaabbab', 'baaabbab', 'babbaaab', 'babbaaab', 'baaaaaab', 'bbbbbbbb'], pal: { b: '#8a5a34', a: '#dcae74' } });
    m.put(0, 14, 0, 19, 1.4, 17, '#7a4d2c', { top: ['bbbbbbbbb', 'baabaabab', 'baabaabab', 'bbbbbbbbb', 'baabaabab', 'baabaabab', 'bbbbbbbbb'], pal: { b: '#7a4d2c', a: '#e2b881' } });
    m.turn({ y: 30, at: [-4, 16, 0] }, () => { m.put(-4, 15.4, 0, 1.6, 1.4, 9, '#8b5a33'); m.put(-4, 15.2, -4.6, 6, 3, 3, '#aeb9c4'); });
    m.turn({ y: -20, at: [5, 16, 0] }, () => { m.put(5, 15.4, -1, 5, 0.8, 8, '#d9e2e8'); m.put(5, 15.4, 4.4, 3.4, 2, 3, '#b2443a'); });
  }),
  'Furnace': make((m) => {
    m.put(0, 0, 0, 18, 18, 16, bricks('#868e98', '#626a75'), { front: ['ssssssssssss', 'sddddddddds.', 'sdkkkkkkkds.', 'sddddddddds.', 'ssssssssssss', 'ssddddddddss', 'sdkkkkkkkkds', 'sdkfkkffkkds', 'sdkffkffkkds', 'sdfyffyyffds', 'sddddddddddds', 'ssssssssssss'], pal: { s: '#868e98', d: '#59616d', k: '#22222c', f: '#ff8a2b', y: '#ffe07a' } });
    m.put(0, 2.6, -8.3, 11, 3.2, 1, '#ff9a35', { glow: 2.2, grain: 0.3 });
    m.put(0, 18, 3, 6, 5, 6, bricks('#7a828d', '#565e69'));
    m.lamp(0, 5, -15, '#ff9a45', 1.6);
  }),
  'Farm Plot': make((m) => {
    m.put(0, 0, 0, 26, 3, 18, '#7a5236', { grain: 0.14 });
    m.put(0, 3, 0, 24, 1, 2, '#4aa8d8', { grain: 0.03 });
    for (const z of [-6, 6]) for (let x = -10; x <= 10; x += 4) {
      const h = 7 + Math.round(noise(x, z, 3) * 3);
      m.put(x, 3, z, 1, h, 1, '#7fae3c');
      m.put(x, 3 + h - 4, z, 2.4, 5, 2.4, '#f0cb4c', { grain: 0.14 });
    }
    for (const x of [-13, 13]) m.put(x, 0, 0, 2, 5, 19, OAK);
  }),
  'Chest': make((m) => {
    m.put(0, 0, 0, 20, 9, 14, planks('#c98d45', '#99632d'));
    m.put(0, 9.4, 0, 20.6, 5.6, 14.6, planks('#d89a4f', '#a56d33'));
    m.put(0, 9, 0, 20.8, 1, 14.8, '#5e3c20');
    m.put(0, 6.6, -7.6, 3.6, 5, 1.6, '#e9edf0');
    for (const x of [-9.4, 9.4]) m.put(x, 0, 0, 2, 9.2, 14.8, '#8a572a');
  }),
  'Village Watchtower': make((m) => {
    for (const x of [-7, 7]) for (const z of [-6, 6]) m.put(x, 0, z, 3, 27, 3, '#8a5a34');
    m.put(0, 0, 0, 13, 8, 11, bricks('#98a0a9', '#6d757f'));
    m.put(0, 16, 0, 19, 2.4, 17, OAK);
    for (const s of [-1, 1]) { m.put(s * 8.6, 18, 0, 1.6, 4, 17, OAK); m.put(0, 18, s * 7.8, 19, 4, 1.6, OAK); }
    m.put(0, 27, 0, 21, 2, 19, '#c2454b'); m.put(0, 29, 0, 15, 2, 13, '#d2555a'); m.put(0, 31, 0, 8, 2, 7, '#c2454b');
    m.put(0, 18.4, 0, 5, 4, 5, '#3a9d95'); m.put(0, 22.4, 0, 5, 4.4, 5, '#e3ab84', { front: ['.....', 'k...k', '.....', '.mmm.'], pal: PAL });
    m.turn({ x: 20, at: [0, 20, -4] }, () => m.move(3.6, 20.5, -4, () => bow(m)));
  }),
  'Iron Door': make((m) => {
    m.put(0, 0, 0, 24, 25, 7, bricks('#8d949c', '#666e79'));
    m.put(0, 0, -2, 15, 22, 5, '#d5dbe0', { grain: 0.04, front: ['iiiiiiiii', 'i.......i', 'i.kk.kk.i', 'i.kk.kk.i', 'i.......i', 'iiiiiiiii', 'i.......i', 'i.....y.i', 'i.......i', 'iiiiiiiii', 'i.......i', 'i.......i', 'iiiiiiiii'], pal: { i: '#a3adb7', k: '#39404c', y: '#ffd24a' } });
    for (const x of [-9.6, 9.6]) for (const y of [3, 18]) m.put(x, y, -3.6, 3, 3, 2, '#5d6570');
  }),
  'Beacon': make((m) => {
    m.put(0, 0, 0, 24, 4, 20, '#dde4e8', { grain: 0.05 });
    m.put(0, 4, 0, 17, 3, 14, '#2f3550');
    m.put(0, 7, 0, 9, 8, 9, '#7ff3e6', { glow: 1.6, grain: 0.05 });
    m.put(0, 7, 0, 15, 11, 13, (f, u, v, w, h) => (u === 0 || v === 0 || u === w - 1 || v === h - 1 ? '#c9f6f4' : null));
    m.put(0, 18, 0, 4, 17, 4, '#b9fff6', { glow: 1.8, grain: 0 });
    m.lamp(0, 24, -6, '#8df5ea', 1.6);
  }),
  'Enchanting Table': make((m) => {
    m.put(0, 0, 0, 20, 11, 17, '#2c2342', { grain: 0.2 });
    m.put(0, 11, 0, 21, 2, 18, '#a02a4a');
    for (const x of [-9, 9]) for (const z of [-7.6, 7.6]) m.put(x, 11, z, 3, 3.4, 3, '#5fe6dc');
    m.turn({ x: -12, at: [0, 17, 0] }, () => {
      m.turn({ z: 14, at: [0, 17, 0] }, () => m.box(0, 17, -5, 9, 1.6, 10, '#f5ecd2', { top: ['.......', '.kk.kk.', '.k.kkk.', '.kkk.k.', '.k.kk..', '.......'], pal: { k: '#8a6bd0' } }));
      m.turn({ z: -14, at: [0, 17, 0] }, () => m.box(-9, 17, -5, 9, 1.6, 10, '#f5ecd2', { top: ['.......', '.kkk.k.', '.k.kk..', '.kk.kk.', '.k..k..', '.......'], pal: { k: '#8a6bd0' } }));
    });
    for (const [x, y, z] of [[-7, 24, 1], [4, 27, 0], [9, 22, 3]]) m.put(x, y, z, 1.6, 1.6, 1.6, '#c79bff', { glow: 2.4 });
    m.lamp(0, 22, -4, '#a985ff', 1.1);
  }),
  'Monster Spawner': make((m) => {
    const bar = (f, u, v, w, h) => (u % 5 === 0 || v % 5 === 0 || u === w - 1 || v === h - 1 ? '#3a4a5e' : null);
    m.put(0, 0, 0, 21, 21, 18, bar, { grain: 0.1 });
    m.put(0, 7, 0, 6, 6, 6, '#ff6a3a', { glow: 1.5, grain: 0.2 });
    m.put(0, 5, 0, 4, 3, 4, '#ffd36a', { glow: 2 });
    m.lamp(0, 9, 0, '#ff7a3a', 2.4);
  }),
  'Phyrexian Arena': make((m) => {
    m.put(0, 0, 0, 27, 3, 21, '#3b4148', { grain: 0.12 });
    m.put(0, 3, 0, 21, 1, 15, '#7d1f2e', { grain: 0.2 });
    for (const [x, z] of [[-12, -8], [12, -8], [-12, 8], [12, 8]]) { m.put(x, 3, z, 3.4, 12, 3.4, '#c9cdb8'); m.turn({ z: x > 0 ? 22 : -22, at: [x, 15, z] }, () => m.put(x, 14, z, 2.4, 7, 2.4, '#e4e7d6')); }
    m.put(0, 4, 0, 6, 8, 5, '#4b525b'); m.put(0, 12, 0, 8, 2, 7, '#c9cdb8'); m.put(0, 14, 0, 5, 1, 4, '#d9304a', { glow: 0.5 });
  }),
  'Mycosynth Garden': make((m) => {
    m.put(0, 0, 0, 26, 3, 18, '#39414a', { grain: 0.2 });
    for (const [x, z, h, s] of [[-8, 2, 14, 8], [2, 4, 21, 11], [9, -1, 11, 7], [-2, -5, 8, 6]]) {
      m.put(x, 3, z, 2.2, h, 2.2, '#8a97a2');
      m.put(x, 3 + h, z, s, 3, s * 0.9, '#4fc48c', { grain: 0.16 });
      m.put(x, 6 + h, z, s * 0.6, 1.8, s * 0.55, '#7ae0ac');
      m.put(x, 2 + h, z, s * 0.7, 1, s * 0.6, '#14181f');
    }
    m.put(-10, 3, -6, 6, 0.8, 5, '#12151c'); m.put(7, 3, -6, 7, 0.8, 4, '#12151c');
  }),

  // ── tools, as they lie on a card ──────────────────────────────────────────
  'Iron Pickaxe': make((m) => m.turn({ z: -38, at: [0, 12, 0] }, () => {
    m.put(0, 0, 0, 2.6, 24, 2.6, '#8b5a33');
    m.put(0, 20, 0, 5, 4, 3.4, '#cfd8df');
    for (const s of [-1, 1]) { m.put(s * 5, 19.4, 0, 6, 3.4, 3, '#dfe6ec'); m.put(s * 9.4, 17, 0, 3.6, 3.6, 2.6, '#cfd8df'); m.put(s * 11.4, 14.4, 0, 2.6, 3.4, 2.2, '#b4c0ca'); }
  })),
  'Diamond Armor': make((m) => {
    const c = '#4fdcd4', d = '#26aab2';
    m.put(0, 0, 0, 14, 4, 9, d); m.put(0, 4, 0, 16, 11, 10, c, { front: ['..dddd..', '........', '...dd...', '..dwwd..', '..dwwd..', '...dd...', '........'], pal: { d, w: '#d8fffb' } });
    for (const s of [-1, 1]) { m.put(s * 10, 9, 0, 6, 7, 9, c); m.put(s * 10, 15.4, 0, 7, 2, 10, d); }
    m.put(0, 15, 0, 8, 1.6, 7, '#1d7f88');
  }),

  // ── folk ──────────────────────────────────────────────────────────────────
  "Steve's Helper": make((m) => person(m, { skin: '#d79a72', top: '#7fae3c', legs: '#5b4a8a', hair: '#5a3a26', arms: [42, 10], held: [axe('#c8d2da'), null], body: { front: ['..bbbb..', '..bbbb..', '.bbbbbb.', '.bbbbbb.'], pal: { b: '#e2c48c' } },
    on: (q, y, h) => { q.put(0, y + h - 1, 0, 15, 1.4, 14, '#edc75a'); q.put(0, y + h, 0, 9, 3.4, 8.4, '#e2b844'); } })),
  "Alex's Scout": make((m) => person(m, { skin: '#f0bf9a', top: '#3f9a57', legs: '#6a4a35', hair: '#e87a35', arms: [70, 8], held: [torchIn, null], coat: '#2f7d49', pal: { k: '#2d6b3c' },
    on: (q, y, h) => { q.put(4.6, y - 5, 2.4, 2.6, 8, 2.6, '#e87a35'); q.put(0, y + h, 0, 9, 1.6, 9, '#2f7d49'); q.put(3, y + h + 1.4, 1, 1.4, 5, 2.4, '#f3e6c4'); } })),
  'Villager Mason': make((m) => {
    person(m, { skin: '#c98f6b', top: '#e8e2d2', legs: '#5c6270', hair: null, face: EYES.brow, arms: [52, 52], sleeve: '#b9543f', body: { front: ['bbbbbbbb', '.bbbbbb.', '.bbbbbb.', '.bbbbbb.'], pal: { b: '#39536d' } },
      on: (q, y, h) => { q.put(0, y + h - 1.6, 0, 10.8, 3, 9.8, '#39536d'); q.put(0, y + 1, -5.4, 2.6, 4.6, 2.4, '#b87c5b'); } });
    m.move(0, 8.4, -7.6, () => { m.put(0, 0, 0, 11, 4, 6, bricks('#9aa2ab', '#6d757f')); m.put(1, 4, 0, 7, 3.4, 5, bricks('#a6aeb6', '#747c86')); });
  }),
  'Panda Forager': make((m) => {
    const w = '#f4f3ee', k = '#2a2c36';
    m.put(0, 0, 0, 14, 11, 12, w); m.put(0, 7, 0, 14.6, 4, 12.6, k);
    for (const s of [-1, 1]) { m.put(s * 4.4, 0, -5.4, 5, 4, 7, k); m.turn({ x: -46, z: s * 8, at: [s * 7, 10, -3] }, () => m.put(s * 7, 3, -3, 4, 8, 4.4, k)); m.put(s * 6, 21, 0, 4, 4, 3, k); }
    m.put(0, 11, -1, 15, 11, 12, w, { front: ['...............', '..kkk.....kkk..', '.kkkk.....kkkk.', '.kwkk.....kwkk.', '.kkk.......kkk.', '......kkk......', '.......k.......', '.....kk.kk.....', '...............'], pal: { k, w: '#ffffff' } });
    m.turn({ z: 24, at: [0, 8, -9] }, () => { m.put(2, 2, -9.4, 2.2, 18, 2.2, (f, u, v) => (v % 5 === 0 ? '#4c8a34' : '#79bd4c')); m.put(5, 17, -9.4, 5, 1.4, 2, '#8fd05e'); m.put(-0.6, 13, -9.4, 4, 1.4, 2, '#8fd05e'); });
  }),
  'Allay Courier': make((m) => {
    const b = '#63c8f2', l = '#b6ecff';
    m.put(0, 9, 0, 6, 8, 4.4, b); m.put(0, 5, 1, 4, 4, 3, '#4bb0e0'); m.put(0, 2.4, 1.6, 2.4, 3, 2, '#3a9ccf');
    m.put(0, 17, 0, 10, 9, 9, b, { front: ['..........', '..........', '.ll....ll.', '.wk....kw.', '.wk....kw.', '..........', '...mmmm...', '..........'], pal: { ...PAL, l, m: '#2f86b8', k: '#1f3f66' } });
    for (const s of [-1, 1]) { m.turn({ y: s * -24, z: s * 18, at: [s * 3, 15, 2] }, () => m.box(s > 0 ? 3 : -14, 10, 2, 11, 11, 0.8, (f, u, v, w, h) => ((u + v) % 5 === 0 ? '#e6fbff' : v > h - 2 ? l : '#d2f4ff'))); m.turn({ x: -70, at: [s * 4.4, 15, 0] }, () => m.put(s * 4.4, 9, 0, 2.2, 6, 2.2, b)); }
    m.put(0, 9, -7.6, 8, 6, 6, planks('#c98d45', '#99632d')); m.put(0, 9, -7.6, 1.8, 6.2, 6.2, '#e6485d'); m.put(0, 15, -7.6, 4, 1.6, 2, '#e6485d');
  }),
  'Wolf Pack': make((m) => {
    const wolf = (c, d, open) => {
      m.box(-4, 5, -4, 8, 7, 14, c); m.box(-4.8, 5, -6, 9.6, 8.6, 6, d);
      for (const x of [-3.8, 1]) for (const z of [-4.6, 7]) m.box(x, 0, z, 2.8, 5.4, 2.8, c);
      m.box(-4.4, 9.6, -12, 8.8, 7.6, 7, c, { front: ['.........', '.........', '.kk...kk.', '.yk...ky.', '.........', '.........', '.........'], pal: { ...PAL, y: '#ffd24a' } });
      m.box(-2.4, 9.6, -16, 4.8, 3.6, 4.6, d); m.box(-1.2, 12.6, -16.4, 2.4, 1.4, 1.6, '#24242c');
      if (open) m.box(-2.2, 8.2, -15.4, 4.4, 1, 4, '#c8455a');
      for (const x of [-4.2, 1.6]) m.box(x, 17, -9.4, 2.6, 3, 2, d);
      m.turn({ x: 40, at: [0, 11, 9] }, () => m.box(-1.6, 10, 9, 3.2, 3, 9, d));
    };
    m.move(6.6, 0, 7, () => m.turn({ y: 14 }, () => wolf('#8b93a0', '#6f7786', false)));
    m.move(-4.6, 0, -2, () => m.turn({ y: -8 }, () => wolf('#c9ced6', '#a4abb7', true)));
  }),
  'Snow Golem': make((m) => {
    const s = '#f3f8fd';
    m.put(0, 0, 0, 16, 11, 14, s, { grain: 0.03 }); m.put(0, 11, 0, 12.6, 9, 11, s, { grain: 0.03 });
    m.put(0, 20, 0, 11, 9.6, 10, '#e58a2c', { front: ['...........', '.kk.....kk.', '.kkk...kkk.', '...........', '.....k.....', '.k.......k.', '.kkkkkkkkk.', '..kk.k.kk..', '...........'], pal: { k: '#5a2a14' }, sides: (f, u) => (u % 3 === 0 ? '#c97320' : '#e58a2c') });
    m.put(0, 29.4, 0, 2.4, 2.6, 2.4, '#5f8a35'); m.put(0, 18.6, 0, 13.6, 2.6, 12, '#3b7fd0'); m.put(4, 12, -6, 3, 7, 1.6, '#3b7fd0');
    for (const q of [-1, 1]) m.turn({ z: q * 62, at: [q * 6, 16, 0] }, () => { m.put(q * 6, 4, 0, 1.6, 13, 1.6, '#7a4d2c'); m.put(q * 6 + 1.6, 4, 0, 3, 1.4, 1.4, '#7a4d2c'); });
    for (const y of [13, 16]) m.put(0, y, -5.6, 1.8, 1.8, 0.8, '#2a2c36');
  }),
  'Iron Golem': make((m) => {
    const c = (f, u, v) => (noise(u >> 1, v >> 1, 4) < 0.08 ? '#6f9a4c' : '#d3cfc6'), d = '#aba79e';
    for (const s of [-1, 1]) { m.put(s * 4.4, 0, 0, 6, 10, 7, d); m.turn({ x: s < 0 ? -26 : -6, z: s * 5, at: [s * 12, 25, 0] }, () => { m.put(s * 12.4, 6, 0, 5.4, 20, 7, c); m.put(s * 12.4, 2.6, 0, 6.4, 5, 8, d); }); }
    m.put(0, 10, 0, 12, 5, 8, d); m.put(0, 15, 0, 20, 12, 11, c, { front: ['..........', '..v.......', '..vv......', '...v......', '...vr.....', '....v.....'], pal: { v: '#5c9a3f', r: '#e24457' } });
    m.put(0, 26, -2.4, 9.6, 10, 9, c, { front: ['..........', '..........', '.bbb..bbb.', '.rr....rr.', '..........', '..........', '..........', '..mmmmmm..', '..........'], pal: { b: '#8d8a82', r: '#d8303c', m: '#8d8a82' } });
    m.put(0, 27, -8, 2.8, 5, 2.4, '#b9907a');
  }),
  'Village Guard': make((m) => person(m, { skin: '#c98f6b', top: '#aeb9c4', sleeve: '#8f9aa6', legs: '#39536d', face: EYES.brow, arms: [58, 34], held: [sword('#dfe6ec', '#8f9aa6', 10), (q) => { q.put(0, -4, -2.4, 9, 11, 1.6, '#2b8fae', { front: ['wwwwwww', 'w.....w', 'w..y..w', 'w.yyy.w', 'w..y..w', 'w.....w', '.w...w.', '..www..'], pal: { w: '#dfe6ec', y: '#ffd24a' } }); }],
    on: (q, y, h) => { q.put(0, y + h - 3.2, 0.3, 11.2, 4.6, 10.2, '#b9c4ce'); q.put(0, y + h - 5, -5, 2, 5, 1, '#b9c4ce'); q.put(0, y + h + 1.4, 1, 2, 3, 8, '#c2454b'); q.put(0, y + 1, -5.4, 2.4, 4, 2, '#b87c5b'); } })),
  'Village Reinforcements': make((m) => {
    m.put(0, 0, 4, 22, 3, 14, bricks('#98a0a9', '#6d757f'));
    for (const s of [-1, 1]) m.put(s * 9, 3, 4, 3, 24, 3, '#8a5a34');
    m.put(0, 26, 4, 23, 3, 5, '#a56d33'); m.put(0, 29, 4, 26, 2, 9, '#c2454b');
    m.turn({ z: 16, at: [0, 26, 4] }, () => { m.put(0, 23, 4, 4, 3, 4, '#d9a52e'); m.put(0, 15, 4, 9, 8, 9, '#f2c23c', { grain: 0.04 }); m.put(0, 13, 4, 12, 2.4, 12, '#d9a52e'); m.put(0, 11, 4, 3, 3, 3, '#7a5a1a'); });
  }),
  'Elder Guardian': make((m) => {
    const c = (f, u, v) => (noise(u >> 1, v >> 1, 9) < 0.3 ? '#93b5b0' : '#b6cfc7');
    m.put(0, 6, 0, 20, 18, 18, c, { front: ['..........', '..wwwwww..', '.wwwwwwww.', '.wwrrrrww.', '.wwrkkrww.', '.wwrkkrww.', '.wwrrrrww.', '..wwwwww..', '..........'], pal: { w: '#fdf6e6', r: '#d8485c', k: '#23202c' } });
    for (const [x, y, z, rx, rz] of [[-10, 24, 0, 0, 40], [10, 24, 0, 0, -40], [0, 25, 0, -8, 0], [-11, 6, 0, 0, 130], [11, 6, 0, 0, -130], [-12, 15, 0, 0, 90], [12, 15, 0, 0, -90]]) m.turn({ x: rx, z: rz, at: [x, y, z] }, () => { m.put(x, y, z, 2.6, 5, 2.6, '#8d6bb8'); m.put(x, y + 5, z, 1.4, 3, 1.4, '#c4a5ea'); });
    m.box(-2, 11, 9, 4, 6, 8, '#93b5b0'); m.box(-1, 8, 16, 2, 12, 5, '#8d6bb8');
  }),
  'Shulker Sentry': make((m) => {
    const c = '#9b6fb4', d = '#7a5194';
    m.put(0, 0, 0, 21, 9, 18, bricks(c, d, 8, 4)); m.put(0, 9, 0, 9, 8, 9, '#f0dd8a', { front: ['.......', '.kk.kk.', '.kk.kk.', '.......', '.......'], pal: PAL });
    m.turn({ x: 26, at: [0, 16, 9] }, () => { m.put(0, 16, 0, 21, 8, 18, bricks(c, d, 8, 4)); m.put(0, 24, 0, 13, 2, 11, d); });
    m.put(-13, 20, -6, 3, 3, 3, '#f7f1ff', { glow: 1.2 }); m.put(13, 12, -8, 2.4, 2.4, 2.4, '#f7f1ff', { glow: 1.2 });
  }),

  // ── digging ───────────────────────────────────────────────────────────────
  'Explore Map': make((m) => m.turn({ x: 58, at: [0, 12, 0] }, () => {
    m.put(0, 0, 0, 28, 24, 1.2, '#efe0b4', { grain: 0.05, front: ['..............', '.gggg...bbbbb.', '.ggggg..bbbb..', '.gggtgg..bb...', '..ggggs.......', '...ssss..r.r..', '.ssss.....r...', '.sss.....r.r..', '.......d......', '..bb..d.d.....', '.bbbb....ddd..', '..............'], pal: { g: '#5fae4a', b: '#4aa8d8', t: '#2f7d49', s: '#8d949c', r: '#e2344a', d: '#8a5a34' } });
    m.put(0, 24, 0, 30, 2.4, 3, '#a56d33'); m.put(0, -2.4, 0, 30, 2.4, 3, '#a56d33');
  })),
  'Strip Mine': make((m) => {
    m.put(0, 0, 0, 28, 1.4, 14, '#6d757f');
    for (const x of [-11, -4, 3, 10]) m.put(x, 1.4, 0, 3, 1.4, 14, '#8a5a34');
    for (const z of [-4.6, 4.6]) m.put(0, 2.8, z, 28, 1.4, 1.4, '#c3ccd4');
    for (const x of [-6, 6]) for (const z of [-5, 5]) m.put(x, 3.4, z, 4, 4, 1.6, '#3a404c');
    m.put(0, 6, 0, 20, 9, 12, '#6b7480', { grain: 0.1 }); m.put(0, 14.4, 0, 21.4, 1.6, 13.4, '#8f9aa6');
    for (const [x, z, h, c] of [[-6, -2, 5, '#8d949c'], [0, 1, 7, '#c08a52'], [6, -1, 5, '#e8cdb6'], [-3, 3, 6, '#7f868e'], [4, 3, 6, '#d8404a'], [1, -3, 4, '#ded2c4']]) m.put(x, 14, z, 5, h, 5, c, { grain: 0.15 });
  }),
  'Find Diamonds': make((m) => {
    m.put(0, 0, 0, 22, 22, 18, lumps('#565c72', '#3fd6d8', '#c9fffb', 5));
    for (const [x, y, z, s] of [[-7, 22, -3, 4], [2, 22, -4, 6], [8, 22, 2, 3.4]]) m.turn({ y: 45, at: [x, y, z] }, () => { m.put(x, y, z, s, s * 0.8, s, '#6cf0ea', { glow: 0.35 }); m.put(x, y + s * 0.8, z, s * 0.55, s * 0.5, s * 0.55, '#d5fffc', { glow: 0.5 }); });
    m.put(-12, 0, -8, 5, 4, 5, '#565c72'); m.put(12, 0, -7, 6, 5, 6, '#4d5266');
  }),

  // ── the deep ──────────────────────────────────────────────────────────────
  'Warden': make((m) => {
    const c = '#14566a', d = '#0e3d4e', g = '#4df0e2';
    for (const s of [-1, 1]) { m.put(s * 5, 0, 0, 7, 10, 8, d); m.turn({ x: s < 0 ? -30 : -12, z: s * 6, at: [s * 14, 26, 0] }, () => m.put(s * 14, 5, 0, 7, 22, 8, (f, u, v) => (v < 4 ? d : c))); }
    m.put(0, 10, 0, 21, 18, 11, c, { front: ['..........', '..ggg.gg..', '.gkkggkkg.', '.gkggggkg.', '..ggkkgg..', '...gkkg...', '....gg....', '..........'], pal: { g, k: '#062b38' } });
    m.put(0, 28, -1, 17, 13, 11, c, { front: ['..........', '..........', '..........', '..kkkkkk..', '.kddddddk.', '.kdwdwdwk.', '.kddddddk.', '..kkkkkk..'], pal: { k: '#062b38', d: '#0a3444', w: '#bfeee6' } });
    for (const s of [-1, 1]) m.put(s * 12.4, 33, 0, 9, 9, 2, (f, u, v, w, h) => ((s < 0 ? u : w - 1 - u) + v < 3 ? null : (u + v) % 4 === 0 ? g : '#1d7f8c'));
    m.lamp(0, 20, -14, '#4df0e2', 0.5);
  }),
  'Ender Dragon': make((m) => {
    const c = '#2b2540', d = '#443a63', p = '#d06bff';
    m.box(-7, 9, -4, 14, 11, 20, c); for (const z of [-2, 4, 10]) m.box(-1, 20, z, 2, 3.4, 3.6, d);
    m.box(-4, 11, 16, 8, 7, 9, c); m.box(-2.6, 12, 25, 5.2, 5, 8, c);
    for (const s of [-1, 1]) { m.put(s * 5, 0, -1, 4.6, 10, 5, d); m.put(s * 5, 0, 11, 5, 10, 6, d);
      m.turn({ z: s * 34, y: s * 10, at: [s * 7, 18, 4] }, () => { m.box(s > 0 ? 7 : -29, 18, -2, 22, 2, 3, d); m.box(s > 0 ? 7 : -29, 18.6, 1, 22, 0.8, 14, (f, u, v) => (u % 7 === 0 ? d : '#6a4a96')); }); }
    m.turn({ x: -20, at: [0, 18, -3] }, () => m.box(-3.4, 15, -12, 6.8, 7, 10, c));
    m.put(0, 20, -15, 12, 9, 11, c, { front: ['............', '............', '.pp......pp.', '.ppp....ppp.', '............', '............'], pal: { p } });
    m.put(0, 20, -23, 8, 4.4, 7, d); m.put(0, 17.4, -21, 7, 2, 8, '#1d1930'); for (const s of [-1, 1]) { m.put(s * 3.6, 29, -11, 2.4, 4.4, 4, d); m.put(s * 2.4, 24.4, -25, 1.6, 1, 1.6, p, { glow: 1 }); }
  }),

  // ── the raid ──────────────────────────────────────────────────────────────
  'Hollowed Villager': make((m) => person(m, { skin: '#a7a492', top: '#5e5a72', sleeve: '#5e5a72', legs: '#474459', face: EYES.hollow, pal: { g: '#f2f2f2' }, coat: '#514d64', arms: [40, 4], tilt: { z: 9, x: 6 }, held: [pick('#8f97a0'), null],
    on: (q, y) => q.put(0, y + 1.6, -5.4, 2.6, 4.6, 2.4, '#8d8a7a') })),
  'Zombie': make((m) => person(m, { skin: '#6aa84f', top: '#3d8fa8', legs: '#4b4a96', face: EYES.dead, pal: { r: '#ff5a4a' }, arms: [88, 80], sleeve: '#357c93', tilt: { z: -7 }, body: { front: ['........', '........', '.....s..', '..ss.ss.', '.sss....'], pal: { s: '#6aa84f' } }, on: (q, y, h) => q.put(1.4, y + h - 1.6, 0.6, 7.6, 2.4, 9, '#3f6b34') })),
  'Zombie Child': make((m) => person(m, { skin: '#7cba5c', top: '#e0a13c', legs: '#5b4a8a', head: [11, 9, 9], wide: 6.4, tall: 5, face: EYES.dead, pal: { r: '#ff5a4a' }, arms: [92, 84], sleeve: '#c98a2c', tilt: { z: 8 } })),
  'Skeleton Archer': make((m) => {
    const b = '#e9e8dc';
    person(m, { skin: b, top: '#cfcfc2', sleeve: b, legs: b, shoes: '#c4c3b6', wide: 7.4, face: EYES.hollow, pal: { g: '#ff5a4a' }, arms: [84, 74], spread: [-8, 2], held: [bow, null], body: { front: ['.k.kk.k.', 'bbbbbbbb', '.k.kk.k.', 'bbbbbbbb', '.k.kk.k.', 'bbbbbbbb'], pal: { k: '#4a4a52', b } },
      on: (q, y, h) => { q.put(0, y + h - 0.6, 0.6, 10.6, 1.8, 10, '#5a4a7a'); } });
    m.turn({ z: 22, at: [4, 12, 4] }, () => m.put(4, 8, 4.6, 4, 11, 3, '#7a4d2c'));
  }),
  'Creeper': creeper(),
  'Hidden Creeper': creeper(true),
  'Creeper Ambush': make((m) => {
    m.put(0, 0, -4, 28, 13, 9, bricks('#98a0a9', '#6d757f')); m.put(-9, 13, -4, 9, 6, 9, bricks('#a6aeb6', '#747c86')); m.put(12, 13, -4, 4, 4, 9, bricks('#a6aeb6', '#747c86'));
    m.move(3, 5, 6, () => creepHead(m, 10)); m.put(3, 0, 6, 9, 15, 7, '#58a84a', { grain: 0.18 });
  }),
  'Spider': make((m) => {
    const c = '#3a3144', d = '#2a2433';
    m.put(0, 6, 9, 17, 13, 15, c, { grain: 0.15 }); m.put(0, 7, 0, 9, 8, 6, d);
    m.put(0, 6, -7, 13, 10, 10, c, { front: ['.............', '..rr.....rr..', '..rr..r..rr..', '....r...r....', '.............', '.............', '...w.....w...'], pal: { r: '#ff3348', w: '#efe9dc' } });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) m.turn({ y: s * (i * 26 - 40), at: [s * 4, 9, 0] }, () => m.turn({ z: s * 32, at: [s * 4, 10, 0] }, () => { m.box(s > 0 ? 4 : -16, 9, -1, 12, 2.2, 2.2, d); m.turn({ z: s * -84, at: [s * 16, 10, 0] }, () => m.box(s > 0 ? 16 : -30, 9, -1, 14, 2, 2, c)); }));
  }),
  'Phantom': make((m) => {
    const c = '#4a63a8', d = '#364b86';
    m.move(0, 8, 0, () => {
      m.box(-4, 6, -5, 8, 5, 16, c); m.box(-2, 7, 11, 4, 3, 12, d);
      m.box(-5, 6, -14, 10, 7, 9, c, { front: ['..........', '.gg....gg.', '.ggg..ggg.', '..........', '..kkkkkk..'], pal: { g: '#8dff7a', k: '#1f2b54' } });
      for (const s of [-1, 1]) m.turn({ z: s * 20, at: [s * 4, 9, 0] }, () => { m.box(s > 0 ? 4 : -16, 8, -4, 12, 2, 13, d); m.turn({ z: s * -34, at: [s * 16, 9, 0] }, () => m.box(s > 0 ? 16 : -28, 8, -3, 12, 1.6, 11, (f, u, v) => ((u + v) % 6 === 0 ? '#5f7ac4' : c))); });
    });
  }),
  'Pillager Patrol': make((m) => {
    m.put(5, 0, 7, 1.8, 38, 1.8, '#5a3d2b'); m.put(5, 24, 6, 13, 14, 0.8, '#eef0ee', { front: ['kkkkkkkkk', 'k.......k', 'k.b.k.b.k', 'k..bbb..k', 'k.k.b.k.k', 'k..bbb..k', 'k.b...b.k', 'k.......k', '.k.k.k.k.'], pal: { k: '#5a6470', b: '#3f4c78' } });
    person(m, { skin: '#9aa7a4', top: '#3f4c78', legs: '#33384a', sleeve: '#5a6494', face: EYES.brow, pal: { b: '#2a2c36' }, arms: [66, 60], spread: [-6, -6], held: [(q) => q.turn({ x: 84 }, () => { q.box(-0.9, -2, -1, 1.8, 12, 1.8, '#7a4d2c'); q.box(-6, 7, -0.8, 12, 1.6, 1.6, '#5a3d2b'); }), null], on: (q, y) => q.put(0, y + 1.4, -5.4, 2.6, 4.6, 2.4, '#7f8d8b') });
  }),
  'Ravager': make((m) => {
    const c = '#5a5f66', d = '#43484f';
    m.box(-9, 9, -4, 18, 15, 26, c, { grain: 0.12 }); m.box(-10, 21, 0, 20, 4, 14, '#a03c48');
    for (const x of [-9, 3]) for (const z of [-3, 15]) m.box(x, 0, z, 6, 10, 6, d);
    m.box(-9, 9, -18, 18, 16, 14, c, { front: ['..................', '..................', '..ww..........ww..', '..kw..........wk..', '..................', '.....kk....kk.....', '..kkkkkkkkkkkkkk..', '..kwkwkwkwkwkwkk..', '..kkkkkkkkkkkkkk..', '..................'], pal: PAL });
    m.box(-3, 12, -21, 6, 6, 3.4, d);
    for (const s of [-1, 1]) m.turn({ z: s * -24, at: [s * 9, 22, -10] }, () => { m.put(s * 10.6, 20, -10, 4, 4, 4, '#d8d2c0'); m.put(s * 12, 23, -10, 3, 7, 3, '#efeadb'); });
  }),
  'Enderman': make((m) => {
    const c = '#241f33';
    for (const s of [-1, 1]) { m.put(s * 2.4, 0, 0, 3, 17, 3, c); m.turn({ x: -52, at: [s * 5.6, 29, 0] }, () => m.put(s * 5.6, 14, 0, 2.6, 16, 2.6, c)); }
    m.put(0, 17, 0, 9, 13, 5, c); m.put(0, 31, 0, 10, 9, 9, c, { front: ['..........', '..........', '..........', '.ppp..ppp.', '.pwp..pwp.', '..........', '..........'], pal: { p: '#c05cff', w: '#ffe3ff' } });
    m.move(0, 14, -13, () => { m.put(0, 0, 0, 11, 11, 11, '#7a5236', { top: '#66b345', sides: (f, u, v, w, h) => (v >= h - 3 - (noise(u, 1, 2) > 0.5 ? 1 : 0) ? '#66b345' : '#7a5236'), front: (f, u, v, w, h) => (v >= h - 3 - (noise(u, 1, 2) > 0.5 ? 1 : 0) ? '#66b345' : '#7a5236'), grain: 0.14 }); });
    for (const [x, y, z] of [[-9, 30, -3], [9, 22, -5], [-8, 10, -4], [10, 36, 0]]) m.put(x, y, z, 1.2, 1.2, 1.2, '#d58bff', { glow: 2 });
  }),
  'Blaze': make((m) => {
    m.put(0, 21, 0, 10, 9, 9, '#f5b32c', { glow: 0.25, front: ['..........', '..........', '.kkk..kkk.', '..wk..kw..', '..........', '...kkkk...', '..........'], pal: { ...PAL, k: '#7a3a0c' } });
    m.put(0, 9, 0, 4, 11, 4, '#ffdf6a', { glow: 1.2 });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + (i % 2) * 0.3, r = i % 2 ? 9 : 7.4; m.put(Math.cos(a) * r, i % 2 ? 12 : 2, Math.sin(a) * r, 2.6, 9, 2.6, '#f39a1e', { glow: 0.3, grain: 0.14 }); }
    for (const [x, y, z] of [[-6, 31, -2], [5, 33, 2], [0, 5, -4]]) m.put(x, y, z, 2, 2, 2, '#ffcc4a', { glow: 1.8 });
    m.lamp(0, 14, -3, '#ffa13a', 1.4);
  }),
  'Wither': make((m) => {
    const c = '#33313c', d = '#25232d', face = ['........', '.ww..ww.', '.wg..gw.', '...kk...', '.wwwwww.', '.kwkwkw.'], pal = { w: '#f2f2f2', g: '#8fd2ff', k: '#14131a' };
    m.move(0, 6, 0, () => {
      m.put(0, 3, 1, 5, 14, 5, c); m.put(0, -3, 3, 4, 7, 4, d); for (const y of [5, 9, 13]) m.put(0, y, -0.4, 14, 2.4, 4, c);
      m.put(0, 17, 0, 29, 4, 5, c); m.put(0, 21, -1, 11, 10, 10, c, { front: face, pal });
      for (const s of [-1, 1]) m.turn({ z: s * -8, at: [s * 13, 21, 0] }, () => m.put(s * 13, 20, 0, 8.6, 8, 8, c, { front: face, pal }));
    });
    m.lamp(0, 26, -16, '#8fd2ff', 0.5);
  }),
  'TNT Blast': make((m) => {
    m.put(0, 0, 0, 21, 21, 18, '#dc3f3a', { sides: (f, u, v) => (v >= 7 && v <= 13 ? '#f6f2e8' : u % 4 === 0 ? '#b22c2c' : '#dc3f3a'), front: ['rrrrrrrrrrrrrrr', 'rdrrdrrdrrdrrdr', 'rdrrdrrdrrdrrdr', 'wwwwwwwwwwwwwww', 'wkkkwkwwkwkkkww', 'wwkwwkkwkwwkwww', 'wwkwwkwkkwwkwww', 'wwkwwkwwkwwkwww', 'wwwwwwwwwwwwwww', 'rdrrdrrdrrdrrdr', 'rdrrdrrdrrdrrdr', 'rrrrrrrrrrrrrrr'], pal: { r: '#dc3f3a', d: '#b22c2c', w: '#f6f2e8', k: '#2a2530' } });
    m.put(0, 21, 0, 1.6, 5, 1.6, '#8b8f98'); m.move(0, 26, 0, () => flame(m));
    for (const [x, y, z] of [[-4, 29, -2], [5, 31, 0], [3, 26, -4]]) m.put(x, y, z, 1.4, 1.4, 1.4, '#fff1a8', { glow: 3 });
  }),
  'Blood Moon': make((m) => {
    m.put(0, 0, 0, 24, 24, 12, (f, u, v) => (noise(u >> 2, v >> 2, 5) < 0.24 ? '#b81f3a' : '#ee3f55'), { glow: 0.55 });
    for (const [x, y, s] of [[-17, 20, 1.6], [17, 5, 1.6], [16, 21, 2], [-16, 3, 1.4], [-19, 11, 1.2]]) m.put(x, y, 0, s, s, 1.4, '#ffd6de', { glow: 1.6 });
  }),

  // ── the compleated ────────────────────────────────────────────────────────
  'Compleated Villager': make((m) => person(m, { skin: '#c9cdb8', top: '#4b525b', legs: '#363c44', glove: '#e4e7d6', face: EYES.dead, pal: { k: '#14171d', r: '#e2344a' }, arms: [36, 0], coat: '#3e444d', held: [pick('#e4e7d6'), null], body: { front: ['..kkkk..', '.kkkkkk.', '..kkkk..', '...kk...', '...k....'], pal: { k: '#12151c' } },
    on: (q, y) => { q.put(0, y + 1.4, -5.4, 2.6, 4.6, 2.4, '#aeb29d'); q.put(-3, y - 3, -4.8, 1.6, 6, 0.8, '#12151c'); } })),
  'Compleated Steve': make((m) => person(m, { skin: '#c9cdb8', top: '#22666a', legs: '#363c60', hair: '#20222b', face: ['..........', '..........', '..........', '.wk....rr.', '.wk....rr.', '....kk..k.', '..kkkk..k.', '..k..k..k.', '..k.....k.'], pal: { r: '#ff3348' }, arms: [20, 60], glove: '#e4e7d6', held: [null, (q) => q.turn({ x: 80 }, () => { q.box(-1.4, 0, -1.4, 2.8, 8, 2.8, '#8a97a2'); q.box(-0.8, 8, -0.8, 1.6, 8, 1.6, '#e4e7d6'); })], body: { front: ['...kk...', '...kk...', '..kkkk..', '..krrk..', '..krrk..', '...kk...'], pal: { k: '#12151c', r: '#ff3348' } } })),
  'Phyrexian Walker': make((m) => {
    const p = '#cdd2bf', d = '#59626b';
    for (const [x, z] of [[-8, -6], [8, -6], [-8, 7], [8, 7]]) m.turn({ z: x > 0 ? 12 : -12, at: [x, 14, z] }, () => { m.put(x, 7, z, 4, 9, 4, d); m.put(x, 0, z, 3, 8, 3, p); });
    m.put(0, 12, 0, 21, 12, 17, p, { grain: 0.06, front: ['...........', '.ddddddddd.', '.d.r.r.r.d.', '.ddddddddd.', '...........', '..d..d..d..'], pal: { d, r: '#ff3348' } });
    m.put(0, 24, 1, 15, 3, 12, d); m.put(0, 27, 1, 8, 3, 7, p);
  }),
  'Carnophage': make((m) => person(m, { skin: '#b48a92', top: '#7d2f42', legs: '#4a2c3a', head: [11, 10, 9], wide: 10, face: ['...........', '...........', '.kk.....kk.', '.kr.....rk.', '...........', '.kkkkkkkkk.', '.kwkwkwkwk.', '.krrrrrrrk.', '.kwkwkwkwk.', '..kkkkkkk..'], pal: { r: '#e2344a' }, arms: [70, 46], glove: '#e4e7d6', tilt: { x: 10 } })),
  'Phyrexian Crusader': make((m) => person(m, { skin: '#e4e7d6', top: '#dfe3d2', sleeve: '#c9cdb8', legs: '#4b525b', face: EYES.glow, pal: { g: '#ff3348' }, wide: 10, arms: [60, 30], held: [sword('#e4e7d6', '#59626b', 15), (q) => q.put(0, -5, -2.4, 10, 14, 1.8, '#c9cdb8', { front: ['kkkkkkk', 'k..k..k', 'k..k..k', 'k.kkk.k', 'k..k..k', 'k..k..k', '.k.k.k.', '..kkk..'], pal: { k: '#22262d' } })],
    body: { front: ['..k..k..', '..kkkk..', '...kk...', '...kk...'], pal: { k: '#22262d' } }, on: (q, y, h) => { q.put(0, y + h - 0.4, 0, 11.4, 2.6, 10.4, '#c9cdb8'); q.put(0, y + h + 2, 0, 2, 5, 10, '#22262d'); for (const s of [-1, 1]) q.put(s * 5.6, y + 1, -1, 1.4, 8, 8, '#c9cdb8'); } })),
  'Sangromancer': make((m) => { wings(m, '#8f2138', '#b83350'); person(m, { skin: '#d9c5cd', top: '#5a1d3a', legs: '#33172c', hair: '#2b1630', face: EYES.glow, pal: { g: '#ff4a68' }, coat: '#6f2446', arms: [56, 56], held: [null, null] }); m.put(0, 12, -8, 5, 5, 5, '#e2243f', { glow: 0.8 }); m.lamp(0, 14, -12, '#ff3a55', 0.7); }),
  'Glissa, the Traitor': make((m) => person(m, { skin: '#7fb59a', top: '#2f5d52', sleeve: '#c9cdb8', legs: '#24433e', hair: '#2a7a4c', glove: '#e4e7d6', face: EYES.glow, pal: { g: '#b7ff5a' }, arms: [30, 76], held: [null, (q) => q.turn({ x: 70 }, () => { q.box(-1.4, 0, -1.4, 2.8, 5, 2.8, '#59626b'); q.box(-0.6, 5, -5, 1.2, 14, 6, '#e4e7d6'); q.box(-0.6, 17, -9, 1.2, 3, 6, '#e4e7d6'); })],
    on: (q, y, h) => { for (const s of [-1, 1]) { q.turn({ z: s * -24, at: [s * 4, y + h, 0] }, () => q.put(s * 4, y + h - 1, 0, 1.8, 7, 1.8, '#c9cdb8')); q.put(s * 5.6, y + 4, 0, 3, 2, 2, '#7fb59a'); } } })),
  'Disfigure': make((m) => { person(m, { skin: '#8d949c', top: '#767e88', sleeve: '#767e88', legs: '#666e79', shoes: '#59616d', glove: '#8d949c', face: ['..........', '..kk......', '...k..kkk.', '.kkk..k...', '....k..k..', '...kk.....', '....k.kk..', '..kkk..k..', '..k....k..'], pal: { k: '#1b1626' }, arms: [30, 100], tilt: { z: 16 } }); for (const [x, y, z, s] of [[-10, 20, -5, 3], [10, 5, -7, 2.4], [8, 25, -5, 2.6], [-9, 6, -7, 2]]) m.put(x, y, z, s, s, s, '#8d949c'); m.put(0, 0, 0, 24, 0.8, 16, '#1b1626'); }),
  'Putrefy': make((m) => { m.put(0, 0, 0, 25, 2, 18, '#4c7a2c', { grain: 0.25 }); m.put(-1, 2, 1, 14, 12, 12, '#e8e6d2', { front: ['.........', '.kkk.kkk.', '.kgk.kgk.', '....k....', '.........', '.k.k.k.k.'], pal: { k: '#2d3a1c', g: '#b7ff5a' } }); m.put(-1, 14, 1, 11, 3, 10, '#7fc243', { grain: 0.2 }); for (const [x, y, z, s] of [[8, 2, -5, 6], [-11, 2, -4, 5], [7, 14, 3, 4], [10, 8, 4, 3], [-9, 17, 2, 3]]) m.put(x, y, z, s, s, s, '#a4e05a', { glow: 0.25 }); m.lamp(0, 16, -14, '#a4e05a', 0.7); }),
  'Glistening Oil': make((m) => { const k = '#171a24'; m.put(0, 0, 0, 27, 1.6, 20, k, { grain: 0.3 }); m.put(2, 1.6, 1, 17, 1.6, 12, k, { grain: 0.3 }); m.put(0, 3, 0, 9, 9, 8, k, { grain: 0.35 }); m.put(0, 12, 0, 6, 6, 5.6, k, { grain: 0.35 }); m.put(0, 18, 0, 3, 5, 3, k); m.put(-2, 7, -4.4, 2, 3, 0.8, '#b8c6ff', { glow: 0.8 }); m.put(-9, 1.8, -6, 5, 0.4, 2, '#8f9ee0'); for (const [x, y, z, s] of [[9, 10, -2, 3], [-8, 15, 1, 2.4], [7, 20, 2, 2]]) m.put(x, y, z, s, s, s, k, { grain: 0.3 }); }),
  'Sheoldred, the Whispering One': make((m) => {
    const b = '#2b3038', p = '#dfe3d2';
    for (const s of [-1, 1]) for (const [y, z] of [[34, -6], [70, 2], [112, 9]]) m.turn({ y: s * (y - 78), at: [s * 5, 12, 5] }, () => m.turn({ z: s * 34, at: [s * 5, 12, 5] }, () => { m.box(s > 0 ? 5 : -19, 11, z / 3 + 3, 14, 2.4, 2.4, b); m.turn({ z: s * -88, at: [s * 19, 12, 5] }, () => m.box(s > 0 ? 19 : -35, 11, z / 3 + 3, 16, 2, 2, p)); }));
    m.put(0, 9, 5, 14, 9, 14, b); m.move(0, 9, -1, () => person(m, { skin: '#e6dfe2', top: '#3a2a44', sleeve: p, legs: b, shoes: b, glove: p, wide: 7.6, hair: '#17131f', face: EYES.glow, pal: { g: '#ff3348' }, arms: [40, 40], spread: [20, 20], on: (q, y, h) => { for (const s of [-1, 1]) q.turn({ z: s * -30, at: [s * 3, y + h, 0] }, () => q.put(s * 4, y + h, 0, 2, 10, 2, p)); q.put(0, y + h, 0, 2, 8, 2, p); } }));
  }),
  'Vorinclex, Voice of Hunger': make((m) => {
    const f = '#4f8a4a', d = '#39693a', p = '#e4e7d6';
    m.box(-10, 10, -2, 20, 17, 22, f, { grain: 0.2 }); m.box(-9, 26, -3, 18, 5, 12, d, { grain: 0.2 });
    for (const x of [-10, 4]) { m.box(x, 0, -2, 6.6, 12, 6.6, d); m.box(x, 0, 13, 6.6, 12, 6.6, d); m.box(x, 0, -5, 6.6, 2, 3, p); }
    m.box(-8, 15, -14, 16, 14, 12, p, { front: ['................', '..kk........kk..', '..kgk......kgk..', '...kk......kk...', '................', '......k..k......', '.kkkkkkkkkkkkkk.', '.kpkpkpkpkpkpkk.', '.kkkkkkkkkkkkkk.', '..p..p....p..p..'], pal: { k: '#1c2a1c', g: '#c8ff4a', p } });
    for (const s of [-1, 1]) m.turn({ z: s * -34, at: [s * 7, 28, -8] }, () => { m.put(s * 7, 27, -8, 3.4, 12, 3.4, p); m.turn({ z: s * 40, at: [s * 7, 37, -8] }, () => m.put(s * 7, 37, -8, 2.6, 9, 2.6, p)); });
  }),
  'Atraxa, Grand Unifier': make((m) => {
    for (const s of [-1, 1]) for (const [z, y, l, c] of [[34, 22, 23, '#f3f5ea'], [2, 18, 20, '#dfe3d2']]) m.turn({ z: s * z, y: s * -16, at: [s * 4, y, 4] }, () => m.box(s > 0 ? 4 : -4 - l, y - 5, 4, l, 9, 1.2, (f, u, v, w, h) => ((s > 0 ? u : w - 1 - u) % 4 === 3 ? '#a9b0a0' : v < 2 + ((s > 0 ? u : w - 1 - u) % 4) ? '#8a97a2' : c)));
    m.move(0, 6, 0, () => person(m, { skin: '#dfe9e2', top: '#c9cdb8', sleeve: '#8a97a2', legs: '#59626b', shoes: '#22262d', glove: '#dfe3d2', wide: 8, hair: null, face: EYES.glow, pal: { g: '#4dd8c8' }, arms: [34, 34], held: [(q) => { q.box(-0.8, -10, -0.8, 1.6, 30, 1.6, '#59626b'); q.box(-0.6, 18, -4, 1.2, 8, 6, '#dfe3d2'); }, null], on: (q, y, h) => { q.put(0, y + h - 1, 0, 11, 2, 10, '#59626b'); q.put(0, y + h + 5, 1, 13, 1.4, 13, (f, u, v, w, k) => (f === 'top' || f === 'bottom' ? (u > 1 && v > 1 && u < w - 2 && v < k - 2 ? null : '#ffe27a') : '#ffe27a'), { glow: 0.7 }); } }));
  }),

  // ── the horrors ───────────────────────────────────────────────────────────
  'Lost Soul': make((m) => { const c = '#a9e6e0'; m.move(0, 3, 0, () => { m.put(0, 10, 0, 11, 11, 10, c, { glow: 0.3, front: EYES.hollow.map((r) => r.replace(/g/g, 'k')), pal: { k: '#1f4a55' } }); m.put(0, 4, 1, 9, 6, 7, '#8dd4d2', { glow: 0.25 }); for (const [x, h] of [[-3, 4], [0, 6], [3, 3]]) m.put(x, 4 - h, 1.6, 2.6, h, 3, '#6fbcc2', { glow: 0.2 }); for (const s of [-1, 1]) m.turn({ x: -70, at: [s * 6, 9, 0] }, () => m.put(s * 6, 3, 0, 2.4, 6, 2.4, c, { glow: 0.3 })); }); m.lamp(0, 14, -14, '#a9fff5', 0.5); }),
  'Whispering Wraith': make((m) => { const c = '#4a3f78', d = '#352c5a'; m.move(0, 4, 0, () => { m.put(0, 13, 0, 13, 12, 12, c); m.put(0, 14, -4.4, 9, 9, 4, '#120e22', { front: ['.........', '.........', '.vv...vv.', '.vv...vv.', '.........', '..v.v.v..'], pal: { v: '#d6a8ff' } }); m.put(0, 25, 1.6, 8, 3, 9, c); m.put(0, 4, 1, 13, 10, 8, c); for (const [x, h] of [[-5, 5], [-1.6, 8], [1.8, 5], [5, 7]]) m.put(x, 4 - h, 1.6, 2.8, h, 5, d); for (const s of [-1, 1]) m.turn({ x: -74, z: s * 14, at: [s * 7, 12, 0] }, () => { m.put(s * 7.6, 2, 0, 5, 10, 5, d); m.put(s * 7.6, -1, 0, 3, 3, 3, '#cbbbe8'); }); }); m.lamp(0, 18, -14, '#c79bff', 0.5); }),
  'Shadow Crawler': make((m) => { const c = '#2f2a4a', d = '#221e38'; m.turn({ x: 8, at: [0, 8, 0] }, () => { m.box(-6, 6, -2, 12, 7, 18, c); for (const z of [0, 5, 10]) m.box(-1, 13, z, 2, 3, 2.4, '#6a5aa8'); }); m.put(0, 6, -8, 12, 10, 10, d, { front: ['............', '.ww......ww.', '.www....www.', '............', '.wkwkwkwkww.', '.kwkwkwkwkk.', '............'], pal: { w: '#f3f6ff', k: '#0d0b18' } }); for (const s of [-1, 1]) for (const [z, r] of [[-3, -30], [12, 24]]) m.turn({ x: r, z: s * 30, at: [s * 6, 10, z] }, () => { m.put(s * 7, 1, z, 3, 11, 3, c); m.put(s * 7, -1, z - 2, 3.6, 2, 6, d); }); }),
  'Sleep-Stealer': make((m) => { const c = '#6d5a9c'; person(m, { skin: '#cfc4e6', top: c, sleeve: c, legs: '#4a3d70', face: ['..........', '.kkk..kkk.', '.kkk..kkk.', '.kkk..kkk.', '..........', '...kkkk...', '..kkkkkk..', '..kkkkkk..', '...kkkk...'], arms: [80, 80], spread: [-10, -10], coat: '#5c4a88', on: (q, y, h) => { q.put(0, y + h - 1, 0, 11, 3, 10, '#4b7bc9'); q.turn({ z: -40, at: [2, y + h + 2, 0] }, () => q.put(2, y + h + 1, 0, 6, 9, 6, '#4b7bc9')); q.put(9, y + h + 3, 0, 3.6, 3.6, 3.6, '#ffffff'); } }); m.turn({ z: 10, at: [0, 12, -11] }, () => m.put(0, 9, -11, 14, 8, 5, '#f7f4ff', { grain: 0.03 })); }),
  'Ratman': make((m) => { const f = '#8a7a72', d = '#6d5f59'; person(m, { skin: f, top: '#6b8a3c', legs: '#544a5e', wide: 9, head: [10, 8, 9], face: ['..........', '..........', '.rr....rr.', '.rr....rr.', '..........'], pal: { r: '#ff4a4a' }, arms: [54, 30], glove: '#e3b0a8', tilt: { x: 8 }, on: (q, y, h) => { q.put(0, y + 0.6, -6.6, 6, 4.6, 5, f); q.put(0, y + 3.4, -9.4, 2.4, 2, 1.6, '#e58a94'); q.put(0, y - 0.6, -7.6, 2, 1.6, 1, '#fff'); for (const s of [-1, 1]) q.put(s * 5, y + h - 1.4, 1, 6, 6, 1.6, d, { front: ['.....', '.ppp.', '.ppp.', '.....'], pal: { p: '#e3a0a4' } }); } }); m.turn({ x: 24, at: [0, 6, 4] }, () => m.box(-0.8, 4, 4, 1.6, 1.6, 15, '#e3a0a4')); m.put(6.6, 12, 6, 9, 9, 8, '#c9a56a'); m.put(6.6, 21, 6, 4, 2.4, 4, '#a5834d'); }),
  'Wither Skeleton': make((m) => { const b = '#3c3a45'; person(m, { skin: b, top: '#2c2a34', sleeve: b, legs: b, shoes: '#25232d', wide: 7.6, tall: 10, face: EYES.hollow, pal: { k: '#121118', g: '#ffffff' }, arms: [70, 10], held: [sword('#8d949c', '#59616d', 15), null], body: { front: ['.k.kk.k.', 'bbbbbbbb', '.k.kk.k.', 'bbbbbbbb', '.k.kk.k.', 'bbbbbbbb'], pal: { k: '#121118', b: '#55525f' } } }); }),
  'The Old Watcher': make((m) => { const w = (f, u, v) => (u % 4 === 0 ? '#4e4a58' : noise(u, v >> 2, 6) < 0.2 ? '#7a748a' : '#655f75'); m.put(0, 0, 0, 14, 28, 12, w, { front: ['.......', '.yy.yy.', '.yk.ky.', '.yy.yy.', '.......', '..kkk..', '.kk.kk.', '..kkk..', '.......', '.......', '.......', '.......'], pal: { y: '#ffe98a', k: '#1d1a26' } }); for (const [x, z] of [[-8, -4], [8, -5], [-6, 7], [7, 6]]) m.put(x, 0, z, 6, 5, 6, w); for (const s of [-1, 1]) m.turn({ z: s * -46, at: [s * 6, 22, 0] }, () => { m.put(s * 6, 21, 0, 4, 14, 4, w); m.turn({ z: s * 50, at: [s * 6, 34, 0] }, () => m.put(s * 6, 33, 0, 2.6, 9, 2.6, w)); m.turn({ z: s * -40, at: [s * 6, 30, 0] }, () => m.put(s * 6, 30, 0, 2, 8, 2, w)); }); m.put(0, 28, 0, 11, 3, 9, '#4f6a4a', { grain: 0.2 }); m.lamp(0, 24, -14, '#ffe98a', 0.4); }),
  'The Man from the Fog': make((m) => { person(m, { skin: '#c3ccd6', top: '#5d6b7c', sleeve: '#5d6b7c', legs: '#4a5666', shoes: '#39434f', tall: 11, coat: '#52606f', face: ['..........', '..........', '..........', '..w....w..', '..........', '..........', '..........'], pal: { w: '#ffffff' }, arms: [4, 4], on: (q, y, h) => { q.put(0, y + h - 1, 0, 15, 1.6, 14, '#39434f'); q.put(0, y + h, 0, 10, 6, 9, '#39434f'); q.put(0, y + h + 0.6, 0, 10.4, 1.6, 9.4, '#7b8a9c'); } }); for (const [x, y, z, w, h] of [[-9, 0, -5, 15, 4], [8, 0, -7, 14, 5], [0, 0, 7, 24, 6], [-12, 4, 3, 8, 3], [12, 5, 1, 8, 3]]) m.put(x, y, z, w, h, 7, '#d6dee8', { grain: 0.03 }); }),
  'Cave Dweller': make((m) => { const c = '#d6c8c2'; m.turn({ x: 26, at: [0, 11, 0] }, () => { m.put(0, 10, 0, 10, 13, 7, c, { front: ['..........', '..d....d..', '..dddddd..', '..d....d..', '..dddddd..', '...dddd...'], pal: { d: '#a8948f' } }); }); for (const s of [-1, 1]) { m.put(s * 3, 0, 2, 3.4, 11, 3.6, c); m.turn({ x: -38, z: s * 10, at: [s * 6.6, 20, -4] }, () => { m.put(s * 6.6, 6, -4, 2.8, 15, 2.8, c); for (const q of [-1.2, 0.2, 1.6]) m.put(s * 6.6 + q - 0.2, 2, -4, 0.8, 4.4, 0.8, '#4a3a3e'); }); } m.put(0, 19, -9, 11, 10, 9, c, { front: ['...........', '...........', '.kk.....kk.', '.kk.....kk.', '...........', '.kkkkkkkkk.', '.kwkwkwkwk.', '.kkkkkkkkk.', '.kwkwkwkwk.', '.kkkkkkkkk.'], pal: { w: '#ffffff', k: '#1c1418' } }); }),
  'Herobrine': make((m) => { person(m, { skin: '#c98f6b', top: '#2f9fa6', legs: '#4450a0', hair: '#3a2618', face: ['..........', '..........', '..........', '.ww....ww.', '.ww....ww.', '....nn....', '..........', '..bbbbbb..', '..bb..bb..'], pal: { w: '#ffffff', b: '#5a3a26' }, arms: [0, 0], spread: [10, 10] }); for (const s of [-1, 1]) m.put(s * 3, 18, -5.2, 2.2, 2, 0.6, '#ffffff', { glow: 2.4 }); m.lamp(0, 19, -12, '#ffffff', 0.7); }),
  'Skinwalker': make((m) => person(m, { skin: '#d9a07c', top: '#8a6a4a', sleeve: '#c08a68', legs: '#6b5040', wide: 9, face: ['.....kk...', '.....k....', '..........', '.wk...rrr.', '.wk...rrr.', '....k.....', '..kkk.....', '.kmmmmmkk.', '..kkkkk...'], pal: { r: '#c8455a', k: '#7a2a35', m: '#3a1016', w: '#ffffff' }, arms: [10, 84], spread: [16, 0], tilt: { z: -16 }, glove: '#b5454f', body: { front: ['..kkkk..', '.krrrrk.', '.krwwrk.', '.krrrrk.', '..kkkk..'], pal: { k: '#7a2a35', r: '#c8455a', w: '#f2e6da' } } })),
  'Fog Roll': make((m) => { for (const [x, y, z, w, h, d] of [[-6, 0, 0, 22, 7, 15], [8, 0, 3, 18, 9, 14], [0, 6, 4, 17, 8, 12], [-10, 5, 4, 10, 5, 9], [11, 8, 5, 9, 6, 8], [-2, 13, 6, 9, 4, 7]]) m.put(x, y, z, w, h, d, '#dce6ee', { grain: 0.02 }); m.put(-3, 6, -6, 3, 3, 1, '#4a5a78'); m.put(4, 6, -5.4, 3, 3, 1, '#4a5a78'); }),
  'Drag to the Dark': make((m) => { m.put(0, 0, 0, 28, 3, 22, bricks('#565c72', '#40455a')); m.put(0, 3, 0, 18, 0.6, 14, '#07060d', { grain: 0 }); const c = '#3b3358'; m.put(0, 2, 1, 6, 15, 6, c); m.put(0, 16, 1, 11, 8, 7, c); for (const [x, r] of [[-4.6, -8], [-1.6, -2], [1.6, 3], [4.6, 10]]) m.turn({ z: -r, x: 24, at: [x, 23, 1] }, () => { m.put(x, 23, 1, 2.4, 8, 2.8, c); m.turn({ x: 40, at: [x, 30, 1] }, () => m.put(x, 30, 1, 2, 4, 2, '#d9d2ea')); }); m.turn({ z: 62, at: [-5, 18, 1] }, () => m.put(-5, 18, 1, 2.6, 7, 3, c)); }),
  "Goatman's Hex": make((m) => { m.put(0, 6, 0, 12, 14, 10, '#e9e4d2', { front: ['............', '............', '.kkk....kkk.', '.krk....krk.', '.kkk....kkk.', '............', '.....kk.....', '....kkkk....'], pal: { k: '#241a2c', r: '#c86bff' } }); m.put(0, 0, -2, 8, 8, 8, '#e9e4d2', { front: ['........', '..k..k..', '........', '.k.k.k..', '........'], pal: { k: '#241a2c' } }); for (const s of [-1, 1]) m.turn({ z: s * -50, at: [s * 5, 18, 0] }, () => { m.put(s * 5, 17, 0, 4, 9, 4, '#8a6f5a'); m.turn({ z: s * -50, at: [s * 5, 25, 0] }, () => { m.put(s * 5, 24, 0, 3.2, 8, 3.2, '#a5876c'); m.turn({ z: s * -44, at: [s * 5, 31, 0] }, () => m.put(s * 5, 30.4, 0, 2.2, 6, 2.2, '#c4a88b')); }); }); for (const [x, y] of [[-12, 4], [12, 6], [-14, 13], [14, 1]]) m.put(x, y, -3, 2, 2, 2, '#c86bff', { glow: 1.8 }); m.lamp(0, 10, -15, '#c86bff', 0.9); }),
};

function bed(cover, dark) {
  return make((m) => {
    for (const x of [-10, 10]) for (const z of [-7, 7]) m.put(x, 0, z, 3, 4, 3, '#8a5a34');
    m.put(0, 3, 0, 25, 3, 17, OAK);
    m.put(0, 6, 0, 24, 3.4, 16, '#f7f7f2', { grain: 0.03 });
    m.box(-12.4, 6.4, -8.4, 17, 4, 16.8, (f, u, v) => (f === 'top' && (u === 13 || u === 14) ? '#f7f7f2' : (u + v) % 8 === 0 ? dark : cover));
    m.box(5.4, 9, -6, 5.6, 2.6, 12, '#ffffff', { grain: 0.02 });
    m.put(12.6, 0, 0, 2.6, 14, 17.4, OAK);
  });
}
function blade(m, c, e) {
  m.turn({ z: -42, at: [0, 12, 0] }, () => {
    m.put(0, -4, 0, 2.6, 8, 2.6, '#5b3a2a'); m.put(0, -6, 0, 3.6, 2.4, 3.6, '#ffd24a'); m.put(0, 4, 0, 12, 2.8, 3.6, e);
    m.put(0, 6.8, 0, 5.4, 20, 2, c, { grain: 0.08 }); m.put(0, 6.8, 0, 1.8, 18, 2.6, e); m.put(0, 26.8, 0, 3, 2.4, 2, c);
  });
}
function creepHead(m, y) {
  m.put(0, y, 0, 12, 12, 11, '#5fb84f', { grain: 0.2, front: ['............', '............', '.kkk....kkk.', '.kkk....kkk.', '.kkk....kkk.', '....kkkk....', '...kkkkkk...', '...kkkkkk...', '...kk..kk...', '...k....k...'], pal: { k: '#14281a' } });
  m.put(0, y + 11, 0.4, 9, 2.4, 8, '#8fd46a', { grain: 0.2 });
}
function creeper(half = false) {
  return make((m) => {
    if (half) { m.put(0, 0, 0, 25, 4, 19, '#6b5a4a', { grain: 0.22 }); for (const [x, z] of [[-10, -7], [9, -8], [11, 5]]) m.put(x, 3.6, z, 5, 3, 5, '#8d949c'); m.put(0, 2, 0, 8, 9, 6, '#54a546', { grain: 0.2 }); creepHead(m, 10); return; }
    for (const s of [-1, 1]) { m.put(s * 3, 0, -4, 5, 5.4, 5, '#458d3b', { grain: 0.18 }); m.put(s * 3, 0, 4, 5, 5.4, 5, '#458d3b', { grain: 0.18 }); }
    m.put(0, 5, 0, 8.4, 11, 6, '#54a546', { grain: 0.2 });
    creepHead(m, 16);
  });
}
function wings(m, c, l) {
  for (const s of [-1, 1]) m.turn({ y: s * -22, z: s * 12, at: [s * 3, 16, 3] }, () => m.box(s > 0 ? 3 : -19, 8, 3, 16, 14, 1, (f, u, v, w, h) => { const o = s > 0 ? u : w - 1 - u; return v < (o % 5) + 1 ? null : o % 5 === 0 || v === h - 1 ? l : c; }));
}

// ── you ─────────────────────────────────────────────────────────────────────

const LOOKS = {
  builder: { skin: '#e3ab84', top: '#f0c04a', legs: '#3f5f8f', hair: '#6a3f28', body: { front: ['.oo..oo.', '.oooooo.', '.oooooo.', '..oooo..'], pal: { o: '#3f5f8f' } }, on: (q, y, h) => { q.put(0, y + h - 1.4, 0, 11.6, 3.6, 10.6, '#f4b52e'); q.put(0, y + h - 1.4, -5.6, 11.6, 1.2, 3, '#f4b52e'); q.put(0, y + h + 2, 0, 3, 1.4, 10.6, '#ffd97a'); } },
  miner: { skin: '#c98f6b', top: '#2f9fa6', legs: '#454f7c', hair: '#2b2028', on: (q, y, h) => { q.put(0, y + h - 1.4, 0, 11.6, 4, 10.6, '#8f9aa6'); q.put(0, y + h - 0.6, -5.8, 4, 3.4, 1.6, '#fff1a8', { glow: 2 }); q.put(0, y - 0.4, -1, 10.4, 2.6, 8.4, '#2b2028'); } },
  raider: { skin: '#9aa7a4', top: '#7a3f8f', legs: '#33384a', hair: '#23262f', face: EYES.brow, on: (q, y, h) => { q.put(0, y + h - 1, 0, 11.4, 2.4, 10.4, '#c2385a'); q.put(5.6, y + h - 5, 3, 1.4, 5, 2, '#c2385a'); for (const s of [-1, 1]) q.turn({ z: s * -20, at: [s * 5.6, y + h, 0] }, () => q.put(s * 6, y + h - 1, 0, 2.2, 6, 2.2, '#efeadb')); } },
  compleated: { skin: '#dfe3d2', top: '#4b525b', legs: '#2b3038', hair: null, glove: '#e4e7d6', face: ['..........', '.kkkkkkkk.', '..........', '.rr....rr.', '.rr....rr.', '....kk....', '....kk....', '..k.kk.k..', '..k.kk.k..'], pal: { r: '#ff3348', k: '#22262d' }, body: { front: ['..kkkk..', '..krrk..', '..krrk..', '..kkkk..', '...kk...'], pal: { k: '#12151c', r: '#ff3348' } }, on: (q, y, h) => { q.put(0, y + h, 0, 10.6, 1.8, 9.6, '#59626b'); for (const s of [-1, 1]) q.put(s * 5.4, y + 2, 0, 1.4, 5, 5, '#59626b'); } },
  horrors: { skin: '#e9e4f0', top: '#3a3358', legs: '#262140', hair: '#1a1630', coat: '#2f294a', face: ['..........', '..........', '.kkk..kkk.', '.kgk..kgk.', '.kkk..kkk.', '..........', '.k.k.k.k..', '..k.k.k.k.', '..........'], pal: { g: '#d6a8ff', k: '#1a1630' }, on: (q, y, h) => { q.put(0, y + h - 2, 1, 12, 4, 11, '#3a3358'); q.put(0, y - 1, 5, 12, 11, 2.4, '#3a3358'); } },
};

/** The player's own figure: by deck, and by what it wears and holds. `weapon`: '', 'iron', 'diamond'; `pickaxe` in the other hand. */
export function figure(deck, weapon, armor, pickaxe) {
  const look = LOOKS[deck];
  const steel = weapon === 'iron' ? sword('#dfe6ec', '#8f9aa6', 12) : weapon === 'diamond' ? sword('#5fe6dc', '#25aeb4', 16) : null;
  return make((m) => person(m, {
    ...look, arms: [steel ? 62 : 18, pickaxe ? 40 : 6], held: [steel, pickaxe ? pick('#dfe6ec') : null],
    ...(armor ? { top: '#4fdcd4', sleeve: '#3cc4c0', body: { front: ['..dddd..', '........', '...ww...', '...ww...', '........'], pal: { d: '#26aab2', w: '#d8fffb' } }, coat: null } : {}),
  }))();
}
export const FIGURES = Object.keys(LOOKS);

// ── what lies in the ground ─────────────────────────────────────────────────

const log = (m, x, y, z, long = 14, r = 6) => m.put(x, y, z, long, r, r, (f, u, v) => (v % 3 === 0 ? '#6a452b' : '#83583a'), { left: ['.aaa.', 'abbba', 'abaaa', 'abbba', '.aaa.'], right: ['.aaa.', 'abbba', 'ababa', 'abbba', '.aaa.'], pal: { a: '#c99a62', b: '#e7c48d' } });
export const NODES = {
  forest1: make((m) => { log(m, -2, 0, -3); m.turn({ y: 78, at: [9, 0, 4] }, () => log(m, 9, 0, 4, 10)); }),
  forest2: make((m) => { log(m, -1, 0, -4, 17); log(m, 1, 0, 4, 16); log(m, 0, 6, 0, 15); }),
  forest3: make((m) => { log(m, -1, 0, -7, 20); log(m, 1, 0, 0, 20); log(m, 0, 0, 7, 19); log(m, 0, 6, -4, 18); log(m, 1, 6, 3.4, 17); log(m, 0, 12, 0, 15); }),
  hills1: make((m) => { m.put(-3, 0, 0, 13, 10, 12, '#929aa3', { grain: 0.12 }); m.put(8, 0, -3, 9, 6, 9, '#7d858f', { grain: 0.12 }); }),
  hills2: make((m) => { m.put(-4, 0, 1, 14, 14, 13, lumps('#929aa3', '#e9c4a4', '#ffe9d6', 2)); m.put(8, 0, -2, 11, 8, 11, lumps('#7d858f', '#e9c4a4', '#ffe9d6', 7)); }),
  hills3: make((m) => { const o = (s) => lumps('#929aa3', '#edc3a0', '#fff0e2', s); m.put(-6, 0, 2, 14, 16, 14, o(2)); m.put(8, 0, 1, 13, 11, 13, o(7)); m.put(-4, 16, 2, 9, 7, 10, o(9)); m.put(3, 0, -9, 9, 6, 7, o(12)); }),
  cave1: make((m) => { m.put(-4, 0, 1, 14, 11, 13, lumps('#565c72', '#e63c46', '#ff9a8a', 3)); m.put(8, 0, -2, 10, 7, 10, lumps('#4d5266', '#e9c4a4', '#ffe9d6', 4)); }),
  cave2: make((m) => { m.put(-5, 0, 2, 14, 15, 13, lumps('#565c72', '#e63c46', '#ff9a8a', 3)); m.put(8, 0, 0, 12, 10, 12, lumps('#4d5266', '#e63c46', '#ff9a8a', 8)); m.put(1, 0, -8, 8, 6, 7, lumps('#4d5266', '#e9c4a4', '#ffe9d6', 4)); }),
  cave3: make((m) => { const o = (s) => lumps('#565c72', '#3fd6d8', '#d5fffc', s); m.put(-6, 0, 2, 14, 17, 14, o(6)); m.put(8, 0, 1, 13, 12, 13, lumps('#4d5266', '#e63c46', '#ff9a8a', 8)); m.put(-4, 17, 2, 8, 6, 9, o(8)); m.put(2, 0, -9, 9, 6, 7, o(3)); m.lamp(-2, 14, -16, '#6cf0ea', 0.5); }),
};

/** The square of a base: a floor that somebody laid, seen straight on. */
export const PLOTS = Object.fromEntries([['plot you', '#d9b27c', '#b98f5c', '#2b8fae'], ['plot foe', '#7d5b66', '#65474f', '#c2385a']].map(([name, a, b, c]) => [name, make((m) => {
  m.box(0, 0, 0, 30, 2, 52, a, { top: (_f, u, v) => (u % 8 === 0 || (v + Math.floor(u / 8) * 17) % 40 === 0 ? b : a), t: 1 });
  for (const x of [0, 27]) for (const z of [0, 49]) m.box(x, 2, z, 3, 1.6, 3, c);
})]));

/** Materials as small things: read at 20 pixels by colour and shape. */
export const STUFF = {
  wood: make((m) => log(m, 0, 0, 0, 13, 9)),
  stone: make((m) => { m.put(0, 0, 0, 11, 9, 10, '#9aa2ab', { grain: 0.16 }); m.put(3, 9, 1, 5, 3, 5, '#aab2ba'); }),
  iron: make((m) => { m.put(0, 0, 0, 14, 5, 7, '#f1dccb', { grain: 0.03 }); m.put(0, 5, 0, 10, 2.4, 5, '#fff3ea', { grain: 0.02 }); }),
  redstone: make((m) => { m.put(0, 0, 0, 12, 4, 10, '#d81f33', { glow: 0.25, grain: 0.25 }); m.put(-1, 4, 0, 8, 4, 6, '#ff3d4c', { glow: 0.4, grain: 0.2 }); m.put(0, 8, 0, 3.4, 3, 3, '#ff8a8a', { glow: 0.6 }); }),
  diamond: make((m) => { m.turn({ y: 45 }, () => { m.put(0, 3, 0, 9, 5, 9, '#4fdcd4', { glow: 0.2, grain: 0.03 }); m.put(0, 8, 0, 6, 2.4, 6, '#a5fff8', { glow: 0.3 }); m.put(0, 0, 0, 4, 3, 4, '#25aeb4', { glow: 0.15 }); }); }),
};

export { STONE, DEEP };
