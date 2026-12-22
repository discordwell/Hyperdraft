// body.js: her body for the table, out of ../../awe/organ/her.js. One unit is twenty metres: seven kilometres long and three wide with her guns run out.
// On the board a point is thirteen metres, so a pipe, a street and a gun are each made as wide as they must be to be seen there.
import * as T from 'three'
import { bodyMat, lampMat, clamp, lerp, smooth, rng, wide, HALF, M, weld } from './look.js'

/** faces with a surface of their own (mat) and how much sky they see (occ) */
export class Geo {
  p = []; n = []; u = []; m = []; o = []
  tri(a, b, c, na, nb, nc, ua, ub, uc, mat, oa = 1, ob = oa, oc = oa) { this.p.push(...a, ...b, ...c); this.n.push(...na, ...nb, ...nc); this.u.push(...ua, ...ub, ...uc); this.m.push(mat, mat, mat); this.o.push(oa, ob, oc) }
  quad(a, b, c, d, n, uv, mat, occ = 1) { const N = Array.isArray(n[0]) ? n : [n, n, n, n], O = Array.isArray(occ) ? occ : [occ, occ, occ, occ]; this.tri(a, b, c, N[0], N[1], N[2], uv[0], uv[1], uv[2], mat, O[0], O[1], O[2]); this.tri(a, c, d, N[0], N[2], N[3], uv[0], uv[2], uv[3], mat, O[0], O[2], O[3]) }
  /** turned about an upright through x, z. line: [radius, height, mat, occ], from below; the mat of a point is that of the face above it */
  turn(x, z, y, line, seg = 24, from = 0, to = Math.PI * 2) {
    for (let i = 0; i < line.length - 1; i++) { const [r0, y0, mat, o0 = 1] = line[i], [r1, y1, , o1 = o0] = line[i + 1], dr = r1 - r0, dy = y1 - y0, l = Math.hypot(dr, dy) || 1, nr = dy / l, ny = -dr / l
      for (let j = 0; j < seg; j++) { const a0 = lerp(from, to, j / seg), a1 = lerp(from, to, (j + 1) / seg), at = (r, h, a) => [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r], nn = (a) => [Math.cos(a) * nr, ny, Math.sin(a) * nr], R = Math.max(r0, r1); this.quad(at(r0, y0, a0), at(r0, y0, a1), at(r1, y1, a1), at(r1, y1, a0), [nn(a0), nn(a1), nn(a1), nn(a0)], [[a0 * R, y0], [a1 * R, y0], [a1 * R, y1], [a0 * R, y1]], mat, [o0, o0, o1, o1]) } }
  }
  bake() { const g = new T.BufferGeometry(), f = (a, n) => new T.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('uv', f(this.u, 2)); g.setAttribute('mat', f(this.m, 1)); g.setAttribute('occ', f(this.o, 1)); return weld(g) }
}

export const DECK = 18, STREET = 9 // the ledge her pipes stand on, and the avenue between them
const slope = (x) => Math.atan2(wide(x + 1) - wide(x - 1), 2), room = (x) => Math.min(1, wide(x) / 42)
/** a point d inside her edge at x, on side s (1 starboard, -1 port), and the way her edge runs there */
export const inside = (x, d, s) => { const a = clamp(slope(x), -1.1, 1.1), k = room(x); return { x: x + Math.sin(a) * d * k * 0.8, z: s * Math.max(0, wide(x) - Math.cos(a) * d * k), a: -s * a, k } }
const sunk = (y, k) => DECK - (DECK - y) * k // the town comes up to the ledge where she is too narrow for it

