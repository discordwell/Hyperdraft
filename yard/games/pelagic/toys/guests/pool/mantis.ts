// The mantis shrimp out of a copy of skin/pool/claws.ts, until those figures are on this branch (figures.ts beside).
import * as T from 'three'
import { p } from '../../../skin/palette.ts'
import type { Rig } from '../../../skin/poses.ts'
import type { Joint, Knot } from '../../../skin/sculpt.ts'

const { sin, cos, abs, min, floor, PI } = Math
const lerp = T.MathUtils.lerp

// A limb with a round root, so that it grows out of the body and does not end in a cut.
function limb(j: Joint, color: string, path: Knot[], belly?: string) {
  const [x, y, z, a, b = a] = path[0]!
  j.oval(color, x, y, z, a, a, b, 0, 0, belly)
  return j.tube(color, path, 0, belly)
}

// A limb with bands of a second colour round it, each from one place along the limb to another (0 to 1).
function banded(j: Joint, color: string, path: Knot[], band: string, bands: [number, number][], belly?: string, fat = 1.13) {
  const line = limb(j, color, path, belly)
  const at = (u: number, wide: number): Knot => {
    const { x, y, z } = line.getPoint(u), q = u * (path.length - 1), k = min(floor(q), path.length - 2)
    const a = path[k]!, b = path[k + 1]!
    return [x, y, z, lerp(a[3], b[3], q - k) * wide, lerp(a[4] ?? a[3], b[4] ?? b[3], q - k) * wide]
  }
  for (const [a, b] of bands) j.tube(band, [at(a, .96), at(lerp(a, b, .2), fat), at(lerp(a, b, .8), fat), at(b, .96)], 0, undefined, 3)
  return line
}

// An eye with a pale iris: as sculpt.ts `eye`, but its pupil stands clear of the iris, so its edge stays whole with few facets.
function orb(j: Joint, x: number, y: number, z: number, r: number, iris: string, bar = false) {
  j.oval(p.pupil, x, y, z, r * 1.12, r * 1.08, r * .64)
  j.oval(iris, x, y, z + .23 * r, r * .95, r * .94, r * .58, 0, 1)
  j.oval(p.pupil, x + .06 * r, y, z + (bar ? .72 : .62) * r, r * (bar ? .76 : .7), r * (bar ? .3 : .73), r * (bar ? .3 : .42), 0, 1)
  j.oval(p.foam, x - .22 * r, y + .24 * r, z + 1.02 * r, r * .2, r * .16, r * .08, .28, 1)
}

