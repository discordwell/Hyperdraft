// kit.js: what every ship and every piece of the board is made with. Geometry collected in code, one shared
// paint material, one sun with soft long shadows, haze, and lights that flash.
import * as T from 'three'

export const HUE = {
  bus: '#ffc31f', stop: '#e2304a', exit: '#12a06b', park: '#2c62dc', plum: '#43305f',
  cream: '#fff0d6', mint: '#a6ecca', pink: '#ff7fae', lilac: '#b7a4ea', chrome: '#e4ebf6', glass: '#2b2f5c', brass: '#ffd98a', white: '#fbf8ff',
}
const cache = new Map()
export const col = (h) => { if (h.isColor) return h; if (!cache.has(h)) cache.set(h, new T.Color(h)); return cache.get(h) }
export const mix = (a, b, k) => col(a).clone().lerp(col(b), k)
export const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const lerp = (a, b, k) => a + (b - a) * k

// ---------------------------------------------------------------- outlines (flat polygons [x, z])
export const area = (o) => o.reduce((s, p, i) => { const q = o[(i + 1) % o.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0) / 2
const pos = (o) => area(o) < 0 ? o.slice().reverse() : o
export function inset(o, d) {
  if (!d) return o
  const n = o.length
  return o.map((p, i) => {
    const a = o[(i + n - 1) % n], b = o[(i + 1) % n]
    let e1 = [p[0] - a[0], p[1] - a[1]], e2 = [b[0] - p[0], b[1] - p[1]]
    const l1 = Math.hypot(...e1) || 1, l2 = Math.hypot(...e2) || 1
    const n1 = [-e1[1] / l1, e1[0] / l1], n2 = [-e2[1] / l2, e2[0] / l2]
    const k = Math.max(0.35, 1 + n1[0] * n2[0] + n1[1] * n2[1])
    return [p[0] + (n1[0] + n2[0]) / k * d, p[1] + (n1[1] + n2[1]) / k * d]
  })
}
export const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
export function round(x0, x1, z0, z1, r, seg = 4) {
  const o = [], c = [[x1 - r, z1 - r, 0], [x0 + r, z1 - r, 1], [x0 + r, z0 + r, 2], [x1 - r, z0 + r, 3]]
  for (const [cx, cz, q] of c) for (let i = 0; i <= seg; i++) { const a = (q + i / seg) * Math.PI / 2; o.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]) }
  return o
}
export const ring = (r, seg = 28, cx = 0, cz = 0) => Array.from({ length: seg }, (_, i) => [cx + Math.cos(i / seg * 6.28318) * r, cz + Math.sin(i / seg * 6.28318) * r])

