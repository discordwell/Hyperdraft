// Side Streets: dawn, gardens, everybody still in bed.
import * as T from 'three'
import { Geo, HUE, many, rect, ring, rng, round } from '../../board/look/kit.js'
import * as S from '../../board/look/ships.js'
import { film, lot } from '../../board/look/road.js'
import { ball, someone } from '../cast.js'
import { pad, post, streets } from '../ground.js'

const BRASS = { c: '#ffc95a', m: 0.85, r: 0.2, d: 0 }, CHROME = { c: '#f1f4fb', m: 1, r: 0.1, d: 0 }, WOOD = { c: '#e0a066', r: 0.8, d: 0 }, WHITE = { c: '#fbf8ff', r: 0.5, d: 0 }
const put = (k, g, o = {}) => k.add(many(g.bake({ maxEdge: 0.9, ...o }), 1))
/** A ring as thick as a pipe, lying flat round +Y. */
const hoop = (g, R, r, seg = 24, n = 8) => g.lathe(Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 6.28318; return [R + Math.cos(a) * r, Math.sin(a) * r] }), seg)
/** A lathe whose skin is smooth from end to end: rubber, cloth, eyes. */
function turned(g, prof, seg = 24) {
  const n = prof.map((_, i) => { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(prof.length - 1, i + 1)], l = Math.hypot(b[1] - a[1], a[0] - b[0]) || 1; return [(b[1] - a[1]) / l, (a[0] - b[0]) / l] })
  for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < seg; j++) {
    const P = (q, a) => [Math.cos(a) * prof[q][0], prof[q][1], Math.sin(a) * prof[q][0]], N = (q, a) => [Math.cos(a) * n[q][0], n[q][1], Math.sin(a) * n[q][0]], a = j / seg * 6.28318, b = (j + 1) / seg * 6.28318
    if (prof[i][0] > 1e-6) g.tri(P(i, a), P(i, b), P(i + 1, b), N(i, a), N(i, b), N(i + 1, b)); if (prof[i + 1][0] > 1e-6) g.tri(P(i, a), P(i + 1, b), P(i + 1, a), N(i, a), N(i + 1, b), N(i + 1, a))
  }
}
const blob = (g, x, y, z, r, seg = 16) => g.at(x, y, z, () => turned(g, Array.from({ length: seg / 2 + 1 }, (_, i) => { const a = i / seg * 6.28318; return [i % (seg / 2) ? Math.sin(a) * r : 0, -Math.cos(a) * r] }), seg))
/** Something round lying along +X instead of standing up. */
const along = (g, x, y, z, f) => g.at(x, y, z, [0, 0, -Math.PI / 2], f)
const steam = (fx, x, y, z, t, k = 1, n = 5) => { for (let i = 0; i < n; i++) { const q = (t * 0.4 + i / n) % 1; fx.puff({ x: x + Math.sin(i * 2 + t) * 0.08 * k + q * 0.3 * k, y: y + q * 1.5 * k, z }, (0.1 + q * 0.3) * k, '#ffffff', { alpha: 0.6 * (1 - q), age: q, seed: i / n }) } }

