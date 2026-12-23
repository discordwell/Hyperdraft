// body.js: her body for the table, out of ../../awe/organ/her.js. One unit is twenty metres: seven kilometres long and three wide with her guns run out.
// On the board a point is thirteen metres, so a pipe, a street and a gun are each made as wide as they must be to be seen there.
import * as T from 'three'
import { anchor, crane, Hang } from '../her/anchor.js'
import { bodyMat, GLSL, lampMat, clamp, lerp, smooth, rng, U, wide, HALF, M, weld } from './look.js'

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
const SIDE = [[2.4, -22, M.lacquer, 0.45], [0.9, -14, M.lacquer, 0.6], [0.2, -6, M.lacquer, 0.75], [0, 1, M.gilt, 0.8], [-0.3, 1.8, M.lacquer, 0.7], [0.4, 9.5, M.gilt, 0.8], [-0.2, 10.4, M.boxes, 0.9], [0.6, 16.6, M.gilt, 1], [-0.5, 17.4, M.gilt, 1], [-0.5, DECK, M.ivory, 1], [10.0, DECK, M.boxes, 0.95], [10.4, 14.4, M.street, 0.8], [20.0, 14.4, M.boxes, 0.9], [20.3, 11.6, M.street, 0.75], [30, 11.6, M.boxes, 0.9], [30.3, STREET, M.street, 0.7]]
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

// ---------------------------------------------------------------- at her bow a crane, and in it her anchor: ../her/anchor.js
const UV = [[0, 0], [1, 0], [1, 1], [0, 1]], told = (g) => (a, b, c, d, n, part) => g.quad(a, b, c, d, n, UV, M[part])
const anchorGeo = () => { const g = new Geo(); anchor(told(g)); return g.bake() }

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

// ---------------------------------------------------------------- her twelve districts, six a side: the avenue lies between the two rows, and a white wall as high as her deck between each and the next, so that they can be counted
/** the middle of each; y: over the pipes, for what is seen where one of them is struck */
export const DISTRICTS = [1, -1].flatMap((s) => [-129, -80, -28, 20, 68, 116].map((x) => ({ x, z: s * Math.min(20, wide(x) * 0.42), y: 46 })))
const WALLS = [-105, -54, -3, 48, 99], byWall = (x, m) => WALLS.some((w) => Math.abs(x - w) < m)
function walls(g) {
  for (const x of WALLS) for (const s of [1, -1]) { const d = DOMES.find((d) => Math.abs(d.x - x) < d.r), a = d ? d.r * 1.12 : 4.4, b = wide(x) - 9.6, y0 = STREET - 1, y1 = DECK + 2, w = 1.6, z0 = s * a, z1 = s * b
    for (const e of [-1, 1]) g.quad([x + e * w, y0, z0], [x + e * w, y0, z1], [x + e * w, y1, z1], [x + e * w, y1, z0], [e, 0, 0], UV, M.house, [0.5, 0.5, 1, 1]); g.quad([x - w, y1, z0], [x + w, y1, z0], [x + w, y1, z1], [x - w, y1, z1], [0, 1, 0], UV, M.ivory); g.quad([x - w, y0, z0], [x + w, y0, z0], [x + w, y1, z0], [x - w, y1, z0], [0, 0, -s], UV, M.ivory) }
}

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
/** The same rank for the eye of the board: thin, many, and none quite as high as the next. A pipe as wide as two houses are long was read as a fence round a toy (strangers, 2026-12-23) */
function reeds(f) {
  const list = [], r = rng(21); for (const s of [1, -1]) for (const [d, k, thin, from, to] of [[24, 1, 1, -150, 122], [19, 0.50, 0.72, -150, 122]]) for (let x = from, left = 0, high = 1, back = 0, wide = 1; x < to;) { const next = left-- <= 0; if (next) { left = 2 + Math.floor(5 * r()); high = 0.84 + 0.26 * r(); back = (r() - 0.5) * 2.4; wide = r() < 0.3 ? 1.5 : 0.9; if (k === 1) x += 1.1 } /* they stand in towers, three to seven of one height and no light between them: one by one they were bristles */ const t = tall(x), w = swell(x, s), H = t * k * (0.26 + 0.74 * w) * (high + 0.02 * r()) * 0.62, R = f * wide * 1.18 * thin * lerp(1.35, 2.75, (t - 22) / 32) * (0.80 + 0.26 * w), q = inside(x + R, d + back, s); list.push({ x: q.x, z: q.z, H, R, a: q.a, s, main: k === 1, gap: 2.6 }); x += R * 1.66 }
  for (const p of pipes()) if (p.end) for (let i = 0; i < 2; i++) list.push({ ...p, x: p.x + (i - 0.5) * 1.35 * Math.sin(Math.atan2(p.z, p.x)), z: p.z + (i - 0.5) * 1.35, H: p.H * (0.93 + 0.14 * r()), R: 0.66 })
  return list
}
const reedGeo = (seg) => { const g = new Geo(); g.turn(0, 0, 0, [[0.62, 0, M.ivory, 0.7], [1, 0.08, M.ivory, 1], [1, 0.975, M.gilt, 1], [1, 1, M.throat, 0.5], [0, 0.96, M.throat, 0.2]], seg); return g.bake() }
const pipeGeo = (seg) => { const g = new Geo(); g.turn(0, 0, 0, [[0.55, 0, M.ivory, 0.7], [1, 0.12, M.ivory, 1], [1, 0.955, M.gilt, 1], [1.12, 0.965, M.gilt, 1], [1.12, 1, M.gilt, 1], [0.80, 1, M.throat, 0.5], [0.80, 0.93, M.throat, 0.2], [0, 0.93, M.throat, 0.2]], seg); return g.bake() }

