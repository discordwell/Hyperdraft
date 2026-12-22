// The great swimmers of the pool, a giant squid and a mimic, and the two companions of the practice fights.
// Keys are the cards' keys with an underscore for a hyphen.
import * as T from 'three'
import { p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import { eye, type Joint, type Knot, type V, type XY } from '../sculpt.ts'
import type { Made } from './make.ts'

const { sin, cos, PI, max, min, floor } = Math
const { lerp } = T.MathUtils

// Where an animal needs a colour between two of the palette's, it is mixed from them.
const mix = (a: string, b: string, k: number) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString()

/** A fin's outline drawn as one soft curve through its points. */
const soft = (points: XY[]) => new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x, y, 0)), true, 'centripetal')
  .getPoints(points.length * 3).slice(0, -1).map((v): XY => [v.x, v.y])
const mirror = (points: XY[], s: number) => points.map(([x, y]): XY => [x, y * s])

// A long body from its tail to its head: a few knots with the girth drawn through them as one soft line. What is drawn on
// its skin is placed by how far along (u, 0 to 1) and how far round (v: 0 the side towards us, up to PI / 2 the back).
// A piece of it on a joint of its own turns about that joint's place.
function trunk(knots: Knot[], n = 16) {
  const mid = new T.CatmullRomCurve3(knots.map(([x, y, z]) => new T.Vector3(x, y, z)))
  const girth = new T.CatmullRomCurve3(knots.map(([, , , r, deep], i) => new T.Vector3(i, r, deep ?? r)))
  const path = Array.from({ length: n + 1 }, (_, i): Knot => {
    const at = mid.getPoint(i / n), g = girth.getPoint(i / n)
    return [at.x, at.y, at.z, max(.1, g.y), max(.1, g.z)]
  })
  const line = new T.CatmullRomCurve3(path.map(([x, y, z]) => new T.Vector3(x, y, z)))
  const on = (u: number, v: number, out = 1): V => {
    const at = line.getPoint(u), d = line.getTangent(u), k = min(n - 1, floor(u * n)), q = u * n - k
    const r = lerp(path[k]![3], path[k + 1]![3], q) * out * sin(v), deep = lerp(path[k]![4]!, path[k + 1]![4]!, q) * out * cos(v)
    const m = Math.hypot(d.x, d.y)
    return [at.x - d.y / m * r, at.y + d.x / m * r, at.z + deep]
  }
  const shift = (j: Joint, [x, y, z]: V): V => [x - j.position.x, y - j.position.y, z - j.position.z]
  return {
    on, path,
    skin(j: Joint, color: string, belly: string, from = 0, to = n, finish = 0) {
      j.tube(color, path.slice(from, to + 1).map(([x, y, z, r, deep]): Knot => [...shift(j, [x, y, z]), r, deep!]), finish, belly, 1)
    },
    mark(j: Joint, color: string, points: [u: number, v: number, r: number][], out = 1, steps = 3) {
      j.tube(color, points.map(([u, v, r]): Knot => [...shift(j, on(u, v, out)), r]), 0, undefined, steps)
    },
    spot(j: Joint, color: string, u: number, v: number, a: number, b = a, roll = 0, out = 1) {
      j.oval(color, ...shift(j, on(u, v, out)), a, b, min(a, b) * .32, roll)
    }
  }
}

// Short lengths on one curve, so that an arm can lash, arch or carry a wave. `lay` puts them down one after another from
// a root, each at its own angle, and says where the last one ends.
function chain(j: Joint, n: number, step: number, draw: (part: Joint, i: number, u: number) => void) {
  const parts = Array.from({ length: n }, (_, i) => {
    const part = j.joint()
    draw(part, i, i / (n - 1))
    return part
  })
  return (x: number, y: number, z: number, angle: (u: number) => number, long = 1, lean = 0) => {
    parts.forEach((part, i) => {
      const a = angle(i / (n - 1))
      part.position.set(x, y, z)
      part.rotation.z = a
      part.scale.x = long
      x += step * long * cos(a)
      y += step * long * sin(a)
      z += lean
    })
    return { x, y, z }
  }
}

// ---- sperm whale -----------------------------------------------------------------------------------------------------------

const giant = { hide: '#8695a4', belly: '#b9c2c9', fold: '#66727f', lip: p.pearl, gum: p.rose, scar: '#c3ccd2' }

