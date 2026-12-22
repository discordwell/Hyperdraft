// frontend/src/table/games/minecraft/scene/vox.js
var MATTE = 1;
var LEAF = 2;
var METAL = 3;
var WATER = 4;
var GEM = 5;
var GLOW = 6;
var CLOTH = 9;
var hash = (x, y = 0, z = 0, s = 0) => {
  let h = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 1274126177, 2246822519) ^ Math.imul(z + 97, 3266489917) ^ Math.imul(s + 13, 2654435761);
  h = Math.imul(h ^ h >>> 15, 2246822519);
  h = Math.imul(h ^ h >>> 13, 3266489917);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
};
var smooth = (x, z, s = 0) => {
  const X = Math.floor(x), Z = Math.floor(z), f = x - X, g = z - Z, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(X, 0, Z, s) * (1 - u) + hash(X + 1, 0, Z, s) * u) * (1 - v) + (hash(X, 0, Z + 1, s) * (1 - u) + hash(X + 1, 0, Z + 1, s) * u) * v;
};
var pick = (list, r) => list[Math.min(list.length - 1, Math.floor(r * list.length))];
var mixHex = (a, b, t) => {
  const f = (s) => Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t);
  return f(16) << 16 | f(8) << 8 | f(0);
};
var Vox = class {
  constructor(w, h, d) {
    this.w = w;
    this.h = h;
    this.d = d;
    this.c = new Uint32Array(w * h * d);
  }
  at(x, y, z) {
    return x < 0 || y < 0 || z < 0 || x >= this.w || y >= this.h || z >= this.d ? 0 : this.c[x + this.w * (z + this.d * y)];
  }
  put(x, y, z, hex, mat = MATTE, j = 0.05) {
    if (x < 0 || y < 0 || z < 0 || x >= this.w || y >= this.h || z >= this.d) return this;
    const k = 1 + j * (hash(x, y, z, 5) * 2 - 1), f = (s) => Math.max(0, Math.min(255, Math.round((hex >> s & 255) * k)));
    this.c[x + this.w * (z + this.d * y)] = (mat << 24 | f(16) << 16 | f(8) << 8 | f(0)) >>> 0;
    return this;
  }
  /** Fill a box. `col` is a colour, or (x,y,z) => colour, null to leave the cell, or -1 to empty it. */
  box(x, y, z, w, h, d, col, mat = MATTE, j = 0.05) {
    x |= 0;
    y |= 0;
    z |= 0;
    for (let b = y; b < y + h; b++) for (let c = z; c < z + d; c++) for (let a = x; a < x + w; a++) {
      const v = typeof col === "function" ? col(a, b, c) : col;
      if (v === null || v === void 0) continue;
      if (v === -1) {
        if (this.at(a, b, c)) this.c[a + this.w * (c + this.d * b)] = 0;
      } else this.put(a, b, c, v, mat, j);
    }
    return this;
  }
  cut(x, y, z, w, h, d) {
    return this.box(x, y, z, w, h, d, -1);
  }
  /** Repaint filled cells only. */
  paint(x, y, z, w, h, d, col, mat = MATTE, j = 0.05) {
    return this.box(x, y, z, w, h, d, (a, b, c) => this.at(a, b, c) ? typeof col === "function" ? col(a, b, c) : col : null, mat, j);
  }
  ball(cx, cy, cz, rx, ry, rz, col, mat = MATTE, j = 0.05, rough = 0) {
    return this.box(Math.floor(cx - rx), Math.floor(cy - ry), Math.floor(cz - rz), Math.ceil(2 * rx) + 1, Math.ceil(2 * ry) + 1, Math.ceil(2 * rz) + 1, (x, y, z) => {
      const q = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 + ((z + 0.5 - cz) / rz) ** 2;
      return q < 1 - rough * hash(x, y, z, 9) ? typeof col === "function" ? col(x, y, z) : col : null;
    }, mat, j);
  }
};
var DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
var QUADS = [
  [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]],
  [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]],
  [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]],
  [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
  [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
  [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]]
];
function meshOf(v, hide = []) {
  const { w, h, d, c } = v, wd = w * d;
  let cap = 4096, n = 0, buf = new ArrayBuffer(cap * 48), I = new Int16Array(buf), B = new Uint8Array(buf);
  const step = [1, -1, wd, -wd, w, -w];
  const full = (x, y, z) => x < 0 || y < 0 || z < 0 || x >= w || y >= h || z >= d ? 0 : c[x + w * (z + d * y)] ? 1 : 0;
  const lims = [w - 1, 0, h - 1, 0, d - 1, 0];
  for (let y = 0, i = 0; y < h; y++) for (let z = 0; z < d; z++) for (let x = 0; x < w; x++, i++) {
    const col = c[i];
    if (!col) continue;
    const p = [x, x, y, y, z, z];
    for (let f = 0; f < 6; f++) {
      if (hide.includes(f)) continue;
      if (p[f] !== lims[f] && c[i + step[f]]) continue;
      if (n === cap) {
        cap *= 2;
        const nb = new ArrayBuffer(cap * 48);
        new Uint8Array(nb).set(B);
        buf = nb;
        I = new Int16Array(buf);
        B = new Uint8Array(buf);
      }
      const D = DIRS[f], ax = f >> 1, u = ax === 0 ? 1 : 0, t = ax === 2 ? 1 : 2, ao = [0, 0, 0, 0];
      for (let k = 0; k < 4; k++) {
        const q = QUADS[f][k], o = [x + D[0], y + D[1], z + D[2]], su = q[u] ? 1 : -1, st = q[t] ? 1 : -1;
        const a = o.slice(), b = o.slice(), e = o.slice();
        a[u] += su;
        b[t] += st;
        e[u] += su;
        e[t] += st;
        const s1 = full(a[0], a[1], a[2]), s2 = full(b[0], b[1], b[2]);
        ao[k] = s1 && s2 ? 0 : 3 - s1 - s2 - full(e[0], e[1], e[2]);
      }
      const turn = ao[0] + ao[2] < ao[1] + ao[3] ? 1 : 0;
      for (let k = 0; k < 4; k++) {
        const kk = k + turn & 3, q = QUADS[f][kk], o = n * 4 + k, s = o * 6, b = o * 12 + 8;
        I[s] = x + q[0];
        I[s + 1] = y + q[1];
        I[s + 2] = z + q[2];
        I[s + 3] = f | ao[kk] << 3;
        B[b] = col >> 16 & 255;
        B[b + 1] = col >> 8 & 255;
        B[b + 2] = col & 255;
        B[b + 3] = col >>> 24;
      }
      n++;
    }
  }
  return { data: B.subarray(0, n * 48), quads: n };
}
var U = 16;
var pal = (list, x, y, z, s = 0) => list[Math.floor(hash(x, y, z, s) * list.length)];