// ---------------------------------------------------------------- her hull, from the keel up her side, over the ledge and down two terraces to the avenue
const SIDE = [[25, -18, M.lacquer, 0.2], [11, -15, M.lacquer, 0.35], [3, -8, M.lacquer, 0.55], [0, 1, M.gilt, 0.8], [-0.3, 1.8, M.lacquer, 0.7], [0.4, 9.5, M.gilt, 0.8], [-0.2, 10.4, M.boxes, 0.9], [0.6, 16.6, M.gilt, 1], [-0.5, 17.4, M.gilt, 1], [-0.5, DECK, M.ivory, 1], [10.0, DECK, M.boxes, 0.95], [10.4, 14.4, M.street, 0.8], [20.0, 14.4, M.boxes, 0.9], [20.3, 11.6, M.street, 0.75], [30, 11.6, M.boxes, 0.9], [30.3, STREET, M.street, 0.7]]
const TERRACE = [[10.8, 19.4, 14.4], [20.8, 29.4, 11.6], [30.8, 99, STREET]] // from, to, height
function hull(g) {
  const N = 110, X = Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return HALF * 0.9995 * (2 * (t < 0.1 ? t * t / 0.2 : t > 0.9 ? 1 - (1 - t) * (1 - t) / 0.2 : (t - 0.05) / 0.9) - 1) })
  for (const s of [1, -1]) {
    const line = X.map((x) => SIDE.map(([d, y]) => { const q = inside(x, d, s); return [q.x, y < DECK && d > 10 && y > 0 ? sunk(y, q.k) : y, q.z] }))
    const cross = (a, b, c) => { const u = b.map((e, i) => e - a[i]), v = c.map((e, i) => e - a[i]), q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...q); return l < 1e-9 ? null : q.map((e) => -e / l * s) }
    for (let i = 0; i < N; i++) { for (let j = 0; j < SIDE.length - 1; j++) { const a = line[i][j], b = line[i + 1][j], c = line[i + 1][j + 1], d = line[i][j + 1], n = cross(a, c, b) ?? cross(a, d, c) ?? [0, 1, 0]; g.quad(a, b, c, d, n, [[X[i], a[1]], [X[i + 1], b[1]], [X[i + 1], c[1]], [X[i], d[1]]], SIDE[j][2], [SIDE[j][3], SIDE[j][3], SIDE[j + 1][3], SIDE[j + 1][3]]) }
      const e = line[i].at(-1), f = line[i + 1].at(-1); g.quad(e, f, [f[0], f[1], 0], [e[0], e[1], 0], [0, 1, 0], [[0, 0], [0, 0], [0, 0], [0, 0]], M.street, 0.7) }
  }
}

// ---------------------------------------------------------------- at her bow a lamplighter's crook and her own lamp hung in it. It is the ship's sign (the lead, 2026-12-21), so it stands taller here than on the page
export const LAMP = [169, 52]
function crook(g) {
  const S = 36, pt = (i) => { const q = i / S; if (q < 0.42) { const t = q / 0.42; return [147 + t * t * 1.5, DECK - 4 + t * 51] } const t = (q - 0.42) / 0.58, a = Math.PI * (1 - 1.60 * t), r = lerp(13, 9, t); return [161.5 + Math.cos(a) * r, DECK + 47 + Math.sin(a) * r] }, w = (i) => lerp(3.0, 1.3, i / S), h = (i) => lerp(4.4, 1.7, i / S) / 2
  for (let i = 0; i < S; i++) { const [x0, y0] = pt(i), [x1, y1] = pt(i + 1), p = pt(Math.max(0, i - 1)), q = pt(Math.min(S, i + 2)), nn = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] }, n0 = nn(p, [x1, y1]), n1 = nn([x0, y0], q), o0 = [x0 + n0[0] * h(i), y0 + n0[1] * h(i)], o1 = [x1 + n1[0] * h(i + 1), y1 + n1[1] * h(i + 1)], i0 = [x0 - n0[0] * h(i), y0 - n0[1] * h(i)], i1 = [x1 - n1[0] * h(i + 1), y1 - n1[1] * h(i + 1)], uv = [[0, 0], [1, 0], [1, 1], [0, 1]]
    g.quad([...o0, -w(i)], [...o1, -w(i + 1)], [...o1, w(i + 1)], [...o0, w(i)], [[...n0, 0], [...n1, 0], [...n1, 0], [...n0, 0]], uv, M.ivory); g.quad([...i0, -w(i)], [...i1, -w(i + 1)], [...i1, w(i + 1)], [...i0, w(i)], [[-n0[0], -n0[1], 0], [-n1[0], -n1[1], 0], [-n1[0], -n1[1], 0], [-n0[0], -n0[1], 0]], uv, M.gilt); for (const s of [1, -1]) g.quad([...o0, s * w(i)], [...o1, s * w(i + 1)], [...i1, s * w(i + 1)], [...i0, s * w(i)], [0, 0, s], uv, M.ivory) }
  g.turn(147, 0, DECK - 5, [[7, 0, M.boxes], [6, 5, M.gilt], [6.2, 6, M.ivory], [3.4, 10, M.ivory], [0, 10.4, M.ivory]], 20)
  g.turn(LAMP[0], 0, LAMP[1], [[0, -6, M.gilt], [3.2, -5, M.gilt], [4.2, -4.2, M.lamp], [4.2, 4.2, M.gilt], [3.2, 5, M.gilt], [0, 6.6, M.gilt]], 14)
}

