// Fish of the pool. Keys are the cards' keys with an underscore for a hyphen.
import * as T from 'three'
import type { Made } from './make.ts'
import { p, sequence } from '../palette.ts'
import type { Rig } from '../poses.ts'
import { eye, type XY } from '../sculpt.ts'

const { sin, cos, PI } = Math

/** A fin's outline drawn as one soft curve through its points. */
const soft = (points: XY[]) => new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x, y, 0)), true)
  .getPoints(points.length * 2).slice(0, -1).map((v): XY => [v.x, v.y])

// Mostly mouth. The jaw hangs open like a trap and shuts on the strike, needle between needle.
function bristlemouth({ body, moves }: Rig) {
  const hide = p.pink, rear = body.joint(-6, 1), tail = rear.joint(-36, -1)
  rear.tube(hide, [[6, 5, 0, 3], [3, 4, 0, 8], [-1, 2, 0, 11.4], [-7, 1, 0, 10.8], [-17, 0, 0, 8], [-31, -1, 0, 4.4], [-39, -1, 0, 2.8], [-42, -1, 0, 0]], 0, p.wine, 5)
  rear.fin(p.lilac, soft([[2, 8], [-3, 19], [-9, 24], [-14, 22], [-17, 13], [-19, 5]]), -1, 1.2)
  rear.fin(p.lilac, soft([[-7, -6], [-11, -17], [-16, -20], [-22, -15], [-34, -8], [-35, -2]]), -1, 1.2)
  for (let i = 0; i < 3; i++) rear.tube(p.dusk, [[-3 - i * 5, 10 - i, 0, .9], [-6 - i * 3.6, 21 - i * 2.4, 0, .3]], 0, undefined, 1)
  tail.fin(p.lilac, [[4, 2], [-8, 10], [-19, 20], [-23, 18], [-14, 3], [-12, 0], [-14, -3], [-22, -17], [-18, -19], [-8, -10], [4, -2]], 0, 1.4)
  const lamps = Array.from({ length: 7 }, (_, i) => {
    const x = 9 - i * 6.7, y = -7.2 + i * .75, r = 2.5 - i * .1
    rear.oval(p.plum, x, y, 10 - i * 1.1, r * 1.3, r * 1.3, 2)
    const lamp = rear.joint(x, y, 11.8 - i * 1.1)
    lamp.oval(p.core, 0, 0, 0, r, r, 1.6, 0, 1)
    return lamp
  })
  const skull = body.joint(-2, 1), jaw = body.joint(-1, -4)
  skull.fin(p.wine, [[-6, -3], [6, 4], [41, 8], [32, -1], [12, -11], [0, -13]], -1, 3)
  skull.tube(hide, [[-15, 2.4, 0, 6, 5], [-10, 2.8, 0, 10.4, 9.6], [-4, 3.6, 0, 12.8, 11.4], [5, 6.4, 0, 12.8, 11], [17, 10, 0, 9.6, 10], [31, 11, 0, 5.6, 7], [42, 10, 0, 3.4, 5], [47, 9, 0, .1]], 0, p.rose, 5)
  eye(skull, 23, 14, 8, 5, p.cream)
  jaw.tube(p.rose, [[-10, 1, 0, 2.4], [-5, -1, 0, 6, 5], [6, -4, 0, 7, 8], [22, -5, 0, 4.4, 7], [37, -2, 0, 3.2, 5], [48, 4, 0, .1]], 0, p.wine, 5)
  for (let i = 0; i < 9; i++) {
    const x = 9 + i * 4.1, h = 9 + 2.4 * sin(i * .42)
    skull.tube(p.foam, [[x, 6, 6, 1.15], [x + .5, 6 - h * .5, 6.4, .8], [x - .8, 6 - h, 6, .05]])
    jaw.tube(p.foam, [[x + 1, -2, 6, 1.15], [x + 1.5, h * .5 - 2, 6.4, .8], [x + .2, h - 2, 6, .05]])
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const gape = Math.max(0, .5 + .07 * breath + .42 * coil - .62 * strike - .28 * recoil + .2 * sink)
    skull.rotation.z = .42 * gape
    jaw.rotation.z = -.92 * gape
    rear.rotation.z = -.1 + .05 * breath + .3 * coil - .16 * strike - .5 * recoil + .25 * sink
    rear.rotation.y = .1 * sin(t * 4) * (1 - sink)
    tail.rotation.y = .5 * sin(t * 4 - 1) * (1 - sink) + .5 * strike
    tail.rotation.z = -.35 * recoil + .3 * sink
    // The light runs from the gill to the tail, every lamp burns as it bites, and they go out one by one as it dies.
    lamps.forEach((lamp, i) => {
      lamp.scale.setScalar(1 + .2 * sin(t * 3 - i * .8) * (1 - strike) + .2 * strike)
      lamp.visible = sink < .3 + i * .1
    })
    body.position.x += 8 * strike - 5 * coil - 60 * leave
  })
}

