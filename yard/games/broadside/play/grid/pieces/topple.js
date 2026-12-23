// topple.js: loose ice. She weighs so much that the plates round her are pressed up, and what is pressed up does not hold. (Until 2026-12-23 it was a ball of ice that hung in the air.)
// Along the far edge of the place where it is told, the ring itself stands up in slabs a mile high: told, they have come out of the ice and there is black water where they lay; a turn later they stand; a turn after that they hang over the place, and over her, if she lies there.
// Then they go over, all along, one a little after the other. On her side they break; beside her they lie down flat on the ice, and it gives way.
// All of it is a function of how near it is, of the seconds since it struck, and of a seed. blows.js says when, and draws nothing of this kind itself.
import * as T from 'three'
import { BLOT, clamp, CRACK, FLOE, lerp, rnd, smooth } from './hulls.js'
import { iceface, slab } from './ridges.js'

const N = 6, LONG = 78, DECK = 21, MOST = 420, RAD = Math.PI / 180, STANDS = [16, 60, 112] // slabs to an edge, how long the longest is, where on her they strike, and how far each has come over, in degrees, told, a turn later, and before it falls
let shapes = [], still = false; const X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), M = new T.Matrix4(), Q = new T.Quaternion(), Q1 = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3()
export function begin(space, { calm = false } = {}) {
  still = calm; const m = iceface(); shapes = [5, 17, 41].map((s) => { const o = new T.InstancedMesh(slab(s), m, MOST / 3), t = new T.InstancedBufferAttribute(new Float32Array(MOST / 3), 1); t.setUsage(T.DynamicDrawUsage); o.geometry.setAttribute('aT', t); o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.tone = t; o.count = 0; o.frustumCulled = false; o.renderOrder = -2; return o }); space.scene.add(...shapes)
}
export const start = () => { for (const o of shapes) o.count = 0 }
export const end = () => { for (const o of shapes) { o.visible = o.count > 0; if (o.count) o.instanceMatrix.needsUpdate = o.tone.needsUpdate = true } }
const put = (i, tone) => { const o = shapes[i % 3]; if (o.count >= MOST / 3) return; o.setMatrixAt(o.count, M); o.tone.array[o.count++] = tone }
/** a plate that stands on its edge: at h, leaning out along o; turn: 0 it lies there, 90 it stands, 180 it has gone over. from, to: which part of its length */
function stands(i, h, o, turn, wide, long, thick, tone, from = 0, to = 1, down = 0) { const c = Math.cos(turn * RAD), n = Math.sin(turn * RAD), l = long * (to - from) / 2, m = long * (from + to) / 2; Z.set(o[0] * c, n, o[1] * c); Y.set(-o[0] * n, c, -o[1] * n); X.crossVectors(Y, Z); M.makeBasis(X, Y, Z).scale(S.set(wide / 2, thick / 0.34, l * 1.12)).setPosition(h[0] + Z.x * m, Z.y * m - down + 1, h[1] + Z.z * m); put(i, tone) }
const lump = (i, x, y, z, a, b, c, s, tone) => { if (s < 0.1) return; M.compose(P.set(x, y, z), Q.setFromEuler(E.set(a, b, c)), S.setScalar(s)); put(i, tone) }

