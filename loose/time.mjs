// time.ts
import fs2 from "fs";

// crowd.ts
import fs from "fs";

// ../../wt/minecraft/frontend/src/table/games/minecraft/scene/vox.js
var MATTE = 1;
var LEAF = 2;
var METAL = 3;
var WATER = 4;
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
  const bx2 = x >> 4, by = y >> 4, bz = z >> 4, t = hash(bx2, by, bz, 3), base = mixHex(list[0], list[1 + Math.floor(t * (list.length - 1))], 0.7);
  const f = hash(x >> 1, y >> 1, z >> 1, 11);
  let c = f > 0.86 ? mixHex(base, 16777215, 0.13) : f < 0.16 ? mixHex(base, 1315370, 0.2) : base;
  if ((y & 15) === 0 || (x + (by & 1 ? 8 : 0) & 15) === 0) c = mixHex(c, 1315370, 0.22);
  return c;
};
var ORES = { iron: [15265268, 13226462], redstone: [15874124, 13639484], diamond: [8253670, 4838358], gold: [16766556, 15907130], coal: [2828860, 3486794] };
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
  mobs: [[[38, 0.56]], [[28, 0.6], [43, 0.6]], [[26, 0.62], [35.5, 0.32], [45, 0.62]], [[23.5, 0.3], [31.5, 0.66], [39.5, 0.3], [47.5, 0.66]], [[20, 0.3], [27.5, 0.66], [35, 0.3], [42, 0.66]]],
  yaw: [52, -52],
  size: { you: 1.24, folk: 1, built: 1, tall: 1, node: 0.84 }
};
var PHONE = {
  mobs: [
    [[29, 0.5]],
    [[28, 0.25], [28, 0.76]],
    [[17, 0.5], [30, 0.24], [30, 0.77]],
    [[17, 0.26], [17, 0.75], [30, 0.25], [30, 0.75]]
  ],
  /** So many as they close up to when their player stands behind them. */
  joined: [[[29, 0.5]], [[28, 0.25], [28, 0.76]], [[22, 0.36], [32, 0.25], [32, 0.75]], [[22, 0.26], [26, 0.75], [32, 0.25], [33, 0.75]]],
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
    mob: (who, lane, i, n, joined = false) => {
      const rows3 = phone && joined ? PHONE.joined : set.mobs;
      const row = rows3[Math.min(rows3.length, Math.max(1, n)) - 1];
      const [x, v] = row[Math.min(i, row.length - 1)];
      return L.spot(lane, along(who, x), v);
    },
    line: (lane) => phone ? null : Math.min(cam.project(L.spot(lane, 0.5, [1, 1, 0.68][lane]))[1], foot - (h <= LOW ? 20 : 26)),
    foot,
    floor: phone ? h - 192 : h,
    node: (who, lane) => phone ? L.spot(lane, along(who, who === "you" ? 7 : 6), lane === 1 ? 0.13 : 0.2) : L.spot(lane, along(who, 15), 0.24),
    home: (who) => phone ? L.spot(1, along(who, 4), 0.62) : L.spot(1, along(who, 2), 0.8),
    out: (who, lane, mines, mobs = 0) => phone ? L.spot(lane, along(who, mobs ? 1 : 13), mobs ? 0.77 : 0.62) : L.spot(lane, along(who, 10), 0.8),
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

// ../../wt/minecraft/frontend/src/table/games/minecraft/board.ts
var MOBS = /* @__PURE__ */ new Set(["folk", "monster"]);
var known = (card) => typeof card?.name === "string";
var comingOf = (card) => !known(card) || !MOBS.has(card.kind) || (card.attack ?? 0) + (card.max_health ?? card.health ?? 0) < 10 ? void 0 : card.keywords.includes("Flies") ? "sky" : card.kind === "monster" ? "ground" : "falls";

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
var turned = (a, b) => ({ r: [0, 1, 2].map((i) => (a?.r?.[i] || 0) + (b?.r?.[i] || 0)), t: [0, 1, 2].map((i) => (a?.t?.[i] || 0) + (b?.t?.[i] || 0)) });
function poseOf(f, how, t = 0) {
  const s = f.size || {}, b = Math.sin(t * 2.2) * 0.5, P = {}, rests = how === "sit" || how === "cheer";
  if (f.kind === "human") {
    if (how === "sit") Object.assign(P, { root: { t: [0, -(s.lh - s.ld / 2 - 0.3), 0] }, legL: { r: [-88, 14, 0] }, legR: { r: [-88, -14, 0] }, body: { r: [-6, 0, 0] }, head: { r: [16, -14, 13] }, armL: { r: [-26, 0, 0] }, armR: { r: [-30, 0, 0] }, right: { r: [84, 0, 0] }, left: { r: [40, 0, 0] } });
    else if (how === "guard") Object.assign(P, { legL: { r: [14, 0, 0] }, legR: { r: [-14, 0, 0] }, body: { r: [4, 0, 0] }, armL: { r: [-46, 0, 0] }, armR: { r: [-58 + b, 0, 0] }, right: { r: [36, 0, 0] }, left: { r: [46, 0, 0] }, head: { r: [-3, 0, 0] } });
    else if (how === "held") Object.assign(P, { legL: { r: [26, 0, -8] }, legR: { r: [-22, 0, 8] }, body: { r: [6, 0, 0] }, armL: { r: [-34, 0, -52] }, armR: { r: [-158, 0, 12] }, right: { r: [66, 0, 0] }, head: { r: [-6, 0, 0] } });
    else if (how === "strike") Object.assign(P, { legL: { r: [32, 0, 0] }, legR: { r: [-36, 0, 0] }, body: { r: [20, -20, 0] }, armL: { r: [30, 0, 0] }, armR: { r: [-78, 0, 0] }, right: { r: [62, 0, 0] }, head: { r: [-14, 14, 0] } });
    else if (how === "walk") Object.assign(P, { legL: { r: [28 * Math.sin(t * 9), 0, 0] }, legR: { r: [-28 * Math.sin(t * 9), 0, 0] }, armL: { r: [-24 * Math.sin(t * 9), 0, 0] }, armR: { r: [-30, 0, 0] }, right: { r: [30, 0, 0] } });
    else if (how === "work") Object.assign(P, { legL: { r: [10, 0, 0] }, legR: { r: [-16, 0, 0] }, body: { r: [16, 0, 0] }, armL: { r: [-64, 0, 0] }, armR: { r: [-112, 0, 0] }, right: { r: [44, 0, 0] } });
    else if (how === "roar") Object.assign(P, { legL: { r: [12, 0, -10] }, legR: { r: [-12, 0, 10] }, body: { r: [-12, 0, 0] }, armL: { r: [-34, 0, -74] }, armR: { r: [-34, 0, 74] }, right: { r: [40, 0, 0] }, head: { r: [-22, 0, 0] } });
    else if (how === "cheer") Object.assign(P, { legL: { r: [6, 0, -9] }, legR: { r: [-6, 0, 9] }, body: { r: [-5, 0, 0] }, armL: { r: [-22 + b, 0, -38] }, armR: { r: [-172 - b * 3, 0, -26] }, right: { r: [160, 0, 0] }, head: { r: [-9, 0, 0] } });
    else Object.assign(P, { armL: { r: [4, 0, -4] }, armR: { r: [-24, 0, 4] }, right: { r: [44, 0, 0] }, head: { r: [b, 0, 0] } });
    if (f.name.startsWith("Zombie") && !rests) {
      P.armL = { r: [-84, 0, 0] };
      P.armR = { r: [-78, 0, 0] };
    }
    if (f.name === "Skeleton Archer" && how !== "sit") {
      P.armL = { r: [-88, 0, 0] };
      P.left = { r: [88, 0, 0] };
      P.armR = { r: [-80, -34, 0] };
    }
    if (f.name === "Pillager Patrol" && how !== "sit") {
      P.armR = { r: [-82, 0, 0] };
      P.right = { r: [82, 0, 0] };
      P.armL = { r: [-70, 30, 0] };
    }
    if (f.name === "Pillager Patrol" && how === "sit") P.right = { r: [38, 0, 0] };
    if (f.name === "Village Guard" && how !== "sit") {
      P.armR = { r: [-30, 0, 0] };
      P.right = { r: [30, 0, 0] };
      P.armL = { r: [-60, 0, 0] };
      P.left = { r: [60, 0, 0] };
    }
    if (f.name === "Iron Golem") {
      delete P.right;
      if (!rests) {
        P.armL = { r: [-10, 0, -3] };
        P.armR = { r: [-16, 0, 3] };
      }
    }
    if (f.name === "Enderman" && !rests) {
      P.armL = { r: [-6, 0, 0] };
      P.armR = { r: [-10, 0, 0] };
    }
  } else if (f.kind === "beast") {
    const h = f.legs[1];
    if (how === "sit") Object.assign(P, { root: { t: [0, -h + 1, 0] }, legFL: { r: [-86, 10, 0], t: [0, -0.4, 1] }, legFR: { r: [-86, -10, 0], t: [0, -0.4, 1] }, legBL: { r: [-80, 24, 0] }, legBR: { r: [-80, -24, 0] }, head: { r: [16, 8, 6], t: [0, -2.4, 0] }, tail: { r: [20, 30, 0] } });
    else if (how === "roar" || how === "cheer") Object.assign(P, { root: { r: [-16, 0, 0] }, legFL: { r: [-34, 0, 0] }, legFR: { r: [-18, 0, 0] }, legBL: { r: [16, 0, 0] }, legBR: { r: [16, 0, 0] }, head: { r: [-20, 0, 0] }, tail: { r: [-40, 0, 0] } });
    else if (how === "strike") Object.assign(P, { root: { r: [-10, 0, 0] }, legFL: { r: [-40, 0, 0] }, legFR: { r: [-30, 0, 0] }, legBL: { r: [30, 0, 0] }, legBR: { r: [24, 0, 0] }, head: { r: [14, 0, 0] } });
    else Object.assign(P, { legFL: { r: [-10, 0, 0] }, legFR: { r: [8, 0, 0] }, legBL: { r: [10, 0, 0] }, legBR: { r: [-8, 0, 0] }, head: { r: [b, 0, 0] }, tail: { r: [-24, 0, 0] } });
  } else if (f.kind === "snow") {
    P.armR = { r: [0, -30, how === "sit" ? -34 : 8] };
    P.armL = { r: [0, 30, how === "sit" ? 34 : -8] };
    if (how === "sit") {
      P.head = { r: [20, 0, 6] };
      P.body = { r: [0, 0, 0] };
    }
  } else if (f.kind === "creep") {
    if (how === "strike") Object.assign(P, { body: { r: [10, 0, 0] }, legFL: { r: [-30, 0, 0] }, legBR: { r: [-30, 0, 0] }, legFR: { r: [30, 0, 0] }, legBL: { r: [30, 0, 0] } });
    if (how === "sit") Object.assign(P, { root: { t: [0, -2, 0] }, legFL: { r: [-70, 0, 0], t: [0, -1, 0] }, legFR: { r: [-70, 0, 0], t: [0, -1, 0] }, legBL: { r: [70, 0, 0], t: [0, -1, 0] }, legBR: { r: [70, 0, 0], t: [0, -1, 0] }, head: { r: [16, 0, 0] } });
  } else if (f.kind === "spider") {
    if (how === "sit") {
      P.root = { t: [0, -2.4, 0] };
      P.head = { r: [16, 0, 0] };
    } else P.body = { r: [-6, 0, 0] };
  }
  for (const k in f.rest || {}) P[k] = turned(f.rest[k], P[k]);
  return P;
}

// ../../wt/minecraft/frontend/src/table/games/minecraft/scene/folk2.js
var face = (v, x, y, z, s, rows3, c) => rows3.forEach((row, r) => [...row].forEach((ch, i) => {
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
var shells = /* @__PURE__ */ new WeakMap();
function shellOf(v) {
  let out = shells.get(v);
  if (out) return out;
  out = [];
  for (let y = 0; y < v.h; y++) for (let z = 0; z < v.d; z++) for (let x = 0; x < v.w; x++) {
    if (v.at(x, y, z) && !(v.at(x - 1, y, z) && v.at(x + 1, y, z) && v.at(x, y - 1, z) && v.at(x, y + 1, z) && v.at(x, y, z - 1) && v.at(x, y, z + 1))) out.push(x + 0.5, y + 0.5, z + 0.5);
  }
  shells.set(v, out);
  return out;
}
var WIDE = 256;
var HIGH = 128;
var NUMBER = 127;
var shapes = /* @__PURE__ */ new WeakMap();
function shapeOf({ fig, size, up }, yaw, places) {
  let of = shapes.get(fig);
  if (!of) shapes.set(fig, of = /* @__PURE__ */ new Map());
  const key = [size, up, yaw, places.phone].join();
  let shape = of.get(key);
  if (shape) return shape;
  const { cam, L } = places, at = L.spot(1, 0.5), [x0, y0] = cam.project(at), cell = cam.scaleAt(at) / U;
  let [left, right] = [0, 0];
  const [stands, sits] = ["guard", "sit"].map((how) => {
    const cells = /* @__PURE__ */ new Set();
    for (const { vox, M } of fig.items([at[0], at[1] + up, at[2]], yaw, poseOf(fig, how, 0), { size })) {
      const shell = shellOf(vox), all = mat.mul(M, mat.scale(1 / U, 1 / U, 1 / U));
      for (let k = 0; k < shell.length; k += 3) {
        const [px, py] = cam.project(mat.apply(all, [shell[k], shell[k + 1], shell[k + 2]])), x = (px - x0) / cell;
        if (how === "guard") [left, right] = [Math.min(left, x - 0.5), Math.max(right, x + 0.5)];
        cells.add(Math.round(x) + WIDE * Math.round((py - y0) / cell));
      }
    }
    return [...cells];
  });
  of.set(key, shape = { stands, sits, left: -left, right });
  return shape;
}
var PLATE = { left: -26, top: -6, width: 52, height: 20 };
function leastSeen(all, places) {
  const { cam, L, phone } = places, [mx, my] = cam.project(L.spot(1, 0.5)), before = new Int8Array(WIDE * HIGH);
  const put = all.map(({ shape, at }) => {
    const [x, y] = cam.project(at), cell = cam.scaleAt(at) / U;
    return { y, cell, shape, from: Math.round((x - mx) / cell) + WIDE / 2 + WIDE * Math.round((y - my) / cell + HIGH * 0.6) };
  }).sort((a, b) => a.y - b.y);
  put.forEach(({ shape, from }, i) => {
    for (const c of shape.stands) if (from + c >= 0) before[from + c] = i + 1;
  });
  const seen = ({ shape: { stands, sits }, from }, i) => Math.min(...[stands, sits].map((cells) => cells.reduce((n, c) => n + (before[from + c] <= i + 1 ? 1 : 0), 0) / cells.length));
  if (phone) put.forEach(({ cell, from }) => {
    for (let y = Math.round(PLATE.top / cell); y < (PLATE.top + PLATE.height) / cell; y++) before.fill(NUMBER, from + WIDE * y + Math.round(PLATE.left / cell), from + WIDE * y + Math.round((PLATE.left + PLATE.width) / cell));
  });
  return Math.min(...put.map(seen));
}
var ENOUGH = 0.72;
var HALF = 0.56;
var [BACK, MIDDLE2, FRONT] = [0.3, 0.58, 0.84];
var DEPTHS = [
  [[MIDDLE2]],
  [[MIDDLE2, MIDDLE2], [BACK, FRONT], [FRONT, BACK], [0.2, 0.9], [0.9, 0.2]],
  [[FRONT, BACK, FRONT], [BACK, FRONT, BACK]],
  [[BACK, FRONT, BACK, FRONT], [FRONT, BACK, FRONT, BACK], [FRONT, BACK, BACK, FRONT], [BACK, FRONT, FRONT, BACK]]
];
var EDGE = { alone: 14, joined: 19, brook: 55 };
var NUMBERS = 9.2;
var AIR = 1.5;
var CENTRE = 35.5;
function alongOf(shapes2, joined) {
  const from = joined ? EDGE.joined : EDGE.alone, room = EDGE.brook - from - shapes2[0].left - shapes2[shapes2.length - 1].right;
  const gaps = shapes2.slice(1).map((s, i) => shapes2[i].right + s.left + AIR), all = gaps.reduce((a, b) => a + b, 0);
  const spare = room - all, k = spare >= 0 ? 1 : room / all;
  let x = from + shapes2[0].left + (spare >= 0 ? Math.max(0, Math.min(spare, CENTRE - all / 2 - from - shapes2[0].left)) : 0);
  return [x, ...gaps.map((g) => x += Math.max(NUMBERS, g * k))];
}
var SPOTS = {
  you: {
    alone: [[[[21, 0.5]]], [[[17, 0.24], [23, 0.77]], [[13, 0.64], [32, 0.4]]], [[[13, 0.62], [29, 0.22], [29, 0.8]], [[17, 0.25], [14, 0.78], [30, 0.5]]], [[[17, 0.24], [12, 0.78], [31, 0.23], [31, 0.76]]]],
    joined: [[[[21, 0.45]]], [[[20, 0.22], [24, 0.77]], [[17, 0.4], [34, 0.5]]], [[[16, 0.5], [30, 0.2], [33, 0.8]], [[17, 0.25], [22, 0.77], [34, 0.5]]], [[[17, 0.25], [20, 0.8], [33, 0.2], [35, 0.74]]]]
  },
  foe: {
    alone: [[[[18, 0.55]]], [[[19, 0.23], [19, 0.78]], [[13, 0.64], [32, 0.4]]], [[[13, 0.62], [31, 0.2], [30, 0.8]], [[18, 0.25], [14, 0.77], [30, 0.5]]], [[[18, 0.22], [11, 0.77], [34, 0.2], [29, 0.8]]]],
    joined: [[[[21, 0.45]]], [[[22, 0.22], [24, 0.79]], [[18, 0.4], [34, 0.5]]], [[[19, 0.5], [33, 0.2], [31, 0.8]], [[18, 0.2], [22, 0.78], [32, 0.5]]], [[[17, 0.2], [17, 0.78], [34, 0.2], [35, 0.8]]]]
  }
};
var orders = (n) => n < 2 ? [[0]] : orders(n - 1).flatMap((o) => Array.from({ length: n }, (_, i) => [...o.slice(0, n - 1 - i), n - 1, ...o.slice(n - 1 - i)]));
var known2 = /* @__PURE__ */ new WeakMap();
var numbers = /* @__PURE__ */ new WeakMap();
var figures = 0;
var numberOf = (fig) => numbers.get(fig) ?? (numbers.set(fig, ++figures), figures);
function standIn(places, who, lane, mobs, player) {
  if (!mobs.length) return [];
  let of = known2.get(places);
  if (!of) known2.set(places, of = /* @__PURE__ */ new Map());
  const key = [who, lane, !!player, ...mobs.map((m) => [numberOf(m.fig), m.size, m.up].join(" "))].join();
  const was = of.get(key);
  if (was) return was;
  const { L, phone, size } = places, along = (x) => (who === "you" ? x : L.lane - x) / L.lane;
  const its = mobs.map((m) => shapeOf(m, places.yaw(who), places)), mirrored = its.map((s) => who === "you" ? s : { ...s, left: s.right, right: s.left });
  const n = Math.min(4, mobs.length) - 1;
  const inRow = (o) => {
    const xs = alongOf(o.map((i) => mirrored[i]), !!player);
    return DEPTHS[n].map((depths) => o.map((_, i) => [xs[o.indexOf(i)], depths[o.indexOf(i)]]));
  };
  const [came, ...other] = orders(n + 1), ways = phone ? [came, ...other].flatMap((o) => SPOTS[who][player ? "joined" : "alone"][n].map((spots) => o.map((i) => spots[i]))) : inRow(came);
  const own = player && { shape: shapeOf({ fig: hero(void 0), size: size.you, up: 0 }, places.yaw(who), places), at: player };
  let best = [], most = -1;
  const look2 = (all, enough) => {
    for (const way of all) {
      if (most >= enough) return;
      const at = mobs.map((_, i) => L.spot(lane, along(way[Math.min(i, n)][0]), way[Math.min(i, n)][1])), seen = leastSeen([...its.map((shape, i) => ({ shape, at: at[i] })), ...own ? [own] : []], places);
      if (seen > most) [best, most] = [at, seen];
    }
  };
  look2(ways, ENOUGH);
  if (!phone && most < HALF) look2(other.flatMap(inRow), HALF);
  of.set(key, best);
  return best;
}

// ../../wt/minecraft/frontend/src/table/games/minecraft/scene/things.js
var still = (name, v, o = {}) => {
  const f = new Fig(name);
  f.part("all", v, [0, 0, 0], [-v.w / 2, 0, -v.d / 2]);
  f.kind = "still";
  f.vox = v;
  Object.assign(f, o);
  return f;
};
var BRICK = [14866888, 13879735, 15722456, 13089963];
var BLACK = [5919075, 5064022, 6774129, 4406091];
var LOG = [9133634, 8015928, 10185805];
var PLANK = [13080160, 12159058, 13870447];
var masonry = (list, joint, bw = 7, bh = 4) => (x, y, z) => {
  const r = Math.floor(y / bh), s = x + (r & 1 ? 4 : 0), t = z + (r & 1 ? 4 : 0);
  return y % bh === bh - 1 ? joint : s % bw === 0 && t % bw !== 0 || t % bw === 0 && s % bw !== 0 ? joint : pal(list, Math.floor(s / bw), r, Math.floor(t / bw), 2);
};
function cracked(v, lost, seed = 1) {
  if (lost <= 0) return v;
  const o = new Vox(v.w, v.h, v.d);
  o.c.set(v.c);
  const runs = Math.ceil(lost * 9);
  for (let k = 0; k < runs; k++) {
    let x = Math.floor(v.w * (0.25 + 0.5 * hash(k, seed, 1))), y = Math.floor(v.h * (0.3 + 0.5 * hash(k, seed, 2))), dx = hash(k, seed, 3) > 0.5 ? 1 : -1, dy = hash(k, seed, 4) > 0.5 ? 1 : -1;
    const top = k % 3 === 2, len = 7 + Math.floor(lost * 9);
    for (let i = 0; i < len; i++) {
      if (hash(k, i, 5, seed) > 0.45) x += dx;
      if (hash(k, i, 6, seed) > 0.4) y += dy;
      if (top) {
        for (let q = v.h - 1; q > 0; q--) if (o.at(x, q, y)) {
          o.put(x, q, y, 1906726, MATTE, 0);
          break;
        }
      } else for (let q = v.d - 1; q >= 0; q--) if (o.at(x, y, q)) {
        o.put(x, y, q, 1906726, MATTE, 0);
        if (lost > 0.45 && hash(k, i, 7) > 0.55) {
          o.box(x, y, q, 1, 1, 1, -1);
          if (o.at(x, y, q - 1)) o.put(x, y, q - 1, 1906726, MATTE, 0);
        }
        break;
      }
      for (const X of [0, v.w - 1]) if (k % 4 === 1) {
        for (let a = X, s = X ? -1 : 1; a >= 0 && a < v.w; a += s) if (o.at(a, y, x % v.d)) {
          o.put(a, y, x % v.d, 1906726, MATTE, 0);
          break;
        }
      }
    }
  }
  if (lost > 0.3) for (let k = 0; k < lost * 7; k++) {
    const x = Math.floor(hash(k, seed, 8) * v.w), z = Math.floor(v.d - 1 - hash(k, seed, 9) * v.d * 0.6), s = 2 + Math.floor(hash(k, seed, 10) * 2.6);
    for (let y = v.h - 1; y > v.h * 0.35; y--) if (o.at(x, y, z)) {
      o.cut(x - 1, y - s + 1, z - 1, s + 1, s, s + 1);
      break;
    }
  }
  return o;
}
var MAKE = {
  Wall(side2) {
    const w = 16, d = 15, v = new Vox(w, 16, d), c = side2 ? masonry(BLACK, 2893108) : masonry(BRICK, 11115402);
    v.box(0, 0, 0, w, 12, d, c);
    v.box(0, 11, 0, w, 1, d, (x, y, z) => pal(side2 ? BLACK : BRICK, x >> 1, y, z >> 1, 4));
    if (side2) {
      for (const [x, z] of [[1, 2], [6, 2], [11, 2], [1, 10], [6, 10], [11, 10]]) {
        v.box(x, 12, z, 3, 2, 3, (a, b, e) => pal(BLACK, a, b, e));
        v.box(x + 1, 14, z + 1, 1, 2, 1, 15129800);
      }
    } else for (const x of [0, 6, 12]) {
      v.box(x, 12, 0, 4, 3, 4, c);
      v.box(x, 12, d - 4, 4, 3, 4, c);
    }
    if (!side2) {
      v.box(5, 0, d - 1, 1, 1, 1, 10128507);
      for (const [x, y] of [[2, 9], [3, 8], [3, 9], [12, 3], [13, 3], [13, 4]]) v.put(x, y, d - 1, 8367704, LEAF);
    }
    return v;
  },
  "Iron Door"() {
    const v = new Vox(16, 19, 9);
    v.box(0, 0, 0, 16, 19, 9, masonry(BRICK, 11115402));
    v.cut(3, 0, 5, 10, 16, 4);
    v.box(3, 0, 3, 10, 16, 3, (x, y) => y % 5 === 4 || x === 7 ? 9147302 : pal([14673134, 13818084], x >> 1, y >> 1, 1), METAL);
    v.box(4, 10, 5, 3, 3, 1, 3095125);
    v.box(9, 10, 5, 3, 3, 1, 3095125);
    v.box(10, 6, 6, 1, 2, 1, 15909194, METAL);
    return v;
  },
  Bed(side2) {
    const v = new Vox(17, 13, 14), q = side2 ? [11872319, 10690874, 12858954] : [3112912, 2781887, 3902682], m = (x) => side2 ? x : 16 - x, B = (x, y, z, w, h, d, c, k) => v.box(side2 ? 17 - x - w : x, y, z, w, h, d, c, k);
    const wood = side2 ? 4863296 : 9133634;
    for (const z of [0, 12]) {
      B(0, 0, z, 2, 11, 2, wood);
      B(15, 0, z, 2, 6, 2, wood);
    }
    B(0, 3, 1, 1, 7, 12, (x, y, z) => pal(side2 ? [5521483, 4798015] : LOG, x, y, z >> 1));
    B(16, 2, 1, 1, 3, 12, wood);
    B(1, 2, 0, 15, 2, 14, wood);
    B(1, 4, 1, 15, 2, 12, 16117730, CLOTH);
    B(1, 6, 2, 4, 2, 10, 16777215, CLOTH);
    B(5, 6, 0, 11, 1, 14, (x, y, z) => pal(q, x >> 1, 0, z >> 1), CLOTH);
    B(5, 4, 13, 11, 2, 1, (x, y) => pal(q, x >> 1, y, 1), CLOTH);
    B(5, 6, 0, 2, 1, 14, 16117730, CLOTH);
    B(5, 4, 13, 2, 2, 1, 16117730, CLOTH);
    B(9, 7, 3, 6, 1, 8, (x, y, z) => pal(q, x >> 1, 3, z >> 1), CLOTH);
    return v;
  },
  "Crafting Table"() {
    const v = new Vox(16, 18, 14);
    v.box(1, 0, 1, 14, 9, 12, (x, y, z) => (x === 1 || x === 14 || z === 12 || z === 1) && y % 9 === 8 ? 7226928 : pal(PLANK, x >> 2, y >> 1, z >> 2));
    for (const x of [1, 13]) for (const z of [1, 11]) v.box(x, 0, z, 2, 9, 2, 8015928);
    v.box(0, 9, 0, 16, 2, 14, (x, y, z) => x === 0 || x === 15 || z === 0 || z === 13 ? 8015928 : pal([14265720, 13344102], x >> 2, y, z >> 1));
    v.box(4, 3, 13, 8, 1, 1, 13620962, METAL);
    v.box(3, 3, 13, 1, 3, 1, 8015928);
    v.box(6, 5, 13, 5, 1, 1, 4928555);
    v.box(2, 11, 3, 1, 1, 7, 8015928);
    v.box(1, 11, 9, 3, 2, 2, 12173519, METAL);
    v.box(7, 11, 2, 7, 1, 5, 16050898, CLOTH);
    v.box(8, 11, 3, 5, 1, 3, (x, y, z) => x + z & 1 ? 5998264 : null);
    v.box(8, 11, 9, 4, 3, 3, masonry(BRICK, 11115402, 4, 3));
    v.box(12, 11, 10, 2, 5, 2, 6003408, GEM);
    return v;
  },
  Furnace() {
    const v = new Vox(16, 20, 14);
    v.box(1, 0, 0, 14, 13, 13, masonry([10262438, 9275544, 11249331], 6512240));
    v.box(3, 1, 12, 10, 6, 2, 5920102);
    v.cut(4, 2, 10, 8, 4, 4);
    v.box(4, 2, 9, 8, 1, 4, 3814468);
    v.box(4, 2, 10, 8, 3, 2, (x, y, z) => hash(x, y, z) > 0.3 ? 16752688 : 16767080, FIRE);
    v.box(4, 9, 13, 8, 1, 1, 3814468);
    v.box(10, 13, 2, 4, 6, 4, masonry([9275544, 8222858], 5920102, 4, 3));
    v.box(11, 18, 3, 2, 1, 2, 2827829);
    return v;
  },
  "Farm Plot"() {
    const v = new Vox(16, 16, 20);
    v.box(0, 0, 0, 16, 2, 20, (x, y, z) => x === 0 || x === 15 || z === 0 || z === 19 ? 9133634 : z % 4 === 1 ? 5913132 : 7293495);
    v.box(0, 1, 9, 16, 1, 2, 4629956, WATER);
    for (let x = 1; x < 15; x++) for (const z of [3, 4, 6, 7, 12, 13]) {
      const h = 5 + Math.floor(hash(x, z) * 4);
      for (let k = 0; k < h; k++) v.put(x, 2 + k, z, k > h - 4 ? pal([15911244, 16768110, 14725178], x, k, z) : pal([12036414, 10663240], x, k, z), LEAF, 0.08);
    }
    for (let x = 2; x < 15; x += 4) {
      v.box(x, 2, 16, 3, 3, 3, pal([15764008, 15039004], x, 0, 0));
      v.box(x + 1, 5, 17, 1, 1, 1, 6261310);
    }
    return v;
  },
  Chest() {
    const v = new Vox(14, 12, 12);
    v.box(0, 0, 0, 14, 11, 11, (x, y, z) => x === 0 || x === 13 || y === 0 || y === 6 || y === 10 ? 7226928 : pal([12089922, 11038008, 13011536], x >> 2, y >> 1, z >> 2));
    v.box(6, 5, 11, 2, 3, 1, 15909194, METAL);
    for (const x of [2, 11]) v.paint(x, 0, 0, 1, 11, 11, 14263361, METAL);
    return v;
  },
  "Village Watchtower"() {
    const v = new Vox(17, 36, 17);
    for (const [x, z] of [[1, 1], [13, 1], [1, 13], [13, 13]]) v.box(x, 0, z, 3, 27, 3, (a, b, c) => pal(LOG, a, b >> 1, c));
    v.box(2, 0, 2, 13, 5, 13, masonry(BRICK, 11115402, 5, 3));
    for (const y of [9]) {
      v.box(1, y, 14, 15, 1, 1, 8015928);
      v.box(1, y, 2, 15, 1, 1, 8015928);
    }
    for (let k = 0; k < 9; k++) {
      v.put(4 + k, 6 + k, 15, 10185805);
      v.put(12 - k, 6 + k, 15, 10185805);
    }
    v.box(0, 15, 0, 17, 2, 17, (x, y, z) => pal(PLANK, x >> 2, y, z >> 1));
    for (const z of [0, 16]) v.box(0, 17, z, 17, 3, 1, (x, y) => y === 19 || x % 4 === 0 ? 10185805 : null);
    for (const x of [0, 16]) v.box(x, 17, 0, 1, 3, 17, (x1, y, z) => y === 19 || z % 4 === 0 ? 10185805 : null);
    for (let k = 0; k < 5; k++) v.box(k * 2 - 1, 27 + k, k * 2 - 1, 19 - k * 4, 1, 19 - k * 4, (x, y, z) => pal([3112902, 2781876, 3837395], x >> 1, y, z >> 1));
    v.box(8, 32, 8, 1, 4, 1, 15909194, METAL);
    v.box(6, 17, 6, 5, 4, 4, 5929128);
    v.box(6, 21, 6, 5, 4, 4, 14197374);
    v.box(5, 24, 5, 7, 2, 6, 11449798, METAL);
    v.box(4, 20, 10, 9, 1, 1, 8213048);
    return v;
  },
  Beacon() {
    const v = new Vox(16, 24, 16);
    v.box(0, 0, 0, 16, 4, 16, (x, y, z) => y === 3 ? 15853263 : pal([14933458, 14077892], x >> 2, y, z >> 2), METAL);
    v.box(2, 4, 2, 12, 2, 12, 4012634);
    for (const [x, z] of [[2, 2], [13, 2], [2, 13], [13, 13]]) v.box(x, 6, z, 1, 10, 1, 14677759, METAL);
    for (const y of [15]) {
      v.box(2, y, 2, 12, 1, 1, 14677759, METAL);
      v.box(2, y, 13, 12, 1, 1, 14677759, METAL);
      v.box(2, y, 2, 1, 1, 12, 14677759, METAL);
      v.box(13, y, 2, 1, 1, 12, 14677759, METAL);
    }
    v.ball(8, 11, 8, 3.4, 4.6, 3.4, (x, y, z) => pal([8253670, 11075572, 6282464], x, y, z), GLOW);
    return v;
  },
  "Monster Spawner"() {
    const v = new Vox(16, 17, 16);
    v.box(0, 0, 0, 16, 2, 16, (x, y, z) => pal(BLACK, x >> 1, y, z >> 1));
    const bar = (x, y, z, w, h, d) => v.box(x, y, z, w, h, d, 3817304, METAL);
    for (const a of [1, 5, 10, 14]) {
      bar(a, 2, 1, 1, 13, 1);
      bar(a, 2, 14, 1, 13, 1);
      bar(1, 2, a, 1, 13, 1);
      bar(14, 2, a, 1, 13, 1);
    }
    for (const y of [5, 10, 15]) {
      bar(1, y, 1, 14, 1, 1);
      bar(1, y, 14, 14, 1, 1);
      bar(1, y, 1, 1, 1, 14);
      bar(14, y, 1, 1, 1, 14);
    }
    bar(1, 15, 1, 14, 1, 14);
    v.box(6, 2, 6, 4, 2, 4, 16742972, FIRE);
    v.box(7, 4, 7, 2, 2, 2, 16762458, FIRE);
    v.box(5, 6, 6, 6, 5, 5, (x, y, z) => pal([7316316, 5933644], x, y, z));
    v.box(6, 8, 10, 1, 1, 1, 16769130, EYE);
    v.box(9, 8, 10, 1, 1, 1, 16769130, EYE);
    return v;
  },
  Torch() {
    const v = new Vox(6, 17, 6);
    v.box(1, 0, 1, 4, 2, 4, (x, y, z) => pal(BRICK, x, y, z));
    v.box(2, 2, 2, 2, 9, 2, (x, y, z) => pal(LOG, x, y >> 1, z));
    v.box(1, 10, 1, 4, 1, 4, 3814468);
    v.box(1, 11, 1, 4, 2, 4, 16751152, FIRE);
    v.box(2, 13, 2, 2, 2, 2, 16767080, FIRE);
    v.box(2, 15, 2, 1, 1, 1, 16773296, FIRE);
    return v;
  },
  Lamp() {
    const v = new Vox(11, 26, 7);
    v.box(1, 0, 1, 5, 2, 5, (x, y, z) => pal(COL.cobble, x, y, z));
    v.box(2, 2, 2, 3, 20, 3, (x, y, z) => pal(LOG, x, y >> 1, z));
    v.box(2, 21, 2, 8, 2, 3, 8015928);
    v.box(8, 20, 3, 1, 1, 1, 3814468, METAL);
    v.box(6, 19, 1, 5, 1, 5, 3814468, METAL);
    v.box(7, 15, 2, 3, 4, 3, 16758344, FIRE);
    v.box(6, 14, 1, 5, 1, 5, 3814468, METAL);
    for (const [a, b] of [[6, 1], [10, 1], [6, 5], [10, 5]]) v.box(a, 15, b, 1, 4, 1, 3814468, METAL);
    return v;
  }
};
var cacheT = {};
function thing(name, side2 = 0, lost = 0) {
  if (FIGS[name]) return FIGS[name];
  const step = lost <= 0 ? 0 : Math.ceil(lost * 4), k = name + side2 + "/" + step;
  return cacheT[k] ??= still(name, cracked(MAKE[name](side2), step / 4, name.length + side2));
}
function lode(lane, depth, side2) {
  const v = new Vox(20, 30, 13);
  if (lane === 0) {
    const bark = (x, y, z) => pal(LOG, x, y >> 1, z), ring = (cx, cz) => (x, y, z) => {
      const r = Math.max(Math.abs(x + 0.5 - cx), Math.abs(z + 0.5 - cz));
      return Math.floor(r) % 2 ? 14264424 : 15715218;
    };
    v.box(1, 0, 1, 10, 9, 9, bark);
    v.box(0, 0, 0, 12, 2, 11, bark);
    v.box(2, 9, 2, 8, 1, 7, ring(6, 5.5));
    v.box(5, 10, 5, 1, 7, 1, 8015928);
    v.box(5, 14, 5, 5, 4, 1, 14673134, METAL);
    const n = depth;
    for (let k = 0; k < n; k++) {
      const x = 12 + (k === 2 ? 2 : k % 2 * 4), y = k === 2 ? 4 : 0;
      v.box(x, y, 2, 4, 4, 10, (a, b, c) => c === 11 ? (a - x === 1 || a - x === 2) && (b - y === 1 || b - y === 2) ? 14264424 : 15715218 : bark(a, b, c));
    }
  } else {
    const g = lane === 1 ? COL.stone : COL.deep, s = rock(g), h = 9 + depth * 2;
    v.box(1, 0, 1, 17, h, 9, (x, y, z) => {
      const e = (x === 1 || x === 17) + (y >= h - 2) + (z === 9);
      return e > 1 && hash(x >> 1, y >> 1, z >> 1) > 0.35 ? null : mixHex(s(x, y, z), 16777215, lane === 1 ? 0.1 : 0.06);
    });
    v.box(4, h - 1, 2, 9, 3, 6, (x, y, z) => hash(x >> 1, y, z >> 1, 2) > 0.25 ? mixHex(s(x, y, z), 16777215, 0.14) : null);
    v.box(0, 0, 8, 19, 3, 4, (x, y, z) => hash(x >> 1, y >> 1, z >> 1, 4) > 0.45 ? s(x + 5, y, z) : null);
    const put = (kind, spots) => spots.forEach(([x, y, w, q], i) => {
      for (let a = 0; a < w; a++) for (let b = 0; b < q; b++) for (let z = 12; z > 0; z--) if (v.at(x + a, y + b, z)) {
        v.put(x + a, y + b, z + (hash(a, b, i) > 0.5 ? 1 : 0), pick(ORES[kind], hash(a, b, i, 3)), kind === "iron" ? METAL : GEM, 0.05);
        v.put(x + a, y + b, z, pick(ORES[kind], hash(a, b, i, 3)), kind === "iron" ? METAL : GEM, 0.05);
        break;
      }
    });
    if (lane === 1) {
      if (depth > 1) put("iron", [[4, 4, 3, 2], [12, 7, 2, 2]]);
      if (depth > 2) put("iron", [[8, 9, 3, 2], [14, 3, 2, 2]]);
    } else {
      put("iron", [[3, 5, 3, 2]]);
      put("redstone", [[11, 4, 3, 2], [8, 8, 2, 2]]);
      if (depth > 1) put("redstone", [[14, 8, 2, 3]]);
      if (depth > 2) put("diamond", [[6, 10, 3, 3], [12, 11, 2, 2]]);
    }
  }
  return v;
}
var lodes = {};
var lodeFig = (lane, depth, side2) => lodes[lane + "/" + depth] ??= still("lode", lode(lane, depth, side2));

// ../../wt/minecraft/frontend/src/table/games/minecraft/scene/things2.js
var cut = (rows3, colours, deep = 2) => {
  const h = rows3.length, w = Math.max(...rows3.map((r) => r.length)), v = new Vox(w, h, deep);
  rows3.forEach((row, r) => [...row].forEach((ch, x) => {
    const k = colours[ch];
    if (k === void 0) return;
    const [hex, m] = Array.isArray(k) ? k : [k, MATTE];
    v.box(x, h - 1 - r, 0, 1, 1, deep, hex, m);
  }));
  return v;
};
var BLADE = [".............ee.", "............eabe", "...........eabae", "..........eabae.", ".........eabae..", "........eabae...", ".......eabae....", "..gg..eabae.....", "..ghgeabae......", "...ghgbae.......", "....ghge........", "...sgghg........", "..sts.ghg.......", ".sts...gg.......", "gts.............", "gg.............."];
var swordOf = (a, b, e, m) => () => cut(BLADE, { a: [a, m], b: [b, m], e: [e, m], g: [15120458, METAL], h: [12882479, METAL], s: 5978666, t: 8213048 });
var patch = (v, w, d, list) => v.box(0, 0, 0, w, 2, d, (x, y, z) => ((x - w / 2 + 0.5) / (w / 2)) ** 2 + ((z - d / 2 + 0.5) / (d / 2)) ** 2 > 1 + hash(x >> 1, z >> 1) * 0.1 ? null : pal(list, x >> 1, y, z >> 1));
Object.assign(MAKE, {
  "Enchanting Table"() {
    const v = new Vox(16, 20, 16);
    v.box(1, 0, 1, 14, 9, 14, (x, y, z) => y > 6 ? 11020348 : pal([3090242, 2498358, 3813458], x >> 1, y >> 1, z >> 1));
    for (const x of [1, 13]) for (const z of [1, 13]) v.box(x, 6, z, 2, 4, 2, 8253670, GEM);
    v.box(3, 9, 3, 10, 1, 10, 13122124, CLOTH);
    for (let k = 0; k < 7; k++) {
      v.box(8 + k, 12 + (k >> 1), 4, 1, 1, 8, 16117730, CLOTH);
      v.box(7 - k, 12 + (k >> 1), 4, 1, 1, 8, 16117730, CLOTH);
      v.box(8 + k, 11 + (k >> 1), 4, 1, 1, 8, 8011688, CLOTH);
      v.box(7 - k, 11 + (k >> 1), 4, 1, 1, 8, 8011688, CLOTH);
    }
    for (const [x, y, z] of [[4, 17, 6], [11, 18, 9], [8, 16, 11], [13, 16, 5], [2, 15, 11]]) v.box(x, y, z, 1, 1, 1, 13208831, GLOW);
    return v;
  },
  "Phyrexian Arena"() {
    const v = new Vox(16, 16, 16), K = [2762294, 2038824, 3814728];
    v.box(0, 0, 0, 16, 5, 16, (x, y, z) => {
      const r = Math.max(Math.abs(x - 7.5), Math.abs(z - 7.5));
      return r < 5 - (4 - y) ? null : pal(K, x >> 1, y, z >> 1);
    });
    v.box(3, 0, 3, 10, 1, 10, 9380920, GEM);
    v.box(4, 1, 4, 8, 1, 8, (x, y, z) => (x + z) % 3 ? 11740224 : 9378864, GEM);
    for (const [x, z] of [[0, 0], [13, 0], [0, 13], [13, 13]]) {
      v.box(x, 5, z, 3, 5, 3, some3([14672862, 13225674]));
      v.box(x + 1, 10, z + 1, 1, 4, 1, 15987692);
    }
    v.box(6, 5, 0, 4, 7, 2, some3([14672862, 13225674]));
    v.box(7, 9, 2, 2, 2, 1, 5824688, GLOW);
    return v;
  },
  "Mycosynth Garden"() {
    const v = new Vox(16, 20, 16);
    patch(v, 16, 16, [3814728, 2762294, 4867680]);
    const M = [10475716, 8176814, 12905696];
    for (const [x, z, h, r] of [[7, 5, 13, 4], [3, 10, 8, 3], [12, 10, 9, 3], [7, 13, 5, 2]]) {
      v.box(x, 2, z, 2, h, 2, 13225674, METAL);
      v.box(x + 1 - r, h + 1, z + 1 - r, r * 2, 2, r * 2, some3(M), METAL);
      v.box(x + 2 - r, h + 3, z + 2 - r, r * 2 - 2, 1, r * 2 - 2, 15005680, METAL);
      v.box(x + 1 - r, h, z + 1 - r, 1, 1, 1, 1380892);
      v.box(x + r, h, z + r, 1, 1, 1, 5824688, GLOW);
    }
    return v;
  },
  "Iron Sword": swordOf(15988731, 12831708, 8357532, METAL),
  "Diamond Sword": swordOf(10483696, 5823708, 2327951, GEM),
  "Iron Pickaxe": () => cut(["....eeeeee......", "...eaabbbbee....", "...ee.eebbbbe...", "........tebbbe..", ".......tst.ebbe.", "......tst...ebe.", ".....tst....ebbe", "....tst......ebe", "...tst.......ebe", "..tst........ebe", ".tst.........ee.", "tst.............", "st.............."], { a: [16777215, METAL], b: [13818084, METAL], e: [8818082, METAL], t: 5978666, s: 9133634 }),
  "Diamond Armor": () => cut([".eee......eee.", "eaabe....ebbce", "eaabbeeeebbbce", "eabbbbbbbbbbce", "eebbbbbbbbbcee", ".eebbbabbbbce.", "...ebaabbbce..", "...ebabbbbce..", "...ebbbbbbce..", "...ebbbbbcce..", "...eebbbccee..", "....eeeeeee..."], { a: [14090235, GEM], b: [7268066, GEM], c: [3782847, GEM], e: [1929082, GEM] }, 4),
  "Explore Map": () => {
    const v = new Vox(18, 16, 3);
    v.box(0, 0, 0, 18, 16, 1, (x, y) => (x === 0 || x === 17 || y === 0 || y === 15) && hash(x, y) > 0.6 ? null : pal([15654836, 14930335], x >> 1, y >> 1, 0), CLOTH);
    v.box(2, 2, 1, 14, 12, 1, (x, y) => {
      const r = Math.hypot(x - 6, y - 9), s = Math.hypot(x - 13, y - 5);
      return r < 3.4 ? pal([7119444, 8830818], x, y, 0) : s < 2.6 ? 9671079 : Math.abs(y - 5 - Math.sin(x * 0.6)) < 1 ? 6009040 : null;
    }, CLOTH);
    for (const [x, y] of [[11, 10], [12, 11], [13, 12], [13, 10], [11, 12]]) v.box(x, y, 1, 1, 1, 2, 13841455, CLOTH);
    return v;
  },
  "Strip Mine": () => {
    const v = new Vox(20, 17, 14), s = rock(COL.stone);
    v.box(0, 0, 0, 20, 16, 12, s);
    v.cut(5, 0, 3, 10, 12, 9);
    v.box(4, 0, 9, 2, 13, 2, 9133634);
    v.box(14, 0, 9, 2, 13, 2, 9133634);
    v.box(3, 12, 9, 14, 2, 2, 10185805);
    v.box(5, 0, 3, 10, 1, 11, (x, y, z) => z % 3 ? null : 8015928);
    v.box(6, 1, 3, 1, 1, 11, 12172491, METAL);
    v.box(13, 1, 3, 1, 1, 11, 12172491, METAL);
    for (const [x, y] of [[1, 4], [2, 9], [17, 6], [17, 11], [1, 13]]) v.box(x, y, 11, 2, 2, 2, 15774860, METAL);
    v.box(7, 3, 5, 6, 3, 5, 5920102, METAL);
    v.box(8, 6, 6, 4, 1, 3, (x, y, z) => pal([15774860, 15874124, 8253670], x, y, z), GEM);
    v.box(9, 9, 10, 1, 2, 1, 16758344, FIRE);
    return v;
  },
  "Find Diamonds": () => {
    const v = new Vox(18, 17, 16), s = rock(COL.deep);
    v.box(1, 0, 1, 16, 15, 13, (x, y, z) => (x < 3 || x > 14) + (y > 12) + (z > 11) > 1 && hash(x >> 1, y >> 1, z >> 1) > 0.3 ? null : s(x, y, z));
    for (const [x, y, w] of [[4, 9, 3], [9, 11, 2], [11, 6, 3], [5, 3, 3], [8, 7, 2], [13, 11, 2], [3, 6, 1]]) v.box(x, y, 13, w, w, 2, (a, b) => a + b & 1 ? 8253670 : 13238264, GEM);
    return v;
  },
  "TNT Blast": () => {
    const v = new Vox(16, 21, 16);
    v.box(1, 0, 1, 14, 14, 14, (x, y, z) => y === 0 || y === 13 ? 14731418 : y > 4 && y < 9 ? 15985884 : x % 3 === 0 || z % 3 === 0 ? 11018780 : 14039084);
    for (const x of [3, 7, 11]) {
      v.box(x, 5, 15, 3, 1, 1, 2827328);
      v.box(x + 1, 6, 15, 1, 2, 1, 2827328);
    }
    v.box(7, 14, 7, 1, 3, 1, 3814468);
    v.box(8, 16, 7, 1, 1, 1, 3814468);
    v.box(7, 17, 6, 3, 2, 3, 16756784, FIRE);
    v.box(8, 19, 7, 1, 1, 1, 16774336, FIRE);
    return v;
  },
  "Blood Moon": () => {
    const v = new Vox(24, 24, 8);
    v.ball(12, 12, 3, 10, 10, 3.6, (x, y, z) => [[8, 15, 2.6], [15, 10, 3.2], [9, 7, 1.8], [16, 17, 1.6], [12, 12, 1.2]].some(([a, b, r]) => Math.hypot(x - a, y - b) < r) ? 11871546 : pal([15746906, 14891598, 16212079], x >> 1, y >> 1, z), GLOW);
    for (const [x, y] of [[2, 3], [21, 20], [20, 4], [3, 20]]) v.box(x, y, 3, 1, 1, 1, 16773336, EYE);
    return v;
  },
  "Creeper Ambush": () => {
    const v = new Vox(20, 18, 18), G = [5216874, 4426334, 6270585], keg = (x, z) => Math.hypot(x - 9.5, z - 9);
    v.box(0, 0, 0, 20, 4, 18, (x, y, z) => y === 3 ? pal(COL.grass, x >> 1, 0, z >> 1) : pal(COL.dirt, x >> 1, y >> 1, z >> 1));
    v.box(0, 2, 0, 20, 2, 18, (x, y, z) => keg(x, z) < 8 ? -1 : null);
    v.box(0, 1, 0, 20, 9, 18, (x, y, z) => keg(x, z) < 6.6 ? pal(G, Math.floor(Math.atan2(z - 9, x - 9.5) * 3.2), 0, 7) : null);
    v.paint(0, 4, 0, 20, 1, 18, (x, y, z) => keg(x, z) < 7 ? 3814980 : null, METAL);
    for (const x of [5, 11]) {
      v.box(x, 6, 14, 4, 3, 2, 2042404);
      v.box(x + 1, 6, 16, 2, 2, 1, 16766042, EYE);
    }
    v.box(0, 10, 0, 20, 2, 18, (x, y, z) => keg(x, z) < 8.4 - (y - 10) ? y === 11 ? pal(COL.grass, x >> 1, 0, z >> 1) : pal(COL.dirt, x >> 1, y, z >> 1) : null);
    v.box(9, 12, 8, 1, 3, 1, 15129800);
    v.box(9, 15, 8, 1, 2, 1, 16756794, FIRE);
    for (const [x, z] of [[5, 6], [13, 11], [7, 12]]) v.box(x, 12, z, 1, 2, 1, 6789450, LEAF);
    return v;
  },
  Disfigure: () => {
    const v = new Vox(18, 20, 12);
    v.box(3, 2, 2, 12, 12, 8, some3([14920580, 14261878]));
    v.box(2, 12, 1, 14, 4, 10, some3([5977638, 7029040]));
    v.paint(5, 8, 9, 3, 2, 1, 16777215);
    v.paint(6, 8, 9, 2, 2, 1, 2771578);
    for (let k = 0; k < 12; k++) for (let y = 14 - Math.floor(hash(k, 4) * 4); y > 2 + hash(k, 2) * 7; y--) if (k > 5) v.box(3 + k, y, 9, 1, 1, 2, 1709603, METAL);
    v.box(11, 7, 10, 2, 2, 1, 5824688, EYE);
    for (const [x, y] of [[10, 0], [13, 1], [14, 4]]) v.box(x, y, 9, 1, 2, 1, 1709603, METAL);
    return v;
  },
  Putrefy: () => {
    const v = new Vox(20, 18, 16);
    patch(v, 20, 16, [4934192, 5921336, 4013096]);
    v.box(6, 3, 4, 8, 7, 8, some3([14276792, 13026719]));
    v.box(7, 1, 5, 6, 2, 7, some3([13026719, 11776648]));
    v.box(7, 6, 11, 2, 2, 1, 1843218);
    v.box(11, 6, 11, 2, 2, 1, 1843218);
    v.box(8, 6, 11, 1, 1, 1, 11992922, EYE);
    v.box(12, 6, 11, 1, 1, 1, 11992922, EYE);
    v.box(9, 4, 11, 2, 1, 1, 1843218);
    for (let k = 0; k < 26; k++) {
      const a = hash(k, 1) * 6.28, r = 4 + hash(k, 2) * 5;
      v.box(10 + Math.cos(a) * r, 2 + hash(k, 3) * 12, 8 + Math.sin(a) * r * 0.8, 1 + (k & 1), 1 + (k & 1), 1 + (k & 1), pal([10341434, 8367660, 12905050], k, 0, 0), GLOW);
    }
    return v;
  },
  "Glistening Oil": () => {
    const v = new Vox(18, 20, 18), O = [2038832, 1512479, 3091016];
    v.box(0, 0, 0, 18, 1, 18, (x, y, z) => Math.hypot(x - 8.5, z - 8.5) > 8 + hash(x >> 1, z >> 1) * 1.6 - 1 ? null : pal(O, x >> 1, 0, z >> 1), METAL);
    v.box(4, 1, 4, 10, 2, 10, some3(O), METAL);
    const R = [1, 2, 3, 3.6, 4, 4, 3.6, 3, 2.4, 1.8, 1.2, 0.8, 0.6];
    v.box(3, 4, 3, 12, 13, 12, (x, y, z) => Math.hypot(x - 8.5, z - 8.5) > R[y - 4] ? null : pal(O, x, y, z), METAL);
    v.box(6, 8, 11, 1, 4, 1, 11832575, METAL);
    v.box(7, 7, 12, 2, 1, 1, 5824688, GLOW);
    v.box(10, 9, 11, 1, 2, 1, 7330047, METAL);
    return v;
  },
  "Fog Roll": () => {
    const v = new Vox(24, 16, 12);
    for (const [x, y, z, w, h, d, c] of [[0, 2, 3, 14, 4, 7, 10466500], [8, 0, 1, 15, 5, 8, 12044758], [4, 5, 2, 14, 4, 7, 13622758], [11, 8, 3, 10, 3, 6, 14871794], [2, 9, 4, 8, 2, 5, 12833758]]) v.box(x, y, z, w, h, d, (a, b, e) => (a === x || a === x + w - 1) + (b === y || b === y + h - 1) + (e === z || e === z + d - 1) > 1 ? null : mixHex(c, 16777215, hash(a >> 1, b >> 1, e >> 1) * 0.3), CLOTH);
    v.box(8, 5, 9, 2, 2, 1, 1318956);
    v.box(13, 5, 9, 2, 2, 1, 1318956);
    v.box(8, 6, 9, 1, 1, 1, 16777215, EYE);
    v.box(14, 6, 9, 1, 1, 1, 16777215, EYE);
    return v;
  },
  "Drag to the Dark": () => {
    const v = new Vox(20, 21, 14);
    v.box(0, 0, 0, 20, 2, 14, (x, y, z) => {
      const r = Math.hypot((x - 9.5) / 1.35, z - 6.5);
      return r > 7 ? null : r < 5 ? 789012 : pal([3813720, 2893124], x, y, z);
    });
    for (const [x, z, h, s] of [[5, 5, 11, 1], [9, 8, 15, 0], [14, 4, 10, -1]]) {
      for (let k = 0; k < h; k++) v.box(x + Math.round(Math.sin(k * 0.35) * 1.4 * s), 1 + k, z, 2, 1, 2, pal([2761536, 2038320], k, 0, 0));
      const X = x + Math.round(Math.sin(h * 0.35) * 1.4 * s);
      v.box(X - 1, h + 1, z - 1, 4, 2, 3, 2761536);
      for (const a of [-2, 0, 3]) v.box(X + a, h + 3, z, 1, 2, 1, 3813720);
    }
    v.box(12, 2, 9, 3, 2, 3, 8014388);
    v.box(12, 4, 9, 3, 3, 3, 3951224);
    return v;
  },
  "Goatman's Hex": () => {
    const v = new Vox(20, 22, 12), B = [15722454, 14669249];
    v.box(6, 6, 2, 8, 9, 7, some3(B));
    v.box(7, 1, 5, 6, 6, 6, some3(B));
    v.box(8, 2, 11, 1, 1, 1, 2760474);
    v.box(11, 2, 11, 1, 1, 1, 2760474);
    v.box(6, 9, 8, 3, 3, 1, 1708568);
    v.box(11, 9, 8, 3, 3, 1, 1708568);
    v.box(7, 10, 8, 1, 1, 1, 16726613, EYE);
    v.box(12, 10, 8, 1, 1, 1, 16726613, EYE);
    for (const s of [-1, 1]) for (const [a, y, h] of [[4, 13, 3], [6, 14, 3], [8, 15, 3], [9, 17, 4], [8, 20, 2]]) v.box(s < 0 ? 9 - a : 9 + a, y, 4, 2, h, 3, pal([7033152, 5915444], a, y, 0));
    v.box(9, 12, 9, 2, 3, 1, 16726613, GLOW);
    return v;
  }
});
function some3(list) {
  return (x, y, z) => pal(list, x >> 1, y >> 1, z >> 1);
}

// ../../wt/minecraft/frontend/src/table/games/minecraft/scene/view.ts
var figOf = (card) => thing(card.name, card.side === "foe" ? 1 : 0, MOBS.has(card.kind) ? 0 : 1 - (card.health ?? 1) / (card.max_health || 1));
function wornBy(board, who) {
  const name = (slot) => {
    const id = board[who].gear?.[slot];
    return id ? board.cards[id]?.name ?? slot : void 0;
  };
  return { weapon: name("weapon"), armor: name("armor"), tool: name("tool") };
}
var sizeOf = (card, places, crowd) => places.size.folk * (BIG2[card.name] ?? 1) * (crowd > 3 ? 0.88 : 1);
var upOf = (card, fig) => card.keywords.includes("Flies") ? card.tired ? 0.12 : 0.42 : fig.kind === "float" ? 0.1 : 0;
var BIG2 = { Ravager: 0.86, "Panda Forager": 0.92, "Ender Dragon": 0.86, "Vorinclex, Voice of Hunger": 0.8, "Sheoldred, the Whispering One": 0.86, Warden: 0.86, Enderman: 0.94, "The Man from the Fog": 0.9, "Cave Dweller": 0.94, "Elder Guardian": 0.9 };
var FLAT = /* @__PURE__ */ new Set(["Bed", "Farm Plot", "Torch"]);
var TALL = /* @__PURE__ */ new Set(["Village Watchtower"]);
var LAMPS = /* @__PURE__ */ new Set(["Torch", "Furnace", "Beacon"]);
var LINE = 19;
function rowOf(board, places, who, n) {
  const lane = board.lanes[n];
  const ids = lane[who].mobs.filter((id) => known(board.cards[id]));
  const out = board[who].stands === lane.name;
  const { mined } = lane[who];
  const player = out ? places.out(who, n, mined, ids.length) : null;
  const at = standIn(places, who, n, ids.map((id) => {
    const card = board.cards[id], fig = figOf(card);
    return { fig, size: sizeOf(card, places, ids.length), up: upOf({ ...card, tired: false }, fig) };
  }), player);
  const mobs = ids.map((id, i) => ({ id, at: at[i] }));
  const feet = mobs.map(({ at: at2 }) => places.cam.project(at2));
  const beside = feet.flatMap(([x, y], i) => feet.slice(i + 1).flatMap((other) => !places.phone || Math.abs(other[1] - y) < LINE ? [Math.abs(other[0] - x)] : []));
  return { mobs, room: Math.min(...beside), player };
}
var heft = (n, most) => Math.min(1, n / most);
function viewOf(board, light, places, { decks, ghosts, fails }) {
  const { phone, size } = places;
  const actors = [];
  const { clock } = light;
  const dark = clock.now === "night" || clock.fog;
  const lamps = [];
  const solid = [];
  const ghost = (id) => ghosts?.has(id) ? 0.55 : void 0;
  const mobAt = (id, card, at, who, crowd = 1) => {
    const fig = figOf(card);
    const flies = card.keywords.includes("Flies");
    actors.push({
      id,
      fig,
      at,
      yaw: places.yaw(who),
      how: card.frozen || card.tired && !flies ? "sit" : "guard",
      size: sizeOf(card, places, crowd),
      as: card.kind === "monster" ? "monster" : "folk",
      fade: card.hidden ? 0.5 : ghost(id),
      tint: card.frozen ? [0.62, 0.86, 1.25] : card.tired ? [0.8, 0.8, 0.86] : void 0,
      up: upOf(card, fig),
      shadow: 0.38,
      weight: flies ? 0.1 : heft((card.attack ?? 0) + (card.max_health ?? card.health ?? 0), 14),
      comes: comingOf(card)
    });
  };
  ["you", "foe"].forEach((who) => {
    const side2 = board[who];
    board.lanes.forEach((_, n) => {
      const { mobs } = rowOf(board, places, who, n);
      mobs.forEach(({ id, at }) => mobAt(id, board.cards[id], at, who, mobs.length));
    });
    side2.base.forEach((square, q) => {
      const card = square.piece ? board.cards[square.piece] : void 0;
      if (!square.piece || !known(card)) return;
      const at = places.square(who, q);
      if (MOBS.has(card.kind)) return mobAt(square.piece, card, at, card.side ?? who);
      const fig = figOf({ ...card, side: card.side ?? who });
      const flat = FLAT.has(card.name);
      actors.push({
        id: square.piece,
        fig,
        at,
        yaw: phone ? -90 : 0,
        how: "stand",
        size: size.built,
        squash: phone ? [1, TALL.has(card.name) ? 0.4 : flat ? 0.95 : size.tall, 1] : void 0,
        as: "thing",
        fade: ghost(square.piece),
        up: 0,
        shadow: fig.vox && card.name !== "Farm Plot" ? fig.vox.w / 32 * 1.25 : 0,
        weight: flat ? 0.15 : heft(card.max_health ?? card.health ?? 0, 10)
      });
      if (LAMPS.has(card.name) && !clock.fog) lamps.push([at[0], at[1] + (card.name === "Torch" ? 0.95 : 0.8), at[2] + (card.name === "Torch" ? 0.05 : 0.45), card.name === "Torch" ? 2.7 : 2.2]);
      if (fig.vox && !flat) {
        const a = fig.vox.w / 32 * 0.8;
        const c = fig.vox.d / 32 * 0.8;
        solid.push({ lo: [at[0] - a, at[1], at[2] - c], hi: [at[0] + a, at[1] + Math.min(fig.vox.h, TALL.has(card.name) ? 4 : 14) / U, at[2] + c] });
      }
    });
    board.lanes.forEach((lane, n) => {
      const { depth, mined } = lane[who];
      actors.push({
        id: `ground-${who}-${n}`,
        fig: lodeFig(n, Math.min(3, depth), who === "you" ? 0 : 1),
        at: places.node(who, n),
        yaw: phone ? -90 : 0,
        how: "stand",
        size: size.node,
        tint: mined ? [0.6, 0.6, 0.68] : void 0,
        as: "thing",
        up: 0,
        shadow: phone ? 0.3 : 0.5,
        weight: 0.4
      });
    });
    const out = board.lanes.findIndex((lane) => lane.name === side2.stands);
    const mines = out >= 0 && board.lanes[out][who].mined;
    actors.push({
      id: side2.id,
      fig: hero(decks[who], wornBy(board, who), who === "foe"),
      at: (out < 0 ? null : rowOf(board, places, who, out).player) ?? places.home(who),
      yaw: places.yaw(who) * (who === "you" && !phone ? 0.8 : 1),
      how: out < 0 ? "stand" : mines ? "work" : "guard",
      size: size.you,
      as: "folk",
      up: 0,
      shadow: 0.46,
      weight: 0.45
    });
  });
  light.lanes.forEach((lane, n) => {
    if (!lane.torch || clock.fog) return;
    const at = places.torch(n), low = fails?.includes(n) ? 0.6 : 1;
    actors.push({ id: `torch${n}`, fig: thing("Lamp"), at, yaw: phone ? -90 : 0, how: "stand", size: phone ? 0.85 : 1, as: "thing", fade: board.lanes[n].torch ? void 0 : 0.55, tint: low < 1 ? [0.5, 0.45, 0.5] : void 0, up: 0, shadow: 0.2, weight: 0.1 });
    lamps.push(phone ? [at[0], at[1] + 0.9, at[2] + 0.2, 3.1 * low] : [at[0] + 0.2, at[1] + 1, at[2] + 0.02, 3.1 * low]);
  });
  ["you", "foe"].forEach((who) => light[who].base.forEach((square, q) => {
    if (light === board || !square.piece || square.piece === board[who].base[q].piece || !LAMPS.has(light.cards[square.piece]?.name)) return;
    const at = places.square(who, q);
    lamps.unshift([at[0], at[1] + 0.95, at[2] + 0.05, 2.7]);
  }));
  const pools = [];
  const eyes2 = [];
  if (dark) ["you", "foe"].forEach((who) => light[who].base.forEach((square, q) => {
    if (square.lit) pools.push({ at: places.square(who, q), lane: q % 3 });
    else if (who === "you" && !square.piece && !board.you.base[q].piece) eyes2.push(q);
  }));
  const gone = Math.max(0, 4 - clock.turns_until_next);
  return {
    actors,
    lamps,
    pools,
    eyes: eyes2,
    solid,
    fog: clock.fog,
    station: clock.now === "day" ? Math.min(3, gone) : 4 + Math.min(3, gone),
    hour: clock.fog ? clock.now === "night" ? "fognight" : "fog" : clock.now === "night" ? clock.blood_moon ? "blood" : "night" : gone === 0 ? "morning" : gone >= 3 ? "dusk" : "day",
    caveLit: light.lanes[2].lit
  };
}

// ../../wt/minecraft/frontend/src/table/games/minecraft/scene/covered.ts
function seenOf(actors, places, fine = 2) {
  const w = Math.ceil(places.w / fine), h = Math.ceil(places.h / fine), whose = new Int16Array(w * h).fill(-1), depth = new Float32Array(w * h).fill(Infinity), { cam } = places;
  const own = actors.map((a, i) => {
    const mine = /* @__PURE__ */ new Set(), cell = Math.max(1, Math.round(cam.scaleAt(a.at) * a.size / U / fine + 0.35)), half = (cell - 1) / 2;
    for (const { vox, M } of a.fig.items([a.at[0], a.at[1] + a.up, a.at[2]], a.yaw, poseOf(a.fig, a.how, 0), { size: a.size, squash: a.squash })) {
      const shell = shellOf(vox), all = mat.mul(M, mat.scale(1 / U, 1 / U, 1 / U));
      for (let k = 0; k < shell.length; k += 3) {
        const p = mat.apply(all, [shell[k], shell[k + 1], shell[k + 2]]), [px, py] = cam.project(p), far = Math.hypot(p[0] - cam.eye[0], p[1] - cam.eye[1], p[2] - cam.eye[2]);
        const x0 = Math.round(px / fine - half), y0 = Math.round(py / fine - half);
        for (let y = Math.max(0, y0); y < Math.min(h, y0 + cell); y++) for (let x = Math.max(0, x0); x < Math.min(w, x0 + cell); x++) {
          const at = y * w + x;
          mine.add(at);
          if (far < depth[at]) {
            depth[at] = far;
            whose[at] = i;
          }
        }
      }
    }
    return mine;
  });
  if (places.phone) actors.forEach((a, i) => {
    const [x0, y0] = cam.project(a.at);
    for (let y = Math.max(0, Math.round((y0 + PLATE.top) / fine)); y < Math.min(h, (y0 + PLATE.top + PLATE.height) / fine); y++) for (let x = Math.max(0, Math.round((x0 + PLATE.left) / fine)); x < Math.min(w, (x0 + PLATE.left + PLATE.width) / fine); x++) if (whose[y * w + x] !== i) whose[y * w + x] = -2;
  });
  return new Map(actors.map((a, i) => {
    const xs = [...own[i]].map((at) => at % w), ys = [...own[i]].map((at) => Math.floor(at / w));
    const [left, right, top, bottom] = [xs.reduce((m, v) => Math.min(m, v), w), xs.reduce((m, v) => Math.max(m, v), 0), ys.reduce((m, v) => Math.min(m, v), h), ys.reduce((m, v) => Math.max(m, v), 0)];
    let [n, free, upper, clear] = [0, 0, 0, 0];
    for (const at of own[i]) {
      const mine = whose[at] === i, up = Math.floor(at / w) < (top + bottom) / 2;
      n++;
      if (mine) free++;
      if (up) {
        upper++;
        if (mine) clear++;
      }
    }
    return [a.id, { free: free / Math.max(1, n), head: clear / Math.max(1, upper), x: cam.project(a.at)[0], y: cam.project(a.at)[1], left: left * fine, right: (right + 1) * fine, top: top * fine, bottom: (bottom + 1) * fine }];
  }));
}

// crowd.ts
var cards = JSON.parse(fs.readFileSync("/tmp/mc19-cards.json", "utf8"));
var rows = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], "utf8")) : [];
var SIZES = { desk: [1728, 894], phone: [390, 804], small: [360, 600], low: [844, 350], mid: [1280, 680] };
var empty = () => ({ depth: 1, gives: {}, gives_deeper: null, mined: false, mobs: [] });
function boardOf(n, sides, decks) {
  const B = { cards: {}, clock: { now: "night", turns_until_next: 2, fog: false, blood_moon: false }, lanes: ["forest", "hills", "cave"].map((name) => ({ name, lit: true, torch: false, you: empty(), foe: empty() })) };
  ["you", "foe"].forEach((who, i) => {
    const [mobs, stands] = sides[i];
    B[who] = { id: who, health: 20, gear: {}, stands: stands ? B.lanes[n].name : "home", base: Array.from({ length: 9 }, () => ({ piece: null, lit: true })) };
    B.lanes[n][who].mined = stands === "m";
    mobs.forEach((m, k) => {
      const [name, ...how] = m.split("/"), id = `${who}${k}`;
      B.cards[id] = { name, side: who, max_health: cards[name].health, ...cards[name], tired: how.includes("z"), frozen: how.includes("f"), hidden: how.includes("h") };
      B.lanes[n][who].mobs.push(id);
    });
  });
  return B;
}
if (/crowd\.mjs/.test(process.argv[1])) for (const size of process.argv.slice(3)) {
  const places = placesOf(...SIZES[size]), bad = [], hist = Array(11).fill(0), done = /* @__PURE__ */ new Set();
  let worst = 1, count = 0, close = {};
  for (const [key] of rows) {
    const [n, sides, decks] = JSON.parse(key), sig = JSON.stringify([n, sides]);
    if (done.has(sig)) continue;
    done.add(sig);
    if (sides[0][0].length + !!sides[0][1] < 2 && sides[1][0].length + !!sides[1][1] < 2 && sides[0][0].length + sides[1][0].length + !!sides[0][1] + !!sides[1][1] < 2) continue;
    const B = boardOf(n, sides, decks), view = viewOf(B, B, places, { decks: { you: decks[0], foe: decks[1] } }), folk = view.actors.filter((a) => !/^(ground|torch)/.test(a.id) && B.lanes[n].you.mobs.concat(B.lanes[n].foe.mobs, sides[0][1] ? "you" : [], sides[1][1] ? "foe" : []).includes(a.id)), seen = seenOf(folk, places);
    count++;
    let least = 1, who = "";
    for (const [id, s] of seen) {
      hist[Math.floor(s.free * 10)]++;
      if (s.free < least) {
        least = s.free;
        who = id;
      }
    }
    if (least < 0.5) bad.push([+least.toFixed(2), n, B.cards[who]?.name ?? who, JSON.stringify(sides)]);
    for (const w of ["you", "foe"]) {
      const r = rowOf(B, places, w, n).room;
      if (r < 1e3) {
        const k = `${sides[w === "you" ? 0 : 1][0].length}${sides[w === "you" ? 0 : 1][1] ? "+" : ""}`;
        close[k] = Math.min(close[k] ?? 1e3, Math.round(r));
      }
    }
  }
  bad.sort((a, b) => a[0] - b[0]);
  console.log(size, count, "crowds; seen by tenths", hist.join(" "), "; under half:", bad.length, "least room", JSON.stringify(close));
  for (const b of bad.slice(0, +(process.env.N ?? 12))) console.log("  ", ...b);
}

// time.ts
var rows2 = JSON.parse(fs2.readFileSync(process.argv[2], "utf8"));
for (const s of [[1728, 894], [390, 804]]) {
  const p = placesOf(...s), t = [];
  for (const [key] of rows2.slice(0, 3e3)) {
    const [n, sides, decks] = JSON.parse(key), B = boardOf(n, sides, decks), t0 = performance.now();
    rowOf(B, p, "you", n);
    rowOf(B, p, "foe", n);
    t.push(performance.now() - t0);
  }
  t.sort((a, b) => b - a);
  console.log(s, "worst", t.slice(0, 5).map((x) => x.toFixed(1)), "p99", t[30].toFixed(2), "median", t[1500].toFixed(3));
}
