// pieces.js: what stands on the cells. Every piece looks along +x, its middle over 0, 0, on the road y = 0; C is how long a cell is.
// deckShip builds you from the cells of your hull, whatever their shape; driver() fits a driver's ship into its cells; small() makes the small ones.
// The small ones are plain stand-ins until PIECES[kind] = { make, pose, play } is filled in by whoever draws them.
import * as T from 'three'
import { Geo, HUE, col, mix, rng, rect, round, ring, inset, many, letters, signMat, lerp } from '../../../../games/broadside/client/board/look/kit.js'
import * as S from '../../../../games/broadside/client/board/look/ships.js'
import * as NEW from '../../../../games/broadside/client/board/look/standins.js'
import { middle, rim, keyOf, step } from './cells.js'

const RAD = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
/** which side of a ship a way is that turns `a` degrees from her bow */
export const SIDES = ['front', 'right', 'back', 'left'], sideOf = (a) => { const t = ((a % 360) + 360) % 360; return t < 1 || t > 359 ? 'front' : Math.abs(t - 180) < 1 ? 'back' : t < 180 ? 'right' : 'left' }
/** a cell's outline with each edge drawn in by its own distance; edge i looks along face i */
function trim(g, C, by) { const n = g.dirs.map((d) => { const [x, z] = g.at(d); return [x, z] }), h = n.map((_, i) => C / 2 - by[i]); return n.map((b, i) => { const j = (i + n.length - 1) % n.length, a = n[j], q = a[0] * b[1] - a[1] * b[0]; return [(h[j] * b[1] - h[i] * a[1]) / q, (h[i] * a[0] - h[j] * b[0]) / q] }) }
/** her outer edges, in her own frame: { side, a, b, n } with a and b its ends */
export function edgesOf(g, shape, C) { const [mx, mz] = middle(g, shape); return rim(g, shape).map(({ cell, face }) => { const [x, z] = g.at(cell), c = [(x - mx) * C, (z - mz) * C], p = g.corners[face], q = g.corners[(face + 1) % g.turns]; return { cell, face, side: sideOf(face * g.deg), a: [c[0] + p[0] * C, c[1] + p[1] * C], b: [c[0] + q[0] * C, c[1] + q[1] * C], n: g.at(g.dirs[face]), c } }) }