// ---------------------------------------------------------------- open to the sky between the pipes: a harbour, and two halls
export const DOMES = [{ x: -54, r: 21, water: true }, { x: 32, r: 11.5 }, { x: 88, r: 8 }]
function open(g) {
  for (const { x, r, water } of DOMES) {
    const y = STREET, A = 0.60, line = []
    if (water) { g.turn(x, 0, y, [[r * 0.72, 0.5, M.water], [0, 0.5, M.water]], 40); line.push([r * 0.72, 0, M.ivory, 0.9], [r * 0.72, 0.9, M.ivory, 1]); for (let i = 0; i < 3; i++) line.push([r * (0.80 + i * 0.09), 0.9 + i * 2.1, M.house, 0.9], [r * (0.80 + i * 0.09), 2.8 + i * 2.1, M.ivory, 1]); line.push([r * 1.05, 7.0, M.house, 1], [r * 1.08, 0, M.ivory, 0.8]) }
    else { g.turn(x, 0, y, [[r * 0.42, 0.7, M.ivory], [0, 0.7, M.ivory]], 24); line.push([r * 0.42, 0.3, M.velvet, 0.9], [r * 0.68, 2.4, M.gilt, 1], [r * 0.70, 3.0, M.velvet, 0.9], [r * 0.95, 6.2, M.gilt, 1], [r * 0.97, 7.2, M.ivory, 1], [r * 1.10, 7.2, M.boxes, 1], [r * 1.14, 0, M.ivory, 0.8]) }
    g.turn(x, 0, y, line, 40, A, Math.PI * 2 - A)
    const W = Math.sin(A) * r * 1.02, X = x + Math.cos(A) * r * 0.98, S = 18, d = 0.9, up = r * 0.75, P = (t, k, e) => { const a = Math.PI * t; return [X + e, y + Math.sin(a) * (up + k), Math.cos(a) * (W + k)] } // the gate of the harbour, the frame of the hall: a broad round arch
    for (let i = 0; i < S; i++) for (const [k0, k1, e0, e1, n] of [[1.4, 1.4, -d, d, 1], [0, 0, -d, d, -1], [0, 1.4, d, d, 0], [0, 1.4, -d, -d, 0]]) { const t0 = i / S, t1 = (i + 1) / S, N = (t) => (n ? [0, Math.sin(Math.PI * t) * n, Math.cos(Math.PI * t) * n] : [Math.sign(e0), 0, 0]); g.quad(P(t0, k0, e0), P(t1, k0, e0), P(t1, k1, e1), P(t0, k1, e1), [N(t0), N(t1), N(t1), N(t0)], [[0, 0], [1, 0], [1, 1], [0, 1]], M.gilt) }
  }
  { const x = -128, line = [[24, 0.4, M.boxes, 0.8]]; for (let i = 0; i < 4; i++) line.push([24.4 + i * 4.6, 2.9 + i * 2.6, M.gilt, 1], [24.6 + i * 4.6, 3.2 + i * 2.6, M.street, 0.9], [28.6 + i * 4.6, 3.2 + i * 2.6, M.boxes, 0.8]); line.push([43, DECK - STREET + 5, M.gilt, 1], [44, DECK - STREET + 5, M.ivory, 1], [47, 0, M.ivory, 0.8]); g.turn(x, 0, STREET, line, 40, Math.PI * 0.62, Math.PI * 1.38) }
  for (const [x, z, a, l] of [[-58, -5, 0.5, 8], [-50, 4, -0.7, 6.5], [-61, 6, 1.4, 5]]) { const c = Math.cos(a), n = Math.sin(a), at = (u, h, v) => [x + u * c - v * n, STREET + h, z + u * n + v * c]; for (const [h0, h1, k, w, m] of [[0.5, 2.0, 1, 1.1, M.ivory], [2.0, 3.0, 0.62, 0.75, M.house]]) { const o = [[l / 2, 0], [l / 4, w], [-l / 2, w], [-l / 2, -w], [l / 4, -w]].map(([u, v]) => [u * k, v]); o.forEach((p, i) => { const q = o[(i + 1) % 5], e = [q[1] - p[1], p[0] - q[0]], t = Math.hypot(...e), nn = [-(e[0] * c - e[1] * n) / t, 0, -(e[0] * n + e[1] * c) / t]; g.quad(at(p[0], h0, p[1]), at(q[0], h0, q[1]), at(q[0], h1, q[1]), at(p[0], h1, p[1]), nn.map((e) => -e), [[0, 0], [l * 0.3, 0], [l * 0.3, h1 - h0], [0, h1 - h0]], m) }); g.quad(at(...[o[0][0], h1, o[0][1]]), at(o[1][0], h1, o[1][1]), at(o[2][0], h1, o[2][1]), at(o[3][0], h1, o[3][1]), [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], M.ivory); g.tri(at(o[0][0], h1, o[0][1]), at(o[3][0], h1, o[3][1]), at(o[4][0], h1, o[4][1]), [0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 0], [1, 0], [1, 1], M.ivory) } }
}

