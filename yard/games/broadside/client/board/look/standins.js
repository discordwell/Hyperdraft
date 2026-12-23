// standins.js: ships for drivers that nobody has drawn yet: one plain hull, and on it the one thing its driver does, large
// enough to know it by from above. Each has what the road asks of a Ship (ships.js): horns, plates, lamps, an outline.
// Whoever draws a driver properly puts a builder into ships.js and takes its name out of here.
import { Geo, HUE, rng, rect, round, inset, ring } from './kit.js'
import { Ship } from './ships.js'
import * as T from 'three'

const chrome = { c: '#f1f4fb', r: 0.10, m: 1, d: 0 }, DARK = '#43305f', DARKER = '#2f2350'

/** l: half its length, w: half its width, deck: how high; cab: where its bridge stands along it, or null; guns: how many a side; top(g, r): what it carries */
function plain(name, { hull, l = 2.8, w = 1.5, deck = 1.4, cab = 0.9, cabHigh = 1.1, guns = 3, nose = 0.45, top, lamps: more = [], parts = {}, high = 3.2 }) {
  const g = new Geo(), r = rng(name.length * 13 + 5), plan = round(-l, l, -w, w, nose, 4)
  g.ink(DARK).prism(inset(plan, 0.2), 0.08, 0.5, { bb: 0.16, bev: 0 }); g.ink(DARKER).prism(inset(plan, 0.1), 0.45, 0.85, { bev: 0 })
  g.ink(hull, { r: 0.32 }).prism(plan, 0.8, deck, { bev: 0.12, bb: 0.06, top: { c: '#fff1dc' } }); g.lights(-l + 0.4, l - 0.6, -w, w, 0.95, 2, r, { rowH: 0.17 })
  if (cab !== null) {
    g.ink(hull, { r: 0.3 }).prism(round(cab - 0.75, cab + 0.75, -w + 0.2, w - 0.2, 0.3, 3), deck, deck + cabHigh, { bev: 0.16, top: { c: '#fff6ea' } })
    g.ink('#8fc4ff', { r: 0.06, m: 0.3, d: 0, g: 0.5 }).face([[cab + 0.77, deck + 0.4, -w + 0.45], [cab + 0.77, deck + 0.4, w - 0.45], [cab + 0.72, deck + cabHigh - 0.2, w - 0.5], [cab + 0.72, deck + cabHigh - 0.2, -w + 0.5]], [1, 0, 0])
  }
  top?.(g, r)
  const lamps = [...more], P = (kind, p, q, dir, shape) => lamps.push({ kind, p, r: q, dir, shape })
  for (const s of [-1, 1]) { const k = s < 0 ? 'left' : 'right'; P('head', [l, 1.05, s * (w - 0.45)], 0.25); P(k, [l - 0.2, 1.35, s * (w - 0.1)], 0.2, [0.8, 0, s * 0.6]); P(k, [-l, 1.2, s * (w - 0.1)], 0.22, [-1, 0, s * 0.5]); P('brake', [-l - 0.02, 1.1, s * (w - 0.55)], 0.24, [-1, 0, 0]) } P('engine', [-l - 0.05, 0.7, 0], 0.22, [-1, 0, 0])
  const horns = [-1, 1].flatMap((s) => Array.from({ length: guns }, (_, i) => ({ side: s, x: l - 1.1 - i * ((2 * l - 1.9) / Math.max(1, guns - 1 || 1)), y: 1.1, z: s * (w - 0.1), s: 1 })))
  const n = Math.max(3, Math.round(l * 1.8)), plates = [-1, 1].flatMap((s) => Array.from({ length: n }, (_, i) => ({ side: s, x: l - 0.7 - i * ((2 * l - 1.3) / (n - 1)), y: 0.72, z: s * (w - 0.02), w: ((2 * l - 1.3) / (n - 1)) * 0.92, h: 0.42, d: 0.14, c: i % 2 ? hull : '#fff1dc' })))
  return new Ship(name, { len: 2 * l + 0.4, wid: 2 * w + 0.2, high, body: g, guns: horns, plates, lamps, parts, funnels: [new T.Vector3(-l + 0.5, deck + 0.4, 0)], outline: [round(-l - 0.1, l + 0.1, -w - 0.1, w + 0.1, nose, 4)], hue: hull })
}

