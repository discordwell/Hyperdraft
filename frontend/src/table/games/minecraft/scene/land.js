import { CLOTH, GEM, GLOW, LEAF, MATTE, METAL, U, Vox, WATER, hash, mixHex, pal, pick, smooth } from './vox.js';

// ── the land: three lanes as three terraces, a base at either end ───────────
export const COL = {
  grass: [0x7fb055, 0x72a54f, 0x8bbb5c, 0x67994a], grassFoe: [0x7d9a58, 0x6f8d50, 0x89a560, 0x64814a],
  dirt: [0x96654a, 0x8a5b43, 0xa37053], stone: [0x8d8aa0, 0x827f97, 0x9896a9, 0x777591], deep: [0x4c4a6e, 0x434265, 0x565479, 0x3b3a5b],
  path: [0xd3b27a, 0xc8a56d, 0xdcbd87], cobble: [0xd8d0c0, 0xc6bdae, 0xe3dccd, 0xb5ac9f], cavefloor: [0x65628a, 0x5b587f, 0x6f6c94, 0x524f75],
};
/** Stone laid in blocks: each block its own tone, small flecks, a dark joint. */
export const rock = (list) => (x, y, z) => {
  const bx = x >> 4, by = y >> 4, bz = z >> 4, t = hash(bx, by, bz, 3), base = mixHex(list[0], list[1 + Math.floor(t * (list.length - 1))], .7);
  const f = hash(x >> 1, y >> 1, z >> 1, 11);
  let c = f > .86 ? mixHex(base, 0xffffff, .13) : f < .16 ? mixHex(base, 0x14122a, .2) : base;
  if ((y & 15) === 0 || ((x + (by & 1 ? 8 : 0)) & 15) === 0) c = mixHex(c, 0x14122a, .22);
  return c;
};
export const ORES = { iron: [0xe8edf4, 0xc9d1de], redstone: [0xf2384c, 0xd01f3c], diamond: [0x7df0e6, 0x49d3d6], gold: [0xffd65c, 0xf2b93a], coal: [0x2b2a3c, 0x35344a] };

/** `kind`: seen from behind your own base on a phone, from the side in a window, and there in a wide one with more land beyond either base (`out`). */
export function layoutOf(kind) {
  const phone = kind === 'phone', out = kind === 'wide' ? 80 : 0, L = phone
    ? { kind, phone, out, mx: 5, tile: 9, lane: 74, W: [22, 22, 22], H: [47, 40, 32], back: 14, floor: 32, sky: 50, right: 14 }
    : { kind, phone, out, mx: 24 + out, tile: 18, lane: 108, W: [22, 22, 23], H: [78, 61, 42], back: 40, floor: 42, sky: 48, right: 0 };
  L.edge = phone ? 0 : L.mx; // so far the land goes on beside a base
  L.w = L.mx * 2 + L.tile * 6 + L.lane + (phone ? 5 : 0); L.d = L.back + L.W[0] + L.W[1] + L.W[2] + L.right; L.h = L.H[0] + L.sky;
  L.z = [L.back, L.back + L.W[0], L.back + L.W[0] + L.W[1]]; L.x0 = L.mx + L.tile * 3; L.x1 = L.x0 + L.lane; L.cx = (L.x0 + L.x1) / 2;
  /** A place in cells to a place in blocks. */
  L.at = (x, y, z) => [x / U, (y - L.floor) / U, (z - L.back) / U];
  /** The middle of a base's square on the ground. Squares 0-2 are the front row, forest to cave. */
  L.square = (side, q) => { const r = Math.floor(q / 3), c = q % 3, x = side === 0 ? L.x0 - L.tile * (r + .5) : L.x1 + L.tile * (r + .5); return L.at(x, L.H[c], L.z[c] + L.W[c] / 2); };
  /** A spot in a lane: `u` from 0 at your gate to 1 at theirs, `v` from its back to its front. */
  L.spot = (lane, u, v = .5) => L.at(L.x0 + L.lane * u, L.H[lane], L.z[lane] + L.W[lane] * v);
  L.lip = (lane, x) => { const p = L.at(x * U, L.H[lane], L.z[lane] + L.W[lane]); return p; };
  return L;
}