// ---------------------------------------------------------------- her twelve lights: a tall lantern in the middle of each district, six a side, so that they can be counted
export const LANTERNS = [1, -1].flatMap((s) => [-129, -80, -28, 20, 68, 116].map((x) => ({ x, z: s * Math.min(20, wide(x) * 0.42), y: 46 }))) // high enough to be counted over the pipes from every side
const lanterns = (g) => { for (const { x, z, y } of LANTERNS) g.turn(x, z, y, [[1.0, -4, M.gilt], [2.6, -3.4, M.light], [2.6, 2.4, M.gilt], [0, 5, M.gilt]], 10) }
/** what they stand on. A light on a post is a street lamp, eight meters high, to whoever sees her from the board, and she is a boat then; so the posts are there only for the eye that is close to her, or on a phone */
const postGeo = () => { const g = new Geo(); g.turn(0, 0, STREET, [[3.4, 0, M.boxes], [2.8, 6, M.gilt], [1.1, 7, M.ivory], [1.0, LANTERNS[0].y - STREET - 4, M.gilt]], 10); return g.bake() }

// ---------------------------------------------------------------- the pipes: one long swell down each side, sinking at the harbour and at the halls
const LOW = { 1: [-205, -92, -20, 40, 96, 140], [-1]: [-190, -54, 32, 90, 140] }
export const swell = (x, s) => { const L = LOW[s]; let i = 0; while (i < L.length - 2 && x > L[i + 1]) i++; const t = clamp((x - L[i]) / (L[i + 1] - L[i])); return Math.pow(Math.sin(t * Math.PI), 0.85) }
const tall = (x) => lerp(54, 22, smooth(-150, 150, x) * 0.5 + clamp((x + 150) / 300) * 0.5)
/** round her stem, from port (-1) to starboard (1), d in from her edge, and the way out from there */
const stem = (u, d = 0) => { const k = Math.abs(u), s = u < 0 ? -1 : 1, x = 171.5 - 33 * k ** 1.25, q = inside(x, d, s), n = lerp(0, 1, Math.min(1, k * 1.5)), a = -slope(x); return { x: k < 0.02 ? 171.5 - d : q.x, z: k < 0.02 ? 0 : q.z, a: q.a, s: 0, dir: [lerp(1, Math.sin(a), n), s * lerp(0, Math.cos(a), n)] } }
function pipes() {
  const list = []
  for (const s of [1, -1]) for (const [d, k, thin, from, to] of [[6.4, 1, 1, -158, 138], [2.0, 0.22, 0.62, -160, 142]]) for (let x = from; x < to;) { const t = tall(x), w = swell(x, s), H = t * k * (0.26 + 0.74 * w), R = thin * lerp(1.35, 2.75, (t - 22) / 32) * (0.80 + 0.26 * w), q = inside(x + R, d, s); list.push({ x: q.x, z: q.z, H, R, a: q.a, s, main: k === 1 }); x += R * 2.06 }
  // her two ends, for the toys in which they fire: a low rank round the stem and one round the stern galleries. u: from port to starboard
  for (let i = 0; i < 27; i++) { const u = i / 13 - 1, q = stem(u, 5); list.push({ ...q, H: 11 + 5 * Math.cos(u * 1.4), R: 1.35, main: true, end: 1, u }) } for (let i = 0; i < 39; i++) { const u = i / 19 - 1, a = Math.PI - u * 1.02; list.push({ x: -128 + Math.cos(a) * 45, z: Math.sin(a) * 45, H: 13 + 7 * Math.cos(u * 1.5), R: 1.25, a: 0, s: 0, main: true, end: -1, u }) }
  return list
}
const pipeGeo = (seg) => { const g = new Geo(); g.turn(0, 0, 0, [[0.55, 0, M.ivory, 0.7], [1, 0.12, M.ivory, 1], [1, 0.955, M.gilt, 1], [1.12, 0.965, M.gilt, 1], [1.12, 1, M.gilt, 1], [0.80, 1, M.throat, 0.5], [0.80, 0.93, M.throat, 0.2], [0, 0.93, M.throat, 0.2]], seg); return g.bake() }

