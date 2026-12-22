// map.js: the whole road ahead, from high above. The page says where the ways run, in the set's own units; the town grows
// round them: blocks between the side streets, a freeway hung over the deep, a coast with land above it and sea below.
// data: { legs: [{ p: [[x, z], ...], s: 'ahead' | 'passed' | 'taken' | 'lit' }], stops: [{ x, z, s }], here: [x, z, a], from: [[x, z], ...] | null, boss: [x, z], over }
import * as T from 'three'
import { Geo, many, rng, lerp, clamp, smooth, area, inset, rect, col } from '../board/look/kit.js'
import * as S from '../board/look/ships.js'
import { film, Paint, guardRail, along } from '../board/look/road.js'
import { Fx, smoke } from '../board/look/effects.js'
import { gnats } from './props.js'

const HALF = 2.3, PLAZA = 6.2, DOM = [-78, 78, -52, 46], STEP = 0.75

// ---------------------------------------------------------------- how far each point is from the nearest way, and the lines where that is so much
function fieldOf(legs, boss) {
  const [x0, x1, z0, z1] = DOM, nx = Math.round((x1 - x0) / STEP) + 1, nz = Math.round((z1 - z0) / STEP) + 1, F = new Float32Array(nx * nz).fill(99)
  for (const l of legs) for (let k = 1; k < l.length; k++) {
    const [ax, az] = l[k - 1], [bx, bz] = l[k], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1e-6, R = 9, i0 = Math.max(0, Math.floor((Math.min(ax, bx) - R - x0) / STEP)), i1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx) + R - x0) / STEP)), j0 = Math.max(0, Math.floor((Math.min(az, bz) - R - z0) / STEP)), j1 = Math.min(nz - 1, Math.ceil((Math.max(az, bz) + R - z0) / STEP))
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = x0 + i * STEP, z = z0 + j * STEP, t = clamp(((x - ax) * dx + (z - az) * dz) / L), d = Math.hypot(x - ax - dx * t, z - az - dz * t), q = j * nx + i; if (d < F[q]) F[q] = d }
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const d = Math.hypot(x0 + i * STEP - boss[0], z0 + j * STEP - boss[1]) - PLAZA + HALF, q = j * nx + i; if (d < F[q]) F[q] = d }
  return { F, nx, nz }
}
/** closed lines round the part where the field is above the level, or below it; those round a hole run the other way */
function contours({ F, nx, nz }, level, above) {
  const [x0, , z0] = DOM, at = (i, j) => (i < 0 || j < 0 || i >= nx || j >= nz) ? -1 : (above ? F[j * nx + i] - level : level - F[j * nx + i]), next = new Map(), pt = new Map()
  const cut = (i, j, k, l) => { const a = at(i, j), b = at(k, l), t = a / (a - b), key = i < k || j < l ? `${i},${j},${k},${l}` : `${k},${l},${i},${j}`; if (!pt.has(key)) pt.set(key, [x0 + lerp(i, k, t) * STEP, z0 + lerp(j, l, t) * STEP]); return key }
  for (let j = -1; j < nz; j++) for (let i = -1; i < nx; i++) {
    const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = c.map((q) => at(...q) > 0); if (v.every(Boolean) || !v.some(Boolean)) continue
    for (let k = 0; k < 4; k++) if (v[k] && !v[(k + 1) % 4]) { let m = (k + 3) % 4; while (v[m]) m = (m + 3) % 4; next.set(cut(...c[k], ...c[(k + 1) % 4]), cut(...c[m], ...c[(m + 1) % 4])) }
  }
  const loops = []; while (next.size) { const [first] = next.keys(), o = []; let k = first; while (next.has(k)) { o.push(pt.get(k)); const n = next.get(k); next.delete(k); k = n } if (o.length > 5) loops.push(thin(o)) } return loops
}
/** the same line with fewer points */
function thin(o, tol = 0.07) {
  const keep = new Uint8Array(o.length); keep[0] = keep[o.length >> 1] = 1
  const cut = (a, b) => { let best = tol, m = -1; const [ax, az] = o[a], [bx, bz] = o[b % o.length], L = Math.hypot(bx - ax, bz - az) || 1; for (let i = a + 1; i < b; i++) { const d = Math.abs((o[i][0] - ax) * (bz - az) - (o[i][1] - az) * (bx - ax)) / L; if (d > best) { best = d; m = i } } if (m > 0) { keep[m] = 1; cut(a, m); cut(m, b) } }
  cut(0, o.length >> 1); cut(o.length >> 1, o.length); return o.filter((_, i) => keep[i])
}
const within = (o, x, z) => { let c = false; for (let i = 0, j = o.length - 1; i < o.length; j = i++) { const [a, b] = o[i], [d, e] = o[j]; if (b > z !== e > z && x < (d - a) * (z - b) / (e - b) + a) c = !c } return c }

