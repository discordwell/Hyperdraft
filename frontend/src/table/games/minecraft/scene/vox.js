// ── voxels ─────────────────────────────────────────────────────────────────
// A model is a grid of coloured cells, sixteen to a block, turned into faces with soft corners (ambient occlusion).
export const MATTE = 1, LEAF = 2, METAL = 3, WATER = 4, GEM = 5, GLOW = 6, EYE = 7, FIRE = 8, CLOTH = 9;
export const hash = (x, y = 0, z = 0, s = 0) => {
  let h = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 1274126177, 2246822519) ^ Math.imul(z + 97, 3266489917) ^ Math.imul(s + 13, 2654435761);
  h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const smooth = (x, z, s = 0) => { // value noise
  const X = Math.floor(x), Z = Math.floor(z), f = x - X, g = z - Z, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(X, 0, Z, s) * (1 - u) + hash(X + 1, 0, Z, s) * u) * (1 - v) + (hash(X, 0, Z + 1, s) * (1 - u) + hash(X + 1, 0, Z + 1, s) * u) * v;
};
export const pick = (list, r) => list[Math.min(list.length - 1, Math.floor(r * list.length))];
export const mixHex = (a, b, t) => {
  const f = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (f(16) << 16) | (f(8) << 8) | f(0);
};

export class Vox {
  constructor(w, h, d) { this.w = w; this.h = h; this.d = d; this.c = new Uint32Array(w * h * d); }
  at(x, y, z) { return x < 0 || y < 0 || z < 0 || x >= this.w || y >= this.h || z >= this.d ? 0 : this.c[x + this.w * (z + this.d * y)]; }
  put(x, y, z, hex, mat = MATTE, j = 0.05) {
    if (x < 0 || y < 0 || z < 0 || x >= this.w || y >= this.h || z >= this.d) return this;
    const k = 1 + j * (hash(x, y, z, 5) * 2 - 1), f = (s) => Math.max(0, Math.min(255, Math.round(((hex >> s) & 255) * k)));
    this.c[x + this.w * (z + this.d * y)] = ((mat << 24) | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
    return this;
  }
  /** Fill a box. `col` is a colour, or (x,y,z) => colour, null to leave the cell, or -1 to empty it. */
  box(x, y, z, w, h, d, col, mat = MATTE, j = 0.05) {
    x |= 0; y |= 0; z |= 0;
    for (let b = y; b < y + h; b++) for (let c = z; c < z + d; c++) for (let a = x; a < x + w; a++) {
      const v = typeof col === 'function' ? col(a, b, c) : col;
      if (v === null || v === undefined) continue;
      if (v === -1) { if (this.at(a, b, c)) this.c[a + this.w * (c + this.d * b)] = 0; } else this.put(a, b, c, v, mat, j);
    }
    return this;
  }
  cut(x, y, z, w, h, d) { return this.box(x, y, z, w, h, d, -1); }
  /** Repaint filled cells only. */
  paint(x, y, z, w, h, d, col, mat = MATTE, j = 0.05) {
    return this.box(x, y, z, w, h, d, (a, b, c) => (this.at(a, b, c) ? (typeof col === 'function' ? col(a, b, c) : col) : null), mat, j);
  }
  ball(cx, cy, cz, rx, ry, rz, col, mat = MATTE, j = 0.05, rough = 0) {
    return this.box(Math.floor(cx - rx), Math.floor(cy - ry), Math.floor(cz - rz), Math.ceil(2 * rx) + 1, Math.ceil(2 * ry) + 1, Math.ceil(2 * rz) + 1, (x, y, z) => {
      const q = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 + ((z + 0.5 - cz) / rz) ** 2;
      return q < 1 - rough * hash(x, y, z, 9) ? (typeof col === 'function' ? col(x, y, z) : col) : null;
    }, mat, j);
  }
}

const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
// For each face its four corners, in turning order seen from outside, as offsets of the cell.
const QUADS = [
  [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]],
  [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
  [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]],
];
/** Faces of a model: 12 bytes a corner (x,y,z,normal+ao as int16; r,g,b,material). `hide` lists faces never seen. */
export function meshOf(v, hide = []) {
  const { w, h, d, c } = v, wd = w * d;
  let cap = 4096, n = 0, buf = new ArrayBuffer(cap * 48), I = new Int16Array(buf), B = new Uint8Array(buf);
  const step = [1, -1, wd, -wd, w, -w];
  const full = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= w || y >= h || z >= d ? 0 : c[x + w * (z + d * y)] ? 1 : 0);
  const lims = [w - 1, 0, h - 1, 0, d - 1, 0];
  for (let y = 0, i = 0; y < h; y++) for (let z = 0; z < d; z++) for (let x = 0; x < w; x++, i++) {
    const col = c[i];
    if (!col) continue;
    const p = [x, x, y, y, z, z];
    for (let f = 0; f < 6; f++) {
      if (hide.includes(f)) continue;
      if (p[f] !== lims[f] && c[i + step[f]]) continue;
      if (n === cap) { cap *= 2; const nb = new ArrayBuffer(cap * 48); new Uint8Array(nb).set(B); buf = nb; I = new Int16Array(buf); B = new Uint8Array(buf); }
      const D = DIRS[f], ax = f >> 1, u = ax === 0 ? 1 : 0, t = ax === 2 ? 1 : 2, ao = [0, 0, 0, 0];
      for (let k = 0; k < 4; k++) {
        const q = QUADS[f][k], o = [x + D[0], y + D[1], z + D[2]], su = q[u] ? 1 : -1, st = q[t] ? 1 : -1;
        const a = o.slice(), b = o.slice(), e = o.slice(); a[u] += su; b[t] += st; e[u] += su; e[t] += st;
        const s1 = full(a[0], a[1], a[2]), s2 = full(b[0], b[1], b[2]);
        ao[k] = s1 && s2 ? 0 : 3 - s1 - s2 - full(e[0], e[1], e[2]);
      }
      const turn = ao[0] + ao[2] < ao[1] + ao[3] ? 1 : 0;
      for (let k = 0; k < 4; k++) {
        const kk = (k + turn) & 3, q = QUADS[f][kk], o = n * 4 + k, s = o * 6, b = o * 12 + 8;
        I[s] = x + q[0]; I[s + 1] = y + q[1]; I[s + 2] = z + q[2]; I[s + 3] = f | (ao[kk] << 3);
        B[b] = (col >> 16) & 255; B[b + 1] = (col >> 8) & 255; B[b + 2] = col & 255; B[b + 3] = col >>> 24;
      }
      n++;
    }
  }
  return { data: B.subarray(0, n * 48), quads: n };
}

// ── small matrices (column major) ───────────────────────────────────────────
export const mat = {
  id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  move: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  scale: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
  ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
  rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
  all: (...m) => m.reduce((a, b) => mat.mul(a, b)),
  apply: (m, p) => { const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [0, 1, 2].map((r) => (m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]) / w); },
};

export const U = 16; // cells to a block
/** A colour as light: out of the screen's curve. */
export const lin = (hex) => [16, 8, 0].map((s) => (((hex >> s) & 255) / 255) ** 2.2);
export const pal = (list, x, y, z, s = 0) => list[Math.floor(hash(x, y, z, s) * list.length)];