const DECK = 1.3
export function deckShip(g, shape, C, { hull = '#118a66', deck = '#86d4b2', top = '#fbe9cf' } = {}) {
  const b = new Geo(), r = rng(11), light = '#2ab586', [mx, mz] = middle(g, shape), has = new Set(shape.map(keyOf)), out = edgesOf(g, shape, C), IN = { front: 0.95, back: 0.55, left: 0.5, right: 0.5 }
  const guns = [], plates = [], lamps = [], funnels = [], P = (kind, p, q, dir, shape) => lamps.push({ kind, p, r: q, dir, shape })
  for (const cell of shape) {
    const [x, z] = g.at(cell), cx = (x - mx) * C, cz = (z - mz) * C, open = g.dirs.map((_, f) => !has.has(keyOf(step(g, cell, f)))), by = (k) => trim(g, C, open.map((o, f) => (o ? IN[sideOf(f * g.deg)] + k : 0))).map(([a, d]) => [a + cx, d + cz]), bay = (k) => trim(g, C, open.map((o, f) => (o ? IN[sideOf(f * g.deg)] : 0.12) + k)).map(([a, d]) => [a + cx, d + cz])
    b.ink('#43305f', { r: 0.7 }).prism(by(0.3), 0.06, 0.5, { bev: 0 }); b.ink('#2f2350', { r: 0.8 }).prism(by(0.16), 0.4, 0.9, { bev: 0 }); b.ink(hull, { r: 0.32 }).prism(by(0), 0.82, DECK, { bev: 0.04, bb: 0.02, top: { c: hull, r: 0.5 } })
    b.with('#fdfaff', { d: 0, r: 0.5 }, () => b.flat(bay(0.2), DECK + 0.02)); b.with(deck, { d: 0.3, r: 0.6 }, () => b.flat(bay(0.33), DECK + 0.035)) // a parking bay, painted to fit
  }
  for (const e of out) {
    const k = IN[e.side], A = [e.a[0] - e.n[0] * k, e.a[1] - e.n[1] * k], B = [e.b[0] - e.n[0] * k, e.b[1] - e.n[1] * k], u = [B[0] - A[0], B[1] - A[1]], len = Math.hypot(...u), on = (t, y, o = 0) => [lerp(A[0], B[0], t) + e.n[0] * o, y, lerp(A[1], B[1], t) + e.n[1] * o], turn = Math.atan2(e.n[0], e.n[1]) // +z looks along n
    b.windows(on(0.06, 0.46, -0.14), [u[0] * 0.88, 0, u[1] * 0.88], [0, 0.4, 0], [e.n[0], 0, e.n[1]], Math.round(len / 0.16), 3, { rand: r, lit: 0.5, warm: ['#ff9db0', '#ffd9a0', '#ffe9b0'] })
    b.with('#f4efff', { d: 0 }, () => { b.bar(on(0.04, DECK + 0.3, -0.06), on(0.96, DECK + 0.3, -0.06), 0.035, 4); for (let i = 0; i <= 6; i++) b.bar(on(0.04 + i * 0.153, DECK, -0.06), on(0.04 + i * 0.153, DECK + 0.3, -0.06), 0.025, 3) })
    if (e.side === 'left' || e.side === 'right') {
      const s = e.side === 'left' ? -1 : 1, many = len > C * 0.8 ? 2 : 1, np = Math.max(2, Math.round(len / 1)); for (let i = 0; i < many; i++) { const p = on(many === 1 ? 0.5 : 0.27 + i * 0.46, 1.02, -0.12); guns.push({ side: s, x: p[0], y: p[1], z: p[2], s: 1.15, yaw: turn - (s < 0 ? Math.PI : 0) }) }
      for (let i = 0; i < np; i++) { const p = on((i + 0.5) / np, 0.5, 0.0); plates.push({ side: s, x: p[0], y: p[1], z: p[2], w: len / np * 0.95, h: 0.42, d: 0.16, ry: turn, c: [hull, light, '#169a72', '#ffc31f'][i === 1 && e.cell[0] === shape[1]?.[0] ? 3 : (i + e.cell[0] + 9) % 3] }) }
    }
    if (e.side === 'back') { const p = on(0.5, 0.75, 0.1); b.at(0, 0, 0, () => S.tyre(b, p[0] - 0.1, 0.72, p[2], 0.5, 0.7)); P('engine', [p[0] - 0.45, 0.72, p[2]], 0.3, [-1, 0, 0]); for (const t of [0.14, 0.86]) { const q = on(t, 1.1, 0.02); P('brake', q, 0.2, [-1, 0, 0]) } }
  }
  // the bow: one wedge before each run of cells that stand side by side in front
  const front = out.filter((e) => e.side === 'front').sort((p, q) => p.a[1] - q.a[1]), runs = []; for (const e of front) { const l = runs.at(-1); if (l && Math.abs(l.x - e.a[0]) < 0.01 && Math.abs(l.z1 - e.a[1]) < 0.01) l.z1 = e.b[1]; else runs.push({ x: e.a[0], z0: e.a[1], z1: e.b[1] }) }
  for (const { x, z0, z1 } of runs) {
    const w = (z1 - z0) / 2 - 0.5, z = (z0 + z1) / 2, X = x - 0.95; b.ink(hull, { r: 0.32 }).prism([[X - 0.02, -w], [X + 0.35, -w], [X + 0.86, -w + 0.9], [X + 0.86, w - 0.9], [X + 0.35, w], [X - 0.02, w]].map(([p, q]) => [p, q + z]), 0.34, DECK, { bev: 0.08, bb: 0.1, top: { c: top, r: 0.5 }, edge: { c: top, d: 0 } })
    const c = { c: '#f1f4fb', r: 0.1, m: 1, d: 0 }; b.with(c.c, c, () => b.prism([[X + 0.7, -w + 0.7], [X + 1.05, -w + 0.95], [X + 1.05, w - 0.95], [X + 0.7, w - 0.7]].map(([p, q]) => [p, q + z]), 0.26, 0.72, { bev: 0.12, bb: 0.12 }))
    for (const s of [-1, 1]) { const q = z + s * Math.max(0.5, w - 1.35); P('head', [X + 0.9, 1.02, q], 0.33); P(s < 0 ? 'left' : 'right', [X + 0.55, 1.1, z + s * (w - 0.35)], 0.2, [0.7, 0, s * 0.7]) }
    guns.push({ side: 0, x: X + 0.4, y: DECK + 0.32, z, s: 1.35 }); b.with('#4b4a72', { d: 0 }, () => b.tube(X + 0.3, DECK, z, 0.26, 0.25, { seg: 10 }))
  }
  // between two rows a low street of houses, and over it her roof sign; the funnel stands at its end
  const mid = shape.flatMap((cell) => g.dirs.map((_, f) => f).filter((f) => f * g.deg > 1 && f * g.deg < 179 && has.has(keyOf(step(g, cell, f)))).map((f) => { const [x, z] = g.at(cell), p = g.corners[f], q = g.corners[(f + 1) % g.turns]; return [[(x - mx + p[0]) * C, (z - mz + p[1]) * C], [(x - mx + q[0]) * C, (z - mz + q[1]) * C]] })).map(([p, q]) => (p[0] < q[0] ? [p, q] : [q, p])).sort((p, q) => p[0][0] - q[0][0])
  for (const [p, q] of mid) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), a = Math.atan2(q[1] - p[1], q[0] - p[0]); b.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, [0, -a, 0], () => { b.ink(top, { r: 0.42 }).prism(rect(-l / 2 - 0.02, l / 2 + 0.02, -0.34, 0.34), DECK, DECK + 0.42, { bev: 0.05, top: { c: '#f3d3bd', r: 0.6 } }); b.lights(-l / 2 + 0.2, l / 2 - 0.2, -0.34, 0.34, DECK + 0.07, 2, r, { rowH: 0.16 }); S.village(b, -l / 2 + 0.2, l / 2 - 0.2, -0.1, 0.1, DECK + 0.42, Math.round(l * 2), r, 1.1) }) }
  const parts = {}
  if (mid.length) {
    const x0 = mid[0][0][0], x1 = mid.at(-1)[1][0], zc = mid.reduce((s, [p, q]) => s + p[1] + q[1], 0) / mid.length / 2, w = Math.min(6.4, (x1 - x0) * 0.5), h = w * 0.155, sg = new T.Group()
    const cv = document.createElement('canvas'); cv.width = 1400; cv.height = 218; const c = cv.getContext('2d'); c.fillStyle = '#ffcf24'; c.fillRect(0, 0, 1400, 218); c.strokeStyle = '#43305f'; c.lineWidth = 14; c.strokeRect(14, 14, 1372, 190); letters(c, 'STUDENT DRIVER', 700, 109, 120, { weight: 0.22, wide: 0.8 }); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8
    for (const s of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), signMat(t)); m.position.set(0, h * 0.36, s * h * 0.35); m.rotation.set(-0.78, s > 0 ? 0 : Math.PI, 0, 'YXZ'); m.castShadow = true; sg.add(m) } sg.position.set((x0 + x1) / 2 + 0.4, DECK + 0.62, zc); parts.sign = sg
    funnels.push(S.funnel(b, x0 + 0.75, DECK + 0.4, mid[0][0][1] * 0.5 + mid[0][1][1] * 0.5, 0.42, 1.35, { band: HUE.stop })); if (mid.length > 2) funnels.push(S.funnel(b, x0 + 1.9, DECK + 0.4, zc, 0.36, 1.05, { band: HUE.stop }))
  }
  const xs = out.flatMap((e) => [e.a[0], e.b[0]]), zs = out.flatMap((e) => [e.a[1], e.b[1]])
  return new S.Ship('deck', { len: Math.max(...xs) - Math.min(...xs) - 1, wid: Math.max(...zs) - Math.min(...zs) - 1, high: 3, body: b, bake: { maxEdge: 0.9, cell: 0.09 }, guns, plates, lamps, parts, funnels, outline: [round(Math.min(...xs) + 0.4, Math.max(...xs) - 0.2, Math.min(...zs) + 0.4, Math.max(...zs) - 0.4, 0.5, 2)], hue: hull })
}
export const DECK_HIGH = DECK