// ---------------------------------------------------------------- the town, a block at a time: nine blocks, set down many times
const BX = 4.3, BZ = 3.2, BIG = 1.36 // a block is drawn at 3.16 by 2.35 and set down larger
const LAND = { dawn: { side: '#7a66b4', pave: '#e9dcf6', grass: ['#a8dca0', '#7cc49a', '#c9e39a', '#9ad0b4'] }, noon: { side: '#4f7fd0', pave: '#dfeaff', grass: ['#9adcc0', '#7cc4b0', '#b9e3b0', '#8ad0c4'] }, sunset: { side: '#b56fb0', pave: '#e9c9a4', grass: ['#a9bd78', '#cfc87c', '#8fb284', '#c2c470'] } }
function blocks(act) {
  const r = rng(31), W = (BX - 0.42) / BIG, D = (BZ - 0.4) / BIG
  return Array.from({ length: 9 }, (_, k) => {
    const g = new Geo(), c = LAND[act].grass; g.ink(c[k % 4], { d: 0, r: 0.95 }).prism(rect(0, W, 0, D), 0, 0.05, { bev: 0.02 })
    if (k === 0 || (act === 'sunset' && k < 4)) for (let i = 0; i < 15; i++) S.tree(g, lerp(0.1, W - 0.1, r()), 0.05, lerp(0.1, D - 0.1, r()), r, 1.9, true)
    else if (k === 1) { const h = 1.5 + r(); g.ink('#ffe3ea', { r: 0.6 }).box(W / 2, 0.05, D / 2, 1.3, h, 1.0, { bev: 0.04 }); g.lights(W / 2 - 0.65, W / 2 + 0.65, D / 2 - 0.5, D / 2 + 0.5, 0.12, Math.floor((h - 0.1) / 0.24), r, { rowH: 0.24, gap: 0.2, size: [0.08, 0.1] }) }
    else if (k === 2) { g.ink('#e6f3ff', { r: 0.6 }).box(0.75, 0.05, D / 2, 1.0, 0.95, 1.3, { bev: 0.04 }); g.ink('#fff0c8', { r: 0.6 }).box(2.0, 0.05, D / 2, 1.0, 1.5, 1.1, { bev: 0.04 }); g.lights(1.5, 2.5, D / 2 - 0.55, D / 2 + 0.55, 0.12, 5, r, { rowH: 0.24, gap: 0.2, size: [0.08, 0.1] }) }
    else for (const z of [0.36, D - 0.36]) for (let i = 0; i < 5; i++) { if (r() < 0.1) continue; if (r() < 0.22) S.tree(g, 0.3 + i * 0.51, 0.05, z, r, 1.6, true); else S.house(g, 0.3 + i * 0.51, 0.05, z, r, 1.5, r() < 0.8 ? 0 : 1.5708, true) }
    return g.bake({ maxEdge: 0, cell: 0.1 }).scale(BIG, BIG, BIG)
  })
}