// ---------------------------------------------------------------- her guns: trumpets lying level, five to a cell in two rows. They are drawn in when a side is empty
function guns() {
  const list = []; for (const s of [1, -1]) for (let r = 0; r < 7; r++) for (let i = 0; i < 5; i++) for (const row of [0, 1]) { const x = r * 50 - 150 + (i - 2 + (row ? 0.5 : 0)) * 9.6, k = clamp((x + 170) / 340), q = inside(clamp(x, -164, 163), 0, s); list.push({ x: q.x, z: q.z, x0: x, a: q.a * 0.55, s, y: 7.6 - row * 6.4, L: lerp(27, 17, k) * (0.90 + 0.10 * Math.cos((i - 2) * 1.2)) }) }
  for (const g of list) g.dir = [Math.sin(g.a) * g.s, g.s]
  for (let i = 0; i < 9; i++) for (const row of [0, 1]) { const u = (i + row * 0.5 - 0.25) / 4 - 1, k = clamp(u, -1, 1), q = stem(k); list.push({ ...q, x: q.x - q.dir[0] * 2, z: q.z - q.dir[1] * 2, y: 7.6 - row * 6.4, L: 18, end: 1, u: k }); const a = Math.PI - k * 0.85, x = -HALF + 10 * k * k; list.push({ x, z: Math.sin(a) * 46, y: 7.6 - row * 6.4, L: 22, dir: [Math.cos(k * 0.6) * -1, Math.sin(k * 0.6)], s: 0, end: -1, u: k }) }
  return list
}
const gunGeo = (seg) => { const g = new Geo(); g.turn(0, 0, 0, [[0.044, -0.2, M.gilt, 0.6], [0.044, 0.34, M.gilt], [0.060, 0.35, M.gilt], [0.060, 0.40, M.gilt], [0.046, 0.41, M.gilt], [0.058, 0.76, M.gilt], [0.084, 0.90, M.gilt], [0.130, 1.0, M.gilt], [0.092, 0.97, M.throat, 0.7], [0.045, 0.80, M.throat, 0.4], [0, 0.78, M.throat, 0.3]], seg); return g.bake() }

// ---------------------------------------------------------------- the town at their feet
const blockGeo = () => { const g = new Geo(), q = (a, b, c, d, n, m, o) => g.quad(a, b, c, d, n, [[0, 0], [1, 0], [1, 1], [0, 1]], m, o), e = 0.5, h = 0.66, i = 0.22; for (const [x0, z0, x1, z1, nx, nz] of [[-e, e, e, e, 0, 1], [e, e, e, -e, 1, 0], [e, -e, -e, -e, 0, -1], [-e, -e, -e, e, -1, 0]]) { q([x0, 0, z0], [x1, 0, z1], [x1, h, z1], [x0, h, z0], [nx, 0, nz], M.house, [0.6, 0.6, 1, 1]); const k = i / e; q([x0, h, z0], [x1, h, z1], [x1 * k, 1, z1 * k], [x0 * k, 1, z0 * k], [nx * 0.7, 0.7, nz * 0.7], M.slate) } q([-i, 1, i], [i, 1, i], [i, 1, -i], [-i, 1, -i], [0, 1, 0], M.slate); return g.bake() }
/** The same house for the eye of the board, which looks down on her: the two walls and the two slopes that face it, and one roof over the rest. Which two those are the card finds for each house (look.js: FACING), so she may turn as she likes. Four thousand houses are then half as much to work out, and the picture is the same */
const facingGeo = () => { const g = new Geo(), uv = [[0, 0], [1, 0], [1, 1], [0, 1]], e = 0.5, h = 0.66, i = 0.22, q = (a, b, c, d, n, m, o) => g.quad(a, b, c, d, n, uv, m, o); q([-e, 0, e], [e, 0, e], [e, h, e], [-e, h, e], [0, 0, 1], M.house, [0.6, 0.6, 1, 1]); q([e, 0, e], [e, 0, -e], [e, h, -e], [e, h, e], [1, 0, 0], M.house, [0.6, 0.6, 1, 1]); q([-e, h, e], [e, h, e], [i, 1, i], [-i, 1, i], [0, 0.7, 0.7], M.slate); q([e, h, e], [e, h, -e], [i, 1, -i], [i, 1, i], [0.7, 0.7, 0], M.slate); q([-i, 1, i], [i, 1, i], [i, 1, -i], [-i, 1, -i], [0, 1, 0], M.slate); return g.bake() }
const treeGeo = () => { const g = new Geo(), P = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]]; for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; g.tri(a, b, [0, 1.5, 0], [a[0], 0.4, a[2]], [b[0], 0.4, b[2]], [0, 1, 0], [0, 0], [1, 0], [0.5, 1], M.green, 0.8) } return g.bake() }
const nearDome = (x, z, m = 1.2) => (x < -128 && Math.hypot(x + 128, z) > 22) || DOMES.some((d) => Math.hypot(x - d.x, z) < d.r * m)
/** f: how fine. On the board a house is as large as a block of them, or it would not be seen; 1 is that */
function town(f = 1) {
  const blocks = [], trees = [], r = rng(3)
  for (const s of [1, -1]) for (const [d0, d1, y] of TERRACE) for (let x = -158; x < 142;) { const len = (3.2 + r() * r() * 7) * f, X = x + len / 2; x += len + (r() < 0.14 ? 2.6 : 1.3) * (f < 1 ? 0.36 + (r() < 0.05) : 1); const k = room(X), most = Math.min(d1, wide(X) / k - 4.4 / k)
    for (let d = d0; d + 2.2 * f < most;) { const deep = Math.min(most - d, (2.8 + r() * 3.2) * f), q = inside(X, d + deep / 2, s), o = r(); d += deep + 1.3 * (f < 1 ? 0.30 : 1); if (nearDome(q.x, q.z) || LANTERNS.some((l) => Math.hypot(l.x - q.x, l.z - q.z) < 3.4 + len * 0.45)) continue; if (o < 0.08) { for (let i = 0; i < 3; i++) trees.push([q.x + (r() - 0.5) * len, sunk(y, q.k), q.z + (r() - 0.5) * deep, (0.9 + r() * 0.5) * (f < 1 ? 0.34 : 1)]); continue }
      const tower = r() < 0.07; blocks.push([q.x, sunk(y, q.k), q.z, q.a, ...(f < 1 ? [len, tower ? 2.6 + r() * 2.6 : 0.8 + r() * r() * 1.5, deep * q.k] : [tower ? 2.6 : len, tower ? 6 + r() * 5 : 2.2 + r() * 2.4, tower ? 2.6 : deep * q.k])]) } }
  for (const s of [1, -1]) for (let x = -150; x < 140; x += f < 1 ? 1.0 : 3.4) if (!nearDome(x, 0, 1.12)) trees.push([x, sunk(STREET, room(x)), s * 2.9, (0.95 + r() * 0.3) * (f < 1 ? 0.38 : 1)])
  return { blocks, trees }
}