// ---------------------------------------------------------------- drivers: the ships there are, each fitted into its cells
export const HUES = { pink: '#ff4fa0', yellow: '#ffd21f', sky: '#39c6ff', orange: '#ff8a1f', red: '#ff3348', violet: '#8d5cff' }
const DRIVERS = {
  bus: { hue: HUES.yellow, make: (c) => S.schoolBus({ hull: c }) }, sunday: { hue: HUES.pink, make: (c) => S.sundayDriver({ a: c }) }, rig: { hue: HUES.sky, make: (c) => S.bigRig({ hull: c }) }, courier: { hue: HUES.violet, make: (c) => S.courier({ hull: c }) }, wide: { hue: HUES.red, make: (c) => S.wideLoad({ roof: c }) },
  camper: { hue: HUES.sky, make: (c) => S.camper({ hull: c }) }, milk: { hue: HUES.sky, make: (c) => S.milkTruck({ hull: c }) }, tailgater: { hue: HUES.red, make: (c) => S.tailgater({ hull: c, deck: mix(c, '#ffffff', 0.25) }) }, paper: { hue: HUES.orange, make: (c) => S.paperBoy({ hull: c }) }, plow: { hue: HUES.orange, make: NEW.plow }, tanker: { hue: HUES.orange, make: NEW.tanker },
}
export const hueOf = (kind) => (DRIVERS[kind] ?? DRIVERS.courier).hue
/** long and wide: the room of its cells, in units. It may be stretched a little to fill them, never bent out of its own shape */
export function driver(kind, hue, long, wide) {
  const s = (DRIVERS[kind] ?? DRIVERS.courier).make(hue), o = s.outline.flat(), x0 = Math.min(...o.map((p) => p[0])), x1 = Math.max(...o.map((p) => p[0])), z1 = Math.max(...o.map((p) => Math.abs(p[1]))), kx = (long - 0.7) / (x1 - x0), kz = (wide - 0.7) / (2 * z1), k = Math.min(kx, kz), e = 1.22
  s.scale.set(Math.min(kx, k * e), Math.min(1.5, k), Math.min(kz, k * e)); s.shift = -(x0 + x1) / 2 * s.scale.x; return s
}