// A third of it is brow. The jaw under it is a rod, and everything behind the head is wrinkled like a prune.
function spermWhale({ body: j, moves }: Rig) {
  const hull = trunk([[-32, 1, 0, 20, 16], [-14, -1, 0, 27, 21], [4, -1, 0, 30, 23], [22, 1, 0, 31, 23], [38, 2, 0, 31, 22]], 8)
  // The brow is blunt: it goes from its whole height to nothing in the length of a hand.
  j.tube(giant.hide, [...hull.path, [48, 3, 0, 30.6, 21], [55, 4, 0, 28.4, 19], [59.6, 5, 0, 24.4, 16], [62.6, 5.6, 0, 18.6, 12.4], [64.2, 6, 0, 11, 7], [64.8, 6, 0, .1]], 0, giant.belly, 2)
  const rear = j.joint(-32, 1)
  rear.oval(giant.hide, 0, 0, 0, 13, 20.2, 16.2, 0, 0, giant.belly)
  rear.tube(giant.hide, trunk([[5, 0, 0, 20.6, 16.4], [-1, 0, 0, 20.2, 16.2], [-9, 2, 0, 16.2, 12.8], [-19, 6, 0, 10.8, 8.2], [-28, 11, 0, 7, 5.4], [-34, 16, 0, 5, 4], [-37, 19, 0, .1]], 14).path, 0, giant.belly, 1)
  rear.fin(giant.hide, soft([[8, 15], [0, 25], [-6, 25], [-10, 17], [-6, 6]]), 0, 4)
  for (let i = 0; i < 3; i++) rear.oval(giant.hide, -13.4 - i * 5.4, 16 + i * 1.8, 0, 3.6, 3, 3, -.4)
  const flukes = rear.joint(-33, 15)
  for (const s of [-1, 1]) flukes.fin(giant.hide, soft(mirror([[9, 0], [3, 10], [-6, 24], [-17, 36], [-23, 38], [-21, 22], [-15, 8], [-10, 0]], s)), 0, 2.6)
  const paddle = j.joint(-7, -19, 17)
  paddle.fin(giant.fold, soft([[6, 4], [-6, 4], [-17, -3], [-20, -12], [-13, -16], [-2, -11], [6, -4]]), 0, 3)
  for (let i = 0; i < 6; i++) {
    // The lowest stop short of the eye.
    const v = .98 - i * .32, u = .04 + .05 * (i % 2), k = i < 4 ? 1 : .72
    hull.mark(j, giant.fold, [[u, v, .3], [u + .16 * k, v + .07, 1.6], [u + .32 * k, v - .06, 1.7], [u + .48 * k, v + .05, 1.3], [u + (.58 - .04 * (i % 3)) * k, v, .2]], .985)
  }
  for (let i = 0; i < 3; i++) rear.tube(giant.fold, [[2, 10 - i * 8, 13, .3], [-7, 10 - i * 6.6, 12.6, 1.4], [-17, 10 - i * 4, 8.4, .2]])
  // Rings the squid left on it.
  for (const [x, y, r] of [[49, 19, 4.4], [39, 10, 3.6], [54, 6, 2.8]] as const) {
    const z = 21.6 * Math.sqrt(1 - ((y - 3) / 31) ** 2) - (x > 52 ? 2.4 : 0)
    j.oval(giant.scar, x, y, z, r, r, .9)
    j.oval(giant.hide, x, y, z + .5, r * .6, r * .6, .8)
  }
  j.oval(p.pupil, 55, 32, 6, 4.4, 1.5, 2, -.3)
  // The roof of the mouth is a white lip along the foot of the head.
  j.tube(giant.lip, [[13, -23, 13, .4], [22, -26.4, 12, 2.8], [36, -27, 11.4, 3], [48, -24.6, 10, 2.6], [56, -20, 7, .4]], 0)
  j.oval(giant.gum, 33, -26, 0, 22, 4, 10)
  eye(j, 11, -13, 20.6, 3.6, p.foam)
  const jaw = j.joint(9, -25)
  jaw.tube(giant.lip, [[-6, 1, 0, 5, 7], [6, -1, 0, 4.6, 7], [20, -2, 0, 3.6, 4.6], [36, -2, 0, 3, 3.6], [43, -1, 0, 2.4, 3], [45, -1, 0, .1]], 0, giant.belly, 3)
  for (let i = 0; i < 6; i++) jaw.tube(p.foam, [[13 + i * 5.4, 0, 2.6, 2], [13.4 + i * 5.4, 7, 3, .1]], 0, undefined, 1)
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    const live = 1 - s, stroke = sin(t * 1.15) * live
    // It backs off with its brow down and its tail high, and comes in like a ram.
    rear.rotation.z = .1 * stroke - .36 * c + .42 * a + .3 * h + .2 * s
    flukes.rotation.set(.86 + .16 * stroke + .3 * a, 0, -.5 + .3 * sin(t * 1.15 - .9) * live - .4 * c + .6 * a + .3 * h)
    jaw.rotation.z = -.22 - .05 * b - .16 * c - .56 * a + .2 * h - .3 * s
    paddle.rotation.z = .1 * b + .5 * a - .5 * c - .6 * h
    j.rotation.set(.1 + .03 * b + .62 * h + .3 * s, -.34 + .14 * a, .03 * b - .2 * c + .13 * a + .3 * h + 1.5 * s)
    j.position.set(20 * a - 10 * c - 9 * h, 1.6 * b - 3 * c + 3 * a + 4 * h - 30 * s, 50)
    j.scale.set(1 + .08 * a - .1 * h, 1 + .05 * a + .05 * h, 1)
  })
}

// ---- beaked whale ----------------------------------------------------------------------------------------------------------

const diver = { hide: '#a08570', belly: '#cdbba6', pale: p.paper, scar: p.foam, web: '#7d6553' }

