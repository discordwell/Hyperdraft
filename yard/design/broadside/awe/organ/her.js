// her.js: her body. One unit is a hundred metres, and every part has its true size:
//   sixteen kilometres long, three wide · her longest pipes stand 1800 m, her shortest 450 · a gun is 500 to 1100 m long
//   a block of houses 90 by 70 m and 25 high, a floor 3.6 · a street 16 · a tree 12 · a lamp every 45 m along a rail
import * as T from 'three'
import { bodyMat, shadeMat, half, HALF, rng, lerp, clamp, smooth, COMMON, U, BOWGUN, STERNGUN } from './look.js'

// ---------------------------------------------------------------- a little builder: faces with a surface of their own (mat) and how much sky they see (occ)
export const M = { ivory: 0, gilt: 1, lacquer: 2, boxes: 3, floor: 4, water: 5, lamp: 6, throat: 7, house: 8, slate: 9, garden: 10, velvet: 11 }
export class Geo {
  p = []; n = []; u = []; m = []; o = []
  tri(a, b, c, na, nb, nc, ua, ub, uc, mat, oa = 1, ob = oa, oc = oa) { this.p.push(...a, ...b, ...c); this.n.push(...na, ...nb, ...nc); this.u.push(...ua, ...ub, ...uc); this.m.push(mat, mat, mat); this.o.push(oa, ob, oc) }
  /** a b c d in order round it; n: its normals, one or four */
  quad(a, b, c, d, n, uv, mat, occ = 1) { const N = n.length === 4 && Array.isArray(n[0]) ? n : [n, n, n, n], O = Array.isArray(occ) ? occ : [occ, occ, occ, occ]; this.tri(a, b, c, N[0], N[1], N[2], uv[0], uv[1], uv[2], mat, O[0], O[1], O[2]); this.tri(a, c, d, N[0], N[2], N[3], uv[0], uv[2], uv[3], mat, O[0], O[2], O[3]) }
  /** turned about an upright through x, z. line: [radius, height, mat, occ]; the mat of a point is that of the face above it */
  turn(x, z, y, line, seg = 32, { ribs = 0, from = 0, to = Math.PI * 2 } = {}) {
    let v = 0; for (let i = 0; i < line.length - 1; i++) { const [r0, y0, mat, o0 = 1] = line[i], [r1, y1, , o1 = o0] = line[i + 1], dr = r1 - r0, dy = y1 - y0, l = Math.hypot(dr, dy) || 1, nr = dy / l, ny = -dr / l
      for (let j = 0; j < seg; j++) { const a0 = lerp(from, to, j / seg), a1 = lerp(from, to, (j + 1) / seg), at = (r, h, a) => [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r], nn = (a) => [Math.cos(a) * nr, ny, Math.sin(a) * nr], R = Math.max(r0, r1), U0 = ribs ? j / seg * ribs : a0 * R, U1 = ribs ? (j + 1) / seg * ribs : a1 * R
        this.quad(at(r0, y0, a0), at(r0, y0, a1), at(r1, y1, a1), at(r1, y1, a0), [nn(a0), nn(a1), nn(a1), nn(a0)], [[U0, v], [U1, v], [U1, v + l], [U0, v + l]], mat, [o0, o0, o1, o1]) }
      v += l }
  }
  bake() { const g = new T.BufferGeometry(), f = (a, n) => new T.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('uv', f(this.u, 2)); g.setAttribute('mat', f(this.m, 1)); g.setAttribute('occ', f(this.o, 1)); return g }
}

// ---------------------------------------------------------------- places on her: x along her, d in from her edge, on side s
const slope = (x) => Math.atan2(half(x + 0.4) - half(x - 0.4), 0.8)
/** a point d inside her edge at x, on side s (1 starboard, -1 port), and the way her edge runs there */
export function inside(x, d, s) { const a = clamp(slope(x), -1.2, 1.2), k = Math.min(1, half(x) / 9.5); return { x: x + Math.sin(a) * d * k * 0.9, z: s * Math.max(0, half(x) - Math.cos(a) * d * k), a: -s * a, k } }
export const tall = (x) => lerp(20, 4.4, smooth(-70, 74, x) * 0.55 + clamp((x + 70) / 144) * 0.45) // how high her pipes stand at x
const DECK = 3.6
export const LAMP = [76.4, 10.4] // where her own lamp hangs: along her, and up

