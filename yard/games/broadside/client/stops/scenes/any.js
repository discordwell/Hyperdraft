// Stops that any road has: `k.act` says which one this is.
import { Geo, HUE, many, rect, ring, round, rng } from '../../board/look/kit.js'
import * as S from '../../board/look/ships.js'
import { honk } from '../../board/look/effects.js'
import { ball, someone } from '../cast.js'
import { coast, freeway, streets } from '../ground.js'

const lay = (k, o) => ({ dawn: streets, noon: freeway, sunset: coast })[k.act](k, o)
export const flat = { r: 0.7, d: 0 }
/** A flat shape [[x, y], ...] standing up and looking at +Z, turned by `turn`, `deep` thick. */
export const card = (g, x, y, z, turn, shape, deep, c, o = {}) => g.at(x, y, z, [Math.PI / 2, turn, o.roll ?? 0], () => g.with(c, { ...flat, ...o.ink }, () => g.prism(shape.map(([a, b]) => [a, -b]), 0, deep, { bev: 0, ...o })))
export const STAR = (r, k = 0.42) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * k : r; return [Math.cos(a) * q, Math.sin(a) * q] })
const leaf = (x, y, a, l, w, droop = 0.35) => { const at = (q, s) => { const b = a - droop * q * Math.sign(Math.cos(a) || 1), u = q * l, v = Math.sin(q * Math.PI) * w * s; return [x + Math.cos(b) * u - Math.sin(b) * v, y + Math.sin(b) * u + Math.cos(b) * v] }; return [0, 0.25, 0.5, 0.75, 1].map((q) => at(q, 1)).concat([0.75, 0.5, 0.25].map((q) => at(q, -1))) }

/** The drawing he holds up: a palm tree, a sun and some sea, 1.56 wide and 1.36 high, standing on y = 0. */
function palmCard(g) {
  const y = 0
  card(g, 0, y + 0.65, 0.02, 0, round(-0.78, 0.78, -0.68, 0.68, 0.07, 2), 0.05, '#fffaf0')
  card(g, 0, y + 0.65, 0.07, 0, [[-0.7, -0.6], [0.7, -0.6], [0.7, -0.3], [0.35, -0.36], [0, -0.3], [-0.35, -0.36], [-0.7, -0.3]], 0.01, '#2fa8e8')
  card(g, 0, y + 0.65, 0.08, 0, leaf(-0.45, -0.55, 0, 1.0, 0.2, 0), 0.01, '#ffc94a')
  card(g, 0.46, y + 1.06, 0.07, 0, ring(0.15, 14), 0.01, '#ff9a2e')
  card(g, 0, y + 0.65, 0.09, 0, [[-0.12, -0.48], [0.08, -0.48], [0.05, -0.1], [0.0, 0.2], [-0.1, 0.18], [-0.09, -0.12]], 0.01, '#a8582e')
  for (const [i, a] of [0.15, 0.85, 1.57, 2.3, 3.0, -0.5, 3.65].entries()) card(g, 0, y + 0.65, 0.1 + i * 0.002, 0, leaf(-0.05, 0.2, a, 0.5, 0.1, 0.5), 0.01, i % 2 ? '#1f9d55' : '#35c06a')
}