// frontend/src/table/games/minecraft/scene/land.js
var COL = {
  grass: [8368213, 7513423, 9157468, 6789450],
  grassFoe: [8231512, 7310672, 9020768, 6586698],
  dirt: [9856330, 9067331, 10711123],
  stone: [9276064, 8552343, 10000041, 7828881],
  deep: [4999790, 4407909, 5657721, 3881563],
  path: [13873786, 13149549, 14466439],
  cobble: [14209216, 13024686, 14933197, 11906207],
  cavefloor: [6644362, 5986431, 7302292, 5394293]
};
var rock = (list) => (x, y, z) => {
  const bx = x >> 4, by = y >> 4, bz = z >> 4, t = hash(bx, by, bz, 3), base = mixHex(list[0], list[1 + Math.floor(t * (list.length - 1))], 0.7);
  const f = hash(x >> 1, y >> 1, z >> 1, 11);
  let c = f > 0.86 ? mixHex(base, 16777215, 0.13) : f < 0.16 ? mixHex(base, 1315370, 0.2) : base;
  if ((y & 15) === 0 || (x + (by & 1 ? 8 : 0) & 15) === 0) c = mixHex(c, 1315370, 0.22);
  return c;
};
var ORES = { iron: [15265268, 13226462], redstone: [15874124, 13639484], diamond: [8253670, 4838358], gold: [16766556, 15907130], coal: [2828860, 3486794] };
function layoutOf(phone) {
  const L = phone ? { phone, mx: 5, tile: 10, lane: 76, W: [22, 22, 22], H: [47, 40, 32], back: 14, floor: 32, sky: 50, right: 14 } : { phone, mx: 24, tile: 18, lane: 108, W: [22, 22, 23], H: [68, 51, 32], back: 40, floor: 32, sky: 48, right: 0 };
  L.w = L.mx * 2 + L.tile * 6 + L.lane + (phone ? 5 : 0);
  L.d = L.back + L.W[0] + L.W[1] + L.W[2] + L.right;
  L.h = L.H[0] + L.sky;
  L.z = [L.back, L.back + L.W[0], L.back + L.W[0] + L.W[1]];
  L.x0 = L.mx + L.tile * 3;
  L.x1 = L.x0 + L.lane;
  L.cx = (L.x0 + L.x1) / 2;
  L.at = (x, y, z) => [x / U, (y - L.floor) / U, (z - L.back) / U];
  L.square = (side, q) => {
    const r = Math.floor(q / 3), c = q % 3, x = side === 0 ? L.x0 - L.tile * (r + 0.5) : L.x1 + L.tile * (r + 0.5);
    return L.at(x, L.H[c], L.z[c] + L.W[c] / 2);
  };
  L.spot = (lane, u, v = 0.5) => L.at(L.x0 + L.lane * u, L.H[lane], L.z[lane] + L.W[lane] * v);
  L.lip = (lane, x) => {
    const p = L.at(x * U, L.H[lane], L.z[lane] + L.W[lane]);
    return p;
  };
  return L;
}
function buildLand(L) {
  const v = new Vox(L.w, L.h, L.d), { H, z: Z, W, x0, x1, cx } = L, stoneAt = rock(COL.stone), deepAt = rock(COL.deep);
  const laneOf = (z) => z < Z[0] ? -1 : z < Z[1] ? 0 : z < Z[2] ? 1 : 2, beyond = L.phone ? L.mx + L.tile * 6 + L.lane + 3 : 1e9;
  const mine = (x) => x < cx, inBase = (x) => x < x0 || x >= x1;
  const wob = (z) => Math.round(Math.sin(z * 0.19) * 1.6 + Math.sin(z * 0.07 + 1) * 1.4);
  const stream = (x, z) => Math.abs(x + 0.5 - cx - wob(z)) < 5.2 - (hash(z >> 1, 3) > 0.6 ? 0.8 : 0);
  for (let z = 0; z < L.d; z++) for (let x = 0; x < L.w; x++) {
    const lane = laneOf(z), top = x > beyond ? Math.round(H[0] - 5 + smooth(x / 9, z / 9, 4) * 7) : lane < 0 ? H[0] + Math.round(Math.max(0, (Z[0] - z) * 0.16 + smooth(x / 13, z / 9, 4) * 7 - 3.5)) : H[lane];
    const g = mine(x) ? COL.grass : COL.grassFoe;
    for (let y = 0; y < top; y++) {
      const under = top - y;
      let c = y < H[2] + 1 ? deepAt(x, y, z) : mixHex(deepAt(x, y, z), stoneAt(x, y, z), Math.min(1, 0.35 + (y - H[2]) / 16));
      if (lane < 2 && under <= 6 + Math.floor(hash(x >> 2, 0, z >> 2, 8) * 3)) c = pal(COL.dirt, x >> 1, y >> 1, z >> 1);
      if ((lane < 2 || x > beyond) && under <= 1) {
        const patch = smooth(x / 7, z / 6, 2);
        c = mixHex(pal(g, x, 0, z), patch > 0.5 ? 11848814 : 5016152, Math.abs(patch - 0.5) * 0.6);
      }
      if (lane === 2 && under <= 1 && x <= beyond) c = pal(COL.cavefloor, x >> 1, y, z >> 1);
      v.put(x, y, z, c, MATTE, 0.04);
    }
  }
  const cliff = (lane, from, to) => {
    const edge = Z[lane + 1], y0 = H[lane + 1], y1 = H[lane];
    for (let y = y0; y < y1; y++) for (let x = from; x < to; x++) {
      const by = y - y0 >> 3, bx = x + (by & 1 ? 4 : 0) >> 3, r = hash(bx, by, lane, 21), roof = lane === 1 && !L.phone;
      let out = r > 0.74 ? 2 : r > 0.5 ? 1 : 0;
      if (roof && y1 - y > 8) out = -Math.round(4 + 4 * smooth(x / 9, y / 7, 33) + (y1 - y > 14 ? -2 : 0));
      if (y1 - y <= 2) out = 0;
      for (let z = edge + Math.min(0, out); z < edge + Math.max(0, out); z++) {
        if (out < 0) v.box(x, y, z, 1, 1, 1, -1);
        else v.put(x, y, z, y1 - y < 7 ? pal(COL.dirt, x >> 1, y >> 1, z) : stoneAt(x, y, z));
      }
      const fall = 1 + Math.floor(hash(x, lane, 5) * 3.4 + (hash(x >> 2, lane, 6) > 0.6 ? 2 : 0));
      if (y1 - y <= fall) v.put(x, y, edge + Math.max(0, out), pal(mine(x) ? COL.grass : COL.grassFoe, x, y, 1), MATTE, 0.08);
    }
  };
  cliff(0, x0, x1);
  cliff(1, x0, x1);
  const vein = (kind, x, y, z, n, s) => {
    for (let k = 0; k < n; k++) {
      const X = x + Math.floor((hash(k, s, 1) - 0.5) * 11), Y = y + Math.floor((hash(k, s, 2) - 0.5) * 9), w = 1 + (hash(k, s, 3) > 0.45), hh = 1 + (hash(k, s, 4) > 0.6);
      for (let a = 0; a < w; a++) for (let b = 0; b < hh; b++) for (let zz = Math.min(L.d - 1, z + 6); zz > z - 14; zz--) if (v.at(X + a, Y + b, zz)) {
        v.put(X + a, Y + b, zz, pick(ORES[kind], hash(k, a, b)), kind === "coal" || kind === "iron" ? METAL : GEM, 0.04);
        break;
      }
    }
  };
  if (!L.phone) {
    for (const [k, x, y, n, s] of [["coal", x0 + 32, H[1] + 7, 6, 1], ["iron", cx - 17, H[1] + 6, 5, 2], ["iron", cx + 24, H[1] + 7, 6, 3], ["gold", x1 - 30, H[1] + 6, 4, 4]]) vein(k, x, y, Z[1], n, s);
    for (const [k, x, y, n, s] of [["iron", x0 + 38, H[2] + 6, 6, 5], ["diamond", cx - 15, H[2] + 7, 5, 6], ["redstone", cx + 20, H[2] + 6, 6, 7], ["iron", x1 - 34, H[2] + 7, 5, 8]]) vein(k, x, y, Z[2], n, s);
  }
  for (let x = x0; x < x1; x++) {
    const a = Z[0] + W[0] * 0.6 + Math.sin(x * 0.11) * 1.4, b = Z[1] + W[1] * 0.6 + Math.sin(x * 0.09 + 2) * 1.2;
    for (let z = Z[0]; z < Z[1]; z++) if (Math.abs(z + 0.5 - a) < 4 + hash(x >> 1, z >> 1, 3) * 2 - 1 && !stream(x, z)) v.put(x, H[0] - 1, z, pal(COL.path, x >> 1, 0, z >> 1));
    for (let z = Z[1]; z < Z[2]; z++) if (Math.abs(z + 0.5 - b) < 5 + hash(x >> 2, z >> 2, 4) * 1.6 - 0.8 && !stream(x, z)) {
      const j = (x + (z >> 2 & 1) * 2 & 3) === 0 || (z & 3) === 0;
      v.put(x, H[1] - 1, z, j ? 11116434 : pal(COL.cobble, x >> 2, 0, z >> 2, 6));
    }
    const t = Math.round(Z[2] + W[2] * 0.56);
    if (x % 6 < 3) for (let z = t - 6; z < t + 6; z++) v.put(x, H[2], z, pal([9068100, 8015929, 9726028], x, 0, z >> 1));
    for (const z of [t - 4, t + 3]) v.put(x, H[2] + 1, z, 12172491, METAL);
  }
  for (let z = 0; z < L.d; z++) for (let x = Math.floor(cx) - 10; x < cx + 10; x++) {
    if (!stream(x, z)) continue;
    const lane = laneOf(z);
    let top = x > beyond ? Math.round(H[0] - 5 + smooth(x / 9, z / 9, 4) * 7) : lane < 0 ? H[0] : H[lane];
    for (let y = top - 2; y < top + 12; y++) if (v.at(x, y, z)) v.box(x, y, z, 1, 1, 1, -1);
    v.put(x, top - 3, z, 4166584, WATER, 0.04);
    v.put(x, top - 2, z, pal([4629956, 3839930, 5747917], x, 0, z), WATER, 0.05);
  }
  for (const lane of [0, 1]) {
    const e = Z[lane + 1];
    for (let x = Math.floor(cx) - 9; x < cx + 9; x++) if (stream(x, e)) for (let y = H[lane + 1] - 2; y < H[lane] - 1; y++) for (let z = e - 1; z < e + 2; z++) v.put(x, y, z, pal([7127256, 5812943, 8835296], x, y >> 1, 0), WATER, 0.05);
  }
  const xb = Math.floor(cx) - 9;
  {
    const z = Math.round(Z[0] + W[0] * 0.6) - 4;
    for (let x = xb - 1; x < cx + 10; x++) for (let k = 0; k < 9; k++) v.put(x, H[0] + (x > xb + 2 && x < cx + 6 ? 1 : 0), z + k, k % 3 === 2 ? 7227957 : pal([11040848, 10120263, 11895897], x >> 3, 0, k));
  }
  {
    const z = Math.round(Z[1] + W[1] * 0.6) - 5;
    for (let x = xb - 1; x < cx + 10; x++) for (let k = 0; k < 11; k++) {
      const up = x > xb + 3 && x < cx + 5 ? 1 : 0;
      v.put(x, H[1] + up, z + k, pal(COL.cobble, x >> 2, 1, k >> 2));
      if (k === 0 || k === 10) v.put(x, H[1] + up + 1, z + k, pal([11906207, 10985107], x >> 1, 2, k));
    }
  }
  growth(L, v, { stream, inBase, mine });
  for (const side of [0, 1]) house(L, v, side);
  return v;
}
function growth(L, v, { stream, mine }) {
  const { H, z: Z, W, x0, x1, cx } = L;
  const crown = (x, y, z, r, h, cols, mat = LEAF) => {
    for (let k = 0; k < 7; k++) {
      const a = hash(x, z, k, 1) * 6.28, q = k ? 0.55 : 0, X = x + Math.cos(a) * r * q, Z1 = z + Math.sin(a) * r * q, Y = y + (k ? (hash(x, z, k, 2) - 0.4) * h * 0.7 : h * 0.1), R = r * (k ? 0.52 + 0.2 * hash(x, z, k, 3) : 0.74), Hh = h * (k ? 0.42 : 0.62);
      v.box(X - R, Y - Hh, Z1 - R, 2 * R, 2 * Hh, 2 * R, (a1, b1, c1) => {
        const ex = Math.abs(a1 + 0.5 - X) / R, ey = Math.abs(b1 + 0.5 - Y) / Hh, ez = Math.abs(c1 + 0.5 - Z1) / R, e = Math.max(ex, ey, ez), two = (ex > 0.72) + (ey > 0.72) + (ez > 0.72);
        if (two > 1 && hash(a1 >> 1, b1 >> 1, c1 >> 1, 7) > 0.3) return null;
        if (e > 0.8 && hash(a1 >> 1, b1 >> 1, c1 >> 1, 8) > 0.72) return null;
        const t = (b1 - y + h) / (2 * h) + (hash(a1 >> 1, b1 >> 1, c1 >> 1, 9) - 0.5) * 0.5;
        return cols[Math.max(0, Math.min(cols.length - 1, Math.floor(t * cols.length)))];
      }, mat, 0.06);
    }
  };
  const tree = (x, z, t, r, h, cols, bark = [8016448, 6964791]) => {
    const g = H[0] + Math.round(Math.max(0, (Z[0] - z) * 0.16));
    v.box(x - 2, g - 2, z - 2, 4, t + h, 4, (a, b, c) => pal(bark, a, b >> 2, c));
    v.box(x - 3, g - 2, z - 3, 6, 3, 6, (a, b, c) => pal(bark, a, b >> 2, c));
    crown(x, g + t + h * 0.6, z, r, h, cols);
  };
  const beyondAt = L.mx + L.tile * 6 + L.lane;
  const OAK = [3964741, 5084489, 6531914, 8831570], BIRCH = [7973694, 9945674, 12047450, 14082682], CHERRY = [13198732, 15043240, 16035519, 16568275], PINE = [2054998, 2780769, 3703146, 5215861], RED = [8202048, 10694730, 12863567, 14379608];
  if (!L.phone) {
    for (const [x, z, t, r, h, c, b] of [
      [x0 - 62, 16, 8, 10, 8, OAK],
      [x0 - 44, 6, 6, 8, 7, BIRCH, [15327955, 14077373]],
      [x0 + 12, 22, 5, 9, 7, CHERRY, [6242887, 7097167]],
      [x0 + 31, 12, 8, 9, 8, OAK],
      [x0 + 41, 27, 3, 5, 5, BIRCH, [15327955, 14077373]],
      [cx + 17, 17, 3, 6, 6, BIRCH, [15327955, 13616822]],
      [x1 - 29, 12, 6, 8, 9, PINE],
      [x1 - 11, 23, 5, 8, 7, RED, [4863296, 4074551]],
      [x1 + 38, 10, 7, 9, 8, PINE],
      [x1 + 62, 16, 8, 10, 8, RED, [4863296, 4074551]]
    ]) tree(Math.round(x), z, t, r, h, c, b);
  }
  if (L.phone) for (const [x, z, r, h, c] of [[beyondAt + 1, 3, 7, 6, OAK], [beyondAt + 1, 90, 8, 6, RED], [x0 + 12, 3, 6, 5, CHERRY], [cx + 16, 3, 6, 5, BIRCH], [x1 + 14, 3, 7, 6, RED], [10, 4, 7, 6, OAK]]) {
    v.box(x - 2, H[0] - 4, z - 2, 4, 14, 4, (a, b, q) => pal([8016448, 6964791], a, b >> 2, q));
    crown(x, H[0] + 12 + h * 0.4, z, r, h, c);
  }
  for (const lane of [0, 1]) for (let x = x0 + 2; x < x1 - 2; x++) for (let z = Z[lane] + 1; z < Z[lane + 1] - 1; z++) {
    const back = (z - Z[lane]) / W[lane], r = hash(x, z, lane, 40), y = H[lane];
    if (stream(x, z) || stream(x - 1, z) || stream(x + 1, z) || v.at(x, y, z)) continue;
    const road = Math.abs(back - 0.6) < 0.25;
    if (road) continue;
    const g = mine(x) ? COL.grass : COL.grassFoe;
    if (r < 0.1) {
      const n = 1 + Math.floor(hash(x, z, 41) * 3);
      for (let k = 0; k < n; k++) v.put(x, y + k, z, pal(g, x, k, z), LEAF, 0.1);
    } else if (r > 0.985) {
      v.put(x, y, z, 6266693, LEAF);
      v.put(x, y + 1, z, 6266693, LEAF);
      const f = pick(mine(x) ? [16774358, 16240980, 15895472, 8369909] : [14833484, 14272488, 15905098], hash(x, z, 42));
      for (const [a, b, c] of [[0, 2, 0], [1, 2, 0], [-1, 2, 0], [0, 2, 1], [0, 3, 0]]) v.put(x + a, y + b, z + c, f, LEAF, 0.05);
    }
  }
  for (let x = x0 + 3; x < x1 - 3; x++) {
    if (stream(x, Z[2] + 2) || L.phone) continue;
    const r = hash(x, 77);
    if (r > 0.93) {
      const n = 2 + Math.floor(hash(x, 78) * 5);
      for (let k = 0; k < n; k++) v.put(x, H[1] - 9 - k, Z[2] - 2, 9136725, MATTE, 0.1);
    } else if (r < 0.07) {
      const n = 2 + Math.floor(hash(x, 79) * 4);
      for (let k = 0; k < n; k++) {
        v.put(x, H[1] - 9 - k, Z[2] - 3, 6775946);
        if (k < n / 2) {
          v.put(x + 1, H[1] - 9 - k, Z[2] - 3, 6118016);
          v.put(x, H[1] - 9 - k, Z[2] - 4, 6118016);
        }
      }
    }
  }
  for (const [x, z, s] of [[x0 + 45, 3, 4], [cx + 13, 4, 3], [x1 - 45, 2, 5], [x0 + 6, 2, 3]]) {
    const X = Math.round(x), y = H[2], zz = Z[2] + z;
    v.box(X, y, zz, 1, s, 1, 13621478);
    v.box(X - 1, y + s, zz - 1, 3, 1, 3, 5884356, GEM);
    v.box(X, y + s + 1, zz, 1, 1, 1, 9430746, GEM);
    v.box(X + 3, y, zz + 1, 1, 2, 1, 13621478);
    v.box(X + 2, y + 2, zz + 1, 3, 1, 1, 5223864, GEM);
  }
}
function house(L, v, side) {
  const { H, z: Z, W, tile, mx } = L, T = tile * 3, X = side ? L.x1 : L.mx, mir = (x, w = 1) => side ? L.x1 + T - (x - L.mx) - w : x;
  const box = (x, y, z, w, h, d, c, m, j) => v.box(mir(x, w), y, z, w, h, d, c, m, j);
  const C = side ? { floor0: [8014416, 7160136, 8672090], floor1: [5722207, 5064534, 6445675], floor2: [4866904, 4208973, 5524579], wall: [7037554, 6182502, 7826814], beam: 3812664, trim: 11807555, light: 16757850, joint: 2958898 } : { floor0: [13080160, 12224851, 13804396], floor1: [14734266, 13944491, 15392713], floor2: [12160892, 11239792, 12885129], wall: [15853263, 15260867, 16248539], beam: 8213048, trim: 3112902, light: 16767370, joint: 9071186 };
  const x0 = mx;
  for (const c of [0, 1, 2]) {
    const F = [C.floor0, C.floor1, C.floor2][c], y = H[c] - 1;
    for (let q = 0; q < 3; q++) box(x0 + q * tile, y, Z[c], tile, 1, W[c], (x, _, z) => {
      const a = (side ? L.x1 + T - 1 - x : x - x0) % tile, b = z - Z[c];
      if (a === 0 || a === tile - 1 || b === 0 || b === W[c] - 1) return C.joint;
      return c === 0 ? pal(F, 0, 0, z >> 2, q) : pal(F, a >> 2, 0, b >> 2, q + c * 7);
    });
    box(0, y, Z[c], x0, 1, W[c], (x, _, z) => pal(F, x >> 2, 1, z >> 2));
  }
  posts();
  if (L.phone) return;
  for (const c of [0, 1]) {
    box(0, H[c] - 4, Z[c + 1], x0 + T, 3, 1, C.beam);
    box(0, H[c] - 1, Z[c + 1], x0 + T, 1, 1, mixHex(C.beam, 16777215, 0.15));
  }
  for (const c of [0, 1]) {
    const y = H[c + 1], h = H[c] - y, z = Z[c + 1];
    box(0, y, z - 1, x0 + T, h, 1, (x, b) => side || c === 1 ? (b - y) % 4 === 0 || (x + (b - y >> 2) % 2 * 3) % 7 === 0 ? mixHex(C.wall[0], 0, 0.28) : pal(C.wall, x >> 2, b >> 2, 1) : pal(C.wall, x >> 1, b >> 1, 1));
    for (let q = 0; q <= 3; q++) box(x0 + q * tile - 1, y, z - 1, 2, h, 2, C.beam);
    box(0, y, z - 1, x0 + T, 1, 2, C.beam);
    for (let q = 0; q < 3; q++) {
      const wx = x0 + q * tile + 6, wy = y + (c ? 6 : 5), lit = (q + c) % 2 === 0;
      box(wx - 1, wy - 1, z - 1, tile - 10, 8, 1, C.beam);
      box(wx, wy, z - 1, tile - 12, 6, 1, lit ? C.light : side ? 2366764 : 8370646, lit ? GLOW : METAL, 0.03);
      if (!side) {
        box(wx + 2, wy, z - 1, 1, 6, 1, C.beam);
        box(wx, wy + 3, z - 1, tile - 12, 1, 1, C.beam);
      } else for (let k = 1; k < tile - 12; k += 2) box(wx + k, wy, z - 1, 1, 6, 1, 2038054, METAL);
    }
  }
  function posts() {
    if (!side) {
      for (let k = 0; k < x0 + T; k += 6) box(k, H[0], Z[0], 2, 6, 2, C.beam);
      box(0, H[0] + 4, Z[0], x0 + T, 1, 2, 9659455);
      box(0, H[0] + 2, Z[0], x0 + T, 1, 1, 9659455);
    } else for (let k = 0; k < x0 + T; k += 4) {
      const s = 5 + (hash(k, 3) * 5 | 0);
      box(k, H[0], Z[0], 3, s, 2, (x, y, z) => pal([4930630, 5916754, 4338752], x, y >> 1, z));
      box(k + 1, H[0] + s, Z[0], 1, 2, 1, 15129800);
    }
    for (const c of [0, 1, 2]) for (const z of [Z[c] + 1, Z[c] + W[c] - 3]) {
      const h = L.phone ? 5 : c === 0 ? 10 : 9;
      if (z > Z[c] + 2) {
        box(x0 + T, H[c], z, 2, 4, 2, C.beam);
        box(x0 + T, H[c] + 4, z, 2, 1, 2, C.trim, CLOTH);
        continue;
      }
      box(x0 + T, H[c], z, 2, h, 2, C.beam);
      box(x0 + T, H[c] + h, z, 2, 1, 2, C.trim, CLOTH);
    }
  }
}