export const STREETS = {
  armchair: { act: 'dawn', tall: 11.5, aim: [2.2, 3.0, -2.5], pitch: 0.33, yaw: -0.3, bubble: 'left', build(k) {
    streets(k, { deep: 12 })
    const g = new Geo(), red = { c: '#e2556e', r: 0.85, d: 0 }, dark = { c: '#b93a5c', r: 0.9, d: 0 }
    // four floors tall, and one arm has burst
    g.at(4.5, 0.3, -5.2, -0.35, () => {
      g.with('#8a5a4a', { r: 0.5, d: 0 }, () => { for (const x of [-2.1, 2.1]) for (const z of [-1.7, 1.7]) g.at(x, 0, z, () => g.lathe([[0.18, 0], [0.32, 0.6]], 10)) })
      g.with(red.c, red, () => { g.prism(round(-2.6, 2.6, -2.1, 2.1, 0.5), 0.55, 1.7, { bev: 0.2, bb: 0.15 }); g.at(0, 1.4, -1.75, [-0.14, 0, 0], () => g.prism(round(-2.5, 2.5, -0.55, 0.55, 0.45), 0, 5.2, { bev: 0.5, bb: 0.1 })) })
      g.with(red.c, red, () => { for (const s of [-1, 1]) { g.prism(round(s * 2.5 - 0.62, s * 2.5 + 0.62, -2.0, 2.2, 0.4), 0.6, 2.9, { bev: 0.1 }); g.at(s * 2.5, 2.95, -1.9, [Math.PI / 2, 0, 0], () => g.lathe([[0, 0], [0.72, 0.02], [0.78, 0.2], [0.78, 4.0], [0.7, 4.2], [0, 4.2]], 18)) } })
      g.with('#f3a9b4', { r: 0.9, d: 0 }, () => g.prism(round(-1.85, 1.85, -1.3, 2.2, 0.4), 1.7, 2.45, { bev: 0.25, bb: 0.12 }))
      g.with(dark.c, dark, () => { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) ball(g, -1.25 + i * 1.25, 3.4 + j * 1.5, -1.05 - j * 0.2, 0.13, 8) })
      g.with('#fff6e6', { r: 1, d: 0 }, () => { for (const [x, y, z, r] of [[2.5, 3.2, 2.25, 0.5], [2.85, 2.7, 2.4, 0.42], [2.3, 2.5, 2.45, 0.36], [2.7, 3.7, 1.9, 0.4], [3.0, 1.9, 2.6, 0.3], [2.6, 0.35, 2.9, 0.34]]) ball(g, x, y, z, r, 9) })
    })
    k.add(many(g.bake({ maxEdge: 0.9 }), 1))
    k.you(-7.4, 5.2, 0.04); const other = S.camper(); k.add(other); other.place(14.5, 3.6, Math.PI + 0.12); other.lamps({ head: 0.6, left: 1 })
    const jo = k.add(someone('jo', -0.4, 0.3, -2.6, { a: 0.5, pose: 'point' })), man = k.add(someone({ coat: '#39a7b8' }, 9.2, 0.3, -2.2, { a: -0.7, pose: 'hips', seed: 4 }))
    return { says: jo.mouth, tick(t) { jo.nod(t); man.nod(t, 0.5) } }
  } },

  junkyard: { act: 'dawn', tall: 12, aim: [3.1, 4.1, -5], pitch: 0.27, yaw: -0.24, bubble: 'right', build(k) {
    streets(k, { deep: 26, yard: '#f0d3d6' }); k.you(-8.6, 5.2, 0.04)
    // dead ships in heaps, faded and dark
    const dead = [['van', -9.5, 0.2, -14, 0.3, '#9db4ff', 0.05, 0.04], ['saloon', -8.6, 2.5, -14, -0.45, '#ffb3a0', -0.12, 0.13], ['tug', -10.8, 4.1, -14, 2.6, '#ffd98a', 0.2, -0.16], ['saloon', -17.5, 0.2, -9, 1.0, '#8fd8c8', 0.1, 0],
      ['saloon', -1.6, 0.5, -20, 0.15, '#c3b2f2', 0.5, 0.05], ['van', 17.2, 0.2, -12.5, -0.3, '#8fd8c8', 0.04, -0.04], ['saloon', 18, 2.4, -12.5, 0.3, '#ff9dbd', 0.14, 0.1], ['van', 16.6, 4.1, -12.6, -0.75, '#ffe0a0', -0.1, 0.24], ['saloon', 26, 0.2, -9, 0.7, '#ffd98a', -0.1, 0], ['van', 32, 0.2, -13, -0.3, '#ffb3a0', 0.1, 0]]
    const hulks = k.add(S.fleet(dead.map(([kind, x, y, z, a, c, roll, pitch]) => ({ kind, x, y, z, a, c, roll, pitch, wreck: 1 }))))
    hulks.children.forEach((m) => { if (m.state) { for (let i = 0; i < m.count; i++) m.state.setXYZW(i, 1, 0.42, 0.42, 1) } })
    const g = new Geo(), r = rng(4)
    for (const [x, z, n] of [[13.4, -4.6, 2], [-4.4, -9.5, 3]]) for (let i = 0; i < n; i++) g.at(x + Math.sin(i * 5 + x) * 0.2, 0.3 + i * 0.72, z, [0, 0, -Math.PI / 2], () => S.tyre(g, 0, 0, 0, 1.15, 0.7))
    // the pole, with a door, a ladder and a light on every floor
    g.at(3.4, 0.3, -6.4, () => {
      g.with('#b7a4ea', { r: 0.6, d: 0 }, () => { g.prism(ring(1.5, 20), 0, 0.5, { bev: 0.12 }); g.lathe([[0.62, 0.5], [0.44, 5.2]], 14) }); S.village(g, -1.2, 1.2, 1.0, 1.15, 0.5, 5, r, 1.2)
      for (let i = 0; i < 9; i++) g.windows([-0.12, 1 + i * 0.44, 0.6 - i * 0.017], [0.24, 0, 0], [0, 0.2, 0], [0, 0, 1], 1, 1, { rand: r, lit: 0.8, size: [0.16, 0.2] })
      g.with(WHITE, () => { for (const s of [-1, 1]) g.bar([0.72, 0.5, s * 0.16], [0.56, 5.1, s * 0.16], 0.03, 4); for (let i = 0; i < 15; i++) g.bar([0.71 - i * 0.01, 0.7 + i * 0.3, -0.16], [0.71 - i * 0.01, 0.7 + i * 0.3, 0.16], 0.022, 3) })
      g.with('#8d6bd8', { r: 0.5, d: 0 }, () => { g.box(0, 5.0, 0, 1.6, 0.4, 1.2, { bev: 0.1 }) })
    })
    put(k, g)
    // the horn: longer than your ship, with a rubber bulb to press
    const h = new Geo()
    h.at(0, 0, 0, [0, 0, 1.24], () => {
      h.with(BRASS, () => {
        h.lathe([[0.62, -3.3], [0.62, -2.95], [0.36, -2.8], [0.36, -1.2], [0.42, -1.2], [0.42, -0.95], [0.38, -0.95], [0.44, 1.2]], 36)
        turned(h, [[0.44, 1.2], [0.51, 2], [0.62, 2.7], [0.78, 3.35], [1.0, 3.95], [1.32, 4.5], [1.75, 4.98], [2.2, 5.32], [2.6, 5.52], [2.78, 5.6], [2.8, 5.7], [2.7, 5.77]], 40)
        h.at(0, -1.9, 0, [Math.PI / 2, 0, 0], () => h.at(0, 0.42, -0.95, () => hoop(h, 0.95, 0.27, 30, 10)))
      })
      h.with({ c: '#e88a3c', m: 0.5, r: 0.4, d: 0 }, () => h.lathe([[0, 2.4], [0.5, 2.6], [0.85, 3.85], [1.5, 4.9], [2.45, 5.62], [2.7, 5.76]], 36, { out: -1 }))
      h.with('#ee3b55', { r: 0.42, d: 0 }, () => turned(h, [...Array.from({ length: 13 }, (_, i) => { const a = i / 12 * 2.45; return [Math.sin(a) * 1.35, -4.75 - Math.cos(a) * 1.35] }), [0.66, -3.5], [0.58, -3.2]], 30))
    })
    const horn = put(k, h, { ao: false }); horn.position.set(3.4, 6.1, -6.3); horn.rotation.y = -0.42
    const moose = k.add(someone('moose', 7.2, 0.3, -2.6, { a: 0.1, pose: [[0.07, 0.46, 0.08], [0.05, 0.48, 0.08]] }))
    return { says: moose.mouth, tick(t) { moose.nod(t, 2); horn.rotation.z = Math.sin(t * 1.1) * 0.018 } }
  } },

  parking: { act: 'dawn', tall: 10.5, aim: [2.4, 2.3, 0.6], pitch: 0.33, yaw: -0.16, bubble: 'up', build(k) {
    streets(k, { deep: 9, wide: 17, lamps: false }); k.you(-9.6, 10, -0.03)
    const g = new Geo(), r = rng(6)
    // polished every day: one cherry, one blue, and a gap that is smaller than you
    for (const [x, c, trim] of [[-5.1, '#e8264a', '#ffd23f'], [11.6, '#2b62e0', '#ff9dbd']]) g.at(x, 0, 2.7, () => shiny(g, r, c, trim))
    put(k, g)
    for (const [a, b] of [[-9.9, -0.4], [-0.4, 6.8], [6.8, 16.5], [16.5, 26], [-19, -9.9]]) k.road.stroke([[a, 0.4], [a, 5.1], [b, 5.1], [b, 0.4]], { w: 0.17, k: 1.1 })
    k.road.fill([[0, 0.7], [6.4, 0.7], [6.4, 4.8], [0, 4.8]], { k: 0.5, color: '#fff2d2' })
    const m = new Geo(); for (const [x, c] of [[-10, '#8d6bd8'], [-0.4, '#8d6bd8'], [6.8, '#8d6bd8'], [16.5, '#8d6bd8'], [26, '#8d6bd8'], [-19, '#8d6bd8']]) m.at(x, 0.3, -0.8, () => meter(m, c)); put(k, m)
    const cup = (c) => (h) => { h.with(c, { r: 0.3, d: 0 }, () => { h.at(0, 0.55, 0.42, () => { h.lathe([[0.1, 0], [0.13, 0.22], [0.11, 0.22], [0.1, 0.19]], 12); h.at(0.15, 0.11, 0, [Math.PI / 2, 0, 0], () => hoop(h, 0.06, 0.02, 10, 5)) }) }); h.with('#7a4a34', { r: 0.3, d: 0 }, () => h.at(0, 0.74, 0.42, () => h.lathe([[0.11, 0], [0, 0.005]], 12))) }
    const he = k.add(someone({ coat: '#ffffff', hair: '#8a5a3a', long: 1 }, -3.6, 3.32, 2.7, { a: -0.35, pose: 'hold', seed: 3, held: cup('#ffc31f') })), she = k.add(someone({ coat: '#ff8fb4', hair: '#f0d9a0', bun: 1, long: 1 }, 12.5, 3.32, 2.7, { a: -0.75, pose: 'hold', seed: 8, held: cup('#ffffff') }))
    const pell = k.add(someone('pell', 2.7, 0.3, -1.3, { a: -0.1, pose: [[0.26, -0.2, 0.26], [0.26, -0.2, 0.26]] }))
    return { says: pell.mouth, tick(t, fx) { he.nod(t, 0.3); she.nod(t, 0.3); pell.nod(t, 0.4); steam(fx, -3.8, 4.9, 3.4, t, 0.8); steam(fx, 12, 4.9, 3.2, t + 1, 0.8)
      for (const [i, x, y, z] of [[0, -7.6, 2.2, 4.4], [1, -2.2, 1.9, 4.4], [2, 9.9, 2.1, 4.4], [3, 15.1, 2.2, 4.3], [4, 11.6, 3.3, 3.8]]) { const q = Math.max(0, Math.sin(t * 1.9 + i * 1.9)); fx.flare({ x, y, z }, 0.35 + q * 0.75, '#ffffff', { k: q, points: 4 }) } } }
  } },

  yardSale: { act: 'dawn', tall: 11, aim: [3.2, 2.8, -4.5], pitch: 0.3, yaw: -0.2, bubble: 'up', build(k) {
    streets(k, { deep: 19, yard: '#9fdf9c', lamps: false }); k.you(-8.8, 5.2, 0.04)
    const g = new Geo(), r = rng(12)
    const far = new Geo(); far.at(4.2, 0.3, -16.4, () => home(far)); put(k, far, { ao: false })
    g.with(WHITE, () => { for (const [a, b] of [[-60, -5.4], [13.8, 60]]) { for (const y of [0.65, 1.25]) g.box((a + b) / 2, y, -13.4, b - a, 0.14, 0.1, { bev: 0 }); for (let x = a; x <= b; x += 0.62) g.prism([[x - 0.18, -13.36], [x + 0.18, -13.36], [x + 0.18, -13.26], [x - 0.18, -13.26]], 0.3, 1.75, { bev: 0.05 }) } })
    // the crate, the torpedoes and a price as big as a door
    g.at(3.3, 0.3, -5.6, -0.12, () => {
      const plank = (y, i) => g.with(['#e9ad70', '#dd9b5e'][i % 2], WOOD, () => { g.box(0, y, 1.6, 6.0, 0.62, 0.16); g.box(0, y, -1.6, 6.0, 0.62, 0.16); for (const s of [-1, 1]) g.box(s * 2.92, y, 0, 0.16, 0.62, 3.1) })
      for (let i = 0; i < 4; i++) plank(0.12 + i * 0.7, i); g.with('#c9824a', WOOD, () => { for (const s of [-1, 1]) for (const z of [-1.62, 1.72]) g.box(s * 2.75, 0, z, 0.42, 2.95, 0.14) })
      g.with('#fff0c0', { r: 1, d: 0 }, () => { g.box(0, 1.9, 0, 5.7, 0.2, 3.0, { bev: 0 }); for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 5.6, z = (r() - 0.5) * 2.9; g.bar([x, 2.1, z], [x + r() - 0.5, 2.5 + r() * 0.3, z + r() - 0.5], 0.04, 3) } })
      for (const [x, y, z, a, b] of [[-2.1, 1.5, 0.3, 0.24, 0.2], [0.75, 1.4, 0.5, -0.05, 0.16], [2.0, 1.2, -0.6, -0.16, 0], [-0.7, 5.6, 0.5, 3.0, -0.1], [0.4, 5.9, -0.8, 3.3, 0.05]]) g.at(x, y, z, [b, 0, a], () => torpedo(g))
      g.at(0.5, 1.62, 1.72, [Math.PI / 2, 0, 0], () => { g.with('#ff4f93', { r: 0.6, d: 0 }, () => g.prism(Array.from({ length: 36 }, (_, i) => { const a = i / 36 * 6.28318, q = i % 2 ? 1.24 : 1.42; return [Math.cos(a) * q, Math.sin(a) * q] }), 0, 0.1, { bev: 0.02 })); g.with('#ffc31f', { r: 0.35, d: 0 }, () => g.lathe([[0.86, 0.1], [0.86, 0.24], [0.7, 0.24], [0.7, 0.18], [0, 0.18]], 28)); g.with('#fff0a8', { r: 0.4, d: 0 }, () => g.at(0, 0.18, 0, () => g.prism(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.28318 - 1.5708, q = i % 2 ? 0.2 : 0.48; return [Math.cos(a) * q, Math.sin(a) * q] }), 0, 0.05, { bev: 0 }))) })
      // the skis nobody wants
      for (const [x, z, a] of [[4.2, 0.9, 0.1], [4.9, 0.3, -0.03]]) g.at(x, 0, z, [0, 0.42, a], () => ski(g, '#ff4f93'))
      for (const [x, a] of [[5.9, -0.06], [6.3, 0.09]]) g.at(x, 0, 0.7, [0, 0, a], () => pole(g))
    })
    g.at(-4.1, 0.95, -2.5, [0, 0.16, -1.5708], () => torpedo(g)); g.with('#c9824a', WOOD, () => { for (const x of [-3.3, -0.9]) g.box(x, 0.3, -3.15 - x * 0.16, 0.35, 0.35, 1.3) })
    // tables with the rest of a life on them
    for (const [x, z, a, c] of [[-4.1, -7.6, 0.1, '#ff9dbd'], [13.6, -8.6, -0.1, '#9db4ff'], [21.5, -5.4, -0.3, '#ffd98a'], [-11.5, -7.4, 0.2, '#8fd8c8']]) g.at(x, 0.3, z, a, () => { g.with('#ffffff', WHITE, () => { for (const s of [-1, 1]) for (const q of [-1, 1]) g.bar([s * 1.9, 0, q * 0.8], [s * 1.7, 1.4, q * 0.7], 0.08, 5) }); g.with(c, { r: 0.9, d: 0 }, () => g.box(0, 1.2, 0, 4.6, 0.5, 2.1, { bev: 0.06 })) })
    g.at(-5.2, 2.0, -7.5, () => lamp(g, '#ffb03c', '#39a7b8')); g.at(-3.2, 2.0, -7.7, () => g.scale(0.8, 0.8, 0.8, () => lamp(g, '#ff8fb4', '#fff4e2')))
    for (const [x, y, z] of [[12.6, 2.0, -8.6], [14.6, 2.0, -8.7], [20.6, 2.0, -5.0], [22.4, 2.0, -5.7], [-12.6, 2.0, -7.7], [-10.6, 2.0, -7.2]]) g.at(x, y, z, x, () => junk(g, r))
    put(k, g)
    const w = k.add(someone({ coat: '#ff8fb4', hair: '#f0d9a0', bun: 1 }, 13.2, 1.05, -2.6, { a: -0.35, sit: true, pose: [[0.44, 0.1, 0.12], [0.06, -0.24, 0.2]], seed: 5 }))
    const ch = new Geo(); ch.at(13.2, 0.3, -2.6, -0.35, () => lawnChair(ch)); put(k, ch)
    return { says: w.mouth, tick(t) { w.nod(t, 0.4) } }
  } },

  roundabout: { act: 'dawn', tall: 11.5, aim: [3.4, 1.9, -3.6], pitch: 0.4, yaw: -0.14, bubble: 'left', build(k) {
    // the road with a round bay in it, and in the bay a trench they have driven
    const X = 4.2, Z = -4.4, R = 8.6, IN = 3.7, OUT = 7.1, arc = (r, e) => { const b = Math.acos(-(Z + e) / r); return Array.from({ length: 49 }, (_, i) => { const a = b + (6.28318 - 2 * b) * i / 48; return [X + Math.sin(a) * r, Z + Math.cos(a) * r] }) }
    k.add(film(k.act, [{ out: [[-90, 13], [90, 13], [90, 0], ...arc(R, 0), [-90, 0]], holes: [ring(OUT, 60, X, Z)] }, ring(IN, 40, X, Z)]))
    k.add(pad([[60, -0.05], ...arc(R + 0.05, 0.05), [-60, -0.05], [-60, -19], [60, -19]])); k.add(lot([[-60, -40], [60, -40], [60, -19.8], [-60, -19.8]], { seed: 5 }), lot([[-60, 14], [60, 14], [60, 27], [-60, 27]], { seed: 9 }))
    for (const [a, b] of [[-90, X - 7.2], [X + 7.2, 90]]) k.road.stroke([[a, 0.45], [b, 0.45]], { w: 0.1, k: 0.9 }); k.road.stroke([[-90, 12.5], [90, 12.5]], { w: 0.1, k: 0.9 }); k.road.stroke([[-90, 6.8], [90, 6.8]], { w: 0.1, style: 'dash', period: 3.6, k: 0.8 }); k.road.ring(X, Z, 7.85, { w: 0.09, style: 'dash', period: 1.6 })
    k.you(-10.8, 7.2, 0.02)
    const g = new Geo(), r = rng(3)
    g.at(X, 0, Z, () => {
      g.with('#c9a0dc', { r: 0.95, d: 0 }, () => g.lathe([[IN, 0], [IN + 0.12, -0.4], [IN + 0.12, -0.4], [IN + 0.3, -1.0], [IN + 0.3, -1.0], [OUT - 0.3, -1.0], [OUT - 0.3, -1.0], [OUT - 0.12, -0.4], [OUT - 0.12, -0.4], [OUT, 0]], 60, { out: -1, inks: [{ c: '#a79be0' }, {}, { c: '#ffb3a0' }, {}, { c: '#e58fb0' }, {}, { c: '#ffb3a0' }, {}, { c: '#a79be0' }] }))
      g.with('#d8caf0', { r: 0.95, d: 0 }, () => { g.lathe([[R - 0.05, -0.03], [OUT, -0.03]], 60); g.lathe([[IN, -0.03], [3, -0.03]], 40) }) // the road is a film: without this the hull shows through it
      g.with('#b9aee8', { r: 0.95, d: 0 }, () => { for (let i = 0; i < 40; i++) { const a = r() * 6.28, q = r() < 0.6 ? OUT + 0.15 + r() * 0.5 : IN - 0.15 - r() * 0.3; g.at(Math.sin(a) * q, 0, Math.cos(a) * q, r() * 3, () => g.box(0, 0, 0, 0.2 + r() * 0.3, 0.1 + r() * 0.2, 0.2 + r() * 0.2, { bev: 0 })) } })
      g.ink('#7a66b4').prism(ring(3.1, 36), -0.1, 0.42, { bev: 0.12, top: { c: '#8fd99a', r: 0.95, d: 0 }, edge: { c: '#ffffff', d: 0 } }); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28318; if (i % 4) S.house(g, Math.sin(a) * 2.3, 0.42, Math.cos(a) * 2.3, r, 1.5, a); else S.tree(g, Math.sin(a) * 2.3, 0.42, Math.cos(a) * 2.3, r, 3.2) }
      // a signpost that points everywhere
      g.with(WHITE, () => g.lathe([[0.42, 0.42], [0.42, 0.7], [0.17, 0.85], [0.14, 6.1], [0.26, 6.2], [0.2, 6.5], [0, 6.6]], 12))
      ;[[5.45, 0.35, HUE.exit], [4.75, 3.5, HUE.park], [4.05, -0.7, HUE.stop], [3.35, 2.6, HUE.exit], [2.65, 0.1, '#ff8a1f']].forEach(([y, a, c]) => g.at(0, y, 0, a, () => { const P = (d) => [[0.1 - d, -0.3 - d], [2.2 + d * 0.4, -0.3 - d], [2.75 + d * 1.4, 0], [2.2 + d * 0.4, 0.3 + d], [0.1 - d, 0.3 + d]]; g.at(0, 0, 0, [Math.PI / 2, 0, 0], () => { g.with(WHITE, () => g.prism(P(0.07), -0.1, 0.1, { bev: 0, both: true })); g.with(c, { r: 0.4, d: 0, g: 0.3 }, () => g.prism(P(0), -0.13, 0.13, { bev: 0, both: true })) }) }))
    })
    put(k, g)
    const car = new T.Group(), c = new Geo(); c.scale(1.2, 1.12, 1.2, () => runabout(c, r)); car.add(many(c.bake({ maxEdge: 0.7 }), 1)); k.add(car)
    const him = someone({ coat: '#39a7b8', hair: '#5a3a2a' }, 0.95, 1.5, -0.25, { a: 1.2, pose: 'wheel', sit: true, seed: 3 }), her = someone({ coat: '#ff5f9a', hair: '#c9803c', bun: 1, skin: '#ffc7a2' }, -0.75, 1.75, 1.3, { a: -0.1, sit: true, pose: [[0.3, 0.32, 0.12], [0.42, 0.0, 0.24]], seed: 7, held: (h) => map(h, 0.98, 0.46, 0.4) }); car.add(him, her)
    const Q = (IN + OUT) / 2, says = [0, 0, 0], [mx, my, mz] = her.mouth
    // she comes by slowly, says it, and is round again
    const go = (t) => { const w = (t - 1.8) * 0.5, a = w - 0.72 * Math.sin(w) - 0.1; car.position.set(X + Math.sin(a) * Q, -0.97, Z + Math.cos(a) * Q); car.rotation.set(0, a, Math.sin(t * 9) * 0.008); return a }
    const a0 = go(1.8); says[0] = car.position.x + mx * Math.cos(a0) + mz * Math.sin(a0); says[1] = my - 0.97; says[2] = car.position.z - mx * Math.sin(a0) + mz * Math.cos(a0)
    return { says, tick(t, fx) { const a = go(t); her.nod(t, 1.4); him.nod(t, 0.2); for (let i = 0; i < 9; i++) { const q = (t * 0.7 + i / 9) % 1, b = a - 0.5 - q * 0.45; fx.puff({ x: X + Math.sin(b) * Q, y: -0.7 + q * 1.3, z: Z + Math.cos(b) * Q }, 0.25 + q * 0.6, '#ffe6ea', { alpha: 0.7 * (1 - q), age: q, seed: i / 9 }) } } }
  } },

  lemonade: { act: 'dawn', tall: 10.5, aim: [3.5, 3.5, 0], pitch: 0.29, yaw: -0.18, bubble: 'right', build(k) {
    streets(k, { deep: 12, wide: 16 }); k.you(-9.4, 9.4, 0.02)
    const g = new Geo(), r = rng(15)
    g.at(4.6, 0, 1.8, -0.04, () => {
      ferry(g, r)
      g.at(0, 3.5, 0, () => {
        // the drawing
        g.at(-0.8, 0.35, -1.0, [-0.1, -0.3, 0.03], () => {
          g.with(WOOD, () => { for (const s of [-1, 1]) g.box(s * 1.9, -0.35, -0.12, 0.2, 4.0, 0.16) }); g.at(0, 2.2, 0, [Math.PI / 2, 0, 0], () => {
            g.with('#fffdf6', { r: 0.9, d: 0, g: 0.18 }, () => g.prism(rect(-2.75, 2.75, -1.95, 1.95), -0.06, 0.06, { bev: 0.02 }))
            const lemon = (k, w) => Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 6.28318, c = Math.cos(a), nub = Math.pow(Math.abs(c), 14) * 0.42, j = w * Math.sin(i * 2.7); return [c * (1.62 + nub) * k + j, Math.sin(a) * 1.2 * k + j] })
            g.at(0, 0, 0.12, -0.32, () => { g.with('#ff9a1f', { r: 0.9, d: 0 }, () => g.prism(lemon(1.07, 0.035), 0.06, 0.075, { bev: 0 })); g.with({ c: '#ffee3c', g: 0.4, r: 0.9, d: 0 }, () => g.prism(lemon(1, 0.02), 0.075, 0.09, { bev: 0 })); g.with('#fff3a0', { r: 0.9, d: 0 }, () => { for (let i = 0; i < 5; i++) g.at(-0.75 + i * 0.34, 0.09, -0.2 + (i % 2) * 0.1, 0.9, () => g.box(0, 0, 0, 0.75 - i * 0.06, 0.012, 0.09, { bev: 0 })) }) })
            g.with('#3fb868', { r: 0.9, d: 0 }, () => g.at(1.35, 0.09, -1.2, 0.5, () => g.prism([[-0.55, 0], [-0.2, -0.3], [0.3, -0.28], [0.75, 0], [0.3, 0.26], [-0.2, 0.26]], 0, 0.02, { bev: 0 })))
          })
        })
        // the table, the pitcher and the cups
        g.at(-0.2, 0, 0.75, () => {
          g.with(WHITE, () => { for (const s of [-1, 1]) for (const q of [-1, 1]) g.bar([s * 1.5, 0, q * 0.4], [s * 1.5, 0.7, q * 0.4], 0.06, 5) }); for (let i = 0; i < 12; i++) g.with(i % 2 ? '#fffaf0' : '#ffcf24', { r: 0.9, d: 0 }, () => { g.box(-1.65 + i * 0.3, 0.7, 0, 0.3, 0.08, 1.1, { bev: 0 }); g.box(-1.65 + i * 0.3, 0.34, 0.53, 0.3, 0.38, 0.05, { bev: 0 }) })
          g.at(0.75, 0.78, 0, () => { pitcher(g) }); for (const [x, z] of [[-1.5, 0.2], [-1.15, 0.25], [-1.35, -0.1]]) g.at(x, 0.78, z, () => g.with('#ff8fb4', { r: 0.4, d: 0 }, () => g.lathe([[0.1, 0], [0.14, 0.32], [0.12, 0.32], [0.1, 0.05]], 10)))
          g.with({ c: '#ffdf2e', r: 0.5, d: 0 }, () => { for (const [x, y, z] of [[-0.55, 0.92, 0.1], [-0.25, 0.92, 0.22], [-0.4, 0.92, -0.15], [-0.4, 1.12, 0.05]]) blob(g, x, y, z, 0.16, 10) })
        })
      })
    })
    put(k, g)
    const girl = k.add(someone({ coat: '#ff5f9a', hair: '#c9803c', bun: 1, skin: '#ffc7a2' }, 6.9, 3.5, 2.5, { s: 1.1, a: -0.15, pose: 'wave', seed: 4 })), boy = k.add(someone({ coat: '#39a7b8', hair: '#2f2340', skin: '#9c5d40', mop: 1 }, 2.0, 3.5, 2.6, { s: 1.1, a: -0.2, pose: 'up', seed: 6 }))
    return { says: girl.mouth, tick(t) { girl.nod(t, 1.4); boy.nod(t + 1, 1.6) } }
  } },

  tugboats: { act: 'dawn', tall: 11, aim: [2.4, 1.5, -2], pitch: 0.36, yaw: -0.12, bubble: 'right', build(k) {
    // this road runs away from you, and they cross it
    k.add(film(k.act, [[[-15, -90], [19, -90], [19, 30], [-15, 30]]])); for (const [a, b, s] of [[-75, -15.05, 5], [19.05, 80, 9]]) { k.add(pad(rect(a, b, -70, 14))); k.add(lot((a < 0 ? [[-56, -44], [-22, -44], [-22, 3], [-56, 3]] : [[26, -44], [60, -44], [60, 3], [26, 3]]), { seed: s })) }
    k.road.crossing(2, -2.2, Math.PI / 2, { wide: 33, deep: 5.4, bar: 0.9, gap: 2.1, k: 0.9 }); for (const x of [-14.5, 18.5]) k.road.stroke([[x, -90], [x, 30]], { w: 0.1, k: 0.9 }); for (const [a, b] of [[-90, -6.5], [2.6, 30]]) k.road.stroke([[2, a], [2, b]], { w: 0.1, style: 'dash', period: 3.6, k: 0.8 })
    k.you(-10.6, 7.4, -1.36)
    const g = new Geo(), mum = put(k, (tug(g, '#ff5a63', '#fff0d6', '#39a7b8', [0.05, 0.1, 1]), g)); mum.scale.setScalar(1.5)
    const one = (look) => { const s = new Geo(); tug(s, '#ffcf2e', '#fff6e4', '#ff6a5c', look); return s.bake({ maxEdge: 0.9 }) }
    const line = k.add(many(one([0.45, 0.05, 1]), 5)), last = k.add(many(one([1, 0.35, 0]), 1)); last.scale.setScalar(0.62)
    const jo = k.add(someone('jo', 0.2, 0, 5.8, { a: -0.8, pose: [[0.42, 0.12, 0.2], [0.42, 0.12, 0.2]] })), M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), E = new T.Euler(), small = new T.Vector3(0.62, 0.62, 0.62), hop = (t, i) => Math.abs(Math.sin(t * 2.6 - i * 0.7)) * 0.16
    return { says: jo.mouth, tick(t, fx) {
      mum.position.set(10.4, Math.abs(Math.sin(t * 1.8)) * 0.08, -2.4); mum.rotation.z = Math.sin(t * 1.8) * 0.02
      for (let i = 0; i < 5; i++) line.setMatrixAt(i, M.compose(P.set(5.2 - i * 2.55, hop(t, i), -2.3 + Math.sin(i * 2) * 0.15), Q.setFromEuler(E.set(0, 0, Math.sin(t * 2.6 - i * 0.7) * 0.05)), small)); line.instanceMatrix.needsUpdate = true
      last.position.set(-7.4, 0, -1.2); last.rotation.set(0, -1.25, Math.sin(t * 1.3) * 0.05); jo.nod(t, 0.5); steam(fx, 8.7, 5.4, -2.4, t, 1.5); for (let i = 0; i < 5; i++) steam(fx, 4.5 - i * 2.55, 2.3 + hop(t, i), -2.3, t + i * 0.37, 0.5, 3) } }
  } },

  bag: { act: 'dawn', tall: 9.5, aim: [3.2, 2.7, -2.4], pitch: 0.27, yaw: -0.22, bubble: 'right', build(k) {
    streets(k, { deep: 12 }); k.you(-8, 5.4, 0.04); k.add(post(13.6, -5.2, { h: 6.4, arms: [[0.86, 1, HUE.exit], [0.7, -1, HUE.park]] }))
    const g = new Geo()
    // a bench for ships to wait on
    g.at(7.6, 0.3, -4.6, -0.06, () => {
      g.with(WOOD, () => { for (let i = 0; i < 4; i++) g.box(0, 1.6, -0.95 + i * 0.62, 9.6, 0.22, 0.52); for (let i = 0; i < 3; i++) g.at(0, 2.35 + i * 0.72, -1.4 - i * 0.12, [-0.16, 0, 0], () => g.box(0, 0, 0, 9.6, 0.56, 0.2)) })
      g.with('#8d6bd8', { r: 0.4, d: 0 }, () => { for (const x of [-4.0, 4.0]) { g.box(x, 0, 0.75, 0.42, 1.6, 0.42); g.box(x, 0, -1.1, 0.42, 1.6, 0.42); g.box(x, 1.36, -0.1, 0.42, 0.26, 2.4); g.at(x, 1.6, -1.6, [-0.16, 0, 0], () => g.box(0, 0, 0, 0.42, 2.7, 0.26)); g.box(x, 0, -0.15, 0.9, 0.2, 2.6) } })
      // his suitcase
      g.at(2.4, 1.82, 0, -0.25, () => { g.with('#d9763c', { r: 0.6, d: 0 }, () => g.box(0, 0, 0, 1.9, 1.25, 0.6, { bev: 0.1, bb: 0.08 })); g.with('#ffd98a', { r: 0.4, d: 0 }, () => { for (const x of [-0.6, 0.6]) g.box(x, -0.01, 0, 0.16, 1.28, 0.64, { bev: 0.02 }) }); g.with('#43305f', { r: 0.5, d: 0 }, () => { g.bar([-0.28, 1.25, 0], [-0.22, 1.5, 0], 0.05, 5); g.bar([0.28, 1.25, 0], [0.22, 1.5, 0], 0.05, 5); g.bar([-0.22, 1.5, 0], [0.22, 1.5, 0], 0.06, 5) }) })
    })
    put(k, g)
    const him = k.add(someone('hitch', 7.0, 2.12, -3.5, { a: -0.2, pose: [[0.56, 0.02, 0.34], [-0.74, 0.04, 0.42]] }))
    // what he holds out: longer than he is, and awake
    const b = new Geo(), bag = new T.Group(), cloth = { c: '#22b3a4', r: 0.85, d: 0 }, R = 1.08, skin = (x, a, r) => [x, Math.cos(a) * r, Math.sin(a) * r]
    b.with(cloth, () => along(b, 0, 0, 0, () => turned(b, [[0, -2.36], [0.4, -2.34], [0.72, -2.25], [0.93, -2.08], [1.05, -1.84], [R, -1.6], [R, -0.8], [R, 0.8], [R, 1.6], [1.05, 1.84], [0.93, 2.08], [0.72, 2.25], [0.4, 2.34], [0, 2.36]], 32)))
    b.with('#ffc31f', { r: 0.7, d: 0 }, () => { for (const x of [-1.35, 1.35]) along(b, x - 0.13, 0, 0, () => b.lathe([[R, 0], [R + 0.05, 0.01], [R + 0.05, 0.25], [R, 0.26]], 30)); for (const s of [-1, 1]) { const q = [[s * 1.35, 1.05, 0], [s * 1.1 + 0.25, 1.4, -0.15], [s * 0.4 + 0.95, 1.68, -0.3], [1.15, 1.72, -0.34]]; for (let i = 1; i < 4; i++) { b.bar(q[i - 1], q[i], 0.08, 7); blob(b, ...q[i], 0.08, 8) } } })
    const mid = 0.74, open = (x) => 0.44 * Math.sqrt(Math.max(0, 1 - (x / 1.02) ** 2))
    b.with('#3a1f5c', { r: 1, d: 0 }, () => { for (let i = 0; i < 16; i++) { const x0 = -1.02 + i * 0.1275, x1 = x0 + 0.1275; for (let j = 0; j < 4; j++) { const A = (x, q) => skin(x, mid + open(x) * (q / 2 - 1), R + 0.015); b.face([A(x0, j), A(x1, j), A(x1, j + 1), A(x0, j + 1)], [0, 0.7, 0.7]) } } })
    b.with('#fff4e2', { r: 0.4, d: 0 }, () => { for (let i = 0; i <= 22; i++) for (const s of [-1, 1]) { const x = -1.6 + i * 0.1455, a = mid + s * (Math.abs(x) < 1.02 ? open(x) + 0.02 : 0.02), [, y, z] = skin(x, a, R + 0.02); b.at(x, y, z, [a, 0, 0], () => b.box(0, 0, 0, 0.09, 0.05, 0.09, { bev: 0 })) } })
    bag.add(many(b.bake({ maxEdge: 0 }), 1))
    const e = new Geo(); for (const s of [-1, 1]) e.at(s * 0.31, 0, 0, () => { e.with({ c: '#fff26a', g: 1.1, r: 0.3, d: 0 }, () => blob(e, 0, 0, 0, 0.25, 16)); e.with('#2b1a4a', { r: 0.2, d: 0 }, () => { e.scale(0.55, 1, 1, () => blob(e, 0, 0, 0.13, 0.155, 12)) }) })
    const eyes = many(e.bake({ ao: false }), 1), lump = new Geo(); eyes.position.set(0, Math.cos(mid) * 0.98, Math.sin(mid) * 0.98); lump.with(cloth, () => blob(lump, 0, 0, 0, 0.8, 24)); const lumps = many(lump.bake({ ao: false }), 3); bag.add(eyes, lumps); k.add(bag)
    const M = new T.Matrix4()
    return { says: him.mouth, tick(t) {
      him.rotation.z = Math.sin(t * 3) * 0.025; const kick = Math.max(0, Math.sin(t * 1.7)) ** 3
      bag.scale.setScalar(1.2); bag.position.set(3.9, 1.72 + kick * 0.06, -2.15); bag.rotation.set(0, -0.12, Math.sin(t * 3) * 0.05 + Math.sin(t * 11) * 0.05 * kick)
      ;[[-1.45, 0.3, 0.42], [1.5, 0.02, 0.5], [0.35, -0.36, 0.38]].forEach(([x, y, z], i) => { const q = 0.55 + 0.45 * Math.sin(t * (2.3 + i * 0.7) + i * 2.2); lumps.setMatrixAt(i, M.makeTranslation(x + Math.sin(t * 1.3 + i) * 0.15, y * (0.8 + q * 0.35), z * (0.8 + q * 0.35))) }); lumps.instanceMatrix.needsUpdate = true
      eyes.rotation.set(-0.15, Math.sin(t * 0.9 + 4.4) * 0.45, 0); eyes.scale.y = Math.sin(t * 1.15 + 1) > 0.985 ? 0.12 : 1 } }
  } },

  envelope: { act: 'dawn', tall: 7.4, aim: [0.9, 4.65, -1], pitch: 0.2, yaw: 0.08, bubble: 'right', build(k) {
    // your own bridge, near enough to look in at; the street is far below
    const low = -6.5; k.add(film(k.act, [[[-13, -52], [13, -52], [13, 40], [-13, 40]]], { y: low })); for (const [poly, seed] of [[[[-60, -52], [-13.5, -52], [-13.5, 8], [-60, 8]], 5], [[[13.5, -52], [60, -52], [60, 8], [13.5, 8]], 9]]) { const l = lot(poly, { seed }); l.position.y = low; k.add(l) }
    const g = new Geo(), r = rng(21), cream = { c: '#fbe9cf', r: 0.4, d: 0 }, green = { c: '#2ab586', r: 0.34, d: 0 }
    g.with('#118a66', { r: 0.32 }, () => g.prism([[-7.2, -22], [7.2, -22], [7.2, 1.5], [5.2, 6], [2.6, 8], [-2.6, 8], [-5.2, 6], [-7.2, 1.5]], low + 1, 0, { bev: 0.25, top: { c: '#86d4b2', r: 0.62 }, edge: { c: '#fbe9cf', d: 0 } }))
    g.with(green, () => g.prism(round(-5.9, 5.9, -9, 0.6, 0.6), -0.1, 1.5, { bev: 0.12, top: { c: '#fbe9cf', d: 0 } })); g.lights(-5.3, 5.3, -8, 0.6, 0.25, 3, r, { rowH: 0.36, gap: 0.3, size: [0.17, 0.22] }); S.village(g, -5.4, 5.4, 1.7, 2.3, 0, 13, r, 2.4); S.village(g, -5.6, -4.4, -7, 0.2, 1.5, 4, r, 2)
    // the cab: a low wall, posts, a roof, and nothing in the frame of the windscreen
    g.with(cream, () => { g.box(0, 1.5, -0.55, 7.4, 1.0, 0.3, { bev: 0.08 }); g.box(0, 1.5, -4.0, 7.4, 3.7, 0.2); for (const s of [-1, 1]) { g.box(s * 3.6, 1.5, -2.3, 0.22, 1.0, 3.6); g.bar([s * 3.58, 2.4, -0.55], [s * 3.4, 5.05, -0.85], 0.14, 8); g.bar([s * 3.58, 2.4, -4.0], [s * 3.4, 5.05, -3.9], 0.16, 8) } g.prism(round(-3.9, 3.9, -4.4, -0.35, 0.5), 5.0, 5.55, { bev: 0.16, bb: 0.1, edge: { c: '#ffffff' } }) })
    g.with('#ffd9b4', { r: 0.8, d: 0, g: 0.7 }, () => g.face([[-3.5, 1.7, -3.88], [3.5, 1.7, -3.88], [3.5, 5.0, -3.88], [-3.5, 5.0, -3.88]], [0, 0, 1])); g.with({ c: '#bfe0ff', g: 0.7, r: 0.3, d: 0 }, () => { for (const x of [-1.75, 1.75]) g.box(x, 3.5, -3.86, 2.0, 1.0, 0.04, { bev: 0 }) })
    g.with('#e2304a', { r: 0.7, d: 0 }, () => { for (const x of [-1.75, 1.65]) { g.box(x, 1.5, -2.5, 2.3, 0.95, 1.5, { bev: 0.18 }); g.at(x, 2.3, -3.2, [-0.12, 0, 0], () => g.prism(round(-1.1, 1.1, -0.2, 0.2, 0.18), 0, 1.75, { bev: 0.18 })) } })
    g.with('#5a4a86', { r: 0.5, d: 0 }, () => g.box(0, 2.35, -0.85, 7.0, 0.22, 0.5)); g.at(1.35, 2.42, -1.15, [1.12, 0, 0], () => { g.with('#43305f', { r: 0.4, d: 0 }, () => { hoop(g, 0.78, 0.1, 28, 8); for (const a of [0, 2.1, 4.2]) g.bar([0, 0, 0], [Math.sin(a) * 0.75, 0, Math.cos(a) * 0.75], 0.07, 5) }); g.with('#ffc31f', { r: 0.3, d: 0 }, () => g.lathe([[0.24, -0.05], [0.24, 0.08], [0, 0.12]], 16)) })
    g.with('#2c2547', { r: 0.5, d: 0 }, () => { for (const x of [-2.6, 0.6]) g.bar([x, 2.52, -0.42], [x + 1.5, 2.95, -0.5], 0.045, 4) })
    g.with(WHITE, () => g.bar([-3.6, 3.0, -0.7], [-4.6, 2.85, -0.3], 0.07, 6)); g.with(green, () => g.box(-4.95, 2.2, -0.2, 0.95, 1.25, 0.4, { bev: 0.12, bb: 0.12 }))
    S.funnel(g, -4.6, 1.4, -7.4, 1.05, 5.0, { rake: 0, band: HUE.stop }); g.with('#8d6bd8', { r: 0.4, d: 0 }, () => { for (const x of [-1.8, 1]) g.bar([x, 5.4, -2.4], [x, 6.0, -2.4], 0.1, 6) })
    put(k, g, { cell: 0.1 })
    const sign = S.student().parts.sign; sign.removeFromParent(); sign.scale.setScalar(1.5); sign.position.set(-0.4, 5.6, -2.4); k.add(sign)
    const pell = k.add(someone('pell', -1.75, 2.55, -2.1, { a: 0.12, sit: true, pose: [[-0.02, -0.26, 0.2], [-0.02, -0.26, 0.2]] }))
    const h = new Geo(), w = 1.0, y = 0.66; { const heart = (q) => Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 6.28318; return [Math.sin(a) ** 3 * q, -(0.81 * Math.cos(a) - 0.31 * Math.cos(2 * a) - 0.12 * Math.cos(3 * a) - 0.06 * Math.cos(4 * a)) * q] })
      h.at(0, 0, 0, [Math.PI / 2, 0, 0], () => { h.with('#fffaf0', { r: 0.8, d: 0, g: 0.15 }, () => h.prism(rect(-w, w, -y, y), -0.02, 0.02, { bev: 0, both: true })); h.with('#e9cfae', { r: 0.8, d: 0 }, () => { h.bar([-w, 0.025, -y], [0, 0.025, 0.1], 0.022, 4); h.bar([w, 0.025, -y], [0, 0.025, 0.1], 0.022, 4) }); h.with('#ff3b5f', { r: 0.5, d: 0, g: 0.2 }, () => h.at(0, 0.03, 0.08, () => h.prism(heart(0.3), 0, 0.05, { bev: 0.02 })))
        h.with('#2b1a4a', { r: 0.9, d: 0 }, () => { h.at(-0.64, 0.02, 0.24, 0.45, () => { h.prism(ring(1, 22).map(([a, b]) => [a * 0.2, b * 0.29]), 0, 0.012, { bev: 0, top: { c: '#2b1a4a' } }); h.with('#fffaf0', { r: 0.8, d: 0 }, () => { for (const q of [0.05, 0.1, 0.15]) for (let i = 0; i < 9; i++) { const A = (j) => { const a = 3.5 + j / 9 * 5.4; return [Math.cos(a) * q, 0.014, Math.sin(a) * q * 1.45 + 0.02] }; h.bar(A(i), A(i + 1), 0.011, 3) } }) }) }) }) }
    const letter = k.add(many(h.bake({ ao: false }), 1))
    const sal = someone('sal', 0, 0, 0, { a: -0.25, pose: [[0.25, 0.6, 0.3], [0.05, -0.3, 0.2]] }), lean = new T.Group(); lean.add(sal); lean.position.set(3.8, 2.2, -1.9); lean.rotation.z = 0.62; k.add(lean)
    const top = sal.mouth[1], says = [lean.position.x - Math.sin(0.62) * top, 2.2 + Math.cos(0.62) * top, -1.9]
    return { says, tick(t, fx) { pell.nod(t, 0.25); const q = Math.sin(t * 1.6); lean.rotation.z = 0.62 + q * 0.03; letter.position.set(1.05 - q * 0.04, 3.85 - q * 0.05, -1.4); letter.rotation.set(-0.12, 0.08, 0.12 + q * 0.03); steam(fx, -4.6, 6.5, -7.4, t, 2.6, 7) } }
  } },
}