/** everything that stands still, for these ways */
function town(act, legs, boss) {
  const G = new T.Group(), f = fieldOf(legs, boss), y = act === 'dawn' ? 0.42 : 0.3, roads = contours(f, HALF, false), P = new Paint({ order: -40, y: 0.03 })
  const outs = roads.filter((o) => area(o) * area(roads.reduce((a, b) => Math.abs(area(a)) > Math.abs(area(b)) ? a : b)) > 0), holes = roads.filter((o) => !outs.includes(o))
  if (act === 'dawn') G.add(film(act, [[[-90, -70], [90, -70], [90, 60], [-90, 60]]]))
  else { G.add(film(act, outs.map((out) => ({ out, holes: holes.filter((h) => within(out, ...h[0])) })), { thick: 1.1 })); G.add(guardRail0(roads)) }
  for (const o of contours(f, HALF - 0.38, false)) P.stroke([...o, o[0]], { w: 0.12, k: 0.8 })
  // land: all of it on the side streets, the islands of the interchange, everything but the sea on the coast
  let land = contours(f, act === 'dawn' ? HALF + 0.12 : HALF + (act === 'noon' ? 1.6 : 0.5), true); const L = LAND[act]
  if (act !== 'dawn') land = land.filter((o) => { const z = o.map((p) => p[1]); return act === 'noon' ? Math.min(...z) > DOM[2] + 1 && Math.max(...z) < DOM[3] - 1 && Math.abs(area(o)) > 26 : Math.max(...z) < DOM[3] - 1 })
  const g = new Geo(); for (const o of land) g.ink(L.side, { r: 0.8, d: 0.4 }).prism(o, act === 'noon' ? -0.7 : -1.3, y, { bev: 0.1, bb: 0.3, top: { c: L.pave, r: 0.85, d: 0.5 }, edge: { c: '#ffffff', d: 0 } }); if (land.length) G.add(many(g.bake({ maxEdge: 0, ao: false }), 1))
  const r = rng(5), all = blocks(act), put = all.map(() => []), inn = land.map((o) => inset(area(o) < 0 ? o.slice().reverse() : o, 0.4)), M = new T.Matrix4()
  const bits = [[], [], [], []], spare = (o, x, z) => { if (r() < 0.62 && within(o, x, z)) bits[r() < 0.72 ? 0 : 1 + Math.floor(r() * 3)].push([x, z]) }
  for (const o of inn) {
    const xs = o.map((p) => p[0]), zs = o.map((p) => p[1]), W = BX - 0.42, D = BZ - 0.4
    for (let i = Math.floor(Math.max(-62, Math.min(...xs)) / BX); i * BX < Math.min(62, Math.max(...xs)); i++) for (let j = Math.floor(Math.max(-42, Math.min(...zs)) / BZ); j * BZ < Math.min(40, Math.max(...zs)); j++) {
      const X = i * BX + 0.21, Z = j * BZ + 0.2, q = r()
      if ([[X, Z], [X + W, Z], [X, Z + D], [X + W, Z + D], [X + W / 2, Z], [X + W / 2, Z + D]].every((p) => within(o, ...p))) put[q < 0.14 ? 0 : q < 0.18 ? 1 : q < 0.22 ? 2 : 3 + Math.floor(r() * 6)].push([X, Z])
      else for (let u = 0; u < 5; u++) for (let v = 0; v < 4; v++) spare(o, X + (u + 0.2 + r() * 0.6) * W / 5, Z + (v + 0.2 + r() * 0.6) * D / 4)
    }
  }
  put.forEach((l, k) => { if (!l.length) return; const m = many(all[k], l.length); l.forEach(([X, Z], i) => m.setMatrixAt(i, M.makeTranslation(X, y, Z))); G.add(m) })
  // where no block fits, trees and a house or two
  const one = Array.from({ length: 4 }, () => new Geo()); S.tree(one[0], 0, 0, 0, () => 0.1, 2.7, true); for (const k of [1, 2, 3]) S.house(one[k], 0, 0, 0, r, 2.0, k === 3 ? 1.57 : 0, true)
  bits.forEach((l, k) => { if (!l.length) return; const m = many(one[k].bake({ maxEdge: 0, ao: false }), l.length); l.forEach(([x, z], i) => { m.setMatrixAt(i, M.makeTranslation(x, y, z)); m.setColorAt(i, col(['#ffffff', '#e4ffe6', '#fff0dc', '#ffe6f0'][i % 4])) }); G.add(m) })
  G.add(P.done()); return G
}
const guardRail0 = (loops) => { const G = new T.Group(); for (const o of loops) G.add(guardRail([...o, o[0]].map(([x, z]) => [x, z]), { every: 3 })); return G }

