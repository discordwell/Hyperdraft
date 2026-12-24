// ships.js: every ship of Student Driver. Each builder returns a THREE.Group (class Ship) whose bow points down +X,
// whose left side (port) is -Z and right side (starboard) is +Z, standing on y = 0. One unit is about 85 metres.
//
//   const s = student(); scene.add(s); s.place(x, z, heading)
//   s.lamps({ head: 1, brake: 0, left: 1, right: 0 })     0 dark, 1 lit; anything between
//   s.gun('left', i, recoil, heat)                        both 0..1; s.count.left guns, 0 nearest the bow
//   s.muzzle('left', i, V, dir)                           where it fires from and to, in the world
//   s.damage({ left: 0..1, right, bow, power })           plates go one by one, the side burns black, the bumper hangs, the windows go dark
//   s.lean(roll, pitch)                                   the whole ship leans; roll > 0 heels to starboard
//   s.funnels, s.outline, s.parts                         smoke comes from here; its plan (polygons); what else moves
import * as T from 'three'
import { Geo, HUE, col, mix, rng, clamp, smooth, lerp, rect, round, ring, inset, paintMat, signMat, hazy, lampMat, many, unit, letters } from './kit.js'

const V3 = T.Vector3, X = (x, y, z) => new V3(x, y, z)
const SIDE = { left: -1, right: 1 }
const steel = { c: '#4b4a72', r: 0.42, m: 0.55, d: 0.6 }, chrome = { c: '#f1f4fb', r: 0.10, m: 1, d: 0 }, dark = { c: '#2c2547', r: 0.7, d: 0.5 }

// ---------------------------------------------------------------- guns: horns you can see
const gunGeo = {}
function horn(kind) {
  if (gunGeo[kind]) return gunGeo[kind]
  const g = new Geo(), hot = { c: '#ffe9a8', g: 7.5, r: 0.5, d: 0, t: -1 }, br = { c: HUE.brass, m: 0.95, r: 0.18, d: 0 }, st = { c: '#565583', m: 0.6, r: 0.36, d: 0 }
  g.at(0, 0, 0, [Math.PI / 2, 0, 0], () => {
    if (kind === 'horn') g.lathe([[0.2, -0.42], [0.2, 0.04], [0.135, 0.1], [0.125, 0.5], [0.17, 0.5], [0.17, 0.6], [0.125, 0.6], [0.135, 0.74], [0.18, 0.88], [0.285, 1.0], [0.285, 1.06], [0.235, 1.06], [0.11, 0.86], [0, 0.84]], 12, { inks: [st, st, st, br, br, br, st, br, br, br, br, { c: '#5b3a2f', r: 0.6, d: 0, g: 3.2, t: -1 }, hot] })
    if (kind === 'slim') g.lathe([[0.07, -0.2], [0.06, 0.62], [0.09, 0.74], [0.17, 0.84], [0.17, 0.87], [0.13, 0.87], [0.05, 0.72], [0, 0.72]], 10, { inks: [chrome, chrome, chrome, chrome, chrome, { c: '#5b3a4f', r: 0.6, d: 0, g: 3, t: -1 }, hot] })
    if (kind === 'stub') g.lathe([[0.24, -0.3], [0.24, 0.02], [0.16, 0.08], [0.16, 0.34], [0.21, 0.44], [0.3, 0.54], [0.3, 0.6], [0.24, 0.6], [0.13, 0.42], [0, 0.42]], 12, { inks: [st, st, st, st, br, br, br, { c: '#5b3a2f', r: 0.6, d: 0, g: 3.2, t: -1 }, hot] })
  })
  return gunGeo[kind] = g.bake({ ao: false })
}
let plateGeo
const plate = () => plateGeo ??= new Geo().ink('#ffffff', { r: 0.42, t: 1, d: 0.5 }).box(0, -0.5, 0, 1, 1, 1, { bev: 0.09, bb: 0.09 }).bake({ ao: false })

// a lamp's colour when dark and when lit
const LAMP = {
  head: [[0.85, 0.85, 0.8], [5.2, 4.7, 3.6]], brake: [[0.34, 0.015, 0.04], [8.5, 0.35, 0.6]], left: [[0.62, 0.30, 0.04], [7.5, 4.3, 0.5]], right: [[0.62, 0.30, 0.04], [7.5, 4.3, 0.5]],
  beacon: [[0.7, 0.4, 0.05], [7, 4.6, 0.8]], red: [[0.4, 0.02, 0.05], [8, 0.4, 0.7]], engine: [[0.12, 0.16, 0.3], [2.2, 3.4, 5.4]], home: [[0.5, 0.4, 0.3], [3, 2.2, 1.3]],
}
const up = X(0, 1, 0), fwd = X(1, 0, 0)

export class Ship extends T.Group {
  constructor(name, o) {
    super(); this.name = name; this.len = o.len; this.wid = o.wid; this.high = o.high ?? 3; this.mid = o.mid ?? 0; this.hue = o.hue ?? HUE.plum
    this.sway = new T.Group(); this.add(this.sway); this.parts = o.parts ?? {}; this.funnels = o.funnels ?? []; this.outline = o.outline
    this.state = { head: 0, brake: 0, left: 0, right: 0, beacon: 0, red: 0, engine: 0.5, home: 1 }
    this.body = many(o.body.isBufferGeometry ? o.body : o.body.bake(o.bake), 1); this.body.name = 'body'; this.bodies = [this.body]; this.sway.add(this.body)
    for (const k in this.parts) if (!this.parts[k].parent) this.sway.add(this.parts[k])
    this.guns = []; this.sets = []; this.count = { left: 0, right: 0, front: 0, back: 0 }
    this.addGuns(this.sway, o.guns ?? [], o.gunKind)
    this.plates = []; this.addPlates(this.sway, o.plates ?? [])
    this.lampSets = []; this.addLamps(this.sway, o.lamps ?? [])
    this.lamps({})
  }
  addGuns(parent, list, kind = 'horn') {
    if (!list.length) return
    const m = many(horn(kind), list.length); m.name = 'guns'; parent.add(m)
    list.forEach((q, i) => { const side = q.side === 0 ? 'front' : q.side === 2 ? 'back' : q.side < 0 ? 'left' : 'right', G = { m, i, side, n: this.count[side]++, p: X(q.x, q.y, q.z), q: new T.Quaternion().setFromEuler(new T.Euler(0, (q.side === 0 ? Math.PI / 2 : q.side === 2 ? -Math.PI / 2 : q.side < 0 ? Math.PI : 0) + (q.yaw ?? 0), 0)), s: q.s ?? 1, parent }; this.guns.push(G); this.setGun(G, 0, 0) })
    return m
  }
  /** other horns than the ones she was built with. side: -1 left, 1 right, 0 the front, 2 the back */
  refit(list, kind) { for (const m of new Set(this.guns.map((g) => g.m))) m.parent.remove(m); this.guns = []; this.count = { left: 0, right: 0, front: 0, back: 0 }; this.addGuns(this.sway, list, kind); return this }
  /** out: 0 folded against the hull, 1 as she carries it */
  setGun(G, recoil, heat, out = 1) {
    const M = new T.Matrix4().compose(G.p.clone().add(X(0, 0, -0.42 * recoil * G.s).applyQuaternion(G.q)), G.q, X(G.s, G.s, G.s).multiplyScalar(0.42 + 0.58 * out))
    G.m.setMatrixAt(G.i, M); G.m.instanceMatrix.needsUpdate = true; G.m.state.setX(G.i, 1 - clamp(heat)); G.m.state.needsUpdate = true
  }
  find(side, i) { return this.guns.find((g) => g.side === side && g.n === i) }
  gun(side, i, recoil = 0, heat = 0) { const g = this.find(side, i); if (g) this.setGun(g, recoil, heat) }
  muzzle(side, i, out = X(), dir = X()) {
    const g = this.find(side, i); this.updateWorldMatrix(true, true); const w = g.parent.matrixWorld
    dir.set(0, 0, 1).applyQuaternion(g.q).transformDirection(w); return out.copy(X(0, 0, 1.0 * g.s).applyQuaternion(g.q).add(g.p)).applyMatrix4(w)
  }
  addPlates(parent, list) {
    if (!list.length) return
    const m = many(plate(), list.length); m.name = 'plates'; parent.add(m)
    list.forEach((q, i) => { const P = { m, i, side: q.side < 0 ? 'left' : 'right', p: X(q.x, q.y, q.z), s: X(q.w, q.h, q.d ?? 0.14), e: new T.Euler(q.rx ?? 0, q.ry ?? 0, 0), c: col(q.c), parent, gone: 0 }; this.plates.push(P); m.setColorAt(i, P.c); this.setPlate(P, 0) })
  }
  /** k: 0 bolted on, 0.5 hanging by a bolt, 1 gone */
  setPlate(P, k) {
    P.gone = k; const s = P.side === 'left' ? -1 : 1, h = smooth(0, 0.5, k), M = new T.Matrix4()
    if (k >= 1) M.makeScale(0, 0, 0)
    else M.compose(P.p.clone().add(X(h * 0.10, -h * 0.16, h * 0.10 * s)), new T.Quaternion().setFromEuler(new T.Euler(P.e.x + h * 0.35 * s, P.e.y, h * 0.42)), P.s)
    P.m.setMatrixAt(P.i, M); P.m.instanceMatrix.needsUpdate = true
  }
  addLamps(parent, list) {
    for (const shape of ['dome', 'bar']) {
      const l = list.filter((q) => (q.shape ?? 'dome') === shape); if (!l.length) continue
      const m = new T.InstancedMesh(unit(shape), lampMat(), l.length); m.name = 'lamps'; m.frustumCulled = false; parent.add(m)
      l.forEach((q, i) => { const d = X(...(q.dir ?? [1, 0, 0])).normalize(), s = Array.isArray(q.r) ? q.r : [q.r, q.r, q.r]; m.setMatrixAt(i, new T.Matrix4().compose(X(...q.p), new T.Quaternion().setFromUnitVectors(fwd, d), X(...s))); m.setColorAt(i, col('#000000')) })
      this.lampSets.push({ m, l, parent })
    }
  }
  /** kinds: head, brake, left, right, beacon, red, engine, home */
  lamps(s) {
    Object.assign(this.state, s); const c = new T.Color()
    for (const { m, l } of this.lampSets) { l.forEach((q, i) => { const [a, b] = LAMP[q.kind], k = this.state[q.kind] ?? 0; m.setColorAt(i, c.setRGB(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k))) }); m.instanceColor.needsUpdate = true }
    return this
  }
  /** where the lamps of one kind are, in the world */
  lampAt(kind) { const r = []; this.updateWorldMatrix(true, true); for (const { l, parent } of this.lampSets) for (const q of l) if (q.kind === kind) r.push(X(...q.p).applyMatrix4(parent.matrixWorld)); return r }
  place(x, z, a = 0) { this.position.set(x, 0, z); this.rotation.y = -a; return this }
  get heading() { return -this.rotation.y }
  lean(roll = 0, pitch = 0) { this.sway.rotation.set(roll, 0, pitch); this.sway.position.y = Math.abs(roll) * this.wid * 0.18; return this }
  damage({ left = this.hurt?.left ?? 0, right = this.hurt?.right ?? 0, bow = this.hurt?.bow ?? 0, power = this.hurt?.power ?? 0 } = {}) {
    this.hurt = { left, right, bow, power }
    for (const s of ['left', 'right']) { const l = this.plates.filter((p) => p.side === s), h = this.hurt[s], r = rng(l.length * 7 + (s === 'left' ? 1 : 2)); const order = l.map((p) => [r(), p]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); order.forEach((p, i) => this.setPlate(p, clamp(h * (l.length + 0.5) - i) >= 1 ? 1 : clamp(h * (l.length + 0.5) - i) * 0.6)) }
    for (const b of this.bodies) { b.state.setXYZW(0, power, left, right, 1); b.state.needsUpdate = true }
    const f = this.parts.bumper; if (f) { f.rotation.set(-bow * 0.42, bow * 0.5, bow * 0.16) }
    return this
  }
  /** white for a blink when it is hit: k 0..1 */
  blink(k) { for (const b of this.bodies) { b.state.setW(0, 1 - 0.35 * k); b.state.needsUpdate = true } }
}

// ---------------------------------------------------------------- people-sized things
const CLOTH = ['#ff8fb4', '#fff4dd', '#7fd6d0', '#ffd44a', '#ff5a6c', '#9db4ff', '#ffffff', '#b8f0a8']
export function laundry(g, a, b, r, n = 9) {
  const sag = (k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.sin(k * Math.PI) * 0.12, lerp(a[2], b[2], k)], ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0])
  g.with('#efeaff', { d: 0 }, () => { for (let i = 0; i < 6; i++) g.bar(sag(i / 6), sag((i + 1) / 6), 0.012, 3) })
  for (let i = 0; i < n; i++) { const p = sag((i + 0.7) / (n + 0.4)), w = 0.1 + r() * 0.12, h = 0.13 + r() * 0.17; g.with(CLOTH[Math.floor(r() * CLOTH.length)], { d: 0, r: 0.9 }, () => g.at(p[0], p[1] - h, p[2], [r() * 0.3 - 0.15, ry, 0], () => g.box(0, 0, 0, w, h, 0.02, { bev: 0 }))) }
}
const person = (g, x, y, z, r) => { g.with(CLOTH[Math.floor(r() * CLOTH.length)], { d: 0, r: 0.8 }, () => g.box(x, y, z, 0.04, 0.07, 0.04, { bev: 0 })); g.with(['#ffd9bd', '#c98f6b', '#7a4f3c'][Math.floor(r() * 3)], { d: 0 }, () => g.box(x, y + 0.07, z, 0.034, 0.034, 0.034, { bev: 0 })) }
export const crowd = (g, n, x0, x1, z0, z1, y, r) => { for (let i = 0; i < n; i++) person(g, lerp(x0, x1, r()), y, lerp(z0, z1, r()), r) }
/** a few tiny houses with pitched roofs: nothing says how big a deck is like a street on it */
const ROOF = ['#e2607a', '#5b78d8', '#43a08a', '#ffc95a', '#9a74cc', '#ff9db4'], WALL = ['#fff4e2', '#ffe3ea', '#e6f3ff', '#fff0c8', '#eae2ff']
export function house(g, x, y, z, r, k = 1, turn = 0, lite = false) {
  const w = (0.2 + r() * 0.12) * k, d = (0.17 + r() * 0.06) * k, h = (0.13 + r() * 0.12) * k, c = ROOF[Math.floor(r() * ROOF.length)]
  g.at(x, y, z, turn, () => {
    g.with(WALL[Math.floor(r() * WALL.length)], { d: 0, r: 0.7 }, () => g.box(0, 0, 0, w, h, d, { bev: 0 }))
    g.with(c, { d: 0, r: 0.7 }, () => { const X0 = w / 2 + 0.02 * k, Z0 = d / 2 + 0.025 * k, t = h + 0.1 * k; g.face([[-X0, h - 0.01, Z0], [X0, h - 0.01, Z0], [X0, t, 0], [-X0, t, 0]], [0, 1, 1]); g.face([[-X0, h - 0.01, -Z0], [X0, h - 0.01, -Z0], [X0, t, 0], [-X0, t, 0]], [0, 1, -1]) })
    g.with(WALL[1], { d: 0, r: 0.7 }, () => { for (const s of [-1, 1]) g.tri([s * w / 2, h, d / 2], [s * w / 2, h, -d / 2], [s * w / 2, h + 0.085 * k, 0], [s, 0, 0]) })
    for (const s of lite ? [1] : [-1, 1]) g.windows([-w / 2, h * 0.3, s * d / 2], [w, 0, 0], [0, h * 0.5, 0], [0, 0, s], 2, 1, { rand: r, size: [0.042 * k, 0.05 * k], lit: 0.75 })
    if (r() < (lite ? 0 : 0.5)) g.with('#a06a7a', { d: 0 }, () => g.box(w * 0.25, h, d * 0.15, 0.035 * k, 0.15 * k, 0.035 * k, { bev: 0 }))
  })
}
export const tree = (g, x, y, z, r, k = 1, lite = false) => g.at(x, y, z, () => { if (!lite) g.with('#7a5570', { d: 0 }, () => g.bar([0, 0, 0], [0, 0.08 * k, 0], 0.014 * k, 3)); g.with(['#4fb878', '#7ccf6a', '#3a9f7a', '#ff9dbd'][Math.floor(r() * 4)], { d: 0, r: 0.9 }, () => lite ? g.lathe([[0.075 * k, 0.03 * k], [0.06 * k, 0.15 * k], [0, 0.23 * k]], 5) : g.lathe([[0, 0.05 * k], [0.07 * k, 0.09 * k], [0.06 * k, 0.17 * k], [0, 0.23 * k]], 6)) })
export function village(g, x0, x1, z0, z1, y, n, r, k = 1) { for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + 0.3 + r() * 0.4) / n), z = lerp(z0, z1, r()); if (r() < 0.8) house(g, x, y, z, r, k, r() < 0.5 ? 0 : 1.5708); else tree(g, x, y, z, r, k) } }
function boat(g, x, y, z, c = '#fff4e0', cover = '#e2304a') {
  g.at(x, y, z, () => { g.with(c, { d: 0, r: 0.4 }, () => g.prism([[0.3, 0], [0.18, 0.1], [-0.26, 0.1], [-0.26, -0.1], [0.18, -0.1]], 0, 0.13, { bb: 0.06, bev: 0.015 })); g.with(cover, { d: 0, r: 0.8 }, () => g.prism([[0.24, 0], [0.14, 0.075], [-0.22, 0.075], [-0.22, -0.075], [0.14, -0.075]], 0.12, 0.18, { bev: 0.05 })) })
}
export function funnel(g, x, y, z, r, h, { rake = 0.16, c = HUE.cream, band = HUE.stop, cap = '#3a2f55' } = {}) {
  g.at(x, y, z, [0, 0, rake], () => g.with(c, { d: 0.7, r: 0.4 }, () => g.lathe([[r * 1.18, 0], [r * 1.18, 0.12], [r, 0.18], [r, h * 0.55], [r * 1.05, h * 0.55], [r * 1.05, h * 0.8], [r, h * 0.8], [r, h * 0.93], [r * 1.14, h * 0.95], [r * 1.14, h], [r * 0.86, h], [r * 0.8, h * 0.7], [0, h * 0.7]], 18, { inks: [{}, {}, {}, { c: band }, { c: band }, { c: band }, { c: cap }, { c: cap }, { c: cap }, { c: cap }, { c: '#20183a' }, { c: '#20183a' }] })))
  return X(x - Math.sin(rake) * h, y + Math.cos(rake) * h, z)
}
/** an engine like a tyre: thick, dark, a white wall and a chrome hub, looking aft */
export function tyre(g, x, y, z, r, l, o = {}) {
  const rub = { c: '#3b3358', r: 0.62, d: 0.4 }, wall = { c: '#fffaf0', r: 0.5, d: 0 }
  g.at(x, y, z, [0, 0, Math.PI / 2], () => g.lathe([[r * 0.75, -0.02], [r * 0.93, 0.03], [r, 0.14], [r, l * 0.62], [r * 1.0, l * 0.62], [r, l * 0.76], [r, l * 0.9], [r * 0.93, l * 0.98], [r * 0.86, l], [r * 0.62, l], [r * 0.56, l * 0.95], [r * 0.5, l * 0.99], [r * 0.3, l * 0.9], [0, l * 0.9]], o.seg ?? 20, { inks: [rub, rub, rub, rub, wall, rub, rub, rub, wall, rub, chrome, chrome, dark] }))
}
const lampRing = (g, x, y, z, r) => g.at(x, y, z, [0, 0, -Math.PI / 2], () => g.with(chrome.c, chrome, () => g.lathe([[r * 1.0, -0.14], [r * 1.28, -0.1], [r * 1.28, 0.05], [r * 1.02, 0.08], [r * 0.98, 0.0], [0, 0]], 16)))
function mast(g, x, y, z, h, o = {}) {
  g.with('#f6f0ff', { d: 0, r: 0.5 }, () => { g.bar([x, y, z], [x, y + h, z], 0.045, 6); for (const [k, w] of o.arms ?? [[0.72, 0.8], [0.88, 0.45]]) g.bar([x, y + h * k, z - w], [x, y + h * k, z + w], 0.025, 4); g.bar([x, y + h, z], [x, y + h + 0.3, z], 0.015, 3) })
  g.with('#cfc6ee', { d: 0 }, () => { for (const s of [-1, 1]) g.bar([x, y + h * 0.9, z], [x - 0.8, y, z + s * 0.9], 0.009, 3) })
}
const mirrors = (g, x, y, z, s, c, k = 1) => g.with('#f6f0ff', { d: 0 }, () => { g.bar([x - 0.1 * k, y - 0.15 * k, z], [x, y + 0.05 * k, z + s * 0.62 * k], 0.045 * k, 5); g.bar([x - 0.1 * k, y + 0.18 * k, z], [x, y + 0.1 * k, z + s * 0.62 * k], 0.03 * k, 5); g.with(c, { d: 0, r: 0.3 }, () => g.box(x + 0.02 * k, y - 0.17 * k, z + s * 0.78 * k, 0.16 * k, 0.46 * k, 0.4 * k, { bev: 0.05 * k, bb: 0.05 * k })); g.with(chrome.c, chrome, () => g.box(x - 0.075 * k, y - 0.12 * k, z + s * 0.78 * k, 0.03, 0.36 * k, 0.31 * k, { bev: 0 })) })
export const part = (geo) => { const m = many(geo, 1); return m }
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t }