/** On the Phone: the phone is as tall as the ship, it shines in the driver's face, and the driver looks down at it */
export const phone = (hull) => plain('phone', { hull, guns: 0, cab: -0.3, high: 3.8, top: (g) => {
  g.at(1.25, 1.4, 0, [0, 0, 0.5], () => { g.with('#241c3c', { r: 0.25, d: 0 }, () => g.box(0, 0, 0, 0.24, 2.5, 1.7, { bev: 0.08 })); g.with({ c: '#9fe4ff', g: 3.2, d: 0 }, () => g.box(-0.13, 0.22, 0, 0.04, 1.95, 1.42, { bev: 0 })); g.with({ c: '#ffffff', g: 3, d: 0 }, () => { for (let i = 0; i < 4; i++) g.box(-0.16, 0.45 + i * 0.4, i % 2 ? 0.2 : -0.2, 0.03, 0.2, 0.8, { bev: 0 }) }) })
  g.with('#ffcfa8', { r: 0.8, d: 0 }, () => g.at(0.15, 2.45, 0, [0, 0, -0.5], () => g.lathe([[0, 0], [0.42, 0.12], [0.5, 0.45], [0.36, 0.8], [0, 0.92]], 14))); g.with('#5b3a6b', { r: 0.9, d: 0 }, () => g.at(0.05, 2.75, 0, [0, 0, -0.5], () => g.lathe([[0.54, 0], [0.5, 0.35], [0.3, 0.62], [0, 0.7]], 14)))
} })

/** Lane Hog: low and wide, a wing on its tail, and two mirrors as large as doors with nobody in them but you (your green) */
export const hog = (hull) => plain('hog', { hull, l: 3, w: 1.75, deck: 1.15, cab: -0.5, cabHigh: 0.7, nose: 0.9, guns: 3, high: 2.9, top: (g) => {
  for (const s of [-1, 1]) {
    g.with(chrome, () => g.bar([0.9, 1.2, s * 1.2], [1.2, 1.9, s * 2.15], 0.09, 6))
    g.at(1.2, 1.55, s * 2.2, [0, s * 0.35, 0], () => { g.with(hull, { r: 0.3 }, () => g.box(0.06, 0, 0, 0.36, 1.15, 1.25, { bev: 0.12 })); g.with({ c: '#2fd39a', g: 1.5, d: 0 }, () => g.box(-0.15, 0.14, 0, 0.05, 0.86, 0.98, { bev: 0 })); g.with({ c: '#eafff6', g: 2.6, d: 0 }, () => g.box(-0.19, 0.42, 0, 0.04, 0.24, 0.5, { bev: 0 })) })
    g.with(DARK, { r: 0.4 }, () => g.box(-2.55, 1.15, s * 1.1, 0.2, 0.8, 0.14, { bev: 0.03 }))
  }
  g.with(hull, { r: 0.25 }, () => g.box(-2.6, 1.9, 0, 0.85, 0.16, 3.6, { bev: 0.06 }))
  g.with('#fff1dc', { r: 0.3, d: 0 }, () => { for (const z of [-0.35, 0.35]) g.box(1.7, 1.17, z, 2, 0.03, 0.3, { bev: 0 }) })
} })

/** Weaver: a wedge with its nose down, and a stern that is all brake lights, with one horn out of the middle of them */
export const weaver = (hull) => plain('weaver', { hull, l: 2.9, w: 1.35, deck: 1.1, cab: 0.2, cabHigh: 0.65, nose: 1.25, guns: 0, high: 2.8,
  lamps: [-1, 1].flatMap((s) => [0, 1].map((i) => ({ kind: 'brake', p: [-3.12, 1.35 + i * 0.75, s * 0.95], r: [0.16, 0.3, 0.5], dir: [-1, 0, 0] }))),
  top: (g) => {
    g.with(DARKER, { r: 0.4 }, () => g.box(-2.75, 1.1, 0, 0.6, 1.75, 2.9, { bev: 0.12 })); g.with({ c: '#ff2742', g: 2.4, d: 0 }, () => { for (const s of [-1, 1]) for (const i of [0, 1]) g.box(-3.08, 1.2 + i * 0.78, s * 0.92, 0.06, 0.6, 0.95, { bev: 0 }) })
    g.with(hull, { r: 0.25 }, () => g.box(-2.7, 2.85, 0, 0.9, 0.14, 3.2, { bev: 0.05 }))
    g.with('#fff1dc', { r: 0.3, d: 0 }, () => g.box(1.6, 1.12, 0, 2.2, 0.03, 0.5, { bev: 0 }))
  } }).refit([{ side: 2, x: -2.9, y: 1.95, z: 0, s: 1.15 }])

