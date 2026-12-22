// The king crab, drawn already (skin/pool/claws.ts) and not yet on this branch: a copy, which goes when skin/pool is here.
import * as T from 'three'
import { p } from '../../../skin/palette.ts'
import type { Rig } from '../../../skin/poses.ts'
import { eye, type Joint, type Knot, type V } from '../../../skin/sculpt.ts'

const { sin, cos, abs, min, floor, PI } = Math

// A limb with a round root, so that it grows out of the body and does not end in a cut.
function limb(j: Joint, color: string, path: Knot[], belly?: string) {
  const [x, y, z, a, b = a] = path[0]!
  j.oval(color, x, y, z, a, a, b, 0, 0, belly)
  return j.tube(color, path, 0, belly)
}

// An eye with a pale iris: as sculpt.ts `eye`, but its pupil stands clear of the iris, so its edge stays whole with few facets.
function orb(j: Joint, x: number, y: number, z: number, r: number, iris: string, bar = false) {
  j.oval(p.pupil, x, y, z, r * 1.12, r * 1.08, r * .64)
  j.oval(iris, x, y, z + .23 * r, r * .95, r * .94, r * .58, 0, 1)
  j.oval(p.pupil, x + .06 * r, y, z + (bar ? .72 : .62) * r, r * (bar ? .76 : .7), r * (bar ? .3 : .73), r * (bar ? .3 : .42), 0, 1)
  j.oval(p.foam, x - .22 * r, y + .24 * r, z + 1.02 * r, r * .2, r * .16, r * .08, .28, 1)
}

// A claw held out along x from its wrist: a palm, a finger that stays, and a thumb over it that opens and shuts.
function pincer(arm: Joint, [x, y, z]: V, turn: number, size: number, palm: string, tip: string, fat = 1) {
  const hand = arm.joint(x, y, z)
  hand.rotation.z = turn
  hand.scale.setScalar(size)
  hand.oval(palm, 0, 0, 0, 3.6)
  hand.tube(palm, [[-2, 0, 0, 2], [4, 0, 0, 4.4 * fat], [12, 0, 0, 5 * fat], [18, -1, 0, 3.4 * fat], [21, -2, 0, .4]])
  hand.tube(tip, [[14, -2 * fat, 0, 2.7 * fat], [23, -4 * fat, 0, 2.2 * fat], [34, -1, 0, .15]])
  const thumb = hand.joint(14, 1.6 * fat)
  limb(thumb, tip, [[-1, 0, 0, 2.6 * fat], [9, 2.6 * fat, 0, 2.1 * fat], [20, -1.5, 0, .15]])
  return { hand, thumb }
}