/** A little ship for two, with a roof on four posts and their luggage on it. */
function runabout(g, r) {
  const plan = [[2.7, -0.35], [2.7, 0.35], [2.2, 0.95], [1.2, 1.25], [-2.0, 1.25], [-2.5, 0.9], [-2.5, -0.9], [-2.0, -1.25], [1.2, -1.25], [2.2, -0.95]]
  g.with('#43305f', { r: 0.6, d: 0 }, () => g.prism(plan.map(([x, z]) => [x * 0.93, z * 0.88]), 0.05, 0.4, { bev: 0, bb: 0.12 })); g.with('#4cc3d6', { r: 0.25, d: 0.3 }, () => g.prism(plan, 0.35, 1.55, { bev: 0.14, bb: 0.12, top: { c: '#fff2dc' }, edge: { c: '#ffffff' } }))
  g.with('#ff8fb4', { r: 0.3, d: 0 }, () => g.prism(plan.map(([x, z]) => [x * 1.012, z * 1.025]), 1.2, 1.34, { bev: 0.02, bb: 0.02 })); for (const s of [-1, 1]) g.windows([-1.9, 0.6, s * 1.26], [3.0, 0, 0], [0, 0.45, 0], [0, 0, s], 15, 2, { rand: r, size: [0.1, 0.12] })
  g.with('#fff2dc', { r: 0.4, d: 0 }, () => { for (const x of [-1.35, 1.35]) for (const s of [-1, 1]) g.bar([x, 1.5, s * 1.05], [x * 0.9, 3.15, s * 0.95], 0.07, 6); g.prism(round(-1.5, 1.5, -1.15, 1.15, 0.3), 3.1, 3.36, { bev: 0.1, bb: 0.05, top: { c: '#ff8fb4' } }) }); g.with('#ff6a5c', { r: 0.8, d: 0 }, () => g.box(-0.35, 1.5, 0, 0.35, 0.8, 1.9, { bev: 0.1 }))
  g.with({ c: '#bfe0ff', r: 0.05, m: 0.4, g: 0.3, d: 0 }, () => g.box(1.42, 1.55, 0, 0.05, 0.55, 1.9, { bev: 0 })); for (const [x, z, w, c] of [[-0.7, -0.3, 1.0, '#c9824a'], [0.4, 0.2, 0.9, '#e2304a'], [-0.6, 0.6, 0.8, '#8d6bd8']]) g.with(c, { r: 0.7, d: 0 }, () => g.box(x, 3.36, z, w, 0.36, 0.5, { bev: 0.05 }))
  g.with(CHROME, () => { g.box(2.68, 0.45, 0, 0.26, 0.3, 1.5, { bev: 0.1, bb: 0.1 }); hoopAt(g, 1.05, 2.0, -0.5) }); S.tyre(g, -2.35, 0.7, 0, 0.5, 0.6); g.sides((s) => g.at(2.5, 1.12, s * 0.62, [0, -s * 0.3, -Math.PI / 2], () => g.with({ c: '#fff4c8', g: 2.4, d: 0 }, () => g.lathe([[0.2, 0], [0.16, 0.1], [0, 0.14]], 12))))
}
const hoopAt = (g, x, y, z) => g.at(x, y, z, [0, 0, 1.1], () => hoop(g, 0.3, 0.035, 18, 5))
/** A road map with every fold still in it, hanging from (x, y, z). */
function map(g, x, y, z) {
  const n = 5, w = 0.3, h = 1.05, P = (i, q) => [x + (i - n / 2) * w, y - q * h + 0.3, z + (i % 2 ? 0.07 : 0)]
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) g.with(i % 2 ? '#fff0cc' : '#fffbea', { r: 0.9, d: 0, g: 0.15 }, () => g.face([P(i, 0), P(i + 1, 0), P(i + 1, 1), P(i, 1)].map(([a, b, c]) => [a, b, c + s * 0.008]), [0, 0, s]))
  const line = (c, pts, r) => g.with(c, { r: 0.9, d: 0 }, () => { for (let j = 1; j < pts.length; j++) { const [a, b] = [pts[j - 1], pts[j]]; g.bar([...P(a[0], a[1]).slice(0, 2), z + 0.06], [...P(b[0], b[1]).slice(0, 2), z + 0.06], r, 4) } })
  for (const [c, i, a, b] of [['#a6e0a0', 0, 0.06, 0.4], ['#8fd0ff', 1, 0.6, 0.94], ['#8fd0ff', 2, 0.72, 0.94], ['#a6e0a0', 3, 0.1, 0.3], ['#ffd0dc', 4, 0.5, 0.9], ['#a6e0a0', 0, 0.7, 0.92]]) g.with(c, { r: 0.9, d: 0 }, () => g.face([P(i, a), P(i + 1, a), P(i + 1, b), P(i, b)].map(([q, u, v]) => [q, u, v + 0.02]), [0, 0, 1]))
  for (const v of [0.25, 0.55, 0.78]) line('#b7a4ea', [[0.1, v], [4.9, v + 0.06]], 0.012); for (const u of [0.8, 2.1, 3.9]) line('#b7a4ea', [[u, 0.05], [u + 0.3, 0.95]], 0.012)
  line('#ff2f55', Array.from({ length: 17 }, (_, i) => [2.6 + Math.sin(i / 16 * 6.28318) * 1.1, 0.48 + Math.cos(i / 16 * 6.28318) * 0.3]), 0.03)
}
/** A ship with a flat roof, tied up for the day. */
function ferry(g, r) {
  const plan = [[5.0, -0.7], [5.0, 0.7], [4.3, 1.5], [3.0, 1.85], [-4.0, 1.85], [-4.8, 1.3], [-4.8, -1.3], [-4.0, -1.85], [3.0, -1.85], [4.3, -1.5]]
  g.with('#43305f', { r: 0.6, d: 0 }, () => g.prism(plan.map(([x, z]) => [x * 0.95, z * 0.9]), 0.08, 0.5, { bb: 0.15, bev: 0 })); g.with('#ff7fae', { r: 0.32, d: 0.5 }, () => g.prism(plan, 0.42, 1.8, { bev: 0.12, bb: 0.1, top: { c: '#ffe0c8', d: 0 }, edge: { c: '#ffffff', d: 0 } }))
  for (const s of [-1, 1]) g.windows([-3.8, 0.75, s * 1.86], [6.6, 0, 0], [0, 0.7, 0], [0, 0, s], 34, 3, { rand: r, size: [0.09, 0.11] })
  g.with('#fff4e2', { r: 0.4, d: 0.3 }, () => g.prism(round(-3.9, 3.4, -1.55, 1.55, 0.4), 1.75, 3.5, { bev: 0.12, top: { c: '#ffd9e6', d: 0 }, edge: { c: '#39a7b8', d: 0 } })); g.lights(-3.5, 3.0, -1.55, 1.55, 2.0, 4, r, { rowH: 0.3, gap: 0.24, size: [0.13, 0.17] })
  g.with(WHITE, () => { g.rail(plan.map(([x, z]) => [x * 0.98, z * 0.96]), 1.8, 0.24, 0.5, true); for (const s of [-1, 1]) g.bar([-2.9 + s * 0.2, 1.8, 1.95], [-2.9 + s * 0.2, 3.9, 1.65], 0.035, 4); for (let i = 0; i < 7; i++) g.bar([-3.1, 1.95 + i * 0.26, 1.93 - i * 0.035], [-2.7, 1.95 + i * 0.26, 1.93 - i * 0.035], 0.025, 3) })
  S.funnel(g, -3.0, 3.45, -0.5, 0.36, 1.5, { rake: 0.1, c: '#39a7b8', band: '#ffc31f' }); g.sides((s) => { S.tyre(g, -4.6, 0.85, s * 0.8, 0.6, 0.8); g.at(4.95, 1.25, s * 0.5, [0, 0, -Math.PI / 2], () => g.with({ c: '#fff4c8', g: 1.6, d: 0 }, () => g.lathe([[0.22, 0], [0.18, 0.1], [0, 0.14]], 12))) }); g.with(CHROME, () => g.box(5.0, 0.42, 0, 0.32, 0.36, 2.4, { bev: 0.12, bb: 0.12 }))
}
/** Lemonade in a glass pitcher as tall as the ones who made it. */
function pitcher(g) {
  g.with({ c: '#ffe23a', g: 0.35, r: 0.12, d: 0 }, () => { turned(g, [[0.4, 0.05], [0.48, 0.25], [0.52, 0.5], [0.51, 0.75], [0.46, 1.0]], 24); g.lathe([[0.46, 1.0], [0, 1.0]], 24) }); g.with({ c: '#e6f6ff', r: 0.05, m: 0.3, d: 0 }, () => { g.lathe([[0.44, 0], [0.44, 0.05]], 20); g.lathe([[0.46, 1.0], [0.42, 1.2], [0.5, 1.42], [0.46, 1.42], [0.38, 1.2], [0.42, 1.02]], 20); g.at(0.62, 0.72, 0, [Math.PI / 2, 0, 0], () => g.lathe(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * 6.28318; return [0.36 + Math.cos(a) * 0.07, Math.sin(a) * 0.07] }), 14, { from: -1.9, to: 1.9 })) })
  g.with('#fff7c0', { r: 0.4, d: 0 }, () => { for (const [x, z] of [[-0.12, 0.1], [0.2, -0.1]]) g.at(x, 1.0, z, () => g.box(0, 0, 0, 0.24, 0.12, 0.24, { bev: 0.03 })) }); g.with('#ff5f9a', { r: 0.4, d: 0 }, () => g.bar([0.05, 0.9, 0.1], [-0.3, 1.95, 0.1], 0.04, 6))
}
/** A tugboat with lamps for eyes, bow to +X. look: where the eyes look. */
function tug(g, c, house, top, look) {
  const half = [[2.25, 0], [2.12, 0.55], [1.7, 1.0], [0.9, 1.3], [-1.3, 1.3], [-1.95, 1.0], [-2.2, 0.5]], plan = [...half, ...half.slice(1).reverse().map(([x, z]) => [x, -z])], l = Math.hypot(...look), L = look.map((q) => q / l)
  g.with('#43305f', { r: 0.6, d: 0 }, () => g.prism(plan.map(([x, z]) => [x * 0.86, z * 0.84]), 0.04, 0.4, { bev: 0, bb: 0.1 })); g.with(c, { r: 0.35, d: 0 }, () => g.prism(plan.map(([x, z]) => [x * 0.92, z * 0.92]), 0.35, 1.35, { bev: 0, bb: 0.2, topOut: plan, top: { c: '#ffe3c4' } }))
  g.with('#5a4a86', { r: 0.8, d: 0 }, () => { plan.forEach((p, i) => { const q = plan[(i + 1) % plan.length]; g.bar([p[0], 1.36, p[1]], [q[0], 1.36, q[1]], 0.15, 7); ball(g, p[0], 1.36, p[1], 0.15, 6) }); for (const s of [-1, 1]) for (const x of [-0.9, 0.2]) g.at(x, 0.86, s * 1.32, [Math.PI / 2, 0, 0], () => hoop(g, 0.24, 0.1, 14, 6)) })
  g.with(house, { r: 0.45, d: 0 }, () => { g.prism(round(-1.35, 0.75, -0.85, 0.85, 0.25), 1.3, 1.95, { bev: 0.06 }); g.prism(round(-0.55, 0.65, -0.68, 0.68, 0.22), 1.9, 2.95, { bev: 0.04 }) }); g.with(top, { r: 0.4, d: 0 }, () => g.prism(round(-0.75, 0.9, -0.85, 0.85, 0.25), 2.9, 3.12, { bev: 0.08, bb: 0.04 }))
  g.with({ c: '#8fc4ff', r: 0.06, m: 0.3, g: 0.4, d: 0 }, () => { for (const s of [-1, 1]) for (const x of [-0.25, 0.32]) g.box(x, 2.2, s * 0.69, 0.42, 0.46, 0.04, { bev: 0 }); g.box(0.66, 2.2, 0, 0.04, 0.46, 1.0, { bev: 0 }) }); S.funnel(g, -0.98, 1.9, 0, 0.3, 1.6, { rake: 0.12, c: top, band: '#fff4e2' })
  for (const s of [-1, 1]) { g.with({ c: '#ffffff', r: 0.2, g: 0.35, d: 0 }, () => blob(g, 1.5, 1.86, s * 0.5, 0.42, 16)); g.with('#2b1a4a', { r: 0.1, d: 0 }, () => blob(g, 1.5 + L[0] * 0.3, 1.86 + L[1] * 0.3, s * 0.5 + L[2] * 0.3, 0.225, 12)); g.with('#ffffff', { r: 0.2, g: 1, d: 0 }, () => ball(g, 1.5 + L[0] * 0.47, 1.97 + L[1] * 0.47, s * 0.5 + L[2] * 0.47 + 0.04, 0.06, 6)) }
}