// ---------------------------------------------------------------- you: an old warship, a roof sign, someone else's garage door
export function student({ hull = '#118a66', deck = '#86d4b2', top = '#fbe9cf', sign = ['STUDENT', 'DRIVER'], door = true } = {}) {
  const g = new Geo(), r = rng(11), L = 9.8, light = '#2ab586', D = 1.95 // D: the deck
  const plan = [[4.75, -1.0], [4.75, 1.0], [4.05, 1.64], [2.2, 1.8], [-3.9, 1.8], [-4.7, 1.3], [-4.7, -1.3], [-3.9, -1.8], [2.2, -1.8], [4.05, -1.64]]
  g.ink('#43305f', { r: 0.7 }).prism(inset(plan, 0.24), 0.08, 0.5, { bb: 0.2, bev: 0 })
  g.ink('#2f2350', { r: 0.8 }).prism(inset(plan, 0.16), 0.45, 1.3, { bev: 0 }) // what shows where a plate is gone: ribs and cabins
  g.with('#8a6aac', { r: 0.6, d: 0 }, () => { for (let i = 0; i < 15; i++) g.sides((s) => g.box(-3.7 + i * 0.44, 0.45, s * 1.67, 0.07, 0.8, 0.06, { bev: 0 })) })
  for (const s of [-1, 1]) g.windows([-3.7, 0.55, s * 1.645], [6.4, 0, 0], [0, 0.62, 0], [0, 0, s], 30, 4, { rand: r, lit: 0.45, warm: ['#ff9db0', '#ffd9a0', '#ffe9b0'] })
  g.ink(hull, { r: 0.32 }).prism(plan, 1.26, D, { bev: 0.1, bb: 0.04, top: { c: deck, r: 0.62 }, edge: { c: top, r: 0.35, d: 0 } })
  g.prism([[4.82, -1.06], [4.82, 1.06], [4.1, 1.7], [3.46, 1.75], [3.46, -1.75], [4.1, -1.7]], 0.34, 1.3, { bev: 0, bb: 0.12 })
  g.prism([[-3.6, -1.82], [-3.6, 1.82], [-3.95, 1.84], [-4.78, 1.34], [-4.78, -1.34], [-3.95, -1.84]], 0.28, 1.3, { bev: 0, bb: 0.12 })
  g.with(HUE.brass, { m: 0.9, r: 0.22, d: 0 }, () => { for (const s of [-1, 1]) g.bar([-3.9, 1.3, s * 1.83], [2.3, 1.3, s * 1.83], 0.04, 4) })
  for (const s of [-1, 1]) g.windows([2.45, 1.45, s * 1.79], [1.5, 0, s * -0.12], [0, 0.3, 0], [0, 0, s], 11, 2, { rand: r })
  const guns = [], N = 6
  for (const s of [-1, 1]) { g.with('#241a40', { d: 0, r: 0.9 }, () => g.box(-0.75, 1.38, s * 1.785, 5.9, 0.4, 0.06, { bev: 0 })); for (let i = 0; i < N; i++) { const x = 1.75 - i * 0.98; guns.push({ side: s, x, y: 1.57, z: s * 1.74, s: 1.12 }); g.with(light, { r: 0.35, d: 0 }, () => g.at(x, 1.82, s * 1.84, [s * -0.7, 0, 0], () => g.box(0, 0, 0, 0.62, 0.05, 0.34))) } }
  g.with('#c9546a', { r: 0.75 }, () => g.at(3.35, 0.5, 1.77, [0, 0.12, 0], () => g.box(0, 0, 0, 1.0, 0.78, 0.12))); g.with('#a99fce', { r: 0.8 }, () => g.box(-3.1, D, -1.1, 1.1, 0.03, 0.8))
  g.with('#66c09a', { r: 0.6, d: 0 }, () => { g.box(3.3, D, 0, 1.0, 0.06, 1.7); g.box(-3.55, D, 0.3, 1.2, 0.05, 1.8) })
  g.with(top, { r: 0.5, d: 0.6 }, () => { g.tube(3.85, D, -0.95, 0.13, 0.2, { k: 0.8 }); g.tube(3.85, D, 0.95, 0.13, 0.2, { k: 0.8 }) })
  g.with('#f4efff', { d: 0 }, () => g.rail(inset(plan, 0.1), D, 0.1, 0.42, true))
  // a street along each side of the deck, then the big house, three storeys, then the bridge with a windscreen like a car's
  for (const s of [-1, 1]) { village(g, -2.2, 2.1, s * 1.46, s * 1.56, D, 11, r); village(g, 2.6, 3.6, s * 1.1, s * 1.35, D, 3, r) }
  const b1 = round(-2.65, 2.35, -1.2, 1.2, 0.34, 2), b2 = round(-1.1, 2.1, -1.0, 1.0, 0.3, 2)
  g.ink(top, { r: 0.42 }).prism(b1, D, D + 0.62, { bev: 0.06, top: { c: '#f3d3bd', r: 0.6 } }); g.lights(-2.3, 2.0, -1.2, 1.2, D + 0.08, 3, r, { rowH: 0.155 })
  g.ink(light, { r: 0.34 }).prism(b2, D + 0.62, D + 1.12, { bev: 0.06, top: { c: top } }); g.lights(-0.8, 1.8, -1.0, 1.0, D + 0.67, 3, r, { rowH: 0.135 })
  const y = D + 1.12
  g.ink(top, { r: 0.36, d: 0.5 }).prism([[1.98, -1.28], [1.98, 1.28], [0.15, 1.28], [0.15, -1.28]], y, y + 0.68, { bev: 0.1, topOut: [[1.55, -1.14], [1.55, 1.14], [0.25, 1.14], [0.25, -1.14]], edge: { c: '#ffffff', d: 0 } })
  g.ink('#7fb4ff', { r: 0.06, m: 0.3, d: 0, g: 0.45 }).face([[1.945, y + 0.14, -1.08], [1.945, y + 0.14, 1.08], [1.66, y + 0.58, 1.0], [1.66, y + 0.58, -1.0]], [1, 0.4, 0])
  for (const s of [-1, 1]) g.face([[1.66, y + 0.16, s * 1.282], [0.45, y + 0.16, s * 1.282], [0.45, y + 0.55, s * 1.185], [1.4, y + 0.55, s * 1.185]], [0, 0.2, s])
  g.ink(top, { d: 0 }).box(1.82, y + 0.1, 0, 0.1, 0.5, 0.07, { bev: 0 })
  g.with('#2c2547', { d: 0 }, () => { g.bar([2.0, y + 0.12, -0.5], [1.78, y + 0.46, -0.15], 0.018, 3); g.bar([2.0, y + 0.12, 0.45], [1.78, y + 0.46, 0.8], 0.018, 3) })
  g.sides((s) => mirrors(g, 1.35, y + 0.34, s * 1.2, s, light, 1.2))
  g.with('#43305f', { d: 0, m: 0.4 }, () => { for (const x of [-0.5, 1.4]) for (const z of [-0.3, 0.3]) g.bar([x, y + 0.6, z], [x, y + 1.0, z * 0.7], 0.045, 4) })
  const funnels = [funnel(g, -0.98, D + 1.1, 0, 0.42, 1.5, { band: HUE.stop }), funnel(g, -2.04, D + 0.6, 0, 0.42, 1.8, { band: HUE.stop })]
  g.sides((s) => { for (let i = 0; i < 4; i++) boat(g, -0.35 - i * 0.52, D + 0.62, s * 1.08, '#fff4e0', i % 2 ? '#ffc31f' : '#e2304a') })
  mast(g, -2.78, D + 0.6, 0, 1.9); laundry(g, [-2.83, D + 1.6, 0.05], [-4.35, D + 0.85, 0.75], r, 11); laundry(g, [-2.83, D + 1.5, -0.05], [-4.35, D + 0.8, -0.85], r, 10)
  g.with('#f6f0ff', { d: 0 }, () => { g.bar([-4.35, D, 0.75], [-4.35, D + 0.9, 0.75], 0.03, 5); g.bar([-4.35, D, -0.85], [-4.35, D + 0.85, -0.85], 0.03, 5) })
  for (let i = 0; i < 6; i++) { g.with('#7a5570', { d: 0, r: 0.9 }, () => g.box(-4.05 + i * 0.16, D + 0.05, 0.95, 0.1, 0.05, 0.75, { bev: 0 })); for (let j = 0; j < 8; j++) g.with(['#4fb85a', '#7fd65a', '#ff6a7a', '#ffd44a'][Math.floor(r() * 4)], { d: 0, r: 0.9 }, () => g.box(-4.05 + i * 0.16, D + 0.1, 0.62 + j * 0.095, 0.07, 0.03 + r() * 0.07, 0.06, { bev: 0 })) }
  g.with('#a99fce', { r: 0.4, d: 0.6 }, () => { g.tube(-3.2, D, -0.3, 0.28, 0.7, { seg: 14 }); g.at(-3.2, D + 0.7, -0.3, () => g.lathe([[0.32, 0], [0, 0.22]], 14)) })
  crowd(g, 22, -4.2, -2.9, -1.2, 0.5, D, r); crowd(g, 18, 2.6, 4.2, -0.8, 0.8, D + 0.06, r); crowd(g, 6, 0.4, 1.4, -0.9, 0.9, y + 0.68, r)
  g.sides((s) => tyre(g, -4.45, 0.92, s * 0.76, 0.7, 1.0)); g.with('#cfd3e6', { m: 0.8, r: 0.25, d: 0 }, () => { for (const z of [-1.58, 1.58]) g.at(-4.35, 0.5, z, [0, 0, Math.PI / 2], () => g.lathe([[0.11, 0], [0.11, 0.8], [0.14, 0.8], [0.14, 0.88], [0.09, 0.88], [0.09, 0.4]], 10)) })
  g.sides((s) => { lampRing(g, 4.8, 1.5, s * 0.92, 0.32); lampRing(g, 4.5, 1.55, s * 1.44, 0.14) })
  const B = new Geo().ink(chrome.c, chrome); B.prism([[0.0, 0], [0.26, 0.1], [0.36, 0.6], [0.36, 3.1], [0.26, 3.6], [0.0, 3.7], [-0.12, 3.5], [-0.02, 3.0], [-0.02, 0.7], [-0.12, 0.2]], 0, 0.56, { bev: 0.17, bb: 0.17 }); for (const z of [1.05, 2.65]) B.box(0.24, -0.1, z, 0.38, 0.82, 0.28, { bev: 0.12, bb: 0.1 })
  const bumper = new T.Group(); bumper.add(part(B.bake({ maxEdge: 0 }))); bumper.position.set(4.88, 0.36, -1.85)
  const R = new Geo().ink(chrome.c, chrome); R.box(-4.95, 0.2, 0, 0.24, 0.32, 3.0, { bev: 0.1, bb: 0.1 }); const rear = part(R.bake({ maxEdge: 0 }))
  const parts = { bumper, rear }
  if (door) { // white, four panels, a row of panes, a handle, a hoop; some of the wall came along
    const W = 1.95, dr = new Geo(); dr.ink('#fbf6ff', { r: 0.4, d: 0.35 }).box(0, 0, 0, 0.12, 1.75, W, { bev: 0.03 })
    for (let i = 0; i < 4; i++) { dr.with('#a89bd0', { d: 0 }, () => dr.box(0.055, 0.02 + i * 0.43, 0, 0.03, 0.035, W - 0.04, { bev: 0 })); if (i < 3) for (let j = 0; j < 3; j++) dr.with('#ffffff', { d: 0, r: 0.35 }, () => dr.box(0.075, 0.11 + i * 0.43, -0.61 + j * 0.61, 0.05, 0.28, 0.48, { bev: 0.025, bb: 0.02 })) }
    for (let j = 0; j < 3; j++) dr.with('#ffe7a6', { d: 0, g: 1.4, r: 0.2 }, () => dr.box(0.075, 1.4, -0.61 + j * 0.61, 0.03, 0.26, 0.46, { bev: 0 }))
    dr.with('#43305f', { d: 0 }, () => dr.box(0.1, 0.32, 0, 0.08, 0.06, 0.34)); dr.with('#d9627c', { r: 0.8 }, () => { for (const [q, w] of [[0, 0.24], [0.25, 0.14], [0.5, 0.34], [0.75, 0.18], [1.0, 0.4], [1.25, 0.22], [1.5, 0.3]]) dr.box(-0.02, q, -W / 2 - w / 2, 0.2, 0.235, w, { bev: 0.02 }) })
    dr.with('#ffffff', { d: 0 }, () => dr.box(0.02, 1.77, 0.1, 0.06, 0.58, 0.84, { bev: 0.02 })); dr.with(HUE.stop, { d: 0 }, () => { dr.box(0.055, 1.88, 0.1, 0.02, 0.26, 0.34, { bev: 0 }); dr.at(0.28, 1.9, 0.1, () => dr.lathe([[0.19, 0], [0.22, 0.02], [0.19, 0.04], [0.16, 0.02], [0.19, 0]], 14)) })
    const d = part(dr.bake({ maxEdge: 0 })); d.position.set(5.52, 0.95, -0.42); d.rotation.set(0.12, 0.1, 0.60, 'YZX'); parts.door = d
  }
  const tex = canvas(1024, 512, (x, w, h) => { x.fillStyle = '#ffcf24'; x.fillRect(0, 0, w, h); x.strokeStyle = '#43305f'; x.lineWidth = 20; x.strokeRect(24, 24, w - 48, h - 48); letters(x, sign[0], w / 2, h * 0.30, 160, { weight: 0.21, wide: 0.75 }); letters(x, sign[1], w / 2, h * 0.70, 160, { weight: 0.21, wide: 0.90 }) })
  const sg = new T.Group(), sm = signMat(tex); for (const s of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(2.9, 1.42), sm); m.position.set(0, 0.64, s * 0.32); m.rotation.set(-0.42, s > 0 ? 0 : Math.PI, 0, 'YXZ'); m.castShadow = true; sg.add(m) }
  const E = new Geo().ink('#ffcf24', { d: 0, r: 0.4 }); for (const s of [-1, 1]) E.face([[s * 1.45, 0, -0.6], [s * 1.45, 0, 0.6], [s * 1.45, 1.29, 0.04], [s * 1.45, 1.29, -0.04]], [s, 0, 0]); E.with('#43305f', { d: 0 }, () => E.box(0, 1.25, 0, 2.94, 0.08, 0.14, { bev: 0.02 })); sg.add(part(E.bake({ ao: false }))); sg.position.set(1.0, y + 0.86, 0); parts.sign = sg
  const plates = []; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) plates.push({ side: s, x: 2.95 - i * 0.97, y: 0.86, z: s * 1.8, w: 0.93, h: 0.8, d: 0.2, c: i === 2 && s > 0 ? '#ffc31f' : i === 5 && s < 0 ? '#c9546a' : i === 4 && s > 0 ? '#b9aede' : [hull, light, '#169a72'][i % 3] })
  const lamps = [], P = (kind, p, r, dir, shape) => lamps.push({ kind, p, r, dir, shape })
  for (const s of [-1, 1]) { const k = s < 0 ? 'left' : 'right'; P('head', [4.82, 1.5, s * 0.92], 0.31); P(k, [4.55, 1.55, s * 1.44], 0.18, [1, 0, s * 0.6]); P(k, [-4.62, 1.62, s * 1.36], 0.2, [-1, 0, s * 0.5]); P('brake', [-4.72, 1.62, s * 0.95], 0.22, [-1, 0, 0]); P('engine', [-5.38, 0.92, s * 0.76], 0.28, [-1, 0, 0]); P(k, [1.45, y + 0.5, s * 2.42], [0.1, 0.1, 0.1], [0, 0, s]) }
  P('brake', [-4.73, 1.84, 0], [0.08, 0.1, 0.8], [1, 0, 0], 'bar')
  return new Ship('student', { len: L, wid: 3.6, high: 5.2, body: g, guns, plates, lamps, parts, funnels, outline: [[[5.3, -1.7], [5.3, 1.7], [4.2, 1.85], [2.2, 1.95], [-3.9, 1.95], [-5.3, 1.35], [-5.3, -1.35], [-3.9, -1.95], [2.2, -1.95], [4.2, -1.85]]], hue: hull })
}