// ---------------------------------------------------------------- her guns: trumpets lying level, five to a cell in two rows. They are drawn in when a side is empty
function guns() {
  const list = []; for (const s of [1, -1]) for (let r = 0; r < 7; r++) for (let i = 0; i < 5; i++) for (const row of [0, 1]) { const x = r * 50 - 150 + (i - 2 + (row ? 0.5 : 0)) * 9.6, k = clamp((x + 170) / 340), q = inside(clamp(x, -164, 163), 0, s); list.push({ x: q.x, z: q.z, x0: x, a: q.a * 0.55, s, y: 7.6 - row * 6.4, L: lerp(27, 17, k) * (0.90 + 0.10 * Math.cos((i - 2) * 1.2)) }) }
  for (const g of list) g.dir = [Math.sin(g.a) * g.s, g.s]
  for (let i = 0; i < 9; i++) for (const row of [0, 1]) { const u = (i + row * 0.5 - 0.25) / 4 - 1, k = clamp(u, -1, 1), q = stem(k); list.push({ ...q, x: q.x - q.dir[0] * 2, z: q.z - q.dir[1] * 2, y: 7.6 - row * 6.4, L: 18, end: 1, u: k }); const a = Math.PI - k * 0.85, x = -HALF + 10 * k * k; list.push({ x, z: Math.sin(a) * 46, y: 7.6 - row * 6.4, L: 22, dir: [Math.cos(k * 0.6) * -1, Math.sin(k * 0.6)], s: 0, end: -1, u: k }) }
  return list
}
/** And her guns for the board: three rows of them in batteries, a third as large and four times as many, with here and there a heavy one. Their fire is not drawn: that of the great ones is */
function battery(few) {
  const list = [], r = rng(33), N = few ? 8 : 15, put = (x, row, q, o) => { const big = !few && r() < 0.05 ? 1.8 : 0.72 + 0.5 * r() ** 2; list.push({ ...q, ...o, y: 8.3 - row * (few ? 4.6 : 2.75) + (r() - 0.5) * 0.7, L: (few ? 13 : 8.6) * big }) }
  for (const s of [1, -1]) for (let c = 0; c < 7; c++) for (const row of few ? [0, 1] : [0, 1, 2]) for (let i = 0; i < N; i++) { if (r() < 0.10) continue; const x = c * 50 - 150 + ((i + 0.5 + row * 0.4 - 0.2) / N - 0.5) * 48 + Math.sin(i * 2.1 + row) * 0.7, q = inside(clamp(x, -164, 163), 0, s); put(x, row, q, { x0: x, a: q.a * 0.55, s, dir: [Math.sin(q.a * 0.55) * s, s] }) }
  for (const g of guns()) if (g.end) for (let i = 0; i < 2; i++) { const o = (i - 0.5) * 3.4; put(0, i + (g.y > 3 ? 0 : 1), g, { x: g.x - g.dir[1] * o, z: g.z + g.dir[0] * o }) }
  return list
}
/** Her great guns, as the board sees them: three to a gun of the rules, side by side over the rail, each more than a kilometer of iron and as thick as a street is long. The pipes behind them are their wind.
 *  With pipes alone two strangers of two saw "towers or organ pipes" and nobody a gun (2026-12-23) */