// ---------------------------------------------------------------- the collector
const v = (x, y, z) => new T.Vector3(x, y, z), A = v(), B = v(), N = v()
export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.x = []; this.M = new T.Matrix4(); this.K = { c: col(HUE.white), r: 0.5, m: 0, g: 0, d: 1, t: 0 } }
  ink(c, o = {}) { this.K = { r: 0.5, m: 0, g: 0, d: 1, t: 0, ...o, c: col(c) }; return this }
  with(c, o, f) { const k = this.K; if (typeof c === 'object' && !c.isColor) { f = o; this.K = { ...k, ...c, c: col(c.c ?? k.c) } } else this.ink(c, o); f(this); this.K = k; return this }
  at(x, y, z, r, f) {
    if (typeof r === 'function') { f = r; r = 0 }
    const old = this.M, e = Array.isArray(r) ? r : [0, r, 0]
    this.M = old.clone().multiply(new T.Matrix4().compose(v(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(e[0], e[1], e[2], 'YXZ')), v(1, 1, 1)))
    f(this); this.M = old; return this
  }
  scale(x, y, z, f) { const old = this.M; this.M = old.clone().scale(v(x, y, z)); f(this); this.M = old; return this }
  /** both sides: f(s) with s = -1 for port and 1 for starboard */
  sides(f) { f(-1); f(1); return this }
  tri(a, b, c, na, nb = na, nc = na, k = this.K) {
    const M = this.M
    if (!this.NM || this.NMof !== M) { this.NM = new T.Matrix3().getNormalMatrix(M); this.NMof = M }
    const P = [a, b, c].map((q) => v(...q).applyMatrix4(M)), Q = [na, nb, nc].map((q) => v(...q).applyMatrix3(this.NM).normalize())
    A.subVectors(P[1], P[0]); B.subVectors(P[2], P[0]); N.crossVectors(A, B)
    const flip = N.x * (Q[0].x + Q[1].x + Q[2].x) + N.y * (Q[0].y + Q[1].y + Q[2].y) + N.z * (Q[0].z + Q[1].z + Q[2].z) < 0
    for (const i of flip ? [0, 2, 1] : [0, 1, 2]) {
      this.p.push(P[i].x, P[i].y, P[i].z); this.n.push(Q[i].x, Q[i].y, Q[i].z); this.c.push(k.c.r, k.c.g, k.c.b)
      this.m.push(k.r, k.m, k.g / 8, k.d); this.x.push(1, k.t)
    }
  }
  /** a flat convex face; hint is roughly the way it looks */
  face(pts, hint, k) {
    A.subVectors(v(...pts[1]), v(...pts[0])); B.subVectors(v(...pts[2]), v(...pts[0])); N.crossVectors(A, B)
    if (N.lengthSq() < 1e-12 && pts[3]) { B.subVectors(v(...pts[3]), v(...pts[0])); N.crossVectors(A, B) }
    N.normalize(); if (N.x * hint[0] + N.y * hint[1] + N.z * hint[2] < 0) N.negate()
    const n = [N.x, N.y, N.z]
    for (let i = 1; i < pts.length - 1; i++) this.tri(pts[0], pts[i], pts[i + 1], n, n, n, k)
  }
  /** a thick slab from a flat outline: bevelled above and below. o.top / o.side: other inks. taper: narrower above */
  prism(out, y0, y1, o = {}) {
    out = pos(out)
    const { bev = 0.06, bb = 0, taper = 0, topOut, top, side, edge, open } = o
    const K = this.K, S = side ? { ...K, ...side, c: col(side.c ?? K.c) } : K, U = top ? { ...K, ...top, c: col(top.c ?? K.c) } : K
    const E = edge ? { ...K, ...edge, c: col(edge.c ?? K.c) } : { ...S, c: S.c.clone().lerp(col('#ffffff'), 0.28), d: 0 }
    const up = topOut ? pos(topOut) : inset(out, taper), a = inset(out, bb), c = inset(up, bev), n = out.length
    const hb = Math.min(bb, (y1 - y0) * 0.4), ht = Math.min(bev, (y1 - y0) * 0.45)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, h = [out[j][1] - out[i][1], 0, -(out[j][0] - out[i][0])]
      const l = Math.hypot(h[0], h[2]) || 1; h[0] /= l; h[2] /= l
      const Q = (r, y, i) => [r[i][0], y, r[i][1]]
      if (bb) this.face([Q(a, y0, i), Q(a, y0, j), Q(out, y0 + hb, j), Q(out, y0 + hb, i)], [h[0], -1, h[2]], S)
      this.face([Q(out, y0 + hb, i), Q(out, y0 + hb, j), Q(up, y1 - ht, j), Q(up, y1 - ht, i)], h, S)
      if (bev) this.face([Q(up, y1 - ht, i), Q(up, y1 - ht, j), Q(c, y1, j), Q(c, y1, i)], [h[0], 1, h[2]], E)
    }
    if (!open) this.flat(c, y1, U); if (o.both) this.flat(a, y0, S, -1)
    return this
  }
  flat(o, y, k = this.K, up = 1) {
    for (const t of T.ShapeUtils.triangulateShape(o.map((p) => new T.Vector2(p[0], p[1])), [])) this.tri(...t.map((i) => [o[i][0], y, o[i][1]]), [0, up, 0], [0, up, 0], [0, up, 0], k)
    return this
  }
  box(x, y, z, w, h, d, o) { return this.prism(rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2), y, y + h, { bev: Math.min(0.05, w / 5, h / 4, d / 5), ...o }) }
  /** a round thing about +Y: profile [[r, y], ...] from below to above; two equal points make a hard edge */
  lathe(prof, seg = 16, o = {}) {
    const a0 = o.from ?? 0, a1 = o.to ?? 6.283185, inks = o.inks
    for (let i = 0; i < prof.length - 1; i++) {
      const [r0, y0] = prof[i], [r1, y1] = prof[i + 1]
      if (Math.abs(r0 - r1) < 1e-6 && Math.abs(y0 - y1) < 1e-6) continue
      const nr = y1 - y0, ny = r0 - r1, l = Math.hypot(nr, ny) || 1, s = o.out === -1 ? -1 : 1, k = inks?.[i] ? { ...this.K, ...inks[i], c: col(inks[i].c ?? this.K.c) } : this.K
      for (let j = 0; j < seg; j++) {
        const a = a0 + (a1 - a0) * j / seg, b = a0 + (a1 - a0) * (j + 1) / seg, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b)
        const na = [ca * nr / l * s, ny / l * s, sa * nr / l * s], nb = [cb * nr / l * s, ny / l * s, sb * nr / l * s]
        const p = [ca * r0, y0, sa * r0], q = [cb * r0, y0, sb * r0], t = [cb * r1, y1, sb * r1], u = [ca * r1, y1, sa * r1]
        if (r0 > 1e-6) this.tri(p, q, t, na, nb, nb, k)
        if (r1 > 1e-6) this.tri(p, t, u, na, nb, na, k)
      }
    }
    return this
  }
  /** a skin over ribs: ribs = [{ x, p: [[y, z], ...] }] from stern to bow. inks[j] paints the strip between p[j] and p[j+1]. Creases stay sharp */
  loft(ribs, { inks = [], crease = 0.72, out = 1, mirror = true, caps } = {}) {
    const nj = ribs[0].p.length, K = this.K, F = []
    const P = (i, j) => [ribs[i].x, ribs[i].p[j][0], ribs[i].p[j][1]]
    for (let i = 0; i < ribs.length - 1; i++) { F.push([]); for (let j = 0; j < nj - 1; j++) { const a = v(...P(i, j)), b = v(...P(i + 1, j + 1)), c = v(...P(i + 1, j)), d = v(...P(i, j + 1)); const n = v().crossVectors(b.clone().sub(a), d.sub(c)); if (n.lengthSq() < 1e-12) n.set(0, 1, 0); F[i].push(n.normalize().multiplyScalar(out)) } }
    const nor = (i, j, a, b) => { const n = F[i][j], s = v(); for (const [p, q] of [[a - 1, b - 1], [a - 1, b], [a, b - 1], [a, b]]) { const m = F[p]?.[q]; if (m && m.dot(n) > crease) s.add(m) } s.normalize(); return [s.x, s.y, s.z] }
    const flip = (q) => [q[0], q[1], -q[2]]
    for (let i = 0; i < ribs.length - 1; i++) for (let j = 0; j < nj - 1; j++) {
      const own = ribs[i].inks, ink = own && j in own ? own[j] : inks[j], k = ink ? { ...K, ...ink, c: col(ink.c ?? K.c) } : K; if (ink === null) continue
      const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [P(a, b), nor(i, j, a, b)])
      for (const [a, b, c] of [[0, 1, 2], [0, 2, 3]]) { this.tri(q[a][0], q[b][0], q[c][0], q[a][1], q[b][1], q[c][1], k); if (mirror) this.tri(flip(q[a][0]), flip(q[b][0]), flip(q[c][0]), flip(q[a][1]), flip(q[b][1]), flip(q[c][1]), k) }
    }
    return this
  }
  tube(x, y, z, r, h, o = {}) { return this.at(x, y, z, o.tilt ?? 0, () => this.lathe([[r, 0], [r * (o.k ?? 1), h], ...(o.open ? [] : [[0, h]])], o.seg ?? 12, o)) }
  /** a thin bar between two points: rails, wires, masts */
  bar(a, b, r = 0.018, sides = 4) {
    const P = v(...a), Q = v(...b), d = Q.clone().sub(P), l = d.length(), q = new T.Quaternion().setFromUnitVectors(v(0, 1, 0), d.normalize()), old = this.M
    this.M = old.clone().multiply(new T.Matrix4().compose(P, q, v(1, 1, 1))); this.lathe([[r, 0], [r, l]], sides); this.M = old; return this
  }
  /** a tiny railing along points [x, z], at deck height y */
  rail(pts, y, h = 0.1, step = 0.42, shut) {
    const n = shut ? pts.length : pts.length - 1
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / step))
      this.bar([a[0], y + h, a[1]], [b[0], y + h, b[1]], 0.009, 3)
      for (let j = 0; j < m; j++) { const k = j / m, x = lerp(a[0], b[0], k), z = lerp(a[1], b[1], k); this.bar([x, y, z], [x, y + h, z], 0.008, 3) }
    }
    return this
  }
  /** rows of tiny windows on a wall. o: the wall's lower corner; u: along; w: up; n: out */
  windows(o, u, w, n, cols, rows, { size = [0.05, 0.062], lit = 0.62, rand, warm = ['#ffe9b0', '#fff3d0', '#ffd0c4', '#dff3ff'], g = 2.6 } = {}) {
    const k = this.K, off = 0.008
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const on = rand() < lit, a = (c + 0.5) / cols, b = (r + 0.5) / rows, C = [0, 1, 2].map((i) => o[i] + u[i] * a + w[i] * b + n[i] * off)
      const lu = Math.hypot(...u), lw = Math.hypot(...w), U = u.map((q) => q / lu * size[0] / 2), W = w.map((q) => q / lw * size[1] / 2)
      const P = (s, t) => [0, 1, 2].map((i) => C[i] + U[i] * s + W[i] * t)
      this.face([P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], n, on ? { c: col(warm[Math.floor(rand() * warm.length)]), r: 0.4, m: 0, g: g * (0.55 + rand() * 0.7), d: 0, t: 0 } : { c: col('#3a3868'), r: 0.12, m: 0, g: 0, d: 0, t: 0 })
    }
    this.K = k; return this
  }
  /** windows round the walls of a box */
  lights(x0, x1, z0, z1, y, rows, rand, o = {}) {
    const gap = o.gap ?? 0.112, h = rows * (o.rowH ?? 0.13), nx = Math.max(1, Math.floor((x1 - x0 - 0.1) / gap)), nz = Math.max(1, Math.floor((z1 - z0 - 0.1) / gap)), s = { rand, ...o }
    this.windows([x0 + 0.05, y, z1], [x1 - x0 - 0.1, 0, 0], [0, h, 0], [0, 0, 1], nx, rows, s)
    this.windows([x0 + 0.05, y, z0], [x1 - x0 - 0.1, 0, 0], [0, h, 0], [0, 0, -1], nx, rows, s)
    this.windows([x1, y, z0 + 0.05], [0, 0, z1 - z0 - 0.1], [0, h, 0], [1, 0, 0], nz, rows, s)
    this.windows([x0, y, z0 + 0.05], [0, 0, z1 - z0 - 0.1], [0, h, 0], [-1, 0, 0], nz, rows, s)
    return this
  }
  get tris() { return this.p.length / 9 }
  /** cut big faces, bake soft shade from the shape itself, and hand over the geometry */
  bake({ maxEdge = 0.55, ao = true, cell = 0.07 } = {}) {
    if (ao && maxEdge) this.cut(maxEdge)
    const g = new T.BufferGeometry(), n = this.p.length / 3, P = new Float32Array(this.p), NN = new Float32Array(this.n), X = new Float32Array(this.x)
    if (ao && n) bakeShade(P, NN, X, cell)
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(NN, 3))
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(this.c), 3))
    g.setAttribute('aMat', new T.BufferAttribute(Uint8Array.from(this.m, (q) => clamp(q) * 255), 4, true))
    g.setAttribute('aExt', new T.BufferAttribute(X, 2))
    g.computeBoundingSphere(); g.computeBoundingBox(); return g
  }
  cut(max) {
    const s = { p: this.p, n: this.n, c: this.c, m: this.m, x: this.x }, d = { p: [], n: [], c: [], m: [], x: [] }, W = { p: 3, n: 3, c: 3, m: 4, x: 2 }, keys = Object.keys(W)
    const get = (i) => { const o = {}; for (const k of keys) o[k] = s[k].slice(i * W[k], i * W[k] + W[k]); return o }
    const mid = (a, b) => { const o = {}; for (const k of keys) o[k] = a[k].map((q, i) => (q + b[k][i]) / 2); return o }
    const L = (a, b) => (a.p[0] - b.p[0]) ** 2 + (a.p[1] - b.p[1]) ** 2 + (a.p[2] - b.p[2]) ** 2, M2 = max * max
    const put = (t) => { for (const q of t) for (const k of keys) d[k].push(...q[k]) }
    for (let i = 0; i < s.p.length / 3; i += 3) {
      const st = [[get(i), get(i + 1), get(i + 2)]]
      while (st.length) {
        const [a, b, c] = st.pop(), ab = L(a, b), bc = L(b, c), ca = L(c, a), m = Math.max(ab, bc, ca), ar = Math.hypot((b.p[1] - a.p[1]) * (c.p[2] - a.p[2]) - (b.p[2] - a.p[2]) * (c.p[1] - a.p[1]), (b.p[2] - a.p[2]) * (c.p[0] - a.p[0]) - (b.p[0] - a.p[0]) * (c.p[2] - a.p[2]), (b.p[0] - a.p[0]) * (c.p[1] - a.p[1]) - (b.p[1] - a.p[1]) * (c.p[0] - a.p[0]))
        if (m <= M2 || ar < 0.05) { put([a, b, c]); continue }
        if (m === ab) { const q = mid(a, b); st.push([a, q, c], [q, b, c]) } else if (m === bc) { const q = mid(b, c); st.push([a, b, q], [a, q, c]) } else { const q = mid(c, a); st.push([a, b, q], [q, b, c]) }
      }
    }
    Object.assign(this, d)
  }
}