// frontend/src/table/games/minecraft/scene/light.js
var Q = 4;
var RAYS = (() => {
  const n = 40, out = [], g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y);
    out.push([Math.cos(g * i) * r, y, Math.sin(g * i) * r]);
  }
  return out;
})();
function bake(grid, min, sky, torches) {
  const { w, h, d, solid, alb } = grid, wd = w * d, N = w * h * d, out = new Float32Array(N * 4), sunny = new Float32Array(N);
  const march = (x, y, z, D, max) => {
    let px = x + 0.5, py = y + 0.5, pz = z + 0.5;
    for (let k = 0; k < max; k++) {
      px += D[0];
      py += D[1];
      pz += D[2];
      if (px < 0 || pz < 0 || py < 0 || px >= w || pz >= d || py >= h) return -1;
      const i = (px | 0) + w * ((pz | 0) + d * (py | 0));
      if (solid[i]) {
        march.prev = i;
        return i;
      }
    }
    return -1;
  };
  const S = sky.sunDir;
  for (let i = 0; i < N; i++) if (!solid[i]) {
    const x = i % w, z = (i / w | 0) % d, y = i / wd | 0;
    sunny[i] = march(x, y, z, S, 90) < 0 ? 1 : 0;
  }
  const near = (i, D) => i - Math.sign(Math.round(D[0])) - w * Math.sign(Math.round(D[2])) - wd * Math.sign(Math.round(D[1]));
  for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) {
    const i = x + w * (z + d * y);
    if (solid[i]) continue;
    let r = 0, g = 0, b = 0;
    for (const D of RAYS) {
      const hit = march(x, y, z, D, 26);
      if (hit < 0) {
        const t = Math.max(0, D[1]), k2 = D[1] < -0.05 ? sky.ground : null;
        for (let c = 0; c < 3; c++) {
          const L = k2 ? k2[c] * 0.8 : sky.skySide[c] * (1 - t) + sky.skyUp[c] * t;
          if (c === 0) r += L;
          else if (c === 1) g += L;
          else b += L;
        }
      } else {
        const j = near(hit, D), sun = j >= 0 && j < N && !solid[j] ? sunny[j] : 0, up = 0.35 + 0.65 * Math.max(0, S[1]);
        for (let c = 0; c < 3; c++) {
          const L = alb[hit * 3 + c] * (sun * sky.sunCol[c] * up * 0.55 + sky.skyUp[c] * 0.22);
          if (c === 0) r += L;
          else if (c === 1) g += L;
          else b += L;
        }
      }
    }
    const k = 1 / RAYS.length;
    out[i * 4] = r * k;
    out[i * 4 + 1] = g * k;
    out[i * 4 + 2] = b * k;
    if (torches.length) {
      let F = 0, V = 0;
      const wx = min[0] + (x + 0.5) / Q, wy = min[1] + (y + 0.5) / Q, wz = min[2] + (z + 0.5) / Q;
      for (const t of torches) {
        const dx = t[0] - wx, dy = t[1] - wy, dz = t[2] - wz, r2 = dx * dx + dy * dy + dz * dz;
        if (r2 > t[3] * t[3]) continue;
        let f = 1 - r2 / (t[3] * t[3]);
        f = f * f / (0.25 + r2 * 0.55);
        F += f;
        const len = Math.sqrt(r2) * Q, n = Math.max(1, Math.ceil(len));
        let ok = 1;
        for (let k2 = 1; k2 < n - 1; k2++) {
          const a = k2 / n, q = (x + 0.5 + dx * Q * a | 0) + w * ((z + 0.5 + dz * Q * a | 0) + d * (y + 0.5 + dy * Q * a | 0));
          if (solid[q]) {
            ok = 0;
            break;
          }
        }
        V += f * ok;
      }
      out[i * 4 + 3] = F > 0 ? V / F : 0;
    }
  }
  for (let i = 0; i < N; i++) if (solid[i]) {
    const x = i % w, z = (i / w | 0) % d, y = i / wd | 0;
    let n = 0, s = [0, 0, 0, 0];
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
      const X = x + a, Y = y + b, Z = z + c;
      if (X < 0 || Y < 0 || Z < 0 || X >= w || Y >= h || Z >= d) continue;
      const j = X + w * (Z + d * Y);
      if (solid[j]) continue;
      n++;
      for (let q = 0; q < 4; q++) s[q] += out[j * 4 + q];
    }
    if (n) for (let q = 0; q < 4; q++) out[i * 4 + q] = s[q] / n;
  }
  return { w, h, d, out };
}
var LIN = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
function gridOf(v) {
  const w = Math.ceil(v.w / Q), h = Math.ceil(v.h / Q), d = Math.ceil(v.d / Q), solid = new Uint8Array(w * h * d), alb = new Float32Array(w * h * d * 3), cnt = new Uint16Array(w * h * d);
  for (let y = 0, i = 0; y < v.h; y++) for (let z = 0; z < v.d; z++) for (let x = 0; x < v.w; x++, i++) {
    const c = v.c[i];
    if (!c) continue;
    const j = (x >> 2) + w * ((z >> 2) + d * (y >> 2));
    cnt[j]++;
    alb[j * 3] += LIN[c >> 16 & 255];
    alb[j * 3 + 1] += LIN[c >> 8 & 255];
    alb[j * 3 + 2] += LIN[c & 255];
  }
  for (let j = 0; j < cnt.length; j++) if (cnt[j]) {
    solid[j] = cnt[j] > 26 ? 1 : 0;
    for (let k = 0; k < 3; k++) alb[j * 3 + k] /= cnt[j];
  }
  return { w, h, d, solid, alb };
}