// ---------------------------------------------------------------- Tailgater: a hammerhead, a low wedge behind a bumper wider than itself
export function tailgater({ hull = '#e02f49', deck = '#f0566a' } = {}) {
  const g = new Geo(), r = rng(21), c2 = '#a81f45', D = 1.0
  const plan = [[1.9, -1.35], [1.9, 1.35], [-0.6, 1.2], [-2.5, 0.82], [-2.5, -0.82], [-0.6, -1.2]]
  g.ink('#43305f', { r: 0.7 }).prism(inset(plan, 0.16), 0.08, 0.4, { bb: 0.14, bev: 0 })
  g.ink('#2f2350', { r: 0.8 }).prism(inset(plan, 0.1), 0.36, 0.8, { bev: 0 }); for (const s of [-1, 1]) g.windows([-0.5, 0.42, s * 1.12], [2.2, 0, 0], [0, 0.3, 0], [0, 0, s], 16, 2, { rand: r, lit: 0.5, warm: ['#ff9db0', '#ffe9b0'] })
  // the wedge: low at the bow, high at the stern
  const h = (x) => lerp(1.62, 0.92, clamp((x + 2.5) / 4.4)), top = inset(plan, 0.12), n = plan.length
  g.ink(hull, { r: 0.26 }); plan.forEach((p, i) => { const q = plan[(i + 1) % n], a = top[i], b = top[(i + 1) % n], o = [q[1] - p[1], 0, -(q[0] - p[0])]; g.face([[p[0], 0.74, p[1]], [q[0], 0.74, q[1]], [q[0], h(q[0]) - 0.1, q[1]], [p[0], h(p[0]) - 0.1, p[1]]], o); g.with('#ff8a98', { d: 0, r: 0.3 }, () => g.face([[p[0], h(p[0]) - 0.1, p[1]], [q[0], h(q[0]) - 0.1, q[1]], [b[0], h(b[0]), b[1]], [a[0], h(a[0]), a[1]]], [o[0], Math.hypot(o[0], o[2]), o[2]])) })
  g.with(deck, { r: 0.4 }, () => g.face(top.map((p) => [p[0], h(p[0]), p[1]]), [0, 1, 0]))
  g.with('#fff4e2', { d: 0, r: 0.4 }, () => { for (const z of [-0.34, 0.34]) g.face([[1.75, h(1.75) + 0.012, z - 0.13], [1.75, h(1.75) + 0.012, z + 0.13], [-2.3, h(-2.3) + 0.012, z + 0.13], [-2.3, h(-2.3) + 0.012, z - 0.13]], [0, 1, 0]) })
  // a slit of a bridge, a scoop, a wing across the stern
  g.ink(c2, { r: 0.3 }).prism([[0.55, -0.78], [0.55, 0.78], [-1.0, 0.7], [-1.0, -0.7]], 1.1, 1.92, { bev: 0.08, topOut: [[-0.05, -0.55], [-0.05, 0.55], [-0.9, 0.5], [-0.9, -0.5]] }); g.ink('#ffd9a0', { r: 0.1, d: 0, g: 1.5 }).face([[0.47, 1.36, -0.66], [0.47, 1.36, 0.66], [0.22, 1.62, 0.6], [0.22, 1.62, -0.6]], [1, 0.6, 0])
  g.ink(chrome.c, chrome); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.at(0.9 - i * 0.26, 1.02 + i * 0.05, s * 0.98, [s * 0.75, 0, 0], () => g.tube(0, 0, 0, 0.085, 0.42, { seg: 8, k: 1.15 }))
  g.ink('#43305f', { d: 0 }); g.sides((s) => g.box(-2.25, 1.35, s * 0.6, 0.28, 0.75, 0.08)); g.ink(hull, { r: 0.28 }).box(-2.3, 2.05, 0, 0.7, 0.13, 3.0, { bev: 0.04 }); g.with('#fff4e2', { d: 0 }, () => g.sides((s) => g.box(-2.3, 1.9, s * 1.5, 0.72, 0.42, 0.07)))
  village(g, -1.9, -1.2, -0.5, 0.5, h(-1.6) - 0.02, 5, r, 0.9); crowd(g, 7, -2.3, -1.2, -0.7, 0.7, h(-1.8), r); g.lights(-0.88, 0, -0.66, 0.66, 1.2, 1, r)
  g.sides((s) => tyre(g, -2.2, 0.72, s * 0.52, 0.44, 0.7, { seg: 16 }))
  const B = new Geo().ink(chrome.c, chrome); B.prism([[-0.25, 0], [0.12, 0.05], [0.5, 0.6], [0.6, 1.4], [0.6, 2.6], [0.5, 3.4], [0.12, 3.95], [-0.25, 4.0]], 0, 0.95, { bev: 0.28, bb: 0.24 }); B.with('#2c2547', { d: 0, r: 0.5 }, () => B.box(0.56, 0.36, 2, 0.12, 0.2, 2.5, { bev: 0.02 })); for (let i = 0; i < 9; i++) B.box(0.6, 0.33, 0.95 + i * 0.262, 0.1, 0.26, 0.11, { bev: 0.03 })
  const bumper = new T.Group(); bumper.add(part(B.bake({ maxEdge: 0 }))); bumper.position.set(2.0, 0.18, -2)
  const lamps = [], P = (kind, p, r, dir, shape) => lamps.push({ kind, p, r, dir, shape })
  for (const s of [-1, 1]) { const k = s < 0 ? 'left' : 'right'; lampRing(g, 2.02, 1.3, s * 0.95, 0.24); P('head', [2.04, 1.3, s * 0.95], 0.25, [1, -0.1, 0]); P(k, [2.32, 1.16, s * 1.62], [0.14, 0.16, 0.2], [0.4, 1, 0]); P(k, [-2.5, 1.32, s * 0.72], 0.15, [-1, 0, s * 0.5]); P(k, [-2.3, 2.36, s * 1.5], [0.1, 0.16, 0.16], [0, 1, 0]); P('brake', [-2.66, 2.11, s * 0.7], [0.06, 0.12, 1.1], [1, 0, 0], 'bar'); P('brake', [-2.52, 1.32, s * 0.38], 0.15, [-1, 0, 0]); P('engine', [-2.86, 0.72, s * 0.52], 0.18, [-1, 0, 0]) }
  const guns = []; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) guns.push({ side: s, x: 0.75 - i * 1.05, y: 0.92, z: s * (1.18 - i * 0.12), s: 0.95 })
  const plates = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) plates.push({ side: s, x: 1.42 - i * 0.78, y: 0.55, z: s * (1.32 - i * 0.05), w: 0.74, h: 0.44, d: 0.14, ry: s * 0.06, c: [hull, c2, '#c92a48'][i] })
  return new Ship('tailgater', { len: 5.2, wid: 4, high: 2.3, body: g, guns, gunKind: 'stub', plates, lamps, parts: { bumper }, funnels: [X(-1.6, 1.7, 0)], outline: [[[2.6, -1.95], [2.6, 1.95], [1.65, 1.95], [1.65, 1.4], [-1.9, 1.1], [-1.9, 1.5], [-2.65, 1.5], [-2.65, -1.5], [-1.9, -1.5], [-1.9, -1.1], [1.65, -1.4], [1.65, -1.95]]], hue: hull })
}

// ---------------------------------------------------------------- Sunday Driver: a hatbox with a ribbon and one tiny window
export function sundayDriver({ a = '#ffb3cd', b = '#fff0e0', ribbon = '#8d6bd8' } = {}) {
  const g = new Geo(), r = rng(31), R = 2.35, H = 2.75, seg = 36, inkA = { c: a, r: 0.45 }, inkB = { c: b, r: 0.45 }
  g.ink('#43305f').prism(ring(R - 0.3, 24), 0.08, 0.5, { bb: 0.16, bev: 0 }); g.ink('#2f2350').prism(ring(R - 0.12, 24), 0.45, 1.1, { bev: 0 })
  // striped wall
  for (let i = 0; i < 18; i++) g.with({ ...(i % 2 ? inkA : inkB) }, () => g.lathe([[R, 0.95], [R, H]], 2, { from: i * 0.349066, to: (i + 1) * 0.349066 }))
  g.ink(ribbon, { r: 0.4, d: 0 }).lathe([[R + 0.02, 1.0], [R + 0.07, 1.02], [R + 0.07, 1.24], [R + 0.02, 1.26]], seg)
  // lid
  g.ink(b, { r: 0.4 }).lathe([[R + 0.02, H - 0.3], [R + 0.2, H - 0.27], [R + 0.22, H + 0.16], [R + 0.1, H + 0.28], [R - 0.2, H + 0.32], [0, H + 0.38]], seg, { inks: [{}, {}, { c: '#ffffff' }, { c: a }, { c: a }] })
  for (let k = 0; k < 22; k++) { const t = k / 22 * 6.2832; g.with({ c: '#fff4c8', g: 1.4, d: 0 }, () => g.box(Math.cos(t) * (R + 0.23), H - 0.1, Math.sin(t) * (R + 0.23), 0.06, 0.06, 0.06, { bev: 0 })) }
  // ribbon over the lid, a great bow on top
  g.ink(ribbon, { r: 0.42, d: 0 }); g.box(0, H + 0.3, 0, R * 2 + 0.3, 0.1, 0.55, { bev: 0.03 }); g.box(0, H + 0.3, 0, 0.55, 0.1, R * 2 + 0.3, { bev: 0.03 })
  for (const s of [-1, 1]) g.at(0, H + 0.42, s * 0.12, [0, s > 0 ? -0.35 : 0.35, 0], () => { const n = 10, L = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 1.02; L.push([Math.sin(t) * 0.62 + 0.02, s * (1 - Math.cos(t)) * 0.72 * 0.98]) } ; for (let i = 0; i < n; i++) { const w = (q) => 0.24 + 0.2 * Math.sin(q / n * Math.PI), p = L[i], q = L[i + 1]; for (const f of [1, -1]) g.face([[-w(i), p[0], p[1]], [w(i), p[0], p[1]], [w(i + 1), q[0], q[1]], [-w(i + 1), q[0], q[1]]].map((z) => [z[0], z[1] + (f < 0 ? -0.02 : 0), z[2]]), i < n / 2 ? [0, f, -s * f] : [0, -f, s * f]) } })
  g.lathe([[0.3, H + 0.38], [0.34, H + 0.55], [0.2, H + 0.75], [0, H + 0.8]], 12); for (const s of [-1, 1]) g.at(0.3, H + 0.42, s * 0.35, [0, s * -0.6, -0.08], () => g.box(0.7, 0, 0, 1.5, 0.05, 0.34, { bev: 0 }))
  // decks of windows; then the tiny window she looks out of, curtains, hat, glow
  for (const [y, n] of [[1.45, 46], [1.75, 46], [2.05, 46]]) for (let i = 0; i < n; i++) { const t = i / n * 6.2832; if (Math.cos(t) > 0.93) continue; g.at(Math.cos(t) * R, y, Math.sin(t) * R, -t, () => g.windows([0.01, -0.05, -0.05], [0, 0, 0.1], [0, 0.1, 0], [1, 0, 0], 1, 1, { rand: r, lit: 0.6, size: [0.055, 0.075] })) }
  g.at(R - 0.02, 1.55, 0, () => { g.with(ribbon, { d: 0, r: 0.4 }, () => g.box(0.02, 0, 0, 0.12, 0.78, 0.86, { bev: 0.04 })); g.with({ c: '#ffe7a6', g: 1.9, d: 0 }, () => g.box(0.06, 0.08, 0, 0.06, 0.62, 0.68, { bev: 0 })); g.with('#ffffff', { d: 0 }, () => { g.sides((s) => g.tri([0.1, 0.7, s * 0.34], [0.1, 0.7, s * 0.02], [0.1, 0.2, s * 0.34], [1, 0, 0])) }); g.with('#5b78d8', { d: 0 }, () => { g.box(0.1, 0.1, 0, 0.05, 0.2, 0.26, { bev: 0.02 }); g.box(0.1, 0.42, 0, 0.05, 0.05, 0.34, { bev: 0 }); g.box(0.1, 0.45, 0, 0.05, 0.1, 0.2, { bev: 0 }) }); g.with('#ffd9bd', { d: 0 }, () => g.box(0.1, 0.28, 0, 0.05, 0.14, 0.15, { bev: 0.02 })); g.with('#e2607a', { d: 0 }, () => g.box(0.12, -0.12, 0, 0.24, 0.12, 0.9, { bev: 0.02 })); for (let i = 0; i < 6; i++) g.with(['#ffd44a', '#ff6a7a', '#7fd65a'][i % 3], { d: 0 }, () => g.box(0.12, 0.0, -0.36 + i * 0.145, 0.1, 0.1, 0.09, { bev: 0.02 })) })
  for (let i = 0; i < 12; i++) { const t = 0.6 + i * 0.52; if (Math.abs(Math.sin(t)) < 0.3 || Math.abs(Math.cos(t)) < 0.3) continue; house(g, Math.cos(t) * 1.7, H + 0.32, Math.sin(t) * 1.7, r, 1.05, -t) } for (let i = 0; i < 16; i++) { const t = r() * 6.28; person(g, Math.cos(t) * 2.05, H + 0.3, Math.sin(t) * 2.05, r) }
  const funnels = [funnel(g, -1.35, H + 0.3, 1.0, 0.17, 0.95, { rake: 0, c: b, band: ribbon })]
  tyre(g, -2.05, 0.85, 0, 0.62, 0.85); const B = new Geo().ink(chrome.c, chrome); B.prism([[-0.35, 0], [0.12, 0.35], [0.3, 1.0], [0.3, 1.6], [0.12, 2.25], [-0.35, 2.6]], 0, 0.42, { bev: 0.13, bb: 0.13 }); const bumper = new T.Group(); bumper.add(part(B.bake({ maxEdge: 0 }))); bumper.position.set(2.3, 0.36, -1.3)
  const lamps = [], P = (kind, p, r, dir, shape) => lamps.push({ kind, p, r, dir, shape }), on = (t, y, k = 1) => [Math.cos(t) * (R + 0.04) * k, y, Math.sin(t) * (R + 0.04) * k]
  for (const s of [-1, 1]) { const k = s < 0 ? 'left' : 'right', q = on(s * 0.42, 1.2); g.at(0, 0, 0, -s * 0.42, () => lampRing(g, R + 0.04, 1.2, 0, 0.22)); P('head', q, 0.23, [Math.cos(0.42), 0, s * Math.sin(0.42)]); P(k, on(s * 0.8, 1.5, 1.02), 0.19, [Math.cos(0.8), 0, s * Math.sin(0.8)]); P(k, on(s * 2.45, 1.5, 1.02), 0.2, [Math.cos(2.45), 0, s * Math.sin(2.45)]); P('brake', on(s * 2.78, 1.55, 1.02), 0.24, [-1, 0, s * 0.36]) }
  P('engine', [-2.86, 0.85, 0], 0.25, [-1, 0, 0])
  const guns = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const t = s * (1.5708 + (i - 1) * 0.36); guns.push({ side: s, x: Math.cos(t) * 2.2, y: 1.12, z: Math.sin(t) * 2.2, s: 0.9, yaw: -(s > 0 ? t - 1.5708 : t + 1.5708) }) }
  const plates = []; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const t = s * (0.62 + i * 0.4); plates.push({ side: s, x: Math.cos(t) * (R - 0.05), y: 0.68, z: Math.sin(t) * (R - 0.05), w: 0.86, h: 0.55, d: 0.13, ry: 1.5708 - t, c: i % 2 ? a : b }) }
  return new Ship('sundayDriver', { len: 5.4, wid: 4.9, high: 4, body: g, guns, plates, lamps, parts: { bumper }, funnels, outline: [ring(R + 0.22, 30)], hue: a })
}