const CHROME = { r: 0.12, m: 1, d: 0 }
/** A dog as big as a man, sitting and looking at +Z: the body, with its paws on something in front of it. */
export function dogBody(g) {
  const fur = '#e9a14e', white = '#fff4e2'
  g.with(fur, flat, () => { g.at(0, 0, -0.05, [0.12, 0, 0], () => g.scale(1, 1, 0.86, () => g.lathe([[0.5, 0], [0.62, 0.2], [0.56, 0.7], [0.42, 1.25], [0.3, 1.5], [0, 1.6]], 14))); for (const s of [-1, 1]) { ball(g, s * 0.46, 0.2, 0.16, 0.3, 8); g.bar([s * 0.3, 1.08, 0.2], [s * 0.26, 0.86, 1.0], 0.15, 8) } })
  g.with(white, flat, () => { g.at(0, 0.82, 0.3, [0.12, 0, 0], () => g.scale(0.62, 1, 0.5, () => ball(g, 0, 0, 0, 0.46, 10))); for (const s of [-1, 1]) ball(g, s * 0.26, 0.86, 1.02, 0.2, 8) })
  g.with('#e2304a', { r: 0.4, d: 0 }, () => g.at(0, 1.36, 0.1, [0.25, 0, 0], () => g.lathe([[0.4, 0], [0.42, 0.07], [0.4, 0.15]], 14))); g.with('#ffd23f', { m: 0.6, r: 0.3, d: 0 }, () => ball(g, 0, 1.24, 0.5, 0.1, 8))
}
/** Its head, from the neck up. */
export function dogHead(g) {
  const fur = '#e9a14e', white = '#fff4e2', ink = '#2b1a4a'
  g.with(fur, flat, () => { g.scale(1.06, 1, 1, () => ball(g, 0, 0.42, 0, 0.5, 12)) })
  g.with(white, flat, () => { g.scale(1, 0.8, 1.15, () => ball(g, 0, 0.36, 0.42, 0.29, 10)); card(g, 0, 0.66, 0.43, 0, round(-0.09, 0.09, -0.2, 0.2, 0.08, 2), 0.06, white, { roll: 0 }) })
  g.with(ink, { r: 0.25, d: 0 }, () => { g.scale(1.2, 0.85, 1, () => ball(g, 0, 0.49, 0.76, 0.115, 8)); for (const s of [-1, 1]) ball(g, s * 0.22, 0.56, 0.42, 0.085, 8) })
  g.with('#ff6f91', flat, () => g.at(0.05, 0.12, 0.6, [0.5, 0, 0], () => g.box(0, -0.22, 0, 0.2, 0.34, 0.07, { bev: 0.03 })))
  g.with('#9a5530', flat, () => { for (const s of [-1, 1]) g.at(s * 0.46, 0.74, -0.02, [0.1, 0, s * 0.42], () => g.box(0, -0.72, 0, 0.17, 0.76, 0.4, { bev: 0.07, bb: 0.07 })) })
}
/** The ship he sits in, open at the top: nobody else is aboard. */
function dogShip() {
  const g = new Geo(), r = rng(23), D = 2.1, blue = '#2f86f0', W = 1.95, plan = [[5.0, -0.95], [5.0, 0.95], [4.1, 1.7], [2.0, W], [-4.2, W], [-5.0, 1.4], [-5.0, -1.4], [-4.2, -W], [2.0, -W], [4.1, -1.7]]
  g.ink('#43305f').prism(plan.map(([x, z]) => [x * 0.96, z * 0.88]), 0.08, 0.5, { bb: 0.2, bev: 0 }); g.ink(blue, { r: 0.32 }).prism(plan, 0.42, D, { bev: 0.14, bb: 0.12, top: { c: '#fff0d6', r: 0.6 }, edge: { c: '#ffffff', d: 0 } })
  for (const s of [-1, 1]) { g.with('#ffffff', { d: 0 }, () => g.box(-1.1, 1.62, s * (W - 0.03), 6.0, 0.12, 0.12, { bev: 0 })); g.windows([-3.9, 0.55, s * (W + 0.004)], [5.8, 0, 0], [0, 0.42, 0], [0, 0, s], 34, 3, { rand: r }) }
  g.with('#f4efff', { d: 0 }, () => g.rail(plan.map(([x, z]) => [x * 0.98, z * 0.94]), D, 0.12, 0.5, true))
  // the open cab: a red bench, a windscreen, a wheel with an enormous horn in it
  g.with('#fff0d6', { d: 0, r: 0.5 }, () => { g.prism(round(-2.3, 2.3, -1.6, 1.6, 0.3), D, D + 0.42, { bev: 0.08 }) }); g.with('#e2304a', { r: 0.5, d: 0 }, () => { g.box(-0.9, D + 0.4, 0, 1.7, 0.5, 2.7, { bev: 0.14 }); g.at(-1.8, D + 0.4, 0, [0, 0, 0.14], () => { for (const z of [-0.92, 0, 0.92]) g.box(0, 0, z, 0.46, 2.7, 0.88, { bev: 0.18 }) }) })
  g.with('#f1f4fb', CHROME, () => { const a = [2.15, D + 0.4], b = [1.75, D + 1.7]; for (const z of [-1.5, 1.5]) g.bar([a[0], a[1], z], [b[0], b[1], z * 0.92], 0.07, 6); g.bar([b[0], b[1], -1.4], [b[0], b[1], 1.4], 0.07, 6); g.bar([a[0], a[1], -1.5], [a[0], a[1], 1.5], 0.09, 6) })
  g.at(0.98, D + 1.72, 0, [0, 0, 0.7], () => { g.with('#fff4e2', { r: 0.3, d: 0 }, () => g.lathe([[0.6, 0], [0.68, 0.07], [0.6, 0.14], [0.52, 0.07], [0.6, 0]], 22)); g.with('#ffc31f', { r: 0.3, d: 0 }, () => g.lathe([[0.36, -0.05], [0.38, 0.1], [0, 0.16]], 16)); g.with('#fff4e2', { d: 0 }, () => { for (const q of [0.5, 2.6, 4.7]) g.bar([0, 0.05, 0], [Math.cos(q) * 0.6, 0.07, Math.sin(q) * 0.6], 0.05, 5) }); g.with('#fff4e2', { d: 0 }, () => g.bar([0, 0, 0], [0, -1.5, 0], 0.1, 6)) })
  // aft: funnels, and what he has carried aboard
  const funnels = [S.funnel(g, -2.9, D, 0, 0.42, 1.7, { c: '#fff0d6', band: '#e2304a' }), S.funnel(g, -3.95, D, 0, 0.36, 1.35, { c: '#fff0d6', band: '#e2304a' })]
  g.at(3.1, D + 0.14, 0.2, 0.5, () => g.with('#ffffff', flat, () => { g.bar([-0.55, 0.05, 0], [0.55, 0.05, 0], 0.14, 8); for (const x of [-0.62, 0.62]) for (const z of [-0.16, 0.16]) ball(g, x, 0.05, z, 0.2, 8) }))
  g.with('#f1f4fb', CHROME, () => { g.box(5.02, 0.5, 0, 0.3, 0.5, 2.6, { bev: 0.12, bb: 0.12 }); g.box(-5.02, 0.5, 0, 0.24, 0.4, 2.6, { bev: 0.1, bb: 0.1 }) }); for (const s of [-1, 1]) S.tyre(g, -4.75, 0.95, s * 0.8, 0.62, 0.9)
  const guns = [], lamps = []; for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) guns.push({ side: s, x: 2.3 - i * 1.1, y: 1.3, z: s * 1.86, s: 1.25 }); const q = s < 0 ? 'left' : 'right'; lamps.push({ kind: 'head', p: [5.0, 1.5, s * 0.8], r: 0.3 }, { kind: q, p: [4.6, 1.5, s * 1.4], r: 0.17, dir: [1, 0, s] }, { kind: 'brake', p: [-5.02, 1.6, s * 1.0], r: 0.2, dir: [-1, 0, 0] }) }
  const ship = new S.Ship('dog', { len: 10, wid: 3.9, high: 4, body: g, guns, lamps, funnels, outline: [plan], hue: blue }), B = new Geo(), H = new Geo(), Y = D + 0.88
  dogBody(B); dogHead(H); const dog = many(B.bake({ ao: false }), 1), head = many(H.bake({ ao: false }), 1), tail = many(new Geo().ink('#e9a14e', flat).bar([0, 0, 0], [0, 0.85, -0.25], 0.12, 7).bake({ ao: false }), 1)
  dog.add(head, tail); head.position.set(0, 1.42, 0.12); tail.position.set(0, 0.25, -0.5); dog.position.set(-0.55, Y, 0); dog.rotation.y = Math.PI / 2; dog.scale.setScalar(1.3); ship.sway.add(dog); return Object.assign(ship, { dog, head, tail, seat: Y })
}
/** A ship with its bow up like the lid of a piano, and a great deal of engine under it. Bow at +X. */
function openShip(g) {
  const r = rng(31), red = '#ef4a3e', cream = '#fff0d6', H = 3.1, W = 2.3, hull = round(-6.6, 0.4, -W, W, 0.5, 3)
  g.ink('#43305f').prism(round(-6.4, 3.4, -W + 0.25, W - 0.25, 0.4, 2), 0.1, 0.55, { bb: 0.2, bev: 0 }); g.ink(red, { r: 0.35 }).prism(hull, 0.45, H, { bev: 0.14, bb: 0.12, top: { c: '#ffd9c4', r: 0.6 }, edge: { c: '#ffffff', d: 0 } })
  g.lights(-6.2, 0.2, -W, W, 0.85, 4, r, { rowH: 0.2, gap: 0.2, size: [0.09, 0.11] }); g.with('#ffffff', { d: 0 }, () => { for (const s of [-1, 1]) g.box(-3.1, 2.2, s * (W + 0.01), 6.2, 0.14, 0.08, { bev: 0 }) })
  g.ink(cream, { r: 0.45 }).prism(round(-5.2, -0.9, -1.7, 1.7, 0.3, 2), H, H + 1.0, { bev: 0.08 }); g.lights(-5.0, -1.1, -1.7, 1.7, H + 0.15, 4, r, { rowH: 0.19, gap: 0.18, size: [0.08, 0.1] }); g.ink('#39b6a4', { r: 0.4 }).prism(round(-3.6, -1.2, -1.4, 1.4, 0.3, 2), H + 1.0, H + 1.8, { bev: 0.1, top: { c: cream } }); g.lights(-3.4, -1.4, -1.4, 1.4, H + 1.15, 3, r, { rowH: 0.19, gap: 0.18, size: [0.08, 0.1] })
  S.funnel(g, -4.4, H + 0.9, 0, 0.5, 1.7, { band: '#39b6a4' }); S.village(g, -6.2, -5.4, -1.8, 1.8, H, 5, r, 1.3)
  // the hole in the front: a floor, two wings, a bumper, and headlamps that still work
  g.with('#7a4fb8', flat, () => g.prism(rect(0.3, 3.3, -W + 0.2, W - 0.2), 0.5, 0.9, { bev: 0 })); g.with('#5a3a98', flat, () => g.box(0.42, 0.8, 0, 0.1, 2.2, 4.0, { bev: 0 }))
  g.ink(red, { r: 0.35 }); for (const s of [-1, 1]) g.prism(round(0.2, 3.7, s * (W - 0.18) - 0.32, s * (W - 0.18) + 0.32, 0.28, 3), 0.45, 2.15, { bev: 0.16, bb: 0.1, edge: { c: '#ffffff', d: 0 } })
  g.with('#f1f4fb', CHROME, () => { g.prism(round(3.45, 3.95, -W - 0.1, W + 0.1, 0.22, 3), 0.4, 0.95, { bev: 0.16, bb: 0.16 }); for (const s of [-1, 1]) g.at(3.66, 1.5, s * (W - 0.18), [0, 0, -Math.PI / 2], () => g.lathe([[0.42, -0.2], [0.42, 0.08], [0.33, 0.1]], 16)) }); g.with({ c: '#ffe9a8', g: 4, t: -1, d: 0 }, () => { for (const s of [-1, 1]) g.at(3.72, 1.5, s * (W - 0.18), [0, 0, -Math.PI / 2], () => g.lathe([[0.32, 0.02], [0.2, 0.12], [0, 0.15]], 14)) })
  // the engine
  g.with('#2fb9a6', { r: 0.4, d: 0 }, () => { g.box(1.75, 0.9, 0, 2.3, 1.15, 2.3, { bev: 0.12 }); g.box(1.75, 2.05, 0, 2.0, 0.3, 1.5, { bev: 0.06 }) })
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.at(0.95 + i * 0.56, 2.0, s * 0.62, [s * 0.5, 0, 0], () => { g.with('#f1f4fb', CHROME, () => g.lathe([[0.23, 0], [0.23, 0.5], [0.27, 0.5], [0.27, 0.62], [0.12, 0.74], [0, 0.74]], 12)); g.with('#e2304a', flat, () => ball(g, 0, 0.8, 0, 0.11, 6)) })
  const pipe = (c, pts, w) => g.with(c, { r: 0.35, d: 0 }, () => { pts.slice(1).forEach((q, i) => g.bar(pts[i], q, w, 8)); pts.forEach((q) => ball(g, ...q, w * 1.06, 8)) })
  pipe('#ffc31f', [[2.9, 1.2, 1.5], [2.6, 2.6, 1.45], [1.6, 2.9, 1.0], [0.6, 2.6, 0.9]], 0.15); pipe('#ff6fa0', [[2.9, 1.2, -1.5], [2.7, 2.2, -1.5], [1.7, 2.75, -1.3], [0.6, 2.3, -1.2]], 0.17); pipe('#39a7ff', [[3.0, 2.2, 0.5], [2.6, 2.9, 0.1], [1.6, 3.0, -0.1], [0.6, 2.7, -0.2]], 0.12)
  g.with('#ff9a2e', { r: 0.35, d: 0 }, () => g.at(1.7, 2.35, 0, () => g.lathe([[0.5, 0], [0.5, 0.36], [0.2, 0.46], [0, 0.46]], 18)))
  // the lid, and what holds it up
  g.at(0.25, H - 0.1, 0, [0, 0, 1.12], () => {
    g.ink(red, { r: 0.35 }).prism(round(0, 3.7, -W - 0.05, W + 0.05, 0.5, 4), 0, 0.42, { bev: 0.16, both: true, edge: { c: '#ffffff', d: 0 } }); g.with('#ffd9c4', flat, () => { g.prism(round(0.25, 3.4, -W + 0.25, W - 0.25, 0.4, 3), -0.06, 0.02, { bev: 0, both: true }); for (const z of [-1.2, 0, 1.2]) g.box(1.8, -0.16, z, 2.9, 0.14, 0.2, { bev: 0, both: true }) })
    g.with('#ffc31f', { r: 0.35, d: 0 }, () => { g.prism([[1.0, -0.35], [3.3, -0.35], [3.3, 0.35], [1.0, 0.35]], 0.42, 0.47, { bev: 0 }) })
  })
  g.with('#fffaf0', flat, () => g.bar([3.1, 2.1, -W + 0.2], [1.9, 5.5, -W + 0.35], 0.09, 6)); g.with('#e2304a', flat, () => { for (const q of [0.2, 0.5, 0.8]) g.bar([3.1 - 1.2 * q, 2.1 + 3.4 * q, -W + 0.2 + 0.15 * q], [3.1 - 1.2 * (q + 0.12), 2.1 + 3.4 * (q + 0.12), -W + 0.2 + 0.15 * (q + 0.12)], 0.1, 6) })
}