/** where it stands: its cells in as many parts as lie apart, and of each the edge that is farthest from where she comes from */
function edges(e, she) {
  const parts = []; for (const p of e.pts) { const near = parts.filter((l) => l.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 51)); if (!near.length) parts.push([p]); else { near[0].push(p); for (const l of near.slice(1)) { near[0].push(...l); parts.splice(parts.indexOf(l), 1) } } }
  const mid = (l) => [0, 1].map((i) => l.reduce((a, p) => a + p[i], 0) / l.length), all = parts.length > 1 ? mid(e.pts) : she ? [she.position.x, she.position.z] : [e.x - 1, e.z]
  return parts.map((l, k) => {
    const m = mid(l), d = [m[0] - all[0], m[1] - all[1]], o = Math.abs(d[0]) > Math.abs(d[1]) ? [Math.sign(d[0]), 0] : [0, Math.sign(d[1]) || 1], a = [-o[1], o[0]], far = (v) => Math.max(...l.map((p) => (p[0] - m[0]) * v[0] + (p[1] - m[1]) * v[1])) + 25, deep = far(o), half = far(a)
    return { o, a, deep, half, mid: m, k, slabs: Array.from({ length: N }, (_, i) => { const r = (n) => rnd(i * 3.1 + k * 17 + n, e.seed), u = (i + 0.5) / N * 2 - 1; return { u: u * (half - 12) + 7 * (r(1) - 0.5), back: 7 + 9 * r(2), wide: half * 2 / N * (1.2 + 0.65 * r(3)), long: LONG * (0.52 + 0.48 * r(4)) * (1 - 0.18 * u * u), thick: 8.5 + 4 * r(5), lean: 11 * (r(6) - 0.5), late: 0.10 * i / N + 0.10 * r(7), tone: 1.05 + 0.9 * r(8), n: i + k * 2 } }) }
  })
}
/** how far she lies under a slab that comes down from h against o: the part of its length at which it meets her side, or 0 */
function meets(h, o, long, she, flank) {
  if (!she) return 0; const c = Math.cos(she.rotation.y), n = Math.sin(she.rotation.y)
  for (let v = 0.06; v <= 1; v += 0.06) { const a = h[0] - o[0] * long * v - she.position.x, b = h[1] - o[1] * long * v - she.position.z, x = a * c - b * n; if (Math.abs(a * n + b * c) < flank(x)) return v } return 0
}
/** T: seconds since it was let go, below 0 it has not been; lead: how long it falls */
export function draw(e, near, there, T, lead, { mark, plumes, flank, she }, puff, clock) {
  const parts = e.edges ??= edges(e, she), rise = near < 0 ? lerp(0, STANDS[0], clamp(1 + near / 0.75)) : near < 1 ? lerp(STANDS[0], STANDS[1], near) : lerp(STANDS[1], STANDS[2], near - 1), t = T - lead
  for (const p of parts) {
    const { o, a, slabs } = p, open = smooth(4, 40, rise) * there * (1 - smooth(6, 10, T)), at = (u, d) => [p.mid[0] + a[0] * u + o[0] * (p.deep + d), p.mid[1] + a[1] * u + o[1] * (p.deep + d)], along = Math.atan2(a[1], a[0]), w = at(0, 30)
    mark(w[0], w[1], p.half * 1.12, 44, along, FLOE, 1, e.seed + p.k * 5, '#a9c4e6', open); if (T < lead) mark(p.mid[0], p.mid[1], p.half * 1.15, p.deep * 1.3, along, BLOT, 0, 0, '#000000', 0.62 * smooth(30, 100, rise) * there)
    for (let i = 0; i < 16; i++) { const s = (2.4 + 5.5 * rnd(i, e.seed + p.k) ** 2) * smooth(0, 20, rise) * there * (1 - smooth(6, 9.5, T)), h = at((rnd(i, e.seed + 1 + p.k) * 2 - 1) * p.half, 6 + 26 * rnd(i, e.seed + 2) ** 2); lump(i, h[0], 0.6 + s * 0.1, h[1], rnd(i, 3) - 0.5, i, rnd(i, 4) - 0.5, s, rnd(i, 5)) } // what broke when it came up
    for (let i = 0; i < 12; i++) { const r = (n) => rnd(i * 2.3 + n, e.seed + p.k * 5), s = (6 + 8 * r(1)) * smooth(6, 55, rise) * there * (1 - smooth(6, 9.5, T)), h = at((i + r(2)) / 6 % 2 * p.half - p.half, 2 + 16 * r(3)), q = (0.35 + 0.85 * r(4)) * smooth(0, 80, rise); if (s > 0.5) { M.compose(P.set(h[0], s * 0.35, h[1]), Q.setFromAxisAngle(X.set(a[0], 0, a[1]), (r(5) < 0.7 ? 1 : -1) * q).multiply(Q1.setFromAxisAngle(Y.set(0, 1, 0), r(6) * 6.28)), S.setScalar(s)); put(i, 0.1 + 0.85 * r(7)) } } // and at their foot it is heaped like any ridge
    if (T < 0 && near > 0.4) for (let i = 0; i < 3; i++) { const g = (clock * 0.16 + rnd(i, e.seed + p.k)) % 1, h = at((rnd(i + Math.floor(clock * 0.16 + rnd(i, e.seed + p.k)), e.seed) * 2 - 1) * p.half * 0.8, 4); puff(h[0] - o[0] * 10 * g, 0, h[1] - o[1] * 10 * g, 11, 30, i + 7 * p.k, g * 2, 0.55 * there) } // it runs down them all the time
    for (const [i, s] of slabs.entries()) {
      let h = at(s.u, s.back); if (she && T < 0) for (let n = 0; n < 12 && meets(h, o, 1, she, (x) => flank(x) + 12); n++) h = [h[0] + o[0] * 4, h[1] + o[1] * 4]; if (T >= 0) h = s.at ?? h; else s.at = h // never out of her deck
      const up = (rise + s.lean * smooth(0, 40, rise)) * there + (still || T >= 0 ? 0 : 0.8 * smooth(50, 100, rise) * Math.sin(clock * 0.8 + i * 1.9)); if (up < 1) continue
      if (T < 0) { stands(s.n, h, o, up, s.wide, s.long, s.thick, s.tone); continue }
      s.met ??= meets(h, o, s.long, e.she, flank); const late = still ? 0 : s.late, last = s.met ? 180 - Math.atan2(DECK, s.met * s.long) / RAD : 180, g = clamp((T - late * 0.5) / (lead - 0.1 + late)), u = T - (lead - 0.1 + late * 1.5), turn = lerp(up, last, g ** 2.6)
      if (u < 0) { stands(s.n, h, o, turn, s.wide, s.long, s.thick, s.tone); continue }
      const go = still ? 2.5 : u, tip = s.met || 0.5, on = (v) => [h[0] - o[0] * s.long * v, h[1] - o[1] * s.long * v], gone = 1 - smooth(5.5, 9, u)
      if (s.met) stands(s.n, h, o, lerp(last, 180, smooth(0.5, 3.2, go)), s.wide, s.long, s.thick, s.tone, 0, tip, 5 * smooth(0.6, 3.2, go) + 14 * (1 - gone)) // what is left of it slides down her side
      else for (let j = 0; j < 3; j++) { const d = 1 - Math.exp(-go * 1.6), v = (j + 0.5) / 3, c = on(v * (1 + 0.16 * d)); lump(s.n + j, c[0] + a[0] * 9 * d * (rnd(i, j) - 0.5), 1.5 - 1.6 * d + 1.2 * Math.sin(go * 2.2 + j) * Math.exp(-go * 0.6), c[1] + a[1] * 9 * d * (rnd(i, j) - 0.5), 0.12 * Math.sin(go * 1.9 + j * 2) * Math.exp(-go * 0.5), j * 2.6 + i * 1.7 + 0.2 * d, 0.10 * Math.cos(go * 1.7 + i) * Math.exp(-go * 0.5), Math.min(s.wide, s.long / 2.2) * (0.34 + 0.30 * rnd(j, i + 2)) * gone, s.tone) }
      for (let j = 0; j < (s.met ? 9 : 4); j++) { const f = 1 - Math.exp(-go * 1.4), v = s.met ? tip + (1 - tip) * rnd(j, i) : rnd(j, i), c = on(v), b = rnd(j, i + 9) * 6.28, r = (18 + 46 * rnd(j, i + 5)) * f, high = s.met ? DECK + 4 : 2; lump(j + i, c[0] + Math.cos(b) * r + o[0] * 20 * f * (s.met ? 1 : 0), Math.max(0.6, high + (22 + 34 * rnd(j, i + 7)) * go - 60 * go * go), c[1] + Math.sin(b) * r + o[1] * 20 * f * (s.met ? 1 : 0), j + 3 * f, i + 2 * f, j * 2 + 2 * f, (2.5 + 6 * rnd(j, i + 3) ** 2) * gone, s.tone) }
      for (let j = 0; j < 2; j++) { const c = on(0.3 + 0.45 * j); puff(c[0], s.met && j ? 14 : 0, c[1], 34 + 14 * rnd(j, i), 26 + 30 * rnd(j, i + 4), i * 9 + j + 40 * p.k, u - 0.05 * j, 0.55) }
    }
    if (t > 0 && !e.on) { const c = [p.mid[0], p.mid[1]]; mark(c[0], c[1], 170, 170, e.seed, CRACK, clamp(t / 10), e.seed + p.k, '#a9c4e6', 1) }
  }
  if (t > 0 && e.on && !still) for (const p of parts) { const l = p.slabs.filter((s) => s.met); if (l.length) plumes.stand([0, 1].map((i) => l.reduce((q, s) => q + s.at[i] - p.o[i] * s.long * Math.min(1, s.met + 0.2), 0) / l.length).flatMap((v, i) => (i ? [DECK - 8, v] : [v])), 84, t + 0.05, 0.3, e.seed + p.k, false) }
}