// The sail runs the whole back, a tooth to a ray. It folds as the fish draws itself in and stands up with the bite.
function handsaw({ body, moves }: Rig) {
  const coat = p.opal, web = p.glass
  const rear = body.joint(-24), tail = rear.joint(-40, -7)
  body.tube(coat, [[-28, 0, 0, 9.4, 7], [-8, 1, 0, 11, 9], [14, 1, 0, 11, 9], [32, 1, 0, 9, 8], [38, 1, 0, 7]], 0, p.foam, 5)
  rear.tube(coat, [[4, 0, 0, 9.8, 7], [-14, -1, 0, 7.4, 6], [-30, -5, 0, 4.4, 4], [-44, -8, 0, 2.6], [-47, -8, 0, 0]], 0, p.foam, 5)
  tail.fin(web, [[5, 2], [-7, 8], [-20, 20], [-25, 20], [-16, 3], [-13, -1], [-19, -16], [-15, -17], [-6, -8], [4, -4]], 0, 1.5)
  const teeth = Array.from({ length: 11 }, (_, i) => {
    const host = i < 6 ? body : rear, x = 24 - i * 8 + (i < 6 ? 0 : 24)
    const y = i < 6 ? 8 : 7 - (i - 6) * 1.7
    const h = 12 + 32 * sin(PI * Math.min(1, (i + 2.2) / 10.5)) ** .8
    const tooth = host.joint(x, y, -4)
    tooth.fin(web, [[5, -3], [1, h * .5], [-5, h], [-8, h * .68], [-15, h * .5], [-17, -4]], 0, 1.2)
    tooth.tube(p.drift, [[4, -2, 1, 1.5], [.4, h * .5, 1.1, 1.1], [-5, h, 1, .2]])
    return tooth
  })
  body.fin(web, [[14, -6], [0, -13], [-16, -26], [-18, -23], [-3, -6]], 8, 1.2)
  rear.fin(web, [[-14, -6], [-20, -17], [-24, -16], [-34, -7]], 0, 1.2)
  const skull = body.joint(30), jaw = body.joint(30, -4)
  skull.fin(p.wine, [[-4, -6], [0, 4], [30, 5], [17, -5], [6, -11]], 0, 3)
  jaw.fin(p.wine, [[-2, -2], [26, -1], [15, 7], [5, 9]], 0, 3)
  skull.tube(coat, [[-9, 1, 0, 6, 5], [-3, 1, 0, 9.4, 8], [12, 4, 0, 7.4, 7], [26, 5, 0, 4.6, 5], [38, 3, 0, 2], [41, 2, 0, .1]], 0, p.foam, 5)
  jaw.tube(coat, [[-4, -1, 0, 6], [10, -3, 0, 5, 6], [26, -2, 0, 3.8, 5], [40, 3, 0, .1]], 0, p.foam, 5)
  eye(skull, 12, 6.4, 6.4, 6, p.iris)
  for (const [x, h] of [[18, 9], [24, 17], [33, 12]] as const) {
    skull.tube(p.foam, [[x, 3, 4, 2], [x + .6, 3 - h * .5, 4.6, 1.2], [x - 1.4, 3 - h, 4, .05]])
  }
  for (const [x, h] of [[16, 8], [25, 14], [34, 9]] as const) {
    jaw.tube(p.foam, [[x, -2, 4, 2], [x + .6, h * .5 - 2, 4.6, 1.2], [x - 1.4, h - 2, 4, .05]])
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const down = Math.min(1, coil * .95 + recoil * .8 + sink + leave)
    teeth.forEach((tooth, i) => {
      const saw = sin(t * 2.2 - i * .7)
      tooth.rotation.z = .07 * saw + 1.12 * down - .2 * strike + (i % 2 ? .12 : -.12) * strike
      tooth.scale.y = 1 + .16 * strike
    })
    skull.rotation.z = .4 * strike - .06 * coil
    jaw.rotation.z = -.34 - .05 * breath - .56 * strike + .22 * coil + .1 * recoil - .3 * sink
    rear.rotation.z = -.08 + .05 * breath - .42 * coil + .06 * strike + .55 * recoil + .3 * sink
    tail.rotation.y = (.45 * sin(t * 2.8) + .5 * strike) * (1 - sink)
    body.rotation.z += .1 + .14 * strike
    body.position.x += 12 * strike - 8 * coil - 60 * leave
  })
}

// A long grey body that goes on and on, all one fin from the shoulder round the tail, and a case tied to the middle of it:
// it is packed, and swings under it as it swims. The head hangs a little; it is looking for the way.
const links = 22, link = 7.4
function homesickEel({ body, moves }: Rig) {
  const coat = p.whale, web = p.dusk
  const long = Array.from({ length: links }, (_, i) => {
    const part = body.joint(), u = i / (links - 1), r = 7.8 * (1 - u ** 2.6) + 1.2, h = 6.4 * sin(PI * Math.min(1, Math.max(0, u * 1.06 - .16)) ** .6)
    if (h > .8) part.fin(web, [[2, r * .5], [1, r + h], [-link, r + h], [-link - 3, r * .5], [-link - 3, -r * .5], [-link, -r - h * .8], [1, -r - h * .8], [2, -r * .5]], -1, 1)
    part.tube(coat, [[2, 0, 0, r, r * .84], [-link - 2, 0, 0, r * .95, r * .8]], 0, p.belly, 3)
    return part
  })
  const packed = long[6]!.joint(-4, -6, 7)
  long[6]!.tube(p.cream, [[-7.2, 0, 0, 9, 8.2], [-2.8, 0, 0, 9, 8.2]], 0, undefined, 1)
  packed.fin('#a8693c', [[-15, -4], [15, -4], [17, -7], [17, -23], [14, -26], [-14, -26], [-17, -23], [-17, -7]], 0, 7)
  for (const x of [-9, 9]) packed.fin(p.cream, [[x - 2, -3.6], [x + 2, -3.6], [x + 2, -26.4], [x - 2, -26.4]], 4, 3.4)
  packed.tube(p.cream, [[-6, -3, 1, 1.5], [-4, 2, 1, 1.5], [4, 2, 1, 1.5], [6, -3, 1, 1.5]])
  packed.oval(p.lemon, 0, -13, 7.6, 2.6, 2.6, 1)
  const head = body.joint(), jaw = head.joint(4, -4)
  jaw.tube(coat, [[-8, -1, 0, 5], [4, -1.4, 0, 5, 5.6], [15, -.6, 0, 3.6, 4.4], [22, .6, 0, .4]], 0, p.belly, 5)
  head.tube(coat, [[-10, 0, 0, 7.6, 7], [0, 1, 0, 9.4, 8.4], [11, 1.4, 0, 8, 7.6], [21, .4, 0, 5, 5.4], [28, -1, 0, .6]], 0, p.belly, 5)
  eye(head, 11, 4, 5.6, 5.8, p.iris)
  // The brow slopes away from the snout, as it does on one who misses somebody.
  head.tube(coat, [[2, 7.4, 7, 1.2], [10, 11.2, 8, 2.2], [18, 8.4, 7.4, 1.2]], 0, undefined, 2)
  const flipper = long[1]!.joint(-2, -3, 8)
  flipper.fin(web, soft([[3, 2], [-3, 4], [-11, 2], [-14, -4], [-8, -7], [0, -4]]), 0, 1.4)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    let x = 54 + 18 * strike - 10 * coil - 40 * leave, y = 8, swing = 0
    long.forEach((part, i) => {
      const u = i / links
      const turn = (.24 + .6 * u + .2 * coil) * (1 - .5 * strike) * sin(i * .46 - t * 2.1 * live + .4) + .1 * recoil + sink * (.7 * u - .1)
      part.position.set(x, y, -i * .1)
      part.rotation.z = turn
      x -= link * cos(turn)
      y -= link * sin(turn)
      if (i === 6) swing = turn
    })
    const neck = long[0]!
    head.position.set(neck.position.x + 6, neck.position.y, 1)
    head.rotation.z = .5 * neck.rotation.z - .12 + .2 * strike - .1 * recoil - .4 * sink
    jaw.rotation.z = -.08 - .05 * breath - .5 * strike - .2 * recoil
    // It hangs straight down whatever the back does over it, a little behind.
    packed.rotation.z = -swing + .16 * sin(t * 2.1 * live - 1.6) + .3 * coil - .3 * strike
    flipper.rotation.z = .3 * sin(t * 2.4 * live) + .3 * coil
  })
}