const BOSS = { dawn: [S.schoolBus, 0.72], noon: [S.wideLoad, 0.62], sunset: [S.gloria, 0.8] }

export const map = {
  reach: 60, lit: [0, 0], haze: [60, 0.0015, 0, 1],
  eye: () => ({ at: [0, 200, 95], to: [0, 0, 0], wide: 0.462, tall: 0.2, near: 60 }),
  build(st, act) {
    const sc = st.scene, you = S.student({ door: true }), [make, size] = BOSS[act] ?? BOSS.dawn, boss = make(), plan = new Paint({ order: -30, y: 0.06 }), fx = new Fx({ puffs: 160, flares: 20, rings: 12, streaks: 20, shards: 4 })
    you.scale.setScalar(0.62); you.parts.sign.scale.setScalar(1.5); boss.scale.setScalar(size); sc.add(you, boss, plan, fx); const fly = gnats(sc, 60, (k, t, i) => { const s = (k[0] + t * (0.005 + k[1] * 0.006)) % 1; return [lerp(-60, 60, i % 2 ? s : 1 - s), 2 + k[2] * 3, lerp(-28, 28, k[3]) + Math.sin(s * 20 + i) * 2, i % 2 ? 0 : Math.PI] })
    let key = '', still = null, d = null, t0 = 0, now = 0
    return {
      set(data) {
        const k = JSON.stringify([data.legs.map((l) => l.p), data.boss]); if (k !== key) { key = k; if (still) { sc.remove(still); still.traverse((o) => o.geometry?.dispose()) } still = town(act, data.legs.map((l) => l.p), data.boss); sc.add(still); t0 = now }
        if (d && String(d.here) !== String(data.here)) t0 = now; d = data; boss.place(d.boss[0], d.boss[1], Math.PI * 0.96); boss.visible = !data.over
      },
      tick(t, cam) {
        now = t; if (!d) return; fx.begin(cam); fly(t); plan.clear()
        for (const l of d.legs) {
          if (l.s === 'taken') plan.stroke(l.p, { w: 0.42, color: '#1fd694', k: 1.1 })
          else if (l.s === 'lit') plan.course(l.p, 'you', { body: 1.5, k: 1.2 })
          else plan.stroke(l.p, { w: 0.2, style: 'dash', period: 1.7, k: l.s === 'passed' ? 0.3 : 0.95 })
        }
        for (const q of d.stops) if (q.s === 'open') { const a = (t * 0.7) % 1; plan.ring(q.x, q.z, lerp(2.1, 4.0, a), { w: 0.28, color: '#1fd694', k: 1.3 * (1 - a) }); plan.glow(q.x, q.z, 4.4, { color: '#8dffd0', k: 0.9 }) }
        // you drive from the last stop to this one when the map opens
        let [x, z, a] = d.here; const q = st.still ? 1 : smooth(0, 1, clamp((t - t0) / 1.5)); if (d.from && q < 1) { const e = along(d.from, q); x = e.x ?? e[0]; z = e.z ?? e[1]; a = e.a ?? e[2] ?? a }
        you.place(x, z, a); you.lamps({ head: 1, left: Math.sin(t * 5) > 0 ? 1 : 0, right: 0, brake: q < 1 ? 0 : 0.6 }); smoke(fx, you, t + 3, { k: 0.7 }); if (boss.visible) { boss.lamps({ head: 1, red: Math.sin(t * 6) > 0 ? 1 : 0 }); smoke(fx, boss, t, { k: 0.8 }) } fx.end(); plan.done()
      },
    }
  },
}