/** across her, from the ice up her side, over the ledge the pipes stand on, and down three terraces to the avenue: [in from the edge, height, mat, occ] */
const SIDE = [
  [7.0, -11, M.lacquer, 0.2], [3.4, -7.5, M.lacquer, 0.35], [1.0, -3.4, M.lacquer, 0.5], [0.15, -0.6, M.lacquer, 0.6], [0, 0.9, M.gilt, 0.7], [-0.12, 0.96, M.gilt, 0.8], [-0.12, 1.06, M.lacquer, 0.7], [0.08, 1.1, M.lacquer, 0.7], [0.3, 2.55, M.gilt, 0.8], [0.12, 2.6, M.gilt, 0.9], [0.12, 2.72, M.boxes, 0.85], [0.42, DECK, M.gilt, 1], [0.30, DECK + 0.05, M.ivory, 1], [0.55, DECK + 0.05, M.ivory, 1],
  [4.3, DECK, M.boxes, 0.9], [4.3, DECK + 0.55, M.ivory, 1], [4.5, DECK + 0.55, M.boxes, 0.9], [4.52, DECK - 0.1, M.garden, 0.75], [7.2, DECK - 0.1, M.boxes, 0.9], [7.22, DECK - 0.75, M.garden, 0.7], [10.0, DECK - 0.75, M.boxes, 0.85], [10.02, DECK - 1.4, M.garden, 0.65],
]
const TERRACE = [[4.6, 7.1, DECK - 0.1], [7.3, 9.9, DECK - 0.75], [10.1, 99, DECK - 1.4]] // from, to, height

