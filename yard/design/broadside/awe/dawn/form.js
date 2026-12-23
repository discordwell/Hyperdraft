// form.js: flat faces collected into one geometry, each with its paint, its kind of surface (shade.js, K) and a uv in metres
import * as T from 'three'
import { col, clamp, smooth, lerp, rng } from '../../../../games/broadside/client/board/look/kit.js'
import { K } from './shade.js'
export { col, clamp, smooth, lerp, rng, K }
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l) }
export class Form {
  constructor() { this.P = []; this.N = []; this.UV = []; this.C = []; this.S = []; this.seed = 1; this.M = null }
  /** everything inside f stands at x, y, z, turned by a round the upright */
  at(x, y, z, a, f) { const old = this.M, c = Math.cos(a), s = Math.sin(a), m = (p) => [x + p[0] * c - p[2] * s, y + p[1], z + p[0] * s + p[2] * c], d = (p) => [p[0] * c - p[2] * s, p[1], p[0] * s + p[2] * c]; this.M = old ? { p: (p) => old.p(m(p)), n: (p) => old.n(d(p)) } : { p: m, n: d }; f(this); this.M = old; return this }
  tri(a, b, c, na, nb, nc, ua, ub, uc, ink) { const m = this.M; for (const [p, n, u] of [[a, na, ua], [b, nb, ub], [c, nc, uc]]) { this.P.push(...(m ? m.p(p) : p)); this.N.push(...(m ? m.n(n) : n)); this.UV.push(...u); this.C.push(ink.r, ink.g, ink.b); this.S.push(...this.s) } }
  /** four corners in order; o: { c paint, k kind, z, w: two numbers for the surface, out: a way it must look, uv, n: normals } */
  quad(a, b, c, d, o) {
    let n = unit(cross(sub(b, a), sub(c, a))); if (!isFinite(n[0]) || Math.hypot(...n) < 0.5) n = unit(cross(sub(c, a), sub(d, a))); let q = [a, b, c, d], u = o.uv ?? [[0, 0], [1, 0], [1, 1], [0, 1]], N = o.n
    if (o.out && n[0] * o.out[0] + n[1] * o.out[1] + n[2] * o.out[2] < 0) { q = [a, d, c, b]; u = [u[0], u[3], u[2], u[1]]; n = n.map((x) => -x); if (N) N = [N[0], N[3], N[2], N[1]] }
    N ??= [n, n, n, n]; this.s = [o.k ?? 0, o.seed ?? this.seed, o.z ?? 0, o.w ?? 0]; const i = col(o.c); this.tri(q[0], q[1], q[2], N[0], N[1], N[2], u[0], u[1], u[2], i); this.tri(q[0], q[2], q[3], N[0], N[2], N[3], u[0], u[2], u[3], i); return this
  }
  /** an upright body over a plan [[x, z], ...] with convex corners; top: its lid's paint; k: how much narrower the top is */
  prism(plan, y0, y1, side, top, k = 1, cx = 0, cz = 0) {
    this.seed = (this.seed * 7.13 + 0.37) % 97; const n = plan.length, up = plan.map(([x, z]) => [cx + (x - cx) * k, cz + (z - cz) * k]); let u = 0
    for (let i = 0; i < n; i++) { const a = plan[i], b = plan[(i + 1) % n], c = up[(i + 1) % n], d = up[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2 - cx, 0, (a[1] + b[1]) / 2 - cz], e = [b[1] - a[1], 0, a[0] - b[0]], out = e[0] * m[0] + e[2] * m[2] < 0 ? e.map((x) => -x) : e; if (l > 0.01) this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], { ...side, out, uv: [[u, 0], [u + l, 0], [u + l, y1 - y0], [u, y1 - y0]] }); u += l }
    if (top) { this.s = [top.k ?? 0, this.seed, top.z ?? 0, top.w ?? 0]; const i = col(top.c), N = [0, 1, 0], uv = (p) => [p[0], p[1]]; for (let j = 1; j < n - 1; j++) { const a = up[0], b = up[j], c = up[j + 1], f = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0, [p, q] = f ? [b, c] : [c, b]; this.tri([a[0], y1, a[1]], [p[0], y1, p[1]], [q[0], y1, q[1]], N, N, N, uv(a), uv(p), uv(q), i) } } return this
  }
  box(x, y, z, l, h, w, side, top) { return this.prism([[x - l / 2, z - w / 2], [x + l / 2, z - w / 2], [x + l / 2, z + w / 2], [x - l / 2, z + w / 2]], y, y + h, side, top ?? side, 1, x, z) }
  /** a turned body: rings [[r, h], ...] along an axis from p: 'y' up, 'x' ahead; rz: how much rounder it is one way */
  turn(p, rings, seg, o, axis = 'y', squash = 1) {
    this.seed = (this.seed * 5.77 + 0.71) % 97; const pt = (r, h, t) => { const a = Math.cos(t) * r, b = Math.sin(t) * r * squash; return axis === 'y' ? [p[0] + a + (o.rake ?? 0) * h, p[1] + h, p[2] + b] : axis === 'x' ? [p[0] + h, p[1] + a, p[2] + b] : [p[0] + a, p[1] + b, p[2] + h] }, nr = (t, m) => { const a = Math.cos(t), b = Math.sin(t); return unit(axis === 'y' ? [a, m, b] : axis === 'x' ? [m, a, b] : [a, b, m]) }
    for (let i = 1; i < rings.length; i++) { const [r0, h0, q] = rings[i - 1], [r1, h1] = rings[i], m = (r0 - r1) / (Math.abs(h1 - h0) || 1e-3) * Math.sign(h1 - h0 || 1); if (r0 === r1 && h0 === h1) continue; const ink = q ? { ...o, ...q } : o; for (let j = 0; j < seg; j++) { const t0 = j / seg * 6.28318, t1 = (j + 1) / seg * 6.28318, R = Math.max(r0, r1), n0 = nr(t0, clamp(m, -9, 9)), n1 = nr(t1, clamp(m, -9, 9)), mid = nr((t0 + t1) / 2, clamp(m, -9, 9)); this.quad(pt(r0, h0, t0), pt(r0, h0, t1), pt(r1, h1, t1), pt(r1, h1, t0), { ...ink, out: mid, n: [n0, n1, n1, n0], uv: [[t0 * R, h0], [t1 * R, h0], [t1 * R, h1], [t0 * R, h1]] }) } } return this
  }
  /** a line as a thin square bar */
  bar(a, b, r, o) { const d = unit(sub(b, a)), u = unit(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), v = cross(d, u), e = (p, i) => { const s = [[1, 1], [-1, 1], [-1, -1], [1, -1]][i % 4]; return p.map((x, k) => x + (u[k] * s[0] + v[k] * s[1]) * r) }; for (let i = 0; i < 4; i++) { const s = [[0, 1], [-1, 0], [0, -1], [1, 0]][i]; this.quad(e(a, i), e(a, i + 1), e(b, i + 1), e(b, i), { ...o, out: u.map((x, k) => x * s[0] + v[k] * s[1]) }) } return this }
  bake() { const g = new T.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new T.Float32BufferAttribute(a, k)); f('position', this.P, 3); f('normal', this.N, 3); f('aUV', this.UV, 2); f('aC', this.C, 3); f('aS', this.S, 4); return g }
}
/** a rectangle with round corners */
export const round = (x0, x1, w, r, seg = 3) => { const o = []; for (const [cx, cz, a] of [[x1 - r, w - r, 0], [x0 + r, w - r, 1], [x0 + r, -w + r, 2], [x1 - r, -w + r, 3]]) for (let i = 0; i <= seg; i++) { const t = (a + i / seg) * Math.PI / 2; o.push([cx + Math.cos(t) * r, cz + Math.sin(t) * r]) } return o }
/** the same body many times; sets: { name: [numbers per one, flat array] } */
export function many(geo, sets) { const g = new T.InstancedBufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); if (geo.index) g.setIndex(geo.index); let n = 0; for (const k in sets) { const [s, a] = sets[k]; g.setAttribute(k, new T.InstancedBufferAttribute(a instanceof Float32Array ? a : new Float32Array(a), s)); n = a.length / s } g.instanceCount = n; return g }