/** Beyond the bases in a window the three terraces go on as meadows, a little uneven, higher the further out. */
const meadow = (L, x, z) => { const far = Math.max(L.edge - x, x - (L.w - 1 - L.edge)); return Math.round(Math.max(0, smooth(x / 12, z / 9, 4) * 5 - 2 + Math.min(4, far * .07)) * Math.min(1, far / 8)); };

export function buildLand(L) {
  const v = new Vox(L.w, L.h, L.d), { H, z: Z, W, x0, x1, cx } = L, stoneAt = rock(COL.stone), deepAt = rock(COL.deep);
  const laneOf = (z) => (z < Z[0] ? -1 : z < Z[1] ? 0 : z < Z[2] ? 1 : 2), beyond = L.phone ? L.mx + L.tile * 6 + L.lane + 3 : 1e9;
  const mine = (x) => x < cx, inBase = (x) => x < x0 || x >= x1, outside = (x) => x < L.edge || x >= L.w - L.edge;
  const wob = (z) => Math.round(Math.sin(z * .19) * 1.6 + Math.sin(z * .07 + 1) * 1.4);
  const stream = (x, z) => Math.abs(x + .5 - cx - wob(z)) < 5.2 - (hash(z >> 1, 3) > .6 ? .8 : 0);
  // the ground, column by column
  for (let z = 0; z < L.d; z++) for (let x = 0; x < L.w; x++) {
    const lane = laneOf(z), top = x > beyond ? Math.round(H[0] - 5 + smooth(x / 9, z / 9, 4) * 7) : lane < 0 ? H[0] + Math.round(Math.max(0, (Z[0] - z) * .16 + smooth(x / 13, z / 9, 4) * 7 - 3.5)) : H[lane] + (outside(x) ? meadow(L, x, z) : 0);
    const g = mine(x) ? COL.grass : COL.grassFoe;
    for (let y = 0; y < top; y++) {
      const under = top - y;
      let c = y < H[2] + 1 ? deepAt(x, y, z) : mixHex(deepAt(x, y, z), stoneAt(x, y, z), Math.min(1, .35 + (y - H[2]) / 16));
      if (lane < 2 && under <= 6 + Math.floor(hash(x >> 2, 0, z >> 2, 8) * 3)) c = pal(COL.dirt, x >> 1, y >> 1, z >> 1);
      if ((lane < 2 || x > beyond || outside(x)) && under <= 1) { const patch = smooth(x / 7, z / 6, 2); c = mixHex(pal(g, x, 0, z), patch > .5 ? 0xb4cc6e : 0x4c8a58, Math.abs(patch - .5) * .6); }
      if (lane === 2 && under <= 1 && x <= beyond && !outside(x)) c = pal(COL.cavefloor, x >> 1, y, z >> 1);
      v.put(x, y, z, c, MATTE, .04);
    }
  }
  // cliffs: blocks stand out or are worn away, grass hangs over, ore shows
  const cliff = (lane, from, to) => { // the face below lane's front edge
    const edge = Z[lane + 1], y0 = H[lane + 1], y1 = H[lane];
    for (let y = y0; y < y1; y++) for (let x = from; x < to; x++) {
      const by = (y - y0) >> 3, bx = (x + (by & 1 ? 4 : 0)) >> 3, r = hash(bx, by, lane, 21), roof = lane === 1 && !L.phone;
      let out = r > .74 ? 2 : r > .5 ? 1 : 0;
      if (roof && y1 - y > 8) out = -Math.round(4 + 4 * smooth(x / 9, y / 7, 33) + (y1 - y > 14 ? -2 : 0));
      if (y1 - y <= 2) out = 0;
      for (let z = edge + Math.min(0, out); z < edge + Math.max(0, out); z++) {
        if (out < 0) v.box(x, y, z, 1, 1, 1, -1);
        else v.put(x, y, z, y1 - y < 7 ? pal(COL.dirt, x >> 1, y >> 1, z) : stoneAt(x, y, z));
      }
      // the grass that hangs over
      const fall = 1 + Math.floor(hash(x, lane, 5) * 3.4 + (hash(x >> 2, lane, 6) > .6 ? 2 : 0));
      if (y1 - y <= fall) v.put(x, y, edge + Math.max(0, out), pal(mine(x) ? COL.grass : COL.grassFoe, x, y, 1), MATTE, .08);
    }
  };
  cliff(0, x0, x1); cliff(1, x0, x1);
  if (L.edge) for (const lane of [0, 1]) { cliff(lane, 0, L.edge); cliff(lane, L.w - L.edge, L.w); }
  const vein = (kind, x, y, z, n, s) => { // a cluster of ore cells on a face looking to the front
    for (let k = 0; k < n; k++) {
      const X = x + Math.floor((hash(k, s, 1) - .5) * 11), Y = y + Math.floor((hash(k, s, 2) - .5) * 9), w = 1 + (hash(k, s, 3) > .45), hh = 1 + (hash(k, s, 4) > .6);
      for (let a = 0; a < w; a++) for (let b = 0; b < hh; b++) for (let zz = Math.min(L.d - 1, z + 6); zz > z - 14; zz--) if (v.at(X + a, Y + b, zz)) { v.put(X + a, Y + b, zz, pick(ORES[kind], hash(k, a, b)), kind === 'coal' || kind === 'iron' ? METAL : GEM, .04); break; }
    }
  };
  if (!L.phone) {
    for (const [k, x, y, n, s] of [['coal', x0 + 32, H[1] + 7, 6, 1], ['iron', cx - 17, H[1] + 6, 5, 2], ['iron', cx + 24, H[1] + 7, 6, 3], ['gold', x1 - 30, H[1] + 6, 4, 4]]) vein(k, x, y, Z[1], n, s);
    for (const [k, x, y, n, s] of [['iron', x0 + 38, H[2] + 6, 6, 5], ['diamond', cx - 15, H[2] + 7, 5, 6], ['redstone', cx + 20, H[2] + 6, 6, 7], ['iron', x1 - 34, H[2] + 7, 5, 8]]) vein(k, x, y, Z[2], n, s);
  }
  // the ways from gate to gate: a trail, a cobbled road, a mine track
  for (let x = x0; x < x1; x++) {
    const a = Z[0] + W[0] * .6 + Math.sin(x * .11) * 1.4, b = Z[1] + W[1] * .6 + Math.sin(x * .09 + 2) * 1.2;
    for (let z = Z[0]; z < Z[1]; z++) if (Math.abs(z + .5 - a) < 4 + hash(x >> 1, z >> 1, 3) * 2 - 1 && !stream(x, z)) v.put(x, H[0] - 1, z, pal(COL.path, x >> 1, 0, z >> 1));
    for (let z = Z[1]; z < Z[2]; z++) if (Math.abs(z + .5 - b) < 5 + hash(x >> 2, z >> 2, 4) * 1.6 - .8 && !stream(x, z)) { const j = ((x + ((z >> 2) & 1) * 2) & 3) === 0 || (z & 3) === 0; v.put(x, H[1] - 1, z, j ? 0xa99f92 : pal(COL.cobble, x >> 2, 0, z >> 2, 6)); }
    const t = Math.round(Z[2] + W[2] * .56);
    if (x % 6 < 3) for (let z = t - 6; z < t + 6; z++) v.put(x, H[2], z, pal([0x8a5e44, 0x7a5039, 0x94684c], x, 0, z >> 1));
    for (const z of [t - 4, t + 3]) v.put(x, H[2] + 1, z, 0xb9bccb, METAL);
  }
  // the brook, from the wood over both edges into the pool
  for (let z = 0; z < L.d; z++) for (let x = Math.floor(cx) - 10; x < cx + 10; x++) {
    if (!stream(x, z)) continue;
    const lane = laneOf(z); let top = x > beyond ? Math.round(H[0] - 5 + smooth(x / 9, z / 9, 4) * 7) : lane < 0 ? H[0] : H[lane];
    for (let y = top - 2; y < top + 12; y++) if (v.at(x, y, z)) v.box(x, y, z, 1, 1, 1, -1);
    v.put(x, top - 3, z, 0x3f93b8, WATER, .04); v.put(x, top - 2, z, pal([0x46a5c4, 0x3a97ba, 0x57b4cd], x, 0, z), WATER, .05);
  }
  for (const lane of [0, 1]) { const e = Z[lane + 1]; for (let x = Math.floor(cx) - 9; x < cx + 9; x++) if (stream(x, e)) for (let y = H[lane + 1] - 2; y < H[lane] - 1; y++) for (let z = e - 1; z < e + 2; z++) v.put(x, y, z, pal([0x6cc0d8, 0x58b2cf, 0x86d0e0], x, y >> 1, 0), WATER, .05); }
  // crossings
  const xb = Math.floor(cx) - 9;
  { const z = Math.round(Z[0] + W[0] * .6) - 4; for (let x = xb - 1; x < cx + 10; x++) for (let k = 0; k < 9; k++) v.put(x, H[0] + (x > xb + 2 && x < cx + 6 ? 1 : 0), z + k, k % 3 === 2 ? 0x6e4a35 : pal([0xa87850, 0x9a6c47, 0xb58459], x >> 3, 0, k)); }
  { const z = Math.round(Z[1] + W[1] * .6) - 5; for (let x = xb - 1; x < cx + 10; x++) for (let k = 0; k < 11; k++) { const up = x > xb + 3 && x < cx + 5 ? 1 : 0; v.put(x, H[1] + up, z + k, pal(COL.cobble, x >> 2, 1, k >> 2)); if (k === 0 || k === 10) v.put(x, H[1] + up + 1, z + k, pal([0xb5ac9f, 0xa79e93], x >> 1, 2, k)); } }
  growth(L, v, { stream, inBase, mine });
  for (const side of [0, 1]) house(L, v, side);
  return v;
}