function hull() {
  const g = new Geo(), N = 150, X = Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return -79.9 + 159.8 * (t < 0.08 ? t * t / 0.16 : t > 0.92 ? 1 - (1 - t) * (1 - t) / 0.16 : (t - 0.04) / 0.92) })
  for (const s of [1, -1]) {
    const line = X.map((x) => SIDE.map(([d, y]) => { const q = inside(x, d, s); return [q.x, y > DECK - 2 && y < DECK ? DECK - (DECK - y) * q.k : y, q.z] }))
    const n = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...q) || 1; return q.map((e) => e / l * s) }
    for (let i = 0; i < N; i++) { let v = 0; for (let j = 0; j < SIDE.length - 1; j++) { const a = line[i][j], b = line[i + 1][j], c = line[i + 1][j + 1], d = line[i][j + 1], l = Math.hypot(SIDE[j + 1][0] - SIDE[j][0], SIDE[j + 1][1] - SIDE[j][1]); const nn = n(a, c, b).every((e) => e === 0) ? n(a, d, c) : n(a, c, b), o0 = SIDE[j][3], o1 = SIDE[j + 1][3]; const nq = nn.map((e) => -e); g.quad(a, b, c, d, nq, [[X[i], v], [X[i + 1], v], [X[i + 1], v + l], [X[i], v + l]], SIDE[j][2], [o0, o0, o1, o1]); v += l }
      // the avenue's floor, from the last terrace to the middle
      const e = line[i].at(-1), f = line[i + 1].at(-1); g.quad(e, f, [f[0], f[1], 0], [e[0], e[1], 0], [0, 1, 0], [[X[i], e[2]], [X[i + 1], f[2]], [X[i + 1], 0], [X[i], 0]], M.garden, 0.65) }
  }
  // at her bow a lamplighter's crook, and her own lamp hung in it
  const S = 48, pt = (i) => { const q = i / S; if (q < 0.4) { const t = q / 0.4; return [71.6 + t * t * 0.6, 2.6 + t * 9.0] } const t = (q - 0.4) / 0.6, a = Math.PI * (1.0 - 1.62 * t), r = lerp(3.4, 2.2, t); return [75.6 + Math.cos(a) * r, 11.6 + Math.sin(a) * r] }, wide = (i) => lerp(0.80, 0.24, i / S), thick = (i) => lerp(1.30, 0.34, i / S)
  for (let i = 0; i < S; i++) { const [x0, y0] = pt(i), [x1, y1] = pt(i + 1), [xp, yp] = pt(Math.max(0, i - 1)), [xq, yq] = pt(Math.min(S, i + 2)), t0 = [x1 - xp, y1 - yp], t1 = [xq - x0, yq - y0], n0 = [t0[1], -t0[0]].map((e) => e / Math.hypot(...t0)), n1 = [t1[1], -t1[0]].map((e) => e / Math.hypot(...t1)), w0 = wide(i), w1 = wide(i + 1), h0 = thick(i) / 2, h1 = thick(i + 1) / 2
    const o0 = [x0 + n0[0] * h0, y0 + n0[1] * h0], o1 = [x1 + n1[0] * h1, y1 + n1[1] * h1], i0 = [x0 - n0[0] * h0, y0 - n0[1] * h0], i1 = [x1 - n1[0] * h1, y1 - n1[1] * h1], uv = [[i * 0.3, 0], [i * 0.3 + 0.3, 0], [i * 0.3 + 0.3, 1], [i * 0.3, 1]]
    g.quad([...o0, -w0], [...o1, -w1], [...o1, w1], [...o0, w0], [[...n0, 0], [...n1, 0], [...n1, 0], [...n0, 0]], uv, M.ivory); g.quad([...i0, -w0], [...i1, -w1], [...i1, w1], [...i0, w0], [[-n0[0], -n0[1], 0], [-n1[0], -n1[1], 0], [-n1[0], -n1[1], 0], [-n0[0], -n0[1], 0]], uv, M.gilt)
    for (const s of [1, -1]) g.quad([...o0, s * w0], [...o1, s * w1], [...i1, s * w1], [...i0, s * w0], [0, 0, s], uv.map(([u, v]) => [u * 1.2, v * thick(i)]), M.boxes) }
  // the neck it rises from
  g.turn(72.2, 0, DECK - 1.2, [[2.2, 0, M.boxes], [1.7, 1.2, M.gilt], [1.8, 1.3, M.ivory], [1.0, 2.2, M.ivory], [0, 2.3, M.ivory]], 20)
  g.turn(LAMP[0], 0, LAMP[1], [[0, 1.5, M.gilt], [0.75, 1.15, M.gilt], [0.95, 1.05, M.gilt], [0.95, -1.05, M.lamp], [0.75, -1.15, M.gilt], [0, -1.4, M.gilt]].reverse(), 16)
  return g
}