// Short lengths of ribbon laid along one curve, so that the whole body can carry a wave.
const lengths = 20, step = 7.4
function snipeEel({ body, moves }: Rig) {
  const coat = p.drift, web = p.rose
  const ribbon = Array.from({ length: lengths }, (_, i) => {
    const part = body.joint(), u = i / (lengths - 1), r = .5 + 3.1 * (1 - u) ** .7, h = r + 3.4 * sin(PI * (.12 + .88 * u)) ** .6
    part.fin(web, [[3, -h * .4], [3, h * .4], [0, h], [-step, h], [-step - 3, h * .4], [-step - 3, -h * .4], [-step, -h], [0, -h]], -1, .8)
    part.tube(coat, [[1, 0, 0, r, r * .8], [-step - 1, 0, 0, r * .94, r * .74]], 0, p.opal, 2)
    return part
  })
  const head = body.joint()
  head.tube(coat, [[-4, 0, 0, 4], [3, .6, 0, 6.2, 5.6], [10, .8, 0, 6, 5], [17, .3, 0, 3], [20, 0, 0, 0]], 0, p.opal, 5)
  eye(head, 9, 2, 4.6, 5.2, p.iris)
  const upper = head.joint(14, 1), lower = head.joint(14, -1)
  upper.tube(coat, [[-2, .4, 0, 2.7], [10, .8, 0, 2.1], [22, 2, 0, 1.9], [33, 6, 0, 1.7], [41, 14, 0, 1.4], [45, 23, 0, .3]], 0, p.opal, 6)
  lower.tube(coat, [[-2, -.4, 0, 2.5], [9, -.8, 0, 2], [20, -2, 0, 1.8], [30, -6, 0, 1.6], [37, -13, 0, 1.3], [40, -20, 0, .3]], 0, p.opal, 6)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    const swing = (1.36 + .26 * coil + .5 * recoil) * (1 - .8 * sink)
    // From the neck back: each length turns by the wave where it lies. The whip runs straight at the head first, while
    // the tail is still wound.
    let x = 34 + 22 * strike - 10 * coil, y = 2, turn = 0
    ribbon.forEach((part, i) => {
      const u = i / lengths
      const wave = swing * (.55 + .6 * u) * (1 - strike * (1 - 1.5 * u)) * sin(i * .5 - t * 1.7 * live + .5 + 2.4 * strike)
      turn = wave + sink * 1.5 * (u * 1.5 - .4)
      part.position.set(x, y, -i * .12)
      part.rotation.z = turn
      part.scale.y = 1 + .5 * strike
      x -= step * cos(turn)
      y -= step * sin(turn)
    })
    const neck = ribbon[0]!
    head.position.set(neck.position.x, neck.position.y, 0)
    head.rotation.z = .55 * neck.rotation.z + .1 * coil - .5 * sink
    head.scale.setScalar(1 + .3 * strike)
    const apart = .05 + .03 * breath + .24 * coil + .12 * strike + .18 * recoil
    upper.rotation.z = apart
    lower.rotation.z = -apart
    body.position.x -= 70 * leave
    body.rotation.z += .12 * strike
  })
}