/** Snowplow: a blade as wide as a lane and taller than the deck, striped, held out before a stubby truck with one amber light */
export const plow = (hull) => plain('plow', { hull, l: 2.3, w: 1.5, deck: 1.6, cab: -0.2, cabHigh: 1.5, nose: 0.3, guns: 0, high: 3.8,
  lamps: [{ kind: 'beacon', p: [-0.2, 3.35, 0], r: 0.4, dir: [0, 1, 0] }],
  top: (g) => {
    const rib = (x, y) => [-1, 1].map((s) => [x, y, s * 2.15])
    g.with('#fff1dc', { r: 0.22, m: 0.5 }, () => { for (let i = 0; i < 5; i++) { const a = i / 5, b = (i + 1) / 5, bow = (t) => 2.95 - Math.sin(t * Math.PI) * 0.45 + t * 0.35, [p, q] = rib(bow(a), 0.35 + a * 2), [u, v] = rib(bow(b), 0.35 + b * 2); g.face([p, q, v, u], [1, 0.2, 0]); g.face([p, u, v, q].map(([x, y, z]) => [x - 0.14, y, z]), [-1, 0, 0]) } })
    g.with('#ff3348', { r: 0.35 }, () => { for (const z of [-1.7, -0.6, 0.5, 1.6]) g.box(3.32, 1.95, z, 0.1, 0.5, 0.55, { bev: 0.02 }) })
    g.with(chrome, () => { for (const s of [-1, 1]) g.bar([1.9, 1.3, s * 0.9], [2.75, 1.1, s * 1.2], 0.14, 6) })
  } })

/** Tanker: one round tank from end to end, a flame on it, and a valve that glows: do not honk at this from nearby */
export const tanker = (hull) => plain('tanker', { hull, l: 2.9, w: 1.3, deck: 1.0, cab: 2.0, cabHigh: 1.3, nose: 0.5, guns: 2, high: 3.4, top: (g) => {
  g.at(-2.75, 2.05, 0, [0, 0, -Math.PI / 2], () => { g.with(chrome, () => g.lathe([[0, 0], [0.75, 0.05], [1.12, 0.35], [1.12, 3.55], [0.75, 3.85], [0, 3.9]], 22)); g.with('#ff3348', { r: 0.3 }, () => g.lathe([[1.16, 1.35], [1.16, 2.45]], 22)); g.with({ c: '#ffd21f', g: 1.4, d: 0 }, () => { g.lathe([[1.18, 1.2], [1.18, 1.38]], 22); g.lathe([[1.18, 2.42], [1.18, 2.6]], 22) }) })
  g.with({ c: '#ffb03c', g: 2.8, d: 0 }, () => { g.at(-0.85, 3.2, 0, () => g.lathe([[0, 0], [0.42, 0.1], [0.5, 0.35], [0.26, 0.75], [0, 1.25]], 10)) })
} })

/** Repo Man: a tow truck: a boom out over the stern, a great hook on it, and a cab that looks the other way */
export const repo = (hull) => plain('repo', { hull, l: 2.4, w: 1.3, deck: 1.2, cab: 1.1, cabHigh: 1.2, nose: 0.5, guns: 0, high: 3.6,
  lamps: [{ kind: 'beacon', p: [1.1, 2.6, 0], r: 0.3, dir: [0, 1, 0] }],
  top: (g) => {
    g.with('#ffd21f', { r: 0.35 }, () => { for (const s of [-1, 1]) g.bar([-0.2, 1.2, s * 0.7], [-2.9, 3.3, s * 0.18], 0.16, 6); g.box(-0.2, 1.2, 0, 0.5, 0.45, 1.7, { bev: 0.06 }) })
    g.with(DARKER, { r: 0.4 }, () => g.bar([-2.9, 3.3, 0], [-2.95, 1.9, 0], 0.05, 5))
    g.with(chrome, () => { let p = [-2.95, 1.95, 0]; for (let i = 1; i <= 7; i++) { const a = i / 7 * 4.4, q = [-2.95 - 0.5 + Math.cos(a) * 0.5, 1.95 - Math.sin(a) * 0.55, 0]; g.bar(p, q, 0.12, 6); p = q } })
  } })