// A spindle with next to nothing on it: the fins are small, the beak is short, and an old bull is white to the nape. Two
// teeth stand at the very tip of its chin, and the tracks of other bulls' are all over it.
function beakedWhale({ body: j, moves }: Rig) {
  const hull = trunk([[-30, -4, 0, 14.6, 12], [-12, 0, 0, 21, 17.4], [8, 2, 0, 23, 19], [24, 2, 0, 19, 16.6], [36, 1, 0, 14, 13]], 9)
  hull.skin(j, diver.hide, diver.belly)
  const rear = j.joint(-30, -4)
  rear.oval(diver.hide, 0, 0, 0, 10, 14.8, 12.2, 0, 0, diver.belly)
  rear.tube(diver.hide, trunk([[4, .4, 0, 15, 12.4], [-1, 0, 0, 14.8, 12.2], [-10, -3, 0, 11, 9], [-21, -7, 0, 6.6, 5.4], [-30, -11, 0, 3.4, 2.4], [-34, -13, 0, .1]], 12).path, 0, diver.belly, 1)
  rear.fin(diver.web, soft([[1, 11], [-6, 17], [-12, 19], [-13, 14], [-10, 5]]), 0, 2.4)
  const flukes = rear.joint(-34, -13)
  for (const s of [-1, 1]) flukes.fin(diver.web, soft(mirror([[8, 0], [2, 8], [-5, 20], [-14, 31], [-19, 31], [-16, 16], [-13, 0]], s)), 0, 2)
  const paddle = j.joint(17, -12, 13)
  paddle.fin(diver.web, soft([[4, 3], [-6, 2], [-15, -5], [-17, -11], [-9, -11], [2, -5]]), 0, 2)
  const head = j.joint(34, 1)
  head.oval(diver.pale, -1, 0, 0, 12, 14.8, 13.8, 0, 0, diver.belly)
  head.tube(diver.pale, [[-13, .6, 0, 12, 11], [-8, .8, 0, 18.3, 16.3], [0, 0, 0, 15.4, 14.4], [8, -1, 0, 11.4, 11.4], [13, -3, 0, 7, 8], [18, -4, 0, 4, 5], [22, -4, 0, 2.8, 3], [23.6, -4, 0, .1]], 0, diver.belly, 4)
  eye(head, 0, -2, 13, 3.8, p.iris)
  const jaw = head.joint(3, -6)
  jaw.tube(diver.pale, [[-7, 0, 0, 6, 9], [3, -2.6, 0, 6.4, 8], [11, -2.6, 0, 4.4, 5.4], [18, -1, 0, 3.4, 3.8], [23, 0, 0, 2.8, 2.8], [25, 0, 0, .1]], 0, diver.belly, 3)
  for (const s of [-1, 1]) jaw.tube(p.foam, [[21.6, 1, s * 2, 2], [23, 5, s * 2.2, 1.4], [23.2, 8.4, s * 2.2, .1]], 0, undefined, 2)
  jaw.tube(diver.web, [[-6, 6, 11, .2], [2, 3, 9, 1], [10, 1.4, 5.8, 1], [18, 2, 3, .2]])
  for (const [u, v, long, lean] of [[.22, .9, .3, -.8], [.29, .92, .3, -.8], [.1, -.1, .32, .7], [.17, -.2, .32, .7], [.56, .7, .2, -.9], [.62, .1, .2, -.5]] as const) {
    hull.mark(j, diver.scar, [[u, v, .2], [u + long * .5, v + lean * .5, 1.1], [u + long, v + lean, .2]], 1.005)
  }
  for (const k of [0, 1]) rear.tube(diver.scar, [[-3 - 4 * k, 9 - k, 9.4 - 1.4 * k, .2], [-7 - 4 * k, 0, 10.4 - 1.6 * k, 1], [-7 - 4 * k, -7, 7.6 - k, .2]])
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    const live = 1 - s, stroke = sin(t * 1.6) * live
    rear.rotation.z = .13 * stroke + .3 * c - .16 * a + .36 * h - .4 * s
    flukes.rotation.set(.9 + .2 * stroke, 0, .34 + .34 * sin(t * 1.6 - .9) * live - .3 * a + .4 * c)
    head.rotation.z = .04 * b + .12 * a - .16 * c + .14 * h
    jaw.rotation.z = -.05 - .03 * b - .66 * a - .1 * s
    paddle.rotation.z = .12 * sin(t * 1.6) + .5 * h - .5 * a
    // It hangs head up as if for air, rears back, then dives in turning on its own length, to rake with the chin.
    j.rotation.set(.12 + .04 * b - .95 * a + .6 * h + 2.4 * s, -.3 + .12 * a, .42 + .05 * b + .34 * c - .66 * a + .4 * h - 1.4 * s)
    j.position.set(18 * a - 8 * c - 9 * h, 2 * b - 3 * a + 4 * c + 5 * h - 30 * s, 50)
    j.scale.set(1 + .05 * a - .08 * h, 1 + .04 * h, 1)
  })
}

// ---- leatherback -----------------------------------------------------------------------------------------------------------

const leather = { back: '#4f7480', ridge: '#c3d8d3', skin: '#6c909a', pale: p.belly, spot: p.foam, blush: p.pink }

// Seen from above and tipped back. It flies: the front flippers are as long as the shell, and row it at its food.
function leatherback({ body: j, moves }: Rig) {
  const top = j.joint()
  const shell = trunk([[-54, 0, 0, 2.4, 2], [-46, 0, 0, 6, 5], [-32, 0, 0, 15, 9.6], [-12, 0, 0, 25, 14], [8, 0, 0, 28, 15.4], [24, 0, 0, 23, 13], [33, 0, 0, 13, 9]], 14)
  shell.skin(top, leather.back, leather.back)
  top.oval(leather.pale, -6, 0, -6.6, 31, 19, 9.6)
  // Seven keels from the neck to the point of the tail.
  for (let i = -3; i <= 3; i++) {
    const v = i * .43, e = .02 * Math.abs(i)
    shell.mark(top, leather.ridge, [[.1 + e, v, .4], [.3, v, 1.5], [.55, v, 2.1], [.8, v, 1.7], [.94 - e, v, .5]], 1)
  }
  for (const s of [-1, 1]) {
    const arm = top.joint(22, 17 * s, -2)
    arm.fin(leather.skin, soft(mirror([[10, -8], [15, 6], [13, 22], [1, 42], [-17, 58], [-30, 63], [-31, 54], [-19, 36], [-10, 19], [-10, 2]], s)), 0, 3.6)
    for (const [x, y, r] of [[4, 13, 2.4], [1, 28, 2], [-11, 42, 1.8], [-4, 20, 1.4]] as const) arm.oval(leather.spot, x, y * s, 3.4, r, r, .8)
    const oar = top.joint(-34, 12 * s, -2)
    oar.fin(leather.skin, soft(mirror([[8, -4], [5, 7], [-6, 17], [-17, 20], [-19, 12], [-10, 2]], s)), 0, 3)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      const live = 1 - sink, row = sin(t * 1.5) * live
      arm.rotation.x = .95 - s * (.24 * row - .5 * strike + .14 * coil) + .5 * recoil * s
      arm.rotation.z = s * (.24 + .16 * cos(t * 1.5) * live - .62 * coil + .62 * strike + .45 * recoil + .3 * sink)
      oar.rotation.z = s * (.2 * sin(t * 1.5 + 1) * live + .5 * strike)
    })
  }
  const head = top.joint(33, 0, 4)
  head.rotation.x = .74
  head.tube(leather.skin, [[-24, -3, 0, 9, 9], [-10, -2, 0, 10, 10], [0, 0, 0, 11, 10.4], [9, 2, 0, 12.4, 11], [18, 1, 0, 9.6, 9], [25, -1.6, 0, 5.4, 5.6], [28, -4, 0, 2.4, 3], [29, -5, 0, .1]], 0, leather.skin, 4)
  for (const s of [-1, 1]) head.tube(leather.pale, [[27, -4, s * 2.2, 2], [25.4, -9, s * 2, .1]], 0, undefined, 1)
  head.oval(leather.blush, 5, 12, 3, 5, 2.4, 4, -.1)
  eye(head, 12, 2, 9.6, 4.8, p.cream)
  for (const [x, y, r] of [[2, 5, 1.8], [-3, -1, 2], [3, -4, 1.4], [18, 5, 1.4]] as const) head.oval(leather.spot, x, y, 10.4 - (x > 9 ? 2.4 : 0), r, r, .8)
  const jaw = head.joint(7, -5)
  jaw.tube(leather.pale, [[-8, 0, 0, 6, 9], [4, -1, 0, 5.4, 8], [13, -1, 0, 3.6, 5], [18, 1, 0, 1.8, 2.4], [19, 1.6, 0, .1]], 0, leather.pale, 3)
  // The throat is full of spikes, all pointing in.
  jaw.oval(p.rose, 5, 2, 0, 10, 3, 6)
  for (let i = 0; i < 4; i++) jaw.tube(p.foam, [[13 - i * 3.6, 3, 3.6, 1.3], [10 - i * 3.6, 7, 3.6, .1]], 0, undefined, 1)
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    head.position.x = 33 + 9 * a - 5 * c - 9 * h
    head.rotation.z = .06 * b + .22 * a - .16 * c - .4 * h - .5 * s
    jaw.rotation.z = .02 * b - .8 * a - .3 * s
    top.rotation.set(-1 + .06 * sin(t * 1.5) + .2 * a - .25 * h - 2 * s, 0, 0)
    j.rotation.set(0, -.24 + .1 * a, .16 + .05 * b + .1 * a - .2 * c + .5 * h - .3 * s)
    j.position.set(17 * a - 9 * c - 10 * h, 2 * b + 2 * a + 4 * h - 30 * s, 60)
    j.scale.setScalar(1 + .06 * a - .05 * h)
  })
}

