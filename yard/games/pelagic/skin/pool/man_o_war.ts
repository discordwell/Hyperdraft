// The Man o' War (Physalia physalis), Act 1's four animals that live as one, and each is a figure of its own: the sail looks
// where they go, the mouth eats, the sting hurts and the brood is the next of them. One family of glass, blue and rose, told
// apart in the dark by their shapes: a crested boat, a trumpet, a spring with a barb, a bunch of grapes. The last three hang
// from the first, each by a stalk that leaves its picture at the top.
import * as T from 'three'
import { p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import { strikesWith } from '../reach.ts'
import type { Joint, Knot, V } from '../sculpt.ts'
import { flesh, limber, plump, type Told } from './hunters_blue.ts'
import type { Made } from './make.ts'

const { sin, cos, max, min, abs, PI } = Math
const { lerp, clamp, smoothstep: ease } = T.MathUtils
const GLASS = '#8db4f0', DEEP = '#4453c8', NIGHT = '#28318c', ROSE = '#ef6ba6', PINK = '#ffb3cf', LILAC = '#c3a8f2', CREAM = '#fff0c2'
/** The foam where she lies in the water: skin/foot.ts leaves it white. */
export const FOAM = '#f1fff4'
/** The colours of the sail, and what they are there. */
export const PLEATS = [[ROSE, '#b84a80'], ['#d9529a', '#94376b'], [PINK, '#e58bb0']] as const

/** Its lids shut on it: a clear eye with a dark middle, as large as `r`, that looks where it is told. */
function look(j: Joint, r: number, skin: string, iris: string, near = true) {
  const ball = j.joint(), lid = j.joint()
  for (const part of [j, ball, lid]) { part.detail = near; part.smooth = true }
  j.oval(NIGHT, 0, 0, 0, r * 1.13, r * 1.1, r * .6)
  j.oval('#fbf7e6', 0, 0, r * .16, r, r * .97, r * .6, 0, 1)
  ball.oval(iris, 0, 0, 0, r * .68, r * .7, r * .12, 0, 1)
  ball.oval(p.pupil, 0, 0, r * .1, r * .46, r * .52, r * .1, 0, 1)
  ball.oval(p.foam, -r * .2, r * .24, r * .22, r * .18, r * .15, r * .05, .2, 1)
  lid.oval(skin, 0, 0, r * .12, r * 1.18, r * .72, r * .74)
  lid.tube(NIGHT, plump([[-r * 1.06, -r * .3, r * .3, r * .04], [-r * .6, -r * .58, r * .66, r * .1], [0, -r * .7, r * .82, r * .13], [r * .6, -r * .58, r * .66, r * .1], [r * 1.06, -r * .3, r * .3, r * .04]], 8), 0, undefined, 1)
  return (open: number, x: number, y: number, slant = 0) => {
    ball.position.set(x * r, y * r, r * .68)
    ball.visible = open > .05
    ball.scale.setScalar(ball.visible ? 1 : .01)
    lid.position.y = lerp(r * .1, r * 1.36, clamp(open, 0, 1))
    lid.scale.y = lerp(1.6, .75, ease(open, 0, .8))
    lid.rotation.z = slant
  }
}

function sail({ body, moves }: Rig) {
  const boat = body.joint()
  boat.detail = true
  // The bladder, drawn up to a point at the bow, and what she is made of underneath.
  const hull: Knot[] = [[136, 37, 0, .1], [129, 33, 0, 5, 5], [112, 20, 0, 14, 13], [90, 8, 0, 27, 24], [66, 0, 0, 40, 34], [34, -4, 0, 50, 43], [-10, -4, 0, 52, 45], [-52, 0, 0, 43, 37], [-84, 8, 0, 27, 24], [-108, 20, 0, 13, 12], [-126, 32, 0, 5, 5], [-134, 38, 0, .1]]
  flesh(boat, GLASS, hull, DEEP, 28)
  flesh(boat, '#b8d5fb', [[74, 26, 17, .4], [46, 33, 22, 4], [8, 38, 25, 5.8], [-32, 37, 22, 4], [-60, 30, 17, .4]], undefined, 10)
  const line = new T.CatmullRomCurve3(hull.map(([x, y]) => new T.Vector3(x, y, 0))), tall = (u: number) => sin(PI * clamp(u, 0, 1)) ** .62
  // The sail: pleats side by side, each its own time behind the last.
  const N = 15
  const pleats = Array.from({ length: N }, (_, i) => {
    const u = i / (N - 1), at = line.getPoint(lerp(.14, .86, u)), h = 26 + 56 * tall(u * .92 + .02), r = 50 * tall(lerp(.12, .88, u)) + 2, j = boat.joint(at.x, at.y + r - 11, i % 2 ? 1.6 : -1.6)
    j.detail = true
    j.userData['flat'] = -30
    const lean = lerp(.26, -.5, u), way = (k: number, wide: number, deep: number): Knot => [h * k * sin(lean) * (1 + .25 * k), h * k * cos(lean), 0, wide, deep]
    j.tube(i % 2 ? ROSE : '#d9529a', plump([way(-.32, 8, 5), way(-.05, 11, 5), way(.3, 13, 5), way(.7, 14.4, 4), way(.9, 13, 3.4), way(1.02, 7, 2.4), way(1.07, .3, .3)], 12), 0, i % 2 ? PINK : LILAC, 1)
    j.tube(PINK, plump([way(.12, .4, .3), way(.45, 1.7, 1), way(.9, .4, .3)], 6).map(([x, y, , w, d]): Knot => [x, y, 4.6, w, d ?? w]), 1, undefined, 1)
    return { j, u }
  })
  // Her keel of young arms, and the three places the others hang from.
  const buds = Array.from({ length: 11 }, (_, i) => {
    const u = i / 10, x = lerp(66, -72, u), big = i % 4 === 1, j = boat.joint(x, -34 + 16 * abs(u - .5), 8 + 6 * sin(i * 2.2)), far = big ? 34 : 20 + 6 * sin(i * 3.1)
    j.detail = true
    j.userData['flat'] = -30
    flesh(j, big ? '#6a72e0' : i % 2 ? DEEP : NIGHT, [[0, 8, 0, 8], [0, -4, 0, big ? 11 : 9], [1, -far * .6, 0, big ? 10 : 7], [2, -far, 0, big ? 8 : 4], [2, -far - 3, 0, .1]], GLASS, 9)
    return { j, i }
  })
  // Where she lies in the water: one ring of foam about her, and beyond it what is left of the last.
  const rings = [[[0, 2 * PI]], [[.3, 1.5], [2.1, 3.3], [3.9, 4.7], [5, 6.1]]].map((arcs, n) => {
    const j = body.joint(0, -4, 0), wide = n ? 158 : 130, deep = n ? 74 : 52
    j.detail = true
    for (const [from, to] of arcs) j.tube(FOAM, Array.from({ length: n ? 13 : 49 }, (_, i): Knot => {
      const k = i / (n ? 12 : 48), a = lerp(from!, to!, k), r = 1 + .025 * sin(a * 7 + n), end = n ? sin(PI * k) : 1
      return [wide * r * cos(a), 1.8 * sin(a * 9), deep * r * sin(a), max(.1, (n ? 2 : 2.4 + .9 * sin(a * 4 + 1)) * end)]
    }), 1, undefined, 1)
    return j
  })
  const eye = look(boat.joint(58, 6, 31), 17.5, '#a9c6f6', '#ffcf4a')
  moves.push(({ t, breath, strike, coil, recoil, leave, ...m }: Told) => {
    // As she lies down (goes.ts `sleeps`) she is not told to sink all the way, and her sail falls together.
    const sink = min(1, m.sink * 2.4), live = 1 - sink, swell = sin(t * 1.25) * live, calm = 1 - max(strike, coil, recoil, sink)
    boat.rotation.set(.1 * sin(t * .9) * live + .12 * recoil, .22 - .12 * strike, .05 * sin(t * 1.25 - .8) * live + .26 * coil - .62 * strike + .34 * recoil + .22 * sink)
    boat.scale.set(1 + .02 * breath - .05 * coil + .06 * strike, 1 + .03 * breath + .07 * coil - .1 * recoil - .34 * sink, 1)
    boat.position.set(18 * strike - 16 * coil - 10 * recoil, 3.6 * swell + 8 * coil - 12 * strike - 16 * sink, 0)
    pleats.forEach(({ j, u }) => {
      const wave = sin(t * 3 - u * 7), gust = ease(strike, 0, .7)
      j.rotation.set((.36 * sin(t * 2.2 - u * 9) + .12) * live * (1 - .5 * coil) + 1.9 * sink * (.7 + .3 * sin(u * 9)), 0, .07 * wave * live + .16 * coil * (.5 - u) - (.5 + .3 * u) * gust + (.9 - .4 * u) * recoil * (1 - .2 * wave) + .5 * sink * (u - .4))
      j.scale.set(1 + .1 * coil, 1 + .02 * wave + .2 * coil + .1 * strike - .16 * recoil - .2 * sink, 1)
    })
    buds.forEach(({ j, i }) => { j.rotation.z = .16 * sin(t * 1.7 + i * 1.1) * live - boat.rotation.z * .6 - .4 * strike + .3 * recoil })
    rings.forEach((j, n) => {
      const k = 1 + .025 * sin(t * 1.25 - n) + (.1 + .1 * n) * strike + .06 * recoil
      j.rotation.set(.3, 0, .02 * sin(t * .8 + n))
      j.scale.set(k, 1 + strike, k)
    })
    // She looks down her nose.
    eye(clamp(.56 + .4 * coil + .44 * strike - 1.4 * recoil - 1.2 * sink - ease(sin(t * .77), .985, 1) * calm, 0, 1), .22 + .08 * sin(t * .4), -.14, -.24 - .2 * max(coil, strike))
    body.rotation.set(0, 0, 0)
    body.position.set(20 * strike - 40 * leave, -20 * sink, 0)
  })
}

/** The stalk one hangs by: from the sail, over the picture's edge, to where its own body begins, `long` under it. */
const TOP = 118
function stalk(j: Joint, color: string, long: number, r = 7) {
  const stem = j.joint(0, TOP), hold = limber(stem, long, 18)
  stem.detail = true
  flesh(stem, color, [[0, 0, 0, r * .8], [-long * .3, 0, 0, r * .72], [-long * .7, 0, 0, r * .9], [-long * .92, 0, 0, r * 1.4], [-long, 0, 0, r * 1.2]], GLASS, 12)
  for (const k of [.24, .52, .78]) stem.oval(LILAC, -long * k, 0, 0, 3.4, r * 1.24, r * 1.24)
  return { stem, hold }
}

function mouth({ body, moves }: Rig) {
  const { hold } = stalk(body, '#7a7ce6', 74), gut = body.joint(), long = 104, lie = limber(gut, long, 26)
  gut.detail = true
  // A bag that narrows to a neck, and widens to a trumpet.
  flesh(gut, '#d94c90', [[8, 0, 0, 7], [-6, 0, 0, 16], [-26, 0, 0, 25], [-46, 0, 0, 23], [-66, 0, 0, 16], [-84, 0, 0, 19], [-long, 0, 0, 30], [-long - 4, 0, 0, 30]], '#ff9f9a', 22)
  for (const s of [-1, 0, 1]) gut.tube(PINK, plump([[-4, s * 8, 14 - abs(s) * 2, .3], [-26, s * 14, 22 - abs(s) * 4, 1.7], [-48, s * 13, 20 - abs(s) * 4, 1.6], [-68, s * 9, 13, .3]], 8), 1, undefined, 1)
  const face = body.joint()
  face.detail = true
  face.oval('#5a1549', 0, 0, 0, 9, 29, 29)
  face.oval('#33102f', 5, 0, 0, 6, 17, 17, 0, 1)
  const M = 10
  const lips = Array.from({ length: M }, (_, i) => {
    const a = i * 2 * PI / M + .3, turned = face.joint(), j = turned.joint(-2, 27)
    turned.rotation.x = a
    j.detail = true
    flesh(j, i % 2 ? '#ff7f9d' : '#f2679a', [[-12, -1, 0, 8, 10], [2, 2, 0, 9, 11], [14, 5, 0, 8, 10.4], [23, 11, 0, 5.4, 7], [27, 15, 0, .4]], CREAM, 9)
    // What it bites with.
    j.tube(CREAM, [[4, -5, 0, 4.4], [9, -13, 0, 3], [15, -19, 0, .1]], 0, undefined, 3)
    return { j, a }
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }: Told) => {
    const live = 1 - sink, slow = t * 1.3, gulp = (t * .45) % 1
    hold.turn(0, 0, u => PI / 2 + (.12 * sin(slow - u) + .1) * live * u - .4 * strike * u + .3 * coil * u + .4 * recoil * u, {})
    const [x, y] = hold.at(74), from = [x, y + TOP - 4] as const
    // It hangs, and turns up its end to her.
    lie.turn(from[0], from[1], u => PI / 2 + (.1 + 1.1 * u) * live + .1 * sin(slow - 1 - u * 2) * live + strike * (.7 - .4 * u) - coil * (.7 - 1.5 * u) - recoil * (.6 + .5 * u) - .1 * sink * u,
      { yaw: u => -.5 * u * live, taut: 1 + .34 * strike - .16 * coil, swell: u => 1 + .03 * breath + .16 * live * (1 - strike) * Math.exp(-(((u - gulp * 1.3 + .15) / .13) ** 2)) + .2 * coil * sin(PI * clamp(u * 1.4, 0, 1)) - .12 * strike })
    face.position.set(...lie.at(long + 2))
    face.rotation.set(0, -.5 * live, lie.ahead(long) + PI, 'ZYX')
    const open = clamp(.36 + .08 * sin(t * 1.1) * live - .7 * coil + .8 * strike + .3 * recoil - .2 * sink, -.5, 1.3), chew = .1 * sin(t * 4.2) * live * (1 - strike)
    for (const { j, a } of lips) j.rotation.z = lerp(-.75, .62, open) + chew * cos(a * 2) + .12 * sin(t * 2 + a * 3) * live
    face.scale.setScalar(1.06 + .16 * strike - .06 * coil)
    body.position.set(10 * strike - 6 * coil - 14 * recoil - 40 * leave, 2 * breath * live - 10 * sink, 0)
    body.rotation.z = 0
  })
}