// ---------------------------------------------------------------- open to the sky between the pipes: a harbour a kilometre wide with ships in it, and two halls whose seats are dust
export const DOMES = [{ x: -25, r: 7.4, water: true }, { x: 13, r: 4.4 }, { x: 39, r: 2.9 }]
export const QUAY = 2.36 // how high the water of the harbour lies
function houses(g) {
  for (const { x, r, water } of DOMES) {
    const y = DECK - 1.4, A = 0.62, span = { from: A, to: Math.PI * 2 - A }, line = []; let top
    if (water) { // terraces of houses going up from the water, each a street of its own
      const n = 6, R0 = r * 0.70, step = (r * 0.99 - R0) / n, high = 0.30; g.turn(x, 0, y, [[0, QUAY - y, M.water, 1], [r * 0.70, QUAY - y, M.water, 1]].reverse(), 64); line.push([R0, 0, M.boxes, 0.8], [R0, 0.22, M.ivory, 1], [R0 + 0.12, 0.22, M.ivory, 0.9])
      for (let i = 0; i < n; i++) { const R = R0 + (i + 0.55) * step, h0 = 0.22 + i * high; line.push([R, h0 + (i ? 0 : 0), M.house, 0.7], [R, h0 + high * 0.9, M.ivory, 0.95], [R + 0.04, h0 + high, M.ivory, 0.9]) } top = 0.22 + n * high; line.push([r * 1.02, top, M.house, 0.95]) }
    else { top = r * 0.52; const pit = r * 0.30; line.push([pit, 0.10, M.velvet, 0.8], [r * 0.60, top * 0.40, M.boxes, 0.8], [r * 0.61, top * 0.52, M.gilt, 1], [r * 0.62, top * 0.53, M.velvet, 0.85], [r * 0.88, top * 0.90, M.boxes, 0.8], [r * 0.89, top * 1.02, M.gilt, 1], [r * 0.90, top * 1.04, M.ivory, 1], [r * 1.0, top * 1.04, M.gilt, 1], [r * 1.02, top, M.boxes, 0.95]) }
    line.push([r * 1.02, top * 0.46, M.ivory, 0.9], [r * 1.12, top * 0.44, M.boxes, 0.9], [r * 1.12, 0.12, M.ivory, 0.7], [r * 1.22, 0, M.ivory, 0.8]); g.turn(x, 0, y, line, 72, span)
    if (!water) g.turn(x, 0, y, [[0, 0.16, M.ivory, 2], [r * 0.42, 0.16, M.ivory, 1.7], [r * 0.99, 0.16, M.boxes, 0.9], [r * 1.0, 0, M.ivory, 0.8]].reverse(), 40)
    else g.turn(x, 0, y, [[r * 0.70, 0.02, M.ivory, 1], [r * 0.99, 0.10, M.boxes, 0.9], [r * 1.0, 0, M.ivory, 0.8]].reverse(), 24, { from: -A, to: A })
    // its two ends, and between them the arch: the gate of the harbour, the frame of the hall
    for (const s of [1, -1]) { const a = s * A, c = Math.cos(a), q = Math.sin(a); for (let i = 0; i < line.length - 1; i++) { const [r0, h0] = line[i], [r1, h1] = line[i + 1]; if (Math.abs(r1 - r0) < 1e-4) continue; g.quad([x + c * r0, y, q * r0], [x + c * r1, y, q * r1], [x + c * r1, y + h1, q * r1], [x + c * r0, y + h0, q * r0], [Math.sin(A), 0, -s * Math.cos(A)], [[r0, 0], [r1, 0], [r1, h1], [r0, h0]], M.house, 0.9) } }
    const X = x + Math.cos(A) * r * 0.86, W = Math.sin(A) * r * 1.02, T0 = r * 0.055, S = 48, up = Math.max(top * 1.10, r * 0.42), arc = (t, k) => { const a = Math.PI * t; return [Math.cos(a) * (W + k), up * 0.42 + Math.sin(a) * (up * 0.78 + k)] }
    for (let i = 0; i < S; i++) for (const [k0, k1, d0, d1, m, nn] of [[0, 0, -T0, T0, M.gilt, -1], [0, T0 * 1.6, T0, T0, M.boxes, 0], [0, T0 * 1.6, -T0, -T0, M.boxes, 0], [T0 * 1.6, T0 * 1.6, -T0, T0, M.gilt, 1]]) { const t0 = i / S, t1 = (i + 1) / S, P = (t, k, d) => { const [z, yy] = arc(t, k); return [X + d, y + yy, z] }, N = (t) => { const a = Math.PI * t; return nn ? [0, Math.sin(a) * nn, Math.cos(a) * nn] : [Math.sign(d0), 0, 0] }, l = Math.PI * W / S; g.quad(P(t0, k0, d0), P(t1, k0, d0), P(t1, k1, d1), P(t0, k1, d1), [N(t0), N(t1), N(t1), N(t0)], [[i * l, 0], [i * l + l, 0], [i * l + l, T0 * 1.6], [i * l, T0 * 1.6]], m) }
    for (const s of [1, -1]) g.turn(X, s * (W + T0 * 0.6), y, [[T0 * 1.7, 0, M.boxes, 0.9], [T0 * 1.25, 0.22, M.boxes, 0.9], [T0 * 1.25, up * 0.40, M.gilt], [T0 * 1.6, up * 0.42, M.gilt], [T0 * 1.6, up * 0.45, M.ivory], [0, up * 0.46, M.ivory]], 16)
  }
}

