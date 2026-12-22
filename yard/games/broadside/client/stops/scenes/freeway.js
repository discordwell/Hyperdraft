// The Freeway: noon, white and yellow, and nobody getting anywhere.
import * as T from 'three'
import { Geo, HUE, many, unit, lampMat, rng, rect, round, ring, inset } from '../../board/look/kit.js'
import * as S from '../../board/look/ships.js'
import { film, guardRail, cones } from '../../board/look/road.js'
import { ball, person, someone } from '../cast.js'
import { freeway, pad, traffic } from '../ground.js'

const INK = '#2b1a4a', WHITE = '#fbf8ff', CREAM = '#fff4e2', RED = '#e8344c', SUN = '#ffc31f', BLUE = '#2b62e0'
const chrome = { c: '#f1f4fb', r: 0.12, m: 1, d: 0 }, toy = { r: 0.55, d: 0 }, lit = { ...toy, g: 0.35, t: -1 }
const still = (k, g, o = { maxEdge: 0.9 }) => k.add(many(g.bake(o), 1))

// ---------------------------------------------------------------- flat shapes that stand up and look at +Z, as [x, y]
const slab = (g, pts, z0, z1, o) => g.at(0, 0, 0, [Math.PI / 2, 0, 0], () => g.prism(pts.map(([x, y]) => [x, -y]), z0, z1, { bev: 0.03, ...o }))
const disc = (r, x = 0, y = 0, n = 24) => ring(r, n, x, y)
const star = (r, x = 0, y = 0) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q] })
const line = (g, pts, r, sides = 5) => { for (let i = 1; i < pts.length; i++) g.bar(pts[i - 1], pts[i], r, sides) }

/** Lamps in any colour: [{ p, r, c, dir }]. set(i, k): 0 dark, 1 lit. */
function bulbs(list) {
  const m = new T.InstancedMesh(unit('dome'), lampMat(), list.length), c = new T.Color(); m.frustumCulled = false
  list.forEach(({ p, r, dir = [0, 0, 1] }, i) => m.setMatrixAt(i, new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), new T.Vector3(...dir).normalize()), new T.Vector3(r, r, r))))
  m.set = (i, k) => { m.setColorAt(i, c.set(list[i].c).multiplyScalar(0.4 + 5 * k)); m.instanceColor.needsUpdate = true }
  list.forEach((_, i) => m.set(i, 1)); return m
}

/** Moves the points of a Geo before it is baked: f(x, y, z) gives the new place, or nothing where the point stays. */
function bend(g, f, max = 0.4) {
  g.cut(max); const { p, n } = g, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3()
  for (let i = 0; i < p.length; i += 9) {
    let moved = false; for (let j = i; j < i + 9; j += 3) { const q = f(p[j], p[j + 1], p[j + 2]); if (q) { moved = true; [p[j], p[j + 1], p[j + 2]] = q } }
    if (!moved) continue
    a.fromArray(p, i); b.fromArray(p, i + 3).sub(a); c.fromArray(p, i + 6).sub(a); b.cross(c).normalize(); for (let j = i; j < i + 9; j += 3) b.toArray(n, j)
  }
  return g
}
/** A plain ship, bow to +X, with a flat roof (at `roof`) that somebody can stand on. The bow is empty, so that it can be bent. */
function plain(g, r, { L = 8, W = 3, c, roof = 3.1, bow = 2.6, front = '#8fc4ff' }) {
  const x1 = L / 2, x0 = -x1, w = W / 2, D = 1.45, c0 = x0 + 0.9, c1 = x1 - bow
  g.ink('#43305f').prism(inset(round(x0, x1, -w, w, 0.5, 3), 0.18), 0.08, 0.5, { bb: 0.14, bev: 0 })
  g.ink(c, { r: 0.32, d: 0.5 }).prism(round(x0, x1, -w, w, 0.5, 3), 0.42, D, { bev: 0.14, bb: 0.1, top: { c: CREAM, r: 0.6 }, edge: { c: '#ffffff', d: 0 } })
  g.ink(CREAM, { r: 0.45, d: 0.5 }).prism(round(c0, c1, -w + 0.22, w - 0.22, 0.35, 3), D - 0.02, roof - 0.25, { bev: 0.05 }); g.ink(c, { r: 0.4, d: 0 }).prism(round(c0 - 0.12, c1 + 0.12, -w + 0.1, w - 0.1, 0.35, 3), roof - 0.25, roof, { bev: 0.08 })
  g.lights(c0 + 0.25, c1 - 0.25, -w + 0.22, w - 0.22, D + 0.22, 3, r, { rowH: 0.3, gap: 0.28, size: [0.14, 0.17], lit: 0.7 })
  for (const s of [-1, 1]) g.windows([x0 + 0.6, 0.62, s * w], [L - bow - 0.6, 0, 0], [0, 0.55, 0], [0, 0, s], 20, 2, { rand: r, size: [0.1, 0.12] })
  g.ink(front, { r: 0.06, m: 0.3, d: 0, g: 0.5 }).box(c1 + 0.01, D + 0.35, 0, 0.06, 0.7, W - 1.1, { bev: 0 })
  g.with('#f4efff', { d: 0 }, () => g.rail(inset(round(x0, x1 - bow, -w, w, 0.5, 3), 0.1), D, 0.14, 0.5)); S.tyre(g, x0 + 0.1, 0.75, 0, 0.55, 0.7, { seg: 14 })
  return { x0, x1, D }
}
/** Officer Dunn's patrol ship: white doors with a star, and red and blue on the roof. The hood is long enough to have lunch on. */
function patrol() {
  const g = new Geo(), r = rng(41), D = 1.6, lamps = [], plan = [[4.7, -1.0], [4.7, 1.0], [4.0, 1.75], [-4.2, 1.8], [-4.7, 1.3], [-4.7, -1.3], [-4.2, -1.8], [4.0, -1.75]]
  g.ink('#43305f').prism(inset(plan, 0.2), 0.08, 0.5, { bb: 0.16, bev: 0 }); g.ink(BLUE, { r: 0.3, d: 0.6 }).prism(plan, 0.42, D, { bev: 0.14, bb: 0.1, top: { c: '#e6efff', r: 0.45 }, edge: { c: '#ffffff', d: 0 } })
  g.with(WHITE, { r: 0.35, d: 0 }, () => { for (const s of [-1, 1]) g.box(-1.1, 0.5, s * 1.78, 3.7, 1.0, 0.12) }); for (const s of [-1, 1]) g.at(-1.1, 1.0, s * 1.84, s > 0 ? 0 : Math.PI, () => { g.with(BLUE, toy, () => slab(g, disc(0.42), 0, 0.05, { bev: 0 })); g.with(SUN, { r: 0.3, m: 0.4, d: 0 }, () => slab(g, star(0.36), 0.04, 0.1)) })
  for (const s of [-1, 1]) { g.windows([1.0, 0.75, s * 1.79], [2.8, 0, 0], [0, 0.55, 0], [0, 0, s], 16, 3, { rand: r, size: [0.08, 0.1] }); g.windows([-4.1, 0.75, s * 1.81], [1.0, 0, 0], [0, 0.55, 0], [0, 0, s], 6, 3, { rand: r, size: [0.08, 0.1] }) }
  g.ink(WHITE, { r: 0.4, d: 0.3 }).prism(rect(-3.4, 0.9, -1.5, 1.5), D - 0.02, 3.2, { bev: 0.12, topOut: rect(-3.0, 0.2, -1.28, 1.28), edge: { c: '#ffffff', d: 0 } })
  g.with('#7fb4ff', { r: 0.06, m: 0.3, d: 0, g: 0.5 }, () => { g.face([[0.86, D + 0.25, -1.3], [0.86, D + 0.25, 1.3], [0.34, 2.95, 1.12], [0.34, 2.95, -1.12]], [1, 0.4, 0]); for (const s of [-1, 1]) for (const [a, b] of [[-3.0, -1.35], [-1.15, 0.45]]) g.face([[a, D + 0.35, s * 1.47], [b, D + 0.35, s * 1.47], [b - 0.3, 2.9, s * 1.325], [a + 0.15, 2.9, s * 1.325]], [0, 0.2, s]) })
  g.with(chrome.c, chrome, () => { g.box(4.78, 0.42, 0, 0.3, 0.4, 3.0, { bev: 0.1, bb: 0.1 }); g.box(-4.78, 0.42, 0, 0.24, 0.32, 2.8, { bev: 0.08, bb: 0.08 }); g.box(-1.2, 3.2, 0, 0.5, 0.12, 2.5) }); g.with('#f4efff', { d: 0 }, () => { g.rail(inset(plan, 0.1), D, 0.12, 0.5, true); g.bar([-3.0, 3.2, 0.9], [-3.2, 4.9, 0.9], 0.025, 4) }); S.tyre(g, -4.5, 0.85, 0, 0.62, 0.8)
  for (const s of [-1, 1]) { const k = s < 0 ? 'left' : 'right'; lamps.push({ kind: 'head', p: [4.72, 1.15, s * 0.78], r: 0.26 }, { kind: k, p: [4.4, 1.15, s * 1.42], r: 0.16, dir: [1, 0, s] }, { kind: 'brake', p: [-4.72, 1.2, s * 0.95], r: 0.2, dir: [-1, 0, 0] }) }
  const ship = new S.Ship('patrol', { len: 9.6, wid: 3.6, high: 3.6, body: g, bake: { maxEdge: 0.8 }, lamps, hue: BLUE }), top = bulbs([-0.95, -0.35, 0.35, 0.95].map((z, i) => ({ p: [-1.2, 3.3, z], r: 0.3, c: i < 2 ? '#ff2f50' : '#3f7dff', dir: [0, 1, 0] }))); ship.sway.add(top)
  ship.blue = (t) => { const a = Math.sin(t * 9) > 0; for (let i = 0; i < 4; i++) top.set(i, i < 2 === a ? 1 : 0) }; return ship
}
/** The Freeway round a shoulder of any shape, with an empty stretch in the traffic behind the thing that matters. */
function verge(k, pads, { deep = 12, wide = 12, lanes = 3, gap = [0, 0], seed = 3, rail = [[[-60, -deep + 0.35], [60, -deep + 0.35]]] } = {}) {
  const z1 = -deep - 3, z0 = z1 - lanes * 5.2, long = (z, o) => k.road.stroke([[-90, z], [90, z]], { w: 0.1, ...o })
  k.add(film(k.act, [rect(-90, 90, 0, wide), rect(-90, 90, z0, z1)])); for (const z of [0.45, wide - 0.45, z0 + 0.45, z1 - 0.45]) long(z, { k: 0.9 }); for (const z of [wide / 2, ...Array.from({ length: lanes - 1 }, (_, i) => z0 + (i + 1) * 5.2)]) long(z, { style: 'dash', period: 3.6, k: 0.8 })
  k.add(...pads); for (const l of rail) k.add(guardRail(l, { every: 2.4 })); return traffic(k, { z0, lanes, seed, gaps: Object.fromEntries(Array.from({ length: lanes }, (_, i) => [i, gap])) })
}
const SHOULDER = { top: '#dfe8fb', side: '#6f86d6' }
/** A plate to stand on with a hole in it. */
function holed(out, hole, { y = 0.3, top = SHOULDER.top, side = SHOULDER.side } = {}) {
  const g = new Geo(), all = [...out, ...hole], V = (l) => l.map((p) => new T.Vector2(...p)); g.ink(side, { r: 0.8 }).prism(out, -1.1, y, { bev: 0, open: true })
  g.with(top, { r: 0.9 }, () => { for (const t of T.ShapeUtils.triangulateShape(V(out), [V(hole)])) g.tri(...t.map((i) => [all[i][0], y, all[i][1]]), [0, 1, 0]) }); return many(g.bake({ maxEdge: 1.2, cell: 0.12 }), 1)
}