/** Her towers, on the plots where a town of a hundred meters to a block has them. Four downtowns of dark glass, the tallest tower nearly a kilometer, and single ones by the harbour, the halls and the avenue.
 *  People who had never seen her took the ship with cottages for 600 to 900 m long; this one, with foes that are ships, for 1200 to 2000 on a page shrunk to less than half, 2000 to 3000 from an arm's length, 3000 at full size (2026-12-22). A tower: x, y, z, turn, length, height, depth, its plot. few: on a phone, where they are a quarter as many and stand among her blocks: those they stand on are left low */
const DOWNTOWN = [[-10, -7, 17, 48], [60, -1, 11, 34], [-98, 2, 13, 36], [112, 0, 8, 26]] // x, z, how far it reaches, its highest tower
function city(blocks, few) {
  const l = [], towers = [], r = rng(9); for (const b of blocks) { const [x, y, z, a, len, , deep] = b, of = r(), [near, top] = DOWNTOWN.map(([X, Z, R, H]) => [Math.exp(-(((x - X) / (R * 1.35)) ** 2) - (((z - Z) / R) ** 2)), H]).sort((a, b) => b[0] - a[0])[0], hall = Math.max(...DOMES.map((d) => Math.exp(-(((Math.hypot(x - d.x, z) - d.r * 1.3) / 15) ** 2)))), mid = Math.max(hall, 0.5 * Math.exp(-((z / 14) ** 2))), tall = r() < 0.06 + 0.24 * mid + 0.9 * near, k = r()
    if (!tall || (few && (near < 0.3 || of < 0.3))) { l.push(b); continue }
    const w = Math.min(len, deep, 5.2) * (0.82 + k * 0.16), H = near > 0.15 ? top * near ** 0.6 * (0.55 + 0.45 * k) + 3 : 6 + 10 * k * k; l.push([x, y, z, a, len, 1.2, deep, of]); towers.push([x, y, z, a, w, H * 0.82, w, of], [x, y, z, a, w * 0.66, H, w * 0.66, of]) }
  return { blocks: l, towers }
}
const towerGeo = () => { const g = new Geo(), e = 0.5, uv = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (const [x0, z0, x1, z1, nx, nz] of [[-e, e, e, e, 0, 1], [e, e, e, -e, 1, 0], [e, -e, -e, -e, 0, -1], [-e, -e, -e, e, -1, 0]]) g.quad([x0, 0, z0], [x1, 0, z1], [x1, 1, z1], [x0, 1, z0], [nx, 0, nz], uv, M.house, [0.6, 0.6, 1, 1]); g.quad([-e, 1, e], [e, 1, e], [e, 1, -e], [-e, 1, -e], [0, 1, 0], uv, M.slate); return g.bake() }