// ---------------------------------------------------------------- Big Rig: a cab and two trailers of tiny containers, jointed
const BOXES = ['#2c62dc', '#ffffff', '#e2304a', '#8ad8c8', '#ffc31f', '#8d6bd8', '#5fa8ff', '#ff9dbd', '#dfe3f6']
/** only: 'cab' or 'trailer' gives that part as a ship of its own, standing on its own middle */
export function bigRig({ hull = '#2558d2', stripe = '#ffffff', only } = {}) {
  const r = rng(41), g = new Geo(), W = 1.6
  g.ink('#43305f').prism(rect(-1.9, 2.1, -1.3, 1.3), 0.08, 0.6, { bb: 0.16, bev: 0 })
  const nose = [[2.55, -0.85], [2.55, 0.85], [2.2, 1.12], [0.6, 1.2], [0.6, -1.2], [2.2, -1.12]]
  g.ink(hull, { r: 0.28 }).prism(nose, 0.5, 1.95, { bev: 0.16, bb: 0.06 }); g.prism(round(-1.5, 0.75, -1.5, 1.5, 0.22, 2), 0.5, 2.95, { bev: 0.14, bb: 0.05, top: { c: '#6f9bff' } })
  g.with(stripe, { d: 0, r: 0.35 }, () => { g.sides((s) => { g.box(-0.4, 1.32, s * 1.5, 2.1, 0.26, 0.05, { bev: 0 }); g.box(1.5, 1.32, s * 1.165, 1.5, 0.2, 0.05, { bev: 0 }) }); g.box(1.55, 1.945, 0, 1.6, 0.03, 0.44, { bev: 0 }) })
  g.ink('#8fc4ff', { r: 0.06, m: 0.3, d: 0, g: 0.5 }).face([[0.79, 2.02, -1.2], [0.79, 2.02, 1.2], [0.72, 2.7, 1.16], [0.72, 2.7, -1.16]], [1, 0, 0]); g.with(stripe, { d: 0 }, () => { g.box(0.8, 2.0, 0, 0.08, 0.75, 0.07, { bev: 0 }); g.at(0.86, 2.74, 0, [0, 0, -0.35], () => g.box(0.12, 0, 0, 0.42, 0.06, 2.8, { bev: 0.02 })) })
  g.lights(-1.35, 0.5, -1.5, 1.5, 1.72, 3, r, { rowH: 0.16 }); g.lights(-1.35, 0.6, -1.5, 1.5, 0.75, 3, r, { rowH: 0.16 })
  g.with(chrome.c, chrome, () => { for (let i = 0; i < 9; i++) g.box(2.57, 0.72, -0.68 + i * 0.17, 0.08, 1.0, 0.075, { bev: 0.02 }); g.box(2.55, 1.72, 0, 0.12, 0.1, 1.7, { bev: 0.03 }); g.sides((s) => { g.tube(-1.28, 0.7, s * 1.68, 0.17, 3.2, { seg: 12, open: true }); g.at(-1.28, 3.9, s * 1.68, [0, 0, 0.6], () => g.tube(0, 0, 0, 0.17, 0.4, { seg: 12, k: 1.15, open: true })); g.at(0.15, 0.62, s * 1.62, [0, 0, -1.5708], () => g.tube(0, -0.6, 0, 0.28, 1.2, { seg: 12 })) }) })
  g.sides((s) => { mirrors(g, 0.6, 2.35, s * 1.42, s, hull, 1.1); lampRing(g, 2.5, 1.25, s * 0.98, 0.24); tyre(g, -1.55, 0.8, s * 0.8, 0.55, 0.55) }); village(g, -1.2, 0.4, -1, 1, 2.95, 5, r); crowd(g, 6, -1.2, 0.5, -1, 1, 2.95, r)
  const B = new Geo().ink(chrome.c, chrome); B.prism([[-0.2, 0], [0.2, 0.15], [0.42, 0.8], [0.42, 2.4], [0.2, 3.05], [-0.2, 3.2]], 0, 0.62, { bev: 0.18, bb: 0.18 }); for (const z of [0.7, 1.25, 1.95, 2.5]) B.box(0.34, 0.1, z, 0.2, 1.2, 0.13, { bev: 0.05 }); B.box(0.36, 1.18, 1.6, 0.18, 0.14, 2.1, { bev: 0.05 })
  const bumper = new T.Group(); bumper.add(part(B.bake({ maxEdge: 0 }))); bumper.position.set(2.5, 0.3, -1.6)
  const lamps = [], P = (kind, p, r, dir, shape) => lamps.push({ kind, p, r, dir, shape })
  for (const s of [-1, 1]) { const k = s < 0 ? 'left' : 'right'; P('head', [2.52, 1.25, s * 0.98], 0.25); P(k, [2.3, 1.68, s * 1.12], 0.18, [0.7, 0.3, s * 0.6]); P(k, [0.7, 2.86, s * 1.36], [0.12, 0.14, 0.14], [0.5, 1, 0]); P('beacon', [0.75, 2.95, s * 0.5], 0.08, [0, 1, 0]) } P('beacon', [0.75, 2.95, 0], 0.08, [0, 1, 0])
  if (only === 'cab') return new Ship('cab', { len: 5.2, mid: 0.3, wid: 3.4, high: 3.6, body: g, lamps, parts: { bumper }, funnels: [X(-1.4, 4.2, -1.68), X(-1.4, 4.2, 1.68)], outline: [[[2.95, -1.2], [2.95, 1.2], [2.2, 1.45], [0.7, 1.7], [-2.1, 1.7], [-2.1, -1.7], [0.7, -1.7], [2.2, -1.45]]], hue: hull })
  const trailer = (last, bare) => {
    const t = new Geo(), x0 = -5.1, x1 = -0.25
    t.ink('#43305f').prism(rect(x0 + 0.2, x1 - 0.2, -1.35, 1.35), 0.08, 0.5, { bb: 0.14, bev: 0 }); t.ink('#2f2350').prism(rect(x0 + 0.1, x1 - 0.1, -1.42, 1.42), 0.45, 1.05, { bev: 0 }); for (const s of [-1, 1]) t.windows([x0 + 0.3, 0.52, s * 1.43], [4.2, 0, 0], [0, 0.45, 0], [0, 0, s], 28, 3, { rand: r, lit: 0.4, warm: ['#ff9db0', '#ffe9b0'] })
    t.ink(hull, { r: 0.32 }).prism(round(x0, x1, -W, W, 0.2, 2), 1.02, 1.34, { bev: 0.08, bb: 0.05, top: { c: '#8fb0ff' } }); t.ink(chrome.c, chrome).at(x1, 0.95, 0, [0, 0, -1.5708], () => t.tube(0, -0.2, 0, 0.16, 0.75))
    // hundreds of boxes, stacked like a port
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const n = 3 + Math.floor(r() * 3.4), x = x0 + 0.42 + i * 0.505, z = -1.36 + j * 0.34; for (let k = Math.max(0, i % 8 === 0 || j % 8 === 0 ? 0 : n - 2); k < n; k++) t.with(BOXES[Math.floor(r() * BOXES.length)], { r: 0.55, d: 0 }, () => t.box(x, 1.34 + k * 0.235, z, 0.475, 0.225, 0.31, { bev: 0 })) }
    t.with('#f6f0ff', { d: 0 }, () => { for (const x of [x0 + 0.1, x1 - 0.1]) { t.sides((s) => t.bar([x, 1.3, s * 1.5], [x, 2.75, s * 1.5], 0.05, 4)); t.bar([x, 2.75, -1.5], [x, 2.75, 1.5], 0.05, 4) } })
    if (last) { t.sides((s) => { tyre(t, x0 + 0.1, 0.72, s * 0.8, 0.52, 0.7) }); t.with('#fff4e2', { d: 0 }, () => t.box(x0 - 0.02, 1.1, 0, 0.06, 0.2, 2.9, { bev: 0 })) }
    if (bare) return t.bake({ maxEdge: 0.9 }).translate(2.675, 0, 0); const G = new T.Group(); G.add(many(t.bake({ maxEdge: 0.9 }), 1)); return G
  }
  if (only === 'trailer') {
    const gs = [], ps = [], ls = [], paint = [hull, '#5b86f0', '#ffffff', '#3b6fe6', hull]
    for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) gs.push({ side: s, x: 1.7 - i * 1.12, y: 1.18, z: s * 1.5 }); for (let i = 0; i < 5; i++) ps.push({ side: s, x: 1.9 - i * 0.95, y: 0.74, z: s * 1.5, w: 0.9, h: 0.5, d: 0.15, c: paint[i] }); ls.push({ kind: 'brake', p: [-2.5, 1.2, s * 1.2], r: 0.2, dir: [-1, 0, 0] }, { kind: s < 0 ? 'left' : 'right', p: [-2.5, 1.2, s * 0.75], r: 0.16, dir: [-1, 0, 0] }) }
    return new Ship('trailer', { len: 5, wid: 3.4, high: 3, body: trailer(true, true), guns: gs, plates: ps, lamps: ls, outline: [[[2.45, -1.7], [2.45, 1.7], [-2.5, 1.7], [-2.5, -1.7]]], hue: hull })
  }
  const one = trailer(false), two = trailer(true); one.position.set(-1.75, 0, 0); two.position.set(-5.35, 0, 0); one.add(two)
  const ship = new Ship('bigRig', { len: 14.4, mid: -4.5, wid: 3.4, high: 3.6, body: g, lamps, parts: { bumper, one, two }, funnels: [X(-1.4, 4.2, -1.68), X(-1.4, 4.2, 1.68)], outline: [], hue: hull })
  ship.bodies.push(one.children[0], two.children[0]); const cols = [hull, '#5b86f0', '#ffffff', '#3b6fe6', hull]
  ;[one, two].forEach((G, n) => { const gs = [], ps = []; for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) gs.push({ side: s, x: -0.95 - i * 1.12, y: 1.18, z: s * 1.5, s: 1 }); for (let i = 0; i < 5; i++) ps.push({ side: s, x: -0.78 - i * 0.95, y: 0.74, z: s * 1.5, w: 0.9, h: 0.5, d: 0.15, c: cols[i] }) } ship.addGuns(G, gs); ship.addPlates(G, ps); const l = []; for (const s of [-1, 1]) { const k = s < 0 ? 'left' : 'right'; l.push({ kind: k, p: [-2.7, 1.38, s * 1.62], r: [0.1, 0.13, 0.13], dir: [0, 0, s] }); if (n) l.push({ kind: k, p: [-5.14, 1.2, s * 1.35], r: 0.2, dir: [-1, 0, s * 0.4] }, { kind: 'brake', p: [-5.14, 1.2, s * 0.85], r: 0.23, dir: [-1, 0, 0] }, { kind: 'engine', p: [-5.72, 0.72, s * 0.8], r: 0.2, dir: [-1, 0, 0] }) } ship.addLamps(G, l) })
  ship.lamps({})
  /** how far each trailer swings out behind the one before it, in radians */
  ship.bend = (a, b) => { one.rotation.y = -a; two.rotation.y = -b; const T1 = (p, x, a) => [x + p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)], q = [[-0.2, -1.7], [-0.2, 1.7], [-5.15, 1.7], [-5.15, -1.7]], t2 = q.map((p) => T1(T1(p, -5.35, b), -1.75, a)); ship.outline = [[[2.95, -1.2], [2.95, 1.2], [0.8, 1.75], [-1.6, 1.75], [-1.6, -1.75], [0.8, -1.75]], q.map((p) => T1(p, -1.75, a)), t2]; return ship }
  return ship.bend(0, 0)
}

// ---------------------------------------------------------------- Courier: a needle with a square box on its back
export function courier({ hull = '#5a3fa8', box = '#ff5f9e' } = {}) {
  const g = new Geo(), r = rng(51), plan = [[4.1, -0.12], [4.1, 0.12], [2.2, 0.5], [-2.6, 0.62], [-3.3, 0.35], [-3.3, -0.35], [-2.6, -0.62], [2.2, -0.5]]
  g.ink('#43305f').prism(inset(plan, 0.12), 0.15, 0.45, { bb: 0.12, bev: 0 }); g.ink('#2f2350').prism(inset(plan, 0.06), 0.4, 0.8, { bev: 0 }); for (const s of [-1, 1]) g.windows([-2.3, 0.45, s * 0.56], [4.2, 0, 0], [0, 0.3, 0], [0, 0, s], 28, 2, { rand: r, lit: 0.5 })
  g.ink(hull, { r: 0.24 }).prism(plan, 0.76, 1.22, { bev: 0.1, bb: 0.05, top: { c: '#8b6fe0' } }); g.with('#fff4e2', { d: 0 }, () => g.box(1.6, 1.22, 0, 3.6, 0.03, 0.14, { bev: 0 }))
  g.with('#8b6fe0', { d: 0.5 }, () => g.prism([[1.4, -0.36], [1.4, 0.36], [-0.2, 0.42], [-0.2, -0.42]], 1.2, 1.72, { bev: 0.08, topOut: [[0.95, -0.28], [0.95, 0.28], [-0.1, 0.32], [-0.1, -0.32]] })); g.ink('#a8d4ff', { r: 0.05, m: 0.3, d: 0, g: 0.6 }).face([[1.38, 1.3, -0.31], [1.38, 1.3, 0.31], [1.03, 1.64, 0.25], [1.03, 1.64, -0.25]], [1, 0.6, 0])
  // handlebars with mirrors
  g.with(chrome.c, chrome, () => { g.sides((s) => { g.bar([2.1, 1.25, 0], [1.95, 1.6, s * 0.7], 0.06, 6); g.bar([1.95, 1.6, s * 0.7], [1.6, 1.62, s * 1.25], 0.06, 6) }) }); g.with('#2c2547', { d: 0 }, () => g.sides((s) => g.bar([1.72, 1.61, s * 1.05], [1.45, 1.63, s * 1.48], 0.09, 8)))
  // the box: tape both ways, an arrow, handles; far too big for her
  g.at(-1.6, 1.22, 0, () => { g.with(box, { r: 0.6 }, () => g.box(0, 0, 0, 2.3, 1.75, 2.3, { bev: 0.09, bb: 0.05, top: { c: '#ff8fbc' } })); g.with('#fff4e2', { d: 0, r: 0.4 }, () => { g.box(0, 1.745, 0, 2.32, 0.03, 0.34, { bev: 0 }); g.sides((s) => { g.box(0, 1.2, s * 1.155, 0.34, 0.55, 0.02, { bev: 0 }); g.box(s * 1.155, 1.2, 0, 0.02, 0.55, 0.34, { bev: 0 }) }); g.at(0.62, 1.752, 0.62, 0.785, () => { g.box(0, 0, 0, 0.5, 0.02, 0.12, { bev: 0 }) }) }); g.with('#43305f', { d: 0 }, () => g.sides((s) => { for (const x of [-0.7, 0.7]) { g.face([[x - 0.15, 0.62, s * 1.165], [x + 0.15, 0.62, s * 1.165], [x, 0.92, s * 1.165]], [0, 0, s]); g.box(x, 0.3, s * 1.16, 0.09, 0.34, 0.02, { bev: 0 }) } })); g.lights(-1.1, 1.1, -1.15, 1.15, 0.06, 1, r, { rowH: 0.16 }); village(g, -0.95, 0.95, 0.45, 0.95, 1.75, 5, r); village(g, -0.95, 0.95, -0.95, -0.45, 1.75, 5, r) }); crowd(g, 6, -2.5, -0.7, -0.9, 0.9, 2.98, r)
  tyre(g, -3.05, 0.78, 0, 0.5, 0.75); g.with(chrome.c, chrome, () => g.at(-2.4, 0.62, 0.72, [0, 0, 1.5708], () => g.tube(0, 0, 0, 0.12, 1.4, { seg: 10, k: 1.2 })))
  const lamps = [], P = (kind, p, r, dir, shape) => lamps.push({ kind, p, r, dir, shape }); lampRing(g, 2.45, 1.42, 0, 0.27); g.with(hull, {}, () => g.box(2.25, 1.15, 0, 0.3, 0.3, 0.4)); P('head', [2.47, 1.42, 0], 0.28)
  for (const s of [-1, 1]) { const k = s < 0 ? 'left' : 'right'; P(k, [1.98, 1.62, s * 0.78], 0.2, [1, 0.5, s * 0.5]); P(k, [-2.82, 1.62, s * 0.98], 0.2, [-1, 0.2, s * 0.4]); P('brake', [-2.78, 1.62, s * 0.45], 0.2, [-1, 0, 0]) } P('engine', [-3.78, 0.78, 0], 0.2, [-1, 0, 0])
  const guns = []; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) guns.push({ side: s, x: 0.9 - i * 0.62, y: 0.98, z: s * 0.5, s: 0.8 })
  const plates = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) plates.push({ side: s, x: 1.75 - i * 1.12, y: 0.6, z: s * (0.555 + i * 0.03), w: 1.05, h: 0.36, d: 0.12, ry: s * 0.024, c: i % 2 ? hull : '#7455cc' })
  return new Ship('courier', { len: 7.6, wid: 2.4, high: 3, body: g, guns, plates, lamps, parts: {}, funnels: [X(-3.4, 1.0, 0.7)], outline: [[[4.2, -0.15], [4.2, 0.15], [2.3, 0.55], [2.1, 1.3], [1.5, 1.45], [1.5, 0.62], [-0.4, 0.66], [-0.4, 1.2], [-2.8, 1.2], [-2.8, 0.6], [-3.7, 0.5], [-3.7, -0.5], [-2.8, -0.6], [-2.8, -1.2], [-0.4, -1.2], [-0.4, -0.66], [1.5, -0.62], [1.5, -1.45], [2.1, -1.3], [2.3, -0.55]]], hue: hull })
}

// ---------------------------------------------------------------- Camper: a brick; parked, its sides fold out into a wide T
export function camper({ hull = '#4cc3d6', top = '#fff2dc' } = {}) {
  const g = new Geo(), r = rng(61), D = 2.55, W = 1.55, plan = round(-2.9, 2.75, -W, W, 0.4, 3)
  g.ink('#43305f').prism(inset(plan, 0.2), 0.08, 0.5, { bb: 0.16, bev: 0 }); g.ink('#2f2350').prism(inset(plan, 0.1), 0.45, 0.9, { bev: 0 })
  g.ink(hull, { r: 0.32 }).prism(plan, 0.42, 1.42, { bev: 0, bb: 0.1 }); g.ink('#ff8fb4', { d: 0, r: 0.35 }).prism(inset(plan, -0.025), 1.38, 1.56, { bev: 0.02, bb: 0.02 }); g.ink(top, { r: 0.4 }).prism(plan, 1.54, D, { bev: 0.2, top: { c: '#ffe9c8' } })
  g.lights(-2.4, 2.2, -W, W, 0.62, 4, r, { rowH: 0.16 }); g.lights(-2.4, 2.2, -W, W, 1.74, 3, r, { rowH: 0.17 })
  g.ink('#8fc4ff', { r: 0.06, m: 0.3, d: 0, g: 0.5 }).face([[2.77, 1.68, -1.1], [2.77, 1.68, 1.1], [2.72, 2.28, 1.02], [2.72, 2.28, -1.02]], [1, 0, 0])
  // roof: a pop-up, boats, a dish, a barbecue, surfboards
  g.ink('#ffffff', { d: 0.5 }).box(-0.2, D, 0, 2.3, 0.24, 1.7, { bev: 0.08 }); for (const [z, c] of [[-1.12, '#ffc31f'], [1.12, '#ff5f9e'], [1.34, '#7fd65a']]) g.with(c, { d: 0, r: 0.3 }, () => g.prism([[1.0, z], [0.5, z + 0.1], [-0.9, z + 0.1], [-1.1, z], [-0.9, z - 0.1], [0.5, z - 0.1]], D, D + 0.08, { bev: 0.02 }))
  g.with('#f6f0ff', { d: 0, r: 0.3 }, () => { g.bar([-2.3, D, 0.6], [-2.3, D + 0.5, 0.6], 0.04, 5); g.at(-2.3, D + 0.55, 0.6, [0.4, 0, 0.7], () => g.lathe([[0, 0], [0.28, 0.06], [0.42, 0.2], [0.4, 0.2], [0.26, 0.09], [0, 0.04]], 14)) }); village(g, 1.2, 2.4, -1, 1, D, 5, r); village(g, -0.9, 0.7, -0.6, 0.6, D + 0.24, 6, r, 0.9); crowd(g, 12, -2.6, 2.4, -1.3, 1.3, D, r)
  const funnels = [funnel(g, -2.35, D - 0.02, -0.8, 0.15, 0.6, { rake: 0, c: hull, band: '#ff8fb4' })]
  g.sides((s) => { tyre(g, -2.55, 0.85, s * 0.72, 0.55, 0.75); lampRing(g, 2.78, 1.0, s * 1.02, 0.25) }); g.with(chrome.c, chrome, () => g.box(2.78, 0.85, 0, 0.1, 0.3, 1.2, { bev: 0.03 }))
  const B = new Geo().ink(chrome.c, chrome); B.prism([[-0.2, 0], [0.16, 0.12], [0.26, 0.7], [0.26, 2.5], [0.16, 3.1], [-0.2, 3.22]], 0, 0.42, { bev: 0.13, bb: 0.13 }); const bumper = new T.Group(); bumper.add(part(B.bake({ maxEdge: 0 }))); bumper.position.set(2.8, 0.3, -1.61)
  // a wing: floor, end wall, striped awning, fairy lights, guns
  const wings = {}, wingGeo = (s) => { const w = new Geo(), Z = (z) => s * z, q = (a, b) => s > 0 ? [a, b] : [-b, -a]
    w.ink(hull, { r: 0.35 }).prism(rect(-2.3, 0.7, ...q(0, 2.5)), 0.34, 0.95, { bev: 0.05, bb: 0.08, top: { c: '#ffe3c0' } }); w.windows([-2.1, 0.45, Z(2.505)], [2.6, 0, 0], [0, 0.4, 0], [0, 0, s], 20, 3, { rand: r })
    for (let i = 0; i < 10; i++) w.with(i % 2 ? '#ffffff' : '#ff5f86', { d: 0, r: 0.7 }, () => { const a = -2.3 + i * 0.3, b = a + 0.3; w.face([[a, 2.32, Z(0)], [b, 2.32, Z(0)], [b, 1.82, Z(1.75)], [a, 1.82, Z(1.75)]], [0, 1, s * 0.3]); w.face([[a, 1.82, Z(1.75)], [b, 1.82, Z(1.75)], [b, 1.66, Z(1.78)], [a, 1.66, Z(1.78)]], [0, 0, s]) })
    w.with('#f6f0ff', { d: 0 }, () => { for (const x of [-2.25, 0.65]) w.bar([x, 0.95, Z(1.72)], [x, 1.8, Z(1.72)], 0.035, 4) }); for (let i = 0; i < 16; i++) w.with({ c: ['#ffe9a0', '#ff9dbd', '#a8e6ff'][i % 3], g: 2.4, d: 0 }, () => w.box(-2.2 + i * 0.185, 1.58 + Math.abs(Math.sin(i * 0.8)) * 0.05, Z(1.8), 0.055, 0.055, 0.055, { bev: 0 }))
    w.rail([[-2.25, Z(1.8)], [-2.25, Z(2.42)], [0.65, Z(2.42)], [0.65, Z(1.8)]], 0.95); crowd(w, 14, -2.1, 0.5, Z(0.3), Z(2.3), 0.95, r); village(w, -2.1, 0.5, Z(2.0), Z(2.2), 0.95, 6, r, 0.8); w.with('#e2304a', { d: 0 }, () => w.tube(-1.9, 0.95, Z(2.2), 0.1, 0.16, { seg: 8 })); return w.bake() }
  for (const s of [-1, 1]) { const G = new T.Group(); G.add(many(wingGeo(s), 1)); wings[s] = G; G.position.set(0, 0, s * 1.4) }
  const lamps = [], P = (kind, p, r, dir, shape) => lamps.push({ kind, p, r, dir, shape })
  for (const s of [-1, 1]) { const k = s < 0 ? 'left' : 'right'; P('head', [2.8, 1.0, s * 1.02], 0.26); P(k, [2.62, 1.48, s * 1.4], 0.18, [0.8, 0, s * 0.6]); P(k, [-2.8, 1.48, s * 1.36], 0.2, [-1, 0, s * 0.5]); P('brake', [-2.92, 1.2, s * 1.0], 0.2, [-1, 0, 0]); P('engine', [-3.24, 0.85, s * 0.72], 0.2, [-1, 0, 0]) }
  const ship = new Ship('camper', { len: 6, wid: 3.2, high: 3.2, body: g, lamps, parts: { bumper, wingL: wings[-1], wingR: wings[1] }, funnels, plates: [-1, 1].flatMap((s) => Array.from({ length: 2 }, (_, i) => ({ side: s, x: 2.0 - i * 0.9, y: 0.85, z: s * 1.57, w: 0.85, h: 0.66, d: 0.12, c: i ? hull : '#ffffff' }))), outline: [], hue: hull })
  for (const s of [-1, 1]) { ship.addGuns(wings[s], Array.from({ length: 4 }, (_, i) => ({ side: s, x: 0.32 - i * 0.74, y: 0.72, z: s * 2.36, s: 0.95 }))); ship.bodies.push(wings[s].children[0]) }
  /** 0: a brick on the road. 1: parked, both sides out, twice the guns */
  ship.unfold = (k) => { const e = smooth(0, 1, k); for (const s of [-1, 1]) { const G = wings[s]; G.position.z = s * lerp(-1.08, 1.4, e); G.visible = e > 0.01; G.scale.y = lerp(0.9, 1, e) } const w = lerp(1.6, 4.0, e); ship.wid = w * 2; ship.outline = e < 0.05 ? [round(-3.1, 3.05, -1.65, 1.65, 0.4, 2)] : [[[3.05, -1.3], [3.05, 1.3], [2.7, 1.65], [0.75, 1.65], [0.75, w], [-2.35, w], [-2.35, 1.65], [-3.1, 1.4], [-3.1, -1.4], [-2.35, -1.65], [-2.35, -w], [0.75, -w], [0.75, -1.65], [2.7, -1.65]]]; return ship }
  return ship.unfold(0)
}