// ---- elephant seal ---------------------------------------------------------------------------------------------------------

const bull = { coat: '#8f6f58', belly: '#c4a184', nose: '#a98067', chest: mix('#c4a184', p.pink, .45), web: '#6b5142' }

// All of him is behind the nose. He heaves half of himself up and comes down with it.
function elephantSeal({ body: j, moves }: Rig) {
  const loin = trunk([[-58, -19, 0, 5, 6], [-46, -19, 0, 11, 11], [-28, -15, 0, 20, 18], [-8, -10, 0, 26, 23]], 8)
  loin.skin(j, bull.coat, bull.belly)
  const heel = j.joint(-56, -19)
  for (const s of [-1, 1]) {
    heel.fin(bull.web, soft(mirror([[6, -2], [1, 5], [-9, 11], [-19, 15], [-22, 10], [-15, 4], [-14, -1]], s)), s * 2, 3)
  }
  const chest = j.joint(-8, -10)
  const neck = trunk([[-8, -10, 0, 26, 23], [7, -3, 0, 28, 24], [21, 11, 0, 25, 22], [28, 26, 0, 20, 18], [31, 38, 0, 16, 15]], 8)
  chest.oval(bull.coat, 0, 0, 0, 25.6, 25.6, 22.6, 0, 0, bull.belly)
  neck.skin(chest, bull.coat, bull.belly)
  // The shield of his chest, thick with old bites.
  for (let i = 0; i < 6; i++) {
    const v = -1.72 + i * .235, from = .12 + .05 * Math.abs(i - 2), to = .97 - .03 * i
    neck.mark(chest, bull.chest, [[from, v, 1.5], [from + .1, v, 4.2], [lerp(from, to, .5), v, 4.6], [to - .06, v, 3.4], [to, v, 1]], .9, 2)
  }
  const arm = chest.joint(12, -9, 20)
  arm.fin(bull.web, soft([[7, 5], [-6, 5], [-17, -5], [-24, -17], [-20, -23], [-8, -17], [5, -7]]), 0, 4)
  const head = chest.joint(40, 50)
  head.oval(bull.coat, -1, 0, 0, 16.4, 16.6, 15.4, 0, 0, bull.belly)
  head.tube(bull.coat, [[-4, -1, 0, 14, 13], [6, 0, 0, 13, 13], [15, -3, 0, 9, 11], [21, -5, 0, 5, 7], [23, -5, 0, .1]], 0, bull.belly, 3)
  eye(head, 0, 4, 13, 4.8, p.cream)
  head.oval(bull.belly, 14, -7, 4.6, 9.4, 6, 7.4, -.1)
  const jaw = head.joint(1, -9)
  jaw.tube(bull.belly, [[-8, 0, 0, 8, 11], [5, -3, 0, 7, 9.4], [16, -3, 0, 5, 7], [21, -2, 0, 3, 4], [22.4, -2, 0, .1]], 0, bull.belly, 3)
  jaw.oval(p.red, 8, 2.2, 0, 11, 3.6, 7)
  for (const s of [-1, 1]) jaw.tube(p.foam, [[16, 1, s * 4, 2.4], [17, 9, s * 4, .1]], 0, undefined, 1)
  // The nose is a bag in folds, and swings after him.
  const folds = [11.4, 12.6, 12.6, 11.6, 9.4]
  const lay = chain(head, folds.length, 8, (part, i) => {
    const r = folds[i]!
    part.oval(i % 2 ? bull.nose : bull.coat, 0, 0, 0, 10, r, r * .94, 0, 0, bull.nose)
    if (i === folds.length - 1) for (const s of [-1, 1]) part.oval(p.pupil, 8.6, 1, s * 4 + 1, 1.6, 2.6, 2)
  })
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    const live = 1 - s, sway = .1 * sin(t * 1.7 - .6) * live
    lay(10, 6, 0, u => .16 - 1.76 * u + sway * (.4 + 1.6 * u) + (1.3 * a - .5 * h - .5 * c) * u + .9 * a - .2 * h, 1 - .14 * a - .22 * h)
    heel.rotation.z = .16 * sin(t * 1.7) * live - .4 * a + .3 * c
    heel.rotation.x = .5 + .2 * sin(t * 1.7 + 1) * live
    chest.rotation.z = .04 * b + .3 * c - .56 * a + .3 * h - .5 * s
    chest.scale.setScalar(1 + .02 * b + .05 * c)
    head.rotation.z = .04 * b + .16 * c + .46 * a + .34 * h - .3 * s
    jaw.rotation.z = -.12 - .04 * b - .3 * c - .95 * a - .5 * h
    arm.rotation.z = .1 * sin(t * 1.7) + .7 * a - .5 * c - .5 * h
    j.rotation.set(.08 + .3 * h, -.34 + .1 * a, .02 * b + .1 * c - .06 * a + .16 * h - .3 * s)
    j.position.set(16 * a - 8 * c - 10 * h, 1.4 * b + 5 * c - 2 * a - 30 * s, 40)
    j.scale.set(1 + .04 * a - .06 * h, 1 - .03 * a + .03 * h, 1)
  })
}

