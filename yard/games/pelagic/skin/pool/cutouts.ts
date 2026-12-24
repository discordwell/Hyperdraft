// Bosses whose painted figure is not made yet: each a dark cut-out of the animal, right in size, stance and in what its rule
// needs to be seen (ADDENDUM-226). A figure of the same name in a file of its own takes its place (index.ts spreads these first).
import * as T from 'three'
import { p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import { eye, type Joint, type Knot, type XY } from '../sculpt.ts'
import type { Made } from './make.ts'

const { sin, max } = Math
const soft = (points: XY[], n = 3) => new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x, y, 0)), true, 'centripetal')
  .getPoints(points.length * n).slice(0, -1).map((v): XY => [v.x, v.y])
const tooth = (j: Joint, x: number, y: number, z: number, long: number, r: number) =>
  j.tube(p.foam, [[x, y, z, r], [x + .6, y + long * .55, z, r * .7], [x + .2, y + long, z, .05]] as Knot[], 0, undefined, 2)

const lion = { coat: '#2b2a33', belly: '#4a4450', web: '#1f1e27', mouth: '#7c2231' }
/** A bull sea lion: a neck as thick as his body, a high crown, long flippers he flies with, and a mouth that takes things. */
function seaLion({ body: j, moves }: Rig) {
  const hull = j.joint()
  hull.tube(lion.coat, [[-92, -20, 0, 3], [-80, -19, 0, 8], [-58, -14, 0, 16], [-30, -8, 0, 25], [-4, -2, 0, 31], [18, 6, 0, 31], [36, 17, 0, 25], [50, 27, 0, 18]], 0, lion.belly, 4)
  const heel = j.joint(-84, -19)
  for (const s of [-1, 1]) heel.fin(lion.web, soft([[8, 3 * s], [-8, 8 * s], [-26, 15 * s], [-36, 14 * s], [-30, 7 * s], [-20, 2 * s], [4, -2 * s]]), s * 2, 3)
  const oars = [1, -1].map((s) => {
    const oar = j.joint(8, -20, s * 18)
    oar.fin(lion.web, soft([[12, 6], [-6, 6], [-26, -8], [-46, -28], [-56, -44], [-46, -44], [-26, -32], [-4, -14], [10, -6]]), 0, 4)
    return { oar, s }
  })
  const head = j.joint(54, 30)
  head.oval(lion.coat, -3, 4, 0, 20, 18, 17, 0, 0, lion.belly)
  head.oval(lion.coat, -4, 15, 0, 12, 9, 10, -.16)
  head.tube(lion.coat, [[2, 2, 0, 14], [14, 0, 0, 11.4], [25, -2, 0, 8.6], [31, -2, 0, 5], [33, -2, 0, .1]], 0, lion.belly, 3)
  head.oval(p.pupil, 31, 1.6, 0, 3.4, 3, 4)
  eye(head, 8, 7, 13, 4.4, p.cream)
  head.tube(lion.web, [[-10, 6, 15, 2.2], [-17, 3, 17, 1.6], [-22, -1, 17, .1]], 0, undefined, 2)
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) head.tube(p.pearl, [[24 - i * 3, -3 - i, s * 8, .8], [20 - i * 4, -10 - i * 2, s * 15, .6], [12 - i * 5, -15 - i * 2, s * 19, .1]], 0, undefined, 2)
  const jaw = head.joint(2, -7)
  jaw.tube(lion.belly, [[-6, 0, 0, 7], [8, -2, 0, 7], [20, -2, 0, 5], [27, -1, 0, 2.6], [29, 0, 0, .1]], 0, lion.belly, 3)
  jaw.tube(lion.mouth, [[-2, 3.4, 0, 5], [10, 2.8, 0, 5], [21, 1.6, 0, 3], [24, 1.4, 0, .1]], 0, undefined, 3)
  const [over, under] = [head.joint(), jaw.joint()]
  for (const s of [-1, 1]) {
    tooth(over, 25, -6, s * 5, -9, 2)
    tooth(under, 21, 1, s * 4.6, 9, 1.9)
  }
  head.joint(30, -9).name = 'tip'
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s, turn = 0 }) => {
    const live = 1 - s, beat = sin(t * 1.5) * live
    const open = .08 + .03 * b + .22 * c + .72 * a + .4 * h + .16 * turn
    jaw.rotation.z = -open
    for (const x of [over, under]) x.scale.setScalar(max(.05, Math.min(1, open * 2.4)))
    head.rotation.z = .05 * b + .2 * c - .22 * a + .3 * h - .5 * s
    head.position.set(54 + 7 * a - 6 * c, 30 + 3 * b + 5 * c, 0)
    heel.rotation.set(.3, .24 * beat, .1 * sin(t * 1.5 - .8) * live + .2 * c - .3 * a)
    for (const { oar, s: side } of oars) oar.rotation.set(side * (.4 + .24 * beat), 0, .1 + .22 * beat + .6 * c - .7 * a + .4 * h - .5 * s + (side < 0 ? .3 : 0))
    j.rotation.set(.06, -.26 + .06 * beat, .05 * b + .12 * c - .1 * a + .2 * h - .3 * s)
    j.position.set(18 * a - 9 * c - 10 * h, 1.6 * b + 4 * c - 20 * s, 20)
  })
}

export const cutouts = {
  sea_lion: { home: 'blue', make: seaLion },
} satisfies Record<string, Made>