// Slow and heavy. Its fins are limbs and go like a walking animal's; the skull has a hinge of its own, and lifts to bite.
function coelacanth({ body, moves }: Rig) {
  const coat = '#637996', silver = '#93a5b8', web = p.whale
  body.tube(coat, [[-46, 0, 0, 8, 5], [-40, 0, 0, 13, 7.6], [-30, 0, 0, 17, 11], [-10, 1, 0, 22, 15], [12, 1, 0, 23, 17], [28, 1, 0, 20, 15], [36, 0, 0, 14, 11]], 0, silver, 6)
  const tail = body.joint(-40)
  tail.tube(coat, [[6, 0, 0, 9, 5], [0, 0, 0, 13, 7.6], [-12, 0, 0, 9, 5], [-26, 0, 0, 5, 3], [-36, 0, 0, 2.6], [-38, 0, 0, 0]], 0, silver, 5)
  // Three lobes: one above, one below, and a small one that stands out behind on its own stalk.
  for (const s of [-1, 1]) {
    tail.fin(web, soft([[-4, 6 * s], [-8, 19 * s], [-16, 29 * s], [-26, 31 * s], [-33, 25 * s], [-33, 13 * s], [-31, 3 * s], [-14, 3 * s]]), -1, 1.6)
    for (let i = 0; i < 5; i++) tail.tube(p.lilac, [[-9 - i * 4.4, s * (8 - i * 1.2), 1, 1], [-13 - i * 4.6, s * (26 - Math.abs(i - 2) * 1.6), 1, .3]], 0, undefined, 1)
  }
  tail.fin(web, soft([[-34, 3], [-42, 10], [-50, 9], [-55, 0], [-50, -9], [-42, -10], [-34, -3]]), -.4, 1.6)
  body.fin(web, [[16, 18], [13, 38], [8, 44], [4, 39], [0, 42], [-3, 36], [-7, 37], [-9, 31], [-13, 30], [-14, 18]], -1, 1.6)
  for (let i = 0; i < 4; i++) body.tube(p.lilac, [[12 - i * 5.6, 21, .4, 1.3], [8 - i * 5.4, 41 - i * 2.6, .4, .4]], 0, undefined, 1)
  // Where it hangs, which way it points, how long, and its place in the gait.
  const limbs = ([
    [18, -13, 13, -1.95, 1, 0], [-12, -17, 9, -2.2, .84, PI], [17, -15, -11, -1.05, .86, PI],
    [-14, 17, 0, 2.1, .8, 1.6], [-29, -12, 0, -2.1, .76, 4.7],
  ] as const).map(([x, y, z, angle, size, beat]) => {
    const limb = body.joint(x, y, z)
    limb.scale.setScalar(size)
    limb.fin(web, soft([[14, 5], [20, 12], [28, 13], [35, 8], [37, 0], [35, -8], [28, -13], [20, -12], [14, -5]]), 0, 1.8)
    for (let i = -2; i <= 2; i++) limb.tube(p.lilac, [[18, i * 1.8, 1.4, 1.1], [35 - i * i * 1.2, i * 4.6, 1.3, .3]], 0, undefined, 1)
    limb.tube(coat, [[-9, 0, 0, 2], [-5, 0, 0, 6.4, 4.6], [8, 0, 0, 5.6, 4.2], [17, 0, 0, 4.6, 3.4], [23, 0, 0, .2]], 0, silver, 3)
    return { limb, angle, beat }
  })
  const rand = sequence(66)
  for (let i = 0; i < 22; i++) {
    const x = -36 + 66 * rand(), r = 13 + 10 * cos((x - 6) / 34), y = r * (1.5 * rand() - .68)
    body.oval(p.foam, x, y, .72 * Math.sqrt(Math.max(1, r * r - y * y)), 1.5 + 1.7 * rand(), 1.2 + rand(), .7, rand() * 3)
  }
  const skull = body.joint(26, 2), jaw = body.joint(26, -7)
  // Each jaw carries its half of the mouth's lining, short of the lips, so the dark opens with them and stays inside.
  skull.fin(p.wine, [[-4, -2], [16, -4], [14, -10], [9, -16], [2, -16]], 0, 6)
  jaw.fin(p.wine, [[-4, -2], [18, 0], [9, 9], [2, 12]], 0, 6)
  jaw.oval(p.rose, 12, 2, 0, 8, 2.6, 6, .1)
  skull.tube(coat, [[-8, 1, 0, 17, 14], [3, 1, 0, 16, 14], [14, 0, 0, 12, 11.4], [22, -1, 0, 8.8, 9], [27, -1.6, 0, 5.4, 6], [30, -2, 0, 2.4, 3], [31, -2, 0, .1]], 0, silver, 5)
  jaw.tube(coat, [[-9, -2, 0, 9, 10], [4, -5, 0, 8.4, 11], [16, -4, 0, 6.4, 9], [26, 0, 0, 3.6, 6], [30, 2, 0, .2]], 0, silver, 5)
  eye(skull, 11, 4.6, 9.6, 6, p.core)
  body.tube(p.plum, [[26, 13, 14, .2], [21, 5, 16.6, 1.2], [22, -8, 15.4, 1.2], [27, -15, 11, .2]])
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    for (const { limb, angle, beat } of limbs) {
      const back = Math.sign(angle)
      limb.rotation.z = angle + back * (.7 * strike - .4 * coil + .45 * recoil) + .3 * sin(t * 1.5 + beat) * live
      limb.rotation.x = .3 * cos(t * 1.5 + beat) * live
    }
    tail.rotation.y = .2 * sin(t * 1.1) * live - .7 * strike
    tail.rotation.z = .05 * breath - .2 * coil + .42 * strike + .2 * recoil
    skull.rotation.z = .03 * breath + .6 * strike + .1 * sink
    jaw.rotation.z = -.09 - .04 * breath - .7 * strike - .3 * sink
    // It stands on its head before it lunges, as it does over the rock, then throws the head up. It dies belly up.
    body.rotation.z += -.95 * coil + .46 * strike - .9 * recoil
    body.position.x += 8 * strike
    body.rotation.x += 2.5 * sink + .4 * recoil
    body.position.x -= 60 * leave
  })
}

