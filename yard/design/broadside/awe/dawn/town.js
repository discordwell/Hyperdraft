// town.js: the town she is driven through, at its own size: streets of ten metre houses, trees, cars, lamps, and at the kerb of the avenue the family ships, sixty metres each
import * as T from 'three'
import { Form, K, col, lerp, rng, clamp } from './form.js'
import { groundMat, L, surface, mesh } from './shade.js'
import { rows, boxes, trees, points, copies } from './parts.js'

export const PLAN = { x: 120, z: 80, half: 290, chalf: 120, cross: 1620 }
const plain = (c) => ({ c, k: K.paint }), white = (k = 0, w = 0) => ({ c: '#ffffff', k, z: 9, w })
/** a family ship: 60 metres, a warship once, now with a roof rack */
export function shipGeo() {
  const f = new Form(), P = [[30, 0], [22, 5.6], [8, 7.4], [-22, 7.4], [-29, 5], [-29, -5], [-22, -7.4], [8, -7.4], [22, -5.6]]
  f.prism(P.map(([x, z]) => [x * 0.93, z * 0.8]), 3, 6, plain('#5b4a86'), null); f.prism(P, 6, 12.5, { ...white(K.wall, 0.5) }, plain('#f4e2d4'), 1.02); f.prism([[10, -4.6], [10, 4.6], [-17, 4.8], [-17, -4.8]], 12.5, 18.5, { c: '#fff4e4', k: K.wall, w: 0.7 }, white(), 0.96, -3); f.prism([[7, -3.6], [7, 3.6], [-3, 3.6], [-3, -3.6]], 18.5, 22, { c: '#fff4e4', k: K.wall, w: 0.8 }, white(), 0.92, 2)
  for (const x of [-7, -13]) f.turn([x, 18.5, 0], [[2.2, 0], [2, 8.5], [2.3, 8.5], [2.3, 10], [1.4, 10]], 8, white()); f.bar([3, 22, 0], [2, 33, 0], 0.35, plain('#ffffff')); for (const s of [-1, 1]) { f.box(26.5, 8, s * 3, 1.4, 2, 2, { c: '#fff1c4', k: K.glow, w: 2.2 }); f.box(-29.3, 8, s * 3.4, 0.8, 1.6, 2, { c: '#ff3a4a', k: K.glow, w: 1.6 }); for (let i = 0; i < 4; i++) f.turn([4 - i * 7, 9, s * 7.2], [[0.7, 0], [0.7, s * 2.4], [1.3, s * 3.4], [0.2, s * 3.2]], 6, { c: '#ffc766', k: K.brass }, 'z') }
  return f.bake()
}
export const HUES = ['#ff5fa2', '#39c6ff', '#ffd23a', '#ff8a3c', '#e6e2ff', '#8d6cff', '#ff4a5a', '#7fe0c0'].map((h) => { const c = col(h); return [c.r, c.g, c.b] })