/** A torpedo standing on its tail, nose up. */
function torpedo(g) {
  const red = { c: '#ff4d63' }, band = { c: '#fff4e2' }
  g.with('#7fb4ff', { r: 0.25, m: 0.05, d: 0 }, () => g.lathe([[0.12, 0], [0.22, 0.12], [0.5, 1.1], [0.58, 1.7], [0.58, 3.3], [0.61, 3.3], [0.61, 3.55], [0.58, 3.55], [0.57, 4.1], [0.48, 4.42], [0.3, 4.62], [0, 4.7]], 20, { inks: [{}, {}, {}, {}, band, band, band, red, red, red, red] }))
  g.with('#ff4d63', { r: 0.35, d: 0 }, () => { for (const q of [0, 1, 2, 3]) g.at(0, 0, 0, q * 1.5708 + 0.5, () => { for (const s of [-1, 1]) g.face([[0.15, 0.1, s * 0.05], [0.8, 0.05, s * 0.05], [0.8, 0.6, s * 0.05], [0.42, 1.15, s * 0.05]], [0, 0, s]) }) })
  g.with(BRASS, () => { for (const q of [0, 1, 2]) g.at(0, -0.14, 0, q * 2.0944, () => g.at(0.26, 0, 0, [0.5, 0, 0], () => g.box(0, 0, 0, 0.5, 0.05, 0.26, { bev: 0.02 }))); g.tube(0, -0.24, 0, 0.1, 0.3) })
}
function ski(g, c) {
  const side = [[0, 0, 0.3], [2.2, 0.1, 0.26], [4.6, 0, 0.3], [5.5, 0.12, 0.32], [6.0, 0.42, 0.28], [6.3, 0.85, 0.2], [6.42, 1.3, 0.05]]
  for (let i = 0; i < side.length - 1; i++) for (const [n, d, ink, m] of [[1, 0, c, 1], [1, 0.012, '#fff4e2', 0.3], [-1, -0.12, '#fff4e2', 1]]) { const [y0, z0, w0] = side[i], [y1, z1, w1] = side[i + 1]; g.with(ink, { r: 0.25, d: 0 }, () => { g.face([[-w0 * m, y0, z0 + d], [w0 * m, y0, z0 + d], [w1 * m, y1, z1 + d], [-w1 * m, y1, z1 + d]], [0, -n * 0.5, n]); if (m === 1 && n === 1) for (const s of [-1, 1]) g.face([[s * w0, y0, z0], [s * w0, y0, z0 - 0.12], [s * w1, y1, z1 - 0.12], [s * w1, y1, z1]], [s, 0, 0]) }) }
  g.with('#43305f', { r: 0.5, d: 0 }, () => { g.box(0, 1.9, 0.2, 0.5, 0.7, 0.24); g.box(0, 2.7, 0.2, 0.44, 0.2, 0.32) })
}
function pole(g) { g.with(CHROME, () => g.bar([0, 0, 0], [0, 4.4, 0], 0.05, 6)); g.with('#ffd23f', { r: 0.5, d: 0 }, () => { g.at(0, 0.45, 0, () => hoop(g, 0.28, 0.05, 14, 5)); g.tube(0, 4.0, 0, 0.1, 0.8) }) }
/** What is left on a table by noon: a vase, a pile of books, a clock. */
function junk(g, r) {
  const c = () => ['#ff8fb4', '#39b7c8', '#ffc31f', '#8d6bd8', '#ff6a5c', '#7ccf6a'][Math.floor(r() * 6)]
  g.with(c(), { r: 0.3, d: 0 }, () => g.lathe([[0.25, 0], [0.45, 0.5], [0.2, 0.95], [0.3, 1.15], [0.2, 1.1]], 12))
  for (let i = 0; i < 4; i++) g.with(c(), { r: 0.8, d: 0 }, () => g.at(0.95, i * 0.17, 0.1, r() * 0.6, () => g.box(0, 0, 0, 0.75, 0.15, 0.55, { bev: 0 })))
  g.with(c(), { r: 0.4, d: 0 }, () => g.at(-0.8, 0.45, 0, [Math.PI / 2, 0, 0], () => g.lathe([[0.45, -0.15], [0.45, 0.15], [0.38, 0.15], [0, 0.12]], 16, { inks: [{}, {}, { c: '#ffffff' }] })))
}
function lamp(g, c, foot) {
  g.with(foot, { r: 0.3, d: 0 }, () => g.lathe([[0.5, 0], [0.5, 0.1], [0.16, 0.2], [0.42, 0.7], [0.46, 1.0], [0.12, 1.5], [0.08, 2.0]], 16))
  g.with({ c, g: 0.9, r: 0.8, d: 0, t: -1 }, () => g.lathe([[0.98, 1.7], [0.52, 2.9], [0, 2.9]], 20)); g.with(WHITE, () => { g.at(0, 1.7, 0, () => hoop(g, 0.98, 0.05, 20, 5)); g.at(0, 2.9, 0, () => hoop(g, 0.52, 0.05, 16, 5)) })
}
function lawnChair(g) {
  g.with(WHITE, () => { for (const s of [-1, 1]) { g.bar([s * 0.55, 0, 0.55], [s * 0.55, 0.7, -0.45], 0.045, 5); g.bar([s * 0.55, 0, -0.55], [s * 0.55, 0.7, 0.5], 0.045, 5); g.bar([s * 0.55, 0.7, -0.4], [s * 0.55, 1.9, -0.85], 0.045, 5); g.bar([s * 0.55, 1.1, -0.55], [s * 0.55, 1.1, 0.5], 0.05, 5); g.bar([s * 0.55, 0.7, 0.5], [s * 0.55, 1.1, 0.5], 0.04, 5) } })
  for (let i = 0; i < 9; i++) g.with(i % 2 ? '#ffffff' : '#39b7c8', { r: 0.8, d: 0 }, () => i < 4 ? g.box(0, 0.68, -0.32 + i * 0.25, 1.06, 0.05, 0.22, { bev: 0 }) : g.at(0, 0.85 + (i - 4) * 0.22, -0.46 - (i - 4) * 0.083, [-0.36, 0, 0], () => g.box(0, 0, 0, 1.06, 0.2, 0.05, { bev: 0 })))
}
/** A house for people with ships: the front of it, with a porch light on. */
function home(g) {
  g.with('#fff6e6', { r: 0.8, d: 0, g: 0.12 }, () => g.box(0, 0, 0, 18, 4.9, 6, { bev: 0 })); g.with('#ffdfe8', { r: 0.8, d: 0 }, () => { for (let i = 0; i < 8; i++) g.box(0, 0.55 + i * 0.55, 3.0, 18, 0.05, 0.04, { bev: 0 }) })
  g.with('#a99cf0', { r: 0.8, d: 0 }, () => { g.face([[-9.4, 4.8, 3.3], [9.4, 4.8, 3.3], [8.0, 7.0, 0], [-8.0, 7.0, 0]], [0, 1, 1]) }); g.with(WHITE, () => g.box(0, 4.7, 3.25, 18.8, 0.22, 0.16, { bev: 0 }))
  g.with('#39a7b8', { r: 0.5, d: 0 }, () => g.box(-0.4, 0.2, 3.0, 2.0, 4.0, 0.14)); g.with(WHITE, () => { g.box(-0.4, 0, 3.5, 3.4, 0.24, 1.6); g.box(-0.4, 4.2, 3.3, 2.6, 0.24, 0.8) })
  for (const x of [-5, 4.4]) { g.with(WHITE, () => g.box(x, 1.5, 3.02, 3.5, 2.7, 0.16)); g.with({ c: '#ffe7b0', g: 0.8, r: 0.3, d: 0 }, () => { for (const s of [-1, 1]) for (const q of [0, 1]) g.box(x + s * 0.8, 1.65 + q * 1.25, 3.1, 1.45, 1.12, 0.06, { bev: 0 }) }) }
}
function meter(g, c) {
  g.with('#cfd4ea', { r: 0.3, m: 0.5, d: 0 }, () => g.lathe([[0.36, 0], [0.34, 0.14], [0.13, 0.22], [0.11, 2.1]], 10))
  g.at(0, 2.1, 0, () => { g.with(c, { r: 0.35, d: 0 }, () => g.at(0, 0, 0, [Math.PI / 2, 0, 0], () => g.prism([[-0.42, 0], [0.42, 0], [0.46, -0.8], [0.32, -1.12], [0, -1.24], [-0.32, -1.12], [-0.46, -0.8]], -0.22, 0.22, { bev: 0.06, bb: 0.06 }))); g.with('#fff4e2', { r: 0.4, d: 0 }, () => g.at(0, 0.76, 0.22, [Math.PI / 2, 0, 0], () => g.lathe([[0.32, 0], [0.32, 0.04], [0, 0.04]], 16))); g.with('#e2304a', { d: 0 }, () => g.bar([0, 0.76, 0.29], [0.17, 0.96, 0.29], 0.03, 4)); g.with('#43305f', { d: 0 }, () => g.box(0, 0.24, 0.22, 0.3, 0.07, 0.03, { bev: 0 })) })
}
/** A ship that has never been out in the rain: waxed paint, chrome all round, white walls. */
function shiny(g, r, c, trim) {
  const L = 8.4, plan = [[4.3, -0.5], [4.3, 0.5], [3.7, 1.15], [2.4, 1.6], [-3.4, 1.6], [-4.1, 1.15], [-4.1, -1.15], [-3.4, -1.6], [2.4, -1.6], [3.7, -1.15]], wax = { r: 0.08, m: 0.35, d: 0 }
  g.with('#43305f', { r: 0.6, d: 0 }, () => g.prism(plan.map(([x, z]) => [x * 0.95, z * 0.9]), 0.08, 0.5, { bb: 0.15, bev: 0 }))
  g.with(c, wax, () => g.prism(plan, 0.42, 1.95, { bev: 0.28, bb: 0.2, top: { c, ...wax } })); g.with(CHROME, () => { g.prism(plan.map(([x, z]) => [x * 1.012, z * 1.025]), 0.98, 1.12, { bev: 0.03, bb: 0.03 }); g.box(4.3, 0.42, 0, 0.36, 0.42, 2.5, { bev: 0.14, bb: 0.14 }); g.box(-4.15, 0.42, 0, 0.3, 0.36, 2.6, { bev: 0.12, bb: 0.12 }) })
  for (const s of [-1, 1]) g.windows([-3.2, 1.24, s * 1.61], [5.4, 0, 0], [0, 0.36, 0], [0, 0, s], 26, 2, { rand: r, size: [0.1, 0.1], lit: 0.7 })
  g.with(trim, { r: 0.12, d: 0 }, () => g.prism(round(-2.9, 1.7, -1.2, 1.2, 0.4), 1.9, 3.3, { bev: 0.16, topOut: round(-2.5, 1.2, -1.08, 1.08, 0.4) }))
  g.with({ c: '#8fc4ff', r: 0.05, m: 0.4, g: 0.35, d: 0 }, () => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.at(-2.05 + i * 0.98, 2.3, s * 1.17, [-s * 0.08, 0, 0], () => g.box(0, 0, 0, 0.78, 0.6, 0.06, { bev: 0.02 })) }); g.with(CHROME, () => g.rail(round(-2.4, 1.1, -1.0, 1.0, 0.4, 2), 3.3, 0.34, 0.5, true))
  g.sides((s) => { S.tyre(g, -3.9, 0.85, s * 0.8, 0.58, 0.8); g.at(4.26, 1.45, s * 0.42, [0, 0, -Math.PI / 2], () => { g.with(CHROME, () => g.lathe([[0.27, -0.1], [0.3, 0.06], [0.22, 0.1]], 14)); g.with({ c: '#fff4c8', g: 2.2, d: 0 }, () => g.lathe([[0.22, 0.08], [0, 0.14]], 14)) }) })
}