function great() {
  const list = [], N = 5; for (const s of [1, -1]) for (let r = 0; r < 7; r++) for (let i = 0; i < N; i++) { const x = r * 50 - 150 + (i - (N - 1) / 2) * 8.9; if (x < -158 || x > 152) continue; const q = inside(clamp(x, -160, 158), 0, s), a = q.a * 0.5, k = Math.min(1, 0.45 + 0.55 * q.k) * lerp(1, 0.80, clamp((x - 40) / 120)); list.push({ x: q.x, z: q.z, x0: x, a, s, y: DECK + 5.2, L: (56 + 16 * swell(x, s)) * k, back: 25 * k, dir: [Math.sin(a) * s, s] }) }
  for (const e of [1, -1]) for (const u of [-0.62, 0.62]) for (const i of [-0.5, 0.5]) { const v = u + i * 0.34, q = e > 0 ? stem(v) : null, a = Math.PI - v * 0.95; list.push(e > 0 ? { ...q, y: DECK + 5.6, L: 40, back: 20, end: 1, u: v } : { x: -128 + Math.cos(a) * 46, z: Math.sin(a) * 46, y: DECK + 5.6, L: 44, back: 22, dir: [Math.cos(v * 0.5) * -1, Math.sin(v * 0.5)], s: 0, end: -1, u: v }) }
  for (const g of list) g.great = true; return list
}
const greatGeo = (seg) => { const g = new Geo(), hoop = (y, r, w = 0.012) => [[r, y, M.iron], [r + 0.006, y + 0.002, M.iron], [r + 0.006, y + w, M.iron], [r, y + w + 0.002, M.iron]]; g.turn(0, 0, 0, [[0.03, 0, M.iron, 0.6], [0.056, 0.01, M.iron], [0.056, 0.16, M.iron], ...hoop(0.17, 0.052, 0.02), [0.049, 0.38, M.iron], ...hoop(0.39, 0.043, 0.02), [0.039, 0.64, M.iron], ...hoop(0.65, 0.037), [0.033, 0.955, M.gilt], [0.041, 0.958, M.gilt], [0.041, 1.0, M.throat, 0.5], [0.029, 0.999, M.throat, 0.4], [0.026, 0.93, M.throat, 0.3], [0, 0.92, M.throat, 0.2]], seg); return g.bake() }
const hornGeo = (seg) => { const g = new Geo(); g.turn(0, 0, 0, [[0.05, -0.2, M.gilt, 0.6], [0.05, 0.72, M.gilt], [0.125, 1.0, M.gilt], [0.045, 0.82, M.throat, 0.4], [0, 0.80, M.throat, 0.3]], seg); return g.bake() }
const gunGeo = (seg) => { const g = new Geo(); g.turn(0, 0, 0, [[0.044, -0.2, M.gilt, 0.6], [0.044, 0.34, M.gilt], [0.060, 0.35, M.gilt], [0.060, 0.40, M.gilt], [0.046, 0.41, M.gilt], [0.058, 0.76, M.gilt], [0.084, 0.90, M.gilt], [0.130, 1.0, M.gilt], [0.092, 0.97, M.throat, 0.7], [0.045, 0.80, M.throat, 0.4], [0, 0.78, M.throat, 0.3]], seg); return g.bake() }

