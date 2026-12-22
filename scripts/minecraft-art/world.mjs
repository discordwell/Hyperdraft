/**
 * The world cut open from the side: three terraces, one behind and above the other. The cave's floor is the lowest and
 * nearest, the hills stand on its rock, the forest on theirs. One terrace is RISE up and DEEP back from the last, so on the
 * picture each lane is a strip of the same height: `STRIP` units, of which the lowest part is its floor.
 */
import { Model, noise } from './trace.mjs';

export const PITCH = 22;
const B = 10; // one block
const RISE = 4 * B, DEEP = 6 * B;
export const WIDE = 600;
const rad = (PITCH * Math.PI) / 180;
export const STRIP = RISE * Math.cos(rad) + DEEP * Math.sin(rad);
export const BELOW = 68, ABOVE = 56; // units of picture under the cave's floor and over the forest's strip
export const VIEW = [-WIDE / 2, -BELOW, WIDE / 2, 3 * STRIP + ABOVE];

const pickOf = (list, n) => list[Math.floor(n * list.length) % list.length];
const speck = (base, others, share) => (f, u, v) => {
  const n = noise(u, v, f.length, base.length);
  return n < share ? pickOf(others, n / share) : base;
};

export function world() {
  const m = new Model();
  const cols = WIDE / B;
  const at = (i) => -WIDE / 2 + i * B;
  const t = 1.25;
  const grass = ['#6aae52', '#64a64c', '#73b65a', '#5f9f49'];
  const chalk = ['#a9afae', '#a0a7a8', '#b1b6b2', '#989fa2'];
  const slate = ['#5a5f7d', '#53587a', '#626787', '#4e5270'];
  const rock = ['#a2abb0', '#98a2a8', '#acb4b7', '#8f999f'];

  for (let i = 0; i < cols; i++) {
    const x = at(i);
    // the cave: its floor, and the dark rock behind it
    for (let j = 0; j < 6; j++) {
      const n = noise(i, j, 1);
      m.box(x, -B, j * B, B, B + (n > 0.93 ? 1.5 : 0), B, speck(pickOf(slate, noise(j, i, 4)), ['#474b68', '#6b7093'], 0.12), { t, cave: true, grain: 0.05 });
    }
    for (let r = 0; r < 4; r++) {
      const n = noise(i, r, 21);
      const c = pickOf(['#4b4f70', '#454968', '#535779', '#3f4362'], noise(r, i, 9));
      const ore = n > 0.955 ? '#4fdce0' : n > 0.92 ? '#e2485a' : null;
      m.box(x, r * B, DEEP - (noise(i, r, 5) > 0.7 ? 3 : 0), B, B, B, ore ? (f, u, v) => (noise(u >> 1, v >> 1, i) < 0.22 ? ore : c) : speck(c, ['#5f6488', '#3a3e5c'], 0.1), { t, cave: r < 3, grain: 0.05 });
    }
    // teeth of stone under the lip
    const n = noise(i, 77, 3);
    if (n > 0.6) {
      const h = 5 + Math.floor(n * 9);
      m.box(x + 2, RISE - h, DEEP - 7, 6, h, 6, '#4b4f70', { t, cave: true });
      m.box(x + 3.4, RISE - h - 4, DEEP - 5.6, 3.2, 4, 3.2, '#535779', { t, cave: true });
    }
    if (noise(i, 5, 41) > 0.86) { // what glows by itself down there
      m.box(x + 3, 0, DEEP - 12, 2, 6, 2, '#8fa0c8', { t, cave: true });
      m.box(x + 1, 6, DEEP - 14, 6, 3, 6, '#5fe0d2', { t, cave: true, glow: 0.5 });
    }

    for (let r = 1; r <= 8; r++) { // the rock under it all, where your hand lies
      const n = noise(i, r, 111);
      const c = pickOf(['#3d4160', '#373b58', '#434766', '#33364f'], noise(r, i, 112));
      const gem = r > 1 && n > 0.975 ? '#4fdce0' : r > 1 && n > 0.955 ? '#e2485a' : null;
      m.box(x, -(r + 1) * B, noise(i, r, 113) > 0.8 ? -2 : 0, B, B, B, gem ? (f, u, v) => (noise(u >> 1, v >> 1, i) < 0.2 ? gem : c) : speck(c, ['#474b6b', '#2f3249'], 0.1), { t, cave: true, grain: 0.05 });
    }

    // the hills: pale stone with moss on it, and the cliff the forest stands on
    for (let j = 0; j < 6; j++) {
      const mossy = noise(i >> 1, j >> 1, 13) > 0.72;
      const c = mossy ? pickOf(['#84a572', '#7a9c69'], noise(i, j, 6)) : pickOf(chalk, noise(i, j, 6));
      m.box(x, RISE - B, DEEP + j * B, B, B, B, speck(c, mossy ? ['#98b585', '#6d8d5e'] : ['#bfc3be', '#8d9599'], 0.1), { t, grain: 0.04, front: speck('#8d97a0', ['#7d8791', '#9ba4ab'], 0.16) });
      if (j < 5 && noise(i, j, 88) > 0.965) m.box(x + 2, RISE, DEEP + j * B + 2, 5, 3, 5, '#a3abb0', { t });
    }
    for (let r = 0; r < 4; r++) {
      const q = noise(i, r, 31);
      const c = pickOf(rock, noise(r, i, 14));
      const iron = q > 0.94;
      const top = r === 3;
      const earth = r === 2 ? noise(i, 2, 50) > 0.45 : top;
      m.box(x, RISE + r * B, 2 * DEEP - (q > 0.72 && !top ? 3 : 0), B, B, B,
        iron && !earth ? (f, u, v) => (noise(u >> 1, v >> 1, i) < 0.25 ? '#efc6a4' : c) : earth ? speck('#8f6a4c', ['#a07a58', '#7d5b41'], 0.16) : speck(c, ['#b7bfc2', '#87919a'], 0.12),
        top ? { t, grain: 0.05, front: (f, u, v, w, h) => (v >= h - 2 - Math.floor(noise(u + i * 8, 3, 1) * 2.4) ? '#6fbf4b' : noise(u, v, i) < 0.14 ? '#a07a58' : '#8f6a4c') } : { t, grain: 0.05 });
    }
    if (noise(i, 9, 61) > 0.84) { // a vine down the cliff
      const h = 8 + Math.floor(noise(i, 2, 62) * 14);
      m.box(x + 2, 2 * RISE - h, 2 * DEEP - 4, 6, h, 1.4, (f, u, v) => (noise(u, v, i) < 0.3 ? null : '#4f9b45'), { t });
    }
    if (noise(i, 12, 71) > 0.8) { // a stub of pine
      const z = 2 * DEEP - 8;
      m.box(x + 3.6, RISE, z + 2, 2.4, 3, 2.4, '#6d4a33', { t });
      m.box(x + 1, RISE + 3, z - 0.6, 7.6, 4, 7.6, '#4b8f63', { t, grain: 0.12 }); m.box(x + 2.4, RISE + 7, z + 0.8, 4.8, 4, 4.8, '#5aa372', { t, grain: 0.12 });
    }

    // the forest
    for (let j = 0; j < 9; j++) {
      const up = j > 5 ? (j - 5) * 2 : 0;
      m.box(x, 2 * RISE - B, 2 * DEEP + j * B, B, B + up, B, speck(pickOf(grass, noise(i, j, 8)), ['#82c066', '#579645'], 0.1), { t, grain: 0.04 });
      const n2 = noise(i, j, 90);
      if (j < 7 && n2 > 0.93) { // flowers
        const c = pickOf(['#ffffff', '#ffd84f', '#ff7d9c', '#7fa8ff'], noise(j, i, 91));
        m.box(x + 4, 2 * RISE + up, 2 * DEEP + j * B + 4, 1, 3, 1, '#4f9b45', { t }); m.box(x + 3.2, 2 * RISE + up + 2.6, 2 * DEEP + j * B + 3.2, 2.6, 2, 2.6, c, { t });
      } else if (j < 7 && n2 > 0.84) for (const [dx, dz] of [[2, 2], [5, 5], [7, 3]]) m.box(x + dx, 2 * RISE + up, 2 * DEEP + j * B + dz, 1, 3 + noise(i, dx) * 2, 1, '#8fd663', { t });
    }
  }
  // trees behind the forest's floor: light ones near, dark ones far
  const tree = (x, z, h, s, leaf, trunk = '#7c5639') => {
    const y = 2 * RISE + Math.max(0, Math.floor((z - 2 * DEEP) / B) - 5) * 2;
    m.box(x - 3, y, z, 6, h, 6, (f, u, v) => (u % 3 === 0 ? '#6a4830' : trunk), { t, grain: 0.05 });
    const l = (dx, dy, dz, w, k, d) => m.box(x + dx - w / 2, y + h + dy, z + 3 + dz - d / 2, w, k, d, (f, u, v) => pickOf(leaf, noise(u >> 1, v >> 1, Math.round(x + dx), Math.round(dy + z))), { t, grain: 0.06 });
    l(0, -4, 0, s, s * 0.5, s * 0.9);
    l(s * 0.18, s * 0.42 - 4, 0, s * 0.68, s * 0.34, s * 0.64);
    l(-s * 0.42, -2, -s * 0.12, s * 0.42, s * 0.3, s * 0.5);
  };
  const near = ['#5cae48', '#53a341', '#68ba52', '#4b9640'], away = ['#3f8a58', '#397f52', '#46945f'], birch = ['#8fcf5a', '#83c44f', '#9cd968'];
  for (let k = 0; k < 17; k++) tree(-WIDE / 2 + 12 + k * 36 + noise(k, 3, 5) * 14, 2 * DEEP + 78, 30 + noise(k, 8, 1) * 12, 32 + noise(k, 9, 2) * 8, away, '#5f4836');
  for (let k = 0; k < 11; k++) {
    const x = -WIDE / 2 + 26 + k * 55 + noise(k, 1, 7) * 20;
    if (k % 3 === 1) tree(x, 2 * DEEP + 62, 22 + noise(k, 2, 7) * 6, 20, birch, '#dfe0d6');
    else tree(x, 2 * DEEP + 60, 19 + noise(k, 2, 7) * 8, 27 + noise(k, 4, 7) * 6, near);
  }
  for (let k = 0; k < 14; k++) { // bushes at their feet
    const x = -WIDE / 2 + 8 + k * 43 + noise(k, 6, 9) * 18;
    m.box(x, 2 * RISE, 2 * DEEP + 50, 12, 6, 8, (f, u, v) => pickOf(near, noise(u >> 1, v >> 1, k)), { t, grain: 0.06 });
  }
  return m;
}

/** Lamps along every lane, for the picture of a lit night: what a torch lights is cut out of it. */
export function torches(m) {
  for (let lane = 0; lane < 3; lane++) for (let x = -WIDE / 2 + 20; x < WIDE / 2; x += 56) m.lamp(x, lane * RISE + 26, lane * DEEP + 22, '#ffcf98', 1.05);
  return m;
}