/** Eyebrows, for people who are sure it was the other one. */
const cross = (g, at) => g.with(INK, toy, () => { for (const s of [-1, 1]) g.at(s * 0.078, at.mouth + 0.05, 0.178, [0, 0, s * 0.45], () => g.box(0, 0, 0, 0.1, 0.03, 0.025, { bev: 0 })) })
/** What every man on a site wears. */
const helmet = (c = SUN, vest = true) => (g, at) => { g.with(c, { r: 0.35, d: 0 }, () => g.at(0, at.mouth + 0.05, -0.01, () => { g.lathe([[0.21, 0], [0.2, 0.09], [0.13, 0.17], [0, 0.2]], 12); g.box(0, -0.01, 0.1, 0.3, 0.03, 0.3, { bev: 0.01 }) })); if (vest) g.with('#ffef5a', { r: 0.5, d: 0, g: 0.5, t: -1 }, () => { for (const y of [0.12, 0.26]) g.box(0, at.shoulder - y - 0.05, 0, 0.5, 0.05, 0.4, { bev: 0 }) }) }
/** Ribbon of road over the deep, `w` wide along points [x, z], with its edges painted. */
function lane(k, pts, w) {
  const side = (s) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * w / 2 * s, p[1] + (b[0] - a[0]) / l * w / 2 * s] })
  k.add(film(k.act, [[...side(1), ...side(-1).reverse()]])); return [side(1), side(-1)]
}
const heart = (r, x = 0, y = 0) => Array.from({ length: 26 }, (_, i) => { const a = i / 26 * Math.PI * 2; return [x + 16 * Math.sin(a) ** 3 * r / 17, y + (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * r / 17] })
/** Fries in their box, looking at +Z, one unit tall. */
const fries = (g, deep = 0.3) => { g.with('#ffd23f', lit, () => { for (let i = 0; i < 5; i++) g.at(-0.26 + i * 0.13, 0.3, 0, [0, 0, (2 - i) * 0.07], () => g.box(0, 0, 0, 0.1, 0.55 + [0.05, 0.14, 0.08, 0.16, 0][i], deep * 0.5, { bev: 0 })) }); g.with(RED, lit, () => slab(g, [[-0.27, 0], [0.27, 0], [0.38, 0.62], [0.2, 0.52], [0, 0.48], [-0.2, 0.52], [-0.38, 0.62]], -deep / 2, deep / 2, { bev: 0 })) }

export const FREEWAY = {
  jam: { act: 'noon', tall: 10.5, aim: [2.6, 2.4, -4.4], pitch: 0.38, yaw: 0.22, bubble: 'right', build(k) {
    freeway(k, { deep: 12 }); k.you(-8.2, 4.8, 0)
    const g = new Geo()
    // a grill as big as a tug, with somebody's dinner on it
    g.at(3.2, 0.3, -4.4, () => {
      g.with('#2c2547', { r: 0.4, m: 0.4, d: 0 }, () => { g.lathe([[0.2, 1.3], [1.5, 1.7], [1.9, 2.4], [1.95, 2.5]], 22); for (const a of [0.5, 2.6, 4.7]) g.bar([Math.cos(a) * 1.2, 1.7, Math.sin(a) * 1.2], [Math.cos(a) * 1.7, 0, Math.sin(a) * 1.7], 0.09, 6) })
      g.with({ c: '#ff7a3c', g: 5, d: 0, t: -1 }, () => g.lathe([[0, 2.3], [1.8, 2.3]], 22)); g.with('#cfd4ea', { m: 0.8, r: 0.3, d: 0 }, () => { for (let i = -5; i <= 5; i++) { const w = Math.sqrt(1 - (i / 6) ** 2) * 1.85; g.bar([-w, 2.52, i * 0.32], [w, 2.52, i * 0.32], 0.035, 4) } })
      g.with('#a8482c', { r: 0.6, d: 0 }, () => { for (const [x, z, a] of [[-0.8, -0.5, 0.3], [-0.6, 0.5, 0.2], [0.5, -0.7, -0.2], [0.7, 0.4, 0.4]]) g.at(x, 2.6, z, [0, a, Math.PI / 2], () => g.lathe([[0, -0.5], [0.14, -0.42], [0.14, 0.42], [0, 0.5]], 8)) })
    })
    // folding chairs, and laundry between two battleships
    for (const [x, z, a, c] of [[-2.2, -3.2, 0.6, '#ff8fb4'], [8.2, -3.4, -0.7, '#ffc31f'], [10.6, -5.4, -0.9, '#5fc6e8']]) g.at(x, 0.3, z, a, () => { g.with('#f4efff', { d: 0 }, () => { for (const s of [-1, 1]) { g.bar([s * 0.5, 0, 0.45], [s * 0.5, 1.5, -0.5], 0.04, 4); g.bar([s * 0.5, 0, -0.45], [s * 0.5, 0.7, 0.45], 0.04, 4) } }); g.with(c, { r: 0.9, d: 0 }, () => { g.box(0, 0.62, 0, 1.0, 0.05, 0.85, { bev: 0 }); g.at(0, 0.7, -0.35, [-0.45, 0, 0], () => g.box(0, 0, 0, 1.0, 0.85, 0.05, { bev: 0 })) }) })
    g.at(-2.2, 0.95, -3.2, 0.6, () => person(g, 'any', { sit: true, seed: 2 })); g.at(10.6, 0.95, -5.4, -0.9, () => person(g, 'any', { sit: true, seed: 6 }))
    k.add(many(g.bake({ maxEdge: 0.9 }), 1))
    const cook = k.add(someone({ coat: '#ffffff', hair: '#5a3a2a' }, 5.5, 0.3, -3.0, { a: -0.5, pose: 'wave', seed: 9, held: (h) => h.with('#f1f4fb', { m: 0.9, r: 0.2, d: 0 }, () => { h.bar([0.42, 1.05, 0.1], [0.62, 1.75, 0.2], 0.03, 4); h.bar([0.46, 1.05, 0.12], [0.74, 1.72, 0.2], 0.03, 4) }) }))
    const wife = k.add(someone({ coat: '#ff5f9a', long: 1 }, 7.0, 0.3, -5.6, { a: -0.2, pose: 'hips', seed: 12 }))
    const line = new Geo(); S.laundry(line, [-9, 7.4, -14.5], [13, 6.8, -16.5], k.r, 34); k.add(many(line.bake({ ao: false }), 1))
    return { says: cook.mouth, tick(t, fx) { cook.nod(t); wife.nod(t, 0.5); for (let i = 0; i < 6; i++) { const q = (t * 0.35 + i / 6) % 1; fx.puff({ x: 3.2 + q * 1.6 + Math.sin(i + t) * 0.2, y: 3 + q * 4.5, z: -4.6 - q * 0.8 }, 0.3 + q * 0.9, '#ffffff', { alpha: 0.65 * (1 - q), age: q, hot: 0, seed: i / 6 }) } } }
  } },

  witness: { act: 'noon', tall: 10, aim: [3.6, 2.7, -4.6], pitch: 0.34, yaw: 0.12, bubble: 'right', build(k) {
    verge(k, [pad(rect(-60, 60, -12, -0.05), SHOULDER)], { gap: [-6, 13] }); k.you(-8.6, 5.0, 0)
    // each folded up like a paper lantern, as far as its house
    const wreck = (c, seed, front) => { const g = new Geo(), f = plain(g, rng(seed), { L: 9, W: 3.4, c, roof: 3.5, bow: 3.4, front }), x = f.x1 - 3.1; g.with(chrome.c, chrome, () => g.box(f.x1 + 0.1, 0.5, 0, 0.3, 0.5, 3.3, { bev: 0.1, bb: 0.1 }))
      return bend(g, (X, Y, Z) => { if (X < x) return; const q = (X - x) / 3.1, t = Math.abs((q * 3.5 + seed * 0.5) % 1 * 2 - 1); return [x + (X - x) * 0.52, Y + q * q * 1.7 + (t - 0.4) * 0.42 * Math.min(1, Y), Z * (1 + (t - 0.4) * 0.34)] }) }
    const a = still(k, wreck('#ff6a8c', 1, '#8fc4ff')), b = still(k, wreck('#ffc31f', 2, '#8fc4ff')); a.position.set(0.9, 0.3, -7.8); a.rotation.set(0, 0.06, 0.09); b.position.set(6.4, 0.3, -7.6); b.rotation.set(0, Math.PI + 0.1, 0.09)
    const g = new Geo(); g.at(3.0, 0.3, -2.9, [0, 0.4, Math.PI / 2], () => S.tyre(g, 0, 0, 0, 0.55, 0.45, { seg: 14 })); g.with('#ff6a8c', { r: 0.35 }, () => g.at(6.4, 0.3, -3.4, [0.1, 0.7, 0.05], () => g.box(0, 0, 0, 1.3, 0.08, 0.8))); g.with(SUN, { r: 0.35 }, () => g.at(1.0, 0.3, -3.3, [0.05, -0.4, 0.12], () => g.box(0, 0, 0, 0.9, 0.08, 0.6))); still(k, g)
    const law = patrol(); k.add(law); law.place(15.8, -3.0, Math.PI - 0.12); law.lamps({ head: 0.6 })
    const him = k.add(someone({ coat: '#39a7b8', hair: '#5a3a2a' }, -0.4, 3.75, -7.3, { a: 0.45, pose: 'point', seed: 3, held: cross })), her = k.add(someone({ coat: '#8d6bd8', hair: '#c9803c', long: 1 }, 7.6, 3.75, -7.1, { a: -0.45, pose: [[0.44, 0.06, 0.1], [0.2, -0.2, 0.02]], seed: 8, held: cross }))
    const dunn = k.add(someone('dunn', 3.6, 0.3, -1.1, { a: -0.1, s: 1.9, pose: 'read', held: (h) => { h.with('#ffffff', toy, () => h.at(0, 0.62, 0.34, [0.7, 0, 0], () => h.box(0, 0, 0, 0.34, 0.03, 0.26, { bev: 0 }))); h.with(SUN, toy, () => h.bar([0.16, 0.64, 0.3], [0.24, 0.86, 0.4], 0.022, 5)) } }))
    return { says: dunn.mouth, tick(t, fx) { dunn.nod(t, 0.6); law.blue(t); him.position.y = 3.75 + Math.abs(Math.sin(t * 5)) * 0.12; her.position.y = 3.75 + Math.abs(Math.sin(t * 5 + 1.6)) * 0.12
      for (let i = 0; i < 8; i++) { const q = (t * 0.3 + i / 8) % 1; fx.puff({ x: 3.6 + Math.sin(i * 2.4) * 0.8 + q * 0.8, y: 2.9 + q * 3.6, z: -6.8 - q }, 0.35 + q * 1.0, '#ffffff', { alpha: 0.7 * (1 - q), age: q, hot: 0, seed: i / 8 }) } } }
  } },

  insurance: { act: 'noon', tall: 9.2, aim: [3.6, 2.6, -4], pitch: 0.33, yaw: 0.16, bubble: 'right', build(k) {
    verge(k, [pad(rect(-60, 60, -12, -0.05), SHOULDER)], { gap: [-7, 13] }); k.you(-8.8, 5.0, 0)
    // his own ship: small, polished, hit from both ends, and with a plaster on each
    const g = new Geo(), f = plain(g, rng(6), { L: 6.4, W: 2.8, c: '#1fae9a', roof: 2.8, bow: 1.7 }); g.with(chrome.c, chrome, () => { for (const s of [-1, 1]) g.box(s * 3.3, 0.5, 0, 0.26, 0.42, 2.7, { bev: 0.1, bb: 0.1 }) })
    bend(g, (X, Y, Z) => { const d = Math.hypot(Y - 1.0, Z - 0.5) / 1.5, q = Math.abs(X) - 1.6; if (d > 1 || q < 0) return; return [X - Math.sign(X) * q * 0.62 * (1 - d * d), Y, Z] }, 0.3)
    for (const x of [-2.15, 1.95]) for (const a of [0.7, -0.7]) g.at(x, 1.0, 1.42, [0, 0, a], () => { g.with('#ffb98a', toy, () => slab(g, round(-0.62, 0.62, -0.17, 0.17, 0.16, 3), 0, 0.05, { bev: 0.02 })); g.with('#ffe3cf', toy, () => g.box(0, -0.15, 0.05, 0.36, 0.3, 0.02, { bev: 0 })) })
    // what he sells, turning on the roof
    const u = new Geo(); u.with(CREAM, toy, () => u.bar([0, 2.8, 0], [0, 5.6, 0], 0.07, 6)); for (let i = 0; i < 10; i++) u.with(i % 2 ? '#ffffff' : '#ff5f8f', { r: 0.5, d: 0 }, () => u.at(0, 4.2, 0, () => u.lathe([[1.9, 0], [1.75, 0.45], [1.2, 0.95], [0.5, 1.2], [0, 1.25]], 2, { from: i * 0.62832, to: (i + 1) * 0.62832 })))
    const shade = many(u.bake({ ao: false }), 1); shade.position.x = -0.5
    const ship = still(k, g); ship.add(shade); ship.position.set(0.3, 0.3, -6.2); ship.rotation.y = -0.16
    // fire: yes. Water: yes. Other ships: no.
    const h = new Geo(); h.at(5.1, 0.3, -5.0, [-0.1, 0.06, 0], () => {
      h.with('#7a66b4', toy, () => { for (const s of [-1, 1]) h.bar([s * 1.0, 0, -0.1], [s * 1.0, 0.7, 0], 0.08, 5) }); h.with(BLUE, toy, () => slab(h, round(-1.35, 1.35, 0.5, 4.5, 0.25, 3), -0.12, 0)); h.with(WHITE, toy, () => slab(h, round(-1.22, 1.22, 0.63, 4.37, 0.18, 3), 0, 0.05))
      const yes = (y) => h.with('#19a96b', toy, () => line(h, [[0.25, y, 0.12], [0.52, y - 0.28, 0.12], [1.0, y + 0.35, 0.12]], 0.09)); yes(3.7); yes(2.5); h.with(RED, toy, () => { for (const s of [-1, 1]) h.bar([0.3, 1.25 - s * 0.33, 0.12], [0.96, 1.25 + s * 0.33, 0.12], 0.09, 5) })
      h.at(-0.55, 3.2, 0.05, () => { h.with('#ff7a2c', toy, () => slab(h, [[-0.1, 0], [0.2, 0], [0.42, 0.25], [0.4, 0.55], [0.24, 0.75], [0.2, 0.55], [0.05, 1.05], [-0.2, 0.7], [-0.28, 0.5], [-0.42, 0.62], [-0.42, 0.25]], 0, 0.06, { bev: 0 })); h.with(SUN, toy, () => slab(h, [[-0.08, 0.06], [0.14, 0.06], [0.24, 0.25], [0.04, 0.6], [-0.2, 0.28]], 0.06, 0.1, { bev: 0 })) })
      h.with('#2f9be8', toy, () => { for (const y of [2.25, 2.55, 2.85]) line(h, Array.from({ length: 13 }, (_, i) => [-1.0 + i * 0.075, y + Math.sin(i * 1.05) * 0.1, 0.1]), 0.07) })
      h.at(-0.5, 0.95, 0.05, () => { h.with(SUN, toy, () => slab(h, star(0.42, 0, 0.42), 0, 0.03, { bev: 0 })); for (const [s, c] of [[-1, '#ff5f8f'], [1, '#1fae9a']]) h.with(c, toy, () => { slab(h, [[s * 0.03, 0.02], [s * 0.6, 0.02], [s * 0.66, 0.28], [s * 0.03, 0.28]], 0.03, 0.09, { bev: 0 }); slab(h, rect(Math.min(s * 0.22, s * 0.54), Math.max(s * 0.22, s * 0.54), 0.28, 0.48), 0.03, 0.09, { bev: 0 }); slab(h, rect(s * 0.44 - 0.05, s * 0.44 + 0.05, 0.48, 0.7), 0.03, 0.09, { bev: 0 }) }) })
    })
    // the desk he takes everywhere
    h.at(7.5, 0.3, -1.7, -0.06, () => { h.with('#e9b27a', toy, () => h.box(0, 0.98, 0, 2.7, 0.09, 1.0)); h.with(WHITE, toy, () => { for (const s of [-1, 1]) { h.bar([s * 1.1, 0, 0.4], [s * 0.7, 0.98, -0.4], 0.045, 5); h.bar([s * 1.1, 0, -0.4], [s * 0.7, 0.98, 0.4], 0.045, 5) } for (let i = 0; i < 7; i++) h.at(-0.85 + i % 2 * 0.03, 1.07 + i * 0.06, 0, i * 0.05, () => h.box(0, 0, 0, 0.62, 0.05, 0.74, { bev: 0 })); h.at(0.15, 1.07, 0.1, 0.12, () => h.box(0, 0, 0, 0.6, 0.02, 0.7, { bev: 0 })) }); h.with(RED, toy, () => { h.tube(0.95, 1.07, -0.05, 0.13, 0.12, { seg: 10 }); h.tube(0.95, 1.19, -0.05, 0.05, 0.22, { seg: 8 }); ball(h, 0.95, 1.46, -0.05, 0.1, 8) }) })
    still(k, h)
    const man = k.add(someone({ coat: '#46508f', skin: '#ffc7a2', hair: '#4a2f5c', tall: 1.1, wide: 0.92 }, 7.4, 0.3, -2.9, { s: 1.85, pose: 'hold', held: (q, at) => { q.with('#ffffff', toy, () => slab(q, [[-0.09, at.shoulder - 0.02], [0.09, at.shoulder - 0.02], [0, at.shoulder - 0.3]], 0.1, 0.15, { bev: 0 })); q.with(RED, toy, () => slab(q, [[-0.03, at.shoulder - 0.04], [0.03, at.shoulder - 0.04], [0.055, at.shoulder - 0.3], [0, at.shoulder - 0.36], [-0.055, at.shoulder - 0.3]], 0.14, 0.19, { bev: 0 })); q.with(INK, toy, () => { for (const s of [-1, 1]) { const o = Array.from({ length: 9 }, (_, i) => [s * 0.075 + Math.cos(i * 0.785) * 0.055, at.mouth - 0.02 + Math.sin(i * 0.785) * 0.055, 0.19]); line(q, o, 0.01, 3) } }) } }))
    return { says: man.mouth, tick(t) { man.nod(t); shade.rotation.y = t * 0.35 } }
  } },

  roadwork: { act: 'noon', tall: 12.5, aim: [3.2, 1.2, -7.2], pitch: 0.42, yaw: 0.1, bubble: 'right', build(k) {
    const C = [3.4, -7.4], A = 5.4, B = 4.2, r = rng(17), n = 34, rim = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, q = 1 + (r() - 0.5) * 0.09; return [C[0] + Math.cos(a) * A * q, C[1] + Math.sin(a) * B * q] })
    verge(k, [holed(rect(-60, 60, -20, -0.05), rim)], { deep: 20, lanes: 2, gap: [0, 0] }); k.you(-9.4, 4.6, 0)
    // down through every road there has been
    const g = new Geo(), at = (i, d, y) => { const p = rim[i % n], w = 1 - d * 0.045 - (i % 3) * 0.008 * d; return [C[0] + (p[0] - C[0]) * w, y, C[1] + (p[1] - C[1]) * w] }
    const layers = [[0.3, '#8f7cc4'], [-0.15, '#ffe0a8'], [-0.7, '#ffb27a'], [-1.3, '#f0808a'], [-2.0, '#c768b4'], [-2.7]]
    for (let j = 0; j < layers.length - 1; j++) for (let i = 0; i < n; i++) { const a = at(i, j, layers[j][0]), b = at(i + 1, j, layers[j][0]), c = at(i + 1, j + 1, layers[j + 1][0]), d = at(i, j + 1, layers[j + 1][0]); g.with(layers[j][1], { r: 0.9, d: 0 }, () => g.face([a, b, c, d], [C[0] - a[0], 0.6, C[1] - a[2]])) }
    g.with('#a65cb8', { r: 0.95, d: 0 }, () => g.flat(rim.map((_, i) => { const p = at(i, 5, 0); return [p[0], p[2]] }).reverse(), -2.7))
    // what he has dug out so far, and a pipe that was in the way
    g.at(C[0] + 2.2, -2.7, C[1] - 1.9, () => g.with('#ffb27a', { r: 0.95, d: 0 }, () => { g.lathe([[1.5, 0], [1.1, 0.6], [0.5, 1.15], [0, 1.3]], 11); g.at(-1.3, 0, 0.6, () => g.lathe([[0.7, 0], [0.45, 0.4], [0, 0.6]], 9)) }))
    g.with('#39c6b8', { r: 0.3, m: 0.3, d: 0 }, () => g.at(C[0] - 4.9, -1.2, C[1] - 1.0, [0, 0.2, -Math.PI / 2 - 0.1], () => g.lathe([[0.36, 0], [0.36, 1.2], [0.46, 1.2], [0.46, 1.5], [0.3, 1.5], [0.3, 0.7], [0, 0.7]], 14)))
    // eleven ships, and everybody aboard them come to look
    const ships = [], spots = []; for (let i = 0; i < 11; i++) { const a = -0.12 + i / 10 * (Math.PI + 0.72), x = C[0] + Math.cos(a) * (A + 2.75), z = C[1] - Math.sin(a) * (B + 2.75), h = Math.atan2(C[1] - z, C[0] - x); ships.push({ kind: 'tug', x: x / 0.86, z: z / 0.86, a: h, c: i % 2 ? '#ffffff' : ['#ffb31f', '#ff8a2c'][i % 4 / 2], head: 0.6 }); spots.push([x, z, h, a]) }
    const crew = S.fleet(ships); crew.scale.setScalar(0.86); crew.position.y = 0.3; k.add(crew); const amber = k.add(bulbs(spots.map(([x, z, h]) => ({ p: [x - Math.cos(h) * 0.1, 2.62, z - Math.sin(h) * 0.1], r: 0.34, c: '#ffb01f', dir: [0, 1, 0] }))))
    spots.forEach(([, , , a], i) => { if (i % 5 === 4) return; const q = a + 0.16, x = C[0] + Math.cos(q) * (A + 0.55), z = C[1] - Math.sin(q) * (B + 0.55); g.at(x, 0.3, z, Math.atan2(C[0] - x, C[1] - z), () => g.scale(1.6, 1.6, 1.6, () => helmet('#ff8a2c')(g, person(g, { coat: ['#39a7b8', '#ff8a5c', '#7a7ae0'][i % 3] }, { seed: i + 3, pose: i % 2 ? 'hips' : 'stand' })))) })
    still(k, g); k.add(cones([{ x: 0.2, z: -1.6, s: 0.62 }, { x: 11.4, z: -2.0, s: 0.62 }]).translateY(0.3))
    const spade = (h) => { helmet(SUN, false)(h, { mouth: 0.89, shoulder: 0.69 }); h.with('#e9b27a', toy, () => h.bar([-0.35, 0.95, 0.2], [0.35, 0.1, 0.45], 0.025, 5)); h.with('#dfe6ff', { m: 0.7, r: 0.3, d: 0 }, () => h.at(0.42, 0.02, 0.48, [0, 0.2, 0.7], () => h.box(0, -0.12, 0, 0.2, 0.28, 0.05, { bev: 0.01 }))) }
    const digs = k.add(someone({ coat: '#ffffff', tall: 1.04, skin: '#ffc7a2' }, C[0] - 0.6, -2.7, C[1] - 2.7, { a: 0.5, seed: 5, pose: [[0.12, 0.12, 0.22], [0.06, -0.24, 0.34]], held: spade })), boss = k.add(someone({ coat: '#2c9f7c', tall: 1.14, wide: 1.25, hair: '#5a3a2a' }, 7.4, 0.3, -1.5, { a: -0.25, s: 1.85, seed: 7, pose: 'hips', held: helmet('#ffffff') }))
    return { says: boss.mouth, tick(t, fx) {
      for (let i = 0; i < 11; i++) amber.set(i, Math.max(0, Math.sin(t * 6 - i * 0.57)) ** 2); boss.nod(t); const q = t * 0.55 % 1; digs.rotation.x = Math.sin(q * Math.PI * 2) * 0.28
      if (q > 0.5) { const f = (q - 0.5) * 2; for (let i = 0; i < 5; i++) fx.puff({ x: C[0] - 0.4 + f * 2.4 + i * 0.12, y: -1.9 + Math.sin(f * Math.PI) * 1.9 - f * 0.4 + (i % 2) * 0.14, z: C[1] - 2.2 }, 0.16, '#ffb27a', { alpha: 1 - f * 0.6, age: 0, hot: 0, seed: i / 5 }) }
    } }
  } },

  drivethrough: { act: 'noon', tall: 12, aim: [2.6, 4.1, -5], pitch: 0.28, yaw: 0.14, bubble: 'left', build(k) {
    verge(k, [pad(rect(-60, 60, -12, -0.05), SHOULDER)], { gap: [-7, 16], lanes: 2 }); k.you(-8.6, 5.0, 0)
    const g = new Geo(), r = rng(23), lamps = []
    // the speaker: a door at the foot, windows all the way up, and one red lamp that says it is listening
    const p = new Geo(); p.at(-0.9, 0.3, -4.2, 0.16, () => {
      p.with('#ffb52e', { r: 0.5, d: 0 }, () => { p.prism(round(-1.0, 1.0, -1.0, 1.0, 0.25, 3), 0, 0.7, { bev: 0.1 }); p.prism(rect(-0.5, 0.5, -0.5, 0.5), 0.7, 6.2, { bev: 0 }) })
      p.lights(-0.5, 0.5, -0.5, 0.5, 1.0, 14, r, { rowH: 0.36, gap: 0.3, size: [0.14, 0.2] }); p.with(CREAM, toy, () => { p.box(0, 0, 1.0, 0.36, 0.55, 0.08, { bev: 0 }); for (const x of [0.62, 0.84]) p.bar([x, 0.7, 0.2], [x, 6.3, 0.2], 0.03, 4); for (let i = 0; i < 26; i++) p.bar([0.62, 0.8 + i * 0.21, 0.2], [0.84, 0.8 + i * 0.21, 0.2], 0.022, 3) })
    }); still(k, p); g.at(-0.9, 0.3, -4.2, 0.16, () => {
      g.with(RED, { r: 0.4, d: 0 }, () => g.prism(round(-1.6, 1.6, -0.6, 0.6, 0.3, 3), 6.0, 8.9, { bev: 0.18, bb: 0.18, top: { c: CREAM } })); g.with(CREAM, toy, () => slab(g, disc(1.12, 0, 7.4, 30), 0.58, 0.68)); g.with('#43305f', { r: 0.8, d: 0 }, () => slab(g, disc(0.95, 0, 7.4, 30), 0.68, 0.7, { bev: 0 }))
      g.with('#ffe3a8', { r: 0.3, m: 0.5, d: 0 }, () => { for (let i = -4; i <= 4; i++) { const w = Math.sqrt(1 - (i / 4.7) ** 2) * 0.95; g.bar([-w, 7.4 + i * 0.2, 0.74], [w, 7.4 + i * 0.2, 0.74], 0.055, 5) } })
    })
    // the menu, lit up like a theater
    const M = [7.2, 0.3, -6.6], W = 5.6; g.at(...M, -0.05, () => {
      g.with('#7a2f8c', { r: 0.5, d: 0.3 }, () => { for (const s of [-1, 1]) g.box(s * 3.6, 0, -0.2, 0.7, 1.4, 0.7) }); g.with(RED, { r: 0.4, d: 0 }, () => { slab(g, round(-W, W, 1.1, 7.0, 0.4, 3), -0.55, 0, { bev: 0.1 }); slab(g, [[-3.3, 6.9], [3.3, 6.9], [2.7, 7.7], [1.5, 8.25], [0, 8.45], [-1.5, 8.25], [-2.7, 7.7]], -0.5, 0.02, { bev: 0.08 }) })
      g.with('#ffe9a0', { r: 0.6, d: 0, g: 0.5, t: -1 }, () => slab(g, rect(-5.0, 0.15, 1.7, 6.4), 0, 0.06, { bev: 0 })); g.with('#4a2f8c', { r: 0.4, d: 0, g: 0.25, t: -1 }, () => slab(g, rect(0.55, 5.0, 1.7, 6.4), 0, 0.06, { bev: 0 }))
      g.with(SUN, { r: 0.3, d: 0, g: 0.6, t: -1 }, () => slab(g, star(0.62, 0, 7.55), 0.02, 0.16))
      // a burger, a shake, a hot dog, each with its price in coins
      g.at(-3.55, 4.3, 0.1, () => { g.with('#e59a4a', lit, () => { slab(g, [[-1.05, 0.95], [1.05, 0.95], [0.95, 1.35], [0.6, 1.62], [0, 1.72], [-0.6, 1.62], [-0.95, 1.35]], 0, 0.3); slab(g, round(-1.02, 1.02, 0, 0.36, 0.14, 2), 0, 0.3) }); g.with('#8a4634', lit, () => slab(g, round(-1.1, 1.1, 0.36, 0.64, 0.1, 2), 0, 0.34)); g.with(SUN, lit, () => slab(g, [[-1.1, 0.72], [1.1, 0.72], [0.6, 0.45], [0.2, 0.7], [-0.4, 0.48], [-0.8, 0.7]], 0, 0.37, { bev: 0 })); g.with('#5fc85a', lit, () => slab(g, round(-1.16, 1.16, 0.72, 0.96, 0.1, 2), 0, 0.34)); g.with(CREAM, lit, () => { for (const [x, y] of [[-0.5, 1.35], [0, 1.5], [0.5, 1.35], [-0.2, 1.2], [0.28, 1.18]]) g.box(x, y, 0.3, 0.12, 0.07, 0.05, { bev: 0 }) }) })
      g.at(-1.05, 4.2, 0.12, () => { g.with('#ff8fb4', lit, () => slab(g, [[-0.42, 0], [0.42, 0], [0.62, 1.2], [-0.62, 1.2]], 0, 0.3)); g.with(WHITE, lit, () => { ball(g, 0, 1.35, 0.15, 0.48, 12); g.box(0, 1.15, 0.15, 1.36, 0.12, 0.34) }); g.with(RED, lit, () => { ball(g, -0.1, 1.86, 0.15, 0.15, 8); g.bar([0.2, 1.5, 0.15], [0.5, 2.1, 0.15], 0.06, 5) }) })
      g.at(-3.5, 2.6, 0.12, () => { g.with('#e59a4a', lit, () => slab(g, round(-1.1, 1.1, -0.32, 0.32, 0.3, 4), 0, 0.24)); g.with('#d9503c', lit, () => slab(g, round(-1.3, 1.3, -0.14, 0.18, 0.15, 4), 0.1, 0.36)); g.with(SUN, lit, () => line(g, Array.from({ length: 12 }, (_, i) => [-0.95 + i * 0.172, 0.03 + (i % 2 ? 0.08 : -0.08), 0.38]), 0.045, 4)) })
      g.at(-1.05, 1.95, 0.12, () => g.scale(1.55, 1.55, 1.2, () => fries(g)))
      // what it thinks you said: forty-two of them
      for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) g.at(0.98 + i * 0.6, 1.86 + j * 0.76, 0.08, () => g.scale(0.62, 0.62, 0.5, () => fries(g, 0.2)))
      const edge = []; for (let i = 0; i < 17; i++) { edge.push([-5.2 + i * 0.65, 1.38], [-5.2 + i * 0.65, 6.72]) } for (let i = 1; i < 8; i++) edge.push([-5.3, 1.38 + i * 0.6675], [5.3, 1.38 + i * 0.6675]); for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; edge.push([Math.cos(a) * 2.85, 7.0 + Math.sin(a) * 1.15]) }
      const c = Math.cos(-0.05), s = Math.sin(-0.05); for (const [x, y] of edge) lamps.push({ p: [M[0] + x * c + 0.06 * s, M[1] + y, M[2] - x * s + 0.06 * c], r: 0.15, c: '#ffd76a' })
    })
    still(k, g); const chase = k.add(bulbs(lamps)), on = k.add(bulbs([{ p: [0.3, 8.75, -3.75], r: 0.17, c: '#ff3b50' }])); k.road.arrow(3, 3.4, 0, 'ahead')
    const next = S.fleet([{ kind: 'van', x: -19.5, z: 4.6, c: '#ff8fb4', head: 1 }]); k.add(next)
    return { says: [-1.7, 7.7, -3.4], tick(t) { const n = Math.floor(t * 4); for (let i = 0; i < lamps.length; i++) chase.set(i, (i + n) % 3 ? 0.75 : 0.08); on.set(0, Math.sin(t * 5) > -0.3 ? 1 : 0.1) } }
  } },

  oldTicket: { act: 'noon', tall: 9.5, aim: [3.4, 2.5, -3.6], pitch: 0.3, yaw: 0.2, bubble: 'right', build(k) {
    verge(k, [pad(rect(-60, 60, -12, -0.05), SHOULDER)], { gap: [-7, 13] }); k.you(-9.2, 5.0, 0)
    const law = patrol(); k.add(law); law.scale.setScalar(1.25); law.place(2.4, -5.0, 0.12); law.position.y = 0.3; const Y = 2.32
    // a cloth, a lunch box, a flask, and the other half of the sandwich
    const g = new Geo(); g.at(5.9, Y, -4.5, -0.12, () => { for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) g.with((i + j) % 2 ? '#ffffff' : '#ff5f7a', { r: 0.9, d: 0 }, () => g.box(-1.2 + i * 0.4, 0, -0.8 + j * 0.4, 0.4, 0.03, 0.4, { bev: 0 }))
      g.at(-0.95, 0.03, 0.1, 0.3, () => { g.with(RED, { r: 0.35, d: 0 }, () => g.box(0, 0, 0, 0.8, 0.42, 0.5)); g.with(RED, { r: 0.35, d: 0 }, () => g.at(0, 0.42, -0.25, [-1.0, 0, 0], () => g.box(0, 0, 0.25, 0.8, 0.16, 0.5))); g.with('#7fd65a', toy, () => ball(g, 0.16, 0.5, 0.02, 0.16, 8)) }); g.with('#39a7b8', { r: 0.3, m: 0.3, d: 0 }, () => g.tube(1.0, 0.03, -0.35, 0.17, 0.62, { seg: 12 })); g.with(CREAM, toy, () => g.tube(1.0, 0.65, -0.35, 0.13, 0.16, { seg: 12 })) })
    still(k, g, { maxEdge: 0 })
    const bread = (h, x, y, z, s = 1) => h.at(x, y, z, [0.3, 0.2, 0.2], () => h.scale(s, s, s, () => { h.with('#f0c27a', toy, () => { slab(h, [[-0.14, -0.1], [0.14, -0.1], [0, 0.14]], -0.06, -0.025, { bev: 0 }); slab(h, [[-0.14, -0.1], [0.14, -0.1], [0, 0.14]], 0.025, 0.06, { bev: 0 }) }); h.with('#ff6a7a', toy, () => slab(h, [[-0.15, -0.11], [0.15, -0.11], [0, 0.15]], -0.025, 0.0, { bev: 0 })); h.with('#7fd65a', toy, () => slab(h, [[-0.16, -0.12], [0.16, -0.12], [0, 0.16]], 0.0, 0.025, { bev: 0 })) }))
    const dunn = k.add(someone('dunn', 6.0, Y + 0.03, -3.35, { a: 0.1, s: 1.9, sit: true, pose: [[0.3, 0.34, 0.12], [-0.04, -0.12, 0.3]], held: (h) => bread(h, 0.15, 0.36, 0.36) }))
    // thirty years old: yellow all through, and curled at both ends
    const p = new Geo(); p.with('#ffd23f', { r: 0.8, d: 0, g: 0.45, t: -1 }, () => { const at = (i) => { const q = i / 10 * 2 - 1; return [q * 0.62, 0.16 * q * q * (q > 0 ? 1 : -1.4)] }; for (let i = 0; i < 10; i++) { const [a, b] = at(i), [c, d] = at(i + 1); for (const s of [1, -1]) p.face([[-0.38, a, b + s * 0.008], [0.38, a, b + s * 0.008], [0.38, c, d + s * 0.008], [-0.38, c, d + s * 0.008]], [0, 0, s]) } })
    p.with('#b5702a', toy, () => { for (const [y, a, b] of [[0.34, -0.26, 0.26], [0.18, -0.26, 0.1], [0.04, -0.26, 0.22], [-0.1, -0.26, -0.02]]) p.box((a + b) / 2, y, 0.05, b - a, 0.05, 0.02, { bev: 0 }) }); p.with(RED, toy, () => slab(p, star(0.13, 0.2, -0.28), 0.02, 0.05, { bev: 0 }))
    const old = k.add(many(p.bake({ ao: false }), 1)); old.position.set(4.85, Y + 2.0, -2.95); old.rotation.set(-0.1, 0.12, 0.12); old.scale.setScalar(1.25)
    return { says: dunn.mouth, tick(t) { dunn.nod(t, 0.5); old.rotation.z = 0.12 + Math.sin(t * 2.4) * 0.07; law.lamps({ left: Math.sin(t * 6) > 0 ? 1 : 0.05, right: Math.sin(t * 6) > 0 ? 1 : 0.05 }) } }
  } },

  newlyweds: { act: 'noon', tall: 10.5, aim: [3.4, 2.7, -4], pitch: 0.34, yaw: 0.14, bubble: 'right', build(k) {
    // the on-ramp comes along behind the shoulder and slants in, between two pieces of pavement
    const [near, far] = lane(k, [[-70, -9.4], [-30, -9.4], [-14, -9.2], [-5, -7.8], [3, -5.0], [10, -1.8], [17, 1.8], [22, 4]], 6), K = -0.05
    const cut = (l) => { const i = l.findIndex((p) => p[1] > K), [a, b] = [l[i - 1], l[i]], q = (K - a[1]) / (b[1] - a[1]); return [...l.slice(0, i), [a[0] + (b[0] - a[0]) * q, K]] }, n = cut(near), f = cut(far)
    verge(k, [pad([...n, [-70, K]], SHOULDER), pad([...f, [60, K], [60, -14], [-70, -14]], SHOULDER)], { deep: 14, lanes: 2, gap: [-6, 13], rail: [[[-60, -13.7], [60, -13.7]]] })
    for (const l of [n, f]) k.road.stroke(l.map(([x, z]) => [x, z + (l === n ? -0.4 : 0.4)]), { w: 0.08, k: 0.9 }); k.road.arrow(-1.5, -6.6, 0.38, 'ahead')
    k.you(-9.6, 5.0, 0); k.add(S.fleet([{ kind: 'van', x: 16.4, z: 5.4, c: '#5fc6e8', brake: 1 }, { kind: 'saloon', x: 22.4, z: 4.6, c: '#ffc31f', brake: 1 }, { kind: 'barge', x: -20.6, z: 4.9, c: '#9b7fe0', head: 1 }, { kind: 'van', x: -10.6, z: -8.9, a: 0.1, c: '#ffc31f', head: 1 }, { kind: 'tug', x: -17.6, z: -9.3, c: '#2fae7c', head: 1 }, { kind: 'saloon', x: -25, z: -9.4, c: '#e2304a', head: 1 }]))
    // the ship: white, ribbons over the hood, two hearts on the roof
    const g = new Geo(), r = rng(29), L = 4.3, D = 1.5, plan = [[L, -0.9], [L, 0.9], [L - 0.8, 1.55], [-3.9, 1.6], [-L, 1.2], [-L, -1.2], [-3.9, -1.6], [L - 0.8, -1.55]], pink = '#ff7fae'
    g.ink('#7a4fa0').prism(inset(plan, 0.2), 0.08, 0.5, { bb: 0.14, bev: 0 }); g.ink(WHITE, { r: 0.3, d: 0.3 }).prism(plan, 0.42, D, { bev: 0.14, bb: 0.1, top: { c: '#ffe6f0', r: 0.5 }, edge: { c: '#ffffff', d: 0 } }); g.with(pink, { r: 0.35, d: 0 }, () => { for (const s of [-1, 1]) g.bar([-3.9, 1.22, s * 1.6], [L - 0.8, 1.22, s * 1.56], 0.07, 5) })
    for (const s of [-1, 1]) g.windows([-3.6, 0.58, s * 1.6], [6.8, 0, 0], [0, 0.5, 0], [0, 0, s * 1], 30, 3, { rand: r, size: [0.09, 0.1] })
    g.ink(WHITE, { r: 0.4, d: 0.2 }).prism(rect(-3.1, 1.5, -1.36, 1.36), D - 0.02, 3.7, { bev: 0.16, topOut: rect(-2.9, 0.9, -1.22, 1.22), top: { c: '#ffc2d8' } }); g.with('#8fc4ff', { r: 0.06, m: 0.3, d: 0, g: 0.5 }, () => g.face([[1.47, 1.8, -1.15], [1.47, 1.8, 1.15], [1.0, 3.35, 1.05], [1.0, 3.35, -1.05]], [1, 0.4, 0]))
    for (const x of [-1.95, 0.05]) g.at(x, 1.72, 1.32, [-0.06, 0, 0], () => { g.with(pink, toy, () => g.box(0, 0, 0, 1.66, 1.62, 0.1, { bev: 0.04 })); g.with({ c: '#ffd98f', g: 0.35, d: 0, t: -1 }, () => g.box(0, 0.12, 0.04, 1.4, 1.36, 0.07, { bev: 0 })); g.with(WHITE, toy, () => g.box(0, -0.06, 0.12, 1.76, 0.16, 0.34)) })
    g.with(chrome.c, chrome, () => { g.box(L + 0.1, 0.44, 0, 0.3, 0.38, 2.7, { bev: 0.1, bb: 0.1 }); g.box(-L - 0.06, 0.44, 0, 0.22, 0.3, 2.6, { bev: 0.08, bb: 0.08 }) })
    g.with(pink, { r: 0.4, d: 0 }, () => { for (const s of [-1, 1]) g.bar([L - 0.1, D + 0.03, 0], [1.5, D + 0.1, s * 1.25], 0.1, 5); g.at(L - 0.75, D + 0.12, 0, () => { ball(g, 0, 0.3, 0, 0.26, 8); for (const s of [-1, 1]) g.at(0, 0.32, 0, [s * -0.3, 0, 0], () => { g.prism([[-0.16, 0], [0.16, 0], [0.3, s * 1.0], [-0.3, s * 1.0]], 0, 0.5, { bev: 0.12, bb: 0.12 }) }) }) })
    g.with(WHITE, toy, () => { g.bar([-1.5, 3.7, 0], [-1.5, 4.4, 0], 0.07, 5); g.bar([-0.5, 3.7, 0], [-0.5, 4.4, 0], 0.07, 5) }); g.with('#ff4f7f', { r: 0.35, d: 0, g: 0.25, t: -1 }, () => g.at(-1.55, 5.0, 0, [0, 0, 0.14], () => slab(g, heart(1.0), -0.14, 0.14, { bev: 0.06 }))); g.with('#ffb3cd', { r: 0.35, d: 0, g: 0.25, t: -1 }, () => g.at(-0.35, 4.95, 0.12, [0, 0, -0.16], () => slab(g, heart(0.86), -0.14, 0.14, { bev: 0.06 })))
    // flags from the roof to the stern, and streamers behind
    const gay = ['#ffc31f', '#5fc6e8', '#ff5f8f', '#7fd65a', '#ffffff'], flags = (a, b, m, sag) => { const at = (q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - Math.sin(q * Math.PI) * sag, a[2] + (b[2] - a[2]) * q]; g.with(WHITE, toy, () => line(g, Array.from({ length: 9 }, (_, i) => at(i / 8)), 0.02, 3)); for (let i = 0; i < m; i++) { const [x, y, z] = at((i + 0.5) / m); g.with(gay[i % 5], { r: 0.8, d: 0 }, () => g.at(x, y, z, () => slab(g, [[-0.17, 0], [0.17, 0], [0, -0.42]], -0.015, 0.015, { bev: 0 }))) } }
    g.with(WHITE, toy, () => { for (const s of [-1, 1]) g.bar([-4.1, D, s * 1.2], [-4.1, 3.4, s * 1.2], 0.045, 5); g.bar([L - 0.7, D, 1.3], [L - 0.7, 2.9, 1.3], 0.045, 5) }); flags([-2.8, 3.8, 1.15], [-4.1, 3.4, 1.2], 4, 0.2); flags([-2.8, 3.8, -1.15], [-4.1, 3.4, -1.2], 4, 0.2); flags([0.85, 3.8, 1.15], [L - 0.7, 2.9, 1.3], 7, 0.3)
    for (let i = 0; i < 6; i++) g.with(gay[i % 5], { r: 0.6, d: 0 }, () => line(g, Array.from({ length: 15 }, (_, j) => [-L - j * 0.2, 1.7 + 0.25 * (i % 3) + Math.sin(j * 0.85 + i * 1.3) * 0.2 - j * 0.035, -1.2 + i * 0.48 + Math.cos(j * 0.6 + i) * 0.12]), 0.055, 4))
    S.tyre(g, -4.0, 0.8, 0, 0.55, 0.6, { seg: 14 })
    const car = new T.Group(), body = many(g.bake({ maxEdge: 0.9 }), 1); car.add(body); car.position.set(3.4, 0.05, -4.8); car.rotation.y = -0.4; k.add(car)
    const blink = bulbs([{ p: [L - 0.35, 1.0, 1.34], r: 0.34, c: '#ffae1f', dir: [0.7, 0, 1] }, { p: [-4.12, 1.05, 1.42], r: 0.3, c: '#ffae1f', dir: [-0.6, 0, 1] }, { p: [L + 0.02, 1.0, 0.6], r: 0.24, c: '#fff0c8', dir: [1, 0, 0] }, { p: [L + 0.02, 1.0, -0.6], r: 0.24, c: '#fff0c8', dir: [1, 0, 0] }]); car.add(blink); blink.set(2, 0.6); blink.set(3, 0.6)
    const c = new Geo(); [[-1.3, 1.5, '#ff5f8f'], [-1.9, -0.7, '#5fc6e8'], [-2.6, 0.7, '#ffc31f'], [-3.3, -1.2, '#7fd65a'], [-3.5, 1.9, '#ff8a2c']].forEach(([x, z, ink], i) => { c.with(WHITE, toy, () => c.bar([0, 0.65, z * 0.4], [x, 0.45, z], 0.025, 4)); c.at(x, 0.42, z, [0, i * 0.7, Math.PI / 2 + 0.1], () => { c.with(chrome.c, { ...chrome, r: 0.25 }, () => c.lathe([[0, 0], [0.36, 0], [0.4, 0.06], [0.36, 0.12], [0.36, 0.98], [0.4, 1.04], [0.36, 1.1], [0.3, 1.06], [0, 1.06]], 14)); c.with(ink, toy, () => c.lathe([[0.375, 0.24], [0.375, 0.86]], 14)) }) })
    const cans = many(c.bake({ maxEdge: 0 }), 1); cans.position.set(-L, 0, 0); car.add(cans)
    const groom = someone('groom', -1.95, 1.3, 1.14, { a: 0.3, s: 1.85, pose: 'hold' }), bride = someone('bride', 0.05, 1.22, 0.95, { s: 1.95, pose: [[0.3, 0.38, 0.05], [0.12, -0.3, 0.2]], held: (h, p) => { h.with('#ffffff', { r: 0.9, d: 0, g: 0.25, t: -1 }, () => h.at(0, p.mouth, -0.02, () => h.lathe([[0.5, -0.62], [0.34, -0.2], [0.25, 0.06], [0.16, 0.2], [0, 0.23]], 14, { from: 2.95, to: 6.47 }))); for (let i = 0; i < 7; i++) { const a = 0.35 + i * 0.41; h.with(['#ff5f8f', '#ffffff', '#ffc31f'][i % 3], toy, () => ball(h, Math.cos(a) * 0.2, p.mouth + 0.17, Math.sin(a) * 0.15 - 0.02, 0.05, 6)) } h.with('#4fb878', toy, () => h.at(-0.53, 1.0, 0.05, () => h.lathe([[0.02, -0.12], [0.1, 0.06]], 7))); [[0, 0.1, 0], [0.1, 0.07, 0.03], [-0.1, 0.07, 0.03], [0, 0.05, 0.1], [0.03, 0.16, 0.02]].forEach(([x, y, z], i) => h.with(['#ff5f8f', '#ffc31f', '#ffffff'][i % 3], toy, () => ball(h, x - 0.53, 1.0 + y, 0.05 + z, 0.075, 6))) } }); car.add(groom, bride)
    groom.rotation.x = 0.1; bride.rotation.x = 0.3; car.updateWorldMatrix(true, true); const mouth = bride.localToWorld(new T.Vector3(0.22, 1.1, 0)).toArray()
    return { says: mouth, tick(t) { bride.nod(t); bride.rotation.z = Math.sin(t * 3) * 0.05; const on = Math.sin(t * 6 + 4) > -0.1 ? 1 : 0.06; blink.set(0, on); blink.set(1, on); cans.rotation.y = Math.sin(t * 3.1) * 0.05 } }
  } },

  break: { act: 'noon', tall: 11, aim: [3.4, 3.6, -4.4], pitch: 0.3, yaw: 0.14, bubble: 'right', build(k) {
    verge(k, [pad(rect(-60, 60, -14, -0.05), SHOULDER)], { deep: 14, lanes: 2, gap: [-8, 15] }); k.you(-8.8, 5.0, 0)
    const g = new Geo(), r = rng(31)
    // the roof over it all, and the shop he has walked out of
    const c = new Geo(); g.with(WHITE, { r: 0.4, d: 0 }, () => { for (const x of [-3.0, 10.4]) g.box(x, 0.3, -9.6, 0.6, 6.2, 0.6) }); c.with(WHITE, { r: 0.4, d: 0 }, () => c.prism(round(-4.6, 12.0, -12.4, -7.2, 0.8, 4), 6.4, 7.5, { bev: 0.1, bb: 0.1, top: { c: '#ffe9a8', r: 0.7 } })); c.with(RED, { r: 0.35, d: 0 }, () => c.prism(round(-4.68, 12.08, -12.48, -7.12, 0.85, 4), 6.75, 7.15, { bev: 0 }))
    g.with('#ffdca8', { r: 0.6, d: 0 }, () => g.prism(rect(-1.4, 9.2, -12.0, -9.4), 0.3, 4.2, { bev: 0.08, top: { c: '#ffd9a0' } })); g.with({ c: '#ffe7a6', g: 0.9, d: 0, t: -1 }, () => { g.box(7.9, 0.4, -9.4, 1.3, 2.5, 0.1, { bev: 0 }); for (const x of [-0.2, 2.3, 4.8]) g.box(x + 0.6, 1.5, -9.4, 2.1, 1.5, 0.1, { bev: 0 }) }); for (let i = 0; i < 14; i++) c.with(i % 2 ? '#ffffff' : '#ff8fb4', { r: 0.8, d: 0 }, () => c.at(-1.2 + i * 0.75, 3.3, -9.4, [0.7, 0, 0], () => c.box(0.18, 0, 0.5, 0.75, 0.06, 1.1, { bev: 0 }))); still(k, c, { ao: false })
    // pumps as big as towers, with people living in them
    const pump = (x, z, c, low) => g.at(x, 0.3, z, () => {
      g.with('#7a66b4', { r: 0.7, d: 0.3 }, () => g.prism(round(-1.9, 1.9, -1.4, 1.4, 0.4, 3), 0, 0.35, { bev: 0.1 })); g.with(c, { r: 0.32, d: 0.2 }, () => { g.prism(round(-1.4, 1.4, -0.95, 0.95, 0.4, 4), 0.35, 5.6, { bev: 0.25 }); g.prism(round(-0.95, 0.95, -0.7, 0.7, 0.35, 4), 5.6, 5.95, { bev: 0.1 }) }); g.with(CREAM, toy, () => { g.box(0, 3.15, 0.95, 2.2, 2.1, 0.08); g.box(0, 0.35, 0.96, 0.4, 0.62, 0.06, { bev: 0 }) })
      g.windows([-1.05, 1.15, 0.955], [2.1, 0, 0], [0, 1.7, 0], [0, 0, 1], 7, 5, { rand: r, size: [0.17, 0.2], lit: 0.7 }); g.windows([1.4, 1.0, 0.5], [0, 0, -1.0], [0, 4.0, 0], [1, 0, 0], 4, 11, { rand: r, size: [0.14, 0.19] })
      g.with(WHITE, toy, () => slab(g, disc(0.92, 0, 4.2, 28), 1.03, 1.08)); g.with(INK, toy, () => { for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.15 - i / 8 * 1.3); g.bar([Math.cos(a) * 0.62, 4.1 + Math.sin(a) * 0.62, 1.1], [Math.cos(a) * 0.8, 4.1 + Math.sin(a) * 0.8, 1.1], 0.03, 4) } }); g.with(RED, toy, () => { g.bar([0, 4.05, 1.12], [low ? -0.5 : 0.42, low ? 4.35 : 4.5, 1.12], 0.05, 5); g.at(0, 4.05, 1.08, () => slab(g, disc(0.12), 0, 0.08, { bev: 0 })) })
      g.with({ c: '#fff3cf', g: 0.55, r: 0.4, d: 0, t: -1 }, () => ball(g, 0, 6.65, 0, 0.8, 18)); g.with(RED, toy, () => g.at(0, 6.6, 0.74, () => slab(g, [[0, 0.56], ...Array.from({ length: 13 }, (_, i) => { const a = 0.45 - i / 12 * (Math.PI + 0.9); return [Math.cos(a) * 0.36, Math.sin(a) * 0.36 - 0.1] })], 0, 0.1, { bev: 0.02 })))
      g.with('#43305f', { r: 0.5, d: 0 }, () => line(g, [[1.4, 4.9, 0.3], [1.85, 4.9, 0.35], [2.1, 4.4, 0.4], [2.15, 2.4, 0.5], [2.05, 1.0, 0.55], [1.8, 0.75, 0.6], [1.6, 1.0, 0.6], [1.6, 2.4, 0.5]], 0.1, 7)); g.with(SUN, { r: 0.35, d: 0, g: 0.25, t: -1 }, () => { g.at(1.62, 2.4, 0.5, [0, 0, 0.2], () => g.box(0, 0, 0, 0.36, 0.9, 0.36)); g.bar([1.5, 3.2, 0.5], [1.3, 3.6, 0.5], 0.09, 6) }) })
    pump(-0.4, -5.4, RED, true); pump(4.0, -5.4, '#1fae9a', false)
    // fifteen minutes, in pink
    const at = [8.4, 6.95, -6.95]; g.at(...at, () => { g.with(BLUE, toy, () => slab(g, disc(1.5, 0, 0, 32), -0.3, 0.05, { bev: 0.08 })); g.with(WHITE, toy, () => slab(g, disc(1.28, 0, 0, 32), 0.05, 0.1, { bev: 0 })); g.with('#ff5f8f', { r: 0.6, d: 0, g: 0.3, t: -1 }, () => slab(g, [[0, 0], ...Array.from({ length: 9 }, (_, i) => [Math.sin(i / 8 * Math.PI / 2) * 1.16, Math.cos(i / 8 * Math.PI / 2) * 1.16])], 0.1, 0.13, { bev: 0 })); g.with(INK, toy, () => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.bar([Math.sin(a) * 1.02, Math.cos(a) * 1.02, 0.14], [Math.sin(a) * 1.18, Math.cos(a) * 1.18, 0.14], 0.035, 4) } g.bar([0, 0, 0.17], [0.32, 0.6, 0.17], 0.055, 5) }) })
    still(k, g); const h = new Geo(); h.with(INK, toy, () => { h.bar([0, -0.15, 0], [0, 1.02, 0], 0.045, 5); ball(h, 0, 0, 0, 0.09, 8) }); const hand = k.add(many(h.bake({ ao: false }), 1)); hand.position.set(at[0], at[1], at[2] + 0.2)
    const pack = (q, p) => { q.with('#1fae9a', toy, () => { q.prism(round(-0.3, 0.3, -0.5, -0.16, 0.09, 3), p.shoulder - 0.44, p.shoulder + 0.16, { bev: 0.06, bb: 0.05 }); q.box(0, p.shoulder - 0.36, -0.55, 0.4, 0.26, 0.14) }); q.with(SUN, toy, () => q.at(-0.4, p.shoulder + 0.25, -0.33, [0, 0, -Math.PI / 2], () => q.lathe([[0, 0], [0.11, 0], [0.11, 0.8], [0, 0.8]], 10))); q.with('#ff8fb4', toy, () => q.at(0.36, p.shoulder - 0.36, -0.32, () => q.lathe([[0.075, 0], [0.075, 0.24], [0.04, 0.29], [0.04, 0.34], [0, 0.34]], 8))); q.with('#138a7a', toy, () => { for (const s of [-1, 1]) line(q, [[s * 0.12, p.shoulder + 0.02, -0.16], [s * 0.13, p.shoulder + 0.03, 0.06], [s * 0.14, p.shoulder - 0.14, 0.165], [s * 0.15, p.shoulder - 0.34, 0.1]], 0.032, 4) }) }
    const wes = k.add(someone('wes', 7.5, 0.3, -1.8, { a: -0.42, s: 1.95, pose: [[0.3, 0.38, 0.05], [-0.02, -0.12, 0.2]], held: pack }))
    return { says: wes.mouth, tick(t) { wes.nod(t, 1.3); hand.rotation.z = -Math.floor(t) * 0.105 - 0.05 * Math.exp(-(t % 1) * 9) * Math.cos((t % 1) * 40) } }
  } },

  postcard: { act: 'noon', tall: 11.6, aim: [1.8, 3.5, -2.6], pitch: 0.29, yaw: -0.24, bubble: 'up', build(k) {
    verge(k, [pad(rect(-60, 60, -12, -0.05), SHOULDER)], { gap: [-4, 17], lanes: 2 }); const you = k.you(-5.0, 3.5, 0)
    // a door, a ladder, a window for whoever sorts it all, and the flag up
    const g = new Geo(), r = rng(37), R = 1.95; g.at(6.4, 0.3, -5.6, () => {
      g.with('#7a66b4', { r: 0.8, d: 0 }, () => g.prism(ring(3.5, 30), 0, 0.3, { bev: 0.1, top: { c: '#8fcf9a', r: 0.95 }, edge: { c: '#ffffff', d: 0 } })); for (let i = 0; i < 17; i++) { const a = i / 17 * Math.PI * 2 + 0.2; if (Math.abs(a - 1.5) < 0.3) continue; i % 3 ? S.house(g, Math.cos(a) * 2.85, 0.3, Math.sin(a) * 2.85, r, 1.7, -a + 1.57) : S.tree(g, Math.cos(a) * 2.85, 0.3, Math.sin(a) * 2.85, r, 3.4) }
      const red = { c: '#ff3f55', r: 0.35, d: 0 }, deep = { c: '#d92a4a', r: 0.4, d: 0 }; g.with(red.c, red, () => g.lathe([[R + 0.3, 0.3], [R + 0.3, 1.0], [R + 0.1, 1.15], [R, 1.2], [R, 6.6], [R, 6.6], [R + 0.32, 6.75], [R + 0.36, 7.0], [R + 0.32, 7.2], [R + 0.05, 7.3], [R - 0.1, 7.35], [R - 0.5, 7.85], [R - 1.2, 8.15], [0, 8.25]], 36, { inks: [deep, deep, deep, red, red, deep, deep, deep, red] }))
      for (let j = 0; j < 12; j++) for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; if (Math.abs(a - Math.PI / 2) < 0.95 && j > 3 || r() < 0.3) continue; g.at(Math.cos(a) * R, 1.5 + j * 0.42, Math.sin(a) * R, -a, () => g.windows([0.012, 0, -0.1], [0, 0, 0.2], [0, 0.24, 0], [1, 0, 0], 1, 1, { rand: r, size: [0.13, 0.19], lit: 0.8 })) }
      g.with(CREAM, toy, () => g.box(0, 0.3, R + 0.27, 0.42, 0.7, 0.08, { bev: 0 })); g.with(WHITE, toy, () => { for (const x of [-1.22, -1.0]) g.bar([x, 1.1, 1.72], [x, 6.8, 1.72], 0.028, 4); for (let i = 0; i < 25; i++) g.bar([-1.22, 1.2 + i * 0.225, 1.72], [-1.0, 1.2 + i * 0.225, 1.72], 0.02, 3) })
      // the mouth, and the envelope that says what it eats
      g.at(0.12, 0, 0, -0.1, () => { g.with(WHITE, toy, () => g.at(0, 5.55, R - 0.16, [0.12, 0, 0], () => g.box(0, 0, 0, 2.3, 0.72, 0.46, { bev: 0.08 }))); g.with('#3a1a4a', { r: 0.9, d: 0 }, () => g.box(0, 5.72, R + 0.05, 1.86, 0.3, 0.12, { bev: 0 })); g.with(red.c, red, () => g.at(0, 6.18, R + 0.05, [0.5, 0, 0], () => g.box(0, 0, 0.1, 2.4, 0.1, 0.6)))
        g.at(0, 4.1, R - 0.12, () => { g.with(WHITE, { ...toy, g: 0.12, t: -1 }, () => slab(g, rect(-1.15, 1.15, -0.8, 0.8), 0, 0.22)); g.with(BLUE, toy, () => { line(g, [[-1.08, 0.72, 0.24], [0, -0.12, 0.24], [1.08, 0.72, 0.24]], 0.055); line(g, [[-1.08, -0.72, 0.24], [-0.32, 0.05, 0.24]], 0.04); line(g, [[1.08, -0.72, 0.24], [0.32, 0.05, 0.24]], 0.04) }); g.with('#ff5f8f', toy, () => slab(g, heart(0.26, 0, -0.08), 0.24, 0.32)) }) })
      g.with(SUN, { r: 0.35, d: 0, g: 0.35, t: -1 }, () => { g.at(R + 0.12, 3.4, 0.3, () => { g.box(0, 0, 0, 0.26, 2.6, 0.16); g.box(0.62, 1.75, 0, 1.4, 0.95, 0.14) }) })
    }); still(k, g)
    // the back window, with her in it
    const w = new Geo(); w.at(-2.15, 2.06, 1.34, () => { w.with(SUN, toy, () => w.box(0, -0.1, 0, 1.7, 1.75, 0.2)); w.with('#e0566a', toy, () => w.box(0, 0.05, 0.06, 1.42, 1.45, 0.1, { bev: 0 })); w.with('#ffe3ee', { r: 0.9, d: 0 }, () => { for (const s of [-1, 1]) w.tri([s * 0.7, 1.5, 0.18], [s * 0.06, 1.5, 0.18], [s * 0.7, 0.25, 0.18], [0, 0, 1]) }); w.with(WHITE, toy, () => w.box(0, -0.18, 0.2, 1.84, 0.16, 0.42)) }); you.sway.add(many(w.bake({ maxEdge: 0 }), 1))
    const card = (h, p) => h.at(0.62, p.shoulder + 0.24, 0.34, [0, 0, -0.12], () => h.scale(1.3, 1.3, 1, () => { h.with('#ffffff', toy, () => slab(h, rect(-0.3, 0.3, -0.2, 0.2), -0.015, 0, { bev: 0 })); h.with('#6fd0f0', toy, () => slab(h, rect(-0.27, 0.27, 0.0, 0.17), 0, 0.008, { bev: 0 })); h.with('#2f8fd8', toy, () => slab(h, rect(-0.27, 0.27, -0.08, 0.0), 0, 0.008, { bev: 0 })); h.with('#ffe08a', toy, () => slab(h, rect(-0.27, 0.27, -0.17, -0.08), 0, 0.008, { bev: 0 })); h.with('#ff8a2c', toy, () => slab(h, disc(0.06, 0.13, 0.08, 12), 0.008, 0.014, { bev: 0 })); h.with('#2f9a5a', toy, () => { h.bar([-0.13, -0.12, 0.02], [-0.1, 0.06, 0.02], 0.014, 4); for (const a of [0.3, 1.2, 2.0, 2.9]) h.bar([-0.1, 0.06, 0.02], [-0.1 + Math.cos(a) * 0.1, 0.05 + Math.sin(a) * 0.07, 0.02], 0.014, 4) }) }))
    const jo = someone('jo', -2.15, 1.75, 1.2, { a: 0.12, s: 1.9, pose: [[0.1, -0.3, 0.16], [0.4, 0.2, 0.36]], held: card }); you.sway.add(jo); jo.rotation.x = 0.22; you.updateWorldMatrix(true, true); const mouth = jo.localToWorld(new T.Vector3(0, 1.15, 0.1)).toArray()
    return { says: mouth, tick(t) { jo.nod(t); jo.rotation.z = Math.sin(t * 2.4) * 0.06 } }
  } },
}