// Shade that lies in corners and under overhangs, from a height map of the thing itself. Costs nothing while it plays.
function bakeShade(P, NN, X, cell) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const n = P.length / 3
  for (let i = 0; i < n; i++) { x0 = Math.min(x0, P[i * 3]); x1 = Math.max(x1, P[i * 3]); z0 = Math.min(z0, P[i * 3 + 2]); z1 = Math.max(z1, P[i * 3 + 2]) }
  const w = Math.ceil((x1 - x0) / cell) + 1, h = Math.ceil((z1 - z0) / cell) + 1, H = new Float32Array(w * h).fill(-9)
  for (let i = 0; i < P.length; i += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = P.subarray(i, i + 9), D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz)
    if (Math.abs(D) < 1e-7) continue
    const i0 = Math.floor((Math.min(ax, bx, cx) - x0) / cell), i1 = Math.ceil((Math.max(ax, bx, cx) - x0) / cell), j0 = Math.floor((Math.min(az, bz, cz) - z0) / cell), j1 = Math.ceil((Math.max(az, bz, cz) - z0) / cell)
    for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) {
      const x = x0 + k * cell, z = z0 + j * cell, l = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / D, m = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / D, o = 1 - l - m
      if (l < -0.01 || m < -0.01 || o < -0.01) continue
      const y = l * ay + m * by + o * cy, q = j * w + k; if (q >= 0 && q < H.length && y > H[q]) H[q] = y
    }
  }
  const at = (x, z) => { const i = Math.round((x - x0) / cell), j = Math.round((z - z0) / cell); return i < 0 || j < 0 || i >= w || j >= h ? -9 : H[j * w + i] }
  const dirs = Array.from({ length: 12 }, (_, i) => [Math.cos(i * 0.5236 + 0.2), Math.sin(i * 0.5236 + 0.2)]), steps = [0.09, 0.18, 0.32, 0.52, 0.85, 1.35], wide = [0.45, 0.85, 1.35], memo = new Map()
  for (let i = 0; i < n; i++) {
    const nx = NN[i * 3], ny = NN[i * 3 + 1], nz = NN[i * 3 + 2], px = P[i * 3] + nx * 0.06, py = P[i * 3 + 1] + ny * 0.03, pz = P[i * 3 + 2] + nz * 0.06
    const key = `${px.toFixed(2)},${py.toFixed(2)},${pz.toFixed(2)},${nx.toFixed(1)},${ny.toFixed(1)}`; let r = memo.get(key)
    if (r === undefined) {
      let s = 0, c = 0
      for (const [dx, dz] of dirs) {
        const f = dx * nx + dz * nz; if (ny < 0.6 && f < 0.05) continue
        let t = 0; for (const q of ny < 0.6 ? wide : steps) t = Math.max(t, (at(px + dx * q, pz + dz * q) - py) / q)
        s += 1 - t / Math.sqrt(1 + t * t); c++
      }
      r = c ? s / c : 0.6; if (ny < -0.3) r *= 0.4
      r = 0.18 + 0.82 * Math.pow(r, 1.15) * (0.55 + 0.45 * clamp(py / 0.9)); memo.set(key, r)
    }
    X[i * 2] = r
  }
}