// ---------------------------------------------------------------- the town at their feet
const blockGeo = () => { const g = new Geo(), q = (a, b, c, d, n, m, o) => g.quad(a, b, c, d, n, [[0, 0], [1, 0], [1, 1], [0, 1]], m, o), e = 0.5, h = 0.66, i = 0.22; for (const [x0, z0, x1, z1, nx, nz] of [[-e, e, e, e, 0, 1], [e, e, e, -e, 1, 0], [e, -e, -e, -e, 0, -1], [-e, -e, -e, e, -1, 0]]) { q([x0, 0, z0], [x1, 0, z1], [x1, h, z1], [x0, h, z0], [nx, 0, nz], M.house, [0.6, 0.6, 1, 1]); const k = i / e; q([x0, h, z0], [x1, h, z1], [x1 * k, 1, z1 * k], [x0 * k, 1, z0 * k], [nx * 0.7, 0.7, nz * 0.7], M.slate) } q([-i, 1, i], [i, 1, i], [i, 1, -i], [-i, 1, -i], [0, 1, 0], M.slate); return g.bake() }
/** The same house for the eye of the board, which looks down on her: the two walls and the two slopes that face it, and one roof over the rest. Which two those are the card finds for each house (look.js: FACING), so she may turn as she likes. Four thousand houses are then half as much to work out, and the picture is the same */
const facingGeo = () => { const g = new Geo(), uv = [[0, 0], [1, 0], [1, 1], [0, 1]], e = 0.5, h = 0.66, i = 0.22, q = (a, b, c, d, n, m, o) => g.quad(a, b, c, d, n, uv, m, o); q([-e, 0, e], [e, 0, e], [e, h, e], [-e, h, e], [0, 0, 1], M.house, [0.6, 0.6, 1, 1]); q([e, 0, e], [e, 0, -e], [e, h, -e], [e, h, e], [1, 0, 0], M.house, [0.6, 0.6, 1, 1]); q([-e, h, e], [e, h, e], [i, 1, i], [-i, 1, i], [0, 0.7, 0.7], M.slate); q([e, h, e], [e, h, -e], [i, 1, -i], [i, 1, i], [0.7, 0.7, 0], M.slate); q([-i, 1, i], [i, 1, i], [i, 1, -i], [-i, 1, -i], [0, 1, 0], M.slate); return g.bake() }
const treeGeo = () => { const g = new Geo(), P = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]]; for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; g.tri(a, b, [0, 1.5, 0], [a[0], 0.4, a[2]], [b[0], 0.4, b[2]], [0, 1, 0], [0, 0], [1, 0], [0.5, 1], M.green, 0.8) } return g.bake() }
const nearDome = (x, z, m = 1.2) => (x < -128 && Math.hypot(x + 128, z) > 22) || DOMES.some((d) => Math.hypot(x - d.x, z) < d.r * m)
/** f: how fine. On the board a house is as large as a block of them, or it would not be seen; 1 is that */
const BLOCK = 8.4 // from one street across to the next: a hundred and seventy meters, as in any city. All of a block has nearly the same roofs
function town(f = 1) {
  const blocks = [], trees = [], r = rng(3)
  for (const s of [1, -1]) for (const [d0, d1, y] of TERRACE) for (let x = -158; x < 142;) { const len = (3.2 + r() * r() * 7) * f, X = x + len / 2; x += len + (r() < 0.14 ? 2.6 : 1.3) * (f < 1 ? 0.30 : 1); if (f < 1 && Math.floor((x + d0) / BLOCK) > Math.floor((x - len + d0) / BLOCK)) x = Math.floor((x + d0) / BLOCK) * BLOCK - d0 + 1.35 /* a street across */; const k = room(X), most = Math.min(d1, wide(X) / k - 4.4 / k)
    for (let d = d0; d + 2.2 * f < most;) { const deep = Math.min(most - d, (2.8 + r() * 3.2) * f), q = inside(X, d + deep / 2, s), o = r(); d += deep + 1.3 * (f < 1 ? 0.26 : 1); if (f < 1 && d - deep < (d0 + d1) / 2 && d > (d0 + d1) / 2 && d1 < 90) d += 0.8; if (nearDome(q.x, q.z) || byWall(q.x, 1.8 + len * 0.5)) continue; if (o < 0.08) { for (let i = 0; i < 3; i++) trees.push([q.x + (r() - 0.5) * len, sunk(y, q.k), q.z + (r() - 0.5) * deep, (0.9 + r() * 0.5) * (f < 1 ? 0.34 : 1)]); continue }
      const tower = r() < 0.07; blocks.push([q.x, sunk(y, q.k), q.z, q.a, ...(f < 1 ? [len, tower ? 2.6 + r() * 2.6 : 0.8 + r() * r() * 1.5, deep * q.k, (Math.floor((X + d0) / BLOCK) * 0.618034 + s * 0.31 + Math.floor((d - d0) / 4.4) * 0.27 + 9) % 1] : [tower ? 2.6 : len, tower ? 6 + r() * 5 : 2.2 + r() * 2.4, tower ? 2.6 : deep * q.k])]) } }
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

// ---------------------------------------------------------------- lamps along her rails, down the avenue, on the walls and round the water: a town at work, and few of them
function lamps() {
  const L = [], add = (x, y, z, k = 1) => L.push(x, y, z, k)
  for (const s of [1, -1]) { for (const [d, y, step, k] of [[-0.6, 10.2, 4.3, 0.45], [-0.7, DECK + 0.4, 3.4, 0.8], [10.1, DECK + 0.4, 4.3, 0.5]]) for (let x = -168; x < 165; x += step) { const q = inside(x, d, s); if (q.k < 0.3) continue; add(q.x, d > 12 ? sunk(y, q.k) : y, q.z, k) } for (let x = -156; x < 146; x += 5.4) if (!nearDome(x, 0, 1.12)) add(x, sunk(STREET, room(x)) + 0.8, s * 1.5, 1.2); for (const w of WALLS) for (let z = 24; z < wide(w) - 11; z += 5.4) add(w, DECK + 2.6, s * z, 0.8) }
  for (const { x, r, water } of DOMES) for (const [R, y] of water ? [[r * 0.73, 1.4], [r * 0.90, 5.0], [r * 1.05, 7.4]] : [[r * 0.69, 3.4], [r * 0.98, 7.6]]) for (let a = 0.62; a < 5.66; a += 4.8 / R) add(x + Math.cos(a) * R, STREET + y, Math.sin(a) * R, 1.1)
  const n = L.length / 4, g = new T.BufferGeometry(), pos = new Float32Array(n * 3), k = new Float32Array(n); for (let i = 0; i < n; i++) { pos.set(L.slice(i * 4, i * 4 + 3), i * 3); k[i] = L[i * 4 + 3] } g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('k', new T.BufferAttribute(k, 1)); const m = new T.Points(g, lampMat()); m.renderOrder = 2; m.frustumCulled = false; return m
}

// ---------------------------------------------------------------- the quay: a shelf along both her sides, two hundred and fifty meters under the guns and a hundred over the ice, and a hundred and fifty wide. On it is what everybody knows the size of: parked trams, trains, cars with their lamps lit, and the cranes of a harbour
const QUAY = -12.4, FROM = -142, TO = 126 // how high it lies, and from where to where along her
export const quay = (x, d, s) => { const q = inside(x, -d, s), k = smooth(FROM, FROM + 14, x) * smooth(TO, TO - 22, x), e = inside(x, 1.5, s); return { x: lerp(e.x, q.x, k), z: lerp(e.z, q.z, k), a: q.a } }
/** how much further out than her side her foot stands, x along her: a wall goes down from the edge of the quay into the ice */
export const foot = (x) => 8.4 * smooth(FROM, FROM + 14, x) * smooth(TO, TO - 22, x)
function shelf(g) {
  const N = 56, X = (i) => lerp(FROM, TO, i / N), P = (i, d, y, s) => { const q = quay(X(i), d, s); return [q.x, y, q.z] }
  for (const s of [1, -1]) for (let i = 0; i < N; i++) for (const [d0, y0, d1, y1, n, m, o] of [[-1.5, QUAY, 7.6, QUAY, [0, 1, 0], M.street, 0.9], [7.6, QUAY, 7.6, QUAY - 1.5, [0, 0, s], M.boxes, 0.8], [7.6, QUAY - 1.5, 8.6, -22, [0, 0.12, s], M.lacquer, 0.8]]) g.quad(P(i, d0, y0, s), P(i + 1, d0, y0, s), P(i + 1, d1, y1, s), P(i, d1, y1, s), n, [[X(i), y0], [X(i + 1), y0], [X(i + 1), y1], [X(i), y1]], m, o)
  const bar = (a, b, w) => { const d = b.map((v, i) => v - a[i]), flat = Math.abs(d[1]) < 0.1 * Math.hypot(d[0], d[2]), o = flat ? [[0, w, 0], [w * 0.6, 0, w * 0.6]] : [[w, 0, 0], [0, 0, w]]; for (const [ox, oy, oz] of o) g.quad([a[0] - ox, a[1] - oy, a[2] - oz], [b[0] - ox, b[1] - oy, b[2] - oz], [b[0] + ox, b[1] + oy, b[2] + oz], [a[0] + ox, a[1] + oy, a[2] + oz], flat ? [0, 1, 0] : [0, 0, 1], UV, M.steel) }
  const r = rng(61); for (const s of [1, -1]) for (let x = -128; x < 112; x += 17 + 13 * r()) { const q = quay(x, 6.4, s), h = 6.2 + 1.6 * r(), up = r() < 0.3 ? 5.5 : 1.2, z = q.z, y = QUAY; for (const e of [-1.1, 1.1]) { bar([q.x + e, y, z], [q.x + e, y + h, z], 0.24); bar([q.x + e, y, z - s * 2.2], [q.x + e, y + h, z - s * 2.2], 0.24) } bar([q.x, y + h, z - s * 4], [q.x, y + h, z + s * 1.2], 0.30); bar([q.x, y + h, z + s * 1.2], [q.x, y + h + up, z + s * (up > 3 ? 4 : 7.5)], 0.30); bar([q.x, y + h, z], [q.x, y + h + 2.6, z], 0.2) } // a crane a hundred and fifty meters high; the arm of one in three is up
}
/** trams side by side in their yards, and trains on the rails beside them: x, y, z, turn, length, height, width, which colours */
function rolling() {
  const l = [], r = rng(12), put = (x, d, s, along, long, of) => { const q = quay(x, d, s); l.push([q.x, QUAY, q.z, q.a + (along ? 0 : Math.PI / 2), long, 0.42, 0.62, of]) }
  for (const s of [1, -1]) { for (const [x0, n] of [[-112, 30], [-22, 40], [74, 26]]) for (let i = 0; i < n; i++) if (r() > 0.12) put(x0 + i * 1.05, 4.7, s, false, 2.7, (Math.floor(i / 7) * 0.37 + 0.08) % 1); for (const [x0, cars] of [[-74, 9], [30, 13], [104, 5]]) for (let i = 0; i < cars; i++) put(x0 + i * 2.0, 2.6, s, true, 1.75, 0.62) }
  return l
}
/** cars: a white lamp or a red one each, and they go as fast as cars go, so from up there they creep. On a phone there are none */
function traffic() {
  const r = rng(44), n = 520, g = new T.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([r() * (TO - FROM - 24), i % 2 ? 1 : -1, i % 4 < 2 ? 1 : -1], i * 3); g.setAttribute('position', new T.BufferAttribute(a, 3))
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, vertexShader: `varying vec3 vC; ${GLSL} void main(){ float go = position.y, side = position.z, x = ${(FROM + 10).toFixed(1)} + mod(position.x + go*uT*1.1, ${(TO - FROM - 24).toFixed(1)}), w = wide(x), z = w + (go > 0.0 ? 1.0 : 1.75); vec4 v = modelViewMatrix*vec4(x, ${(QUAY + 0.35).toFixed(2)}, side*z, 1.0); gl_PointSize = 1.35; vC = (go*side > 0.0 ? vec3(1.0, 0.95, 0.84) : vec3(1.0, 0.16, 0.08))*house(vec2(x, side*40.0))*(0.55 + 0.45*hash(position.xy)); gl_Position = projectionMatrix*v; }`, fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.0); }' })); m.renderOrder = 2; m.frustumCulled = false; return m
}