// ---------------------------------------------------------------- School Bus: a school on the roof, children at every window
export function schoolBus({ hull = '#ffc21a' } = {}) {
  const g = new Geo(), r = rng(71), W = 2.0, D = 3.3, ink2 = '#43305f', x0 = -7.0, x1 = 4.0
  const plan = round(x0, x1, -W, W, 0.5, 3), nose = [[6.9, -1.2], [6.9, 1.2], [6.5, 1.62], [3.6, 1.72], [3.6, -1.72], [6.5, -1.62]]
  g.ink(ink2).prism(inset(plan, 0.24), 0.08, 0.6, { bb: 0.2, bev: 0 }); g.prism(inset(nose, 0.2), 0.08, 0.6, { bb: 0.2, bev: 0 }); g.ink('#2f2350').prism(inset(plan, 0.12), 0.5, 1.3, { bev: 0 }); for (const s of [-1, 1]) g.windows([x0 + 0.7, 0.55, s * 1.89], [9.6, 0, 0], [0, 0.6, 0], [0, 0, s], 60, 4, { rand: r, lit: 0.4, warm: ['#ff9db0', '#ffe9b0'] })
  g.ink(hull, { r: 0.34 }).prism(nose, 0.45, 2.05, { bev: 0.24, bb: 0.1, topOut: [[6.65, -1.05], [6.65, 1.05], [6.3, 1.45], [3.6, 1.6], [3.6, -1.6], [6.3, -1.45]] }); g.prism(plan, 1.26, 2.35, { bev: 0, bb: 0.05 }); g.prism(plan, 2.3, D, { bev: 0.42, top: { c: '#ffe08a' }, edge: { c: '#ffd451', d: 0.4 } })
  g.ink(ink2, { d: 0, r: 0.5 }); for (const s of [-1, 1]) for (const y of [1.36, 1.62, 1.98]) g.box((x0 + x1) / 2, y, s * (W + 0.01), x1 - x0 - 0.9, 0.055, 0.06, { bev: 0 }); g.sides((s) => g.box(5.2, 1.3, s * 1.71, 2.4, 0.055, 0.06, { bev: 0 }))
  // eleven big windows a side, children in them
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const x = x0 + 0.95 + i * 0.93; g.with(ink2, { d: 0 }, () => g.box(x, 2.12, s * W, 0.8, 0.64, 0.05, { bev: 0.02 })); g.with({ c: '#ffe9b0', g: 1.7, d: 0 }, () => g.box(x, 2.18, s * (W + 0.02), 0.68, 0.52, 0.03, { bev: 0 })); for (let k = 0; k < 3; k++) { if (r() < 0.2) continue; const kx = x - 0.2 + k * 0.2, h = 0.12 + r() * 0.12; g.with(CLOTH[Math.floor(r() * CLOTH.length)], { d: 0 }, () => g.box(kx, 2.18, s * (W + 0.05), 0.13, h, 0.06, { bev: 0 })); g.with(['#ffd9bd', '#c98f6b', '#7a4f3c'][Math.floor(r() * 3)], { d: 0 }, () => g.box(kx, 2.18 + h, s * (W + 0.06), 0.11, 0.11, 0.07, { bev: 0.02 })) } }
  g.ink('#8fc4ff', { r: 0.06, m: 0.3, d: 0, g: 0.5 }).face([[4.02, 2.2, -1.4], [4.02, 2.2, 1.4], [3.95, 2.86, 1.3], [3.95, 2.86, -1.3]], [1, 0, 0]); g.with(hull, { d: 0 }, () => g.box(4.0, 2.15, 0, 0.1, 0.75, 0.09, { bev: 0 }))
  // the playground: a court, hopscotch, a slide, a school with a clock and a flag
  g.with('#4fb89a', { d: 0, r: 0.8 }, () => g.box(-0.2, D, 0, 3.6, 0.02, 2.5, { bev: 0 })); g.with('#ffffff', { d: 0 }, () => { for (const z of [-1.15, 0, 1.15]) g.box(-0.2, D + 0.02, z * 1, z ? 3.3 : 0.05, 0.012, z ? 0.05 : 2.3, { bev: 0 }); g.sides((s) => g.box(-0.2 + s * 1.65, D + 0.02, 0, 0.05, 0.012, 2.3, { bev: 0 })); g.at(-0.2, D + 0.035, 0, () => g.lathe([[0.42, 0], [0.47, 0]], 20)); for (let i = 0; i < 6; i++) g.box(2.35 + i * 0.2, D + 0.01, i % 2 ? 0.75 : 0.9, 0.17, 0.012, 0.17, { bev: 0 }) })
  g.with('#e2607a', { r: 0.6 }, () => g.box(-4.2, D, 0, 2.6, 0.75, 1.9, { bev: 0.04, top: { c: '#fff0d6' } })); g.lights(-5.5, -2.9, -0.95, 0.95, D + 0.1, 4, r, { rowH: 0.15 }); g.with('#fff0d6', { d: 0 }, () => { g.box(-4.2, D + 0.7, 0, 0.75, 0.55, 0.75, { bev: 0.03 }); g.at(-4.2, D + 1.25, 0, 0.785, () => g.lathe([[0.62, 0], [0, 0.6]], 4)) }); g.with('#e2304a', { d: 0 }, () => { g.bar([-4.2, D + 1.8, 0], [-4.2, D + 2.4, 0], 0.03, 4); g.box(-4.45, D + 2.15, 0, 0.5, 0.26, 0.02, { bev: 0 }) })
  g.with('#5fa8ff', { d: 0, r: 0.3 }, () => { g.at(2.9, D, -0.8, [0, 0, 0.7], () => g.box(0.2, 0, 0, 1.2, 0.06, 0.3)); g.bar([2.5, D, -0.65], [2.5, D + 0.72, -0.65], 0.03, 4); g.bar([2.5, D, -0.95], [2.5, D + 0.72, -0.95], 0.03, 4) }); crowd(g, 60, -2.4, 3.3, -1.3, 1.3, D + 0.02, r); for (let i = 0; i < 6; i++) tree(g, -5.9 + r() * 0.4, D, -1.2 + i * 0.48, r, 1.3)
  g.with('#f4efff', { d: 0 }, () => g.rail(inset(plan, 0.5), D, 0.14, 0.5, true))
  g.with(chrome.c, chrome, () => { for (let i = 0; i < 10; i++) g.box(6.88, 0.75, -0.75 + i * 0.167, 0.1, 0.85, 0.08, { bev: 0.02 }) }); g.sides((s) => { lampRing(g, 6.82, 1.3, s * 1.18, 0.29); tyre(g, -6.7, 0.95, s * 1.0, 0.72, 0.95); mirrors(g, 4.1, 2.6, s * 1.75, s, ink2, 1.2) })
  const B = new Geo().ink(ink2, { r: 0.35, d: 0.3 }); B.prism([[-0.25, 0], [0.18, 0.15], [0.36, 0.8], [0.36, 3.0], [0.18, 3.65], [-0.25, 3.8]], 0, 0.6, { bev: 0.16, bb: 0.16 }); const bumper = new T.Group(); bumper.add(part(B.bake({ maxEdge: 0 }))); bumper.position.set(6.9, 0.28, -1.9)
  // the stop sign on its arm
  const arm = new T.Group(), a = new Geo(); a.ink(ink2, { d: 0 }).box(0.5, -0.05, 0, 1.0, 0.1, 0.1); const oct = (R, x) => Array.from({ length: 8 }, (_, i) => [Math.cos((i + 0.5) * Math.PI / 4) * R + x, Math.sin((i + 0.5) * Math.PI / 4) * R])
  a.at(0, 0, 0, [Math.PI / 2, 0, 0], () => { a.with('#ffffff', { d: 0 }, () => a.prism(oct(1.05, 1.5), -0.07, 0.07, { bev: 0.02, bb: 0.02, both: true })); a.with(HUE.stop, { d: 0, r: 0.35 }, () => { a.prism(oct(0.92, 1.5), -0.09, 0.09, { bev: 0.01, bb: 0.01, both: true }) }); a.with('#ffffff', { d: 0 }, () => { a.box(1.5, -0.1, 0, 0.95, 0.2, 0.26, { bev: 0, both: true }) }) }); arm.add(part(a.bake({ ao: false }))); arm.position.set(2.9, 1.95, -W - 0.06)
  const lamps = [], P = (kind, p, r, dir, shape) => lamps.push({ kind, p, r, dir, shape })
  for (const s of [-1, 1]) { const k = s < 0 ? 'left' : 'right'; P('head', [6.84, 1.3, s * 1.18], 0.3); P(k, [6.55, 1.78, s * 1.45], 0.2, [0.7, 0.4, s * 0.6]); P(k, [-7.0, 2.5, s * 1.5], 0.24, [-1, 0, s * 0.4]); P('brake', [-7.05, 1.8, s * 1.4], 0.28, [-1, 0, 0]); P('engine', [-7.58, 0.95, s * 1.0], 0.3, [-1, 0, 0]); for (const x of [3.7, -6.7]) P('red', [x, D + 0.02, s * 1.35], [0.16, 0.2, 0.2], [0, 1, 0]) }
  const guns = [], plates = []; for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) guns.push({ side: s, x: 2.55 - i * 1.08, y: 1.5, z: s * 1.9, s: 1.05 }); for (let i = 0; i < 10; i++) plates.push({ side: s, x: 3.05 - i * 0.98, y: 0.9, z: s * (W - 0.02), w: 0.93, h: 0.72, d: 0.18, c: i % 2 ? hull : '#ffb000' }) }
  const ship = new Ship('schoolBus', { len: 14.6, wid: 4.1, high: 5, body: g, guns, plates, lamps, parts: { bumper, stopSign: arm }, funnels: [X(-7.2, 1.0, 1.8)], outline: [], hue: hull })
  /** 0 folded along the side, 1 swung out: whoever still moves will pay */
  ship.stop = (k) => { arm.rotation.y = lerp(Math.PI * 0.99, Math.PI / 2, smooth(0, 1, k)); ship.lamps({ red: k }); const p = [[7.3, -1.4], [7.3, 1.4], [6.6, 1.8], [4, 2.1], [-7, 2.1], [-7.6, 1.6], [-7.6, -1.6], [-7, -2.1]], z = -2.1 - 2.5 * smooth(0, 1, k); if (k > 0.3) p.push([2.8, -2.1], [2.8, -2.6], [2.3, z + 1.5], [2.3, z + 0.4], [2.8, z], [3.0, z], [3.5, z + 0.4], [3.5, z + 1.5], [3.0, -2.6], [3.0, -2.1]); p.push([4, -2.1], [6.6, -1.8]); ship.outline = [p]; return ship }
  return ship.stop(0)
}

// ---------------------------------------------------------------- Paper Boy: a round little tub under a bag much bigger than itself. It throws from one side a turn
export function paperBoy({ hull = '#ff8a1f', bag = '#fff4dc' } = {}) {
  const g = new Geo(), r = rng(83), plan = [[2.9, -0.3], [2.9, 0.3], [2.1, 1.05], [-1.3, 1.25], [-2.3, 0.8], [-2.3, -0.8], [-1.3, -1.25], [2.1, -1.05]]
  g.ink('#43305f').prism(inset(plan, 0.18), 0.1, 0.5, { bb: 0.14, bev: 0 }); g.ink('#2f2350').prism(inset(plan, 0.08), 0.42, 0.8, { bev: 0 }); for (const s of [-1, 1]) g.windows([-1.2, 0.45, s * 1.18], [2.9, 0, -s * 0.14], [0, 0.28, 0], [0, 0, s], 20, 2, { rand: r, lit: 0.5 })
  g.ink(hull, { r: 0.26 }).prism(plan, 0.76, 1.42, { bev: 0.12, bb: 0.06, top: { c: '#ffe0b0' } })
  // a cap for a bridge, with its peak to the front, and handlebars
  g.with('#3a4fb8', { r: 0.6 }, () => { g.at(1.35, 1.4, 0, () => g.lathe([[0.72, 0], [0.76, 0.3], [0.66, 0.66], [0.34, 0.86], [0, 0.9]], 20)); g.prism([[2.45, -0.42], [2.45, 0.42], [1.5, 0.66], [1.5, -0.66]], 1.5, 1.6, { bev: 0.03 }) }); g.with('#ffd23c', { d: 0 }, () => g.at(1.35, 2.29, 0, () => g.lathe([[0.1, 0], [0.1, 0.09], [0, 0.12]], 8)))
  g.with(chrome.c, chrome, () => g.sides((s) => { g.bar([2.2, 1.35, 0], [2.0, 1.75, s * 0.85], 0.06, 6); g.bar([2.0, 1.75, s * 0.85], [1.75, 1.76, s * 1.3], 0.06, 6) }))
  // the bag: canvas, sagging over both sides, a strap over it, stuffed with rolled papers
  g.with(bag, { r: 0.85, d: 0.3 }, () => g.prism(round(-2.55, 0.55, -1.72, 1.72, 0.6, 4), 1.2, 2.75, { bev: 0.34, bb: 0.4, top: { c: '#fff9ea' } })); g.with(hull, { r: 0.6, d: 0 }, () => { g.box(-1.0, 1.32, 0, 0.42, 1.47, 3.52, { bev: 0.04 }); g.sides((s) => g.box(-1.0, 1.7, s * 1.74, 1.5, 0.62, 0.06, { bev: 0.02 })) })
  for (let i = 0; i < 26; i++) { const x = -2.2 + (i % 7) * 0.38 + r() * 0.12, z = -1.25 + Math.floor(i / 7) * 0.78 + r() * 0.2; g.with(i % 5 ? '#ffffff' : '#cfd6ea', { d: 0, r: 0.8 }, () => g.at(x, 2.68, z, [r() * 0.7 - 0.35, 0, r() * 0.7 - 0.35], () => { g.tube(0, 0, 0, 0.13, 0.62, { seg: 7 }); g.with('#e2304a', { d: 0 }, () => g.tube(0, 0.25, 0, 0.137, 0.07, { seg: 7, open: true })) })) }
  tyre(g, -2.3, 0.8, 0, 0.5, 0.8); village(g, 1.7, 2.5, -0.6, 0.6, 1.42, 3, r, 0.8); crowd(g, 5, 0.6, 2.4, -0.7, 0.7, 1.42, r)
  const lamps = [], P = (kind, p, q, dir, shape) => lamps.push({ kind, p, r: q, dir, shape }); lampRing(g, 2.78, 1.12, 0, 0.27); P('head', [2.8, 1.12, 0], 0.28)
  for (const s of [-1, 1]) { const k = s < 0 ? 'left' : 'right'; P(k, [2.02, 1.78, s * 0.95], 0.2, [1, 0.5, s * 0.5]); P(k, [-2.3, 1.2, s * 0.95], 0.2, [-1, 0.2, s * 0.4]); P('brake', [-2.35, 1.2, s * 0.5], 0.2, [-1, 0, 0]) } P('engine', [-2.95, 0.8, 0], 0.2, [-1, 0, 0])
  const guns = [], plates = []; for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) guns.push({ side: s, x: 1.25 - i * 0.95, y: 1.08, z: s * 1.05, s: 1.0 }); for (let i = 0; i < 4; i++) plates.push({ side: s, x: 1.55 - i * 0.92, y: 0.72, z: s * (1.12 + i * 0.03), w: 0.86, h: 0.36, d: 0.12, c: i % 2 ? hull : '#ffb35c' }) }
  return new Ship('paperBoy', { len: 5.4, wid: 3.5, high: 3.4, body: g, guns, plates, lamps, parts: {}, funnels: [funnel(g, 0.72, 1.4, -0.78, 0.13, 0.7, { rake: 0, c: hull, band: '#ffffff' })], outline: [[[2.95, -0.35], [2.95, 0.35], [2.1, 1.35], [0.6, 1.3], [0.4, 1.75], [-2.4, 1.75], [-2.7, 1.2], [-2.7, -1.2], [-2.4, -1.75], [0.4, -1.75], [0.6, -1.3], [2.1, -1.35]]], hue: hull })
}