// Up on its plates with both clubs folded under its chin, and eyes on stalks that look two ways at once.
export function mantisShrimp({ body: j, moves }: Rig) {
  const coat = p.glass, edge = p.heat, under = p.lemon
  const rear = j.joint(-6, -6)
  for (let i = 6; i >= 0; i--) {
    const x = -4 - i * 7.4, y = -2.6 * sin(i * .5), tall = 11.6 - i * .25
    rear.oval(edge, x - 2.6, y, 0, 5, tall, 14 - i * .4, .05)
    rear.oval(i % 2 ? '#5fae95' : coat, x, y, 0, 5.8, tall + .5, 14.4 - i * .4, .05, 0, under)
    if (i > 0 && i < 6) rear.tube(p.pink, [[x, y - 8, 9, 2.2], [x - 3, y - 15, 11, 2.6, 1.4], [x - 6, y - 20, 11, .2]])
  }
  const fan = rear.joint(-52, -1)
  fan.oval(coat, -3, 0, 0, 9, 9, 11, 0, 0, under)
  for (let i = 0; i < 5; i++) {
    const a = PI + (i - 2) * .5, long = 25 - abs(i - 2) * 2
    fan.tube(i % 2 ? edge : p.lure, [[2 * cos(a), 5 * sin(a), 0, 3], [long * .6 * cos(a), long * .6 * sin(a), (i - 2) * 2, 4.4, 1.8], [long * cos(a), long * sin(a), (i - 2) * 3, .2]])
  }
  // The front third rears up.
  const chest = j.joint(-4, -4)
  banded(chest, coat, [[-16, -7, 0, .5], [-9, -4, 0, 10, 12], [0, 2, 0, 12, 14], [9, 12, 0, 12, 13], [16, 23, 0, 9, 10], [19, 30, 0, 4, 5], [20, 33, 0, .3]], edge, [[.25, .32], [.42, .49]], under, 1.12)
  for (const s of [-1, 1]) {
    const stalk = chest.joint(18, 27, s * 5)
    const x = s > 0 ? -5 : 13, y = s > 0 ? 17 : 14
    limb(stalk, coat, [[0, 0, 0, 2.8], [x * .3, y * .5, s * 3, 2.3], [x, y - 4, s * 5, 2.4]])
    orb(stalk, x, y, s * 6 + 1, 6.6, p.lure, true)
    chest.tube(p.lure, [[18, 25, s * 4, 1.6], [29, 25, s * 7, 1.3], [35, 17, s * 9, .1]])
    moves.push(({ t, coil, recoil }) => {
      stalk.rotation.z = .2 * sin(t * 1.4 + s * 1.3) - .2 * coil + (s > 0 ? .7 : .4) * recoil
    })
  }
  for (let i = 0; i < 3; i++) {
    const leg = chest.joint(-4 + i * 5, -3 + i * 4, 9)
    limb(leg, p.pink, [[0, 0, 0, 2.4], [4 + i * 2, -10, 3, 2], [2 + i * 3, -20 - i * 2, 3, .2]])
    moves.push(({ t, strike, sink }) => { leg.rotation.z = .12 * sin(t * 2.4 + i * 1.6) + .3 * strike - .5 * sink })
  }
  for (const s of [-1, 1]) {
    const arm = chest.joint(12, 7, s * 9)
    limb(arm, coat, [[0, 0, 0, 5], [12, -11, s * 2, 5], [27, -14, s * 3, 4.4]], under)
    // A boxer's glove on a thin forearm, held up in front of the chest.
    const club = arm.joint(27, -14, s * 3)
    club.oval(edge, 0, -.6, 0, 4.8, 4.6, 4.8, 0, 0, under)
    club.tube(edge, [[0, -1, 0, 3.8], [1, 8, 0, 2.8], [0, 18, 0, 3.4]], 0, under)
    club.oval(p.red, 0, 22, 0, 8, 9.4, 8, 0, 0, '#8f2338')
    club.oval(p.heat, 5.4, 24, 2.6, 3.2, 4.4, 4.4)
    // What the blow leaves in the water behind it.
    const flash = arm.joint(27, -14, s * 3)
    // It stops short of the club, which is what must be seen.
    for (let k = 0; k < (s > 0 ? 2 : 1); k++) {
      const path: Knot[] = [], r = 32 - k * 9
      for (let q = 0; q <= 6; q++) path.push([r * cos(1.22 - q * .125), r * sin(1.22 - q * .125), 0, .1 + 1.9 * sin(PI * (q / 6) ** 1.4)])
      flash.tube(k ? p.heat : p.foam, path, 1)
    }
    for (let k = 0; k < 6; k++) flash.oval(p.foam, 48 + 5 * cos(k * 2.4), -2 + 10 * sin(k * 2.4), 2, 2.8 - k * .25, 2.8 - k * .25, 2, 0, 1)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      // The near club lands first and the far one after it.
      const hit = T.MathUtils.smoothstep(strike, s > 0 ? .1 : .45, s > 0 ? .55 : .95)
      const pop = Math.max(0, T.MathUtils.smoothstep(strike, s > 0 ? .74 : .82, s > 0 ? .9 : 1))
      arm.rotation.z = (s > 0 ? -.12 : .22) + .05 * sin(t * 2.1 + s) - .3 * coil * (1 - hit) + (s > 0 ? .5 : .3) * hit + .3 * recoil - .5 * sink
      arm.scale.x = 1 - .15 * coil + .25 * hit
      club.rotation.z = (s > 0 ? .12 : -.1) + .06 * sin(t * 2.1 + s + 1) + .3 * coil * (1 - hit) - (s > 0 ? 1.7 : 1.5) * hit + .25 * recoil - .8 * sink
      club.scale.setScalar(1 + .28 * hit)
      flash.visible = pop > 0
      flash.scale.setScalar(pop)
      flash.rotation.z = -.1
    })
  }
  moves.push(({ t, breath, coil, strike, recoil, sink }) => {
    chest.rotation.z = .05 * breath + .2 * coil - .1 * strike + .22 * recoil - .5 * sink
    rear.rotation.z = .03 * breath + .14 * coil - .1 * recoil + .3 * sink
    fan.rotation.z = .1 * sin(t * 1.6) + .3 * coil - .3 * strike + .7 * recoil
    fan.scale.y = 1 + .06 * sin(t * 1.6) + .25 * coil
    j.rotation.z += .04 - .1 * recoil
    // Its tail lies far back from us: the whole of it comes forward, before the ink behind it (sculpt.ts `outlineHull`).
    j.position.z = 14
  })
}