function sting({ body, moves }: Rig) {
  const { hold } = stalk(body, '#5f68dc', 50), spring = body.joint(), coilOf = spring.joint(), TURNS = 3.6, high = 116
  coilOf.detail = true
  const round = (u: number) => lerp(23, 31, sin(PI * u)) * ease(u, -.05, .07) * lerp(1, .4, ease(u, .86, 1))
  const on = (u: number, out = 0): [number, number, number] => { const a = u * TURNS * 2 * PI, r = round(u) + out; return [r * sin(a), -high * u, r * cos(a)] }
  coilOf.tube('#3a4ad0', Array.from({ length: 100 }, (_, i): Knot => { const u = i / 99, r = lerp(7, 10, sin(PI * u)); return [...on(u), r, r] }), 0, '#7f9cf4', 1)
  // The beads on it are what burns.
  coilOf.detail = false
  coilOf.smooth = true
  for (let i = 1; i < 30; i++) { const u = i / 30, [x, y, z] = on(u, 5.4); coilOf.oval(i % 2 ? '#a7e3ff' : '#ff8fbd', x, y - 1.6, z, 6, 6, 6, 0, 1) }
  // Let go, all of the spring runs out into one long line, and the harpoon is at its end.
  const barb = spring.joint(), LONG = 230, HEAD = 86, lit = Array.from({ length: 20 }, (_, i) => 10 + i * 7)
  strikesWith(body, {
    rest: spring, long: LONG, root: 12, end: HEAD, broad: 1, beads: lit,
    line: () => {
      const { x: sx, y: sy } = coilOf.scale, turn = coilOf.rotation.y, tip = barb.position, a = barb.rotation.z
      const coil = Array.from({ length: 34 }, (_, i): V => { const [x, y, z] = on(i / 33); return [sx * (x * cos(turn) + z * sin(turn)), y * sy, sx * (z * cos(turn) - x * sin(turn))] })
      return [...coil, ...[-10, -30, -50, -72].map((y): V => [tip.x - y * sin(a), tip.y + y * cos(a), 0])]
    },
    draw(skin, beads) {
      const from = LONG - HEAD
      skin.detail = beads.detail = false
      skin.tube('#3a4ad0', Array.from({ length: 41 }, (_, i): Knot => { const s = i / 40 * (from + 26), r = s < from ? lerp(9.4, 7, s / from) : lerp(7, 9.6, sin(PI * (s - from) / 26)); return [-s, 0, 0, r, r] }), 0, '#7f9cf4', 1)
      skin.tube(CREAM, [[-from - 20, 0, 0, 8.4, 6], [-from - 40, 0, 0, 7.4, 5], [-from - 62, 0, 0, 4, 3], [-LONG, 0, 0, .1]], 0, '#ffd48c', 6)
      for (const s of [1, -1]) skin.tube(CREAM, [[-from - 46, s * 4, 0, 4.4], [-from - 37, s * 14, 0, 3.2], [-from - 23, s * 21, 0, .1]], 0, '#ffd48c', 5)
      lit.forEach((s, i) => beads.oval(i % 2 ? '#a7e3ff' : '#ff8fbd', -s, i % 2 ? 2 : -2, 5.4, 4.6, 4.6, 4.6, 0, 1))
    },
  })
  barb.detail = true
  flesh(barb, '#3a4ad0', [[0, 16, 0, 5], [0, 0, 0, 8.4], [0, -12, 0, 10], [0, -22, 0, 7]], '#7f9cf4', 8)
  barb.tube(CREAM, [[0, -16, 0, 8.4, 6], [0, -34, 0, 7.4, 5], [0, -54, 0, 4, 3], [0, -72, 0, .1]], 0, '#ffd48c', 4)
  for (const s of [1, -1]) barb.tube(CREAM, [[s * 4, -40, 0, 4.4], [s * 14, -31, 0, 3.2], [s * 21, -17, 0, .1]], 0, '#ffd48c', 4)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }: Told) => {
    const live = 1 - sink, slow = t * 1.4
    hold.turn(0, 0, u => PI / 2 + .1 * sin(slow - u) * live * u, {})
    const [x, y] = hold.at(50)
    spring.position.set(x, y + TOP + 2, 0)
    // Drawn up tight, let go at her, and slack.
    const long = .92 + .05 * sin(slow) * live + .02 * breath - .42 * coil + .62 * strike - .24 * recoil + .16 * sink, wide = 1 + .2 * coil - .3 * strike + .14 * recoil - .18 * sink
    coilOf.scale.set(wide, long, wide)
    coilOf.rotation.y = .5 * sin(t * .8) * live + 1.4 * coil - 1.2 * strike
    spring.rotation.z = .07 * sin(slow - .8) * live - .3 * coil + 1.02 * strike - .55 * recoil
    const [bx, by] = on(1)
    barb.position.set(bx * wide * cos(coilOf.rotation.y), by * long - 10, 0)
    barb.rotation.z = (.62 + .14 * sin(slow - 1.5)) * live * (1 - strike) + .5 * coil - .7 * recoil
    barb.scale.setScalar(1 + .12 * strike)
    body.position.set(8 * strike - 12 * recoil - 40 * leave, 2 * breath * live - 8 * sink, 0)
  })
}