// High knees, a crown of spines, and one claw as big as its shell.
export function kingCrab({ body: j, moves }: Rig) {
  const shell = '#a92f47', under = p.pink, spine = '#f0dc93'
  const spike = (on: Joint, at: V, out: V, r = 1.9) => on.tube(spine, [[...at, r], [at[0] + out[0], at[1] + out[1], at[2] + out[2], .12]], 0, undefined, 2)
  const back = j.joint()
  back.oval(shell, 0, 2, 0, 29, 17, 22, 0, 0, under)
  back.oval(shell, 0, 11, 2, 15, 10, 13)
  for (const s of [-1, 1]) back.oval(shell, s * 15, 7, 4, 12, 10, 14, -s * .3)
  // The crown.
  for (const [x, y, h] of [[0, 19, 15], [-11, 17, 13], [11, 17, 13], [-19, 12, 12], [22, 12, 11]] as const) spike(back, [x, y, 1], [x * .4, h, 0], 3)
  for (const [x, y, z] of [[-9, 13, 14], [9, 13, 14], [-20, 7, 15], [20, 7, 15], [25, 3, 9]] as const) spike(back, [x, y, z], [x * .2, 5, 6], 2.2)
  const face = j.joint(0, 1, 17)
  face.rotation.y = -.45
  for (const s of [-1, 1]) {
    face.tube(shell, [[s * 5, 1, -6, 2.4], [s * 6.4, 2.6, 4, 2.2]])
    orb(face, s * 6.6, 3.4, 6, 4, p.cream)
  }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    // The front pair stands close, the hind pair wide and high, so that every leg is seen.
    const leg = j.joint(s * 19, -2, (s > 0 ? 13 : 5) - i * 8)
    const knee = 15 + i * 7, out = 17 + i * 9, foot = 14 + i * 15
    const line = limb(leg, shell, [[0, 0, 0, 5], [s * out * .55, knee * .7, 2, 5.4], [s * out, knee, 2, 5],
      [s * (out + 7), knee - 17, 3, 4.4], [s * (foot + 6), -21 + i * 4, 4, 3], [s * foot, -40 + i * (s > 0 ? 1 : 5), 5, .3]], under)
    for (const u of s > 0 ? [.34, .5] : [.34, .5, .64]) {
      const v = line.getPoint(u), d = line.getTangent(u)
      spike(leg, [v.x - d.y * s * 3, v.y + d.x * s * 3, v.z + 1], [-d.y * s * 6, d.x * s * 6, 1], 1.7)
    }
    moves.push(({ t, coil, strike, recoil, sink }) => {
      // It shifts its weight a leg at a time.
      const step = Math.max(0, sin(t * 1.3 + i * 2.1 + (s > 0 ? 1 : 0))) ** 4
      leg.rotation.z = s * (.1 * step - .1 * coil + .08 * strike + .2 * recoil - .75 * sink)
      leg.scale.y = 1 - .07 * coil - .28 * recoil - .3 * sink
    })
  }
  // The crusher, and the small claw it feeds itself with.
  for (const big of [false, true]) {
    const s = big ? 1 : -1, arm = big ? j.joint(15, -3, 14) : j.joint(-13, -2, 14)
    const wrist: V = big ? [27, 1, 13] : [3, -14, 13]
    limb(arm, shell, [[0, 0, 0, big ? 6 : 4.6], [wrist[0] * .6, -9, 10, big ? 5.6 : 3.6], [...wrist, big ? 5 : 2.6]], under)
    const { hand, thumb } = pincer(arm, wrist, big ? .75 : -.1, big ? 1.4 : .7, shell, spine, big ? 1.9 : 1.1)
    if (big) for (const [x, y] of [[2, 7], [9, 9.5], [8, -9.5]] as const) spike(hand, [x, y * .8, 2], [-2, y * .55, 1], 1.7)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      arm.rotation.z = big ? .04 * sin(t * 1.1) + .42 * coil - .5 * strike + .25 * recoil - .8 * sink : .12 * sin(t * 2.3) - .3 * recoil
      arm.scale.x = big ? 1 + .3 * strike : 1
      hand.rotation.z = big ? .75 + .2 * coil - .3 * strike : -.1 + .2 * sin(t * 2.3 + 1)
      thumb.rotation.z = big ? .2 + .06 * sin(t * 1.1 + 1) + .6 * coil - .36 * strike : .25 + .2 * sin(t * 2.3)
    })
  }
  // Too heavy to hop: it leans into a blow and squats under one.
  moves.push(({ breath, coil, strike, recoil, sink }) => {
    j.rotation.set(.24 + .1 * coil, .5 + .16 * strike - .1 * coil, .02 * breath + .07 * coil - .12 * strike + .13 * recoil - .16 * sink)
    // The big claw swings far back from us: all of it comes forward, before the ink behind it (sculpt.ts `outlineHull`).
    j.position.set(12 * strike - 5 * coil - 4 * recoil, .5 * breath + 3 * coil - 2 * strike - 7 * recoil - 24 * sink, 34)
    back.position.y = breath * .7 - 2 * recoil
  })
}