// ---- giant squid -----------------------------------------------------------------------------------------------------------

const kraken = { coat: mix(p.red, p.cloak, .12), dark: mix(p.red, p.wine, .55), belly: mix(p.red, p.pink, .5), flake: mix(p.red, p.cream, .62), cup: p.pearl, club: mix(p.red, p.pink, .3) }

// An eye with a squid round it. The two long arms are carried over its back like whips, clubs up, and come down over the
// head from there.
function giantSquid({ body: j, moves }: Rig) {
  const mantle = trunk([[-72, 0, 0, 2.1, 2.1], [-62, 0, 0, 6.4, 6.4], [-44, 0, 0, 13, 13], [-24, 0, 0, 17, 17], [-8, 0, 0, 16.4, 16], [0, 0, 0, 11, 11]], 12)
  mantle.skin(j, kraken.coat, kraken.belly)
  // Its skin is thin and has come away in strips of gold.
  for (const [u, v, long, wide] of [[.3, .5, .26, 1.9], [.4, -.12, .34, 2.3], [.66, .6, .22, 1.8], [.62, .2, .16, 1.4], [.24, -.5, .24, 1.5]] as const) {
    mantle.mark(j, kraken.flake, [[u, v, .3], [u + long * .4, v + .05, wide], [u + long, v - .04, .2]], .97)
  }
  const tail = j.joint(-58)
  for (const s of [-1, 1]) tail.fin(kraken.dark, soft(mirror([[10, 2], [6, 14], [-4, 20], [-15, 12], [-17, 0]], s)), 0, 2.2)
  const head = j.joint(13)
  head.oval(kraken.coat, 0, 0, 0, 19, 18.4, 16, 0, 0, kraken.belly)
  eye(head, 1, 1, 11, 14.6, p.core)
  for (let i = 0; i < 8; i++) {
    const w = i * PI / 4 + .25, y = sin(w), z = cos(w), len = 1 + .16 * sin(i * 2.4)
    const path: Knot[] = [[0, 0, 0, 7.4], [13, y * 6 - 2, z * 6, 6.6], [28 * len, y * 13 - 8, z * 9, 5], [40 * len, y * 17 - 18, z * 9, 3.6], [43 * len, y * 17 - 30, z * 8, 2.1], [36 * len, y * 17 - 35, z * 7, .1]]
    const arm = head.joint(12, y * 8, z * 8)
    arm.tube(i % 2 ? kraken.coat : kraken.dark, path, 0, kraken.belly)
    if (z > .2) for (let k = 0; k < 4; k++) {
      const q = 1 + k * .8, m = floor(q), [ax, ay, az, ar] = path[m]!, [bx, by, bz, br] = path[m + 1]!, e = q - m, rad = lerp(ar, br, e)
      arm.oval(kraken.cup, lerp(ax, bx, e) - rad * .4, lerp(ay, by, e) - rad * .5, lerp(az, bz, e) + rad * .8, rad * .42, rad * .42, rad * .3)
    }
    moves.push(({ t, coil, strike, recoil, sink }) => {
      arm.rotation.z = .1 * sin(t * 1.8 + i * 1.8) + strike * (.62 + .24 * y) - coil * y * .3 + .5 * recoil * (y - .4) - .3 * sink
      arm.rotation.y = -z * (.24 * strike - .3 * recoil)
      arm.scale.setScalar(1 + .1 * strike - .16 * recoil)
    })
  }
  const n = 10, step = 10
  for (const s of [-1, 1]) {
    const lash = chain(head, n, step, (part, i, u) => {
      const a = 3.6 - 1 * u
      part.tube(i % 2 ? kraken.belly : kraken.club, [[-1, 0, 0, a], [step + 1, 0, 0, a - .1]], 0, kraken.belly, 1)
    })
    const club = head.joint()
    club.tube(kraken.club, trunk([[-3, 0, 0, 2.1, 2.1], [4, 0, 0, 5, 4], [13, 0, 0, 7.4, 5], [22, 0, 0, 5, 3.6], [31, 0, 0, .1, .1]], 8).path, 0, kraken.belly, 1)
    for (let i = 0; i < 4; i++) for (const k of [-1, 1]) club.oval(kraken.cup, 5 + i * 5.6, k * (2.6 - .3 * Math.abs(i - 1)), 4.4 - .4 * i, 2.2 - .2 * i, 2.2 - .2 * i, 1.2)
    moves.push(({ t, breath, coil, strike, recoil, sink }) => {
      const live = 1 - sink, far = s < 0
      // At rest one lies back over the mantle and one hangs forward; both are thrown out flat, and close on what is there.
      const rest = (u: number) => far ? 1.62 - 2.5 * u : 1.32 + 2.1 * u
      const turn = (u: number) => {
        const wave = .16 * sin(t * 1.5 - u * 3 + s) * live
        const back = far ? 1.4 + 2.5 * u : 1.7 + 1.8 * u
        const shot = s * (.34 - .78 * u)
        const limp = -1.5 + .7 * s * u
        return lerp(lerp(lerp(rest(u) + wave, back, coil), shot, strike), limp, sink) + recoil * s * (.3 - .9 * u)
      }
      const end = lash(10, 5 * s, s * 5, turn, 1 - .1 * coil + .16 * strike - .2 * recoil + .02 * breath)
      club.position.set(end.x, end.y, end.z)
      club.rotation.z = turn(1) - s * .5 * strike
      club.scale.setScalar(1 + .16 * strike)
    })
  }
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    head.rotation.z = .04 * b
    tail.rotation.x = .5 + .5 * sin(t * 1.9) * (1 - s)
    j.rotation.set(.1 + .04 * b + .3 * h, -.24 + .06 * b, -.06 + .04 * b + .1 * c + .06 * a + .44 * h - .7 * s)
    j.position.set(6 * a - 9 * c - 12 * h, 2 * b - 2 * a + 4 * h - 30 * s, 50)
    j.scale.setScalar(1)
  })
}

