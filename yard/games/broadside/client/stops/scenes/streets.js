// Side Streets: dawn, gardens, everybody still in bed.
import { Geo, many, round } from '../../board/look/kit.js'
import * as S from '../../board/look/ships.js'
import { ball, someone } from '../cast.js'
import { streets } from '../ground.js'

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
}