// ---------------------------------------------------------------- shields: rubber bumpers that stand on the road round a ship, one for each point
let guardGeo
export class Guards extends T.Group {
  constructor(g, shape, C) { super(); this.edges = edgesOf(g, shape, C); guardGeo ??= new Geo().ink('#ffffff', { t: 1, r: 0.35, d: 0, g: 0.35 }).box(0, 0, 0, 1, 0.95, 0.42, { bev: 0.14, bb: 0.05 }).bake({ ao: false }); this.m = many(guardGeo, 80); this.m.count = 0; this.add(this.m); this.mids = {}
    for (const s of SIDES) { const E = this.edges.filter((e) => e.side === s); let x = 0, z = 0; for (const e of E) { x += (e.a[0] + e.b[0]) / 2 + e.n[0] * 0.1; z += (e.a[1] + e.b[1]) / 2 + e.n[1] * 0.1 } this.mids[s] = [x / E.length, z / E.length] } }
  /** n: { front, right, back, left }; bump: how far a side is pushed out, for the moment it is hit */
  set(n, color = '#3f86ff', bump = {}) {
    let i = 0; const M = new T.Matrix4(), c = col(color)
    for (const s of SIDES) { const E = this.edges.filter((e) => e.side === s), run = E.map((e) => Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]) - 0.3), all = run.reduce((p, q) => p + q, 0), k = Math.min(n[s] ?? 0, 20), l = Math.min(1.5, all / Math.max(1, k)); let left = k
      E.forEach((e, j) => { const m = j === E.length - 1 ? left : Math.min(left, Math.round(k * run[j] / all)); left -= m; const L = Math.min(l, run[j] / Math.max(1, m)), len = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]), u = [(e.b[0] - e.a[0]) / len, (e.b[1] - e.a[1]) / len], o = -0.06 + (bump[s] ?? 0); for (let q = 0; q < m && i < 80; q++) { const t = len / 2 + (q - (m - 1) / 2) * L; M.compose(V(e.a[0] + u[0] * t + e.n[0] * o, 0, e.a[1] + u[1] * t + e.n[1] * o), new T.Quaternion().setFromEuler(new T.Euler(0, Math.atan2(e.n[0], e.n[1]), 0)), V(L * 0.9, 1, 1)); this.m.setMatrixAt(i, M); this.m.setColorAt(i++, c) } }) }
    this.m.count = i; this.m.visible = i > 0; this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true
  }
}