// ---------------------------------------------------------------- the pipes: one long swell down each side. It sinks where a hall stands, so that the boxes look out over it
const LOW = { 1: [-98, -41, -6, 24, 47, 63], [-1]: [-88, -25, 13, 39, 63] } // starboard it sinks further aft, where the captain's eye looks through to the halls
/** how far the swell stands up at x, 0 to 1: broad backs, never a point */
export const swell = (x, s) => { const L = LOW[s]; let i = 0; while (i < L.length - 2 && x > L[i + 1]) i++; const t = clamp((x - L[i]) / (L[i + 1] - L[i])), w = Math.sin(t * Math.PI); return Math.pow(w, 0.85) }
function pipes() {
  const list = []
  for (const s of [1, -1]) for (const [d, k, slim, to] of [[2.75, 1, 0.036, 62], [1.45, 0.26, 0.052, 20]]) for (let x = -73; x < to;) {
    const T = tall(x), H = T * k * (0.30 + 0.70 * swell(x, s)), R = Math.max(0.13, slim * (T * k * 0.45 + H * 0.55)), q = inside(x + R, d, s); list.push([q.x, q.z, H, R * 0.97, q.a, x < -30 ? 1 : 0]); x += R * 2.0
  }
  return list
}
const pipeGeo = (fine) => { const g = new Geo(); g.turn(0, 0, 0, [[0.30, 0, M.ivory, 0.75], [0.33, 0.012, M.ivory, 0.8], [1.0, 0.20, M.ivory, 1], [1.0, 0.975, M.gilt, 1], [1.06, 0.978, M.gilt, 1], [1.06, 0.99, M.ivory, 1], [1.0, 1.0, M.gilt, 1], [0.90, 1.0, M.throat, 0.5], [0.90, 0.95, M.throat, 0.2], [0, 0.94, M.throat, 0.2]].filter((_, i) => fine || ![1, 4, 5, 8].includes(i)), fine ? 16 : 8); return g.bake() }
const pipeShade = () => { const g = new Geo(); g.turn(0, 0, 0, [[0.33, 0, M.ivory], [1, 0.2, M.ivory], [1, 1, M.ivory], [0, 1, M.ivory]], 6); return g.bake() }

// ---------------------------------------------------------------- the guns: trumpets lying level, out over the ice
export function guns() {
  const list = [], n = 34
  for (const s of [1, -1]) for (let i = 0; i < n; i++) for (const row of [0, 1, 2]) { const x = lerp(BOWGUN, STERNGUN, (i + (row % 2) * 0.5) / (n - 0.5)), k = clamp((BOWGUN - x) / (BOWGUN - STERNGUN)), q = inside(x, 0, s); list.push({ x, z: q.z, a: q.a, s, y: 2.35 - row * 0.85, L: lerp(4.2, 10.5, k) * (0.80 + 0.20 * Math.cos((i % 6 - 2.5) * 0.9) + row * 0.05), phase: k }) }
  return list
}
const gunGeo = () => { const g = new Geo(); g.turn(0, 0, 0, [[0.030, -0.15, M.gilt, 0.6], [0.032, 0.30, M.gilt, 0.9], [0.044, 0.305, M.gilt, 1], [0.044, 0.325, M.gilt, 1], [0.034, 0.33, M.gilt, 1], [0.040, 0.62, M.gilt, 1], [0.052, 0.63, M.gilt, 1], [0.044, 0.645, M.gilt, 1], [0.052, 0.82, M.gilt, 1], [0.064, 0.92, M.gilt, 1], [0.080, 0.98, M.gilt, 1], [0.092, 1.0, M.gilt, 1], [0.084, 0.997, M.gilt, 0.9], [0.054, 0.90, M.throat, 0.6], [0.036, 0.72, M.throat, 0.4], [0, 0.70, M.throat, 0.3]], 12); return g.bake() }