// ---------------------------------------------------------------- Milk Truck: a white cab and a flat bed of bottles as tall as houses. No horns: it drops what it carries
export function milkTruck({ hull = '#39c6ff', cap = '#ff4fa0' } = {}) {
  const g = new Geo(), r = rng(89), W = 1.5, plan = round(-3.0, 2.9, -W, W, 0.45, 3)
  g.ink('#43305f').prism(inset(plan, 0.2), 0.1, 0.5, { bb: 0.16, bev: 0 }); g.ink('#2f2350').prism(inset(plan, 0.1), 0.45, 0.85, { bev: 0 }); for (const s of [-1, 1]) g.windows([-2.7, 0.48, s * 1.42], [5.2, 0, 0], [0, 0.3, 0], [0, 0, s], 34, 2, { rand: r, lit: 0.45 })
  g.ink(hull, { r: 0.3 }).prism(plan, 0.8, 1.3, { bev: 0.1, bb: 0.06, top: { c: '#eaf6ff' } }); g.ink('#ffffff', { r: 0.35 }).prism(round(1.05, 2.85, -1.42, 1.42, 0.5, 4), 1.28, 2.7, { bev: 0.3, bb: 0.03, top: { c: '#f3faff' } })
  g.with(hull, { d: 0, r: 0.4 }, () => g.sides((s) => g.box(1.9, 1.5, s * 1.43, 1.15, 0.26, 0.05, { bev: 0.02 }))); g.ink('#8fc4ff', { r: 0.06, m: 0.3, d: 0, g: 0.5 }).face([[2.88, 1.75, -1.05], [2.88, 1.75, 1.05], [2.8, 2.4, 0.95], [2.8, 2.4, -0.95]], [1, 0, 0])
  // splashes of black on the cab, as on the cow it comes from
  for (const [x, z, a] of [[1.6, -0.6, 0.4], [2.2, 0.55, 0.3], [1.5, 0.75, 0.24]]) g.with('#3a3350', { d: 0, r: 0.6 }, () => g.at(x, 2.71, z, () => g.lathe([[a, 0], [a * 0.9, 0.02], [0, 0.025]], 9)))
  // the bottles, in a crate
  g.with('#c98a4b', { r: 0.8, d: 0 }, () => { for (const y of [1.45, 1.82]) { g.sides((s) => g.box(-1.05, y, s * 1.36, 3.7, 0.2, 0.09, { bev: 0.02 })); for (const x of [-2.88, 0.78]) g.box(x, y, 0, 0.09, 0.2, 2.72, { bev: 0.02 }) } })
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = -2.42 + i * 0.92, z = -0.9 + j * 0.9; g.with('#ffffff', { r: 0.12, d: 0.1 }, () => g.at(x, 1.28, z, () => g.lathe([[0.36, 0], [0.38, 0.08], [0.38, 0.92], [0.3, 1.12], [0.17, 1.32], [0.16, 1.56], [0.2, 1.6]], 14))); g.with((i + j) % 2 ? cap : hull, { r: 0.2, m: 0.4, d: 0 }, () => g.at(x, 2.84, z, () => g.lathe([[0.22, 0], [0.22, 0.13], [0.1, 0.18], [0, 0.18]], 12))) }
  g.sides((s) => { tyre(g, -2.95, 0.8, s * 0.75, 0.5, 0.7); lampRing(g, 2.88, 1.05, s * 0.98, 0.24); mirrors(g, 2.5, 2.1, s * 1.42, s, hull, 0.8) }); village(g, 1.3, 2.6, -0.9, 0.9, 2.7, 3, r, 0.8); crowd(g, 6, -2.8, 0.7, -1.2, 1.2, 1.32, r)
  const lamps = [], P = (kind, p, q, dir, shape) => lamps.push({ kind, p, r: q, dir, shape })
  for (const s of [-1, 1]) { const k = s < 0 ? 'left' : 'right'; P('head', [2.9, 1.05, s * 0.98], 0.25); P(k, [2.72, 1.5, s * 1.2], 0.18, [0.8, 0, s * 0.6]); P(k, [-3.0, 1.35, s * 1.25], 0.2, [-1, 0, s * 0.5]); P('brake', [-3.02, 1.05, s * 1.2], 0.2, [-1, 0, 0]); P('engine', [-3.62, 0.8, s * 0.75], 0.2, [-1, 0, 0]) }
  const plates = [-1, 1].flatMap((s) => Array.from({ length: 5 }, (_, i) => ({ side: s, x: 2.1 - i * 1.02, y: 0.72, z: s * 1.46, w: 0.95, h: 0.4, d: 0.13, c: i % 2 ? hull : '#ffffff' })))
  return new Ship('milkTruck', { len: 6.2, wid: 3.1, high: 3.2, body: g, guns: [], plates, lamps, parts: {}, funnels: [funnel(g, 0.9, 1.3, -1.2, 0.13, 1.5, { rake: 0, c: hull, band: '#ffffff' })], outline: [round(-3.4, 3.05, -1.6, 1.6, 0.5, 3)], hue: hull })
}

// ---------------------------------------------------------------- the School Bus as the fight has it: a front, and rows of back seats that follow it round a bend
export function busPart({ hull = '#ffc21a', front = false } = {}) {
  const g = new Geo(), r = rng(front ? 97 : 101), W = 1.6, D = 2.85, ink2 = '#43305f', x0 = -2.45, x1 = front ? 0.9 : 2.35, plan = round(x0, x1, -W, W, 0.4, 3)
  g.ink(ink2).prism(rect(x0 + 0.2, front ? 2.6 : x1 - 0.2, -1.3, 1.3), 0.08, 0.55, { bb: 0.16, bev: 0 }); g.ink('#2f2350').prism(inset(plan, 0.1), 0.5, 1.1, { bev: 0 }); for (const s of [-1, 1]) g.windows([x0 + 0.4, 0.55, s * 1.51], [x1 - x0 - 0.8, 0, 0], [0, 0.45, 0], [0, 0, s], front ? 18 : 28, 3, { rand: r, lit: 0.4, warm: ['#ff9db0', '#ffe9b0'] })
  g.ink(hull, { r: 0.34 }); if (front) g.prism([[2.75, -0.95], [2.75, 0.95], [2.45, 1.28], [0.6, 1.38], [0.6, -1.38], [2.45, -1.28]], 0.45, 1.8, { bev: 0.2, bb: 0.08 }); g.prism(plan, 1.06, 2.05, { bev: 0, bb: 0.05 }); g.prism(plan, 2.0, D, { bev: 0.36, top: { c: '#ffe08a' }, edge: { c: '#ffd451', d: 0.4 } })
  g.ink(ink2, { d: 0, r: 0.5 }); for (const s of [-1, 1]) for (const y of [1.16, 1.42, 1.72]) g.box((x0 + x1) / 2, y, s * (W + 0.01), x1 - x0 - 0.7, 0.05, 0.06, { bev: 0 })
  const n = front ? 3 : 5; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const x = x0 + 0.58 + i * 0.92; g.with(ink2, { d: 0 }, () => g.box(x, 1.86, s * W, 0.78, 0.58, 0.05, { bev: 0.02 })); g.with({ c: '#ffe9b0', g: 1.7, d: 0 }, () => g.box(x, 1.92, s * (W + 0.02), 0.66, 0.46, 0.03, { bev: 0 })); for (let k = 0; k < 3; k++) if (r() > 0.2) g.with(CLOTH[Math.floor(r() * CLOTH.length)], { d: 0 }, () => g.box(x - 0.2 + k * 0.2, 1.92, s * (W + 0.045), 0.13, 0.14 + r() * 0.12, 0.03, { bev: 0 })) }
  if (front) { // glass, grille, a bell on the roof, eyes
    g.ink('#8fc4ff', { r: 0.06, m: 0.3, d: 0, g: 0.5 }).face([[0.92, 1.95, -1.15], [0.92, 1.95, 1.15], [0.86, 2.5, 1.05], [0.86, 2.5, -1.05]], [1, 0, 0]); g.with(chrome.c, chrome, () => { for (let i = 0; i < 9; i++) g.box(2.74, 0.7, -0.64 + i * 0.16, 0.08, 0.8, 0.075, { bev: 0.02 }) }); g.with(ink2, { d: 0 }, () => { g.box(-0.6, D, 0, 1.5, 0.5, 1.7, { bev: 0.05 }) }); g.with('#ffffff', { d: 0 }, () => g.box(-0.6, D + 0.08, 0, 1.54, 0.3, 1.5, { bev: 0.02 }))
    g.sides((s) => { lampRing(g, 2.7, 1.2, s * 0.98, 0.26); mirrors(g, 0.9, 2.2, s * 1.45, s, ink2, 1.0) })
  } else { // a playground on every roof
    g.with('#4fb89a', { d: 0, r: 0.8 }, () => g.box(-0.05, D, 0, 3.6, 0.02, 2.2, { bev: 0 })); g.with('#ffffff', { d: 0 }, () => { g.sides((s) => g.box(-0.05, D + 0.02, s * 1.0, 3.3, 0.012, 0.05, { bev: 0 })); g.box(-0.05, D + 0.02, 0, 0.05, 0.012, 2.0, { bev: 0 }) }); crowd(g, 22, -1.8, 1.7, -1.0, 1.0, D + 0.02, r); g.with('#e2304a', { d: 0 }, () => g.box(-1.35, D, 0.55, 0.8, 0.32, 0.6, { bev: 0.03 }))
    g.ink(chrome.c, chrome).at(2.3, 0.85, 0, [0, 0, -1.5708], () => g.tube(0, 0, 0, 0.16, 0.6))
  }
  g.with('#f4efff', { d: 0 }, () => g.rail(inset(plan, 0.42), D, 0.13, 0.5, true)); g.sides((s) => tyre(g, x0 + 0.1, 0.75, s * 0.8, 0.52, 0.65))
  const lamps = [], P = (kind, p, q, dir, shape) => lamps.push({ kind, p, r: q, dir, shape })
  for (const s of [-1, 1]) { const k = s < 0 ? 'left' : 'right'; if (front) { P('head', [2.72, 1.2, s * 0.98], 0.27); P(k, [2.5, 1.62, s * 1.16], 0.18, [0.7, 0.4, s * 0.6]); P('red', [0.6, D + 0.02, s * 1.1], [0.16, 0.2, 0.2], [0, 1, 0]) } P(k, [-2.46, 2.2, s * 1.2], 0.2, [-1, 0, s * 0.4]); P('brake', [-2.5, 1.55, s * 1.15], 0.22, [-1, 0, 0]) }
  const guns = front ? [{ side: 0, x: 1.55, y: 2.0, z: 0, s: 1.35 }] : [-1, 1].flatMap((s) => Array.from({ length: 4 }, (_, i) => ({ side: s, x: 1.65 - i * 1.1, y: 1.24, z: s * 1.5, s: 1 })))
  const plates = [-1, 1].flatMap((s) => Array.from({ length: front ? 3 : 5 }, (_, i) => ({ side: s, x: (front ? 0.4 : 1.85) - i * 0.95, y: 0.76, z: s * 1.56, w: 0.9, h: 0.52, d: 0.15, c: i % 2 ? hull : '#ffb000' })))
  return new Ship(front ? 'busFront' : 'busSeats', { len: 5.2, mid: front ? 0.15 : 0, wid: 3.4, high: 3.5, body: g, guns, plates, lamps, parts: {}, funnels: [X(-2.6, 0.9, 1.3)], outline: [front ? [[2.95, -1.05], [2.95, 1.05], [2.5, 1.4], [0.9, 1.7], [-2.6, 1.7], [-2.6, -1.7], [0.9, -1.7], [2.5, -1.4]] : [[2.4, -1.7], [2.4, 1.7], [-2.6, 1.7], [-2.6, -1.7]]], hue: hull })
}