// ---------------------------------------------------------------- lamps along her rails, down the avenue, round the water and on the lips of the pipes
function lamps(P) {
  const L = [], add = (x, y, z, k = 1) => L.push(x, y, z, k)
  for (const s of [1, -1]) { for (const [d, y, step, k] of [[-0.6, 1.5, 3.4, 0.55], [-0.6, 10.2, 3.4, 0.6], [-0.7, DECK + 0.4, 2.6, 1.0], [10.1, DECK + 0.4, 3.4, 0.8], [20.1, 14.9, 3.4, 0.7]]) for (let x = -168; x < 165; x += step) { const q = inside(x, d, s); if (q.k < 0.3) continue; add(q.x, d > 12 ? sunk(y, q.k) : y, q.z, k) } for (let x = -156; x < 146; x += 2.4) if (!nearDome(x, 0, 1.12)) add(x, sunk(STREET, room(x)) + 0.8, s * 1.5, 1.5) }
  for (const { x, r, water } of DOMES) for (const [R, y] of water ? [[r * 0.73, 1.4], [r * 0.90, 5.0], [r * 1.05, 7.4]] : [[r * 0.69, 3.4], [r * 0.98, 7.6]]) for (let a = 0.62; a < 5.66; a += 2.4 / R) add(x + Math.cos(a) * R, STREET + y, Math.sin(a) * R, 1.1)
  for (const p of P) if (p.main && !p.end) add(p.x, DECK + p.H + 0.5, p.z + p.s * -p.R, 0.55)
  const n = L.length / 4, g = new T.BufferGeometry(), pos = new Float32Array(n * 3), k = new Float32Array(n); for (let i = 0; i < n; i++) { pos.set(L.slice(i * 4, i * 4 + 3), i * 3); k[i] = L[i * 4 + 3] } g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('k', new T.BufferAttribute(k, 1)); const m = new T.Points(g, lampMat()); m.renderOrder = 2; m.frustumCulled = false; return m
}