// ---------------------------------------------------------------- the city between the pipes: blocks of houses along the terraces, trees along the avenue
const blockGeo = () => { const g = new Geo(), q = (a, b, c, d, n, m, o) => g.quad(a, b, c, d, n, [[0, 0], [1, 0], [1, 1], [0, 1]], m, o), h = 0.72, e = 0.5, i = 0.40
  for (const [x0, z0, x1, z1, nx, nz] of [[-e, e, e, e, 0, 1], [e, e, e, -e, 1, 0], [e, -e, -e, -e, 0, -1], [-e, -e, -e, e, -1, 0]]) { q([x0, 0, z0], [x1, 0, z1], [x1, h, z1], [x0, h, z0], [nx, 0, nz], M.house, [0.55, 0.55, 1, 1]); const k = i / e; q([x0, h, z0], [x1, h, z1], [x1 * k, 1, z1 * k], [x0 * k, 1, z0 * k], [nx * 0.7, 0.7, nz * 0.7], M.slate, 1); const w = 0.17 / i; q([x0 * k * w, 0.35, z0 * k * w], [x1 * k * w, 0.35, z1 * k * w], [x1 * k * w, 1, z1 * k * w], [x0 * k * w, 1, z0 * k * w], [-nx, 0, -nz], M.house, 0.5) ; q([x0 * k, 1, z0 * k], [x1 * k, 1, z1 * k], [x1 * k * w, 1, z1 * k * w], [x0 * k * w, 1, z0 * k * w], [0, 1, 0], M.slate, 1) }
  q([-0.17, 0.35, 0.17], [0.17, 0.35, 0.17], [0.17, 0.35, -0.17], [-0.17, 0.35, -0.17], [0, 1, 0], M.garden, 0.6); return g.bake() }
const boxGeo = () => { const g = new Geo(); g.turn(0, 0, 0, [[0.70, 0, M.house], [0.70, 0.72, M.slate], [0.55, 1, M.slate], [0, 1, M.slate]], 4, { from: Math.PI / 4, to: Math.PI * 2.25 }); return g.bake() }
const treeGeo = () => { const g = new Geo(), P = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]]; for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; for (const [y, k] of [[1.1, 1], [-0.7, -1]]) { const t = [0, y, 0]; g.tri(a, b, t, [a[0], 0.2, a[2]], [b[0], 0.2, b[2]], [0, k, 0], [0, 0], [1, 0], [0.5, 1], M.garden, k > 0 ? 0.9 : 0.4) } } return g.bake() }

const nearDome = (x, z, m = 1.25) => DOMES.some((d) => Math.hypot(x - d.x, z) < d.r * m)
function city() {
  const blocks = [], trees = [], r = rng(3), AV = 0.85
  for (const s of [1, -1]) for (const [d0, d1, y] of TERRACE) for (let x = -70; x < 64;) {
    const big = r() < 0.07, len = big ? 1.5 + r() : 0.30 + r() * r() * 1.0, X = x + len / 2; x += len + (r() < 0.10 ? 0.34 : 0.12); const k = Math.min(1, half(X) / 9.5), H = half(X), most = Math.min(d1, H / k - AV / k); let first = true
    for (let d = d0 + 0.16; d + 0.34 < most; ) { const room = most - d, deep = Math.min(room, big && first ? 1.5 : 0.36 + r() * 0.62), q = inside(X, d + deep / 2, s), yy = y > DECK - 0.2 ? y : DECK - (DECK - y) * q.k; d += deep + (r() < 0.12 ? 0.26 : 0.12); const hall = big && first; first = false; if (nearDome(q.x, q.z)) continue
      const o = r(); if (o < 0.07) { for (let i = 0; i < 9; i++) trees.push([q.x + (r() - 0.5) * len, yy, q.z + (r() - 0.5) * deep, 0.06 + r() * 0.05]); continue }
      const heart = 0.5 + 0.5 * Math.sin(X * 0.33 + s * 1.3) * Math.cos(d * 0.8 + X * 0.11), high = r() < 0.03 + 0.42 * clamp((heart - 0.62) / 0.38); blocks.push(high && !hall ? [q.x, yy, q.z, q.a, Math.min(len, 0.26 + r() * 0.12), 0.6 + r() * r() * 1.3, Math.min(deep, 0.26 + r() * 0.12) * q.k] : [q.x, yy, q.z, q.a + (r() < 0.08 ? (r() - 0.5) * 0.5 : 0), len * Math.max(0.6, q.k), hall ? 0.50 + r() * 0.3 : 0.15 + r() * 0.17, deep * q.k]) }
  }
  for (const s of [1, -1]) for (const row of [0.34, 0.62]) for (let x = -66; x < 70; x += 0.24) { const y = DECK - 1.4 * Math.min(1, half(x) / 9.5); if (!nearDome(x, 0, 1.24)) trees.push([x, y, s * row, 0.085 + r() * 0.03]) }
  for (const D of DOMES) for (let i = 0; i < 120 * D.r / 4; i++) { const a = i / (120 * D.r / 4) * 6.2832; trees.push([D.x + Math.cos(a) * D.r * 1.28, DECK - 1.4, Math.sin(a) * D.r * 1.28, 0.10]) }
  // a row at the edge of every terrace
  for (const s of [1, -1]) for (const d of [4.62, 7.32, 0.85, 3.9]) for (let x = -74; x < 66; x += 0.30) { const q = inside(x, d, s), y = d < 4.5 ? DECK : d < 5 ? DECK - 0.1 : DECK - 0.75 * q.k; if (!nearDome(q.x, q.z)) trees.push([q.x, y, q.z, 0.07 + r() * 0.03]) }
  return { blocks, trees }
}