function brood({ body, moves }: Rig) {
  const { hold } = stalk(body, '#6f74e0', 44), bunch = body.joint()
  // From the top of the bunch down: across, down, near, how large.
  const all = [[-20, -14, -10, 18], [21, -12, -8, 18], [0, -20, 12, 21], [-34, -44, 0, 20], [33, -42, 2, 21], [-8, -50, 20, 23], [16, -72, 16, 21], [-26, -78, 10, 21], [4, -98, 14, 20], [30, -94, -4, 16], [-12, -122, 8, 17], [10, -138, 4, 13]] as const
  const coats = [['#bdf0e2', '#6fc9cf'], ['#ffdcc0', '#f59fae'], ['#d7ccff', '#8d8be6']] as const
  for (let i = 0; i < all.length; i++) { const [x, y, z] = all[i]!; bunch.tube(DEEP, [[0, 6, -4, 5], [x * .4, y * .5, z * .3 - 6, 4], [x, y, z - 6, 4]], 0, undefined, 3) }
  const young = all.map(([x, y, z, r], i) => {
    const j = bunch.joint(x, y, z), [coat, under] = coats[i % 3]!
    j.detail = false
    j.smooth = true
    j.oval(coat, 0, 0, 0, r, r * 1.04, r * .96, 0, 0, under)
    // The hem of the bell it will be, and what hangs out of it.
    j.smooth = false
    for (let k = 0; k < 5; k++) { const a = -PI / 2 + (k - 2) * .42; j.oval(under, r * .9 * cos(a), r * .94 * sin(a), r * .24, r * .2, r * .24, r * .2) }
    const seen = z > -5
    return { j, x, y, z, i, eye: seen ? look(j.joint(r * .22, r * .1, r * .72), r * .44, coat, i % 3 === 1 ? '#ff8f6a' : '#5fd0c8', false) : null }
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }: Told) => {
    const live = 1 - sink, slow = t * 1.2
    hold.turn(0, 0, u => PI / 2 + .1 * sin(slow - u) * live * u, {})
    const [x, y] = hold.at(44)
    bunch.position.set(x, y + TOP + 2, 0)
    bunch.rotation.z = .08 * sin(slow - .8) * live - .26 * coil + .4 * strike - .4 * recoil
    bunch.scale.set(1 + .02 * breath + .08 * coil - .06 * sink, 1 + .02 * breath - .1 * coil + .05 * strike, 1)
    for (const { j, x: u, y: v, z, i, eye } of young) {
      const own = t * 2.1 + i * 1.7, shy = .05 * sin(own) * live, out = i % 3 === 2 ? strike : strike * .4
      // Every third one is let fly.
      j.position.set(u * (1 - .1 * coil + .12 * recoil) + 1.4 * sin(own * .8) * live + out * (70 + 5 * i) + 5 * coil * sin(t * 40 + i), v * (1 - .05 * coil) + out * (30 + 2.4 * v / 10) - 6 * sink * (i % 4), z + 10 * out)
      j.scale.set(1 + shy + .1 * coil - .1 * recoil - .16 * sink, 1 - shy + .1 * coil - .1 * recoil - .2 * sink, 1)
      j.rotation.z = -bunch.rotation.z * .7 + .16 * sin(own * .6) * live + (i % 2 ? .3 : -.3) * recoil
      const blink = ease(sin(t * (.6 + .07 * i) + i * 2.3), .97, .99)
      eye?.(clamp(1 + .1 * coil - blink - 1.4 * recoil - 1.3 * sink, 0, 1), .26 + .1 * sin(t * .5 + i), .04 + .14 * sin(t * .43 + i * 2), 0)
    }
    body.position.set(6 * strike - 12 * recoil - 40 * leave, 2 * breath * live - 8 * sink, 0)
  })
}

export const manOWar = {
  war_sail: { home: 'blue', make: sail },
  war_mouth: { home: 'blue', make: mouth },
  war_sting: { home: 'blue', make: sting },
  war_brood: { home: 'blue', make: brood },
} satisfies Record<string, Made>