export function makeTown() {
  const G = new T.Group(), r = rng(21), pick = (l) => l[Math.floor(r() * l.length)], R = [], Tr = [], B = [], cars = [], P = [], S = [], H = L / 2, wrap = (a) => a - L * Math.round(a / L)
  const g = new T.PlaneGeometry(14000, 14000, 1, 1); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, groundMat(PLAN)); m.receiveShadow = true; m.frustumCulled = false; G.add(m); G.ground = m
  const walls = [[1, 0.95, 0.9], [1, 0.9, 0.88], [0.93, 0.92, 1], [1, 0.94, 0.8]], greens = [[0.20, 0.40, 0.24], [0.30, 0.46, 0.22], [0.40, 0.50, 0.22], [0.86, 0.48, 0.60], [0.18, 0.34, 0.28]], paint = [[0.95, 0.94, 1], [0.95, 0.35, 0.4], [0.3, 0.55, 0.95], [1, 0.82, 0.3], [0.35, 0.33, 0.5], [0.5, 0.85, 0.7], [0.75, 0.72, 0.85]]
  const free = (x, z, a = 0) => Math.abs(z) > PLAN.half - a && Math.abs(wrap(x - PLAN.cross)) > PLAN.chalf - a
  for (let i = 0; i < L / PLAN.x; i++) for (let j = 0; j < L / PLAN.z; j++) {
    const x = -H + (i + 0.5) * PLAN.x, z = -H + (j + 0.5) * PLAN.z; if (!free(x, z, -36)) continue; const near = Math.abs(z) < PLAN.half + 80, k = r()
    if (k < 0.045) { for (let q = 0; q < 26; q++) Tr.push({ x: x + (r() - 0.5) * 98, z: z + (r() - 0.5) * 56, h: 7 + r() * 9, c: pick(greens) }); continue } // a square with trees
    if (k < 0.075) { B.push({ x, z, l: 84, h: 13 + r() * 8, w: 46, k: 1, c: pick(walls), s: r() * 9 }); for (let q = 0; q < 7; q++) B.push({ x: x + (r() - 0.5) * 70, z: z + (r() - 0.5) * 34, y: 13, l: 5 + r() * 8, h: 11, w: 5, c: [0.8, 0.78, 0.9], s: r() }); continue } // a school, a works
    const tall = near ? 5 : r() < 0.12 ? 4 : 3, h = 3.6 * (near ? 4 + Math.floor(r() * 2) : 2 + Math.floor(r() * 2)) + 1.2
    for (const s of [-1, 1]) { let u = -52; while (u < 40) { const n = near ? 4 + Math.floor(r() * 4) : 1 + Math.floor(r() * r() * 6), l = Math.min(52 - u, n * 7.8); if (l < 7) break; if (r() < 0.93) R.push({ x: x + u + l / 2, z: z + s * (24.5 - (near ? 0 : r() * 3)), l, d: 8.5 + r() * 3, h: h + (r() < 0.3 ? 3.6 : r() < 0.2 ? -3.2 : 0), r: 3.4 + r() * 2.2, c: pick(walls), s: r() * 60 }); u += l + (near ? 1.5 : 2 + r() * 9) } } if (r() < 0.6) for (const s of [-1, 1]) if (r() < 0.7) R.push({ x: x + s * 47, z, l: 30, d: 9, a: Math.PI / 2, h, r: 4, c: pick(walls), s: r() * 60 })
    for (let q = 0; q < 6; q++) Tr.push({ x: x + (r() - 0.5) * 96, z: z + (r() - 0.5) * 30, h: 4 + r() * 6, c: pick(greens) }); for (let q = 0; q < 3; q++) B.push({ x: x + (r() - 0.5) * 86, z: z + (r() - 0.5) * 26, l: 3 + r() * 3, h: 2.6, w: 3, c: pick(walls), s: r() })
  }
  // the avenue: two rows of trees on each green strip, lamps every thirty metres, cars that go about their business
  for (let x = -H; x < H; x += 15) for (const s of [-1, 1]) for (const z of [61, 67, 145, 151, 236]) if (r() < 0.86) Tr.push({ x: x + r() * 5, z: s * z, h: 7 + r() * 4, c: pick(greens.slice(0, 3)), w: 0.75 })
  for (let x = -H; x < H; x += 34) for (const s of [-1, 1]) for (const z of [72, 140, 246]) P.push({ x, y: 9, z: s * z, r: 1.6, k: 1, c: [1, 0.76, 0.46], s: r() }); for (let z = -H; z < H; z += 34) for (const s of [-1, 1]) if (Math.abs(z) > PLAN.half) P.push({ x: PLAN.cross - L * Math.round(PLAN.cross / L) + s * 112, y: 9, z, r: 1.6, k: 1, c: [1, 0.76, 0.46], s: r() })
  for (let i = 0; i < L / PLAN.x; i++) for (let j = 0; j < L / PLAN.z; j++) { const x = -H + i * PLAN.x, z = -H + j * PLAN.z; if (free(x, z, -10)) { P.push({ x: x + 7, y: 7, z: z + 7, r: 1.3, k: 1, c: [1, 0.72, 0.42], s: r() }); for (let q = 0; q < 3; q++) if (r() < 0.75) B.push({ x: x + 12 + r() * 96, z: z + (r() < 0.5 ? -4.6 : 4.6), l: 4.5, h: 1.5, w: 1.9, c: pick(paint), s: r() }) } }
  for (let i = 0; i < 620; i++) { const s = r() < 0.5 ? -1 : 1, lane = pick([16, 23, 30, 41, 48, 78, 88, 99, 110, 121, 160, 171, 182]), v = 9 + r() * 8, x = lerp(-H, H, r()); B.push({ x, z: s * (lane + 1.8), l: r() < 0.08 ? 11 : 4.5, h: 1.6, w: 2, c: pick(paint), s: r(), a: s > 0 ? 0 : Math.PI, v }) }
  for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) B.push({ x: -H + i * L / 12 + j * 11.4 + r(), z: i % 2 ? 9.6 : -5.8, l: 10.8, h: 3.3, w: 2.6, k: 1, c: [1, 0.85, 0.35], s: 0.3, a: i % 2 ? 0 : Math.PI, v: 7 }) // trams
  // the family ships at the kerb, nose to tail
  for (const s of [-1, 1]) for (let i = 0; i < 52; i++) { const x = -H + (i + 0.5) * L / 52; if (Math.abs(wrap(x - PLAN.cross)) < 180 || r() < 0.07) continue; S.push({ x: x + (r() - 0.5) * 6, z: s * 262, a: (s > 0 ? 0 : Math.PI) + (r() - 0.5) * 0.05, c: pick(HUES), s: r() }) }
  G.add(rows(R, true), trees(Tr, true), boxes(B, true), points(P, true), copies('ships', shipGeo(), S, true))
  G.count = { rows: R.length, trees: Tr.length, boxes: B.length, ships: S.length }; return G
}
/** where the family ships stand, for the guns */