// ---------------------------------------------------------------- lamps: a string along every rail
function lamps(P, G) {
  const L = [], add = (x, y, z, k = 1) => L.push(x, y, z, k)
  for (const s of [1, -1]) { for (const [d, y, step, k] of [[-0.14, 1.06, 0.45, 0.9], [0.12, 2.70, 0.45, 1], [0.32, DECK + 0.09, 0.45, 1.2], [4.3, DECK + 0.62, 0.6, 0.8], [7.2, DECK - 0.04, 0.6, 0.7], [10.0, DECK - 0.70, 0.6, 0.7]]) for (let x = -78; x < 77; x += step) { const q = inside(x, d, s); if (q.k < 0.3 || Math.abs(q.z) < 0.4 && d > 1) continue; add(q.x, y > DECK - 2 && y < DECK ? DECK - (DECK - y) * q.k : y, q.z, k) }
    for (let x = -66; x < 70; x += 0.36) if (!nearDome(x, 0, 1.2)) add(x, DECK - 1.4 * Math.min(1, half(x) / 9.5) + 0.10, s * 0.47, 1.3) }
  for (const { x, r, water } of DOMES) { const rows = water ? Array.from({ length: 7 }, (_, i) => [r * (0.70 + 0.29 * (i ? (i - 0.45) / 6 : 0)) + 0.02, 0.24 + Math.max(0, i - 0) * 0.30]) : [[r * 0.605, r * 0.52 * 0.54], [r * 0.89, r * 0.52 * 1.05], [r * 1.0, r * 0.52 * 1.05]]; for (const [R, y] of rows) { const m = Math.round(5.0 * R / 0.26); for (let j = 0; j <= m; j++) { const a = lerp(0.66, 6.2832 - 0.66, j / m); add(x + Math.cos(a) * R, DECK - 1.4 + y, Math.sin(a) * R, 0.9) } } }
  for (const [x, z, H, R] of P) { const n = Math.max(6, Math.round(R * 9)); for (const h of [0.985]) for (let i = 0; i < n; i++) add(x + Math.cos(i / n * 6.2832) * R * 1.09, DECK + H * h, z + Math.sin(i / n * 6.2832) * R * 1.09, 0.9) }
  const g = new T.BufferGeometry(); const a = new Float32Array(L), pos = new Float32Array(L.length / 4 * 3), kk = new Float32Array(L.length / 4); for (let i = 0; i < kk.length; i++) { pos.set(a.subarray(i * 4, i * 4 + 3), i * 3); kk[i] = a[i * 4 + 3] } g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('k', new T.BufferAttribute(kk, 1))
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `attribute float k; varying float vK; ${COMMON}
    void main(){ vec4 w = modelMatrix*vec4(position, 1.0); float house = position.z > 0.0 ? uHouse.x : uHouse.y; vec4 v = viewMatrix*w; float l = -v.z, px = uPx*0.055/l; float size = max(px, 1.35); gl_PointSize = size; float tw = 0.85 + 0.15*sin(uT*1.7 + position.x*9.0 + position.z*5.0); float run = abs(position.x + 12.0) - uRun*46.0; vK = k*tw*(house + 2.6*exp(-run*run*0.012)*exp(-uRun*0.35))*min(1.0, px*px/(size*size) + 0.10)*exp(-l*0.0022); w.xyz += (uEye - w.xyz)/l*0.12; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: 'varying float vK; void main(){ vec2 q = gl_PointCoord - 0.5; float d = dot(q, q)*4.0; gl_FragColor = vec4(vec3(1.0, 0.70, 0.34)*vK*2.2*exp(-d*2.2), 1.0); }' }))
  m.renderOrder = 20; return m
}

// ---------------------------------------------------------------- all of her, and the same again for her shadow
export function build() {
  const her = new T.Group(), shade = new T.Group(), P = pipes(), G = guns(), C = city(), Y = new T.Vector3(0, 1, 0), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(), mx = new T.Matrix4()
  const put = (geo, kind, n, at, { cast = true, dark = geo } = {}) => { const m = new T.InstancedMesh(geo, bodyMat(kind), n); for (let i = 0; i < n; i++) m.setMatrixAt(i, at(i)); m.frustumCulled = false; her.add(m); if (cast) { const c = new T.InstancedMesh(dark, shadeMat(kind), n); c.instanceMatrix = m.instanceMatrix; c.frustumCulled = false; shade.add(c) } return m }
  const h = hull(); houses(h); const body = h.bake(), b = new T.Mesh(body, bodyMat()), bs = new T.Mesh(body, shadeMat()); b.frustumCulled = bs.frustumCulled = false; her.add(b); shade.add(bs)
  for (const fine of [1, 0]) { const L = P.filter((p) => p[5] === fine); put(pipeGeo(fine), 'PIPE', L.length, (i) => mx.compose(v.set(L[i][0], DECK, L[i][1]), q.setFromEuler(e.set(0, L[i][4], 0)), s.set(L[i][3], L[i][2], L[i][3])), { dark: pipeShade() }) }
  const gg = gunGeo(), ga = new Float32Array(G.flatMap((g) => [g.phase, g.s])); gg.setAttribute('gun', new T.InstancedBufferAttribute(ga, 2))
  put(gg, 'GUN', G.length, (i) => { const g = G[i]; return mx.compose(v.set(g.x, g.y, g.z - g.s * 0.6), q.setFromUnitVectors(Y, s.set(-Math.sin(g.a) * g.s * -1 * 0.6, 0.055, g.s).normalize()), s.set(g.L, g.L, g.L)) })
  put(blockGeo(), 'BLOCK', C.blocks.length, (i) => { const [x, y, z, a, l, hh, d] = C.blocks[i]; return mx.compose(v.set(x, y, z), q.setFromEuler(e.set(0, a, 0)), s.set(l, hh, d)) }, { dark: boxGeo() })
  put(treeGeo(), 'TREE', C.trees.length, (i) => { const [x, y, z, k] = C.trees[i]; return mx.compose(v.set(x, y + k * 0.8, z), q.identity(), s.set(k, k * 1.25, k)) }, { cast: false })
  her.add(lamps(P, G)); her.matrixAutoUpdate = shade.matrixAutoUpdate = false
  const sc = new T.Scene(); sc.add(shade); return { her, shade: sc, shadeBody: shade, pipes: P, guns: G, counts: { pipes: P.length, guns: G.length, blocks: C.blocks.length, trees: C.trees.length } }
}
