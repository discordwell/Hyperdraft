// An arm of Maren's that fights for itself (It Grows Back): skin, cups and all her own, as the seven she keeps have them.
// It lies on its thick end and stands up on it, its tip rolled up like a fist, and hits with that.
import * as T from 'three'
import { suckers, rolled } from '../cephalopods.ts'
import { hers } from '../palette.ts'
import type { Rig } from '../poses.ts'
import type { Knot } from '../sculpt.ts'
import type { Made } from './make.ts'

const { sin, max } = Math

const REST = rolled([[-47, -24, -2, 7], [-40, -25, -1, 9.4], [-24, -25, 0, 9.4], [-6, -21, 1, 8.6], [5, -9, 2, 7.6], [4, 8, 3, 6.6], [-2, 23, 4, 5.7], [5, 36, 5, 5]], 36, -1.2)
/** Hitting: it is all one line with its fist before it. */
const OUT = rolled([[-47, -24, -2, 7], [-40, -25, -1, 9.4], [-26, -22, 0, 9], [-10, -14, 1, 8.2], [6, -5, 2, 7.2], [22, 2, 3, 6.4], [36, 6, 4, 5.7], [49, 8, 5, 5]], 36, -1.2)

function herOwn({ body: j, moves }: Rig) {
  j.smooth = true
  const [x, y, z] = REST[0]!, arm = j.joint(x, y, z), from = (path: readonly Knot[]) => path.map(([a, b, c, r]): Knot => [a-x, b-y, c-z, r])
  suckers(arm, from(REST), j.detail ? 3.4 : 5.5, -1)
  arm.bends(from(REST), from(OUT))
  // Where it came off her it is round and pale already.
  arm.oval(hers.pale, .6, -.4, 0, 5.4, 7.2, 7.2, .1, 3)
  moves.push(({ t, breath: b, strike: a, coil: c, recoil: h, sink: s }) => {
    const live = 1-s
    arm.lies(max(0, a), 0, .7*s)
    arm.rotation.z = (.05*sin(t*2.3)+.03*b)*live+.16*c-.05*a+.2*h-.5*s
    arm.rotation.y = .16*sin(t*1.3)*live
    arm.scale.set(1+.05*b+.1*a-.08*c, 1-.03*b+.07*c, 1)
    j.rotation.set(.04, -.2+.1*a, .02*b-.14*c+.16*h)
    j.position.set(16*a-7*c-10*h, 1.2*b-3*c+3*h-24*s, 20)
  })
}

export const herArm = { arm: { home: 'blue', make: herOwn } } satisfies Record<string, Made>
