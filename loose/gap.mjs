// ../../wt/minecraft/frontend/src/table/games/minecraft/scene/vox.js
var MATTE = 1;
var LEAF = 2;
var METAL = 3;
var GEM = 5;
var GLOW = 6;
var EYE = 7;
var FIRE = 8;
var CLOTH = 9;
var hash = (x, y = 0, z = 0, s = 0) => {
  let h = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 1274126177, 2246822519) ^ Math.imul(z + 97, 3266489917) ^ Math.imul(s + 13, 2654435761);
  h = Math.imul(h ^ h >>> 15, 2246822519);
  h = Math.imul(h ^ h >>> 13, 3266489917);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
};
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
  put(x, y, z, hex, mat2 = MATTE, j = 0.05) {
    if (x < 0 || y < 0 || z < 0 || x >= this.w || y >= this.h || z >= this.d) return this;
    const k = 1 + j * (hash(x, y, z, 5) * 2 - 1), f = (s) => Math.max(0, Math.min(255, Math.round((hex >> s & 255) * k)));
    this.c[x + this.w * (z + this.d * y)] = (mat2 << 24 | f(16) << 16 | f(8) << 8 | f(0)) >>> 0;
    return this;
  }
  /** Fill a box. `col` is a colour, or (x,y,z) => colour, null to leave the cell, or -1 to empty it. */
  box(x, y, z, w, h, d, col, mat2 = MATTE, j = 0.05) {
    x |= 0;
    y |= 0;
    z |= 0;
    for (let b = y; b < y + h; b++) for (let c = z; c < z + d; c++) for (let a = x; a < x + w; a++) {
      const v = typeof col === "function" ? col(a, b, c) : col;
      if (v === null || v === void 0) continue;
      if (v === -1) {
        if (this.at(a, b, c)) this.c[a + this.w * (c + this.d * b)] = 0;
      } else this.put(a, b, c, v, mat2, j);
    }
    return this;
  }
  cut(x, y, z, w, h, d) {
    return this.box(x, y, z, w, h, d, -1);
  }
  /** Repaint filled cells only. */
  paint(x, y, z, w, h, d, col, mat2 = MATTE, j = 0.05) {
    return this.box(x, y, z, w, h, d, (a, b, c) => this.at(a, b, c) ? typeof col === "function" ? col(a, b, c) : col : null, mat2, j);
  }
  ball(cx, cy, cz, rx, ry, rz, col, mat2 = MATTE, j = 0.05, rough = 0) {
    return this.box(Math.floor(cx - rx), Math.floor(cy - ry), Math.floor(cz - rz), Math.ceil(2 * rx) + 1, Math.ceil(2 * ry) + 1, Math.ceil(2 * rz) + 1, (x, y, z) => {
      const q = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 + ((z + 0.5 - cz) / rz) ** 2;
      return q < 1 - rough * hash(x, y, z, 9) ? typeof col === "function" ? col(x, y, z) : col : null;
    }, mat2, j);
  }
};
var mat = {
  id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul(a, b) {
    const o = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
    return o;
  },
  move: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  scale: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  rx(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
  },
  ry(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
  },
  rz(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  },
  all: (...m) => m.reduce((a, b) => mat.mul(a, b)),
  apply: (m, p) => {
    const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
    return [0, 1, 2].map((r) => (m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]) / w);
  }
};
var U = 16;
var pal = (list, x, y, z, s = 0) => list[Math.floor(hash(x, y, z, s) * list.length)];

// ../../wt/minecraft/frontend/src/table/games/minecraft/scene/gl.js
function look(e, t, up = [0, 1, 0]) {
  const s = (a, b) => a.map((x2, i) => x2 - b[i]), no = (a) => {
    const l = Math.hypot(...a);
    return a.map((x2) => x2 / l);
  }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const z = no(s(e, t)), x = no(cr(up, z)), y = cr(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dt(x, e), -dt(y, e), -dt(z, e), 1];
}
function camera({ target, yaw = 0, pitch, dist, px, cx, cy, w, h }) {
  const p = pitch * Math.PI / 180, a = yaw * Math.PI / 180;
  const eye = [target[0] + dist * Math.cos(p) * Math.sin(a), target[1] + dist * Math.sin(p), target[2] + dist * Math.cos(p) * Math.cos(a)];
  const f = px * dist, n = dist * 0.3, far = dist * 2.2;
  const P = [2 * f / w, 0, 0, 0, 0, 2 * f / h, 0, 0, 1 - 2 * cx / w, 2 * cy / h - 1, -(far + n) / (far - n), -1, 0, 0, -2 * far * n / (far - n), 0];
  const VP = mat.mul(P, look(eye, target));
  const V0 = look(eye, target), X = [V0[0], V0[4], V0[8]], Y = [V0[1], V0[5], V0[9]], Z = [V0[2], V0[6], V0[10]];
  return { VP, eye, target, w, h, ray: (x, y) => [0, 1, 2].map((i) => X[i] * (x - cx) / f + Y[i] * (cy - y) / f - Z[i]), project(q) {
    const [x, y] = mat.apply(VP, q);
    return [(x * 0.5 + 0.5) * w, (0.5 - y * 0.5) * h];
  }, scaleAt(q) {
    const d = Math.hypot(q[0] - eye[0], q[1] - eye[1], q[2] - eye[2]);
    return f / d;
  } };
}

// ../../wt/minecraft/frontend/src/table/games/minecraft/scene/land.js
function layoutOf(phone) {
  const L = phone ? { phone, mx: 5, tile: 9, lane: 74, W: [22, 22, 22], H: [47, 40, 32], back: 14, floor: 32, sky: 50, right: 14 } : { phone, mx: 24, tile: 18, lane: 108, W: [22, 22, 23], H: [78, 61, 42], back: 40, floor: 42, sky: 48, right: 0 };
  L.w = L.mx * 2 + L.tile * 6 + L.lane + (phone ? 5 : 0);
  L.d = L.back + L.W[0] + L.W[1] + L.W[2] + L.right;
  L.h = L.H[0] + L.sky;
  L.z = [L.back, L.back + L.W[0], L.back + L.W[0] + L.W[1]];
  L.x0 = L.mx + L.tile * 3;
  L.x1 = L.x0 + L.lane;
  L.cx = (L.x0 + L.x1) / 2;
  L.at = (x, y, z) => [x / U, (y - L.floor) / U, (z - L.back) / U];
  L.square = (side2, q) => {
    const r = Math.floor(q / 3), c = q % 3, x = side2 === 0 ? L.x0 - L.tile * (r + 0.5) : L.x1 + L.tile * (r + 0.5);
    return L.at(x, L.H[c], L.z[c] + L.W[c] / 2);
  };
  L.spot = (lane, u, v = 0.5) => L.at(L.x0 + L.lane * u, L.H[lane], L.z[lane] + L.W[lane] * v);
  L.lip = (lane, x) => {
    const p = L.at(x * U, L.H[lane], L.z[lane] + L.W[lane]);
    return p;
  };
  return L;
}

// ../../wt/minecraft/frontend/src/table/games/minecraft/scene/places.ts
var side = (who) => who === "you" ? 0 : 1;
var DESK = {
  yaw: [52, -52],
  size: { you: 1.24, folk: 1, built: 1, tall: 1, node: 0.84 }
};
var PHONE = {
  yaw: [-42, -96],
  size: { you: 0.86, folk: 0.76, built: 0.7, tall: 0.74, node: 0.56 }
};
var hull = (points) => {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
};
var PAINTED = { desk: { w: 2100, h: 934, dpr: 1 }, phone: { w: 390, h: 960, dpr: 2 } };
var MIDDLE = 0.402;
var unit = (w, h) => isPhone(w) ? Math.min(w / 4.58, h / 9.3) : Math.min(w / 15.25, h / 8.25);
function paintedBox(w, h) {
  const of = isPhone(w) ? PAINTED.phone : PAINTED.desk;
  const k = unit(w, h) / unit(of.w, of.h);
  return { left: (w - of.w * k) / 2, top: isPhone(w) ? (h - of.h * k) * MIDDLE : h - of.h * k, width: of.w * k, height: of.h * k };
}
var LOW = 460;
var HELD = (w, h) => 124 + (h <= LOW ? 256 : w <= 1360 || h <= 760 ? 372 : 438);
var isPhone = (w) => w < 700;
function placesOf(w, h) {
  const phone = isPhone(w);
  const L = layoutOf(phone);
  const cam = phone ? camera({ target: L.at(L.cx, L.floor + 6, L.z[1] + L.W[1] / 2), yaw: -90, pitch: 50, dist: 26, px: unit(w, h), cx: w / 2, cy: h * MIDDLE, w, h }) : (() => {
    const o = { target: L.at(L.w / 2, L.floor + 20, L.back + 33), pitch: 27, dist: 25, px: unit(w, h), cx: w / 2, cy: 0, w, h };
    const foot2 = [L.w / 2 / U, -L.floor / U, (L.d - L.back - 3) / U];
    return camera({ ...o, cy: h + 3 - camera(o).project(foot2)[1] });
  })();
  const set = phone ? PHONE : DESK;
  const foot = phone ? h : cam.project(L.at(L.cx, L.H[2], L.d))[1];
  const along = (who, x) => (who === "you" ? x : L.lane - x) / L.lane;
  const lift = (p, cells) => [p[0], p[1] + cells / U, p[2]];
  const block = (x0, x1, lane, high) => {
    const y = L.H[lane];
    const z0 = L.z[lane];
    const z1 = z0 + L.W[lane];
    const ground = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([x, z]) => cam.project(L.at(x, y, z)));
    const far = (phone ? [[x1, z0], [x1, z1]] : [[x0, z0], [x1, z0]]).map(([x, z]) => cam.project(L.at(x, y + high, z)));
    return hull([...ground, ...far]);
  };
  return {
    w,
    h,
    phone,
    tight: phone ? w <= 380 : h <= LOW,
    L,
    cam,
    size: set.size,
    painted: paintedBox(w, h),
    square: (who, q) => L.square(side(who), q),
    line: (lane) => phone ? null : Math.min(cam.project(L.spot(lane, 0.5, [1, 1, 0.68][lane]))[1], foot - (h <= LOW ? 20 : 26)),
    foot,
    floor: phone ? h - 192 : h,
    node: (who, lane) => phone ? L.spot(lane, along(who, who === "you" ? 7 : 6), lane === 1 ? 0.13 : 0.2) : L.spot(lane, along(who, 15), 0.24),
    home: (who) => phone ? L.spot(1, along(who, 4), 0.62) : L.spot(1, along(who, 2), 0.8),
    out: (who, lane, mobs = 0) => phone ? L.spot(lane, along(who, mobs ? 1 : 13), mobs ? 0.77 : 0.62) : L.spot(lane, along(who, 10), 0.8),
    torch: (lane) => L.spot(lane, 0.5 - 4.5 / L.lane, 0.1),
    sun: (station) => {
      const k = station % 4 / 3;
      return phone ? { x: 24 + 74 * k, y: 26 - Math.sin(k * Math.PI) * 6, r: 13 } : { x: w * 0.36 + (Math.min(w * 0.64, w - HELD(w, h) - 40) - w * 0.36) * k, y: 54 - Math.sin(k * Math.PI) * 20, r: 30 };
    },
    yaw: (who) => set.yaw[side(who)],
    squareBox: (who, q) => {
      const row = Math.floor(q / 3);
      const x = who === "you" ? L.x0 - L.tile * (row + 1) : L.x1 + L.tile * row;
      return block(x, x + L.tile, q % 3, phone ? 3 : [19, 15, 16][q % 3]);
    },
    laneBox: (lane, from = 0, to = 1) => block(L.x0 + L.lane * from, L.x0 + L.lane * to, lane, phone ? 5 : [20, 16, 16][lane]),
    round: (at, wide, high) => {
      const s = cam.scaleAt(at) / U;
      const [x, y] = cam.project(at);
      const top = cam.project(lift(at, high))[1];
      return { left: x - wide * s / 2, top, width: wide * s, height: y - top + 3 * s };
    }
  };
}
var bounds = /* @__PURE__ */ new WeakMap();
function filled(v) {
  let b = bounds.get(v);
  if (b) return b;
  b = [v.w, v.h, v.d, 0, 0, 0];
  for (let y = 0, i = 0; y < v.h; y++) for (let z = 0; z < v.d; z++) for (let x = 0; x < v.w; x++, i++) {
    if (!v.c[i]) continue;
    b[0] = Math.min(b[0], x);
    b[1] = Math.min(b[1], y);
    b[2] = Math.min(b[2], z);
    b[3] = Math.max(b[3], x + 1);
    b[4] = Math.max(b[4], y + 1);
    b[5] = Math.max(b[5], z + 1);
  }
  bounds.set(v, b);
  return b;
}
var extents = /* @__PURE__ */ new WeakMap();
function extentOf(f) {
  let e = extents.get(f);
  if (e) return e;
  let high = 0;
  let wide = 0;
  for (const p of f.parts) {
    if (!p.vox || /^(wing|claw|back|right|left|tail)/.test(p.name)) continue;
    const b = filled(p.vox);
    let y = p.off[1];
    for (let q = p; q; q = q.parent) y += q.pivot[1];
    high = Math.max(high, y + b[4]);
    wide = Math.max(wide, b[3] - b[0], (b[5] - b[2]) * 0.8);
  }
  e = { wide: Math.max(10, wide), high };
  extents.set(f, e);
  return e;
}