// Blunt as a thumb, and lit from below. The bite is a real one: the snout lifts, the lit chin drops, and the light swells.
function kitefin({ body, moves }: Rig) {
  const coat = p.cloak, web = p.wine
  body.tube(coat, [[-50, 0, 0, 3.6], [-44, 0, 0, 5.2], [-36, 0, 0, 7.4], [-27, 0, 0, 10], [-16, 0, 0, 13], [6, 0, 0, 17], [22, .8, 0, 18], [29, 1, 0, 16.6]], 0, coat, 6)
  body.oval(p.wine, 28, 0, 0, 5, 15, 15)
  // The light is a body of its own under the dark one, and swells and sinks inside it.
  const glow = body.joint(0, -3, 1)
  glow.tube(p.hunt, [[-40, 2.4, 0, 2], [-34, 1, .6, 6], [-18, -1, 1.6, 10.6], [4, -2, 2, 14.4], [22, -1.8, 2, 15], [29, -1.6, 1.6, 13], [34, -1.6, 1, 7], [36, -1.6, 0, .1]], 1, p.core, 6)
  const tail = body.joint(-47)
  tail.tube(coat, [[7, 0, 0, 4.4], [-9, 5, 0, 3.2], [-24, 17, 0, 1.8], [-32, 25, 0, 0]], 0, coat, 3)
  tail.fin(web, soft([[7, 3], [-7, 11], [-23, 27], [-34, 34], [-40, 31], [-36, 19], [-25, 7], [-18, -2], [-18, -15], [-23, -25], [-17, -27], [-6, -15], [5, -4]]), 0, 1.8)
  body.fin(web, soft([[7, 13], [1, 24], [-7, 30], [-14, 29], [-14, 21], [-17, 10]]), 0, 2)
  body.fin(web, soft([[-20, 8], [-26, 20], [-34, 26], [-41, 25], [-40, 17], [-43, 5]]), 0, 2)
  body.fin(web, soft([[-20, -8], [-27, -18], [-34, -22], [-38, -18], [-35, -5]]), 4, 1.6)
  const paddle = body.joint(14, -7, 18.4)
  paddle.fin(web, soft([[4, 2], [-7, 1], [-20, -5], [-28, -14], [-26, -21], [-18, -21], [-7, -15], [2, -7]]), 0, 2)
  for (let i = 0; i < 4; i++) body.tube(p.plum, [[20 - i * 3.2, 11, 14.4, .1], [18.6 - i * 3.2, 5, 17.8, 1.1], [20 - i * 3.2, -1, 18.4, .1]])
  // Both halves of the head turn about the corner of the mouth, and each carries its half of the dark.
  const skull = body.joint(26, -5), jaw = body.joint(26, -6)
  skull.tube(coat, [[-13, 7, 0, 7, 9], [-6, 9.4, 0, 12.4, 16.4], [2, 10.7, 0, 13.7, 18.2], [13, 11, 0, 12.6, 16.6], [21, 10.4, 0, 9.6, 13], [26, 9.6, 0, 6.2, 8.6], [28.6, 9.2, 0, 3, 4], [29.4, 9, 0, .1]], 0, coat, 6)
  jaw.tube(p.hunt, [[-8, -2, 0, 8, 14], [0, -4, 0, 7.4, 15.4], [11, -3, 0, 6, 13], [18, -1.4, 0, 4, 8.6], [22, 0, 0, 1.6, 4], [23, .2, 0, .1]], 1, p.core, 6)
  skull.fin(p.wine, [[-3, 4], [18, 5], [12, -3], [3, -5]], 0, 8)
  jaw.fin(p.wine, [[-3, -2], [15, -1], [10, 8], [2, 9]], 0, 8)
  skull.tube(p.rose, [[-1, -1, 15.4, .4], [7, -.4, 15.4, 1.5], [15, .8, 13, 1.6], [21, 2, 8.6, 1.3], [24, 2.6, 4, .3]], 0, p.pink, 5)
  jaw.tube(p.rose, [[-1, 1.4, 15.4, .5], [7, .4, 14.6, 2.2], [15, 1.2, 11.4, 2.3], [20.4, 2, 6, 1.8], [22.6, 2.2, 1, .4]], 0, p.pink, 5)
  for (let i = 0; i < 5; i++) {
    jaw.fin(p.foam, [[i * 3.6 + 2, 1], [i * 3.6 + 4.2, 7.4], [i * 3.6 + 6.4, 1.4]], 16.4 - i * i * .4, .8)
    skull.tube(p.foam, [[i * 4 + 4, i * .4, 12 - i * i * .3, 1.2], [i * 4 + 3.6, i * 1.1 - 5.4, 11.6 - i * i * .3, .05]], 0, undefined, 1)
  }
  eye(skull, 12, 12, 13, 6.4, p.leaf)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    tail.rotation.y = (.34 * sin(t * 1.9) + .5 * strike) * (1 - sink)
    paddle.rotation.z = .1 * breath - .5 * strike + .3 * coil + .6 * recoil
    skull.rotation.z = .02 * breath + .42 * strike + .06 * sink
    jaw.rotation.z = -.03 * breath - .74 * strike - .3 * sink
    const lit = 1 + .03 * breath + .05 * strike - .16 * coil - .14 * recoil - .5 * sink
    glow.scale.set(1, lit, lit)
    body.rotation.x += -.3 - .16 * strike + .3 * coil + .5 * recoil
    body.rotation.y += .3 * recoil
    body.rotation.z += .06 - .42 * coil + .3 * strike
    body.position.y += 8 * strike - 10 * coil
    body.position.x -= 60 * leave
  })
}