/** Trees, flowers, grass, mushrooms, roots. */
function growth(L, v, { stream, mine }) {
  const { H, z: Z, W, x0, x1, cx } = L;
  const crown = (x, y, z, r, h, cols, mat = LEAF) => {
    for (let k = 0; k < 7; k++) {
      const a = hash(x, z, k, 1) * 6.28, q = k ? .55 : 0, X = x + Math.cos(a) * r * q, Z1 = z + Math.sin(a) * r * q, Y = y + (k ? (hash(x, z, k, 2) - .4) * h * .7 : h * .1), R = r * (k ? .52 + .2 * hash(x, z, k, 3) : .74), Hh = h * (k ? .42 : .62);
      v.box(X - R, Y - Hh, Z1 - R, 2 * R, 2 * Hh, 2 * R, (a1, b1, c1) => {
        const ex = Math.abs(a1 + .5 - X) / R, ey = Math.abs(b1 + .5 - Y) / Hh, ez = Math.abs(c1 + .5 - Z1) / R, e = Math.max(ex, ey, ez), two = (ex > .72) + (ey > .72) + (ez > .72);
        if (two > 1 && hash(a1 >> 1, b1 >> 1, c1 >> 1, 7) > .3) return null;
        if (e > .8 && hash(a1 >> 1, b1 >> 1, c1 >> 1, 8) > .72) return null;
        const t = (b1 - y + h) / (2 * h) + (hash(a1 >> 1, b1 >> 1, c1 >> 1, 9) - .5) * .5;
        return cols[Math.max(0, Math.min(cols.length - 1, Math.floor(t * cols.length)))];
      }, mat, .06);
    }
  };
  const tree = (x, z, t, r, h, cols, bark = [0x7a5240, 0x6a4637], g = H[0] + Math.round(Math.max(0, (Z[0] - z) * .16))) => {
    v.box(x - 2, g - 2, z - 2, 4, t + h, 4, (a, b, c) => pal(bark, a, b >> 2, c)); v.box(x - 3, g - 2, z - 3, 6, 3, 6, (a, b, c) => pal(bark, a, b >> 2, c));
    crown(x, g + t + h * .6, z, r, h, cols);
  };
  const sprout = (x, z, y, r) => { // grass, or a flower
    const g = mine(x) ? COL.grass : COL.grassFoe;
    if (r < .10) { const n = 1 + Math.floor(hash(x, z, 41) * 3); for (let k = 0; k < n; k++) v.put(x, y + k, z, pal(g, x, k, z), LEAF, .1); }
    else if (r > .985) { v.put(x, y, z, 0x5f9f45, LEAF); v.put(x, y + 1, z, 0x5f9f45, LEAF); const f = pick(mine(x) ? [0xfff4d6, 0xf7d154, 0xf28bb0, 0x7fb6f5] : [0xe2574c, 0xd9c7e8, 0xf2b14a], hash(x, z, 42)); for (const [a, b, c] of [[0, 2, 0], [1, 2, 0], [-1, 2, 0], [0, 2, 1], [0, 3, 0]]) v.put(x + a, y + b, z + c, f, LEAF, .05); }
  };
  const beyondAt = L.mx + L.tile * 6 + L.lane;
  const OAK = [0x3c7f45, 0x4d9549, 0x63ab4a, 0x86c252], BIRCH = [0x79ab3e, 0x97c24a, 0xb7d45a, 0xd6e27a], CHERRY = [0xc9658c, 0xe58aa8, 0xf4aebf, 0xfccfd3], PINE = [0x1f5b56, 0x2a6e61, 0x38816a, 0x4f9675], RED = [0x7d2740, 0xa3304a, 0xc4484f, 0xdb6a58];
  if (!L.phone) {
    for (const [x, z, t, r, h, c, b] of [
      [x0 - 62, 16, 8, 10, 8, OAK], [x0 - 44, 6, 6, 8, 7, BIRCH, [0xe9e2d3, 0xd6cdbd]], [x0 + 12, 22, 5, 9, 7, CHERRY, [0x5f4247, 0x6c4b4f]], [x0 + 31, 12, 8, 9, 8, OAK], [x0 + 41, 27, 3, 5, 5, BIRCH, [0xe9e2d3, 0xd6cdbd]],
      [cx + 17, 17, 3, 6, 6, BIRCH, [0xe9e2d3, 0xcfc6b6]], [x1 - 29, 12, 6, 8, 9, PINE], [x1 - 11, 23, 5, 8, 7, RED, [0x4a3540, 0x3e2c37]],
      [x1 + 38, 10, 7, 9, 8, PINE], [x1 + 62, 16, 8, 10, 8, RED, [0x4a3540, 0x3e2c37]],
    ]) tree(Math.round(x), z, t, r, h, c, b);
  }
  if (L.phone) for (const [x, z, r, h, c] of [[beyondAt + 1, 3, 7, 6, OAK], [beyondAt + 1, 90, 8, 6, RED], [x0 + 12, 3, 6, 5, CHERRY], [cx + 16, 3, 6, 5, BIRCH], [x1 + 14, 3, 7, 6, RED], [10, 4, 7, 6, OAK]]) { v.box(x - 2, H[0] - 4, z - 2, 4, 14, 4, (a, b, q) => pal([0x7a5240, 0x6a4637], a, b >> 2, q)); crown(x, H[0] + 12 + h * .4, z, r, h, c); }
  const on = (x, z) => H[z < Z[1] ? 0 : z < Z[2] ? 1 : 2] + (z < Z[0] ? Math.round((Z[0] - z) * .16) : meadow(L, x, z));
  if (L.out) {
    const end = L.w - 1;
    for (const [x, z, t, r, h, c, b] of [
      [70, 15, 7, 9, 8, OAK], [46, 24, 5, 8, 7, CHERRY, [0x5f4247, 0x6c4b4f]], [24, 12, 8, 10, 9, OAK], [8, 26, 6, 8, 7, BIRCH, [0xe9e2d3, 0xd6cdbd]], [62, 51, 5, 7, 6, BIRCH, [0xe9e2d3, 0xd6cdbd]], [30, 48, 7, 9, 8, OAK], [6, 55, 5, 8, 7, OAK], [44, 73, 5, 7, 6, OAK], [14, 76, 6, 8, 7, CHERRY, [0x5f4247, 0x6c4b4f]], [58, 96, 4, 6, 6, OAK], [26, 99, 5, 7, 6, BIRCH, [0xe9e2d3, 0xd6cdbd]],
      [end - 68, 13, 8, 9, 9, PINE], [end - 45, 25, 5, 8, 7, RED, [0x4a3540, 0x3e2c37]], [end - 24, 11, 8, 9, 10, PINE], [end - 7, 25, 6, 9, 8, RED, [0x4a3540, 0x3e2c37]], [end - 60, 50, 6, 7, 8, PINE], [end - 32, 53, 5, 8, 7, RED, [0x4a3540, 0x3e2c37]], [end - 8, 48, 8, 9, 9, PINE], [end - 46, 75, 6, 7, 8, PINE], [end - 15, 73, 5, 8, 7, RED, [0x4a3540, 0x3e2c37]], [end - 57, 97, 4, 6, 6, RED, [0x4a3540, 0x3e2c37]], [end - 24, 98, 6, 7, 8, PINE],
    ]) tree(x, z, t, r, h, c, b, on(x, z));
  }
  if (L.edge) for (const [from, to] of [[0, L.edge - 1], [L.w - L.edge + 1, L.w]]) for (let x = from; x < to; x++) for (let z = Z[0] + 1; z < L.d - 1; z++) sprout(x, z, on(x, z), hash(x, z, z < Z[1] ? 0 : z < Z[2] ? 1 : 2, 40));
  // small plants on the grass, thick at the back of a lane, none on the ways
  for (const lane of [0, 1]) for (let x = x0 + 2; x < x1 - 2; x++) for (let z = Z[lane] + 1; z < Z[lane + 1] - 1; z++) {
    const back = (z - Z[lane]) / W[lane], r = hash(x, z, lane, 40), y = H[lane];
    if (stream(x, z) || stream(x - 1, z) || stream(x + 1, z) || v.at(x, y, z)) continue;
    const road = Math.abs(back - .6) < .25; if (road) continue;
    sprout(x, z, y, r);
  }
  // the cave: lamps of fungus too weak to count, teeth of stone, roots from above
  for (let x = x0 + 3; x < x1 - 3; x++) {
    if (stream(x, Z[2] + 2) || L.phone) continue;
    const r = hash(x, 77);
    if (r > .93) { const n = 2 + Math.floor(hash(x, 78) * 5); for (let k = 0; k < n; k++) v.put(x, H[1] - 9 - k, Z[2] - 2, 0x8b6a55, MATTE, .1); }
    else if (r < .07) { const n = 2 + Math.floor(hash(x, 79) * 4); for (let k = 0; k < n; k++) { v.put(x, H[1] - 9 - k, Z[2] - 3, 0x67648a); if (k < n / 2) { v.put(x + 1, H[1] - 9 - k, Z[2] - 3, 0x5d5a80); v.put(x, H[1] - 9 - k, Z[2] - 4, 0x5d5a80); } } }
  }
  for (const [x, z, s] of [[x0 + 45, 3, 4], [cx + 13, 4, 3], [x1 - 45, 2, 5], [x0 + 6, 2, 3]]) {
    const X = Math.round(x), y = H[2], zz = Z[2] + z;
    v.box(X, y, zz, 1, s, 1, 0xcfd8e6); v.box(X - 1, y + s, zz - 1, 3, 1, 3, 0x59c9c4, GEM); v.box(X, y + s + 1, zz, 1, 1, 1, 0x8fe6da, GEM); v.box(X + 3, y, zz + 1, 1, 2, 1, 0xcfd8e6); v.box(X + 2, y + 2, zz + 1, 3, 1, 1, 0x4fb5b8, GEM);
  }
}