// ---- mimic octopus ---------------------------------------------------------------------------------------------------------

const mime = { dark: '#85513a', light: p.cream, belly: p.foam }

// A tube whose colour changes at every length of it.
const banded = (j: Joint, path: Knot[], wide = 1) => {
  for (let i = 0; i + 1 < path.length; i += wide) j.tube((i / wide) % 2 ? mime.light : mime.dark, path.slice(i, i + wide + 1), 0, undefined, 1)
}

// Two arms held out make one sea snake, with the rest of it hung below out of the way. It strikes as the snake would,
// with every other arm spread like a lionfish; hurt, it is a flatfish.
function mimicOctopus({ body: j, moves }: Rig) {
  const body = j.joint(4, 4), bag = body.joint(-2, 2)
  banded(bag, trunk([[8, -2, 0, 8, 8], [-2, 3, 0, 10, 9.6], [-14, 11, 0, 12.4, 11], [-25, 19, 0, 9.4, 8.4], [-32, 24, 0, 2.2, 2]], 10).path, 2)
  bag.oval(mime.dark, -31, 23.4, 0, 3, 2.6, 2.6, -.6)
  body.oval(mime.light, 3, -1, 0, 11, 10, 10.4)
  for (const s of [-1, 1]) {
    const stalk = body.joint(5, 8, s * 5)
    stalk.oval(mime.light, 0, 0, 0, 6, 7, 5)
    eye(stalk, 1, 2, 3, 5, p.iris)
    const horn = body.joint(1, 13, s * 4)
    horn.tube(mime.dark, [[0, -2, 0, 2.4], [-2, 6, s, 1.8], [-2.4, 13, s * 2, .1]], 0, undefined, 2)
    moves.push(({ t, strike, recoil }) => { horn.rotation.z = .1 * sin(t * 1.9 + s) - .3 * strike + 1.2 * recoil })
  }
  for (let i = 0; i < 6; i++) {
    const w = i * PI / 3 + .4, x = cos(w), z = sin(w), long = 1 + .12 * sin(i * 2.6)
    const arm = body.joint(3 + x * 7, -7, z * 7)
    banded(arm, trunk([[0, 2, 0, 4.4, 4.4], [x * 9, -11 * long, z * 5, 3.9, 3.9], [x * 15, -25 * long, z * 7, 3, 3], [x * 13, -38 * long, z * 6, 2.2, 2.2], [x * 13 + 7, -45 * long, z * 5, 1.2, 1.2], [x * 13 + 12, -41 * long, z * 5, .1, .1]], 11).path)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      arm.rotation.z = .1 * sin(t * 1.6 + i * 1.3) + x * (.95 * strike - .3 * coil) - .06 * strike - (1.36 + .1 * x) * recoil + .3 * x * sink
      arm.rotation.x = -z * (.7 * strike - .2 * coil)
      arm.scale.setScalar(1 + .1 * strike)
    })
  }
  const n = 10, step = 7
  for (const s of [-1, 1]) {
    const snake = chain(body, n, step, (part, i, u) => {
      const a = 4.7 - 1.5 * u
      part.tube(mime.dark, [[-.6, 0, 0, a], [step * .56, 0, 0, a]], 0, undefined, 1)
      part.tube(mime.light, [[step * .5, 0, 0, a], [step + .6, 0, 0, a - .15]], 0, undefined, 1)
      if (i === n - 1) part.oval(mime.dark, step + .4, 0, 0, 4.4, 3.6, 3.6)
    })
    moves.push(({ t, coil, strike, recoil, sink }) => {
      const live = 1 - sink, front = s > 0
      const swim = (u: number) => (.62 + .1 * u) * sin(u * 6 - t * 2.1 * live + (front ? .6 : 2.4)) * (1 - .4 * sink)
      const turn = (u: number) => {
        if (!front) return PI + swim(u) * (1 - .7 * recoil) - .5 * strike * u + .9 * sink + .1 * recoil
        const cocked = 1.5 * sin(u * 5.4 + .7), shot = .3 * (1 - u) * sin(u * 6)
        return lerp(lerp(lerp(.12 + swim(u), cocked, coil), shot, strike), 2.5 + .9 * u, recoil) - .7 * sink
      }
      snake(s * 7, -3, 6, turn, 1 + (front ? .42 : .05) * strike - .1 * coil)
    })
  }
  moves.push(({ breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    bag.rotation.z = .06 * b + .3 * c - .3 * a + .5 * h + .3 * s
    bag.scale.set(1 + .03 * b, 1 - .04 * b, 1 - .03 * b)
    body.scale.set(1 + .16 * h, 1 - .42 * h, 1 + .1 * h)
    j.rotation.set(.1 + .04 * b + .3 * h, -.16 + .06 * b, .03 * b + .06 * a + .16 * h - .5 * s)
    j.position.set(6 * a - 8 * c - 11 * h, 2.4 * b + 3 * a - 8 * h - 30 * s, 40)
    j.scale.setScalar(1)
  })
}

// ---- grouper ---------------------------------------------------------------------------------------------------------------

const pouter = { coat: mix(p.grouper, p.belly, .34), belly: p.belly, spot: p.scale, web: mix(p.grouper, p.scale, .5), lip: mix(p.pink, p.cream, .4), mouth: p.wine }