// ---------------------------------------------------------------- noise, once, for everything
let noise
export function noiseTex() {
  if (noise) return noise
  const S = 256, d = new Uint8Array(S * S * 4), r = rng(7)
  const grid = (n) => { const g = new Float32Array(n * n).map(() => r()); return (x, y) => { const X = x * n / S, Y = y * n / S, i = Math.floor(X), j = Math.floor(Y), f = X - i, k = Y - j, u = f * f * (3 - 2 * f), w = k * k * (3 - 2 * k), q = (a, b) => g[(b % n) * n + a % n]; return lerp(lerp(q(i, j), q(i + 1, j), u), lerp(q(i, j + 1), q(i + 1, j + 1), u), w) } }
  const ch = [0, 1, 2].map(() => [8, 16, 32, 64, 128].map(grid)), last = grid(S)
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4
    ch.forEach((o, k) => { let s = 0, a = 0.5; for (const f of o) { s += f(x, y) * a; a *= 0.5 } d[i + k] = clamp((s - 0.485) * 1.5 + 0.5) * 255 })
    d[i + 3] = last(x, y) * 255
  }
  noise = new T.DataTexture(d, S, S); noise.wrapS = noise.wrapT = T.RepeatWrapping; noise.magFilter = T.LinearFilter; noise.minFilter = T.LinearMipmapLinearFilter; noise.generateMipmaps = true; noise.anisotropy = 4; noise.needsUpdate = true
  return noise
}

