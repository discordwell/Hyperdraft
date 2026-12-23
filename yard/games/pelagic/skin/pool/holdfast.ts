// Mother Holdfast, the seven-arm octopus (Haliphron atlanticus): a female, four metres of soft wine-red skin with a deep web
// between arms as thick as a leg, and the big yellow jelly she eats held against her. She has eight arms like any octopus:
// five that are free, one shut round Whisk, and two round the jelly. What she takes hold of Maren with is gone from her body
// here and is drawn across the water by the page (client/board/skin-holdfast.ts), so her arms can be counted.
import * as T from 'three'
import { suckers } from '../cephalopods.ts'
import { hers, p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import { eye, type Joint, type Knot } from '../sculpt.ts'
import type { Made } from './make.ts'

/** Her colours, which her arms have wherever they are drawn. */
export const HOLD = { hide: '#96384f', deep: '#5f2041', warm: '#e39a80', cup: '#f6d2b4', rim: '#a94a52' } as const
/** The jelly's. */
export const YOLK = { bell: '#ffe9a4', vein: '#fff8da', yolk: '#ffa928', heart: '#d9660f', sting: '#ffd25e' } as const

const { sin, cos, PI, min, max } = Math
const { lerp } = T.MathUtils

// Out of sight, and out of the measure that gives a figure its size: that one counts what is hidden, but not a point.
function show(j: Joint, on: boolean) {
  j.visible = on
  j.scale.setScalar(on ? 1 : 0)
}

/**
 * An arm on a joint of its own at its root, its cups in one row along the side it holds with. `flat`: how near all of it
 * counts in a flat drawing (profile.ts), for one that comes out from under her head and ends before it.
 */
function limb(j: Joint, path: readonly Knot[], side: number, flat?: number) {
  const [x, y, z] = path[0]!, arm = j.joint(x, y, z)
  if (flat !== undefined) arm.userData['flat'] = flat
  const knots = path.map(([a, b, c, ...r]): Knot => [a - x, b - y, c - z, ...r])
  const line = arm.tube(HOLD.hide, knots, 0, HOLD.warm, 7)
  const count = Math.floor(line.getLength() / (j.detail ? 5.4 : 8))
  for (let i = 1; i < count; i++) {
    const u = line.getUtoTmapping((i + .4) / count, 0), at = line.getPoint(u), dir = line.getTangent(u)
    const q = u * (knots.length - 1), k = min(knots.length - 2, Math.floor(q))
    const r = lerp(knots[k]![3], knots[k + 1]![3], q - k)
    if (r < .9) continue
    at.addScaledVector(new T.Vector3(dir.y, -dir.x, 0).normalize(), r * .6 * side)
    const tilt = Math.atan2(dir.y, dir.x), size = min(2.5, r * .44)
    arm.oval(HOLD.cup, at.x, at.y, at.z + r * .72, size, size * .8, size * .45, tilt)
    if (j.detail) arm.oval(HOLD.rim, at.x, at.y, at.z + r * .72 + size * .36, size * .5, size * .38, size * .16, tilt)
  }
  return arm
}

/** The egg-yolk jelly: a wide pale bell with a yolk in the middle of it, bitten into, and the stings still round its edge. */
export function yolk(j: Joint, r = 20) {
  const k = r / 20
  const bell = j.joint()
  bell.scale.setScalar(k)
  // Its frill, one short thread after another all the way round.
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * PI * 2, long = 25 + 5 * sin(i * 2.6)
    bell.tube(i % 2 ? YOLK.sting : YOLK.bell, [[17 * cos(a), 17 * sin(a), -3, 1.5], [22 * cos(a + .05), 22 * sin(a + .05), -3, 1.1], [long * cos(a + .16), long * sin(a + .16), -3, .1]], 1)
  }
  bell.oval(YOLK.bell, 0, 0, 0, 20, 20, 7, 0, 1)
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * PI * 2 + .1
    bell.tube(YOLK.vein, [[11 * cos(a), 11 * sin(a), 6.4, .1], [15 * cos(a), 15 * sin(a), 5.4, .85], [19 * cos(a), 19 * sin(a), 2.6, .2]], 1)
  }
  bell.oval(YOLK.yolk, -.6, .4, 5.4, 11.4, 11, 5.4, 0, 1)
  bell.oval('#ffd873', -4, 4.4, 9.8, 3.6, 2.7, 1.6, .6, 1)
  // What she has had of it already.
  for (const [x, y, s] of [[7.4, -5.6, 4.4], [2.6, -8.6, 3.4], [10.2, -.4, 3.2]] as const) bell.oval(YOLK.heart, x, y, 9, s, s, 2.2, 0, 1)
  return bell
}