// Drawn as one looks down on it, then tipped back. A wing is a fan of rays about its shoulder, and each ray leans so
// that its two edges meet its neighbours': the ripple runs round the rim with no step in it. The rays take no shading,
// or each would catch the light by itself like a fold of paper: the spots and the rounded back give the form.
const flat = 1
const freckles = [[4, .62, 5.2], [2, .55, 2.6], [3, .8, 2.2], [5, .34, 2], [6, .74, 3], [7, .5, 2.2], [8, .7, 1.8], [1, .74, 1.8]] as const
function skate({ body, moves }: Rig) {
  const coat = p.pearl, disc = body.joint()
  const count = 10, rim = new T.CatmullRomCurve3(([[58, 1], [44, 13], [26, 31], [9, 51], [-4, 58], [-15, 52], [-25, 34], [-36, 10]] as const)
    .map(([x, y]) => new T.Vector3(x, y, 0))).getSpacedPoints(count)
  const rays = [-1, 1].flatMap(s => Array.from({ length: count }, (_, i) => {
    const ray = disc.joint(), a = rim[i]!, b = rim[i + 1]!
    ray.matrixAutoUpdate = false
    ray.fin(p.lilac, [[-4, 0], [a.x, a.y * s], [b.x, b.y * s]], 0, 1.8, flat)
    ray.fin(coat, [[a.x * .9, a.y * s * .9], [a.x, a.y * s], [b.x, b.y * s], [b.x * .9, b.y * s * .9]], .4, 1.8, flat)
    for (const [at, out, r] of freckles) {
      if (at !== i) continue
      const x = (a.x + b.x) / 2 * out, y = (a.y + b.y) / 2 * out * s
      ray.oval(p.dusk, x, y, 1.9, r, r * .86, .6, 0, flat)
      if (r > 5) ray.oval(p.plum, x, y, 2.3, r * .56, r * .5, .6, 0, flat)
    }
    // The far side shows when it dies, and has its gills.
    if (i > 2 && i < 6) ray.tube(p.rose, [[.42 * b.x + 8, .2 * b.y * s, -2, .1], [.42 * b.x + 8, .3 * b.y * s, -2, 1.2], [.42 * b.x + 6, .4 * b.y * s, -2, .1]], 0, undefined, 1)
    return { ray, s, i, a, b }
  }))
  disc.tube(coat, [[-38, 0, 0, 3.4], [-32, 0, 0, 5, 4], [-14, 0, 1, 8, 6], [8, 0, 2, 10.6, 7], [28, 0, 2, 9, 6], [46, 0, 1, 3.6, 3], [59, 0, 0, .3]], 0, p.opal, 5)
  for (const s of [-1, 1]) {
    disc.oval(coat, 25, 7 * s, 6, 6, 5, 5)
    eye(disc, 25.6, 7.6 * s, 7.6, 4.8, p.iris)
    disc.oval(p.dusk, 16, 7 * s, 7, 2.6, 1.6, 1.4, .5 * s)
    disc.fin(p.lilac, soft([[-28, 3 * s], [-33, 14 * s], [-42, 18 * s], [-47, 12 * s], [-40, 2 * s]]), -1, 1.8, flat)
  }
  for (let i = 0; i < 4; i++) disc.tube(p.foam, [[10 - i * 11, 0, 8 - i * .9, 2.2], [5 - i * 11, 0, 16 - i * 1.4, .05]], 0, undefined, 1)
  const tail = disc.joint(-36, 0, 0)
  const whip = tail.tube(coat, [[4, 0, 0, 3.6], [-18, 1, 3, 2.8], [-40, -1, 9, 2.1], [-60, 1, 18, 1.4], [-76, 0, 29, .1]], 0, p.opal, 5)
  for (let i = 0; i < 6; i++) {
    const { x, y, z } = whip.getPoint(.1 + i * .13)
    tail.tube(p.foam, [[x, y, z, 1.9], [x - 4, y, z + 8, .05]], 0, undefined, 1)
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    // How high the rim stands at one of its points, for the distance out.
    const lift = (i: number, y: number) => y * (.26 * sin(t * 2.6 - i * .62) * live + .55 * coil - .42 * strike + .25 * recoil - .5 * sink) * sin(PI * i / count) ** .5
    for (const { ray, s, i, a, b } of rays) {
      // Lean the ray in x and in y so that both its corners are at their heights.
      const u = a.x + 4, v = a.y * s, w = b.x + 4, q = b.y * s, za = lift(i, a.y), zb = lift(i + 1, b.y), area = u * q - w * v
      const inX = (za * q - zb * v) / area, inY = (u * zb - w * za) / area
      ray.matrix.set(1, 0, 0, 0, 0, 1, 0, 0, inX, inY, 1, 4 * inX, 0, 0, 0, 1)
      ray.matrixWorldNeedsUpdate = true
    }
    tail.rotation.y = .12 * breath - .5 * coil + .3 * strike
    tail.rotation.z = .16 * sin(t * 1.3) * live + .4 * recoil
    disc.rotation.x = -.92 - .16 * strike + .2 * coil + .3 * recoil - 2.2 * sink
    // It rears, then claps itself down over what it has found.
    body.rotation.z += .1 + .3 * coil - .16 * strike
    body.position.y += 12 * coil - 12 * strike
    body.position.x -= 60 * leave
  })
}