// ---------------------------------------------------------------- Wide Load: a whole house on a truck, dinner on the table
export function wideLoad({ roof = '#c9405e', wall = '#fff2e0', cab = '#e9e6fb' } = {}) {
  const g = new Geo(), r = rng(81), D = 1.35, W = 4.1, x0 = -7.4, x1 = 3.6
  const bed = [[x1, -W + 0.4], [x1, W - 0.4], [x1 - 0.4, W], [x0 + 0.3, W], [x0, W - 0.3], [x0, -W + 0.3], [x0 + 0.3, -W], [x1 - 0.4, -W]]
  g.ink('#43305f').prism(inset(bed, 0.5), 0.08, 0.7, { bb: 0.24, bev: 0 }); g.ink('#2f2350').prism(inset(bed, 0.2), 0.45, 1.05, { bev: 0 }); for (const s of [-1, 1]) g.windows([x0 + 0.7, 0.5, s * 3.91], [9.4, 0, 0], [0, 0.48, 0], [0, 0, s], 60, 3, { rand: r, lit: 0.45, warm: ['#ff9db0', '#ffe9b0'] })
  g.ink('#6b57b8', { r: 0.4 }).prism(bed, 1.0, D, { bev: 0.07, bb: 0.05, top: { c: '#79c06a', r: 0.95 }, edge: { c: '#ffffff', d: 0 } })
  // cab: small and square in front, under a wide striped board
  g.ink('#43305f').prism(rect(3.5, 6.2, -1.2, 1.2), 0.08, 0.6, { bb: 0.16, bev: 0 }); g.ink(cab, { r: 0.3 }).prism([[7.0, -0.9], [7.0, 0.9], [6.7, 1.15], [5.2, 1.2], [5.2, -1.2], [6.7, -1.15]], 0.5, 1.7, { bev: 0.14, bb: 0.06 }); g.prism(round(3.7, 5.4, -1.4, 1.4, 0.2, 2), 0.5, 2.55, { bev: 0.12, bb: 0.05, top: { c: '#ffffff' } }); g.with('#8d6bd8', { d: 0 }, () => g.sides((s) => g.box(4.55, 1.2, s * 1.4, 1.5, 0.24, 0.05, { bev: 0 })))
  g.ink('#8fc4ff', { r: 0.06, m: 0.3, d: 0, g: 0.5 }).face([[5.43, 1.78, -1.1], [5.43, 1.78, 1.1], [5.38, 2.35, 1.05], [5.38, 2.35, -1.05]], [1, 0, 0]); g.lights(3.8, 5.3, -1.4, 1.4, 1.6, 3, r, { rowH: 0.16 })
  const board = (x, y, z, w, turn, h = 0.42) => g.at(x, y, z, turn, () => { g.with('#ffc31f', { d: 0, r: 0.4 }, () => g.box(0, 0, 0, 0.09, h, w, { bev: 0.01 })); const n = Math.round(w / 0.34); for (let i = 0; i < n; i++) { const a = -w / 2 + i * w / n, b = a + w / n * 0.5, k = 0.14; for (const s of [-1, 1]) g.with('#43305f', { d: 0 }, () => g.face([[s * 0.052, 0.02, a], [s * 0.052, 0.02, b], [s * 0.052, h - 0.02, Math.min(w / 2, b + k)], [s * 0.052, h - 0.02, Math.min(w / 2, a + k)]], [s, 0, 0])) } })
  board(4.55, 2.62, 0, 3.6, 0, 0.5); board(x0 - 0.03, 0.95, 0, 7.4, 0); for (const s of [-1, 1]) { board(x1 + 0.06, 0.95, s * 2.75, 2.0, 0); board(-1.8, 0.96, s * (W + 0.05), 10.0, 1.5708, 0.36) }
  // the house: big, with a garage that has lost its door
  const hx0 = -5.6, hx1 = 0.4, hz = 2.05, H1 = D + 2.35, gable = (x0, x1, z, y, h, over, c) => { g.with(c, { r: 0.75, d: 1 }, () => { for (const s of [-1, 1]) { g.face([[x0 - over, y - 0.12, s * (z + over)], [x1 + over, y - 0.12, s * (z + over)], [x1 + over, y + h, 0], [x0 - over, y + h, 0]], [0, 1, s]); g.face([[x0 - over, y - 0.26, s * (z + over)], [x1 + over, y - 0.26, s * (z + over)], [x1 + over, y - 0.12, s * (z + over)], [x0 - over, y - 0.12, s * (z + over)]], [0, 0, s]); g.with('#fff2e0', { d: 0 }, () => { for (const e of [x0 - over, x1 + over]) g.face([[e, y - 0.26, s * (z + over)], [e, y - 0.12, s * (z + over)], [e, y + h, 0], [e, y + h - 0.16, 0]], [e > 0 ? 1 : e === x0 - over ? -1 : 1, 0, 0]) }) } }) }
  g.ink(wall, { r: 0.75, d: 0.5 }).box((hx0 + hx1) / 2, D, 0, hx1 - hx0, 2.35, hz * 2, { bev: 0 }); for (const x of [hx0, hx1]) g.face([[x, H1, -hz], [x, H1, hz], [x, H1 + 1.5, 0]], [x === hx0 ? -1 : 1, 0, 0]); gable(hx0, hx1, hz, H1, 1.62, 0.32, roof)
  g.with('#ffd9e4', { r: 0.75, d: 0.5 }, () => g.box(1.7, D, 0.55, 2.6, 1.5, 2.6, { bev: 0 })); g.at(1.7, 0, 0.55, () => { const y = D + 1.5; for (const e of [1.3]) g.with('#ffd9e4', { d: 0.5 }, () => g.face([[e, y, -1.3], [e, y, 1.3], [e, y + 0.85, 0]], [1, 0, 0])); gable(-1.3, 1.3, 1.3, y, 0.95, 0.2, roof) })
  g.with('#2a2046', { d: 0 }, () => g.box(3.0, D + 0.02, 0.55, 0.03, 1.2, 1.95, { bev: 0 })); g.with({ c: '#ffe9b0', g: 2.5, d: 0 }, () => g.box(3.03, D + 1.02, 0.55, 0.05, 0.08, 0.08, { bev: 0 })); g.with('#ffffff', { d: 0 }, () => { g.box(3.02, D + 1.2, 0.55, 0.08, 0.1, 2.2, { bev: 0 }); g.sides((s) => g.box(3.02, D, 0.55 + s * 1.05, 0.08, 1.25, 0.1, { bev: 0 })) }); g.with('#5fa8ff', { d: 0, r: 0.3 }, () => g.box(3.03, D + 0.05, 0.25, 0.1, 0.25, 0.42, { bev: 0.04 }))
  // windows with panes, one long lit dining room with the family in it
  const pane = (x, y, z, w, h, s, along = 'x', lit = 1) => { const B = (dw, dh, dd, k) => along === 'x' ? g.box(x, y + (h - dh) / 2, z + s * k, dw, dh, dd, { bev: 0 }) : g.box(x + s * k, y + (h - dh) / 2, z, dd, dh, dw, { bev: 0 }); g.with('#ffffff', { d: 0 }, () => B(w + 0.12, h + 0.12, 0.05, 0.01)); g.with({ c: lit ? '#ffe3a0' : '#4a4680', g: lit ? 2.1 : 0, d: 0, r: 0.2 }, () => B(w, h, 0.05, 0.025)); g.with('#ffffff', { d: 0 }, () => { B(0.035, h, 0.05, 0.035); B(w, 0.035, 0.05, 0.035) }) }
  for (const s of [-1, 1]) { for (const [x, l] of [[-4.9, 1], [-3.7, 0], [-1.6, 1], [-0.4, 1]]) pane(x, D + 1.45, s * hz, 0.62, 0.66, s, 'x', s > 0 || l); pane(-4.7, D + 0.42, s * hz, 0.62, 0.7, s, 'x', s < 0) }
  for (const s of [-1, 1]) { g.with('#ffffff', { d: 0 }, () => g.box(-2.05, D + 0.34, s * hz, 2.75, 0.92, 0.07, { bev: 0 })); g.with({ c: '#ffdc8c', g: 2.4, d: 0 }, () => g.box(-2.05, D + 0.4, s * (hz + 0.02), 2.62, 0.8, 0.05, { bev: 0 })); g.with('#8a4f5a', { d: 0 }, () => g.box(-2.05, D + 0.62, s * (hz + 0.05), 1.9, 0.07, 0.05, { bev: 0 })); ;[-2.95, -2.5, -1.95, -1.4, -1.05].forEach((x, i) => { const h = [0.36, 0.22, 0.26, 0.34, 0.2][i]; g.with(['#5b78d8', '#ff6a7a', '#43a08a', '#8d6bd8', '#ff9db4'][i], { d: 0 }, () => g.box(x, D + 0.42, s * (hz + 0.055), 0.2, h + 0.06, 0.04, { bev: 0 })); g.with(['#c98f6b', '#ffd9bd', '#ffd9bd', '#7a4f3c', '#ffd9bd'][i], { d: 0 }, () => g.box(x, D + 0.48 + h, s * (hz + 0.055), 0.15, 0.16, 0.04, { bev: 0.02 })) }); g.with('#ff6a7a', { d: 0 }, () => g.tri([-2.2, D + 1.0, s * (hz + 0.06)], [-1.9, D + 1.0, s * (hz + 0.06)], [-2.05, D + 1.18, s * (hz + 0.06)], [0, 0, s])) }
  pane(hx0, D + 1.4, -0.8, 0.6, 0.66, -1, 'z'); pane(hx0, D + 1.4, 0.8, 0.6, 0.66, -1, 'z', 0); pane(hx1, D + 1.55, -1.35, 0.55, 0.6, 1, 'z'); pane(hx1, H1 + 0.35, 0, 0.5, 0.55, 1, 'z')
  g.with('#8d4f78', { d: 0 }, () => g.box(hx1 + 0.02, D, -1.35, 0.08, 1.0, 0.55, { bev: 0.01 })); g.with('#ffffff', { d: 0 }, () => { g.box(hx1 + 0.45, D, -1.35, 0.9, 0.1, 1.2, { bev: 0.02 }); for (const z of [-1.9, -0.8]) g.bar([hx1 + 0.82, D, z], [hx1 + 0.82, D + 1.15, z], 0.045, 6) }); g.with(roof, { d: 0.6, r: 0.7 }, () => g.at(hx1 + 0.42, D + 1.12, -1.35, [0, 0, -0.16], () => g.box(0, 0, 0, 1.0, 0.1, 1.45)))
  for (const [x, s] of [[-4.2, 1], [-1.2, 1], [-4.2, -1], [-1.2, -1]]) g.at(x, H1 + 0.42, s * 1.32, () => { g.with(wall, { d: 0 }, () => g.box(0, 0, 0, 0.8, 0.55, 0.8, { bev: 0 })); g.with({ c: '#ffe3a0', g: 2, d: 0 }, () => g.box(0, 0.12, s * 0.4, 0.42, 0.36, 0.04, { bev: 0 })); g.with(roof, { d: 0 }, () => { for (const k of [-1, 1]) g.face([[k * 0.52, 0.5, -0.5 * s], [k * 0.52, 0.5, 0.52 * s], [0, 0.88, 0.52 * s], [0, 0.88, -0.5 * s]], [k, 1, 0]) }); g.with(wall, { d: 0 }, () => g.face([[-0.4, 0.54, s * 0.4], [0.4, 0.54, s * 0.4], [0, 0.84, s * 0.4]], [0, 0, s])) })
  g.with('#b56a80', { r: 0.8 }, () => g.box(-3.0, H1 + 0.5, 0.55, 0.62, 1.75, 0.62, { bev: 0.03 })); g.with('#43305f', { d: 0 }, () => g.box(-3.0, H1 + 2.25, 0.55, 0.4, 0.05, 0.4, { bev: 0 }))
  // garden: path, trees, a swing, washing, a fence, a letter box, and a village that rents the lawn
  g.with('#ffe3c6', { d: 0, r: 0.9 }, () => { g.box(2.3, D, -1.6, 2.4, 0.02, 0.5, { bev: 0 }); g.box(3.28, D, 0.55, 0.5, 0.02, 2.0, { bev: 0 }) }); for (const [x, z, k] of [[2.7, -3.2, 5], [-6.6, 3.0, 6], [-6.6, -2.8, 5.4], [1.4, 3.1, 4.4], [2.9, 3.2, 3.4]]) tree(g, x, D, z, r, k)
  laundry(g, [-6.4, D + 1.4, 1.2], [-6.4, D + 1.4, -1.4], r, 12); g.with('#ffffff', { d: 0 }, () => { g.bar([-6.4, D, 1.2], [-6.4, D + 1.4, 1.2], 0.03, 4); g.bar([-6.4, D, -1.4], [-6.4, D + 1.4, -1.4], 0.03, 4) }); for (const s of [-1, 1]) { village(g, -5.4, 0.3, s * 3.1, s * 3.35, D, 17, r, 1.05); village(g, -5.2, 0, s * 2.6, s * 2.8, D, 12, r, 1.05) }
  g.with('#ffffff', { d: 0, r: 0.6 }, () => { const F = inset(bed, 0.22); for (let i = 0; i < F.length; i++) { const a = F[i], b = F[(i + 1) % F.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 0.24); g.bar([a[0], D + 0.17, a[1]], [b[0], D + 0.17, b[1]], 0.018, 3); for (let j = 0; j < n; j++) g.box(lerp(a[0], b[0], j / n), D, lerp(a[1], b[1], j / n), 0.07, 0.28, 0.07, { bev: 0 }) } }); crowd(g, 26, -7, 3, -3.6, 3.6, D, r)
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) tyre(g, x0 + 0.2, 0.62, s * (1.1 + i * 1.7), 0.5, 0.75); g.with(chrome.c, chrome, () => g.sides((s) => g.tube(3.9, 0.7, s * 1.56, 0.15, 2.7, { seg: 10, open: true }))); g.sides((s) => { lampRing(g, 6.95, 1.15, s * 0.86, 0.24); mirrors(g, 5.3, 2.05, s * 1.35, s, cab, 1.0) })
  const B = new Geo().ink(chrome.c, chrome); B.prism([[-0.2, 0], [0.2, 0.15], [0.34, 0.7], [0.34, 2.1], [0.2, 2.65], [-0.2, 2.8]], 0, 0.5, { bev: 0.15, bb: 0.15 }); const bumper = new T.Group(); bumper.add(part(B.bake({ maxEdge: 0 }))); bumper.position.set(7.0, 0.3, -1.4)
  const lamps = [], P = (kind, p, r, dir, shape) => lamps.push({ kind, p, r, dir, shape })
  for (const s of [-1, 1]) { const k = s < 0 ? 'left' : 'right'; P('head', [6.97, 1.15, s * 0.86], 0.25); P(k, [6.75, 1.62, s * 1.05], 0.17, [0.7, 0.4, s * 0.6]); P(k, [x1 + 0.12, 1.55, s * 3.6], 0.24, [1, 0.3, s * 0.4]); P(k, [x0 - 0.1, 1.5, s * 3.75], 0.26, [-1, 0.2, s * 0.4]); P('brake', [x0 - 0.1, 1.5, s * 3.1], 0.26, [-1, 0.1, 0]); P('beacon', [4.55, 3.12, s * 1.5], 0.16, [0, 1, 0]); P('beacon', [x0 + 0.3, D + 0.3, s * 3.75], 0.16, [0, 1, 0]); for (let i = 0; i < 2; i++) P('engine', [x0 - 0.5, 0.62, s * (1.1 + i * 1.7)], 0.2, [-1, 0, 0]) }
  const guns = [], plates = []; for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) guns.push({ side: s, x: 2.6 - i * 1.25, y: 0.86, z: s * 3.88, s: 1.1 }); for (let i = 0; i < 9; i++) plates.push({ side: s, x: 2.75 - i * 1.13, y: 0.7, z: s * 3.98, w: 1.06, h: 0.5, d: 0.16, c: i % 2 ? '#7b66cc' : '#6b57b8' }) }
  return new Ship('wideLoad', { len: 15, wid: 8.4, high: 6, body: g, bake: { maxEdge: 0.8, cell: 0.1 }, guns, plates, lamps, parts: { bumper }, funnels: [X(-3, H1 + 2.3, 0.55), X(3.9, 3.4, 1.56)], outline: [[[7.4, -1.1], [7.4, 1.1], [5.4, 1.55], [3.75, 1.55], [3.75, 3.7], [3.2, 4.2], [-7.1, 4.2], [-7.5, 3.8], [-7.5, -3.8], [-7.1, -4.2], [3.2, -4.2], [3.75, -3.7], [3.75, -1.55], [5.4, -1.55]]], hue: roof })
}