/** Under her head and over her web, in a flat drawing. */
const UNDER = 16

/** Which way each of her arms leaves the web, in degrees from straight ahead, and how near to us. */
const SHOULDERS: readonly (readonly [number, number])[] = [[-14, 6], [-44, 10], [-74, 8], [-104, 4], [-134, 0], [6, 0], [-60, 14], [-28, 12]]

/** Where Whisk is, and how the arm goes round him: `front` for the half of the turn that passes before him. */
const HIS = { x: 60, y: 24, r: 13.5, turns: .75 } as const
const LAST = HIS.turns * 2 * PI
const turnOf = (a: number): [number, number, number] => [HIS.x + HIS.r * 1.15 * sin(a), HIS.y - 9.5 + 4 * (a + PI / 2), 25 + HIS.r * cos(a)]

function holdfast({ body, moves }: Rig) {
  const { hide, deep, warm } = HOLD
  // The web: one soft bell between her arms, dark where it is seen from the inside.
  const web = body.joint(4, -10, -9)
  web.detail = true
  web.oval('#7d2c49', 0, -4, 0, 45, 25, 15, 0, 0, deep)
  web.oval('#7d2c49', 1, -14, 1, 36, 22, 14, 0, 0, deep)

  // Her free arms, the front one first: that is the order she takes hold with them in.
  const free = [
    limb(body, [[24, -4, 2, 8.4], [47, -7, 4, 7.2], [70, -17, 6, 5.8], [89, -15, 6, 4.1], [95, -5, 6, 2.7], [88, 1, 6, 1.5], [83, -3, 6, .1]], 1),
    limb(body, [[20, -12, -2, 8.6], [44, -30, -2, 7.4], [62, -48, 0, 5.8], [80, -52, 0, 4.1], [88, -43, 0, 2.7], [82, -36, 0, 1.4], [77, -40, 0, .1]], 1),
    limb(body, [[2, -14, -6, 8.6], [3, -40, -6, 7.2], [12, -62, -4, 5.6], [28, -71, -4, 4], [40, -64, -4, 2.6], [36, -56, -4, 1.3], [31, -59, -4, .1]], 1),
    limb(body, [[-12, -12, -6, 8.6], [-27, -36, -6, 7.2], [-44, -52, -4, 5.5], [-61, -52, -4, 3.8], [-66, -41, -4, 2.4], [-58, -37, -4, 1.2], [-54, -41, -4, .1]], -1),
    limb(body, [[-18, -4, -10, 8.4], [-43, -13, -10, 6.8], [-63, -26, -9, 5.2], [-80, -23, -9, 3.6], [-83, -12, -9, 2.3], [-75, -8, -9, 1.1], [-71, -12, -9, .1]], -1),
  ]

  // The thick beginning of each arm, where the web lets it go: what is left on her of one that is out in the water. The page
  // starts the arm it draws from there (`root0` to `root7`).
  const shoulders = SHOULDERS.map(([deg, z], i) => {
    const a = deg * PI / 180, out = (k: number): [number, number] => [6 + 47 * k * cos(a), -12 + 27 * k * sin(a)]
    const arm = body.joint()
    arm.detail = true
    arm.tube(hide, [[...out(.3), z - 6, 9.6], [...out(.72), z, 9.8], [...out(1), z + 1, 9], [...out(1.09), z + 1, 6.4], [...out(1.12), z + 1, .1]], 0, warm, 6)
    for (const k of [.66, .92]) {
      const [x, y] = out(k)
      arm.oval(HOLD.cup, x - 1.5, y - 5.6, z + 7.4, 2.7, 2.1, 1.3, a)
      arm.oval(HOLD.rim, x - 1.5, y - 5.6, z + 8.4, 1.3, .9, .5, a)
    }
    body.joint(...out(.94), z).name = 'root' + i
    return arm
  })

  // The mantle: a great soft bag that leans back, and breathes.
  const bag = body.joint(-8, 12, -4)
  // It is the largest smooth thing in the water: round at any size.
  bag.detail = true
  bag.oval(hide, -18, 22, 0, 41, 33, 31, -.62, 0, warm)
  bag.oval(hide, -4, 6, 4, 30, 25, 28, -.3)
  for (const [x, y, z, r] of [[-34, 40, 19, 3.2], [-22, 47, 18, 2.2], [-41, 28, 20, 2.4], [-24, 32, 28, 3.6], [-9, 35, 26, 2.3], [-32, 16, 25, 2.8], [-14, 20, 32, 1.9], [-46, 38, 9, 2]] as const) bag.oval(HOLD.rim, x, y, z, r * 1.25, r, 1.4, -.5)
  // The head, as wide as the mantle and soft all round, with the web beginning under it.
  body.oval(hide, 8, 4, 4, 28, 22, 25, .1)
  body.oval(hide, 6, -8, 6, 31, 15, 24, -.08, 0, warm)
  const siphon = body.joint(-14, -3, 24)
  siphon.tube(hide, [[5, 3, -8, 7], [-3, -1, -2, 6.4], [-10, -5, 1, 4.6], [-14, -7.4, 1.4, 4.8]], 0, warm)
  siphon.oval(deep, -14.4, -7.6, 1.6, 2.6, 4, 3.8, .5)

  // One large eye on the side of her we see, under a lid too heavy for it.
  const look = body.joint(20, 12, 21)
  look.detail = true
  look.oval(hide, -.4, .6, -.6, 15, 14, 8.6, .1)
  look.oval(deep, .4, -.4, 3.4, 11.2, 10.8, 6)
  eye(look, .6, -.8, 5, 9.6, '#f0b657')
  const lid = look.joint(0, 5, 5)
  lid.oval(hide, -.6, 1.6, .2, 12.6, 5.8, 9.4, .42)
  lid.tube(deep, [[-11.4, -6.6, 4.4, .2], [-6.4, -5.4, 8.2, .8], [-.4, -3, 9.6, 1], [6, .6, 8.4, .8], [10.8, 4, 4.6, .2]])
  const under = look.joint(0, -9, 5)
  under.oval(hide, .2, -2, 0, 11, 3.6, 6.6, .08)
  // The other eye looks away past the bridge of her head, and only its edge is seen.
  const far = body.joint(33, 14, 2)
  far.detail = true
  far.rotation.y = .95
  far.oval(hide, 0, 0, 0, 9, 9.6, 8.4)
  eye(far, .4, -.4, 4.6, 6.4, '#f0b657')
  far.oval(hide, 0, 4.2, 3.2, 8.4, 4.4, 7)

  // The arm that has Whisk: under him, once round him, and its end curled by her cheek.
  const keeps = body.joint()
  const round = (from: number, to: number, n: number): Knot[] => Array.from({ length: n + 1 }, (_, i): Knot => {
    const a = lerp(from, to, i / n)
    return [...turnOf(a), lerp(6.6, 3.4, (a + PI / 2) / (LAST + PI / 2))]
  })
  const tip: Knot[] = [[HIS.x - 20, HIS.y + 26, 27, 2.7], [HIS.x - 26, HIS.y + 31, 28, 1.6], [HIS.x - 31, HIS.y + 28, 28, .1]]
  limb(keeps, [[25, -2, 10, 8.6], [36, 3, 19, 7.6], ...round(-PI / 2, LAST, body.detail ? 28 : 16), ...tip], 1, UNDER)
  const maw = body.joint(HIS.x, HIS.y + 3, 25)
  maw.name = 'maw'
  // The half of that turn that is before him, once more, for the page to lay over him.
  const over = keeps.joint()
  over.userData['part'] = 'front'
  limb(over, round(-PI / 2, PI / 2, 10), 1)

  // The jelly, and the two arms that hug it to her.
  const lap = body.joint(27, -30, 30)
  body.joint(27, -30, 30).name = 'lap'
  const jelly = yolk(lap, 21)
  // What she has there in the end: the arm Maren has left her, whole from the end of it that was Maren's.
  const left = body.joint(30, -26, 30)
  left.userData['flat'] = 32
  suckers(left, [[17, 19, 0, 6.6], [9, 11, 2, 6.4], [-3, 4, 4, 5.8], [-13, -5, 4, 4.9], [-13, -17, 4, 3.8], [-2, -23, 4, 2.7], [8, -17, 4, 1.7], [4, -11, 4, .1]], left.detail ? 3.6 : 5, 1)
  left.oval(hers.pale, 18.2, 20.5, 0, 6.4, 3.9, 6, -.72)
  left.oval(hers.scar, 18.7, 21.1, 1, 4.4, 2.4, 5.4, -.72)
  const hugs = [
    { side: 1, path: [[-2, -10, 18, 8.6], [-9, -32, 28, 7.6], [4, -53, 38, 6.2], [25, -56, 46, 4.7], [36, -46, 48, 3.1], [31, -39, 49, 1.6], [27, -42, 49, .1]] },
    { side: -1, path: [[26, -6, 18, 8.4], [49, -12, 30, 7.2], [56, -31, 38, 5.6], [46, -45, 45, 4], [34, -36, 49, 2.6], [36, -28, 50, 1.3], [40, -30, 50, .1]] },
  ].map(({ side, path }) => {
    const arm = limb(body, path as Knot[], side, UNDER)
    // Its end lies over the jelly in a flat drawing too, which has it once more for that, a hair thicker so that it covers the first.
    if (!body.detail) limb(arm, path.slice(2).map(([x, y, z, r]): Knot => [x! - path[0]![0]!, y! - path[0]![1]!, z! - path[0]![2]!, r! + .6]), side)
    return arm
  })
  // The same three once they are empty: they come for Maren with the rest.
  const opened = [
    limb(body, [[22, 4, 10, 8.6], [44, 17, 14, 7.4], [66, 22, 16, 6], [84, 12, 16, 4.4], [92, 20, 16, 2.8], [86, 27, 16, 1.4], [82, 23, 16, .1]], 1, UNDER),
    limb(body, [[4, -12, 16, 8.6], [16, -36, 22, 7.4], [38, -50, 24, 6], [56, -44, 24, 4.3], [60, -33, 24, 2.8], [53, -29, 24, 1.3], [50, -33, 24, .1]], 1, UNDER),
    limb(body, [[26, -6, 16, 8.4], [50, -12, 20, 7.2], [72, -4, 22, 5.8], [90, -12, 22, 4.1], [98, -5, 22, 2.6], [92, 1, 22, 1.3], [88, -3, 22, .1]], 1, UNDER),
  ]
  const sway = (arm: Joint, i: number, { t, strike: a, recoil: h, coil: c, sink: s, breath: b }: Parameters<Rig['moves'][number]>[0], way: number) => {
    arm.rotation.z = way * (.07 * sin(1.3 * t + i * 1.9) + .16 * a - .3 * c + .42 * h + .5 * s) + .02 * b
    arm.scale.x = 1 + .16 * a - .12 * h
  }

  moves.push((m) => {
    const { t, breath: b, strike: a, recoil: h, coil: c, sink: s, leave, n = 0, then = n, turn = n >= 5 ? 1 : 0 } = m
    // Beaten, she is as she began, with something else in her arms (`n` under nothing).
    const after = n < 0, open = turn > .5
    // She hangs level, whatever the rest of the sea does: it is her arms that come.
    body.rotation.z = .02 * b - .1 * a + .1 * c + .26 * h - .5 * s + .07 * turn
    body.rotation.y = -.16 + .04 * b + .1 * a - .2 * h
    bag.rotation.z = .035 * b + .2 * a - .24 * h - .3 * turn * (1 - s) + .42 * s + (after ? .62 : 0)
    const swell = .07 * turn * (1 + .55 * sin(t * 2.6))
    bag.scale.set(1 + .03 * b - .08 * a + .12 * h + swell - .12 * s, 1 + .04 * b + .14 * a - .16 * h + swell - .2 * s, 1 + swell)
    siphon.scale.x = 1 + .2 * max(0, -b) + .3 * a
    // Sad before, wide open once her arms are empty, and shut at the end.
    const wide = max(turn, .5 * a, .8 * h)
    show(left, after)
    lid.position.y = 5 + 4.4 * wide * (1 - s) - 7.5 * s
    lid.scale.set(1 - .12 * wide * (1 - s), 1 - .42 * wide * (1 - s), 1 - .1 * wide * (1 - s))
    lid.rotation.z = -.3 * wide * (1 - s)
    under.position.y = -9 - 2 * wide * (1 - s) + 3 * s
    free.forEach((arm, i) => {
      show(arm, n < i + .5)
      sway(arm, i, m, i < 3 ? 1 : -1)
      if (after) arm.rotation.z += [-.3, -.12, 0, .1, .34][i]!
      // The next to take hold draws itself up for it.
      if (arm.visible && then > i + .5) arm.rotation.z += (i < 3 ? .2 : -.2) + .05 * sin(t * 4 + i)
    })
    shoulders.forEach((arm, i) => show(arm, i < 5 ? n >= i + .5 : open && n >= i + .5))
    show(keeps, !open)
    keeps.rotation.z = .025 * sin(1.1 * t) + .06 * a - .1 * h - .4 * s
    show(lap, !open)
    if (!open) lap.scale.setScalar(1 + .03 * sin(1.7 * t))
    jelly.rotation.z = .1 * sin(.6 * t)
    lap.position.y = -30 - 5 * s
    hugs.forEach((arm, i) => {
      show(arm, !open || after)
      arm.rotation.z = (i ? -1 : 1) * (.02 * sin(1.7 * t + i) - .05 * a)
    })
    opened.forEach((arm, i) => {
      show(arm, open && n < i + 5.5 && (i === 0 || !after))
      sway(arm, i + 5, m, 1)
      if (after) arm.rotation.z -= .5
    })
    web.scale.set(1 + .04 * b + .12 * a + .06 * turn, 1 + .05 * b - .1 * a, 1)
    body.position.x -= 40 * leave
    body.position.y -= 26 * leave
  })
}

function eggYolk({ body, moves }: Rig) {
  const bell = yolk(body, 20)
  moves.push(({ t, breath: b }) => {
    body.rotation.set(-.35, .3, .12 * sin(.7 * t))
    bell.scale.set(1 + .06 * b, 1 - .04 * b, 1)
  })
}

export const holding: Readonly<Record<'holdfast' | 'egg_yolk', Made>> = {
  holdfast: { home: 'sparks', make: holdfast },
  egg_yolk: { home: 'sparks', make: eggYolk },
}