// ---------------------------------------------------------------- all of her
const Q = new T.Quaternion(), E = new T.Euler(), A = new T.Vector3(), B = new T.Vector3(), S = new T.Vector3(), X = new T.Matrix4(), Y = new T.Vector3(0, 1, 0)
const settle = (C, blocks, trees) => { blocks.geometry.setAttribute('of', new T.InstancedBufferAttribute(Float32Array.from(C.blocks, (b, i) => b[7] ?? (i * 0.618034) % 1), 1)); C.blocks.forEach(([x, y, z, a, l, hh, d], i) => blocks.setMatrixAt(i, X.compose(A.set(x, y, z), Q.setFromEuler(E.set(0, a, 0)), B.set(l, hh, d)))); C.trees.forEach(([x, y, z, k], i) => trees.setMatrixAt(i, X.compose(A.set(x, y, z), Q.identity(), B.set(k, k, k)))) }
/** fine: on the board too her town is of true houses, and her lights stand on no posts. What is small on her says how large she is */
export function build({ fine: always = false } = {}) {
  const all = new T.Group(), P = pipes(), G = guns(), { blocks: B1, trees: T1 } = town(), { blocks: low1, towers } = city(B1, !always), put = (geo, kind, n, shadow = true) => { const m = n ? new T.InstancedMesh(geo, bodyMat(kind), n) : new T.Mesh(geo, bodyMat(kind)); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; all.add(m); return m }
  const h = new Geo(); hull(h); crook(h); open(h); lanterns(h); put(h.bake(), '', 0).renderOrder = 1 /* her hull is under everything else of her, and is drawn after it */
  const big = P.filter((p) => p.main), low = P.filter((p) => !p.main), round = (geo, close, far, kind, n) => { const m = put(geo(close), kind, n); m.rounds = [geo(far), m.geometry]; return m } /* from the board a pipe is some points wide, and a corner fewer on it is a third less to draw */, mb = round(pipeGeo, 12, 8, 'PIPE', big.length), ml = round(pipeGeo, 8, 6, 'PIPE', low.length), mg = round(gunGeo, 10, 8, 'GUN', G.length), plain = always ? [] : [put(blockGeo(), 'BLOCK', low1.length), put(treeGeo(), 'TREE', T1.length, false)] /* on a phone, on the board: a house as large as a block */; if (!always) settle({ blocks: low1, trees: T1 }, ...plain); settle({ blocks: towers, trees: [] }, put(towerGeo(), 'BLOCK', towers.length)) // the towers stand there from close by too: nothing may come up when the eye has reached the board
  /** down(pipe): how far it has gone into the deck, 0 to 1: they make room for what is bolted on her */
  let last = () => 0, close = false; const stand = (down = last) => { last = down; for (const [m, l] of [[mb, big], [ml, low]]) { l.forEach((p, i) => { const k = Math.max(0.001, close && p.main && p.s === 1 && p.x < -150 ? 0 : 1 - down(p)); /* the last pipe of the row stands half in the one before it: not when the eye is beside it */ m.setMatrixAt(i, X.compose(A.set(p.x, DECK, p.z), Q.setFromEuler(E.set(0, p.a, 0)), B.set(p.R, p.H * k, p.R))) }); m.instanceMatrix.needsUpdate = true } }
  const airs = [[mb, big], [ml, low], [mg, G]].map(([m, l]) => { const a = new T.InstancedBufferAttribute(new Float32Array(l.length * 2).fill(1), 2); for (const g of m.rounds) g.setAttribute('air', a); return [a, l] })
  /** air(it): [how full, 0 to 1, seconds since it fired] of every pipe and gun. A gun is run out as far as it is full */
  const breathe = (air) => { for (const [a, l] of airs) { l.forEach((g, i) => { const [k, age] = air(g) ?? [0, -1]; a.setXY(i, k, age); if (l !== G) return; const o = 0.10 + 0.90 * smooth(0.1, 1, k), dir = B.set(g.dir[0], 0.02, g.dir[1]).normalize(), L = air(g) ? g.L : 0.001; Q.setFromUnitVectors(Y, dir); A.set(g.x, g.y, g.z).addScaledVector(dir, (o - 1) * g.L * 0.82 - 1); mg.setMatrixAt(i, X.compose(A, Q, S.set(L, L, L))) }); a.needsUpdate = true } mg.instanceMatrix.needsUpdate = true }
  let fine = null; const shafts = put(postGeo(), '', LANTERNS.length)
  /** k: how thick the posts of her lights are, 0 for none */
  const posts = (k) => { shafts.visible = k > 0.02; LANTERNS.forEach(({ x, z }, i) => shafts.setMatrixAt(i, X.compose(A.set(x, 0, z), Q.identity(), B.set(k, 1, k)))); shafts.instanceMatrix.needsUpdate = true }
  /** Her town is a town: thousands of houses in the place of some hundred blocks. On a phone only from close by, and there it is of fewer: the picture is less than half as large, and half as many, a little larger, are as small in it */
  const near = (on) => {
    close = on; stand(); posts(on || !always ? 1 : 0); for (const m of [mb, ml, mg]) m.geometry = m.rounds[on ? 1 : 0]
    if ((on || always) && !fine) { const F = town(always ? 0.24 : 0.34); F.blocks = F.blocks.filter((b) => !towers.some((q) => Math.hypot(b[0] - q[0], b[2] - q[2]) < (q[4] + b[4]) * 0.5)); const far = (l) => l.sort((a, b) => Math.hypot(a[0] + 160, a[2] - 45) - Math.hypot(b[0] + 160, b[2] - 45)); far(F.blocks); far(F.trees); /* whoever sees them stands at her stern: what is near is drawn first, and what it hides is not worked out */ const trees = put(treeGeo(), 'TREE', F.trees.length, false), whole = put(blockGeo(), 'BLOCK', F.blocks.length); settle(F, whole, trees); fine = [trees, whole]
      if (always) { const half = put(facingGeo(), 'BLOCK FACING', F.blocks.length, false) /* on the board a point of the shadow is as large as a house */; settle({ blocks: F.blocks.map((b, i) => [...b, (i * 0.618034) % 1]).sort((a, b) => b[2] - a[2]) /* the eye of the board is to starboard */, trees: [] }, half); fine.push(half) } for (const m of fine) m.name = 'town' }
    if (fine) { const [trees, whole, half] = fine; trees.visible = on || always; whole.visible = on; if (half) half.visible = !on } for (const m of plain) m.visible = !on }
  all.add(lamps(P)); stand(); breathe(() => [1, -1]); near(false)
  /** on: a pipe is round, for an eye that is close to it and nothing else of the near view: ../pieces/cards.js */
  const round1 = (on) => { for (const m of [mb, ml, mg]) m.geometry = m.rounds[on ? 1 : 0] }
  const count = (m) => (m.geometry.index.count / 3) * (m.isInstancedMesh ? m.count : 1), tris = Math.round(all.children.filter((m) => m.isMesh).reduce((n, m) => n + count(m), 0))
  return { all, stand, breathe, near, round: round1, posts, guns: G, pipes: P, tris }
}