// ---------------------------------------------------------------- the small ones, one cell each
const one = (f, o) => { const g = new Geo(); f(g); const G = new T.Group(); G.add(many(g.bake(o ?? { maxEdge: 0.8 }), 1)); return G }
const scooter = (g, x, z, c) => g.at(x, 0, z, () => { g.ink('#2f2350', { r: 0.7, d: 0 }); S.tyre(g, 0.7, 0.3, 0, 0.3, 0.18); S.tyre(g, -0.6, 0.3, 0, 0.3, 0.18); g.ink(c, { r: 0.3 }).prism([[0.95, 0], [0.4, 0.34], [-0.85, 0.36], [-1.0, 0], [-0.85, -0.36], [0.4, -0.34]], 0.3, 0.72, { bev: 0.1 }); g.with('#fff6ea', { d: 0 }, () => { g.box(-0.55, 0.72, 0, 0.6, 0.42, 0.62, { bev: 0.06 }); g.bar([0.6, 0.7, -0.45], [0.6, 0.95, -0.45], 0.05, 4); g.bar([0.6, 0.7, 0.45], [0.6, 0.95, 0.45], 0.05, 4) }); g.ink(c, { r: 0.25, d: 0 }).at(0.05, 1.12, 0, () => g.lathe([[0, -0.4], [0.32, -0.28], [0.4, 0], [0.3, 0.27], [0, 0.38]], 12)); g.with('#241c3c', { d: 0, r: 0.1 }, () => g.box(0.33, 1.06, 0, 0.12, 0.2, 0.5, { bev: 0.04 })) })
const fit = (s, k) => { s.scale.setScalar(k); const G = new T.Group(); G.add(s); G.ship = s; return G }
export const PIECES = {
  fighter: { make: (c) => one((g) => { scooter(g, 0.85, 0, c); scooter(g, -0.75, -1.05, c); scooter(g, -0.75, 1.05, c) }) },
  bomber: { make: (c) => fit(NEW.tanker(c), 0.58) }, corvette: { make: (c) => fit(NEW.plow(c), 0.62) },
  torpedo: { make: (c) => one((g) => { g.ink(c, { r: 0.3 }).at(-1.45, 0.75, 0, [0, 0, -Math.PI / 2], () => { g.lathe([[0.28, 0], [0.5, 0.2], [0.5, 1.9], [0.42, 2.4], [0.2, 2.85], [0, 2.95]], 16, { inks: [c, c, c, '#fffdf4', c, c].map((q) => ({ c: q, r: 0.3, d: 0 })) }) }); for (const a of [0, 1, 2, 3]) g.at(-1.2, 0.75, 0, [a * Math.PI / 2, 0, 0], () => g.with('#fffdf4', { d: 0 }, () => g.prism([[-0.35, 0.35], [0.5, 0.35], [-0.35, 1.0]], -0.05, 0.05, { bev: 0 }))) }) },
}
export const small = (kind, hue) => (PIECES[kind] ?? PIECES.corvette).make(hue)
