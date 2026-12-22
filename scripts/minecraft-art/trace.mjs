/**
 * A small voxel renderer: boxes in, a picture out.
 *
 * Every face of a box is a sheet of texels, and light is worked out once for each texel that is seen (sun with its
 * shadow, open sky, lamps, a little bounce), so a picture is crisp, without noise, and has real shadows.
 *
 * Space: x to the right, y up, z away from the eye. The eye looks along +z from above (`pitch`); `yaw` turns the model
 * round its foot, positive to the picture's right. A box is made by `Model.box`; see `models.mjs`.
 */

const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const shown = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const colours = new Map();
export function rgb(hex) {
  let c = colours.get(hex);
  if (!c) {
    const n = parseInt(hex.slice(1), 16);
    colours.set(hex, (c = [linear(((n >> 16) & 255) / 255), linear(((n >> 8) & 255) / 255), linear((n & 255) / 255)]));
  }
  return c;
}
const hash = (a, b, c, d = 0) => {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647 + d * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const noise = hash;

const mul = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const times = (a, b) => {
  const o = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
  return o;
};
const flip = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const ONE = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const turned = (x, y, z) => {
  const [a, b, c] = [x, y, z].map((d) => (d * Math.PI) / 180);
  const X = [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Y = [Math.cos(b), 0, Math.sin(b), 0, 1, 0, -Math.sin(b), 0, Math.cos(b)];
  const Z = [Math.cos(c), -Math.sin(c), 0, Math.sin(c), Math.cos(c), 0, 0, 0, 1];
  return times(Z, times(Y, X));
};

export class Model {
  boxes = [];
  lamps = [];
  #m = ONE;
  #o = [0, 0, 0];

  /** What `make` adds is turned by these degrees round the point `at`. */
  turn({ x = 0, y = 0, z = 0, at = [0, 0, 0] }, make) {
    const [m, o] = [this.#m, this.#o];
    const r = turned(x, y, z);
    const back = mul(r, at);
    const off = [at[0] - back[0], at[1] - back[1], at[2] - back[2]];
    const moved = mul(m, off);
    this.#m = times(m, r);
    this.#o = [o[0] + moved[0], o[1] + moved[1], o[2] + moved[2]];
    make();
    [this.#m, this.#o] = [m, o];
    return this;
  }

  move(x, y, z, make) {
    const o = this.#o;
    const d = mul(this.#m, [x, y, z]);
    this.#o = [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
    make();
    this.#o = o;
    return this;
  }

  /**
   * A box from its left lower near corner. `c` is its colour, or a function (face, u, v, w, h) -> colour or null (a hole).
   * `o`: { front, back, left, right, top, bottom } paint for one face: a colour, or rows of letters with `pal`;
   * `grain` how much its texels differ (0.07), `t` the size of a texel (1), `glow` light of its own (0), `cave` no sun.
   */
  box(x, y, z, w, h, d, c, o = {}) {
    this.boxes.push({ x, y, z, w, h, d, c, o, t: o.t ?? 1, grain: o.grain ?? 0.07, glow: o.glow ?? 0, m: this.#m, i: flip(this.#m), at: this.#o, n: this.boxes.length });
    return this;
  }

  /** A box round a middle: x and z are its centre, y its foot. */
  put(x, y, z, w, h, d, c, o) {
    return this.box(x - w / 2, y, z - d / 2, w, h, d, c, o);
  }

  lamp(x, y, z, colour, power) {
    const p = mul(this.#m, [x, y, z]);
    this.lamps.push({ at: [p[0] + this.#o[0], p[1] + this.#o[1], p[2] + this.#o[2]], c: rgb(colour).map((v) => v * power) });
    return this;
  }
}

const FACES = ['left', 'right', 'bottom', 'top', 'front', 'back'];

function paint(b, face, u, v, w, h) {
  const name = FACES[face];
  let c = b.o[name] ?? (face >= 4 || face < 2 ? b.o.sides : undefined) ?? b.c;
  if (Array.isArray(c)) { // rows of letters, drawn over the whole face
    const row = c[Math.min(c.length - 1, Math.floor(((h - 1 - v + 0.5) / h) * c.length))];
    const letter = row[Math.min(row.length - 1, Math.floor(((u + 0.5) / w) * row.length))];
    c = letter === '.' || letter === ' ' ? (typeof b.c === 'function' ? b.c(name, u, v, w, h) : b.c) : b.o.pal?.[letter] ?? b.c;
  }
  if (typeof c === 'function') c = c(name, u, v, w, h);
  return c;
}

export function render(model, { yaw = 0, pitch = 22, px = 8, pad = 1, view = null, light, spp = 3, rays = 40, far = Infinity }) {
  const boxes = model.boxes;
  // turning the eye round the model is turning the model the other way
  const ya = (yaw * Math.PI) / 180;
  const pa = (pitch * Math.PI) / 180;
  const right = [Math.cos(ya), 0, Math.sin(ya)];
  const level = [-Math.sin(ya), 0, Math.cos(ya)];
  const dir = [level[0] * Math.cos(pa), -Math.sin(pa), level[2] * Math.cos(pa)];
  const up = [level[0] * Math.sin(pa), Math.cos(pa), level[2] * Math.sin(pa)];
  const world = (v) => [right[0] * v[0] + level[0] * v[2], v[1], right[2] * v[0] + level[2] * v[2]]; // from the picture's space
  const sun = light.sun ? world(unit(light.sun.from)) : null;

  let [x0, y0, x1, y1] = view ?? [Infinity, Infinity, -Infinity, -Infinity];
  for (const b of boxes) {
    b.near = [Infinity, Infinity, Infinity];
    b.away = [-Infinity, -Infinity, -Infinity];
    for (let k = 0; k < 8; k++) {
      const p = mul(b.m, [b.x + (k & 1 ? b.w : 0), b.y + (k & 2 ? b.h : 0), b.z + (k & 4 ? b.d : 0)]);
      for (let a = 0; a < 3; a++) {
        p[a] += b.at[a];
        b.near[a] = Math.min(b.near[a], p[a]);
        b.away[a] = Math.max(b.away[a], p[a]);
      }
      if (view) continue;
      const sx = p[0] * right[0] + p[2] * right[2];
      const sy = p[0] * up[0] + p[1] * up[1] + p[2] * up[2];
      x0 = Math.min(x0, sx - pad); x1 = Math.max(x1, sx + pad);
      y0 = Math.min(y0, sy - pad); y1 = Math.max(y1, sy + pad);
    }
  }
  const find = finder(boxes);
  const W = Math.round((x1 - x0) * px);
  const H = Math.round((y1 - y0) * px);
  const lit = new Map();

  /** The colour of the texel that was hit, light and all; null: a hole. */
  const texel = (hit) => {
    const { b, face } = hit;
    const t = b.t;
    const [ua, va] = face < 2 ? [2, 1] : face < 4 ? [0, 2] : [0, 1];
    const size = [b.w, b.h, b.d];
    const lo = [b.x, b.y, b.z];
    const uw = Math.max(1, Math.round(size[ua] / t));
    const vh = Math.max(1, Math.round(size[va] / t));
    const u = Math.min(uw - 1, Math.max(0, Math.floor(((hit.p[ua] - lo[ua]) / size[ua]) * uw)));
    const v = Math.min(vh - 1, Math.max(0, Math.floor(((hit.p[va] - lo[va]) / size[va]) * vh)));
    const key = ((b.n * 6 + face) * 1024 + u) * 1024 + v;
    let got = lit.get(key);
    if (got !== undefined) return got;
    const name = paint(b, face, face === 0 || face === 5 ? uw - 1 - u : u, v, uw, vh); // seen the right way round from outside
    if (name === null) {
      lit.set(key, null);
      return null;
    }
    const base = rgb(name);
    const g = 1 + (hash(b.n, face * 512 + u, v) - 0.5) * 2 * b.grain;
    const here = [0, 0, 0];
    here[ua] = lo[ua] + ((u + 0.5) / uw) * size[ua];
    here[va] = lo[va] + ((v + 0.5) / vh) * size[va];
    const axis = face >> 1;
    here[axis] = lo[axis] + (face & 1 ? size[axis] + 0.02 : -0.02);
    const n0 = [0, 0, 0];
    n0[axis] = face & 1 ? 1 : -1;
    const p = mul(b.m, here).map((q, i) => q + b.at[i]);
    const n = mul(b.m, n0);
    const sum = [0, 0, 0];
    if (sun && !b.o.cave) {
      const facing = n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2];
      if (facing > 0) {
        let open = 0;
        const tries = light.sun.soft ? 6 : 1;
        for (let i = 0; i < tries; i++) {
          const s = light.sun.soft ? unit(sun.map((q, a) => q + (hash(i, a, 7) - 0.5) * light.sun.soft)) : sun;
          if (!find(p, s, 400)) open += 1 / tries;
        }
        for (let i = 0; i < 3; i++) sum[i] += light.sun.c[i] * facing * open;
      }
    }
    const [tx, ty] = basis(n);
    for (let i = 0; i < rays; i++) { // the open sky, evenly over the half round the texel
      const r1 = (i + 0.5) / rays;
      const r2 = (i * 0.61803398875 + hash(b.n, u, v, face) * 0.13) % 1;
      const s = Math.sqrt(r1);
      const a = 2 * Math.PI * r2;
      const [q, w, e] = [s * Math.cos(a), s * Math.sin(a), Math.sqrt(1 - r1)];
      const d = [tx[0] * q + ty[0] * w + n[0] * e, tx[1] * q + ty[1] * w + n[1] * e, tx[2] * q + ty[2] * w + n[2] * e];
      const stop = find(p, d, light.reach ?? 60);
      const sky = b.o.cave ? light.cave ?? light.sky : light.sky;
      const c = stop ? (stop.b.glow ? glowOf(stop.b) : light.bounce) : d[1] >= 0 ? mix(light.level, sky, Math.min(1, d[1] * 1.4)) : light.ground;
      for (let k = 0; k < 3; k++) sum[k] += c[k] / rays;
    }
    for (const lamp of model.lamps) {
      if (light.lamps === false) break;
      const d = [lamp.at[0] - p[0], lamp.at[1] - p[1], lamp.at[2] - p[2]];
      const len = Math.hypot(...d);
      const s = d.map((q) => q / len);
      const facing = (n[0] * s[0] + n[1] * s[1] + n[2] * s[2]) * 0.8 + 0.2;
      if (facing <= 0) continue;
      const block = find(p, s, len - 2);
      if (block && !block.b.glow) continue;
      const fall = 1 / (1 + (len / (light.lampReach ?? 14)) ** 2);
      for (let k = 0; k < 3; k++) sum[k] += lamp.c[k] * facing * fall;
    }
    got = [0, 1, 2].map((k) => base[k] * g * (sum[k] + b.glow));
    lit.set(key, got);
    return got;
  };

  const data = new Uint8ClampedArray(W * H * 4);
  const start = -900;
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      let r = 0, g = 0, l = 0, a = 0;
      for (let s = 0; s < spp * spp; s++) {
        const sx = x0 + (i + ((s % spp) + 0.5) / spp) / px;
        const sy = y1 - (j + (Math.floor(s / spp) + 0.5) / spp) / px;
        const from = [right[0] * sx + up[0] * sy + dir[0] * start, up[1] * sy + dir[1] * start, right[2] * sx + up[2] * sy + dir[2] * start];
        for (let again = 0; again < 6; again++) {
          const hit = find(from, dir, 3000);
          if (!hit || hit.t + start > far) break;
          const c = texel(hit);
          if (c) {
            r += c[0]; g += c[1]; l += c[2]; a++;
            break;
          }
          for (let k = 0; k < 3; k++) from[k] += dir[k] * (hit.t + 0.05); // through a hole
        }
      }
      if (!a) continue;
      const at = (j * W + i) * 4;
      const e = light.exposure ?? 1;
      data[at] = tone((r / a) * e) * 255;
      data[at + 1] = tone((g / a) * e) * 255;
      data[at + 2] = tone((l / a) * e) * 255;
      data[at + 3] = (a / (spp * spp)) * 255;
    }
  }
  return { width: W, height: H, data, units: { w: x1 - x0, h: y1 - y0, x: -x0, y: -y0 } };
}

const tone = (v) => shown(v < 0.7 ? v : 0.7 + (1 - Math.exp(-(v - 0.7) / 0.5)) * 0.3); // bright things keep their colour
const glowOf = (b) => rgb(typeof b.c === 'string' ? b.c : '#ffcc77').map((v) => v * b.glow * 1.2);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const unit = (v) => {
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
};
const basis = (n) => {
  const a = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const t = unit([n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]);
  return [t, [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]]];
};

/** The first box along a ray: over all of them when they are few, through a grid of cells when they are many. */
function finder(boxes) {
  const meet = (b, from, dir, best) => {
    const o0 = from[0] - b.at[0], o1 = from[1] - b.at[1], o2 = from[2] - b.at[2];
    const m = b.i;
    let ox, oy, oz, dx, dy, dz;
    if (b.m === ONE) {
      ox = o0; oy = o1; oz = o2; dx = dir[0]; dy = dir[1]; dz = dir[2];
    } else {
      ox = m[0] * o0 + m[1] * o1 + m[2] * o2; oy = m[3] * o0 + m[4] * o1 + m[5] * o2; oz = m[6] * o0 + m[7] * o1 + m[8] * o2;
      dx = m[0] * dir[0] + m[1] * dir[1] + m[2] * dir[2]; dy = m[3] * dir[0] + m[4] * dir[1] + m[5] * dir[2]; dz = m[6] * dir[0] + m[7] * dir[1] + m[8] * dir[2];
    }
    let near = -Infinity, away = Infinity, face = 0;
    const axis = (o, d, lo, size, f) => {
      if (Math.abs(d) < 1e-9) return o > lo && o < lo + size;
      let a = (lo - o) / d, z = (lo + size - o) / d, ff = f;
      if (a > z) { const s = a; a = z; z = s; ff = f + 1; }
      if (a > near) { near = a; face = ff; }
      if (z < away) away = z;
      return true;
    };
    if (!axis(ox, dx, b.x, b.w, 0) || !axis(oy, dy, b.y, b.h, 2) || !axis(oz, dz, b.z, b.d, 4)) return null;
    if (near > away || near < 1e-6 || near >= best) return null;
    return { t: near, face, b, p: [ox + dx * near, oy + dy * near, oz + dz * near] };
  };
  if (boxes.length < 70) {
    return (from, dir, reach) => {
      let best = null;
      for (const b of boxes) best = meet(b, from, dir, best ? best.t : reach) ?? best;
      return best;
    };
  }
  const CELL = 16;
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const b of boxes) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], b.near[a] - 0.01); hi[a] = Math.max(hi[a], b.away[a] + 0.01); }
  const n = lo.map((l, a) => Math.ceil((hi[a] - l) / CELL) + 1);
  const cells = new Map();
  for (const b of boxes) {
    const f = b.near.map((v, a) => Math.floor((v - lo[a]) / CELL)), t = b.away.map((v, a) => Math.floor((v - lo[a]) / CELL));
    for (let x = f[0]; x <= t[0]; x++) for (let y = f[1]; y <= t[1]; y++) for (let z = f[2]; z <= t[2]; z++) {
      const k = (x * n[1] + y) * n[2] + z;
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k).push(b);
    }
  }
  return (from, dir, reach) => {
    let t0 = 0, t1 = reach;
    for (let a = 0; a < 3; a++) {
      if (Math.abs(dir[a]) < 1e-9) { if (from[a] < lo[a] || from[a] > hi[a]) return null; continue; }
      const p = (lo[a] - from[a]) / dir[a], q = (hi[a] - from[a]) / dir[a];
      t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q));
    }
    if (t0 > t1) return null;
    const at = from.map((v, a) => v + dir[a] * (t0 + 1e-4));
    const c = at.map((v, a) => Math.min(n[a] - 1, Math.max(0, Math.floor((v - lo[a]) / CELL))));
    const step = dir.map((d) => (d > 0 ? 1 : -1));
    const inc = dir.map((d) => (Math.abs(d) < 1e-9 ? Infinity : CELL / Math.abs(d)));
    const next = dir.map((d, a) => (Math.abs(d) < 1e-9 ? Infinity : t0 + (lo[a] + (c[a] + (d > 0 ? 1 : 0)) * CELL - at[a]) / d));
    let best = null;
    for (let guard = 0; guard < 600; guard++) {
      const list = cells.get((c[0] * n[1] + c[1]) * n[2] + c[2]);
      if (list) for (const b of list) best = meet(b, from, dir, best ? best.t : reach) ?? best;
      const a = next[0] < next[1] ? (next[0] < next[2] ? 0 : 2) : next[1] < next[2] ? 1 : 2;
      if (best && best.t <= next[a]) return best;
      if (next[a] > t1) return best;
      c[a] += step[a];
      if (c[a] < 0 || c[a] >= n[a]) return best;
      next[a] += inc[a];
    }
    return best;
  };
}