// ---------------------------------------------------------------- light shared by every material
const N_FLASH = 6
export const U = {
  uTime: { value: 0 }, uNoise: { value: null }, uWin: { value: 1 }, uHazeC: { value: col('#ffffff').clone() }, uHaze: { value: new T.Vector4(60, 0.01, 0.1, 1.5) },
  uSoft: { value: new T.Vector4(1, 0.0005, 0.012, 0) }, uShade: { value: col('#5a4a9a').clone() }, uSunDir: { value: new T.Vector3(0, 1, 0) }, uSunC: { value: col('#ffffff').clone() }, uSkyC: { value: col('#ffffff').clone() }, uGroundC: { value: col('#ffffff').clone() },
  uFlashP: { value: Array.from({ length: N_FLASH }, () => new T.Vector4(0, 0, 0, 1)) }, uFlashC: { value: Array.from({ length: N_FLASH }, () => new T.Vector3()) },
}
/** light a place for one frame: call clearFlashes() first, then flash() for each lamp or gun that is bright now (the 6 last win) */
let nf = 0
export function clearFlashes() { nf = 0; for (const c of U.uFlashC.value) c.set(0, 0, 0) }
export function flash(p, color, power = 1, reach = 3) { const i = nf++ % N_FLASH, c = col(color); U.uFlashP.value[i].set(p.x, p.y, p.z, 1 / (reach * reach)); U.uFlashC.value[i].set(c.r * power, c.g * power, c.b * power) }