// Round, slow, and nearly all lip. It does not bite: its whole mouth comes out like a pipe and takes the water in.
function grouper({ body: j, moves }: Rig) {
  const hull = trunk([[-46, 0, 0, 8, 5.6], [-34, 1, 0, 15, 10], [-16, 3, 0, 27.6, 18], [3, 3, 0, 33, 22], [19, 1, 0, 30, 21], [30, -1, 0, 21, 16], [36, -3, 0, 9, 8]], 14)
  hull.skin(j, pouter.coat, pouter.belly)
  const tail = j.joint(-44)
  tail.fin(pouter.web, soft([[5, 7], [-8, 15], [-20, 18], [-27, 11], [-29, 0], [-27, -11], [-20, -18], [-8, -15], [5, -7]]), 0, 2.4)
  for (let i = -2; i <= 2; i++) tail.tube(pouter.coat, [[0, i * 2, 1.8, 1.4], [-25, i * 6, 1.8, .5]], 0, undefined, 1)
  // Low, rounded scallops from the nape to the tail.
  const sail = Array.from({ length: 6 }, (_, i) => {
    const [x, y] = hull.on(.8 - i * .125, PI / 2), web = j.joint(x, y - 3), h = [11, 14, 14, 13, 14, 12][i]!
    web.fin(pouter.web, soft([[5, -4], [4, h * .7], [-1, h], [-7, h * .8], [-10, 0], [-8, -6]]), 0, 2)
    return web
  })
  const keel = j.joint(-20, -22)
  keel.fin(pouter.web, soft([[6, 4], [0, -8], [-8, -13], [-16, -9], [-15, 5]]), 0, 2)
  const paddle = j.joint(4, -9, 20)
  paddle.fin(pouter.web, soft([[5, 4], [-7, 8], [-20, 5], [-26, -4], [-21, -14], [-9, -14], [3, -6]]), 0, 2.4)
  for (let i = 0; i < 4; i++) paddle.tube(pouter.coat, [[0, 1 - i * 1.4, 1.8, 1.3], [-22 + i * i * .8, 3 - i * 4.6, 1.8, .4]], 0, undefined, 1)
  for (const [u, v, r] of [[.16, .3, 3], [.25, -.4, 3.4], [.28, .62, 4], [.38, .1, 4.8], [.43, .9, 4], [.4, -.62, 3.6], [.52, .5, 5.2], [.56, -.82, 3.4], [.62, .88, 4.4], [.68, .3, 4], [.76, .84, 3.4], [.5, -.2, 2.4], [.33, .96, 2.6], [.7, -.66, 3]] as const) {
    hull.spot(j, pouter.spot, u, v, r, r * .9, 0, .975)
  }
  eye(j, 21, 12, 17.4, 6.2, p.iris)
  const face = j.joint(23, -2), jaw = j.joint(20, -10)
  face.fin(pouter.mouth, [[-8, -2], [14, -5], [15, -8], [0, -13], [-8, -12]], 0, 8)
  jaw.fin(pouter.mouth, [[-6, 0], [2, 7], [17, 6], [18, 2], [6, -4]], 0, 8)
  face.tube(pouter.coat, [[-10, 3, 0, 22, 17], [0, 1, 0, 18, 16], [9, -2, 0, 12, 13], [16, -4, 0, 7, 9], [19, -4, 0, .1]], 0, pouter.coat, 4)
  face.oval(pouter.spot, 6, 9, 11.6, 2.6, 2.2, 1.4)
  jaw.tube(pouter.coat, [[-10, 0, 0, 17, 16], [2, -4, 0, 14, 15], [13, -5, 0, 9.6, 12], [21, -4, 0, 5, 8], [24, -4, 0, .1]], 0, pouter.belly, 4)
  // Each lip goes right round the front from one corner of the mouth to the other, and pouts.
  for (const s of [1, -1]) {
    face.tube(pouter.lip, [[2, -9, s * 14.6, 2.1], [11, -5.4, s * 12.6, 5], [20, -3, s * 7.6, 6.4], [24, -2, 0, 6.8]], 0, undefined, 3)
    jaw.tube(pouter.lip, [[4, 0, s * 15, 2.1], [13, -3, s * 13, 5.4], [23, -4, s * 8, 7.4], [28.6, -3.6, 0, 8]], 0, undefined, 3)
  }
  face.oval(pouter.lip, 23.6, -2, 0, 6.4, 6.8, 7)
  jaw.oval(pouter.lip, 28, -3.6, 0, 7.4, 8, 8)
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    const live = 1 - s, mull = .5 + .5 * sin(t * 2.3)
    sail.forEach((web, i) => { web.rotation.z = .3 + .06 * sin(t * 1.6 - i * .7) * live - .36 * a + .5 * c - .5 * h + .6 * s })
    tail.rotation.y = (.32 * sin(t * 1.9) + .5 * a) * live
    paddle.rotation.set(.12 + .26 * sin(t * 1.9 + 1) * live, 0, .16 * sin(t * 1.9) * live - .6 * a + .5 * c + .6 * h)
    keel.rotation.z = .1 * b + .4 * a
    // The lips work all the time, as if on a thought.
    face.position.set(23 + 9 * a - 3 * c, -2 + 2 * a, 0)
    face.rotation.z = .02 * mull * live + .46 * a - .06 * c + .05 * s
    jaw.position.set(20 + 9 * a - 3 * c, -10 - 2 * a, 0)
    jaw.rotation.z = .04 - .07 * mull * live - .74 * a + .06 * c - .3 * s
    j.rotation.set(.06 + .03 * b + .5 * h + 2.5 * s, -.36 + .06 * b + .08 * a - .2 * h, .02 * b + .12 * c + .04 * a + .34 * h + .3 * s)
    j.position.set(10 * a - 6 * c - 10 * h, 2 * b + 4 * h - 28 * s, 40)
    // It draws itself in first, and is a ball when it is hurt.
    j.scale.set(1 - .06 * c - .1 * h, 1 + .05 * c + .08 * h - .03 * a, 1 + .06 * h)
  })
}

// ---- goatfish --------------------------------------------------------------------------------------------------------------