// ---------------------------------------------------------------- all of her
const Q = new T.Quaternion(), E = new T.Euler(), A = new T.Vector3(), B = new T.Vector3(), S = new T.Vector3(), X = new T.Matrix4(), Y = new T.Vector3(0, 1, 0)
const settle = (C, blocks, trees) => { blocks.geometry.setAttribute('of', new T.InstancedBufferAttribute(Float32Array.from(C.blocks, (b, i) => b[7] ?? (i * 0.618034) % 1), 1)); C.blocks.forEach(([x, y, z, a, l, hh, d], i) => blocks.setMatrixAt(i, X.compose(A.set(x, y, z), Q.setFromEuler(E.set(0, a, 0)), B.set(l, hh, d)))); C.trees.forEach(([x, y, z, k], i) => trees.setMatrixAt(i, X.compose(A.set(x, y, z), Q.identity(), B.set(k, k, k)))) }
/** fine: on the board too her town is of true houses. What is small on her says how large she is */
export function build({ fine: always = false } = {}) {
  const all = new T.Group(), P = pipes(), G = guns(), P1 = reeds(always ? 0.46 : 0.66), G1 = battery(!always), G2 = great(), { blocks: B1, trees: T1 } = town(), { blocks: low1, towers } = city(B1, !always), put = (geo, kind, n, shadow = true) => { const m = n ? new T.InstancedMesh(geo, bodyMat(kind), n) : new T.Mesh(geo, bodyMat(kind)); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; all.add(m); return m }
  const h = new Geo(); hull(h); open(h); walls(h); put(h.bake(), '', 0).renderOrder = 1 /* her hull is under everything else of her, and is drawn after it */
  const big = P.filter((p) => p.main), low = P.filter((p) => !p.main), mb = put(pipeGeo(12), 'PIPE', big.length), ml = put(pipeGeo(8), 'PIPE', low.length), mg = put(gunGeo(10), 'GUN', G.length), grand = [mb, ml, mg], mp = put(reedGeo(6), 'PIPE', P1.length), mh = put(hornGeo(5), 'GUN', G1.length), mb2 = put(greatGeo(always ? 14 : 10), 'GUN GREAT', G2.length), small = [mp, mh, mb2, put((() => { const q = new Geo(); shelf(q); return q.bake() })(), '', 0)] /* what is seen from close by, and what from the board */, plain = always ? [] : [put(blockGeo(), 'BLOCK', low1.length), put(treeGeo(), 'TREE', T1.length, false)] /* on a phone, on the board: a house as large as a block */; if (!always) settle({ blocks: low1, trees: T1 }, ...plain); settle({ blocks: towers, trees: [] }, put(towerGeo(), 'BLOCK', towers.length)) // the towers stand there from close by too: nothing may come up when the eye has reached the board
  if (always) { const l = rolling(), m = put(towerGeo(), 'BLOCK TRAM', l.length, false); settle({ blocks: l, trees: [] }, m); const t = traffic(); all.add(t); small.push(m, t) }
  /** down(pipe): how far it has gone into the deck, 0 to 1: they make room for what is bolted on her */
  let last = () => 0, close = false; const stand = (down = last) => { last = down; for (const [m, l] of [[mb, big], [ml, low], [mp, P1]]) { l.forEach((p, i) => { const k = Math.max(0.001, close && p.main && p.s === 1 && p.x < -150 ? 0 : 1 - down(p)); /* the last pipe of the row stands half in the one before it: not when the eye is beside it */ m.setMatrixAt(i, X.compose(A.set(p.x, DECK, p.z), Q.setFromEuler(E.set(0, p.a, 0)), B.set(p.R, p.H * k, p.R))) }); m.instanceMatrix.needsUpdate = true } }
  const airs = [[mb, big], [ml, low], [mg, G], [mp, P1], [mh, G1], [mb2, G2]].map(([m, l]) => { const a = new T.InstancedBufferAttribute(new Float32Array(l.length * 2).fill(-9), 2); m.geometry.setAttribute('air', a); return [a, l, m] })
  /** air(it): [how full, 0 to 1, seconds since it fired] of every pipe and gun. A gun is run out as far as it is full */
  const breathe = (air) => { for (const [a, l, m] of airs) { if (!m.visible) continue; let some = false; l.forEach((g, i) => { const [k, age] = air(g) ?? [0, -1]; if (Math.abs(a.array[i * 2] - k) < 1e-4 && a.array[i * 2 + 1] === age) return; some = true; a.setXY(i, k, age); if (!g.L) return; const o = g.great && age >= 0 && age < 0.25 ? 1 - 0.9 * smooth(0, 0.25, age) /* it runs back when it has spoken */ : 0.10 + 0.90 * smooth(0.1, 1, k), dir = B.set(g.dir[0], g.great ? 0.15 : 0.02, g.dir[1]).normalize(), L = air(g) ? g.L : 0.001; Q.setFromUnitVectors(Y, dir); A.set(g.x, g.y, g.z).addScaledVector(dir, g.great ? (o - 1) * g.L * 0.30 - g.back : (o - 1) * g.L * 0.82 - (l === G1 ? 0.4 : 1)); m.setMatrixAt(i, X.compose(A, Q, S.set(L, L, L))) }); if (some) { a.needsUpdate = true; if (l[0]?.L) m.instanceMatrix.needsUpdate = true } } }
  let fine = null; const iron = put(anchorGeo(), '', 0), hang = new Hang(), bow = new T.Group(), jib = put((() => { const q = new Geo(); crane(told(q), DECK); return q.bake() })(), '', 0); bow.add(jib, iron); all.add(bow)
  /** From the board her crane and her anchor are half as large as from close by. An anchor as tall as a street is long was what four strangers of four called a toy (2026-12-23) */
  const moor = (k) => { bow.scale.setScalar(k); bow.position.set(k < 1 ? 181 - 185 * k : 0, DECK * (1 - k), 0) }
  /** Her town is a town: thousands of houses in the place of some hundred blocks. On a phone only from close by, and there it is of fewer: the picture is less than half as large, and half as many, a little larger, are as small in it */
  const near = (on) => {
    close = on; stand(); round1(on)
    if ((on || always) && !fine) { const F = town(always ? 0.24 : 0.34); F.blocks = F.blocks.filter((b) => !towers.some((q) => Math.hypot(b[0] - q[0], b[2] - q[2]) < (q[4] + b[4]) * 0.5)); const far = (l) => l.sort((a, b) => Math.hypot(a[0] + 160, a[2] - 45) - Math.hypot(b[0] + 160, b[2] - 45)); far(F.blocks); far(F.trees); /* whoever sees them stands at her stern: what is near is drawn first, and what it hides is not worked out */ const trees = put(treeGeo(), 'TREE', F.trees.length, false), whole = put(blockGeo(), 'BLOCK', F.blocks.length); settle(F, whole, trees); fine = [trees, whole]
      if (always) { const half = put(facingGeo(), 'BLOCK FACING', F.blocks.length, false) /* on the board a point of the shadow is as large as a house */; settle({ blocks: F.blocks.map((b, i) => [...b.slice(0, 7), b[7] ?? (i * 0.618034) % 1]).sort((a, b) => b[2] - a[2]) /* the eye of the board is to starboard */, trees: [] }, half); fine.push(half) } for (const m of fine) m.name = 'town' }
    if (fine) { const [trees, whole, half] = fine; trees.visible = on || always; whole.visible = on; if (half) half.visible = !on } for (const m of plain) m.visible = !on }
  /** on: her great pipes and guns, for an eye that is close to them and nothing else of the near view: ../pieces/cards.js */
  function round1(on) { for (const m of grand) m.visible = on; for (const m of small) m.visible = !on; moor(on ? 1 : 0.32) }
  all.add(lamps()); stand(); near(false); breathe(() => [1, -1])
  const count = (m) => (m.geometry.index.count / 3) * (m.isInstancedMesh ? m.count : 1), tris = Math.round(all.children.filter((m) => m.isMesh && m.visible).reduce((n, m) => n + count(m), 0))
  return { all, stand, breathe, near, round: round1, iron, hang, guns: G, pipes: P, horns: G1, reeds: P1, greats: G2, tris }
}