// ../../wt/minecraft/frontend/src/table/games/minecraft/scene/folk.js
var Fig = class {
  constructor(name) {
    this.name = name;
    this.parts = [];
    this.by = {};
  }
  /** A part turns about `pivot` (cells, from its parent's pivot or the feet); `off` is where its grid begins from there. */
  part(name, vox, pivot, off, parent) {
    const p = { name, vox, pivot, off, parent: parent ? this.by[parent] : null };
    this.parts.push(p);
    this.by[name] = p;
    return this;
  }
  /** Things to paint for this figure at `at` (blocks), turned by yaw (degrees), in a pose {part: {r:[x,y,z] degrees, t:[x,y,z] cells}}. */
  items(at, yaw = 0, pose = {}, o = {}) {
    const D = Math.PI / 180, out = [], done = /* @__PURE__ */ new Map(), k = o.size || 1, root = pose.root || {};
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
};
var FIGS = {};
var figure = (name, make) => {
  Object.defineProperty(FIGS, name, { configurable: true, enumerable: true, get() {
    const f = make();
    Object.defineProperty(FIGS, name, { value: f });
    return f;
  } });
};
var bx = (w, h, d, col, m, j) => new Vox(w, h, d).box(0, 0, 0, w, h, d, col, m, j);
function human(name, o) {
  const s = { hw: 7, hh: 6, hd: 6, bw: 6, bh: 5, bd: 4, lh: 4, lw: 3, ld: 3, aw: 2, ad: 3, ...o.size }, f = new Fig(name), g = 5;
  const leg = () => {
    const v = bx(s.lw, s.lh, s.ld, o.legs);
    if (o.boots) v.box(0, 0, 0, s.lw, Math.ceil(s.lh * 0.4), s.ld, o.boots);
    return v;
  };
  f.part("legL", leg(), [-s.lw / 2 - 0.02, s.lh, 0], [-s.lw / 2, -s.lh, -s.ld / 2]);
  f.part("legR", leg(), [s.lw / 2 + 0.02, s.lh, 0], [-s.lw / 2, -s.lh, -s.ld / 2]);
  const body = new Vox(s.bw + 4, s.bh + 4, s.bd + 6);
  body.box(2, 0, 3, s.bw, s.bh, s.bd, o.shirt);
  if (o.belt) body.box(2, 0, 3, s.bw, 1, s.bd, o.belt);
  if (o.body) o.body(body, 2, 0, 3, s);
  f.part("body", body, [0, s.lh, 0], [-s.bw / 2 - 2, 0, -s.bd / 2 - 3]);
  const arm = (left) => {
    const v = bx(s.aw, s.bh + (o.longArm || 0), s.ad, o.sleeve ?? o.shirt);
    v.box(0, 0, 0, s.aw, 1 + (s.bh > 5 ? 1 : 0), s.ad, o.hand ?? o.skin);
    if (o.arm) o.arm(v, left);
    return v;
  };
  const ah = s.bh + (o.longArm || 0);
  f.part("armL", arm(true), [-s.bw / 2 - s.aw / 2, s.bh - 0.5, 0], [-s.aw / 2, -ah + 0.5, -s.ad / 2], "body");
  f.part("armR", arm(false), [s.bw / 2 + s.aw / 2, s.bh - 0.5, 0], [-s.aw / 2, -ah + 0.5, -s.ad / 2], "body");
  const h = new Vox(s.hw + 2 * g, s.hh + 2 * g, s.hd + 2 * g);
  h.box(g, g, g, s.hw, s.hh, s.hd, o.skin);
  o.head?.(h, g, g, g, s);
  f.part("head", h, [0, s.bh, 0], [-s.hw / 2 - g, -g, -s.hd / 2 - g], "body");
  for (const [k, arm2] of [["right", "armR"], ["left", "armL"]]) if (o[k]) f.part(k, o[k][0], [0, -ah + 1.5, 0], o[k][1], arm2);
  if (o.back) f.part("back", o.back[0], [0, s.bh, -s.bd / 2], o.back[1], "body");
  f.size = s;
  f.kind = "human";
  return f;
}
var eyes = (v, x, y, z, s, col, o = {}) => {
  const Z = z + s.hd - 1, r = y + (o.row ?? 2), a = o.in ?? 1, h = o.h ?? 2, m = o.glow ? EYE : MATTE;
  for (const X of [x + a, x + s.hw - 1 - a]) v.paint(X, r, Z, 1, h, 1, col, m, 0);
  if (o.white) {
    v.paint(x + a - 1 + (o.whiteIn ? 2 : 0), r, Z, 1, h, 1, o.white, MATTE, 0);
    v.paint(x + s.hw - a - (o.whiteIn ? 2 : 0), r, Z, 1, h, 1, o.white, MATTE, 0);
  }
};
var sword = (blade, len = 11, hilt = 5978666, guard = 15120458) => {
  const v = new Vox(5, len + 5, 3);
  v.box(2, 0, 1, 1, 3, 1, hilt);
  v.box(0, 3, 0, 5, 1, 3, guard, METAL);
  v.box(1, 4, 1, 3, len, 1, (x, y) => x === 2 ? mixHex(blade, 5925504, 0.28) : y === len + 3 ? null : blade, METAL, 0.02);
  v.box(2, len + 4, 1, 1, 1, 1, blade, METAL);
  return [v, [-2.5, -1.5, -1.5]];
};
var axe = (blade = 13620191, len = 11) => {
  const v = new Vox(7, len + 1, 2);
  v.box(1, 0, 0, 1, len, 1, 8213048);
  v.box(2, len - 5, 0, 3, 4, 1, blade, METAL);
  v.box(5, len - 6, 0, 1, 6, 1, mixHex(blade, 16777215, 0.5), METAL);
  return [v, [-1.5, -2.5, -0.5]];
};
var pickaxe = (head = 13620191) => {
  const v = new Vox(11, 12, 2);
  v.box(5, 0, 0, 1, 11, 1, 8213048);
  v.box(2, 10, 0, 7, 1, 1, head, METAL);
  v.box(1, 9, 0, 2, 1, 1, head, METAL);
  v.box(8, 9, 0, 2, 1, 1, head, METAL);
  v.box(0, 7, 0, 1, 2, 1, head, METAL);
  v.box(10, 7, 0, 1, 2, 1, head, METAL);
  return [v, [-5.5, -2.5, -0.5]];
};
var handTorch = () => {
  const v = new Vox(3, 9, 3);
  v.box(1, 0, 1, 1, 6, 1, 8213048);
  v.box(0, 6, 0, 3, 1, 3, 16762458, FIRE);
  v.box(1, 7, 1, 1, 2, 1, 16771488, FIRE);
  return [v, [-1.5, -1.5, -1.5]];
};
figure("You", () => human("You", {
  size: { hw: 8, hh: 7, hd: 7, bw: 8, bh: 7, bd: 5, lh: 5, lw: 4, ld: 4, aw: 3, ad: 3 },
  skin: 14722172,
  shirt: 3112912,
  sleeve: 16050902,
  legs: 4867688,
  boots: 8014388,
  belt: 6109739,
  body(v, x, y, z, s) {
    v.box(x + 3, 0, z + s.bd - 1, 2, 1, 1, 15909194, METAL);
    v.box(x - 1, s.bh - 1, z - 1, s.bw + 2, 2, s.bd + 2, 16169263, CLOTH);
    v.box(x + 1, 2, z - 2, 3, s.bh - 2, 1, 16169263, CLOTH);
    v.box(x + 1, 1, z - 3, 2, 3, 1, 15312159, CLOTH);
    v.box(x + 1, 2, z + s.bd, 2, 4, 1, 16169263, CLOTH);
    v.paint(x + s.bw - 3, 1, z + s.bd - 1, 1, s.bh - 2, 1, 8213048);
    v.paint(x, 1, z + s.bd - 1, 1, s.bh - 2, 1, 2451117);
  },
  head(v, x, y, z, s) {
    const H = [5977638, 7029040, 5057824], h = (a, b, c) => pal(H, a, b, c >> 1);
    v.box(x - 1, y + 5, z - 1, s.hw + 2, 3, s.hd + 1, h);
    v.box(x - 1, y + 2, z - 1, s.hw + 2, 4, 4, h);
    v.box(x, y + 7, z, s.hw - 1, 2, s.hd - 1, h);
    v.box(x + 2, y + 9, z + 1, 3, 1, 3, h);
    v.box(x + 4, y + 6, z + s.hd, 4, 2, 1, h);
    v.box(x + 5, y + 5, z + s.hd, 2, 1, 1, h);
    v.box(x, y + 6, z + s.hd, 3, 2, 1, h);
    const Z = z + s.hd - 1;
    for (const a of [1, 5]) {
      v.paint(x + a, y + 2, Z, 1, 2, 1, 16777215, MATTE, 0);
      v.paint(x + a + 1, y + 2, Z, 1, 2, 1, 2771578, MATTE, 0);
    }
    v.paint(x + 3, y + 1, Z, 2, 1, 1, 12088152, MATTE, 0);
    v.paint(x + 3, y, Z, 2, 1, 1, 10508360, MATTE, 0);
    v.paint(x + 1, y + 1, Z, 1, 1, 1, 15241850);
    v.paint(x + 6, y + 1, Z, 1, 1, 1, 15241850);
  },
  right: sword(15266298, 12),
  back: (() => {
    const [v] = pickaxe(11450056);
    return [v, [-5.5, -9, -1.6]];
  })()
}));
figure("Raider", () => human("Raider", {
  size: { hw: 8, hh: 7, hd: 7, bw: 9, bh: 7, bd: 5, lh: 5, lw: 4, ld: 4, aw: 3, ad: 4 },
  skin: 10134925,
  shirt: 3813698,
  sleeve: 4865876,
  legs: 2893363,
  boots: 5917252,
  belt: 14263361,
  hand: 9279359,
  body(v, x, y, z, s) {
    v.box(x - 1, s.bh - 2, z - 1, s.bw + 2, 3, s.bd + 1, 12725059, CLOTH);
    v.box(x - 1, 0, z - 2, s.bw + 2, s.bh + 1, 1, (a, b) => b === 0 && a & 1 ? null : 11018810, CLOTH);
    v.paint(x + 3, 2, z + s.bd - 1, 3, 3, 1, 15129800);
    v.paint(x + 4, 3, z + s.bd - 1, 1, 1, 1, 1906466);
  },
  arm(v) {
    v.paint(0, v.h - 2, 0, 3, 2, 4, 9208470, METAL);
  },
  head(v, x, y, z, s) {
    const I = [5722207, 4866899, 6643054], h = (a, b, c) => pal(I, a >> 1, b, c >> 1);
    v.box(x - 1, y + 4, z - 1, s.hw + 2, 4, s.hd + 2, h, METAL);
    v.box(x - 1, y + 1, z - 1, 2, 4, s.hd, h, METAL);
    v.box(x + s.hw - 1, y + 1, z - 1, 2, 4, s.hd, h, METAL);
    v.box(x + 3, y + 2, z + s.hd, 2, 3, 1, h, METAL);
    v.box(x + 1, y + 8, z + 1, s.hw - 2, 1, s.hd - 2, h, METAL);
    for (const [a, d] of [[x - 2, -1], [x + s.hw + 1, 1]]) {
      v.box(a, y + 5, z + 2, 1, 2, 2, 15327178);
      v.box(a + d, y + 6, z + 2, 1, 2, 2, 15327178);
      v.box(a + 2 * d, y + 7, z + 2, 1, 3, 2, 15985368);
    }
    const Z = z + s.hd - 1;
    v.paint(x + 1, y + 2, Z, 2, 1, 1, 16757051, EYE, 0);
    v.paint(x + 5, y + 2, Z, 2, 1, 1, 16757051, EYE, 0);
    v.paint(x + 1, y + 3, Z, 6, 1, 1, 6055506);
    v.box(x + 1, y - 2, z + s.hd - 1, 6, 2, 1, 4996153);
    v.box(x + 2, y - 4, z + s.hd - 1, 4, 2, 1, 4996153);
    v.paint(x + 1, y, Z, 6, 1, 1, 5916482);
  },
  right: axe(13225176, 14)
}));
figure("Steve's Helper", () => human("Steve's Helper", {
  skin: 13867636,
  shirt: 5216854,
  legs: 6967621,
  boots: 4928555,
  belt: 4928555,
  head(v, x, y, z, s) {
    const h = (a, b, c) => pal([11821612, 13005112, 10704422], a, b, c);
    v.box(x - 1, y + 4, z - 1, s.hw + 2, 3, s.hd + 1, h);
    v.box(x, y + 7, z, s.hw, 1, s.hd - 1, h);
    v.box(x - 1, y + 1, z - 1, s.hw + 2, 4, 3, h);
    eyes(v, x, y, z, s, 2827056);
    v.box(x, y - 1, z + s.hd - 1, s.hw, 2, 2, h);
    v.box(x + 1, y - 2, z + s.hd - 1, s.hw - 2, 1, 2, h);
    v.box(x + 3, y + 1, z + s.hd, 1, 2, 1, 12880484);
  },
  right: axe(),
  back: (() => {
    const v = new Vox(10, 4, 4).box(0, 0, 0, 10, 4, 4, (a, b, c) => (b === 0 || b === 3) && (c === 0 || c === 3) ? null : a === 0 || a === 9 ? 14858110 : pal([8016448, 9134155], a >> 1, b, c));
    return [v, [-5, -4, -3.6]];
  })()
}));
figure("Alex's Scout", () => human("Alex's Scout", {
  skin: 15777946,
  shirt: 8368218,
  sleeve: 15787212,
  legs: 8018500,
  boots: 5591135,
  belt: 4928555,
  head(v, x, y, z, s) {
    const h = (a, b, c) => pal([15237946, 15768142, 14185004], a, b >> 1, c);
    v.box(x - 1, y + 4, z - 1, s.hw + 2, 3, s.hd + 1, h);
    v.box(x, y + 7, z, s.hw, 1, s.hd, h);
    v.box(x - 1, y, z - 1, 2, 5, 4, h);
    v.box(x + s.hw - 1, y, z - 1, 2, 5, 4, h);
    v.box(x + 2, y + 1, z - 3, 3, 5, 3, h);
    v.box(x + 2, y - 3, z - 4, 3, 5, 2, h);
    v.box(x + 4, y + 4, z + s.hd, 3, 2, 1, h);
    eyes(v, x, y, z, s, 3107653);
  },
  right: handTorch()
}));
figure("Villager Mason", () => human("Villager Mason", {
  skin: 13209712,
  shirt: 9267797,
  sleeve: 8018504,
  legs: 7230276,
  boots: 4009772,
  size: { hh: 7, bh: 6, lh: 3 },
  body(v, x, y, z, s) {
    v.box(x, 0, z + s.bd, s.bw, s.bh - 1, 1, 15327954, CLOTH);
    v.box(x + 1, 1, z + s.bd, 1, 2, 1, 13682354);
  },
  head(v, x, y, z, s) {
    v.box(x - 1, y + 5, z - 1, s.hw + 2, 2, s.hd + 2, 14275268, CLOTH);
    v.box(x, y + 7, z, s.hw, 2, s.hd, 15525592, CLOTH);
    eyes(v, x, y, z, s, 4024890, { row: 3, h: 1, white: 16777215, whiteIn: 1 });
    v.paint(x + 1, y + 4, z + s.hd - 1, 5, 1, 1, 4862760);
    v.box(x + 2, y + 1, z + s.hd, 3, 3, 2, 12156256);
    v.box(x + 2, y, z + s.hd, 3, 1, 1, 12156256);
  },
  right: (() => {
    const v = new Vox(5, 7, 2);
    v.box(2, 0, 0, 1, 3, 1, 8213048);
    v.box(1, 3, 0, 3, 3, 1, 13620962, METAL);
    v.box(2, 6, 0, 1, 1, 1, 13620962, METAL);
    return [v, [-2.5, -1, -0.5]];
  })(),
  left: (() => [bx(6, 3, 4, (a, b, c) => pal([12610128, 11754821], a >> 1, b, c)), [-3, -1, -1]])()
}));
figure("Village Guard", () => human("Village Guard", {
  skin: 14197374,
  shirt: 12173262,
  legs: 4872838,
  boots: 3814982,
  sleeve: 3112902,
  head(v, x, y, z, s) {
    v.box(x - 1, y + 3, z - 1, s.hw + 2, 4, s.hd + 1, 11449798, METAL);
    v.box(x, y + 7, z, s.hw, 1, s.hd, 13028570, METAL);
    v.box(x + 3, y + 8, z, 1, 2, s.hd, 3112902, CLOTH);
    eyes(v, x, y, z, s, 2827056, { row: 1 });
  },
  right: (() => {
    const v = new Vox(3, 18, 1);
    v.box(1, 0, 0, 1, 15, 1, 8213048);
    v.box(0, 14, 0, 3, 2, 1, 14673648, METAL);
    v.box(1, 16, 0, 1, 2, 1, 14673648, METAL);
    return [v, [-1.5, -5, -0.5]];
  })(),
  left: [bx(6, 8, 1, (a, b) => a === 0 || a === 5 || b === 0 || b === 7 ? 15330804 : a === 2 || a === 3 || b === 4 ? 16169263 : 3112902, METAL), [-3, -3, 1.6]]
}));
figure("Skeleton Archer", () => human("Skeleton Archer", {
  size: { bw: 5, bh: 6, bd: 3, lw: 2, ld: 2, lh: 5, aw: 1, ad: 2 },
  skin: 15328470,
  shirt: 14077886,
  legs: 14472902,
  sleeve: 14472902,
  hand: 15328470,
  body(v, x, y, z, s) {
    for (const b of [1, 3]) v.paint(x, b, z, s.bw, 1, s.bd, 5919844);
    v.box(x - 1, 5, z - 1, s.bw + 2, 1, s.bd + 2, 9380920, CLOTH);
    v.box(x, 0, z - 2, 2, 7, 2, 6965818);
    v.box(x, 7, z - 2, 1, 2, 1, 14833484);
    v.box(x + 1, 7, z - 1, 1, 2, 1, 14833484);
  },
  head(v, x, y, z, s) {
    const Z = z + s.hd - 1;
    for (const a of [1, 4]) {
      v.paint(x + a, y + 2, Z, 2, 2, 1, 2498606, MATTE, 0);
      v.paint(x + a + (a === 1 ? 1 : 0), y + 2, Z, 1, 1, 1, 16734794, EYE, 0);
    }
    v.paint(x + 3, y + 1, Z, 1, 1, 1, 4866898);
    v.paint(x + 1, y, Z, 5, 1, 1, (a) => a & 1 ? 4866898 : 15328470);
    v.box(x - 1, y + 4, z - 1, s.hw + 2, 2, s.hd + 1, 9380920, CLOTH);
    v.box(x, y + 6, z, s.hw, 1, s.hd - 1, 10693698, CLOTH);
    v.box(x + 1, y - 1, z - 1, s.hw - 2, 5, 1, 8199986, CLOTH);
  },
  left: (() => {
    const v = new Vox(2, 16, 5);
    v.box(0, 5, 3, 1, 6, 1, 9132602);
    v.box(0, 3, 2, 1, 2, 1, 9132602);
    v.box(0, 11, 2, 1, 2, 1, 9132602);
    v.box(0, 1, 1, 1, 2, 1, 10250822);
    v.box(0, 13, 1, 1, 2, 1, 10250822);
    v.box(0, 1, 0, 1, 14, 1, 15920351);
    return [v, [-0.5, -8, 0]];
  })()
}));
figure("Snow Golem", () => {
  const f = new Fig("Snow Golem"), W = [16186367, 15332090, 16777215], s = (a, b, c2) => pal(W, a >> 1, b >> 1, c2 >> 1), round = (n, h) => new Vox(n, h, n).box(0, 0, 0, n, h, n, (a, b, c2) => (a === 0 || a === n - 1) + (b === 0 || b === h - 1) + (c2 === 0 || c2 === n - 1) > 1 ? null : s(a, b, c2));
  f.part("body", round(11, 7), [0, 0, 0], [-5.5, 0, -5.5]);
  const c = round(9, 6);
  c.paint(4, 1, 8, 1, 1, 1, 3814468);
  c.paint(4, 4, 8, 1, 1, 1, 3814468);
  f.part("chest", c, [0, 6.6, 0], [-4.5, 0, -4.5], "body");
  const v = new Vox(12, 14, 12), p = (a, b, c1) => mixHex(pal([15764008, 15039004, 16226874], a, 0, c1), 10241040, a % 3 === 1 ? 0.22 : 0);
  v.box(2, 1, 2, 8, 7, 8, p);
  v.box(3, 8, 3, 6, 1, 6, p);
  v.box(5, 9, 5, 2, 2, 2, 6261310);
  v.box(7, 9, 5, 2, 1, 1, 6261310);
  for (const a of [3, 7]) {
    v.paint(a, 5, 9, 2, 2, 1, 16769658, GLOW, 0);
  }
  v.paint(3, 2, 9, 6, 1, 1, 16769658, GLOW, 0);
  v.paint(4, 3, 9, 1, 1, 1, 16769658, GLOW, 0);
  v.paint(7, 3, 9, 1, 1, 1, 16769658, GLOW, 0);
  v.paint(5, 4, 9, 2, 1, 1, 16765024, GLOW, 0);
  f.part("head", v, [0, 5.6, 0], [-6, -1, -6], "chest");
  const st = () => {
    const a = new Vox(9, 6, 2);
    for (let k = 0; k < 8; k++) a.box(k, Math.floor(k * 0.5), 0, 1, 1, 1, 8016448);
    a.box(6, 4, 0, 1, 2, 1, 8016448);
    return a;
  };
  f.part("armR", st(), [4, 3.5, 0], [0, 0, -0.5], "chest");
  f.part("armL", st(), [-4, 3.5, 0], [0, 0, -0.5], "chest");
  f.rest = { armL: { r: [0, 180, 0] } };
  f.kind = "snow";
  return f;
});
function beast(name, o) {
  const f = new Fig(name), { b, h, l } = o, body = new Vox(b[0] + 6, b[1] + 8, b[2] + 8);
  body.box(3, 0, 4, b[0], b[1], b[2], o.fur);
  o.body?.(body, 3, 0, 4, b);
  f.part("body", body, [0, l[1], 0], [-b[0] / 2 - 3, 0, -b[2] / 2 - 4]);
  const g = 6, hv = new Vox(h[0] + 2 * g, h[1] + 2 * g, h[2] + 2 * g);
  hv.box(g, g, g, h[0], h[1], h[2], o.face ?? o.fur);
  o.head(hv, g, g, g, h);
  f.part("head", hv, [0, o.neck ?? b[1] - 1, b[2] / 2 - 1], [-h[0] / 2 - g, -h[1] / 2 - g, -g], "body");
  const px = b[0] / 2 - l[0] / 2, pz = b[2] / 2 - l[2] / 2;
  [["FL", -px, pz], ["FR", px, pz], ["BL", -px, -pz], ["BR", px, -pz]].forEach(([n, x, z]) => {
    const v = bx(l[0], l[1], l[2], o.leg ?? o.fur);
    if (o.paw) v.box(0, 0, 0, l[0], 1, l[2], o.paw);
    f.part("leg" + n, v, [x, l[1] + 0.4, z], [-l[0] / 2, -l[1] - 0.4, -l[2] / 2]);
  });
  if (o.tail) f.part("tail", o.tail[0], [0, b[1] - 1, -b[2] / 2], o.tail[1], "body");
  f.kind = "beast";
  f.legs = l;
  return f;
}
figure("Panda Forager", () => {
  const f = beast("Panda Forager", {
    b: [9, 8, 13],
    h: [9, 8, 7],
    l: [3, 4, 3],
    fur: (a, b, c) => c < 8 && c > 4 || c > 13 ? 3091256 : pal([16249834, 15525594], a >> 1, b >> 1, c >> 1),
    face: (a, b, c) => pal([16381420, 15722974], a >> 1, b >> 1, c >> 1),
    leg: 3091256,
    neck: 6,
    body(v, x, y, z, b) {
      v.paint(x, 0, z + b[2] - 4, b[0], b[1], 4, 3091256);
    },
    head(v, x, y, z, h) {
      const Z = z + h[2] - 1;
      for (const a of [0, 6]) {
        v.box(x + a, y + h[1] - 1, z + 1, 3, 3, 2, 3091256);
        v.paint(x + a + (a ? 0 : 0), y + 3, Z, 3, 3, 1, 3091256);
      }
      v.paint(x + 1, y + 4, Z, 1, 1, 1, 16777215, MATTE, 0);
      v.paint(x + 7, y + 4, Z, 1, 1, 1, 16777215, MATTE, 0);
      v.box(x + 3, y + 1, z + h[2], 3, 3, 1, 15920352);
      v.paint(x + 4, y + 3, z + h[2], 1, 1, 1, 3091256);
      for (let k = 0; k < 9; k++) v.box(x - 2 + k, y + (k >> 2), z + h[2] + 1, 1, 1, 1, k % 3 === 2 ? 8826954 : 10274908, LEAF);
      v.box(x + 7, y + 3, z + h[2] + 1, 2, 2, 1, 8372302, LEAF);
    }
  });
  f.big = 1;
  return f;
});
figure("Wolf Pack", () => beast("Wolf Pack", {
  b: [6, 6, 12],
  h: [7, 6, 5],
  l: [2, 5, 2],
  fur: (a, b, c) => pal(b > 3 ? [10199216, 9278116] : [14672358, 13817309], a, b, c >> 1),
  leg: 13817309,
  neck: 6,
  body(v, x, y, z, b) {
    v.box(x - 1, 1, z + b[2] - 5, b[0] + 2, 6, 5, (a, b1, c) => pal([11580610, 12830417, 10659766], a, b1, c));
    v.box(x - 1, 2, z + b[2] - 1, b[0] + 2, 5, 1, 3112902, CLOTH);
  },
  head(v, x, y, z, h) {
    const Z = z + h[2] - 1;
    v.box(x, y + 6, z + 1, 2, 3, 2, 9278116);
    v.box(x + 5, y + 6, z + 1, 2, 3, 2, 9278116);
    v.paint(x, y + 3, Z, 7, 3, 1, 10199216);
    eyes(v, x, y, z, { hw: 7, hd: 5 }, 2236460, { row: 3, h: 1, white: 16766042 });
    v.box(x + 2, y, z + h[2], 3, 3, 3, 15132908);
    v.paint(x + 3, y + 2, z + h[2] + 2, 1, 1, 1, 2236460);
    v.paint(x + 2, y, z + h[2] + 2, 3, 1, 1, 9058884);
  },
  tail: [new Vox(3, 3, 8).box(0, 0, 0, 3, 3, 8, (a, b, c) => c < 2 ? 15790580 : 10199216), [-1.5, -1.5, -8]]
}));
figure("Ravager", () => {
  const f = beast("Ravager", {
    b: [12, 11, 17],
    h: [10, 10, 8],
    l: [4, 6, 4],
    fur: (a, b, c) => pal([7038581, 6249065, 7893635], a >> 1, b >> 1, c >> 1),
    leg: 5591135,
    paw: 3814978,
    neck: 8,
    body(v, x, y, z, b) {
      v.box(x - 1, 6, z + 3, b[0] + 2, 6, 8, 11018810, CLOTH);
      v.paint(x - 1, 6, z + 3, b[0] + 2, 1, 8, 14723388, CLOTH);
      v.box(x + 1, 12, z + 4, b[0] - 2, 2, 6, 6964786);
      v.paint(x, 9, z + 13, b[0], 2, 4, 4867410);
    },
    head(v, x, y, z, h) {
      const Z = z + h[2] - 1;
      v.paint(x + 1, y + 6, Z, 2, 2, 1, 16742972, EYE, 0);
      v.paint(x + 7, y + 6, Z, 2, 2, 1, 16742972, EYE, 0);
      v.paint(x, y + 8, Z, 10, 1, 1, 3814978);
      v.box(x + 3, y + 2, z + h[2], 4, 5, 2, 9077652);
      v.paint(x + 1, y + 1, Z, 8, 1, 1, 2762288);
      v.box(x, y - 1, z + 2, 10, 2, h[2], 5591135);
      for (const a of [1, 8]) v.box(x + a, y + 1, z + h[2], 1, 2, 1, 15985368);
      for (const [a, d] of [[x - 1, -1], [x + 10, 1]]) {
        v.box(a, y + 7, z + 2, 1, 3, 3, 15327178);
        v.box(a + d, y + 8, z + 3, 1, 3, 3, 15327178);
        v.box(a + 2 * d, y + 9, z + 5, 1, 2, 4, 15985368);
      }
    }
  });
  f.big = 1.2;
  return f;
});
figure("Spider", () => {
  const f = new Fig("Spider"), S = [4865092, 4010297, 5720144], s = (a, b, c) => pal(S, a >> 1, b >> 1, c >> 1), ab = new Vox(10, 9, 10).box(0, 0, 0, 10, 8, 10, (a, b, c) => (a === 0 || a === 9) + (b === 0 || b === 7) + (c === 0 || c === 9) > 1 ? null : s(a, b, c));
  ab.paint(4, 7, 2, 2, 1, 6, 12725059);
  ab.paint(3, 7, 4, 4, 1, 2, 12725059);
  f.part("body", bx(6, 5, 5, s), [0, 4, 0], [-3, 0, -2.5]);
  f.part("tail", ab, [0, 1, -2], [-5, -1, -9.5], "body");
  const h = bx(7, 6, 6, s);
  for (const [a, b, w] of [[0, 3, 2], [5, 3, 2], [2, 4, 1], [4, 4, 1]]) h.paint(a, b, 5, w, 1, 1, 16730698, EYE, 0);
  h.paint(2, 0, 5, 1, 2, 1, 15327178);
  h.paint(4, 0, 5, 1, 2, 1, 15327178);
  f.part("head", h, [0, 2, 2], [-3.5, -2, 0], "body");
  for (const d of [-1, 1]) for (let k = 0; k < 4; k++) {
    const v = new Vox(12, 9, 2);
    for (let q = 0; q < 6; q++) v.box(q, 3 + Math.floor(q * 0.8), 0, 1, 1, 2, s);
    for (let q = 6; q < 12; q++) v.box(q, Math.max(0, 7 - Math.floor((q - 5) * 1.25)), 0, 1, 2, 2, s);
    f.part("leg" + (d < 0 ? "L" : "R") + k, v, [d * 2.5, 0, 1.6 - k * 1.3], [0, 0, -1]);
    f.by["leg" + (d < 0 ? "L" : "R") + k].yaw = d > 0 ? -(k - 1.4) * -24 : 180 + (k - 1.4) * -24;
  }
  f.rest = {};
  for (const p of f.parts) if (p.yaw !== void 0) f.rest[p.name] = { r: [0, p.yaw, 0] };
  f.kind = "spider";
  return f;
});

// ../../wt/minecraft/frontend/src/table/games/minecraft/scene/folk2.js
var face = (v, x, y, z, s, rows, c) => rows.forEach((row, r) => [...row].forEach((ch, i) => {
  const k = c[ch];
  if (k === void 0) return;
  const [hex, m] = Array.isArray(k) ? k : [k, MATTE];
  v.paint(x + i, y + s.hh - 1 - r, z + s.hd - 1, 1, 1, 1, hex, m, 0);
}));
var some = (list, k = 1) => (a, b, c) => pal(list, a >> k, b >> k, c >> k);
var wings = (f, make, at, parent = "body", open = 16) => {
  for (const s of [-1, 1]) {
    const v = make();
    f.part(s < 0 ? "wingL" : "wingR", v, [at[0] * s, at[1], at[2]], [0, -v.h / 2, -v.d / 2], parent);
  }
  f.rest = { ...f.rest, wingL: { r: [0, 180 + open, 0] }, wingR: { r: [0, -open, 0] } };
  return f;
};
var plume = (w, h, cols, ragged = 0.3) => () => new Vox(w, h, 1).box(0, 0, 0, w, h, 1, (x, y) => y < x * 0.45 || y < x * 0.8 && hash(x, 3) < ragged || y > h - 1 - Math.max(0, x - w * 0.6) * 0.6 ? null : pal(cols, x >> 1, y >> 1, 0), CLOTH);
figure("Ender Dragon", () => {
  const D = [2761528, 2235439, 3418950], f = beast("Ender Dragon", {
    b: [9, 8, 15],
    h: [8, 7, 9],
    l: [3, 4, 4],
    fur: some(D),
    leg: 2761528,
    paw: 6971260,
    neck: 11,
    body(v, x, y, z, b) {
      for (let k = 0; k < 5; k++) v.box(x + 4, 8, z + 1 + k * 3, 1, 2, 2, 9406115);
      v.box(x + 2, 5, z + b[2] - 1, 5, 6, 4, some(D));
    },
    head(v, x, y, z, h) {
      const Z = z + h[2] - 1;
      v.box(x + 1, y, Z + 1, 6, 4, 4, some(D));
      v.box(x + 1, y - 1, Z - 1, 6, 1, 6, 4866144);
      v.paint(x + 2, y + 3, Z + 4, 1, 1, 1, 9406115);
      v.paint(x + 5, y + 3, Z + 4, 1, 1, 1, 9406115);
      v.paint(x + 1, y + 5, Z, 2, 1, 1, 15240447, EYE, 0);
      v.paint(x + 5, y + 5, Z, 2, 1, 1, 15240447, EYE, 0);
      for (const a of [1, 6]) v.box(x + a, y + h[1], z + 1, 1, 3, 2, 9406115);
    },
    tail: [new Vox(5, 6, 14).box(0, 1, 4, 5, 4, 10, some(D)).box(1, 2, 0, 3, 3, 4, some(D)).box(2, 5, 5, 1, 1, 2, 9406115).box(2, 5, 10, 1, 1, 2, 9406115), [-2.5, -3, -14]]
  });
  return wings(f, () => new Vox(17, 2, 13).box(0, 0, 0, 17, 2, 13, (x, y, z) => z > 10 - x * 0.1 ? y ? 6971260 : null : y ? null : z < 2 + (x >> 2) % 2 * 2 + x * 0.25 ? null : x % 5 === 0 ? 4866144 : 3813202, CLOTH), [4, 8, 1], "body", 8);
});
var VILLAGER = { size: { hh: 7, bh: 6, lh: 3 } };
var nose = (v, x, y, z, s, c) => v.box(x + 3, y + 1, z + s.hd, 1, 3, 1, c);
figure("Hollowed Villager", () => human("Hollowed Villager", {
  ...VILLAGER,
  skin: 12170396,
  shirt: 6115656,
  sleeve: 5195070,
  legs: 4405813,
  boots: 3090984,
  body(v, x, y, z, s) {
    v.box(x + 1, 0, z + s.bd, 4, s.bh - 1, 1, (a, b) => hash(a, b, 4) > 0.8 ? null : 7036499, CLOTH);
  },
  head(v, x, y, z, s) {
    v.box(x - 1, y + 4, z - 1, s.hw + 2, 4, s.hd + 1, 4932156, CLOTH);
    v.cut(x + 5, y + 7, z + 3, 3, 1, 4);
    face(v, x, y, z, s, [".......", ".......", "bbb.bbb", ".kk.kk.", ".kk.kk.", ".......", "..mmm.."], { b: 3879726, k: 986386, m: 3879726 });
    v.paint(x + 1, y + 3, z + s.hd - 1, 1, 1, 1, 14217471, EYE, 0);
    v.paint(x + 5, y + 3, z + s.hd - 1, 1, 1, 1, 14217471, EYE, 0);
    nose(v, x, y, z, s, 10722950);
  },
  right: pickaxe(10131112)
}));
var PORC = [15659242, 14672862, 16316659];
var OILY = [2038824, 1512479, 2762294];
var drips = (v, x, y, z, w, d, cols = 1380892) => {
  for (let a = 0; a < w; a++) {
    const n = Math.floor(hash(a, x, 9) * 4);
    for (let k = 0; k < n; k++) v.paint(x + a, y - k, z + d - 1, 1, 1, 1, cols, METAL, 0);
  }
};
figure("Compleated Villager", () => human("Compleated Villager", {
  ...VILLAGER,
  skin: some(PORC, 0),
  shirt: some(OILY),
  sleeve: 2762294,
  legs: 2038824,
  boots: 10134444,
  hand: 10134444,
  body(v, x, y, z, s) {
    v.box(x + 1, 0, z + s.bd, 4, s.bh, 1, 13225674, METAL);
    v.box(x + 2, 2, z + s.bd, 2, 2, 1, 5824688, GLOW);
  },
  head(v, x, y, z, s) {
    v.box(x - 1, y + 5, z - 1, s.hw + 2, 3, s.hd + 1, some(OILY), METAL);
    face(v, x, y, z, s, [".......", ".......", ".......", ".gg.gg.", ".k...k.", ".k...k.", ".kmmmk."], { g: [5824688, EYE], k: 1380892, m: 6975608 });
    nose(v, x, y, z, s, 13620172);
  },
  left: [new Vox(3, 6, 3).box(1, 0, 1, 1, 6, 1, 13225674, METAL).box(0, 5, 0, 3, 1, 3, 13225674, METAL), [-1.5, -4, -1]]
}));
figure("Phyrexian Walker", () => beast("Phyrexian Walker", {
  b: [9, 6, 10],
  h: [6, 5, 6],
  l: [2, 9, 2],
  fur: some(PORC),
  leg: (a, b, c) => b > 5 ? 14672862 : pal(OILY, a, b, c),
  neck: 4,
  body(v, x, y, z, b) {
    v.box(x + 1, 6, z + 1, 7, 2, 8, some(PORC));
    for (const k of [2, 5, 8]) v.box(x + 1, 7, z + k, 7, 1, 1, 2038824, METAL);
    v.box(x + 3, 8, z + 4, 3, 1, 3, 5824688, GLOW);
    drips(v, x, 3, z, b[0], b[2]);
  },
  head(v, x, y, z, h) {
    const Z = z + h[2] - 1;
    v.box(x + 1, y + 5, z + 2, 4, 1, 4, 14672862);
    v.paint(x + 1, y + 2, Z, 1, 2, 1, 5824688, EYE, 0);
    v.paint(x + 4, y + 2, Z, 1, 2, 1, 5824688, EYE, 0);
    v.box(x + 1, y - 2, Z, 1, 3, 1, 2038824, METAL);
    v.box(x + 4, y - 2, Z, 1, 3, 1, 2038824, METAL);
  }
}));
figure("Carnophage", () => human("Carnophage", {
  size: { bw: 7, bh: 6, aw: 2, ad: 2, lh: 4 },
  longArm: 2,
  skin: some([10115669, 9063497, 11102818], 0),
  shirt: some([8208189, 7222581], 0),
  legs: 5975859,
  hand: 15129800,
  body(v, x, y, z, s) {
    for (const b of [1, 3]) v.paint(x + 1, b, z + s.bd - 1, 5, 1, 1, 15129800);
    v.box(x + 1, 5, z - 1, 5, 2, 2, 9063497);
  },
  head(v, x, y, z, s) {
    face(v, x, y, z, s, [".......", ".yk.ky.", ".......", "kkkkkkk", "wkwkwkw", "kwkwkwk"], { y: [16766042, EYE], k: 2756630, w: 15985884 });
    v.box(x + 1, y - 1, z + s.hd - 1, 5, 1, 2, 10115669);
  }
}));
figure("Phyrexian Crusader", () => human("Phyrexian Crusader", {
  size: { bw: 8, bh: 6, bd: 4, aw: 3, ad: 3, lh: 4 },
  skin: 15132898,
  shirt: some([14146260, 12896708]),
  sleeve: some([12896708, 11712693], 0),
  legs: 2762294,
  boots: 12896708,
  belt: 9380920,
  body(v, x, y, z, s) {
    v.box(x + 2, 0, z + s.bd, 4, 6, 1, 9380920, CLOTH);
    v.box(x + 3, 2, z + s.bd, 2, 3, 1, 2038824);
    v.box(x, 0, z - 1, s.bw, s.bh + 1, 1, 8003379, CLOTH);
  },
  head(v, x, y, z, s) {
    v.box(x - 1, y + 1, z - 1, s.hw + 2, 6, s.hd + 2, some([15132898, 13883345]), METAL);
    v.box(x + 1, y + 3, z + s.hd, 5, 1, 1, 1380892);
    v.paint(x + 2, y + 3, z + s.hd, 1, 1, 1, 16734794, EYE, 0);
    v.paint(x + 4, y + 3, z + s.hd, 1, 1, 1, 16734794, EYE, 0);
    v.box(x + 3, y + 7, z, 1, 3, s.hd, 9380920, CLOTH);
  },
  right: sword(3091258, 14, 9380920, 14146260)
}));
figure("Sangromancer", () => wings(human("Sangromancer", {
  size: { bw: 6, bh: 6 },
  skin: 15259346,
  shirt: some([8003386, 9380933]),
  sleeve: 5904432,
  legs: 3805734,
  boots: 2038824,
  hand: 15259346,
  body(v, x, y, z, s) {
    v.box(x - 1, 0, z, s.bw + 2, 3, s.bd + 1, 6953523, CLOTH);
    v.box(x - 1, 5, z - 1, s.bw + 2, 3, 3, 2756640, CLOTH);
  },
  head(v, x, y, z, s) {
    v.box(x - 1, y + 4, z - 1, s.hw + 2, 3, s.hd + 1, 2037282);
    v.box(x - 1, y - 2, z - 1, s.hw + 2, 7, 3, 2037282);
    eyes(v, x, y, z, s, 16730714, { h: 1, glow: 1 });
    v.paint(x + 2, y + 1, z + s.hd - 1, 3, 1, 1, 10100531);
    v.paint(x + 2, y, z + s.hd - 1, 1, 1, 1, 16777215);
    v.paint(x + 4, y, z + s.hd - 1, 1, 1, 1, 16777215);
  },
  left: [new Vox(5, 5, 5).ball(2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 16726613, GLOW), [-2.5, -4, -1]]
}), plume(12, 13, [5904432, 7216699, 4854824], 0.6), [1.6, 5, -2.4], "body", 34));
figure("Glissa, the Traitor", () => human("Glissa, the Traitor", {
  size: { bw: 6, bh: 6, lh: 5 },
  skin: 8366186,
  shirt: some([3816008, 2894648], 0),
  sleeve: 8366186,
  legs: 4938312,
  boots: 10134444,
  hand: 13225674,
  belt: 12876346,
  body(v, x, y, z, s) {
    v.box(x, 4, z + s.bd, s.bw, 1, 1, 12876346, METAL);
    v.box(x - 1, 5, z, s.bw + 2, 1, s.bd, 13225674, METAL);
  },
  head(v, x, y, z, s) {
    const h = some([12870186, 14187066, 11030050], 0);
    v.box(x - 1, y + 4, z - 1, s.hw + 2, 3, s.hd + 1, h);
    v.box(x - 1, y - 4, z - 2, s.hw + 2, 9, 3, h);
    v.box(x - 3, y + 2, z + 2, 2, 2, 1, 8366186);
    v.box(x + s.hw + 1, y + 2, z + 2, 2, 2, 1, 8366186);
    eyes(v, x, y, z, s, 5824688, { h: 1, glow: 1 });
    v.paint(x + 1, y + 1, z + s.hd - 1, 1, 1, 1, 1380892);
    v.paint(x + 5, y + 1, z + s.hd - 1, 1, 1, 1, 1380892);
  },
  right: [new Vox(4, 12, 3).box(1, 0, 1, 2, 10, 1, (x, y) => y > 2 ? 13225674 : 2038824, METAL).box(1, 10, 1, 1, 2, 1, 15857138, METAL), [-2, -2, -1.5]]
}));
figure("Sheoldred, the Whispering One", () => {
  const f = human("Sheoldred, the Whispering One", {
    size: { hw: 7, hh: 7, hd: 6, bw: 7, bh: 8, bd: 4, lh: 9, lw: 2, ld: 2, aw: 2, ad: 2 },
    longArm: 2,
    skin: some(PORC, 0),
    shirt: some(OILY),
    sleeve: 2762294,
    legs: 2038824,
    hand: 14672862,
    body(v, x, y, z, s) {
      v.box(x + 1, 2, z + s.bd - 1, 5, 5, 1, 3814728, METAL);
      v.box(x + 3, 4, z + s.bd - 1, 1, 2, 1, 5824688, GLOW);
    },
    head(v, x, y, z, s) {
      face(v, x, y, z, s, ["kkkkkkk", ".......", ".......", ".kk.kk.", "..g.g..", ".......", "..kkk.."], { k: 1380892, g: [5824688, EYE] });
      v.box(x - 1, y - 3, z - 1, 9, 9, 3, 2038824, CLOTH);
      for (const [a, d] of [[x, -1], [x + 6, 1]]) {
        v.box(a, y + 7, z + 2, 1, 3, 2, 2038824, METAL);
        v.box(a + d, y + 9, z + 2, 1, 3, 2, 2038824, METAL);
        v.box(a + d * 2, y + 11, z + 2, 1, 1, 1, 3814728, METAL);
      }
    }
  });
  f.part("belly", new Vox(14, 8, 14).box(0, 0, 0, 14, 8, 14, (x, y, z) => (x === 0 || x === 13) + (y === 0 || y === 7) + (z === 0 || z === 13) > 1 ? null : pal(OILY, x >> 1, y >> 1, z >> 1), METAL), [0, 4, -4], [-7, 0, -8]);
  for (const s of [-1, 1]) for (const k of [0, 1, 2]) {
    const v = new Vox(12, 11, 2).box(0, 0, 0, 12, 11, 2, (x, y) => x < 7 ? Math.abs(y - 5 - x * 0.7) < 1.1 ? 2762294 : null : Math.abs(y - (10 - (x - 7) * 2.2)) < 1.7 ? 3814728 : null, METAL);
    f.part(`claw${s}${k}`, v, [s * 5, 1, -1 - k * 4], [0, -1, -1]);
    (f.rest ??= {})[`claw${s}${k}`] = { r: [0, s > 0 ? -32 + k * 32 : 212 - k * 32, 0] };
  }
  return f;
});
figure("Vorinclex, Voice of Hunger", () => beast("Vorinclex, Voice of Hunger", {
  b: [12, 11, 15],
  h: [8, 8, 9],
  l: [4, 7, 4],
  fur: some([5991242, 5069886, 7109975]),
  leg: some([5069886, 4148276]),
  paw: 15129800,
  neck: 10,
  body(v, x, y, z, b) {
    for (let k = 0; k < 5; k++) v.box(x + 5, 11, z + 1 + k * 3, 2, 2 + (k & 1), 2, 15129800);
    v.box(x - 1, 6, z + 9, 14, 5, 5, some([4148276, 3489836]));
  },
  head(v, x, y, z, h) {
    const Z = z + h[2] - 1;
    v.paint(x, y, z, h[0], h[1], h[2], some([15722454, 14669249]));
    v.box(x + 1, y - 1, Z + 1, 6, 5, 3, 15129800);
    v.paint(x + 1, y + 5, Z, 2, 2, 1, 1709088);
    v.paint(x + 5, y + 5, Z, 2, 2, 1, 1709088);
    v.paint(x + 2, y + 5, Z, 1, 1, 1, 10354522, EYE, 0);
    v.paint(x + 5, y + 5, Z, 1, 1, 1, 10354522, EYE, 0);
    for (const a of [1, 3, 5]) v.box(x + a, y - 2, Z + 3, 1, 2, 1, 16777215);
    for (const [a, d] of [[x - 1, -1], [x + h[0], 1]]) {
      v.box(a, y + 5, z + 3, 1, 2, 2, 13616302);
      v.box(a + d, y + 6, z + 3, 1, 5, 2, 13616302);
      v.box(a + 2 * d, y + 9, z + 3, 1, 4, 1, 15129800);
      v.box(a + d, y + 4, z + 4, 1, 1, 6, 13616302);
    }
  }
}));
figure("Atraxa, Grand Unifier", () => {
  const f = wings(human("Atraxa, Grand Unifier", {
    size: { hw: 7, hh: 7, hd: 6, bw: 6, bh: 8, bd: 4, lh: 6, lw: 2, ld: 3, aw: 2, ad: 2 },
    longArm: 1,
    skin: some(PORC, 0),
    shirt: some([15132898, 13620432]),
    sleeve: 14672862,
    legs: 2762294,
    boots: 13214282,
    hand: 13214282,
    body(v, x, y, z, s) {
      v.box(x + 1, 1, z + s.bd - 1, 4, 5, 1, 2038824, METAL);
      v.box(x + 2, 3, z + s.bd - 1, 2, 2, 1, 5824688, GLOW);
      v.box(x - 1, 7, z, 8, 1, 4, 13214282, METAL);
    },
    head(v, x, y, z, s) {
      face(v, x, y, z, s, [".......", ".......", ".......", "kkkkkkk", "..g.g..", ".......", "..kkk.."], { k: 1380892, g: [16769658, EYE] });
      v.box(x - 1, y + 5, z - 1, 9, 3, 7, 13214282, METAL);
      for (const a of [0, 3, 6]) v.box(x + a, y + 8, z + 3, 1, a === 3 ? 4 : 2, 1, 15913594, METAL);
    }
  }), plume(17, 18, [15987174, 14868434, 16777215], 0.2), [1.6, 6, -2.4], "body", 22);
  for (const s of [-1, 1]) f.part("low" + s, bx(2, 7, 2, 13225674, METAL), [s * 4, 4, 0], [-1, -7, -1], "body");
  f.rest = { ...f.rest, "low-1": { r: [-50, 0, -14] }, low1: { r: [-50, 0, 14] } };
  return f;
});
figure("Lost Soul", () => {
  const f = new Fig("Lost Soul"), W = [13625074, 12048106, 15004666], v = new Vox(10, 18, 9);
  v.box(1, 3, 1, 8, 14, 7, (x, y, z) => (x === 1 || x === 8) + (z === 1 || z === 7) + (y > 15) > 1 ? null : pal(W, x >> 1, y >> 1, z >> 1), CLOTH);
  v.box(1, 0, 1, 8, 3, 7, (x, y, z) => hash(x >> 1, z >> 1, 2) * 4 > y + 1 ? null : 10799328, CLOTH);
  v.paint(2, 11, 7, 2, 3, 1, 1780292, MATTE, 0);
  v.paint(6, 11, 7, 2, 3, 1, 1780292, MATTE, 0);
  v.paint(4, 7, 7, 2, 3, 1, 1780292, MATTE, 0);
  f.part("body", v, [0, 2, 0], [-5, 0, -4.5]);
  for (const s of [-1, 1]) f.part(s < 0 ? "armL" : "armR", new Vox(3, 7, 3).box(0, 0, 0, 3, 7, 3, (x, y) => y === 0 && x !== 1 ? null : 12048106, CLOTH), [s * 5, 10, 1], [-1.5, -6, -1.5], "body");
  f.rest = { armL: { r: [-50, 0, -16] }, armR: { r: [-50, 0, 16] } };
  f.kind = "float";
  return f;
});
figure("Whispering Wraith", () => {
  const f = new Fig("Whispering Wraith"), K = [3814232, 3090761, 4603497], v = new Vox(14, 22, 11);
  v.box(1, 0, 1, 12, 13, 9, (x, y, z) => {
    const r = 6 - y * 0.22;
    return Math.abs(x - 6.5) > r || Math.abs(z - 5) > r * 0.75 || y < 4 && hash(x >> 1, z >> 1, 6) * 5 > y + 1 ? null : pal(K, x >> 1, y >> 1, z >> 1);
  }, CLOTH);
  v.box(2, 12, 1, 10, 9, 9, (x, y, z) => (x === 2 || x === 11) + (y === 20) + (z === 1 || z === 9) > 1 ? null : pal(K, x >> 1, y >> 1, z >> 1), CLOTH);
  v.cut(4, 13, 7, 6, 6, 3);
  v.box(4, 13, 6, 6, 6, 1, 854552);
  v.paint(5, 16, 6, 1, 1, 1, 10479871, EYE, 0);
  v.paint(8, 16, 6, 1, 1, 1, 10479871, EYE, 0);
  v.box(6, 21, 2, 2, 1, 3, 3090761, CLOTH);
  f.part("body", v, [0, 3, 0], [-7, 0, -5.5]);
  for (const s of [-1, 1]) f.part(s < 0 ? "armL" : "armR", new Vox(3, 9, 3).box(0, 2, 0, 3, 7, 3, 3090761, CLOTH).box(1, 0, 1, 1, 2, 1, 13623530), [s * 5.5, 12, 1], [-1.5, -8, -1.5], "body");
  f.rest = { armL: { r: [-76, 0, -10] }, armR: { r: [-76, 0, 10] } };
  f.kind = "float";
  return f;
});
figure("Shadow Crawler", () => beast("Shadow Crawler", {
  b: [6, 5, 12],
  h: [7, 6, 5],
  l: [2, 5, 2],
  fur: some([2038571, 1512479, 2695992]),
  leg: 1709860,
  paw: 13617368,
  neck: 3,
  body(v, x, y, z) {
    for (let k = 0; k < 4; k++) v.box(x + 2, 5, z + 1 + k * 3, 2, 1 + (k & 1), 1, 3814224);
  },
  head(v, x, y, z, h) {
    const Z = z + h[2] - 1;
    v.paint(x + 1, y + 3, Z, 2, 2, 1, 16777215, EYE, 0);
    v.paint(x + 4, y + 3, Z, 2, 2, 1, 16777215, EYE, 0);
    for (let a = 0; a < 7; a++) v.paint(x + a, y + (a & 1), Z, 1, 1, 1, 15328470);
  }
}));
figure("Sleep-Stealer", () => human("Sleep-Stealer", {
  size: { hw: 7, hh: 7, hd: 6, bw: 5, bh: 7, bd: 3, lh: 7, lw: 2, ld: 2, aw: 1, ad: 2 },
  longArm: 4,
  skin: 12101590,
  shirt: some([6970006, 6049158]),
  sleeve: 6049158,
  legs: 4865648,
  hand: 12101590,
  head(v, x, y, z, s) {
    face(v, x, y, z, s, [".......", ".......", ".......", ".kk.kk.", ".kg.gk.", ".......", ".mmmmm."], { k: 1840176, g: [16773808, EYE], m: 3813208 });
    v.box(x - 1, y + 6, z - 1, 9, 2, 8, 15788760, CLOTH);
    v.box(x, y + 8, z, 7, 2, 6, 5996496, CLOTH);
    v.box(x + 2, y + 10, z + 1, 5, 1, 4, 5996496, CLOTH);
    v.box(x + 6, y + 8, z + 1, 3, 2, 3, 5996496, CLOTH);
    v.box(x + 9, y + 6, z + 1, 2, 2, 2, 15788760, CLOTH);
  },
  right: [new Vox(8, 6, 4).box(0, 0, 0, 8, 6, 4, (x, y, z) => (x === 0 || x === 7) && (y === 0 || y === 5) ? null : pal([16117730, 15130059], x >> 1, y >> 1, z), CLOTH), [-4, -5, -1]]
}));
figure("Ratman", () => {
  const f = human("Ratman", {
    size: { bw: 6, bh: 5 },
    skin: some([9073766, 8087386], 0),
    shirt: 5925450,
    sleeve: 9073766,
    legs: 5194555,
    hand: 14723484,
    boots: 14723484,
    body(v, x, y, z, s) {
      v.box(x, 1, z + s.bd, 6, 1, 1, 14263361);
    },
    head(v, x, y, z, s) {
      v.box(x + 2, y, z + s.hd, 3, 3, 3, 10126710);
      v.box(x + 3, y + 2, z + s.hd + 3, 1, 1, 1, 15768224);
      v.box(x + 3, y - 1, z + s.hd + 2, 1, 1, 1, 16777215);
      for (const a of [x - 1, x + 5]) {
        v.box(a, y + 5, z + 2, 3, 4, 1, 8087386);
        v.box(a + 1, y + 6, z + 3, 1, 2, 1, 14723484);
      }
      v.paint(x + 1, y + 3, z + s.hd - 1, 1, 1, 1, 16734794, EYE, 0);
      v.paint(x + 5, y + 3, z + s.hd - 1, 1, 1, 1, 16734794, EYE, 0);
    },
    back: [new Vox(8, 9, 6).ball(4, 4, 3, 4, 4, 3, some([11045468, 9926990], 0), CLOTH).box(3, 7, 2, 2, 2, 2, 7226928), [-4, -7, -6]]
  });
  f.part("tail", new Vox(2, 2, 12).box(0, 0, 0, 2, 2, 12, 14723484), [0, 1, -2], [-1, -1, -11], "body");
  f.rest = { tail: { r: [-24, 0, 0] } };
  return f;
});
figure("Wither Skeleton", () => human("Wither Skeleton", {
  size: { bw: 5, bh: 7, bd: 3, lw: 2, ld: 2, lh: 6, aw: 1, ad: 2 },
  skin: some([3814980, 3157049], 0),
  shirt: 2828339,
  legs: 3814980,
  sleeve: 3814980,
  hand: 3814980,
  body(v, x, y, z, s) {
    for (const b of [1, 3, 5]) v.paint(x, b, z, s.bw, 1, s.bd, 1381147);
  },
  head(v, x, y, z, s) {
    face(v, x, y, z, s, [".......", ".......", ".kk.kk.", ".kr.rk.", "...k...", ".w.w.w."], { k: 986388, r: [16754762, EYE], w: 10131112 });
  },
  right: sword(7828362, 13, 4866112, 5920358)
}));
figure("The Old Watcher", () => human("The Old Watcher", {
  size: { hw: 9, hh: 8, hd: 7, bw: 7, bh: 8, bd: 5, lh: 5, aw: 2, ad: 2 },
  longArm: 2,
  skin: some([7170680, 6249579]),
  shirt: some([4867158, 4143434]),
  sleeve: 4143434,
  legs: 3485759,
  hand: 11051696,
  body(v, x, y, z, s) {
    v.box(x - 1, 0, z - 1, s.bw + 2, 4, s.bd + 2, (a, b) => b === 0 && a % 3 === 0 ? null : 4143434, CLOTH);
    v.box(x + 1, 3, z + s.bd - 1, 5, 5, 1, some([12170429, 11051696], 0), CLOTH);
  },
  head(v, x, y, z, s) {
    v.box(x - 1, y + 4, z - 1, s.hw + 2, 5, s.hd + 1, some([4867158, 4143434]), CLOTH);
    v.box(x + 1, y + 1, z + s.hd - 1, 7, 6, 1, 15788760, GLOW);
    v.box(x + 3, y + 2, z + s.hd, 3, 4, 1, 15900730, EYE);
    v.box(x + 4, y + 3, z + s.hd, 1, 2, 1, 1314844, MATTE);
    v.box(x + 2, y - 4, z + s.hd - 2, 5, 5, 2, some([12170429, 13617874], 0), CLOTH);
  },
  right: [new Vox(5, 24, 5).box(2, 0, 2, 1, 22, 1, 5916212).box(1, 20, 1, 3, 3, 3, 15900730, GLOW).box(1, 23, 1, 3, 1, 3, 3814468, METAL), [-2.5, -8, -2.5]]
}));
figure("The Man from the Fog", () => human("The Man from the Fog", {
  size: { hw: 6, hh: 7, hd: 6, bw: 6, bh: 9, bd: 4, lh: 8, lw: 3, ld: 3, aw: 2, ad: 2 },
  longArm: 2,
  skin: 15133678,
  shirt: some([4147799, 3686990]),
  sleeve: 3686990,
  legs: 2896957,
  boots: 2041132,
  hand: 15133678,
  body(v, x, y, z, s) {
    v.box(x + 2, 3, z + s.bd - 1, 2, 6, 1, 15133678);
    v.box(x + 2, 4, z + s.bd, 1, 4, 1, 2041132);
  },
  head(v, x, y, z, s) {
    v.box(x - 2, y + 6, z - 2, 10, 1, 10, 2436148, CLOTH);
    v.box(x, y + 7, z, 6, 4, 6, 2896957, CLOTH);
    v.paint(x, y + 7, z, 6, 1, 6, 8227736, CLOTH);
    v.paint(x + 1, y + 3, z + s.hd - 1, 1, 1, 1, 12832212);
    v.paint(x + 4, y + 3, z + s.hd - 1, 1, 1, 1, 12832212);
  }
}));
figure("Cave Dweller", () => human("Cave Dweller", {
  size: { hw: 7, hh: 6, hd: 7, bw: 5, bh: 7, bd: 4, lh: 6, lw: 2, ld: 2, aw: 1, ad: 2 },
  longArm: 6,
  skin: some([14273983, 13286831], 0),
  shirt: some([13286831, 12365471], 0),
  sleeve: 13286831,
  legs: 12365471,
  hand: 9067093,
  body(v, x, y, z, s) {
    for (const b of [2, 4]) v.paint(x, b, z + s.bd - 1, 5, 1, 1, 10720388);
  },
  head(v, x, y, z, s) {
    face(v, x, y, z, s, [".......", ".kk.kk.", ".kg.gk.", "rrrrrrr", "rwrwrwr", "rrrrrrr"], { k: 2759714, g: [16777215, EYE], r: 6953510, w: 16777215 });
  }
}));
figure("Skinwalker", () => human("Skinwalker", {
  size: { hw: 5, hh: 6, hd: 6, bw: 6, bh: 7, bd: 4, lh: 7, lw: 2, ld: 3, aw: 2, ad: 2 },
  longArm: 4,
  skin: some([15722454, 14669249], 0),
  shirt: some([5915444, 4995115]),
  sleeve: 4995115,
  legs: 4995115,
  hand: 2760474,
  boots: 2760474,
  body(v, x, y, z, s) {
    v.box(x, 5, z - 1, 6, 4, s.bd + 2, some([7033152, 5915444], 0));
  },
  head(v, x, y, z, s) {
    v.box(x + 1, y, z + s.hd, 3, 4, 3, 15722454);
    v.box(x + 1, y + 1, z + s.hd + 3, 3, 1, 1, 2760474);
    v.paint(x, y + 3, z + s.hd - 1, 1, 2, 1, 1708568);
    v.paint(x + 4, y + 3, z + s.hd - 1, 1, 2, 1, 1708568);
    v.paint(x, y + 3, z + s.hd - 1, 1, 1, 1, 16742986, EYE, 0);
    v.paint(x + 4, y + 3, z + s.hd - 1, 1, 1, 1, 16742986, EYE, 0);
    for (const [a, d] of [[x, -1], [x + 4, 1]]) {
      v.box(a, y + 6, z + 2, 1, 2, 1, 11045482);
      v.box(a + d, y + 7, z + 2, 1, 3, 1, 11045482);
      v.box(a + 2 * d, y + 9, z + 2, 1, 3, 1, 12098168);
      v.box(a + 3 * d, y + 8, z + 2, 1, 1, 1, 12098168);
      v.box(a, y + 9, z + 2, 1, 2, 1, 12098168);
    }
  }
}));
figure("Creeper", () => {
  const f = new Fig("Creeper"), G = [5216874, 4426334, 6270585], H = 3814980;
  const stave = (x, y, z) => {
    const a = Math.atan2(z - 5.5, x - 5.5);
    return pal(G, Math.floor(a * 3.2), 0, 7);
  };
  const round = (h, r, col, m) => new Vox(12, h, 12).box(0, 0, 0, 12, h, 12, (x, y, z) => Math.hypot(x - 5.5, z - 5.5) < r(y) ? col(x, y, z) : null, m);
  const b = round(6, (y) => 5 + Math.min(1, y * 0.4), stave);
  b.paint(0, 1, 0, 12, 1, 12, H, METAL);
  f.part("body", b, [0, 3, 0], [-6, 0, -6]);
  const v = round(12, (y) => y < 6 ? 6 - Math.max(0, y - 3) * 0.4 : y === 6 ? 4.2 : 0, (x, y, z) => y === 6 ? 13212258 : stave(x, y, z));
  v.paint(0, 4, 0, 12, 1, 12, H, METAL);
  for (const a of [2, 7]) {
    v.box(a, 1, 10, 3, 3, 1, 2042404);
    v.paint(a + 1, 1, 10, 1, 2, 1, 16766042, EYE, 0);
  }
  for (const [x, y] of [[2, -1], [3, 0], [4, -1], [5, 0], [6, -1], [7, 0], [8, -1], [9, 0]]) b.box(x, 4 + y, 11, 1, 1, 1, 2042404);
  v.box(5, 7, 5, 2, 1, 2, H);
  v.box(6, 8, 6, 1, 2, 1, 15129800);
  v.box(7, 9, 6, 1, 1, 1, 15129800);
  v.box(7, 10, 6, 1, 1, 1, 16771488, FIRE);
  v.box(7, 11, 6, 1, 1, 1, 16747050, FIRE);
  f.part("head", v, [0, 6, 0], [-6, 0, -6], "body");
  for (const [n, x, z] of [["FL", -3, 3], ["FR", 3, 3], ["BL", -3, -3], ["BR", 3, -3]]) f.part("leg" + n, bx(3, 3, 3, (a, b1) => b1 === 0 ? H : 9068348), [x, 3, z], [-1.5, -3, -1.5]);
  f.kind = "creep";
  return f;
});
figure("Hidden Creeper", () => FIGS.Creeper);
var STRAW = [14726746, 13607498, 15517808];
figure("Zombie", () => human("Zombie", {
  size: { hw: 7, hh: 6, hd: 6, bw: 7, bh: 6, bd: 4 },
  skin: some([9676937, 8821629, 10531989], 0),
  shirt: some([11559482, 10573361], 0),
  legs: 5720127,
  boots: 7307114,
  hand: 9676937,
  belt: 4010540,
  arm(v, left) {
    if (left) v.paint(0, 0, 0, 2, 5, 3, 9676937);
  },
  body(v, x, y, z, s) {
    v.box(x + 1, 0, z + s.bd, 1, 6, 1, 5720127);
    v.box(x + 5, 0, z + s.bd, 1, 6, 1, 5720127);
    v.paint(x + 3, 2, z + s.bd - 1, 2, 2, 1, 14266986);
  },
  head(v, x, y, z, s) {
    v.box(x - 2, y + 5, z - 2, s.hw + 4, 1, s.hd + 4, (a, b, c) => hash(a, c, 2) > 0.9 ? null : pal(STRAW, a, 0, c >> 1));
    v.box(x + 1, y + 6, z + 1, 5, 2, 4, some(STRAW, 0));
    v.paint(x + 1, y + 6, z + 1, 5, 1, 4, 9380920);
    face(v, x, y, z, s, [".......", ".......", ".kk....", ".yk.kk.", ".......", "..kwk.."], { k: 2828838, y: [16769130, EYE], w: 15788760 });
  }
}));
figure("Zombie Child", () => human("Zombie Child", {
  size: { hw: 7, hh: 6, hd: 6, bw: 4, bh: 3, bd: 3, lh: 2, lw: 2, ld: 2, aw: 1, ad: 2 },
  skin: some([10334866, 9414021], 0),
  shirt: 14730378,
  legs: 5720127,
  head(v, x, y, z, s) {
    v.box(x - 1, y + 3, z - 1, s.hw + 2, 4, 5, some([12736330, 11684415], 0), CLOTH);
    v.box(x, y + 6, z, s.hw, 1, s.hd, 12736330, CLOTH);
    v.box(x + 5, y + 7, z - 1, 2, 2, 2, 15919832);
    face(v, x, y, z, s, [".......", ".......", ".......", ".y...y.", ".......", "..kwk.."], { k: 2828838, y: [16769130, EYE], w: 15788760 });
  }
}));
figure("Enderman", () => {
  const N = some([2828894, 2368335, 3421040], 0), stars = (v) => v.paint(0, 0, 0, v.w, v.h, v.d, (x, y, z) => hash(x, y, z, 31) > 0.955 ? 15330559 : null, GEM, 0);
  const f = human("Enderman", {
    size: { hw: 5, hh: 9, hd: 5, bw: 6, bh: 8, bd: 4, lh: 9, lw: 2, ld: 2, aw: 1, ad: 2 },
    longArm: 6,
    skin: N,
    shirt: N,
    legs: N,
    sleeve: N,
    hand: 12174591,
    body(v, x, y, z, s) {
      v.box(x - 1, 5, z - 1, s.bw + 2, 3, s.bd + 2, (a, b, c) => b === 5 && hash(a, c, 4) > 0.5 ? null : 4012930, CLOTH);
      stars(v);
    },
    head(v, x, y, z, s) {
      v.box(x + 1, y + 9, z - 1, 3, 2, 4, N);
      v.box(x + 1, y + 10, z - 3, 2, 2, 3, N);
      stars(v);
      v.paint(x, y, z + s.hd - 1, 5, 9, 1, N);
      for (const a of [1, 3]) v.paint(x + a, y + 3, z + s.hd - 1, 1, 4, 1, 12606719, EYE, 0);
    }
  });
  return f;
});
figure("Iron Golem", () => {
  const I = [11121860, 10135224, 12108496], P = (a, b, c) => a % 5 === 0 && b % 5 === 0 ? 7042696 : pal(I, a >> 2, b >> 2, c >> 2), f = human("Iron Golem", {
    size: { hw: 7, hh: 6, hd: 6, bw: 13, bh: 10, bd: 7, lh: 6, lw: 4, ld: 5, aw: 4, ad: 5 },
    longArm: 4,
    skin: P,
    shirt: P,
    legs: 7042696,
    hand: 5923960,
    boots: 5923960,
    sleeve: P,
    body(v, x, y, z, s) {
      v.cut(x, 0, z, 2, 3, s.bd);
      v.cut(x + s.bw - 2, 0, z, 2, 3, s.bd);
      v.paint(x, 9, z, s.bw, 1, s.bd, 13208124, METAL);
      v.box(x + 3, 2, z + s.bd - 1, 7, 5, 2, 4871272, METAL);
      v.box(x + 4, 3, z + s.bd, 5, 3, 1, (a) => a & 1 ? 16751162 : 3814468, FIRE);
      v.box(x + 2, 10, z, 2, 3, 2, 5923960, METAL);
      v.box(x + 2, 12, z, 2, 1, 2, 3814468);
    },
    arm(v) {
      v.box(0, 5, 0, 4, 1, 5, 13208124, METAL);
      v.box(0, v.h - 3, 0, 4, 3, 5, 9082538, METAL);
    },
    head(v, x, y, z, s) {
      v.box(x + 1, y + 6, z + 1, 5, 1, 4, P);
      v.box(x, y + 2, z + s.hd, 7, 1, 1, 3814468);
      v.box(x + 1, y + 2, z + s.hd - 1, 5, 2, 1, 2038824);
      v.paint(x + 2, y + 3, z + s.hd - 1, 1, 1, 1, 16762458, EYE, 0);
      v.paint(x + 4, y + 3, z + s.hd - 1, 1, 1, 1, 16762458, EYE, 0);
      v.box(x + 3, y + 7, z, 1, 2, 5, 13208124, METAL);
    }
  });
  f.big = 1.35;
  return f;
});
figure("Pillager Patrol", () => human("Pillager Patrol", {
  size: { hh: 7, bh: 6, bw: 7 },
  skin: 12157791,
  shirt: 7227962,
  sleeve: 9067846,
  legs: 4012620,
  boots: 2893619,
  belt: 14263361,
  body(v, x, y, z, s) {
    v.box(x - 1, 4, z - 1, s.bw + 2, 2, s.bd + 2, 4995674, CLOTH);
    v.box(x + 1, 1, z + s.bd, 1, 4, 1, 14263361, METAL);
  },
  head(v, x, y, z, s) {
    v.box(x - 1, y + 4, z - 1, s.hw + 2, 4, s.hd + 1, 4995674, CLOTH);
    v.box(x - 1, y, z - 1, s.hw + 2, 5, 3, 4995674, CLOTH);
    v.box(x, y, z + s.hd - 1, s.hw, 3, 2, (a, b) => b === y && a & 1 ? null : 12729155, CLOTH);
    eyes(v, x, y, z, s, 2236460, { row: 3, h: 1, white: 16777215, whiteIn: 1 });
  },
  back: (() => {
    const v = new Vox(9, 22, 2);
    v.box(4, 0, 0, 1, 22, 1, 8213048);
    v.box(0, 11, 1, 9, 10, 1, (a, b) => b < 14 && Math.abs(a - 4) < 14 - b ? null : 12729155, CLOTH);
    v.paint(2, 15, 1, 5, 1, 1, 16181190);
    v.paint(4, 17, 1, 1, 3, 1, 16181190);
    v.paint(3, 18, 1, 3, 1, 1, 16181190);
    return [v, [-4.5, -7, -2]];
  })(),
  right: (() => {
    const v = new Vox(9, 3, 11);
    v.box(4, 0, 0, 1, 2, 10, 8213048);
    v.box(0, 1, 8, 9, 1, 1, 9208470, METAL);
    v.box(0, 1, 6, 1, 1, 2, 9208470, METAL);
    v.box(8, 1, 6, 1, 1, 2, 9208470, METAL);
    v.box(4, 2, 2, 1, 1, 9, 15920351);
    return [v, [-4.5, -1, -2]];
  })()
}));
figure("Allay Courier", () => wings(human("Allay Courier", {
  size: { hw: 7, hh: 6, hd: 6, bw: 5, bh: 5, bd: 4, lh: 2, lw: 2, ld: 2, aw: 1, ad: 2 },
  skin: 16766574,
  shirt: (x, y) => y & 1 ? 5913386 : 16169275,
  legs: 5913386,
  sleeve: 16169275,
  head(v, x, y, z, s) {
    v.box(x, y + 6, z, 7, 2, 6, 3112902, CLOTH);
    v.box(x, y + 6, z + 6, 7, 1, 2, 2449818, CLOTH);
    v.box(x + 3, y + 7, z + 6, 1, 1, 1, 16181190);
    face(v, x, y, z, s, [".......", ".......", ".k...k.", ".k...k.", "p..m..p"], { k: 2826294, m: 11890735, p: 16226922 });
  },
  left: [new Vox(6, 5, 5).box(0, 0, 0, 6, 5, 5, (x, y, z) => x === 0 || x === 5 || y === 0 || y === 4 ? 7226928 : pal([12089922, 13011536], x, y, z)).paint(2, 2, 4, 2, 1, 1, 15909194, METAL), [-1, -2.5, -1]]
}), () => new Vox(9, 10, 1).box(0, 0, 0, 9, 10, 1, (x, y) => (y > 4 ? (x - 5) ** 2 / 16 + (y - 7) ** 2 / 6 : (x - 3.5) ** 2 / 9 + (y - 2.5) ** 2 / 4) < 1.05 || x < 3 && y === 5 ? 15136511 : null, GEM), [1.8, 5, -2], "body", 28));
figure("Elder Guardian", () => {
  const f = new Fig("Elder Guardian"), S = [5009279, 4285042, 5931152], b = new Vox(20, 18, 20).ball(10, 9, 9, 8.6, 7.6, 8.8, some(S));
  b.paint(3, 1, 0, 14, 4, 20, 10467502);
  b.box(4, 4, 15, 12, 4, 5, -1);
  b.ball(10, 6, 11, 6, 3, 5, 3806758);
  for (const [x, h] of [[4, 2], [6, 3], [9, 2], [11, 3], [14, 2]]) b.box(x, 4, 16, 1, h, 1, 16183261);
  for (const x of [5, 8, 12, 14]) b.box(x, 7, 16, 1, 1, 1, 16183261);
  for (const x of [3, 14]) {
    b.box(x, 10, 14, 3, 3, 3, 16183261);
    b.paint(x + 1, 10, 16, 1, 2, 1, 1709606, MATTE, 0);
  }
  b.box(3, 13, 14, 4, 1, 3, 3494495);
  b.box(13, 13, 14, 4, 1, 3, 3494495);
  f.part("body", b, [0, 3, 0], [-10, -1, -9]);
  f.part("lamp", new Vox(3, 9, 12).box(1, 0, 0, 1, 6, 1, 3494495).box(1, 6, 1, 1, 1, 7, 3494495).box(1, 5, 8, 1, 1, 1, 3494495).box(0, 2, 7, 3, 3, 3, 12580863, GLOW), [0, 15, 3], [-1.5, 0, 0], "body");
  f.part("tail", new Vox(3, 12, 7).box(1, 4, 3, 1, 4, 4, some(S, 0)).box(1, 0, 0, 1, 12, 3, (a, c) => Math.abs(c - 5.5) < 1.5 ? null : 14256714), [0, 7, -8], [-1.5, -6, -6], "body");
  for (const s of [-1, 1]) {
    f.part(s < 0 ? "finL" : "finR", new Vox(6, 6, 1).box(0, 0, 0, 6, 6, 1, (x, y) => Math.abs(y - 3) > 1 + x * 0.4 ? null : 14256714), [8 * s, 6, 0], [0, -3, 0], "body");
  }
  f.rest = { finL: { r: [0, 200, 0] }, finR: { r: [0, -20, 0] } };
  f.kind = "float";
  return f;
});
figure("Warden", () => human("Warden", {
  size: { hw: 11, hh: 8, hd: 8, bw: 13, bh: 9, bd: 7, lh: 4, lw: 5, ld: 5, aw: 5, ad: 5 },
  longArm: 3,
  skin: some([5989496, 5199980, 6845063]),
  shirt: some([5989496, 4871014, 6581891]),
  legs: 4410205,
  hand: 14209732,
  boots: 3817810,
  body(v, x, y, z, s) {
    v.paint(x + 3, 0, z + s.bd - 1, 7, 7, 1, 8226714);
    v.paint(x + 5, 1, z + s.bd - 1, 3, 4, 1, (a, b) => a - x === 6 || b === 2 || b === 3 ? 4187868 : 2776942, EYE, 0);
  },
  arm(v) {
    v.box(0, v.h - 3, 1, 5, 3, 4, 7502993);
    v.paint(0, 0, 0, 5, 1, 5, 15327954);
  },
  back: (() => {
    const v = new Vox(13, 13, 6);
    for (const [a, b, c, h] of [[1, 2, 2, 6], [4, 1, 1, 10], [7, 2, 2, 8], [10, 1, 1, 6], [6, 0, 0, 5], [3, 0, 3, 5]]) v.box(a, b, c, 2, h, 2, (x, y) => y > b + h - 3 ? 15784447 : 10513376, GEM);
    return [v, [-6.5, -6, -4]];
  })(),
  head(v, x, y, z, s) {
    const Z = z + s.hd;
    v.box(x + 2, y, Z, 7, 4, 3, 8226714);
    v.box(x + 4, y + 3, Z + 3, 3, 1, 1, 2304054);
    v.box(x + 2, y, Z + 2, 7, 1, 1, 2304054);
    for (const a of [2, 5, 8]) v.paint(x + a, y + 1, Z + 2, 1, 1, 1, 16183261);
    for (const a of [x, x + 8]) v.box(a, y + 7, z + 2, 3, 3, 2, 5199980);
    v.paint(x + 1, y + 5, Z - 1, 3, 1, 1, 3817810);
    v.paint(x + 7, y + 5, Z - 1, 3, 1, 1, 3817810);
    v.box(x + 5, y + 7, z + 1, 1, 4, 1, 13081599, GEM);
    v.box(x + 4, y + 7, z + 4, 1, 3, 1, 10513376, GEM);
  }
}));
figure("Shulker Sentry", () => {
  const f = new Fig("Shulker Sentry"), C = [15245948, 14454888, 15906450], ridge = (x, y, z) => Math.floor(Math.hypot(x - 7.5, z - 4) * 0.8) & 1 ? pal(C, x >> 1, y, z >> 1) : 16178370;
  const half = (h, up) => new Vox(16, h, 16).box(0, 0, 0, 16, h, 16, (x, y, z) => {
    const r = (x - 7.5) ** 2 / 60 + (z - 7) ** 2 / 56 + (up ? y / h : 1 - (y + 1) / h) ** 2 * 0.75;
    return r > 1 ? null : ridge(x, y, z);
  });
  f.part("body", half(6, false), [0, 0, 0], [-8, 0, -8]);
  f.part("head", new Vox(8, 9, 6).box(0, 0, 0, 8, 4, 6, some([7319199, 6266256], 0)), [0, 4, 1], [-4, 0, -3], "body");
  const e = f.by.head.vox;
  for (const x of [1, 5]) {
    e.box(x, 4, 3, 1, 2, 1, 7319199);
    e.box(x - (x > 1 ? 0 : 1), 5, 3, 3, 3, 3, 16315622);
    e.paint(x + (x > 1 ? 1 : 0), 6, 5, 1, 1, 1, 2300467, MATTE, 0);
  }
  e.paint(3, 1, 5, 2, 1, 1, 3499612);
  f.part("lid", half(6, true), [0, 8, -6], [-8, 0, -2], "body");
  f.rest = { lid: { r: [-34, 0, 0] } };
  f.kind = "float";
  return f;
});
figure("Phantom", () => {
  const f = new Fig("Phantom"), B = [9207708, 8089484, 10326187];
  f.part("body", new Vox(6, 6, 14).box(1, 1, 0, 4, 4, 14, (x, y, z) => z % 3 === 0 ? 6182e3 : pal(B, x, y, z >> 1)).box(0, 0, 9, 6, 6, 4, some([14208992, 13221844], 0)), [0, 5, 0], [-3, -2, -7]);
  const h = new Vox(9, 9, 6).box(1, 0, 0, 7, 5, 5, some(B));
  for (const x of [1, 6]) h.box(x, 1, 4, 2, 3, 2, 16769130, EYE);
  for (const x of [2, 6]) {
    h.box(x, 5, 3, 1, 3, 1, 6182e3);
    h.box(x + (x > 4 ? 1 : -1), 7, 3, 1, 2, 1, 6182e3);
  }
  f.part("head", h, [0, 0, 6], [-4.5, -2, 0], "body");
  wings(f, () => new Vox(16, 2, 14).box(0, 1, 0, 16, 1, 14, (x, _, z) => {
    if (z > 13 - Math.abs(x - 10) * 0.4 || z < Math.max(0, 5 - x * 0.8) + (x > 12 ? x - 12 : 0)) return null;
    const r = Math.hypot(x - 9.5, z - 7.5);
    return r < 1.2 ? 2300467 : r < 2.6 ? 15909194 : r < 3.6 ? 4866144 : x > 13 ? 14208992 : pal(B, x >> 1, 0, z >> 1);
  }, CLOTH), [2, 1, 1], "body", 6);
  f.kind = "float";
  return f;
});
figure("Blaze", () => {
  const f = new Fig("Blaze"), K = 3814468, v = new Vox(12, 17, 12);
  v.ball(6, 6, 6, 4, 4.6, 4, (x, y, z) => hash(x, y, z, 2) > 0.5 ? 16758330 : 16747050, FIRE);
  for (const [x, z] of [[1, 1], [10, 1], [1, 10], [10, 10]]) v.box(x, 1, z, 1, 10, 1, K, METAL);
  v.box(0, 0, 0, 12, 1, 12, K, METAL);
  v.box(0, 11, 0, 12, 1, 12, K, METAL);
  v.box(2, 12, 2, 8, 1, 8, 4998746, METAL);
  v.box(4, 13, 4, 4, 1, 4, K, METAL);
  v.box(4, 14, 5, 1, 2, 1, K, METAL).box(7, 14, 5, 1, 2, 1, K, METAL).box(4, 16, 5, 4, 1, 1, K, METAL);
  for (const x of [3, 7]) v.box(x, 5, 10, 2, 3, 1, 16776160, EYE);
  v.box(4, 3, 10, 4, 1, 1, 16776160, EYE);
  f.part("head", v, [0, 8, 0], [-6, 0, -6]);
  f.part("spin", new Vox(20, 6, 20).box(0, 0, 0, 20, 6, 20, (x, y, z) => {
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      if (Math.abs(x - (9.5 + Math.cos(a) * 8.6)) < 1.1 && Math.abs(z - (9.5 + Math.sin(a) * 8.6)) < 1.1 && Math.abs(y - (k & 1 ? 3.5 : 1.5)) < 1.1) return k & 1 ? 16758330 : 16742954;
    }
    return null;
  }, FIRE), [0, 5, 0], [-10, 0, -10]);
  f.part("smoke", new Vox(8, 8, 8).box(2, 0, 2, 4, 8, 4, (x, y, z) => hash(x, y, z, 3) > 0.72 ? 16752688 : null, FIRE), [0, 0, 0], [-4, 0, -4]);
  f.kind = "float";
  return f;
});
figure("Wither", () => {
  const f = new Fig("Wither"), B = [15327954, 14340800, 15986143], K = [3816028, 3092302, 4737138];
  const skull = (n) => {
    const v = new Vox(n + 8, n + 8, n + 6), q = 4;
    v.box(q, 2, 1, n, n, n - 1, some(B, 0));
    v.box(q + 1, 0, n - 1, n - 2, n - 2, 4, some(B, 0));
    v.box(q + 1, 1, n + 2, 1, 1, 1, 2827328);
    v.box(q + n - 2, 1, n + 2, 1, 1, 1, 2827328);
    for (const x of [q, q + n - 2]) {
      v.box(x, n - 2, n - 1, 2, 2, 1, 2038835);
      v.paint(x + (x > q ? 0 : 1), n - 2, n - 1, 1, 1, 1, 9433343, EYE, 0);
    }
    for (const s of [-1, 1]) {
      const x = s < 0 ? q - 1 : q + n;
      v.box(x, n, 2, 1, 2, 2, 7169156);
      v.box(x + s, n + 1, 1, 1, 3, 2, 6050932);
      v.box(x + 2 * s, n + 3, 1, 1, 3, 1, 7169156);
    }
    return v;
  };
  f.part("body", new Vox(22, 16, 12).box(0, 0, 0, 22, 16, 12, (x, y, z) => {
    const t = y / 16, r = 1.2 + t * 3.4 + Math.sin(y * 1.3) * 0.8, cx = 10.5 + Math.sin(y * 0.8) * 1.4 * (1 - t);
    if (y > 11 && Math.abs(x - 10.5) < 9.5 && Math.abs(z - 5.5) < 2 && y < 14) return pal(K, x >> 1, y, z);
    return Math.hypot(x - cx, z - 5.5) < r && (y + Math.floor(Math.atan2(z - 5.5, x - cx) * 2)) % 4 !== 0 ? pal(K, x >> 1, y >> 1, z >> 1) : null;
  }, CLOTH), [0, 2, 0], [-11, 0, -6]);
  f.part("head", skull(7), [0, 15, 0], [-7.5, -2, -3], "body");
  f.part("headL", skull(5), [-9, 13, 0], [-6.5, -2, -2], "body");
  f.part("headR", skull(5), [9, 13, 0], [-6.5, -2, -2], "body");
  f.rest = { headL: { r: [0, -20, 8] }, headR: { r: [0, 20, -8] } };
  f.kind = "float";
  return f;
});
figure("Compleated Steve", () => human("Compleated Steve", {
  size: { hw: 8, hh: 7, hd: 7, bw: 7, bh: 6, bd: 4, lh: 4, lw: 3, ld: 3, aw: 3, ad: 3 },
  skin: 12159600,
  shirt: 13213802,
  legs: 4930355,
  boots: 2038824,
  hand: 2038824,
  body(v, x, y, z, s) {
    v.box(x + 1, 0, z + s.bd, 5, 5, 1, 8014388, CLOTH);
    v.paint(x + 3, 0, z, 4, 6, 5, some(OILY, 0), METAL);
    drips(v, x, 5, z, 7, s.bd);
  },
  arm(v, left) {
    if (!left) v.box(0, 0, 0, 3, v.h, 3, some(OILY, 0), METAL);
  },
  head(v, x, y, z, s) {
    const R = some([9386796, 8204838], 0);
    v.box(x - 1, y + 6, z - 1, s.hw + 2, 2, s.hd + 1, R);
    v.box(x + 1, y + 8, z, 5, 2, s.hd - 1, R);
    v.paint(x + 4, y, z, 4, 6, s.hd, some(PORC, 0));
    face(v, x, y, z, s, ["........", "........", "........", ".wb..gg.", ".wb..kk.", "...nnk.k", "rrrr.k.."], { w: 16777215, b: 3824186, g: [5824688, EYE], k: 1380892, n: 10120277, r: 9386796 });
    v.box(x + 7, y + 7, z + 3, 1, 3, 2, 14672862);
  },
  right: sword(9427392, 10, 2038824, 6975608)
}));
figure("Herobrine", () => human("Herobrine", {
  size: { hw: 7, hh: 7, hd: 6, bw: 7, bh: 9, bd: 4, lh: 6, lw: 3, ld: 3, aw: 2, ad: 3 },
  longArm: 2,
  skin: some([12830678, 11844042], 0),
  shirt: some([3882844, 3290703], 0),
  sleeve: 3882844,
  hand: 12830678,
  legs: 2566720,
  boots: 1842736,
  body(v, x, y, z, s) {
    v.box(x - 1, 0, z - 1, s.bw + 2, 4, s.bd + 2, (a, b, c) => a > x + 1 && a < x + 5 && c > z + 2 || b === 0 && hash(a, c, 6) > 0.5 ? null : 3290703, CLOTH);
    v.box(x - 1, 7, z - 1, s.bw + 2, 2, s.bd + 2, 15265014, CLOTH);
    for (const b of [2, 4, 6]) v.paint(x + 3, b, z + s.bd - 1, 1, 1, 1, 14277866, METAL);
  },
  head(v, x, y, z, s) {
    const W = some([16054011, 14870256], 0);
    v.box(x - 1, y + 5, z - 1, s.hw + 2, 3, s.hd + 1, W);
    v.box(x - 1, y - 2, z - 1, s.hw + 2, 7, 3, W);
    v.box(x + 1, y + 8, z + 1, 4, 1, 3, W);
    v.box(x - 1, y + 2, z + 2, 1, 3, 3, W);
    v.box(x + s.hw, y + 2, z + 2, 1, 3, 3, W);
    face(v, x, y, z, s, [".......", ".......", ".kk.kk.", ".wk.kw.", ".kk.kk.", ".......", "..nnn.."], { k: 5922684, w: [16777215, EYE], n: 9081e3 });
  },
  left: handTorch()
}));
var BIG = { hw: 8, hh: 7, hd: 7, bw: 8, bh: 7, bd: 5, lh: 5, lw: 4, ld: 4, aw: 3, ad: 3 };
var scarf = (v, x, z, s, c) => {
  v.box(x - 1, s.bh - 1, z - 1, s.bw + 2, 2, s.bd + 2, c, CLOTH);
  v.box(x + 1, 2, z - 2, 3, s.bh - 2, 1, c, CLOTH);
};
var HERO = {
  builder: {
    skin: 14722172,
    shirt: 3112912,
    sleeve: 16050902,
    legs: 4867688,
    boots: 8014388,
    belt: 6109739,
    scarf: 16169263,
    head(v, x, y, z, s) {
      const h = some([5977638, 7029040, 5057824], 0);
      v.box(x - 1, y + 5, z - 1, s.hw + 2, 3, s.hd + 1, h);
      v.box(x - 1, y + 2, z - 1, s.hw + 2, 4, 4, h);
      v.box(x, y + 8, z, s.hw - 1, 1, s.hd - 1, h);
      v.box(x + 3, y + 6, z + s.hd, 4, 2, 1, h);
      face(v, x, y, z, s, ["........", "........", "........", ".wb..wb.", ".wb..wb.", "...nn...", "...mm..."], { w: 16777215, b: 2771578, n: 12088152, m: 10506812 });
    }
  },
  miner: {
    skin: 13077606,
    shirt: 14256698,
    sleeve: 15721420,
    legs: 4151928,
    boots: 3814468,
    belt: 3814468,
    scarf: 3515802,
    head(v, x, y, z, s) {
      v.box(x - 1, y + 5, z - 1, s.hw + 2, 3, s.hd + 2, 15909194, METAL);
      v.box(x - 1, y + 5, z + s.hd + 1, s.hw + 2, 1, 1, 14263361, METAL);
      v.box(x, y + 8, z, s.hw, 1, s.hd, 15909194, METAL);
      v.box(x + 3, y + 6, z + s.hd + 1, 2, 2, 1, 16774336, GLOW);
      face(v, x, y, z, s, ["........", "........", "........", ".wb..wb.", ".wb..wb.", "hhhnnhhh", "hhhhhhhh"], { w: 16777215, b: 3824186, n: 11104334, h: 8014382 });
      v.box(x + 1, y - 2, z + s.hd - 1, 6, 2, 1, 8014382);
    }
  },
  raider: {
    skin: 10134925,
    shirt: 3813698,
    sleeve: 4865876,
    legs: 2893363,
    boots: 5917252,
    belt: 14263361,
    hand: 9279359,
    scarf: 12725059,
    wide: 9,
    head(v, x, y, z, s) {
      const h = some([5722207, 4866899, 6643054]);
      v.box(x - 1, y + 4, z - 1, s.hw + 2, 4, s.hd + 2, h, METAL);
      v.box(x - 1, y + 1, z - 1, 2, 4, s.hd, h, METAL);
      v.box(x + s.hw - 1, y + 1, z - 1, 2, 4, s.hd, h, METAL);
      v.box(x + 3, y + 2, z + s.hd, 2, 3, 1, h, METAL);
      v.box(x + 1, y + 8, z + 1, s.hw - 2, 1, s.hd - 2, h, METAL);
      for (const [a, d] of [[x - 2, -1], [x + s.hw + 1, 1]]) {
        v.box(a, y + 5, z + 2, 1, 2, 2, 15327178);
        v.box(a + d, y + 6, z + 2, 1, 2, 2, 15327178);
        v.box(a + 2 * d, y + 7, z + 2, 1, 3, 2, 15985368);
      }
      face(v, x, y, z, s, ["........", "........", "........", "........", ".yy..yy.", "........", ".kkkkkk."], { y: [16757051, EYE], k: 4996153 });
    }
  },
  compleated: {
    skin: PORC[0],
    shirt: some(OILY),
    sleeve: 13225674,
    legs: 2038824,
    boots: 10134444,
    belt: 5808264,
    hand: 10134444,
    scarf: 3115640,
    head(v, x, y, z, s) {
      v.box(x - 1, y + 5, z - 1, s.hw + 2, 3, s.hd + 1, some(OILY), METAL);
      v.box(x - 1, y - 2, z - 1, s.hw + 2, 8, 3, some(OILY), METAL);
      face(v, x, y, z, s, ["........", "........", "g......g", ".kk..kk.", ".gg..gg.", ".k....k.", ".k.kk.k."], { k: 1380892, g: [5824688, EYE] });
      v.box(x + 3, y + 8, z + 4, 2, 2, 2, 5824688, GLOW);
    }
  },
  horrors: {
    skin: 13221832,
    shirt: some([4864611, 4141398]),
    sleeve: 4141398,
    legs: 2892864,
    boots: 2038316,
    belt: 11045468,
    scarf: 6970006,
    head(v, x, y, z, s) {
      const h = some([4864611, 4141398, 5588080]);
      v.box(x - 1, y, z - 1, s.hw + 2, 9, s.hd + 1, h, CLOTH);
      v.box(x, y + 9, z, s.hw, 1, s.hd - 2, h, CLOTH);
      v.cut(x + 1, y, z + s.hd - 1, 6, 6, 2);
      v.box(x + 1, y, z + s.hd - 2, 6, 6, 1, 1709094);
      face(v, x, y, z - 1, s, ["........", "........", "........", "..w..w..", "........"], { w: [16773808, EYE] });
      v.box(x - 1, y + 6, z + s.hd, s.hw + 2, 2, 1, h, CLOTH);
    }
  }
};
var HEROES = /* @__PURE__ */ new Map();
function hero(deck, { weapon, armor, tool } = {}, foe = false) {
  const key = [deck, weapon, armor, tool, foe].join("/");
  let f = HEROES.get(key);
  if (f) return f;
  const o = HERO[deck] ?? HERO.miner, size = { ...BIG, bw: o.wide ?? 8 };
  const iron = /diamond/i.test(weapon ?? "") ? 8253670 : 15266298;
  f = human("hero", {
    ...o,
    size,
    ...armor && { sleeve: 5823708 },
    body(v, x, y, z, s) {
      if (armor) {
        v.box(x - 1, 0, z - 1, s.bw + 2, s.bh, s.bd + 2, some([5823708, 8253670, 4835532]), GEM);
        v.box(x + 2, 2, z + s.bd, s.bw - 4, 3, 1, 13238264, GEM);
      }
      scarf(v, x, z, s, foe ? 13840197 : 3902682);
      v.box(x + 3, 0, z + s.bd + (armor ? 0 : -1), 2, 1, 1, 15909194, METAL);
    },
    right: weapon ? sword(iron, /diamond/i.test(weapon) ? 14 : 12) : deck === "raider" ? axe(10131112, 10) : deck === "horrors" ? handTorch() : void 0,
    back: tool ? (() => {
      const [v] = pickaxe(15785163);
      return [v, [-5.5, -9, -1.6]];
    })() : void 0
  });
  HEROES.set(key, f);
  return f;
}

// ../../wt/minecraft/frontend/src/table/games/minecraft/scene/crowd.ts
function plateOn(places, at, up) {
  const [x, y] = places.cam.project([at[0], at[1] + up, at[2]]);
  return { left: x - 26, top: y - 6, width: 52, height: 20 };
}

// gap.ts
for (const [w, h] of [[390, 804], [390, 844], [360, 600], [360, 640], [430, 932]]) {
  const p = placesOf(w, h), me = p.round(p.out("you", 1, 2), 16 * p.size.you, extentOf(hero(void 0)).high * p.size.you);
  console.log(w, h, "me", Math.round(me.left), Math.round(me.left + me.width), "top", Math.round(me.top), [16, 18, 20, 22, 24, 26, 28].map((x) => `${x}: ${[0.22, 0.5, 0.77].map((v) => {
    const b = plateOn(p, p.L.spot(1, x / p.L.lane, v), 0);
    return `${Math.round(me.top - b.top - b.height)}/${Math.round(b.left + b.width - me.left)}`;
  }).join(" ")}`).join(" | "));
}
