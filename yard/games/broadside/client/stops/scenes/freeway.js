// The Freeway: noon, white and yellow, and nobody getting anywhere.
import { Geo, many } from '../../board/look/kit.js'
import * as S from '../../board/look/ships.js'
import { person, someone } from '../cast.js'
import { freeway } from '../ground.js'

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
}