// ---------------------------------------------------------------- Gloria: long, low, open, chrome and cream, a scarf that never settles
export function gloria({ body = '#fff6de', seat = '#d0244c', scarf = '#ff5f9a' } = {}) {
  const g = new Geo(), r = rng(91), cream = { c: body, r: 0.2, d: 0.10 }, X0 = -7.8, X1 = 7.6, cr = { ...chrome }, inkd = { c: '#5a4478', r: 0.5, d: 0 }
  const key = (x, k) => { let i = 0; while (i < k.length - 2 && x > k[i + 1][0]) i++; const [a, p] = k[i], [b, q] = k[i + 1]; return lerp(p, q, smooth(a, b, x)) }
  // plan: a pinched waist, wide shoulders, a tail that narrows. fend: the line of the wings, which end as fins. mid: the bonnet and the boot, crowned
  const half = [[X0, 1.02], [-6.4, 1.62], [-4.2, 1.86], [-1.2, 1.62], [2.6, 1.82], [5.4, 1.72], [6.9, 1.42], [X1, 0.9]], fend = [[X0, 1.7], [-7.0, 2.15], [-5.4, 2.1], [-3.4, 1.78], [-1, 1.62], [3, 1.66], [6, 1.5], [X1, 1.12]], mid = [[X0, 1.02], [-6.6, 1.5], [-4.4, 1.76], [-3, 1.66], [1.2, 1.62], [2.4, 1.72], [5.6, 1.46], [X1, 0.95]]
  const xs = Array.from({ length: 61 }, (_, i) => lerp(X0, X1, i / 60)), open = (x) => x > -2.75 && x < 1.0
  g.loft(xs.map((x) => { const w = key(x, half), f = key(x, fend), m = key(x, mid), fin = smooth(-4.6, -7, x), low = 0.30 + 0.24 * smooth(5.8, X1, x) + 0.34 * smooth(-6, X0, x), groove = 0.07 * (1 - fin); return { x, p: [[m, 0], [m - 0.015, w * 0.3], [m - 0.05, w * 0.555], [m - 0.05 - groove, w * 0.60], [lerp(f - 0.1, m - 0.1, 0.45 + 0.5 * fin), w * lerp(0.66, 0.84, fin)], [f - 0.015, w * lerp(0.76, 0.93, fin)], [f, w * lerp(0.84, 0.965, fin)], [f - 0.05, w * lerp(0.93, 0.99, fin)], [f - 0.22 - fin * 0.4, w], [1.13, w * 1.02], [1.02, w * 1.045], [0.92, w * 1.02], [0.66, w * 1.0], [0.5, w * 0.985], [low, w * 0.9], [0.12, w * 0.6], [0.1, 0]], inks: open(x) ? [null, null] : undefined } }), { out: -1, inks: [cream, cream, cream, cr, cream, cream, cream, cream, cream, cr, cr, { c: '#5a4478', r: 0.3, d: 0 }, { ...cr, d: 0.5 }, cr, inkd, { c: '#43305f' }] })
  // chrome flutes along her flank and a bright rim round the cockpit
  for (const s of [-1, 1]) { for (let i = 0; i < 46; i++) { const x = -6.2 + i * 0.27; g.with(cr.c, cr, () => g.box(x, 0.54, s * (key(x, half) + 0.005), 0.1, 0.3, 0.06, { bev: 0.02 })) } }
  const cz = 0.99, rim = [[-2.86, -0.86], [-2.86, 0.86], [-2.62, cz], [0.9, cz], [1.05, 0.9], [1.05, -0.9], [0.9, -cz], [-2.62, -cz]]; g.with(cr.c, cr, () => { rim.forEach((p, i) => { const q = rim[(i + 1) % rim.length]; g.bar([p[0], 1.655, p[1]], [q[0], 1.655, q[1]], 0.055, 6) }) })
  g.with(seat, { r: 0.4, d: 0 }, () => { g.box(-0.9, 0.78, 0, 3.8, 0.08, 1.96, { bev: 0 }); for (const x of [-0.35, -2.0]) { g.box(x, 0.84, 0, 0.9, 0.32, 1.76, { bev: 0.12 }); g.box(x - 0.5, 0.84, 0, 0.28, 0.98, 1.8, { bev: 0.13 }) } }); g.with('#ffd0da', { d: 0 }, () => { for (const x of [-0.35, -2.0]) for (let i = 0; i < 7; i++) { g.box(x, 1.165, -0.72 + i * 0.24, 0.74, 0.02, 0.025, { bev: 0 }); g.box(x - 0.36, 1.2, -0.72 + i * 0.24, 0.02, 0.52, 0.025, { bev: 0 }) } })
  for (const s of [-1, 1]) g.with('#ff9db4', { r: 0.5, d: 0 }, () => g.face([[-2.8, 0.8, s * cz], [1.0, 0.8, s * cz], [1.0, 1.66, s * cz], [-2.8, 1.66, s * cz]], [0, 0, -s])); g.with('#ff9db4', { r: 0.5, d: 0 }, () => { g.face([[-2.8, 0.8, -cz], [-2.8, 0.8, cz], [-2.8, 1.68, cz], [-2.8, 1.68, -cz]], [1, 0, 0]); g.box(0.94, 0.82, 0, 0.3, 0.8, 1.94, { bev: 0.08 }) }); g.with({ c: '#aef3e2', g: 1.6, d: 0 }, () => { for (const z of [-0.5, 0.2, 0.5]) g.box(0.785, 1.28, z, 0.02, 0.16, 0.2, { bev: 0 }) })
  g.at(0.5, 1.3, 0.42, [0, 0, 0.9], () => g.with('#ffffff', { d: 0 }, () => g.lathe([[0.24, 0], [0.275, 0.025], [0.24, 0.05], [0.2, 0.025], [0.24, 0]], 16)))
  g.with('#fff9ee', { r: 0.7, d: 0 }, () => { for (let i = 0; i < 4; i++) g.at(-3.02 - i * 0.17, 1.72 + (i % 2) * 0.03, 0, [Math.PI / 2, 0, 0], () => g.at(0, -0.92 + i * 0.03, 0, () => g.tube(0, 0, 0, 0.12, 1.84 - i * 0.06, { seg: 8 }))) }) // the roof, folded away for good
  g.with({ c: '#dff4ff', r: 0.03, m: 0.25, d: 0, g: 0.32 }, () => { const A = [[0.98, -1.5], [1.5, -1.06], [1.68, 0], [1.5, 1.06], [0.98, 1.5]]; for (let i = 0; i < 4; i++) { const a = A[i], b = A[i + 1]; for (const f of [1, -1]) g.face([[a[0], 1.64, a[1]], [b[0], 1.68, b[1]], [b[0] - 0.46, 2.34, b[1] * 0.9], [a[0] - 0.46, 2.22, a[1] * 0.9]].map((q) => [q[0] + f * 0.012, q[1], q[2]]), [f, 0.3 * f, 0]) } }); g.with(cr.c, cr, () => { const A = [[0.52, 2.22, -1.35], [1.04, 2.34, -0.95], [1.22, 2.34, 0], [1.04, 2.34, 0.95], [0.52, 2.22, 1.35]], B0 = [[0.98, 1.64, -1.5], [1.5, 1.68, -1.06], [1.68, 1.7, 0], [1.5, 1.68, 1.06], [0.98, 1.64, 1.5]]; for (let i = 0; i < 4; i++) { g.bar(A[i], A[i + 1], 0.045, 5); g.bar(B0[i], B0[i + 1], 0.045, 5) } for (const i of [0, 4]) g.bar(B0[i], A[i], 0.045, 5) })
  // she herself, at a scale only a film star would allow
  g.at(-0.5, 1.2, 0.42, () => g.scale(1.15, 1.15, 1.15, () => { g.with('#ffffff', { d: 0 }, () => g.prism(ring(0.22, 10), 0, 0.42, { bev: 0.1 })); g.with('#ffd9bd', { d: 0 }, () => g.lathe([[0, 0.4], [0.13, 0.46], [0.16, 0.58], [0.12, 0.7], [0, 0.74]], 10)); g.with(scarf, { d: 0 }, () => { g.lathe([[0.17, 0.5], [0.21, 0.62], [0.16, 0.76], [0, 0.82]], 12, { from: 0.8, to: 5.5 }); g.lathe([[0.13, 0.36], [0.21, 0.4], [0.13, 0.47]], 10) }); g.with('#2c2547', { d: 0, r: 0.1 }, () => g.box(0.15, 0.56, 0, 0.05, 0.09, 0.3, { bev: 0.01 })); g.with('#fff0d6', { d: 0 }, () => { g.bar([0.05, 0.36, 0.2], [0.3, 0.7, 0.5], 0.055, 5); g.box(0.31, 0.68, 0.51, 0.05, 0.2, 0.035, { bev: 0 }); g.box(0.31, 0.68, 0.57, 0.05, 0.19, 0.035, { bev: 0 }) }) }))
  // behind her a pool with parasols, sunbathers, then the spare wheel between the fins
  g.with('#ffffff', { d: 0, r: 0.3 }, () => g.prism(round(-5.7, -3.75, -0.74, 0.74, 0.3, 3), 1.55, 1.84, { bev: 0.04 })); g.with({ c: '#2fc6da', r: 0.04, d: 0, g: 0.55 }, () => g.flat(round(-5.55, -3.9, -0.6, 0.6, 0.24, 3), 1.852)); g.with({ c: '#aef6f4', d: 0, g: 0.8 }, () => { for (let i = 0; i < 9; i++) g.box(-5.4 + r() * 1.3, 1.855, -0.5 + r(), 0.22, 0.004, 0.025, { bev: 0 }) })
  for (let i = 0; i < 9; i++) { const x = -5.7 + i * 0.26, s = i % 2 ? 1 : -1; g.with(i % 3 ? '#ff7fae' : '#ffffff', { d: 0 }, () => { g.bar([x, 1.7, s * 0.95], [x, 2.02, s * 0.95], 0.012, 3); g.at(x, 1.97, s * 0.95, () => g.lathe([[0.16, 0], [0, 0.09]], 8)) }) } crowd(g, 14, -5.7, -3.7, -1.05, -0.8, 1.72, r); crowd(g, 14, -5.7, -3.7, 0.8, 1.05, 1.72, r)
  g.at(-7.1, 1.75, 0, [0, 0, 0.35], () => tyre(g, 0.3, 0, 0, 0.66, 0.5, { seg: 24 }))
  for (const s of [-1, 1]) g.at(0, 0, s * 1.12, [-Math.PI / 2, 0, 0], () => { g.with(cream.c, cream, () => g.prism([[-4.3, 1.85], [-6.6, 2.75], [-9.0, 4.05], [-8.55, 3.1], [-8.15, 2.1], [-7.7, 1.3], [-5.0, 1.4]], -0.15, 0.15, { bev: 0.05, bb: 0.05, both: true })); g.with(cr.c, cr, () => { g.bar([-4.3, 0, 1.87], [-6.6, 0, 2.78], 0.085, 6); g.bar([-6.6, 0, 2.78], [-9.0, 0, 4.08], 0.085, 6); g.bar([-9.0, 0, 4.05], [-8.5, 0, 3.0], 0.07, 6) }) })
  // portholes in two rows down her whole length, a silver bird on the bonnet
  for (const s of [-1, 1]) for (const [y, k] of [[1.3, 1.004], [1.44, 1.0]]) for (let i = 0; i < 74; i++) { const x = -5.6 + i * 0.158; const w = key(x, half), a = Math.atan2(key(x + 0.1, half) - w, 0.1) * -s; g.at(x, y, s * (w * k + 0.012), a, () => g.windows([-0.05, -0.04, 0], [0.1, 0, 0], [0, 0.08, 0], [0, 0, s], 1, 1, { rand: r, lit: 0.86, size: [0.062, 0.062], warm: ['#ffe2a0', '#fff0c8'] })) }
  g.with(cr.c, cr, () => { g.box(4.4, 1.6, 0, 5.4, 0.13, 0.12, { bev: 0.04 }); g.at(6.55, 1.42, 0, [0, 0, 0.3], () => { g.prism([[0.7, 0], [-0.3, 0.09], [-0.3, -0.09]], 0, 0.16, { bev: 0.05 }); g.sides((s) => g.at(-0.1, 0.1, 0, [s * -0.6, 0, 0], () => g.prism([[0.2, 0], [-0.75, s * 0.85], [-0.42, s * 0.08]], 0, 0.06, { bev: 0.02 }))) }) })
  // the face: brows over twin lamps, a wide mouth of chrome
  g.with(cr.c, cr, () => { g.prism([[7.62, -1.0], [7.82, -0.7], [7.82, 0.7], [7.62, 1.0], [7.2, 1.2], [7.2, -1.2]], 0.42, 0.82, { bev: 0.1, bb: 0.1 }) }); g.with('#2c2547', { d: 0, r: 0.3 }, () => g.box(7.83, 0.5, 0, 0.04, 0.24, 1.36, { bev: 0 })); g.with(cr.c, cr, () => { for (let i = 0; i < 12; i++) g.box(7.86, 0.5, -0.62 + i * 0.113, 0.07, 0.24, 0.05, { bev: 0.015 }) }); for (const s of [-1, 1]) { g.with(cream.c, cream, () => { for (const [z, x] of [[0.82, 7.5], [1.2, 7.36]]) g.at(x, 1.02, s * z, [0, 0, -1.5708], () => g.lathe([[0, -1.9], [0.16, -1.3], [0.24, -0.6], [0.26, -0.05]], 14)) }) }
  const B = new Geo().ink(chrome.c, chrome); B.prism([[-1.3, 0.0], [-0.4, 0.0], [0.28, 0.62], [0.42, 1.4], [0.42, 2.4], [0.28, 3.18], [-0.4, 3.8], [-1.3, 3.8], [-1.1, 3.5], [-0.3, 3.3], [0.0, 2.6], [0.0, 1.2], [-0.3, 0.5], [-1.1, 0.3]], 0, 0.34, { bev: 0.12, bb: 0.12 }); for (const z of [1.15, 2.65]) B.at(0.3, 0.2, z, [0, 0, -1.5708], () => B.lathe([[0.33, -0.3], [0.33, 0.05], [0.26, 0.3], [0.13, 0.5], [0, 0.56]], 16)); const bumper = new T.Group(); bumper.add(part(B.bake({ maxEdge: 0 }))); bumper.position.set(7.62, 0.2, -1.9)
  g.with(cr.c, cr, () => { g.prism([[-7.7, -1.35], [-7.7, 1.35], [-8.05, 1.1], [-8.05, -1.1]], 0.42, 0.78, { bev: 0.1, bb: 0.1 }); g.sides((s) => { for (const y of [2.62, 2.24]) g.at(-8.1, y, s * 1.12, [0, 0, 1.5708], () => g.lathe([[0.02, -1.1], [0.2, -0.3], [0.27, 0.05], [0.25, 0.15]], 14)) }) }); g.sides((s) => tyre(g, -7.0, 0.7, s * 0.5, 0.42, 0.95))
  const lamps = [], P = (kind, p, r, dir, shape) => lamps.push({ kind, p, r, dir, shape })
  for (const s of [-1, 1]) { const k = s < 0 ? 'left' : 'right'; for (const z of [0.82, 1.2]) { const x = z > 1 ? 7.42 : 7.56; lampRing(g, x, 1.0, s * z, 0.18); P('head', [x + 0.02, 1.0, s * z], 0.19) } P(k, [6.95, 0.98, s * 1.5], 0.15, [0.6, 0, s * 0.8]); P(k, [-7.72, 1.25, s * 1.02], 0.18, [-1, 0, s * 0.5]); P('brake', [-8.24, 2.62, s * 1.12], [0.8, 0.24, 0.24], [-1, 0, 0]); P('brake', [-8.24, 2.24, s * 1.12], [0.8, 0.24, 0.24], [-1, 0, 0]); P('engine', [-7.88, 0.7, s * 0.5], 0.17, [-1, 0, 0]) }
  const guns = []; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = 5.0 - i * 0.78; guns.push({ side: s, x, y: 0.72, z: s * (key(x, half) - 0.02), s: 1.15 }) }
  const plates = []; for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const x = 5.1 - i * 1.32; plates.push({ side: s, x, y: 1.34, z: s * (key(x, half) - 0.05), w: 1.28, h: 0.05, d: 0.16, c: '#ffffff' }) }
  // the scarf: a long cloth moved by code
  const N = 30, sg = new T.PlaneGeometry(1, 1, N, 4), sm = hazy(new T.MeshStandardMaterial({ color: scarf, roughness: 0.55, side: T.DoubleSide, emissive: scarf, emissiveIntensity: 0.22 })), sc = new T.Mesh(sg, sm); sc.castShadow = true; sc.frustumCulled = false
  const ship = new Ship('gloria', { len: 15.8, wid: 3.8, high: 3.3, body: g, bake: { maxEdge: 0.8 }, guns, gunKind: 'slim', plates, lamps, parts: { bumper, scarf: sc }, funnels: [], outline: [[[8.05, -0.9], [8.05, 0.9], [7.0, 1.7], [5.4, 1.85], [2.6, 1.95], [-1.2, 1.75], [-4.2, 2.0], [-6.4, 1.75], [-8.0, 1.2], [-8.0, 0.8], [-7.0, 0.55], [-7.0, -0.55], [-8.0, -0.8], [-8.0, -1.2], [-6.4, -1.75], [-4.2, -2.0], [-1.2, -1.75], [2.6, -1.95], [5.4, -1.85], [7.0, -1.7]]], hue: body })
  /** time moves it; pull 0..1 is how fast she goes, turn bends it */
  ship.wave = (t, pull = 1, turn = 0) => { const p = sg.attributes.position; for (let j = 0; j <= 4; j++) for (let i = 0; i <= N; i++) { const k = i / N, w = 0.16 + 0.34 * Math.sin(k * 2.7) * (1 - 0.3 * k), a = k * 7.5 - t * 2.6, e = j / 4 - 0.5; p.setXYZ(j * (N + 1) + i, -0.72 - k * 9.2 * (0.6 + 0.4 * pull), 1.84 + 1.15 * Math.sin(k * 1.7) + Math.sin(a) * 0.26 * k + e * 0.34 * Math.cos(a), 0.44 + e * w * 1.9 + Math.sin(a * 0.75 + 1) * 0.62 * k + turn * k * k * 4) } p.needsUpdate = true; sg.computeVertexNormals(); return ship }
  return ship.wave(0)
}

// ---------------------------------------------------------------- everybody else: rush hour, and hulks at the kerb
const crafts = {}
/** four plain ships in one white hull each, tinted by the fleet: van, saloon, tug, barge */
function craft(kind) {
  if (crafts[kind]) return crafts[kind]
  const g = new Geo(), r = rng({ van: 101, saloon: 111, tug: 121, barge: 131 }[kind]), paint = { t: 1, r: 0.34 }, lamps = [], P = (k, p, q, dir) => lamps.push({ kind: k, p, r: q, dir })
  const S = { van: { L: 5.4, W: 2.8, D: 1.35 }, saloon: { L: 6.6, W: 2.5, D: 1.15 }, tug: { L: 4.2, W: 2.5, D: 1.5 }, barge: { L: 8.6, W: 3.0, D: 1.0 } }[kind], x1 = S.L / 2, x0 = -x1, w = S.W / 2, D = S.D
  const plan = kind === 'saloon' ? [[x1, -0.45], [x1, 0.45], [x1 - 1.4, w], [x0 + 1.0, w], [x0, w * 0.6], [x0, -w * 0.6], [x0 + 1.0, -w], [x1 - 1.4, -w]] : kind === 'tug' ? [[x1, -0.5], [x1, 0.5], [x1 - 0.8, w], [x0 + 0.6, w], [x0, w * 0.5], [x0, -w * 0.5], [x0 + 0.6, -w], [x1 - 0.8, -w]] : round(x0, x1, -w, w, 0.35, 2)
  g.ink('#43305f').prism(inset(plan, 0.16), 0.08, 0.45, { bb: 0.14, bev: 0 }); g.ink('#ffffff', paint).prism(plan, 0.4, D, { bev: 0.12, bb: 0.08, top: { c: '#ffe9d8', t: 0.55, r: 0.6 }, edge: { c: '#ffffff', t: 0.4, d: 0 } })
  for (const s of [-1, 1]) g.windows([x0 + 0.9, 0.55, s * (w + 0.002)], [S.L - 2.3, 0, 0], [0, D - 0.75, 0], [0, 0, s], Math.floor((S.L - 2.3) / 0.13), Math.max(1, Math.round((D - 0.75) / 0.14)), { rand: r })
  if (kind === 'van') { g.ink('#ffffff', paint).prism(round(x0 + 0.25, x1 - 0.9, -w + 0.12, w - 0.12, 0.3, 2), D - 0.02, D + 1.25, { bev: 0.16, top: { c: '#ffffff', t: 0.3 } }); g.lights(x0 + 0.6, x1 - 1.3, -w + 0.12, w - 0.12, D + 0.3, 4, r, { rowH: 0.15 }); village(g, x0 + 0.6, x1 - 1.4, -0.7, 0.7, D + 1.25, 7, r); g.ink('#8fc4ff', { r: 0.06, m: 0.3, d: 0, g: 0.5 }).box(x1 - 0.9, D + 0.45, 0, 0.06, 0.5, S.W - 0.9, { bev: 0 }) }
  if (kind === 'saloon') { g.ink('#ffffff', { ...paint, t: 0.35 }).prism([[1.3, -0.85], [1.3, 0.85], [-1.7, 0.85], [-1.7, -0.85]], D - 0.02, D + 0.85, { bev: 0.1, topOut: [[0.6, -0.68], [0.6, 0.68], [-1.2, 0.68], [-1.2, -0.68]] }); g.lights(-1.45, 0.9, -0.8, 0.8, D + 0.15, 3, r, { rowH: 0.14 }); funnel(g, -0.5, D + 0.8, 0, 0.2, 0.7, { c: '#fff0d6' }); village(g, 1.5, 2.6, -0.4, 0.4, D, 3, r); laundry(g, [-1.7, D + 0.7, 0], [x0 + 0.3, D + 0.4, 0], r, 7) }
  if (kind === 'tug') { g.ink('#fff4e2', { r: 0.45 }).prism(round(-0.9, 1.0, -0.8, 0.8, 0.2, 2), D - 0.02, D + 0.9, { bev: 0.08, top: { c: '#ffffff', t: 1 } }); g.lights(-0.8, 0.9, -0.8, 0.8, D + 0.2, 3, r, { rowH: 0.2 }); funnel(g, -0.55, D + 0.9, 0, 0.26, 0.9, { c: '#fff0d6' }); mast(g, 0.6, D + 0.9, 0, 0.8) }
  if (kind === 'barge') { g.ink('#fff4e2', { r: 0.45 }).prism(round(x1 - 2.4, x1 - 0.6, -1.1, 1.1, 0.2, 2), D - 0.02, D + 0.95, { bev: 0.08, top: { c: '#ffffff', t: 1 } }); g.lights(x1 - 2.3, x1 - 0.7, -1.1, 1.1, D + 0.15, 4, r, { rowH: 0.17 }); for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) { const n = Math.floor(r() * 3.6); for (let k = 0; k < n; k++) g.with(BOXES[Math.floor(r() * BOXES.length)], { d: 0, r: 0.55 }, () => g.box(x0 + 0.5 + i * 0.5, D + k * 0.24, -1.05 + j * 0.42, 0.46, 0.23, 0.38, { bev: 0 })) } }
  g.with('#f4efff', { d: 0 }, () => g.rail(inset(plan, 0.08), D, 0.1, 0.6, true)); g.with(chrome.c, chrome, () => { g.box(x1 + 0.02, 0.42, 0, 0.28, 0.32, S.W * (kind === 'saloon' ? 0.55 : 0.92), { bev: 0.09, bb: 0.09 }); g.box(x0 - 0.02, 0.42, 0, 0.2, 0.26, S.W * 0.7, { bev: 0.07, bb: 0.07 }) }); crowd(g, 8, x0 + 0.5, x1 - 0.8, -w + 0.2, w - 0.2, D, r)
  const hz = kind === 'saloon' ? 0.42 : w * 0.66; for (const s of [-1, 1]) { const k = s < 0 ? 'left' : 'right'; P('head', [x1 + 0.03, 0.98 * D * 0.85, s * hz], 0.2, [1, 0, 0]); P('brake', [x0 - 0.05, D * 0.85, s * w * 0.5], 0.17, [-1, 0, 0]); P(k, [x1 - (kind === 'saloon' ? 1.0 : 0.12), D * 0.85, s * w * (kind === 'saloon' ? 0.86 : 0.93)], 0.14, [0.5, 0, s]); P(k, [x0 + 0.15, D * 0.85, s * w * 0.85], 0.14, [-0.6, 0, s]) } tyre(g, x0 + 0.1, 0.65, 0, 0.45, 0.6, { seg: 14 })
  return crafts[kind] = { geo: g.bake({ maxEdge: 1.0 }), lamps, L: S.L, W: S.W }
}
/** many plain ships at once: list = [{ kind, x, z, a, c (paint), head, brake, left, right, wreck }]. Returns a Group; group.set(i, { x, z, a, ... }) moves one */
export function fleet(list) {
  const G = new T.Group(), M = new T.Matrix4(), c = new T.Color(); G.name = 'fleet'; const slot = []
  for (const kind of ['van', 'saloon', 'tug', 'barge']) {
    const l = list.map((q, i) => [q, i]).filter(([q]) => q.kind === kind); if (!l.length) continue
    const C = craft(kind), m = many(C.geo, l.length), k = new T.InstancedMesh(unit('dome'), lampMat(), l.length * C.lamps.length); k.frustumCulled = false; G.add(m, k)
    l.forEach(([q, i], n) => { slot[i] = { m, k, n, C, q }; m.setColorAt(n, col(q.c ?? '#ffffff')); if (q.wreck) m.state.setXYZW(n, 1, 0.75, 0.75, 1) })
    for (let i = 0; i < l.length * C.lamps.length; i++) k.setColorAt(i, col('#000000'))
  }
  G.set = (i, d = {}) => { const s = slot[i], q = Object.assign(s.q, d); M.compose(X(q.x, q.y ?? 0, q.z), new T.Quaternion().setFromEuler(new T.Euler(q.roll ?? 0, -(q.a ?? 0), q.pitch ?? 0, 'YXZ')), X(1, 1, 1)); s.m.setMatrixAt(s.n, M); s.m.instanceMatrix.needsUpdate = true
    s.C.lamps.forEach((l, j) => { const L = new T.Matrix4().compose(X(...l.p), new T.Quaternion().setFromUnitVectors(fwd, X(...l.dir).normalize()), X(l.r, l.r, l.r)).premultiply(M), n = s.n * s.C.lamps.length + j, [a, b] = LAMP[l.kind], k = q[l.kind] ?? 0; s.k.setMatrixAt(n, L); s.k.setColorAt(n, c.setRGB(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k))) }); s.k.instanceMatrix.needsUpdate = s.k.instanceColor.needsUpdate = true }
  list.forEach((_, i) => G.set(i)); return G
}
export const ALL = { student, tailgater, sundayDriver, bigRig, courier, camper, schoolBus, wideLoad, gloria, paperBoy, milkTruck }