export const GLSL = {
  head: /* glsl */`
    uniform float uTime, uWin; uniform sampler2D uNoise; uniform vec3 uHazeC, uShade, uSunDir, uSunC, uSkyC, uGroundC; uniform vec4 uHaze;
    uniform vec4 uFlashP[${N_FLASH}]; uniform vec3 uFlashC[${N_FLASH}];
    float hash1(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
    vec3 haze(vec3 c, vec3 w){ float d = distance(w, cameraPosition); float a = 1.0 - exp(-max(0.0, d-uHaze.x)*uHaze.y); a = max(a, uHaze.z*exp(-max(w.y,0.0)*uHaze.w)); return mix(c, uHazeC, clamp(a, 0.0, 1.0)); }
    vec3 flashes(vec3 w, vec3 n){ vec3 s = vec3(0.0); for(int i=0;i<${N_FLASH};i++){ vec3 L = uFlashP[i].xyz - w; float d2 = dot(L,L); float a = 1.0/(1.0+d2*uFlashP[i].w*6.0); s += uFlashC[i]*a*(0.25+0.75*max(0.0, dot(n, L*inversesqrt(d2+1e-4)))); } return s; }`,
  // blocker search, then a filter as wide as the distance to what casts it: sharp at the hull, soft at the far end
  shadow: /* glsl */`
    uniform vec4 uSoft;
    float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(0.06711056, 0.00583715)))); }
    vec2 vogel(float i, float n, float a){ float r = sqrt((i+0.5)/n); a += i*2.399963; return r*vec2(cos(a), sin(a)); }
    float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 sc ) {
      vec3 q = sc.xyz/sc.w; vec3 dx = dFdx(q), dy = dFdy(q);
      float det = dx.x*dy.y - dx.y*dy.x; vec2 gr = abs(det) < 1e-12 ? vec2(0.0) : vec2(dy.y*dx.z - dx.y*dy.z, dx.x*dy.z - dy.x*dx.z)/det;
      gr = clamp(gr, -1.5, 1.5); q.z += shadowBias;
      if(q.x<0.0||q.x>1.0||q.y<0.0||q.y>1.0||q.z>1.0) return 1.0;
      float a = ign(gl_FragCoord.xy)*6.28318, s = 0.0, n = 0.0;
      for(int i=0;i<SOFT_A;i++){ vec2 o = i < 4 ? vogel(float(i), 4.0, a)*uSoft.y*1.4 : vogel(float(i-4), float(SOFT_A-4), a)*uSoft.z; float d = unpackRGBAToDepth(texture2D(shadowMap, q.xy+o)); if(d < q.z + min(0.0, dot(o, gr)) - 0.0012){ s += d; n += 1.0; } }
      if(n < 0.5) return 1.0;
      float r = clamp((q.z - s/n)*uSoft.x, uSoft.y, uSoft.z), l = 0.0;
      for(int i=0;i<SOFT_B;i++){ vec2 o = vogel(float(i), float(SOFT_B), a)*r; l += step(q.z + clamp(dot(o, gr), -0.02, 0.0) - length(o)*0.12, unpackRGBAToDepth(texture2D(shadowMap, q.xy+o))); }
      return mix(1.0, l/float(SOFT_B), shadowIntensity);
    }`,
}
let soft = [16, 24]
/** phones: fewer looks at the shadow map. Call before anything is drawn */
export const setSoft = (a, b) => { soft = [a, b] }
export const withSoft = (src) => src.replace('#include <shadowmap_pars_fragment>', () => T.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow( sampler2D shadowMap', () => `#define SOFT_A ${soft[0]}\n#define SOFT_B ${soft[1]}\n${GLSL.shadow}\n\tfloat getShadowPlain( sampler2D shadowMap`))

/** gives a standard material the plates, the baked shade, the windows, the flashes and the haze */
export function dress(mat, { plates = true } = {}) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U)
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aMat; attribute vec2 aExt; varying vec4 vMat; varying vec3 vObj, vObjN, vW; varying vec4 vState; varying float vAo, vGlow; uniform float uWin;
      #ifdef USE_INSTANCING
        attribute vec4 iState;
      #endif`)
      .replace('#include <color_vertex>', `vColor = vec3(1.0);
      #ifdef USE_COLOR
        vColor *= color;
      #endif
      #ifdef USE_INSTANCING_COLOR
        vColor *= mix(vec3(1.0), instanceColor.xyz, clamp(aExt.y, 0.0, 1.0));
      #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vMat = aMat; vAo = aExt.x; vGlow = aMat.z*8.0*(aExt.y < -0.5 ? 1.0 : uWin); vObj = position; vObjN = normal; vState = vec4(0.0, 0.0, 0.0, 1.0);
      vec4 wq = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        vState = iState; wq = instanceMatrix*wq;
      #endif
      vW = (modelMatrix*wq).xyz;`)
    s.fragmentShader = withSoft(s.fragmentShader).replace('#include <common>', `#include <common>
      varying vec4 vMat; varying vec3 vObj, vObjN, vW; varying vec4 vState; varying float vAo, vGlow; ${GLSL.head}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float rough2 = vMat.x;
      ${plates ? `{
        vec3 an = abs(vObjN); vec2 q = an.y > 0.65 ? vObj.xz : (an.x > an.z ? vObj.zy : vObj.xy);
        vec2 cell = an.y > 0.65 ? vec2(1.30, 0.52) : vec2(1.9, 0.33); vec2 g = q/cell; g.x += hash1(vec2(floor(g.y), 3.0));
        vec2 w = max(fwidth(q/cell), vec2(1e-4)), f = fract(g), e = min(f, 1.0-f)/w; float far = clamp(0.30/max(w.x, w.y), 0.0, 1.0);
        float line = (1.0 - smoothstep(0.2, 1.1, min(e.x, e.y)))*far; float id = hash1(floor(g)+floor(vObj.y*0.7)*7.0);
        vec3 nz = texture2D(uNoise, q*0.085).rgb; float fine = texture2D(uNoise, q*0.41).g;
        float dirt = smoothstep(0.52, 0.86, nz.r*0.75+fine*0.3) * vMat.w; float streak = an.y < 0.5 ? smoothstep(0.5, 0.9, texture2D(uNoise, vec2(q.x*0.55, q.y*0.05)).b)*vMat.w : 0.0;
        diffuseColor.rgb *= 1.0 + vMat.w*((id-0.5)*0.12 - 0.22*line);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*uShade*1.25, clamp(dirt*0.30 + streak*0.30, 0.0, 0.6));
        rough2 = clamp(rough2 + vMat.w*((id-0.5)*0.20 + dirt*0.25), 0.05, 1.0);
        float sc = vObj.z < 0.0 ? vState.y : vState.z; float bn = texture2D(uNoise, vObj.xy*0.055 + 0.31).b*0.75 + texture2D(uNoise, vObj.xz*0.16).r*0.25; float burn = smoothstep(0.86-sc*0.62, 1.0-sc*0.52, bn + 0.12)*step(0.01, sc)*smoothstep(-0.2, 0.6, sign(vObj.z)*vObj.z);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.075,0.045,0.11), burn*0.80); rough2 = mix(rough2, 0.95, burn);
      }` : ''}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough2;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMat.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = vColor*vGlow*(1.0-vState.x) + vec3(1.0)*(1.0-vState.w);')
      .replace('#include <aomap_fragment>', `{ vec3 shade = mix(uShade*0.75, vec3(1.0), vAo); reflectedLight.indirectDiffuse *= shade*vAo; reflectedLight.indirectSpecular *= vAo*mix(1.0, 2.3, vMat.y); reflectedLight.directDiffuse *= mix(vec3(0.72), vec3(1.0), vAo);
        reflectedLight.directDiffuse += diffuseColor.rgb*flashes(vW, inverseTransformDirection(normal, viewMatrix)); }`)
      .replace('#include <opaque_fragment>', 'outgoingLight = haze(outgoingLight, vW);\n#include <opaque_fragment>')
  }
  mat.customProgramCacheKey = () => `dress${plates}${soft}`
  return mat
}
let paint
/** the one paint for every hull, gun, cone and house */
export const paintMat = () => paint ??= dress(new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 1, shadowSide: T.DoubleSide }))
/** for flat pictures drawn on a canvas: the roof sign, number plates */
export const signMat = (map) => hazy(new T.MeshStandardMaterial({ map, roughness: 0.45, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.10, side: T.DoubleSide }))
/** haze and soft shadows for a plain standard material (cloth, signs) */
export function hazy(m) {
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.0)).xyz;'); s.fragmentShader = withSoft(s.fragmentShader).replace('#include <common>', `#include <common>\nvarying vec3 vW; ${GLSL.head}`).replace('#include <opaque_fragment>', 'outgoingLight = haze(outgoingLight, vW);\n#include <opaque_fragment>') }
  m.customProgramCacheKey = () => 'hazy' + soft + !!m.map; return m
}