// frontend/src/table/games/minecraft/scene/light.worker.js
var land = null;
self.onmessage = ({ data }) => {
  if (data.is === "land") {
    const L = layoutOf(data.phone), v = buildLand(L), mesh = meshOf(v, data.phone ? [0, 3] : [3, 5]);
    land = { grid: gridOf(v), min: [0, -L.floor / U, -L.back / U] };
    const faces = mesh.data.slice();
    self.postMessage({ is: "land", mesh: { data: faces, quads: mesh.quads }, min: land.min, size: [land.grid.w / Q, land.grid.h / Q, land.grid.d / Q] }, [faces.buffer]);
  } else if (data.is === "light" && land) {
    const g = { ...land.grid, solid: land.grid.solid.slice(), alb: land.grid.alb.slice() };
    for (const { lo, hi } of data.solid) {
      const a = lo.map((v, i) => Math.floor((v - land.min[i]) * Q + 0.3)), b = hi.map((v, i) => Math.ceil((v - land.min[i]) * Q - 0.3));
      for (let y = a[1]; y < b[1]; y++) for (let z = a[2]; z < b[2]; z++) for (let x = a[0]; x < b[0]; x++) {
        if (x < 0 || y < 0 || z < 0 || x >= g.w || y >= g.h || z >= g.d) continue;
        const j = x + g.w * (z + g.d * y);
        g.solid[j] = 1;
        g.alb.set([0.4, 0.36, 0.32], j * 3);
      }
    }
    const light = bake(g, land.min, data.sky, data.torches);
    self.postMessage({ is: "light", light }, [light.out.buffer]);
  }
};