// Two wings and a mouth. Seen from a little over its back, which is broad and level, for others ride there; the wings beat
// slowly from the shoulder and their tips come after. The two lobes by its mouth are rolled up as horns, and open as it takes something in.
const cloak = { back: '#40608c', deep: '#2b4468', pale: '#e6eef4', belly: '#f4f2ea', edge: '#6f93bb' }
const patches = [[1, .52, 5], [2, .6, 4.4], [3, .74, 2.8], [5, .56, 2.4], [6, .7, 2], [4, .84, 1.8]] as const
function manta({ body, moves }: Rig) {
  const disc = body.joint(), count = 11
  const rim = new T.CatmullRomCurve3(([[34, 9], [31, 22], [23, 42], [8, 64], [-10, 81], [-27, 89], [-31, 70], [-31, 49], [-35, 30], [-41, 13], [-43, 3]] as const)
    .map(([x, y]) => new T.Vector3(x, y, 0))).getSpacedPoints(count)
  const wings = [-1, 1].flatMap(s => Array.from({ length: count }, (_, i) => {
    const ray = disc.joint(), a = rim[i]!, b = rim[i + 1]!
    ray.matrixAutoUpdate = false
    ray.fin(cloak.belly, [[-4, 0], [a.x * .94, a.y * s * .94], [b.x * .94, b.y * s * .94]], -1.6, 1.6, flat)
    ray.fin(cloak.back, [[-4, 0], [a.x * .94, a.y * s * .94], [b.x * .94, b.y * s * .94]], .2, 1.8, flat)
    ray.fin(cloak.edge, [[a.x * .92, a.y * s * .92], [a.x, a.y * s], [b.x, b.y * s], [b.x * .92, b.y * s * .92]], .4, 1.8, flat)
    for (const [at, out, r] of patches) {
      if (at !== i) continue
      ray.oval(i < 4 ? cloak.pale : cloak.edge, (a.x + b.x) / 2 * out, (a.y + b.y) / 2 * out * s, 1.9, r * 1.5, r, .6, .5 * s, flat)
    }
    return { ray, s, i, a, b }
  }))
  disc.tube(cloak.back, [[-44, 0, 0, 1.8], [-34, 0, 1, 6, 3.6], [-14, 0, 2, 12, 7], [8, 0, 3, 16, 9], [24, 0, 2, 15.6, 8], [33, 0, 1, 13, 6], [37, 0, 0, 9, 3]], 0, cloak.edge, 6)
  // The mouth is as broad as the head and always a little open.
  disc.oval(p.wine, 36.6, 0, .4, 3.4, 11, 3, 0, flat)
  const horns = [-1, 1].map(s => {
    const horn = disc.joint(32, 12 * s, 1)
    horn.tube(cloak.back, [[-6, -1 * s, 0, 4.4, 3.4], [4, .6 * s, 0, 4.6, 3], [14, 0, 0, 3.6, 2.4], [22, -3 * s, 0, 2, 1.6], [25, -5 * s, 0, .1]], 0, cloak.belly, 4)
    return horn
  })
  for (const s of [-1, 1]) {
    disc.oval(cloak.back, 28, 15 * s, 3, 5.4, 4.6, 4.6)
    eye(disc, 29, 15.6 * s, 6, 4.4, p.iris)
  }
  const tail = disc.joint(-41, 0, 1)
  tail.tube(cloak.deep, [[4, 0, 0, 2.4], [-14, .6, 1, 1.5], [-32, -.6, 3, 1], [-50, 1, 6, .1]], 0, undefined, 4)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink, beat = t * 1.5
    // How high the rim stands at one of its points: the shoulder leads, and the tip follows it up and down.
    const lift = (y: number) => { const out = y / 90; return y * (.36 * sin(beat - 1.5 * out) * live * (1 - .6 * strike) + .1 * out + .5 * coil - .5 * strike + .3 * recoil - .55 * sink) }
    for (const { ray, s, a, b } of wings) {
      const u = a.x + 4, v = a.y * s, w = b.x + 4, q = b.y * s, za = lift(a.y), zb = lift(b.y), area = u * q - w * v
      const inX = (za * q - zb * v) / area, inY = (u * zb - w * za) / area
      ray.matrix.set(1, 0, 0, 0, 0, 1, 0, 0, inX, inY, 1, 4 * inX, 0, 0, 0, 1)
      ray.matrixWorldNeedsUpdate = true
    }
    horns.forEach((horn, i) => {
      const s = i === 0 ? -1 : 1
      horn.rotation.z = s * (.06 * breath + .5 * strike - .16 * coil)
      horn.rotation.y = -.14 * breath * live + .3 * recoil
    })
    tail.rotation.z = .12 * sin(t * 1.1) * live + .4 * recoil
    tail.rotation.y = .1 * breath - .4 * coil + .2 * strike
    disc.position.z = 46
    disc.rotation.x = -.86 - .1 * strike + .12 * coil + .26 * recoil - 2.1 * sink
    // It stands up on its tail, then comes down over them with both wings.
    body.rotation.z += .06 + .26 * coil - .1 * strike + .04 * sin(beat + .8) * live
    body.position.y += 3 * sin(beat - 1.6) * live + 10 * coil - 8 * strike
    body.position.x -= 60 * leave
  })
}