/** a lamp's glass. Its brightness is the instance colour, above 1 when it is lit, so only lamps and guns bloom */
let lampM
export const lampMat = () => lampM ??= new T.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vC, vW; varying vec3 vN; void main(){ vec4 w = modelMatrix*instanceMatrix*vec4(position,1.0); vW = w.xyz; vC = instanceColor; vN = normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: `varying vec3 vC, vW; varying vec3 vN; ${GLSL.head} void main(){ vec3 V = normalize(cameraPosition-vW); float f = max(0.0, dot(normalize(vN), V)); float hot = max(vC.r, max(vC.g, vC.b)); vec3 c = vC*(0.45+0.55*f); c += vec3(0.9,0.95,1.0)*pow(1.0-f, 2.5)*0.35*(1.0-min(1.0, hot*0.25)); c += min(hot*0.10, 1.2)*smoothstep(0.55, 1.0, f); gl_FragColor = vec4(haze(c, vW), 1.0); }` })

const geos = {}
export function unit(name) {
  if (geos[name]) return geos[name]
  let g
  if (name === 'dome') { g = new T.SphereGeometry(1, 12, 5, 0, 6.2832, 0, 1.5708); g.rotateZ(-Math.PI / 2); g.scale(0.55, 1, 1) } // looks down +X
  if (name === 'bar') g = new T.BoxGeometry(1, 1, 1)
  return geos[name] = g
}
/** many of one geometry in paint, each with its own state (dark, scorch port, scorch starboard, 1 - white flash) */
export function many(geo, n, mat = paintMat()) {
  const g = new T.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.index = geo.index; g.boundingSphere = geo.boundingSphere; g.boundingBox = geo.boundingBox
  const st = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); for (let i = 0; i < n; i++) st.setW(i, 1); g.setAttribute('iState', st)
  const m = new T.InstancedMesh(g, mat, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.state = st
  for (let i = 0; i < n; i++) m.setMatrixAt(i, new T.Matrix4())
  return m
}