const goat = { coat: mix(p.paper, p.pink, .62), belly: p.foam, stripe: p.lemon, web: p.lemon, ray: mix(p.lemon, p.cream, .6) }

// It goes everywhere hands first. The two feelers under its chin are never still, and lash out before the mouth does.
function goatfish({ body: j, moves }: Rig) {
  const hull = trunk([[-54, 6, 0, 3.6, 2.6], [-42, 5, 0, 7, 5], [-22, 4, 0, 14.6, 9.6], [-2, 3, 0, 19.4, 12.6], [15, 0, 0, 18.4, 12.6], [27, -5, 0, 12.6, 10], [35, -10, 0, 7, 7], [39, -12, 0, .1, .1]], 16)
  hull.skin(j, goat.coat, goat.belly)
  hull.mark(j, goat.stripe, [[.02, .1, 1.2], [.2, .2, 2.4], [.45, .34, 3.4], [.7, .36, 3.4], [.84, .4, 1]], .95)
  const tail = j.joint(-52, 6)
  for (const s of [-1, 1]) {
    tail.fin(goat.web, soft(mirror([[5, 0], [-5, 7], [-18, 20], [-27, 27], [-28, 20], [-21, 8], [-14, 0]], s)), 0, 2)
    for (const k of [0, 1]) tail.tube(goat.ray, [[0, s * 1.4, 1.5, 1], [-22 + k * 5, s * (20 - k * 8), 1.5, .3]], 0, undefined, 1)
  }
  const mast = j.joint(4, 19), aft = j.joint(-24, 15)
  mast.fin(goat.web, soft([[6, -4], [4, 12], [-1, 24], [-6, 23], [-10, 12], [-16, -4]]), 0, 1.8)
  for (let i = 0; i < 3; i++) mast.tube(goat.ray, [[3 - i * 5, 0, 1.3, 1], [-1 - i * 3.6, 20 - i * 5, 1.3, .3]], 0, undefined, 1)
  aft.fin(goat.web, soft([[7, -4], [3, 8], [-4, 13], [-9, 10], [-11, -4]]), 0, 1.6)
  j.fin(goat.web, soft([[-16, -8], [-22, -18], [-29, -20], [-32, -12], [-28, -2]]), 0, 1.6)
  const keel = j.joint(8, -15, 4), paddle = j.joint(9, -5, 12)
  keel.fin(goat.web, soft([[5, 3], [0, -8], [-8, -14], [-13, -9], [-9, 3]]), 0, 1.6)
  paddle.fin(goat.web, soft([[4, 3], [-7, 4], [-17, -1], [-19, -8], [-10, -10], [2, -5]]), 0, 1.6)
  eye(j, 20, 4, 11, 5.6, p.iris)
  j.tube(p.rose, [[12, 10, 10.6, .2], [9.6, 1, 12.4, 1.1], [13, -9, 11, .2]])
  const lip = j.joint(32, -12)
  lip.tube(goat.coat, [[-9, 0, 0, 7, 7.4], [0, -1, 0, 6, 6.6], [7, -2.6, 0, 4, 5], [9.6, -3, 0, 2, 3], [10.4, -3, 0, .1]], 0, goat.belly, 3)
  lip.tube(p.rose, [[-3, -3.6, 6.4, .2], [3, -4, 5.4, 1], [9.6, -3.4, 2, .4]])
  const n = 7, step = 6.4
  for (const s of [-1, 1]) {
    const feeler = chain(j, n, step, (part, i, u) => {
      part.tube(goat.stripe, [[-.6, 0, 0, 2.6 - 1.2 * u], [step + .6, 0, 0, 2.4 - 1.2 * u]], 0, undefined, 1)
      if (i === n - 1) part.oval(goat.stripe, step, 0, 0, 2.2)
    })
    moves.push(({ t, coil, strike, recoil, sink }) => {
      const live = 1 - sink
      // One reaches while the other taps the sand under it.
      const rest = (u: number) => (s > 0 ? -1.5 : -.86) + (s > 0 ? 1.1 : 1.5) * u + (.22 + .4 * u) * sin(t * 2.6 + s * 1.5 - u * 1.6) * live
      const turn = (u: number) => lerp(lerp(lerp(rest(u), -2.5 - .8 * u, max(coil, recoil)), s > 0 ? -.42 + .5 * u : .3 - .4 * u, strike), .8 + .6 * u, sink)
      feeler(27, -17, s * 4, turn, 1 + .5 * strike)
    })
  }
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    const live = 1 - s
    tail.rotation.y = (.46 * sin(t * 3.2) + .4 * a) * live
    mast.rotation.z = .08 * b + .8 * c - .1 * a - .2 * h + .7 * s
    aft.rotation.z = .08 * sin(t * 2.2) + .4 * c
    paddle.rotation.set(.16 + .3 * sin(t * 3.2) * live, 0, .5 * h - .5 * a)
    keel.rotation.z = .1 * b + .5 * a
    lip.position.x = 32 + 4 * a
    lip.rotation.z = -.2 * a
    // It stands on its chin to feel about, and darts from there.
    j.rotation.set(.05 + .04 * b + .3 * h + 2.6 * s, -.3 + .1 * a - .2 * h, -.06 + .05 * b - .26 * c + .1 * a + .6 * h)
    j.position.set(12 * a - 8 * c - 10 * h, 2.4 * b + 3 * c + 6 * h - 28 * s, 30)
    j.scale.set(1 + .07 * a - .1 * h, 1 - .04 * a + .05 * h, 1)
  })
}

export const whales = {
  sperm_whale: { home: 'sparks', make: spermWhale },
  beaked_whale: { home: 'sparks', make: beakedWhale },
  leatherback: { home: 'blue', make: leatherback },
  elephant_seal: { home: 'sparks', make: elephantSeal },
  giant_squid: { home: 'sparks', make: giantSquid },
  mimic_octopus: { home: 'blue', make: mimicOctopus },
  grouper: { home: 'blue', make: grouper },
  goatfish: { home: 'blue', make: goatfish },
} satisfies Record<string, Made>