/** Somebody with their hands on their hips and their elbows out. `who` says its own tall and wide. */
const akimbo = (who, o) => ({ ...o, pose: [[0, -0.36, 0.03], [0, -0.36, 0.03]], held: (g, at) => { const w = 0.2 * who.wide, H = who.tall, y = at.shoulder - 0.06; for (const s of [-1, 1]) { const e = [s * (w + 0.27 * H), y - 0.2 * H, -0.03]; g.with(who.coat, flat, () => { g.bar([s * w * 0.92, y, 0], e, 0.066, 6); ball(g, ...e, 0.066, 6); g.bar(e, [s * w * 1.12, y - 0.33 * H, 0.05], 0.06, 6) }) } } })

export const ANY = {
  ride: { tall: 9.4, aim: [2.9, 2.95, -2.6], pitch: 0.28, yaw: -0.24, bubble: 'right', build(k) {
    lay(k, { lanes: 3 }); k.you(-7.4, 5.0, 0.04)
    const g = new Geo(), P = [3.0, -3.9], arrow = (d, s, l) => [[-0.5 + d, -0.5 + d], [l - 0.6 - d * 0.4, -0.5 + d], [l - d * 1.5, 0], [l - 0.6 - d * 0.4, 0.5 - d], [-0.5 + d, 0.5 - d]].map(([a, b]) => [a * s, b])
    const arm = (g, y, s, l, c, turn) => { card(g, 0, y, 0.26, turn, arrow(0, s, l), 0.18, '#ffffff'); card(g, 0, y, 0.28, turn, arrow(0.1, s, l), 0.19, c, { ink: { r: 0.4 } }) }
    g.at(P[0], 0.3, P[1], () => {
      g.with('#f4efff', flat, () => g.lathe([[0.95, 0], [0.95, 0.3], [0.5, 0.5], [0.34, 0.8], [0.27, 7.0], [0.42, 7.05], [0.42, 7.2], [0, 7.5]], 16))
      g.with('#8d6bd8', flat, () => { for (let i = 0; i < 20; i++) g.bar([-0.14, 0.9 + i * 0.3, 0.33], [0.14, 0.9 + i * 0.3, 0.33], 0.02, 3) })
      arm(g, 6.35, 1, 4.4, HUE.exit, -0.1); arm(g, 5.2, -1, 3.5, HUE.park, 0.16)
      for (const [x, s] of [[2.0, 1], [2.75, -1]]) g.at(x, 6.86, 0.25, s * 0.5, () => { g.with('#ffffff', flat, () => { g.scale(1.5, 1, 1, () => ball(g, 0, 0.16, 0, 0.16, 8)); ball(g, 0.2, 0.36, 0, 0.11, 8) }); g.with('#ffb02e', flat, () => g.bar([0.28, 0.35, 0], [0.42, 0.33, 0], 0.035, 4)) })
    })
    // his suitcase, as big as a bus stop, with a sticker from everywhere he won't talk about
    const C = [5.5, -2.5]
    g.at(C[0], 0.3, C[1], -0.12, () => {
      g.with('#e8503c', { r: 0.55, d: 0 }, () => g.box(0, 0.08, 0, 2.9, 1.42, 1.15, { bev: 0.12, bb: 0.12 })); g.with('#fff0d6', flat, () => { for (const x of [-0.95, 0.95]) g.box(x, 0.05, 0, 0.24, 1.49, 1.22, { bev: 0.03 }) })
      g.with('#ffd98a', { m: 0.8, r: 0.25, d: 0 }, () => { for (const x of [-0.95, 0.95]) g.box(x, 0.85, 0.6, 0.34, 0.26, 0.07, { bev: 0.02 }); for (const x of [-1.42, 1.42]) for (const y of [0.05, 1.26]) g.box(x, y, 0.5, 0.2, 0.28, 0.2, { bev: 0.04 }) })
      card(g, -0.42, 0.62, 0.575, 0, ring(0.33, 16), 0.02, '#5fc6e8'); card(g, -0.42, 0.62, 0.595, 0, STAR(0.26), 0.02, '#fffaf0'); card(g, 0.42, 0.42, 0.575, 0, ring(0.24, 14), 0.02, '#ff8fb4')
    })
    k.add(many(g.bake({ maxEdge: 0.9 }), 1))
    // one arm has lost a nail
    const l = new Geo(); arm(l, 0, -1, 2.9, HUE.stop, 0); const loose = k.add(many(l.bake({ ao: false }), 1)); loose.position.set(P[0], 4.35, P[1] + 0.1)
    const him = k.add(someone('hitch', C[0], 1.8, C[1] + 0.2, { a: -0.12, sit: true, pose: [[0.3, 0.56, 0.12], [0.3, 0.56, 0.12]], held: (h) => h.at(0, 1.27, 0.03, () => h.scale(1.14, 1.14, 1, () => palmCard(h))) }))
    return { says: him.mouth, tick(t) { him.nod(t, 0.5); him.rotation.z = Math.sin(t * 2.4) * 0.07; loose.rotation.z = 0.5 + Math.sin(t * 1.7) * 0.07 } }
  } },
  carwash: { tall: 10.8, aim: [2.0, 3.45, -4], pitch: 0.3, yaw: -0.36, bubble: 'left', build(k) {
    const Z = -5.2, r = rng(4)
    lay(k, { deep: 13, lanes: 2 }); k.you(-5.4, Z, 0); k.ship.position.y = 0.55
    const g = new Geo(), beam = (z, w, y0, y1, c) => g.with(c, flat, () => g.prism([[-60, z - w], [60, z - w], [60, z + w], [-60, z + w]], y0, y1, { bev: 0.06 }))
    beam(Z, 1.9, 0.25, 0.62, '#6a4fb0'); for (const s of [-1, 1]) beam(Z + s * 2.15, 0.22, 0.25, 0.85, '#ffc31f')
    // the way out: strips of felt under a row of bulbs
    const G = 13.2, top = 6.9
    for (const s of [-1, 1]) { g.with('#39c6ff', flat, () => g.box(G, 0.3, Z + s * 4.2, 1.3, top, 0.8, { bev: 0.1 })); g.with('#ffffff', flat, () => { for (let i = 0; i < 4; i++) g.box(G, 0.9 + i * 1.8, Z + s * 4.2, 1.36, 0.7, 0.86, { bev: 0.02 }) }) }
    g.with('#ff5f9a', { r: 0.4, d: 0 }, () => g.box(G, top, Z, 1.9, 1.3, 9.8, { bev: 0.16, bb: 0.1 }))
    g.with({ c: '#ffe9a0', g: 3.5, d: 0, t: -1 }, () => { for (let i = 0; i < 13; i++) g.box(G - 0.97, top + 0.5, Z - 4.4 + i * 0.73, 0.1, 0.26, 0.26, { bev: 0 }) })
    for (let i = 0; i < 15; i++) g.with(['#ff5f9a', '#fffaf0', '#39a7ff'][i % 3], flat, () => g.box(G - 0.3 + (i % 2) * 0.2, 1.9 + r() * 0.7, Z - 3.45 + i * 0.49, 0.08, 5.0, 0.42, { bev: 0 }))
    // the two hands the belt holds you with
    for (const s of [-1, 1]) g.at(-1.5, 0, Z + s * 2.15, () => {
      g.with('#ffc31f', { r: 0.4, d: 0 }, () => { g.box(0, 0.8, 0, 1.3, 1.15, 0.36, { bev: 0.1 }); for (const x of [-0.46, 0, 0.46]) { g.bar([x, 1.8, 0], [x, 2.75, s * 0.02], 0.17, 8); g.bar([x, 2.75, 0], [x, 2.62, -s * 0.75], 0.17, 8); ball(g, x, 2.75, 0, 0.2, 8); ball(g, x, 2.62, -s * 0.75, 0.2, 8) } })
      g.at(0, 1.38, s * 0.18, [s * Math.PI / 2, 0, 0], () => g.with('#e2304a', { r: 0.4, d: 0 }, () => g.lathe([[0.34, 0], [0.34, 0.1], [0, 0.14]], 14)))
    })
    k.add(many(g.bake({ maxEdge: 1.2 }), 1))
    const slat = new Geo().ink('#8f74d8', flat).box(0, 0.6, 0, 0.5, 0.1, 3.5, { bev: 0 }); for (const s of [-1, 1]) slat.with('#ffe07a', flat, () => slat.prism([[-0.1, 0], [0.12, 0], [-0.1, s * 0.8], [-0.32, s * 0.8]], 0.7, 0.72, { bev: 0 }))
    const N = 130, belt = k.add(many(slat.bake({ ao: false }), N)), M = belt.matrix.clone(); for (let i = 0; i < N; i++) belt.setMatrixAt(i, M.makeTranslation(-52 + i * 0.8, 0, Z))
    // a brush: rows of felt fingers that trail behind as it turns, in two stripes that climb
    const brush = (a, b, a2, b2, turn, H = 6.7, R = 1.95) => {
      const g = new Geo(), L = 17, n = 24
      g.with('#fffaf0', flat, () => g.tube(0, 0, 0, 0.3, H + 0.9, { seg: 10 })); g.with('#ffc31f', { r: 0.3, d: 0 }, () => g.lathe([[0.8, H - 0.1], [0.8, H + 0.25], [0.3, H + 0.5]], 16))
      for (let i = 0; i < L; i++) for (let j = 0; j < n; j++) {
        const q = i / (L - 1), l = R * (0.8 + 0.2 * Math.sin(0.35 + q * 2.6)) * (0.9 + r() * 0.2), w = Math.PI * R / n * 0.62, one = ((j / n + q * 1.4) * 2) % 1 < 0.5, u = turn * l * 0.22
        g.at(0, 0.75 + q * (H - 0.8), 0, [0, (j + i * 0.5 + r() * 0.3) / n * 6.2832, -0.42 - r() * 0.12], () => { g.with(one ? a2 : b2, { r: 0.95, d: 0 }, () => g.face([[0.2, -0.17, -0.2], [l * 0.8, -0.17, -w * 1.7 + u * 0.4], [l * 0.8, -0.17, w * 1.7 + u * 0.4], [0.2, -0.17, 0.2]], [0, 1, 0])); g.with(one ? a : b, { r: 0.95, d: 0 }, () => g.prism([[0.25, -0.05], [l * 0.72, -w + u * 0.3], [l, -w * 0.6 + u], [l, w * 0.6 + u], [l * 0.72, w + u * 0.3], [0.25, 0.05]], -0.1, 0.1, { bev: 0 })) })
      }
      return many(g.bake({ maxEdge: 0 }), 1)
    }
    const B = [['#ff4f94', '#fffaf0', '#c22a6c', '#d9b8e0'], ['#2f9bff', '#ffd94a', '#1f62c8', '#e08a2a']].flatMap((c, i) => [-1, 1].map((s) => { const m = k.add(brush(...c, s)); m.position.set(4.6 + i * 4.4, 0.35, Z + s * 3.0); m.dir = s; return m }))
    const jo = k.add(someone('jo', -1.7, 2.55, Z + 0.4, { a: -0.25, pose: [[0.02, -0.02, 0.24], [0.02, -0.02, 0.24]], held: (h) => { h.with('#fffaf0', flat, () => h.bar([0, 0.5, 0.24], [0, 1.45, 0.1], 0.025, 5)); h.at(0, 1.2, 0.08, () => { for (let i = 0; i < 10; i++) h.with(i % 2 ? '#fffaf0' : '#e2304a', flat, () => h.lathe([[0.62, 0], [0.5, 0.17], [0.28, 0.3], [0, 0.36]], 2, { from: i * 0.62832, to: (i + 1) * 0.62832 })) }) } }))
    const suds = Array.from({ length: 70 }, () => [r(), r(), r(), r()])
    return { says: jo.mouth, tick(t, fx) {
      jo.nod(t); for (const m of B) m.rotation.y = m.dir * t * 3.4; belt.position.x = (t * 0.7) % 0.8; k.ship.lean(Math.sin(t * 3) * 0.015, 0)
      for (const [a, b, c, d] of suds) { const q = (t * 0.45 + d) % 1, m = B[Math.floor(a * 4)], w = b * 6.28, e = 1.7 + q * 1.3; fx.puff({ x: m.position.x + Math.cos(w) * e, y: 0.5 + c * c * 6 + q * 1.2 - q * q * 2.4, z: m.position.z + Math.sin(w) * e }, 0.16 + 0.42 * c * d + 0.2 * (1 - c), '#ffffff', { alpha: 0.95 * (1 - q * q), age: 0.1, hot: 0.1, seed: d }) }
    } }
  } },
  breakdown: { tall: 9.6, aim: [2.8, 3.25, -4], pitch: 0.3, yaw: -0.3, bubble: 'left', build(k) {
    lay(k, { deep: 13, lanes: 2 }); k.you(-8.2, 5.0, 0.04)
    const A = Math.PI - 0.72, P = [5.6, -6.0], f = [Math.cos(A), Math.sin(A)], at = (u, v) => [P[0] + f[0] * u - f[1] * v, P[1] + f[1] * u + f[0] * v]
    const g = new Geo(); openShip(g); const sick = k.add(many(g.bake({ maxEdge: 0.9 }), 1)); sick.position.set(P[0], 0.28, P[1]); sick.rotation.y = -A
    const w = new Geo(); w.with('#fff4e2', { r: 0.3, d: 0 }, () => { for (let i = 0; i < 6; i++) w.at(0, 0, 0, [i * 1.0472, 0, 0], () => w.at(0, 0.45, 0, [0, 0.5, 0], () => w.box(0, -0.3, 0, 0.06, 0.62, 0.36, { bev: 0 }))) }); w.with('#e2304a', { d: 0 }, () => w.at(-0.05, 0, 0, [0, 0, -Math.PI / 2], () => w.lathe([[0.2, 0], [0.2, 0.16], [0, 0.22]], 12)))
    const fan = many(w.bake({ ao: false }), 1); sick.add(fan); fan.position.set(3.1, 1.75, 0)
    const look = Math.atan2(-f[0], -f[1]), men = [[-2.75, 5.9, { coat: '#ffd44a', hair: '#5a3a2a', tall: 1.05, wide: 1 }, 3], [-1.0, 6.1, { coat: '#39a7ff', hat: '#ff8fb4', band: '#ffffff', tall: 0.92, wide: 1.2 }, 5], [0.75, 6.1, { coat: '#ffffff', bald: 1, hair: '#8a5a3a', tall: 1.14, wide: 0.95 }, 8], [2.45, 5.6, { coat: '#7ccf6a', hair: '#2f2340', tall: 1, wide: 1.25 }, 14]].map(([v, u, who, seed], i) => { const [x, z] = at(u, -v); return k.add(someone(who, x, 0.3, z, akimbo(who, { a: i ? look + v * 0.12 : -0.75, seed }))) })
    return { says: men[0].mouth, tick(t, fx) {
      men.forEach((m, i) => m.nod(t + i * 0.9, 0.5)); fan.rotation.x = Math.sin(t * 5) * 0.25 + t * 0.6
      const [x, z] = at(1.7, 0.2); for (let i = 0; i < 9; i++) { const q = (t * 0.3 + i / 9) % 1; fx.puff({ x: x + q * 1.4 + Math.sin(i * 3) * 0.4, y: 3.4 + q * 4.6, z: z - q * 0.6 }, 0.45 + q * 1.1, i % 3 ? '#ffffff' : '#b9a2ea', { alpha: 0.95 * (1 - q), age: q, hot: 0, seed: i / 9 }) }
    } }
  } },
  dog: { tall: 9.5, aim: [2.4, 3.1, -3.6], pitch: 0.3, yaw: -0.26, bubble: 'left', build(k) {
    lay(k, { deep: 13, lanes: 2 }); k.you(-8.0, 5.2, 0.04)
    const s = k.add(dogShip()); s.place(4.7, -5.2, Math.PI - 0.32); s.position.y = 0.28; s.lamps({ head: 1 })
    const moose = k.add(someone('moose', -1.6, 0.3, -2.4, { a: 0.7, pose: 'hips' }))
    return { says: moose.mouth, tick(t, fx) {
      const h = (t + 4.35) % 4.7 - 1, press = h > -0.3 && h < 0.9 ? 1 : 0; moose.nod(t); honk(fx, s, 'left', h, { dist: 6, power: 0.72 })
      s.dog.rotation.x = 0.1 * press; s.dog.position.y = s.seat - 0.06 * press; s.head.rotation.set(-0.16 + 0.1 * press + Math.sin(t * 3) * 0.04, 0.8, 0.1 * Math.sin(t * 1.6)); s.tail.rotation.z = Math.sin(t * 14) * 0.6; s.lamps({ head: press ? 1 : 0.4 })
    } }
  } },
}