// Old, deep and slow to turn, brown as the wreck it lives in. Everything hard on it is ivory: the spines, the
// ridge and spurs of the gill plate, the studs along its side, and the lip it leads with.
function wreckfish({ body, moves }: Rig) {
  const coat = '#8a745c', web = '#5b4637', pale = '#c9ad83'
  body.tube(coat, [[-46, 0, 0, 7, 5], [-33, 1, 0, 13, 9], [-14, 3, 0, 24, 16], [6, 4, 0, 29, 20], [21, 2, 0, 26, 19], [31, -1, 0, 18, 15], [36, -3, 0, 11]], 4, pale, 6)
  const tail = body.joint(-43)
  tail.fin(web, soft([[5, 7], [-9, 13], [-21, 19], [-27, 14], [-28, 0], [-27, -14], [-21, -19], [-9, -13], [5, -7]]), 0, 2)
  for (let i = -2; i <= 2; i++) tail.tube(pale, [[0, i * 1.6, 1.4, 1.2], [-25, i * 6.6, 1.4, .4]], 0, undefined, 1)
  body.fin(web, soft([[-18, 18], [-23, 31], [-31, 34], [-38, 27], [-41, 14], [-37, 4]]), -1, 2)
  body.fin(web, soft([[-14, -16], [-21, -30], [-29, -32], [-37, -20], [-37, -4]]), -1, 2)
  const crown = Array.from({ length: 5 }, (_, i) => {
    const spine = body.joint(18 - i * 8, 27 + 4.6 * sin(i * .75 + .3), 0), h = [18, 27, 30, 26, 18][i]!
    spine.fin(web, [[4, -5], [0, h * .62], [-10, h * .34], [-10, -5]], -1.6, 1.4)
    spine.tube(p.cream, [[1, -4, 0, 3.6], [0, h * .5, 0, 2.5], [-4, h, 0, .1]], 0, undefined, 2)
    return spine
  })
  const paddle = body.joint(8, -7, 18), keel = body.joint(12, -23, 8)
  paddle.fin(pale, soft([[4, 3], [-9, 5], [-21, 2], [-26, -6], [-21, -14], [-10, -15], [3, -5]]), 0, 2)
  for (let i = 0; i < 4; i++) paddle.tube(web, [[0, -i * 1.2, 1.4, 1.1], [-22 + i * i * .9, -.4 - i * 4, 1.4, .3]], 0, undefined, 1)
  keel.fin(web, soft([[6, 3], [-3, -14], [-12, -22], [-20, -18], [-17, -5], [-9, 5]]), 0, 2)
  // Each jaw carries its half of the mouth's lining, so the dark opens with them.
  const lip = body.joint(24, 3), jaw = body.joint(16, -12)
  lip.fin(p.wine, [[-10, -4], [-6, -20], [6, -19], [15, -14], [22, -8], [8, -4]], 0, 6)
  jaw.fin(p.wine, [[-6, 2], [2, 16], [14, 15], [24, 11], [36, 5], [20, -2]], 0, 6)
  lip.tube(coat, [[-12, 4, 0, 18, 16], [0, 2, 0, 15, 15], [12, -3, 0, 8.6, 11], [20, -6, 0, 5, 7], [25, -7, 0, .2]], 4, coat, 5)
  lip.tube(p.cream, [[2, -11, 13, .6], [10, -9, 11, 2.6], [19, -8.4, 7, 2.8], [26, -7.6, 1, 1.8], [27, -7.6, 0, .2]], 0, undefined, 4)
  jaw.tube(coat, [[-10, 0, 0, 13, 13], [6, -5, 0, 13, 14], [22, -6, 0, 11, 11], [37, 1, 0, 7.4, 8], [47, 11, 0, 3, 4], [49, 14, 0, .2]], 4, pale, 5)
  jaw.tube(p.cream, [[2, 1, 14, .6], [15, 2, 12.4, 3], [30, 6, 9, 4], [43, 13, 4, 3.6], [49, 18, 0, 1.4], [50, 19, 0, .2]], 0, undefined, 4)
  for (const [x, h] of [[26, 7], [35, 9]] as const) jaw.tube(p.foam, [[x, x * .3 - 3, 8, 2.4], [x - .6, x * .3 - 2 + h, 8, .1]], 0, undefined, 1)
  eye(body, 24, 11, 17, 6.4, p.hunt)
  body.tube(web, [[13, 15, 17.6, .2], [7.6, 6, 20.4, 1.6], [8, -8, 19.8, 1.6], [13, -16, 14.6, .2]])
  for (const [y, r, back] of [[10, 3.4, 18], [1, 2.4, 11], [-7, 2.2, 9]] as const) {
    body.tube(p.cream, [[14, y - 1, 17.6, .4], [9, y, 19.4, r], [10 - back, y + back * .2, 21, .1]], 0, undefined, 3)
  }
  for (let i = 0; i < 5; i++) {
    const x = -5 - i * 7.4, y = 13 - i * 2.4, z = 17.8 - i * 2.5, r = 3.2 - i * .34
    body.tube(p.cream, [[x + r, y, z - 1, r * .9], [x - r, y, z, r], [x - r * 3.4, y + r * .9, z + 1.6, .1]], 0, undefined, 2)
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    crown.forEach((spine, i) => {
      spine.rotation.z = .14 + .1 * i + .05 * sin(t * 1.4 - i * .6) + .5 * coil - .5 * strike - .3 * recoil + .7 * sink
    })
    tail.rotation.y = (.26 * sin(t * 1.7) + .6 * strike) * live
    paddle.rotation.z = .16 * sin(t * 1.7 + 1) * live - .5 * strike + .4 * recoil
    keel.rotation.z = .06 * breath + .4 * strike
    lip.rotation.z = .42 * strike
    lip.position.x = 24 + 5 * strike
    jaw.rotation.z = -.06 - .04 * breath - .84 * strike + .05 * coil - .3 * sink
    jaw.position.x = 16 + 3 * strike
    body.rotation.z += -.16 * coil + .22 * strike
    body.position.x -= 60 * leave
  })
}

export const fish = {
  bristlemouth: { home: 'sparks', make: bristlemouth },
  handsaw_fish: { home: 'sparks', make: handsaw },
  snipe_eel: { home: 'sparks', make: snipeEel },
  homesick_eel: { home: 'blue', make: homesickEel },
  coelacanth: { home: 'blue', make: coelacanth },
  kitefin_shark: { home: 'sparks', make: kitefin },
  vent_skate: { home: 'bottom', make: skate },
  manta: { home: 'blue', make: manta },
  wreckfish: { home: 'blue', make: wreckfish },
} satisfies Record<string, Made>