// ---------------------------------------------------------------- letters and digits drawn as strokes, so no font is needed
const G = { // on a grid 4 wide, 6 high; strokes of points; q = a curve's corner
  A: 'M0 6L2 0L4 6M.8 4L3.2 4', C: 'M4 1.2Q3.6 0 2 0Q0 0 0 3Q0 6 2 6Q3.6 6 4 4.8', D: 'M0 0L0 6L1.6 6Q4 6 4 3Q4 0 1.6 0Z', E: 'M4 0L0 0L0 6L4 6M0 3L3.2 3', F: 'M4 0L0 0L0 6M0 3L3.2 3', G: 'M4 1.2Q3.6 0 2 0Q0 0 0 3Q0 6 2 6Q4 6 4 3.4L2.4 3.4', H: 'M0 0L0 6M4 0L4 6M0 3L4 3', I: 'M2 0L2 6', L: 'M0 0L0 6L3.8 6', M: 'M0 6L0 0L2 4L4 0L4 6', N: 'M0 6L0 0L4 6L4 0', O: 'M2 0Q0 0 0 3Q0 6 2 6Q4 6 4 3Q4 0 2 0Z', P: 'M0 6L0 0L2.4 0Q4 0 4 1.7Q4 3.4 2.4 3.4L0 3.4', R: 'M0 6L0 0L2.4 0Q4 0 4 1.6Q4 3.2 2.4 3.2L0 3.2M2.2 3.2L4 6', S: 'M3.9 1.1Q3.4 0 2 0Q.2 0 .2 1.5Q.2 2.7 2 3Q4 3.3 4 4.5Q4 6 2 6Q.4 6 0 4.8', T: 'M0 0L4 0M2 0L2 6', U: 'M0 0L0 4Q0 6 2 6Q4 6 4 4L4 0', V: 'M0 0L2 6L4 0', W: 'M0 0L1 6L2 2L3 6L4 0', Y: 'M0 0L2 3L4 0M2 3L2 6',
  0: 'M2 0Q0 0 0 3Q0 6 2 6Q4 6 4 3Q4 0 2 0Z', 1: 'M.8 1.2L2.2 0L2.2 6', 2: 'M.2 1.4Q.4 0 2 0Q3.9 0 3.9 1.6Q3.9 2.8 2 4.2L.2 6L4 6', 3: 'M.2 1.1Q.6 0 2 0Q3.8 0 3.8 1.5Q3.8 2.9 1.8 2.9Q4 2.9 4 4.4Q4 6 2 6Q.4 6 0 4.8', 4: 'M3 6L3 0L0 4.2L4 4.2', 5: 'M3.7 0L.5 0L.3 2.7Q1 2.2 2 2.2Q4 2.2 4 4.1Q4 6 2 6Q.5 6 0 4.9', 6: 'M3.6 .9Q3.2 0 2 0Q0 0 0 3.4Q0 6 2 6Q4 6 4 4.2Q4 2.5 2 2.5Q.5 2.5 0 3.8', 7: 'M0 0L4 0L1.6 6', 8: 'M2 0Q.3 0 .3 1.5Q.3 2.8 2 2.8Q3.7 2.8 3.7 1.5Q3.7 0 2 0ZM2 2.8Q0 2.8 0 4.4Q0 6 2 6Q4 6 4 4.4Q4 2.8 2 2.8Z', 9: 'M.4 5.1Q.8 6 2 6Q4 6 4 2.6Q4 0 2 0Q0 0 0 1.8Q0 3.5 2 3.5Q3.5 3.5 4 2.2',
}
export function letters(ctx, text, x, y, h, { weight = 0.2, gap = 0.13, wide = 1 } = {}) {
  const s = h / 6, lw = h * weight, adv = (c) => (c === ' ' ? 2 : c === 'I' ? 0 : c === '1' ? 2.4 : 4) * s * wide + lw + h * gap
  let w = -h * gap; for (const c of text) w += adv(c)
  ctx.save(); ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'butt'; x -= w / 2 - lw / 2
  for (const c of text) { if (G[c]) { const p = new Path2D(); p.addPath(new Path2D(G[c]), new DOMMatrix([s * wide, 0, 0, s * (1 - weight), x - (c === 'I' ? 2 * s * wide : 0), y - h / 2 + lw / 2])); ctx.stroke(p) } x += adv(c) }
  ctx.restore(); return w
}