/** A base: three floors of three squares cut open towards you, its back walls set into the hill. */
function house(L, v, side) {
  const { H, z: Z, W, tile, mx } = L, T = tile * 3, X = side ? L.x1 : L.mx, mir = (x, w = 1) => (side ? L.x1 + T - (x - L.mx) - w : x); // written for the left base, mirrored for the right
  const box = (x, y, z, w, h, d, c, m, j) => v.box(mir(x, w), y, z, w, h, d, c, m, j);
  const C = side
    ? { floor0: [0x7a4a50, 0x6d4148, 0x84535a], floor1: [0x57505f, 0x4d4756, 0x625a6b], floor2: [0x4a4358, 0x40394d, 0x544c63], wall: [0x6b6272, 0x5e5666, 0x776d7e], beam: 0x3a2d38, trim: 0xb42b43, light: 0xffb45a, joint: 0x2d2632 }
    : { floor0: [0xc79660, 0xba8953, 0xd2a36c], floor1: [0xe0d3ba, 0xd4c6ab, 0xeadfc9], floor2: [0xb98f7c, 0xab8170, 0xc49c89], wall: [0xf1e6cf, 0xe8dcc3, 0xf7eedb], beam: 0x7d5238, trim: 0x2f7fc6, light: 0xffd98a, joint: 0x8a6a52 };
  // Beside a base lies the land and no floor: in a window a fourth square in every row looked like one to build on, and "Your base is full" was not believed (28 December 2026).
  const x0 = mx, from = L.edge;
  // floors, with a joint round every square
  for (const c of [0, 1, 2]) {
    const F = [C.floor0, C.floor1, C.floor2][c], y = H[c] - 1;
    for (let q = 0; q < 3; q++) box(x0 + q * tile, y, Z[c], tile, 1, W[c], (x, _, z) => {
      const a = (side ? L.x1 + T - 1 - x : x - x0) % tile, b = z - Z[c];
      if (a === 0 || a === tile - 1 || b === 0 || b === W[c] - 1) return C.joint;
      return c === 0 ? pal(F, 0, 0, z >> 2, q) : pal(F, a >> 2, 0, b >> 2, q + c * 7);
    });
    if (from < x0) box(from, y, Z[c], x0 - from, 1, W[c], (x, _, z) => pal(F, x >> 2, 1, z >> 2));
  }
  posts();
  if (L.phone) return;
  // the front edge of the two upper floors: a beam
  for (const c of [0, 1]) { box(from, H[c] - 4, Z[c + 1], x0 + T - from, 3, 1, C.beam); box(from, H[c] - 1, Z[c + 1], x0 + T - from, 1, 1, mixHex(C.beam, 0xffffff, .15)); }
  // the back walls below them
  for (const c of [0, 1]) {
    const y = H[c + 1], h = H[c] - y, z = Z[c + 1];
    box(from, y, z - 1, x0 + T - from, h, 1, (x, b) => (side || c === 1 ? ((b - y) % 4 === 0 || (x + ((b - y) >> 2) % 2 * 3) % 7 === 0 ? mixHex(C.wall[0], 0x000000, .28) : pal(C.wall, x >> 2, b >> 2, 1)) : pal(C.wall, x >> 1, b >> 1, 1)));
    for (let q = 0; q <= 3; q++) box(x0 + q * tile - 1, y, z - 1, 2, h, 2, C.beam);
    box(from, y, z - 1, x0 + T - from, 1, 2, C.beam);
    for (let q = 0; q < 3; q++) { // a window or a niche between the posts
      const wx = x0 + q * tile + 6, wy = y + (c ? 6 : 5), lit = (q + c) % 2 === 0;
      box(wx - 1, wy - 1, z - 1, tile - 10, 8, 1, C.beam); box(wx, wy, z - 1, tile - 12, 6, 1, lit ? C.light : side ? 0x241d2c : 0x7fb9d6, lit ? GLOW : METAL, .03);
      if (!side) { box(wx + 2, wy, z - 1, 1, 6, 1, C.beam); box(wx, wy + 3, z - 1, tile - 12, 1, 1, C.beam); } else for (let k = 1; k < tile - 12; k += 2) box(wx + k, wy, z - 1, 1, 6, 1, 0x1f1926, METAL);
    }
  }
  function posts() {
  // the parapet on the wood side and the gate posts towards the lanes
  if (!side) { for (let k = from; k < x0 + T; k += 6) box(k, H[0], Z[0], 2, 6, 2, C.beam); box(from, H[0] + 4, Z[0], x0 + T - from, 1, 2, 0x93643f); box(from, H[0] + 2, Z[0], x0 + T - from, 1, 1, 0x93643f); }
  else for (let k = from; k < x0 + T; k += 4) { const s = 5 + (hash(k, 3) * 5 | 0); box(k, H[0], Z[0], 3, s, 2, (x, y, z) => pal([0x4b3c46, 0x5a4852, 0x423440], x, y >> 1, z)); box(k + 1, H[0] + s, Z[0], 1, 2, 1, 0xe6dcc8); }
  for (const c of [0, 1, 2]) for (const z of [Z[c] + 1, Z[c] + W[c] - 3]) {
    const h = L.phone ? 5 : c === 0 ? 10 : 9; if (z > Z[c] + 2) { box(x0 + T, H[c], z, 2, 4, 2, C.beam); box(x0 + T, H[c] + 4, z, 2, 1, 2, C.trim, CLOTH); continue; }
    box(x0 + T, H[c], z, 2, h, 2, C.beam); box(x0 + T, H[c] + h, z, 2, 1, 2, C.trim, CLOTH);
  }
  }
}
