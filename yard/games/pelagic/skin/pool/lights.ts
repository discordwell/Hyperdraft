// Animals of the dark that shine, and the red ones that hide there. Keys are the cards' keys with an underscore for a hyphen.
import * as T from 'three'
import type { Made } from './make.ts'
import { p, sequence } from '../palette.ts'
import type { Rig } from '../poses.ts'
import { eye, type Joint, type Knot, type XY } from '../sculpt.ts'

const { sin, cos, PI, max, min } = Math

/** A fin's outline drawn as one soft curve through its points. */
const soft = (points: XY[]) => new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x, y, 0)), true)
  .getPoints(points.length * 2).slice(0, -1).map((v): XY => [v.x, v.y])

/** The near side of a body made along x: how far it comes toward us at a place on it. */
const flank = (body: readonly Knot[]) => (x: number, y: number) => {
  const i = max(1, body.findIndex(k => k[0] >= x)), a = body[i - 1]!, b = body[i]!, u = (x - a[0]) / (b[0] - a[0])
  const [mid, high, thick] = [1, 3, 4].map(k => T.MathUtils.lerp(a[k] ?? a[3], b[k] ?? b[3], u)) as [number, number, number]
  return thick * Math.sqrt(max(0, 1 - ((y - mid) / high) ** 2))
}

/** One body in lengths, each hung behind the one before it, so that it can bend. */
function lengths(from: Joint, color: string, belly: string, radii: readonly (readonly [high: number, thick: number])[], step: number) {
  let part = from
  return radii.slice(1).map(([r, d], i) => {
    const [a, b] = radii[i]!
    part = part.joint(i ? -step : 0)
    part.oval(color, 0, 0, 0, b, a, b, 0, 0, belly)
    part.tube(color, [[0, 0, 0, a, b], [-step / 2, 0, 0, (a + r) / 2, (b + d) / 2], [-step - 1, 0, 0, r, d]], 0, belly, 3)
    return part
  })
}

// The packet's palette has no blue, and this light is known by it.
const alarm = '#76c4f4'

// A wheel seen from above. The one long arm trails; to strike, the wheel turns and throws it over the top. Struck, it
// opens to us with its whole ring of lights running round.
function alarmJelly({ body, moves }: Rig) {
  const count = 20, wheel = body.joint(12, 6), step = 2 * PI / count
  wheel.fin(p.red, Array.from({ length: count * 4 }, (_, i): XY => {
    const a = i * step / 4, r = [33, 39.4, 41, 39.4][i % 4]!
    return [r * cos(a), r * sin(a)]
  }), -1.4, 3)
  wheel.oval(p.cloak, 0, 0, 0, 33, 33, 6)
  wheel.oval(p.wine, 0, 0, 3, 21.4, 21.4, 5)
  wheel.oval(p.red, 0, 0, 5, 18, 18, 8)
  for (let i = 0; i < 14; i++) {
    const a = i * PI / 7, c = cos(a), s = sin(a)
    wheel.tube(p.cloak, [[11 * c, 11 * s, 11, .2], [15 * c, 15 * s, 9, 1.5], [20 * c, 20 * s, 5.4, 1.2]], 0, undefined, 1)
  }
  // Each fifth light is lit together. They are modelled small and set large, for a small oval costs an eighth of a big one.
  const large = 1.76, lit = Array.from({ length: 5 }, () => wheel.joint())
  for (const ring of lit) ring.scale.setScalar(large)
  const fringe = Array.from({ length: 4 }, () => wheel.joint())
  for (let i = 0; i < count; i++) {
    const a = i * step, c = cos(a), s = sin(a)
    wheel.oval(p.cloak, 28 * c, 28 * s, 2, 6.6, 3.9, 5, a)
    wheel.oval(alarm, 28 * c, 28 * s, 6.6, 2.5, 2.5, 1.4, 0, 1)
    lit[i % 5]!.oval(alarm, 28 * c / large, 28 * s / large, 4, 2.5, 2.5, .8, 0, 1)
    lit[i % 5]!.oval(p.foam, 28 * c / large, 28 * s / large, 4.6, 1.4, 1.4, .7, 0, 1)
    const b = a + step / 2, x = cos(b), y = sin(b), long = 38 + 9 * sin(i * 2.4)
    fringe[Math.floor(i * 4 / count)]!.tube(p.pink, [[34 * x, 34 * y, -1, 1.6], [44 * x, 44 * y, -6, 1.3],
      [47 * x, 47 * y, -long * .5, 1], [43 * x + 3, 43 * y, -long, .1]], 0, undefined, 3)
  }
  const arm = body.joint()
  const links = lengths(arm, p.red, p.red, [[3.8, 3.8], [3.7, 3.7], [3.5, 3.5], [3.2, 3.2], [2.8, 2.8], [2.4, 2.4], [2, 2], [1.7, 1.7], [.3, .3]], 17)
  links.forEach((link, i) => { for (const x of [-4, -11]) link.oval(p.pink, x, -1, 2.8 - i * .3, 1.9 - i * .1, 1.9 - i * .1, 1.2) })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink, turn = .3 * coil - 3.1 * strike, at = 3.34 + turn, tilt = -.92 + .5 * recoil - .5 * sink
    wheel.rotation.set(tilt, 0, turn)
    const wide = 1 - .05 * breath - .12 * coil + .12 * recoil - .34 * sink
    wheel.scale.set(wide, wide, 1 + .1 * breath + .3 * coil - .2 * recoil + 1.2 * sink)
    lit.forEach((ring, k) => {
      const runs = max(recoil, .4 * strike)
      ring.position.z = 5 * (runs * cos(t * 9 - k * 2 * PI / 5) + (1 - runs) * .3 * cos(t * 1.2 - k * 2 * PI / 5) - .4 * (1 - runs)) - 9 * sink
    })
    fringe.forEach((f, k) => { f.scale.set(1, 1, 1 + .12 * sin(t * 1.7 - k) * live + .3 * coil - .5 * recoil) })
    arm.position.set(12 + 35 * wide * cos(at), 6 + 35 * wide * sin(at) * cos(tilt), 35 * sin(at) * sin(tilt) - 2)
    arm.rotation.z = turn + .25 + .1 * breath + .55 * strike - .4 * recoil - .5 * sink
    links.forEach((link, i) => {
      if (i) link.rotation.z = .26 * sin(t * 1.5 - i * .95 + 2) * live * (1 - .6 * strike) + .8 * strike * (1 - strike) + .3 * recoil - .16 * coil
    })
    body.rotation.z += -.34 - .3 * recoil
    body.rotation.y += .4 * recoil
    body.position.y += 40 * leave
  })
}

// The packet's palette has no orange: these are its red and its yellow mixed, and that orange dark, pale and bone-pale.
const brick = '#cf5b41', rust = '#a03b36', ember = '#e8926c', bone = '#fbd5b0'

// Two hundred years old and all skull. It has no teeth to speak of: it puts its head down and rams.
function orangeRoughy({ body, moves }: Rig) {
  const trunk: Knot[] = [[-46, 1, 0, 4.6, 3], [-38, 1, 0, 6.6, 4.4], [-31, 2, 0, 11, 7], [-22, 3, 0, 20, 11], [-11, 4, 0, 30.6, 14.4], [2, 4, 0, 35, 16.4], [14, 3, 0, 33, 17], [26, 1, 0, 25, 16]]
  body.tube(brick, trunk, 0, ember, 2)
  const tail = body.joint(-43, 1)
  tail.fin(rust, [[4, 5], [-8, 11], [-24, 27], [-31, 27], [-22, 9], [-15, 0], [-22, -9], [-31, -27], [-24, -27], [-8, -11], [4, -5]], 0, 2)
  body.fin(rust, soft([[-10, 31], [-15, 41], [-24, 38], [-34, 17], [-35, 6], [-21, 17]]), 0, 2)
  const crown = Array.from({ length: 5 }, (_, i) => {
    const spine = body.joint(12 - i * 5.4, 36 - i * .6, 0), h = 8 + i * 2.4
    spine.fin(rust, [[4, -4], [-1, h * .7], [-7, h * .5], [-7, -4]], 0, 1.4)
    spine.tube(ember, [[2, -4, 0, 2.2], [-3, h + 1, 0, .1]], 0, undefined, 2)
    return spine
  })
  body.fin(rust, soft([[-18, -14], [-24, -29], [-31, -30], [-36, -9], [-26, -6]]), 0, 2)
  // A keel of scutes, like a saw.
  for (let i = 0; i < 6; i++) {
    const x = 17 - i * 6.6, y = -28 + .034 * (x - 4) ** 2
    body.fin(p.cream, [[x, y - 1], [x - 10, y - 11.6], [x - 9, y + 3]], 0, 4)
  }
  const on = flank(trunk)
  for (let i = 0; i < 9; i++) {
    const x = -5 - (i % 3) * 9 - (i > 2 && i < 6 ? 4 : 0), y = 15 - Math.floor(i / 3) * 9 - (i % 3) * 1.6
    body.tube(rust, [[x + 2, y + 5, on(x + 2, y + 5), .3], [x - 1.6, y, on(x - 1.6, y) + .4, 1.1], [x + 2, y - 5, on(x + 2, y - 5), .3]], 0, undefined, 2)
  }
  const paddle = body.joint(0, -8, 16)
  paddle.fin(rust, soft([[4, 3], [-8, 6], [-24, 3], [-31, -5], [-22, -11], [-8, -9], [3, -5]]), 0, 2)
  for (let i = -1; i < 3; i++) paddle.tube(ember, [[0, -i * 1.4, 1.4, 1.2], [-25 + i * i * .8, -1 - i * 3.4, 1.4, .3]], 0, undefined, 1)
  // The skull is one plate of bone, spurred along the gill, with a ridge run out from it under the eye to the lip.
  const plate: Knot[] = [[-9, 1, 0, 34, 17.6], [0, 0, 0, 32, 18.4], [9, -2, 0, 26.4, 17.6], [17, -5, 0, 18, 15], [23, -8, 0, 10.6, 10], [26.6, -10, 0, 3.6, 4], [27.4, -10, 0, .1]]
  const skull = body.joint(21, 3), face = flank(plate)
  skull.tube(ember, plate, 0, ember, 3)
  const jaw = body.joint(20, -13)
  jaw.tube(brick, [[-12, -4, 0, 9, 13], [0, -6, 0, 9, 14], [12, -4, 0, 7, 11], [21, 2, 0, 4, 6], [27, 8, 0, 2, 3], [28, 9, 0, .2]], 0, ember, 3)
  const ridge = (points: XY[], thick: number) =>
    skull.tube(bone, points.map(([x, y], i): Knot => [x, y, face(x, y) + .3, i && i < points.length - 1 ? thick : .3]), 0, undefined, 2)
  ridge([[-6, 31], [-8, 20], [-8.6, 6], [-8.4, -8], [-6, -23]], 2.4)
  ridge([[-8, 2], [-4, -6], [4, -10.4], [13, -10], [21, -5]], 1.8)
  for (const [y, long] of [[13, 7], [3, 10], [-7, 7]] as const) skull.tube(bone, [[-7, y, face(-7, y) - .4, 2.6], [-8 - long, y + 1.4, face(-8, y) - .6, .1]], 0, undefined, 2)
  jaw.tube(rust, [[-1, 3, 13.4, .4], [10, 3, 11.4, 1.5], [19, 7, 7, 1.7], [27, 10, 0, 1.5]], 0, undefined, 3)
  eye(skull, 5, 6, 16.2, 9.6, p.heat)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    tail.rotation.y = (.4 * sin(t * 2.4) + .6 * strike) * live
    paddle.rotation.z = .2 * sin(t * 2.4 + 1) * live - .5 * strike + .6 * coil + .5 * recoil
    crown.forEach((spine, i) => { spine.rotation.z = .05 * sin(t * 1.6 - i * .7) * live + .7 * strike - .3 * coil - .2 * recoil + .5 * sink })
    jaw.rotation.z = -.06 - .06 * breath + .1 * strike - .4 * recoil - .3 * sink
    skull.rotation.z = -.12 * strike + .08 * recoil
    body.rotation.z += .26 * coil - .42 * strike
    body.position.x += 10 * strike - 6 * coil - 60 * leave
  })
}

// Its fangs do not fit its mouth: shut, the lower ones stand up past its eyes. To strike it throws its whole face open.
function viperfish({ body, moves }: Rig) {
  const coat = '#637996', belly = p.hunt, web = p.glass
  const trunk = body.joint(4, 0), radii = [[9.6, 7.6], [9.2, 7], [7.8, 6], [6.2, 4.8], [4.6, 3.6], [2.6, 2.2]] as const
  const back = lengths(trunk, coat, belly, radii, 15)
  const tail = back[4]!.joint(-14)
  tail.fin(web, [[3, 2], [-6, 6], [-17, 16], [-22, 15], [-12, 0], [-22, -15], [-17, -16], [-6, -6], [3, -2]], 0, 1.4)
  back[4]!.fin(web, [[2, 3], [-5, 11], [-9, 10], [-9, 2]], 0, 1.2)
  back[3]!.fin(web, [[-3, -4], [-9, -15], [-14, -13], [-17, -3]], 0, 1.2)
  back[1]!.fin(web, [[-2, -6], [-14, -22], [-18, -20], [-11, -5]], 5, 1.2)
  const lamps = back.map((part, i) => {
    const [r, d] = radii[i]!, row = part.joint(0, -.6 * r, .8 * d)
    for (const x of [-1, -6, -11]) row.oval(p.leaf, x, -x * .08, x * .05, 2.2 - i * .16, 2.2 - i * .16, 1.4, 0, 1)
    return row
  })
  const skull = trunk.joint(0, 1), jaw = trunk.joint(-2, -4)
  skull.fin(p.wine, [[-6, -2], [4, 1], [27, 5], [18, -4], [6, -9]], 0, 5)
  jaw.fin(p.wine, [[-4, -3], [12, -3], [30, -1], [16, 5], [4, 8]], 0, 5)
  skull.tube(coat, [[-13, -1, 0, 9.4, 7], [-4, 1.4, 0, 11, 8.6], [6, 4, 0, 11, 9.4], [16, 5.6, 0, 8.6, 8.6], [25, 5.6, 0, 5.2, 6], [31, 5, 0, 2.8, 3.4], [33, 4.6, 0, .2]], 0, belly, 3)
  eye(skull, 11, 7.6, 8, 6.2, p.heat)
  jaw.tube(coat, [[-6, 1, 0, 5, 6], [6, -5, 0, 5, 7.4], [20, -7, 0, 4.2, 7], [32, -4, 0, 3.4, 4.6], [38, 0, 0, 1.6, 2], [39, 1, 0, .2]], 0, belly, 3)
  const fang = (j: Joint, x: number, y: number, z: number, long: number, r: number) =>
    j.tube(p.foam, [[x, y, z, r], [x + 3, y + long * .36, z + 1.4, r * .86], [x + 1, y + long * .72, z + 1.6, r * .56], [x - 5, y + long, z + .6, .05]], 0, undefined, 3)
  fang(jaw, 34, -2, 2.6, 42, 2.5)
  fang(jaw, 24, -5, 5.6, 24, 2)
  fang(jaw, 14, -5, 7, 14, 1.6)
  fang(skull, 27, 4, 4, -26, 2.4)
  fang(skull, 18, 3, 7, -17, 1.9)
  const ray = trunk.joint(-10, 8)
  ray.tube(web, [[2, -2, 0, 2.3], [-5, 15, 0, 1.8], [2, 31, 0, 1.4], [20, 41, 0, 1.2], [42, 41, 0, 1.1], [57, 31, 0, 1]], 0, undefined, 4)
  const lure = ray.joint(57, 28)
  lure.oval(p.lure, 0, 0, 0, 4.4, 5.4, 4.4, 0, 1)
  lure.oval('#ffe5f4', .6, .6, 3.4, 2.2, 2.8, 1.6, 0, 1)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    back.forEach((part, i) => {
      part.rotation.z = (.06 + .15 * sin(t * 1.9 - i * .95 + 3.4)) * live * (1 - strike) + (i % 2 ? .3 : -.24) * coil + .13 * recoil + .1 * sink
      lamps[i]!.scale.setScalar(1 + .22 * sin(t * 3 - i) * live)
      lamps[i]!.visible = sink < .3 + i * .12
    })
    tail.rotation.y = .3 * sin(t * 3.2) * live
    skull.rotation.z = .02 * breath + .7 * strike + .1 * sink
    jaw.rotation.z = -.03 * breath - 1.08 * strike - .1 * coil - .16 * recoil - .3 * sink
    jaw.position.x = -2 + 5 * strike
    ray.rotation.z = .08 * sin(t * 1.4) * live - .3 * coil + .7 * strike + .5 * recoil - .4 * sink
    lure.scale.setScalar(1 + .1 * sin(t * 3) + .5 * coil - .8 * sink)
    trunk.rotation.z = .1
    body.position.x += 8 * strike - 60 * leave
  })
}

// Held like a snake's, then thrown: it bites three times in the one lunge.
function frilledShark({ body, moves }: Rig) {
  const coat = p.dusk, belly = p.opal, count = 12
  const neck = body.joint(28, 16)
  const rest = [.6, .3, .1, -.16, -.36, -.42, -.36, -.22, .02, .22, .3, .3]
  const back = lengths(neck, coat, belly, Array.from({ length: count + 1 }, (_, i): [number, number] => {
    const u = i / count
    return [.6 + 8.6 * cos(u * 1.5) ** .8, .6 + 7.8 * cos(u * 1.5) ** .9]
  }), 10.8)
  back[8]!.fin(coat, soft([[4, 5], [-6, 15], [-17, 17], [-15, 3]]), 0, 1.6)
  back[8]!.fin(coat, soft([[5, -4], [-4, -16], [-16, -17], [-13, -2]]), 0, 1.6)
  back[10]!.fin(coat, soft([[12, -3], [0, -11], [-18, -13], [-36, -3], [-30, 3], [-10, 5], [5, 5]]), 0, 1.4)
  // Six gills, each a red ruffle standing out of its slit; the first runs right under the throat.
  for (let i = 0; i < 6; i++) {
    const host = back[Math.floor(i / 1.5)]!, x = -1 - (i % 3) * 7.2 + (i % 3 === 2 ? 10.8 : 0), top = 9.4 - i * .5, foot = -15 + i * 1.1
    const edge = (k: number, wide: number): XY => [x - 3.4 * k + 2.6 * sin(PI * k) - wide * sin(PI * min(1, k + .12)) ** .5, top + (foot - top) * k]
    host.fin(p.red, [...Array.from({ length: 5 }, (_, k) => edge(k / 4, 0)), ...Array.from({ length: 11 }, (_, k) => edge(1 - k / 10, k % 2 ? 6.4 : 3.8))], 7.4 - i * .2, 1.4)
    host.tube(p.wine, Array.from({ length: 5 }, (_, k): Knot => [...edge(k / 4, .6), 8.6 - i * .2, k % 4 ? 1.1 : .2]), 0, undefined, 2)
  }
  const head = neck.joint(2)
  const jaw = head.joint(0, -4)
  head.fin(p.wine, [[-4, 0], [28, 2], [20, -3], [4, -6]], 0, 7)
  jaw.fin(p.wine, [[-4, -2], [26, -1], [14, 4], [2, 5]], 0, 7)
  head.tube(coat, [[-8, 1, 0, 8.8, 8.4], [4, 3, 0, 8.6, 10], [14, 4, 0, 7, 10], [24, 4, 0, 4.8, 8.4], [31, 3.4, 0, 2.6, 5.4], [33, 3, 0, .2]], 0, coat, 3)
  jaw.tube(coat, [[-8, 1, 0, 7.4, 8.4], [4, -2, 0, 5.8, 9.6], [14, -2.4, 0, 4.4, 9.4], [23, -1, 0, 3, 7.4], [30, 1, 0, 1.4, 4], [31, 1.4, 0, .2]], 0, belly, 3)
  for (let i = 0; i < 9; i++) {
    const x = 5 + i * 2.8, z = 10.4 - .011 * (x - 4) ** 2
    head.tube(p.foam, [[x, .6, z, 1.3], [x - 1.4, -5, z - .4, .05]], 0, undefined, 1)
    jaw.tube(p.foam, [[x - 1, 0, z - 1, 1.3], [x - 2.4, 5.4, z - 1.4, .05]], 0, undefined, 1)
  }
  eye(head, 13, 7.4, 8.4, 4.6, p.leaf)
  moves.push(({ t, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink, snap = .5 - .5 * cos(3 * PI * strike)
    back.forEach((part, i) => {
      const u = i / count
      part.rotation.z = (rest[i]! + .09 * sin(t * 1.6 - i * .55) * live) * (1 - .88 * strike)
        + (i ? .34 * cos(u * 7.4) : .4) * coil + .26 * cos(u * 9) * recoil - .04 * sink
    })
    head.rotation.z = -.12 + .3 * snap - .1 * coil + .2 * recoil
    jaw.rotation.z = -.22 - .7 * snap - .2 * recoil - .3 * sink
    body.position.x += 12 * strike - 60 * leave
  })
}

// The moon of the pool, and the one warm fish: it does not swim with its tail, it beats its wings.
function opah({ body, moves }: Rig) {
  const disc: Knot[] = Array.from({ length: 19 }, (_, i): Knot => {
    const u = i / 18, r = 3.4 + 35 * max(0, sin(PI * min(1, .03 + u * .97))) ** .62
    return [-40 + 80 * u, 1 - 5 * max(0, u - .5) ** 2 * 4, 0, u === 1 ? .2 : r, u === 1 ? .2 : 2 + r * .32]
  })
  body.tube(p.pink, disc, 0, p.red, 2)
  const on = flank(disc), rand = sequence(41)
  const tail = body.joint(-38, 1)
  tail.fin(p.red, soft([[4, 4], [-6, 9], [-18, 30], [-24, 32], [-17, 8], [-14, 0], [-17, -8], [-24, -32], [-18, -30], [-6, -9], [4, -4]]), 0, 2)
  // Its white spots, sown in turns like a sunflower's so that none run together.
  for (let i = 1; i < 26; i++) {
    const x = 31 * Math.sqrt(i / 26) * cos(i * 2.4) - 3, y = 31 * Math.sqrt(i / 26) * sin(i * 2.4) + 1, r = 1.7 + 1.3 * rand()
    if (Math.hypot(x - 26, y - 4) > 11) body.oval(p.foam, x, y, on(x, y) + .1, r, r, .8, 0, 1)
  }
  body.tube(p.red, [[32, -7, 7, .4], [37, -6.6, 5, 1.6], [40.6, -5, 0, 1.6]], 0, undefined, 2)
  eye(body, 26, 4, 11.4, 7, p.heat)
  const fins = [[body.joint(12, 32), 1], [body.joint(6, -34), -1]] as const
  for (const [fin, s] of fins) fin.fin(p.red, soft([[8, -5 * s], [3, 8 * s], [-10, 20 * s], [-32, 29 * s], [-22, 15 * s], [-18, 3 * s], [-32, -8 * s], [-12, -9 * s]]), 0, 2)
  const wing = body.joint(6, -2, 15.4)
  wing.rotation.y = .2
  wing.fin(p.red, soft([[5, 3], [-10, 7], [-30, 14], [-52, 30], [-44, 10], [-26, -4], [-8, -8], [3, -5]]), 0, 2)
  moves.push(({ t, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink, beat = sin(t * 2.6) * live
    wing.rotation.z = -.1 - .4 * beat - .8 * coil + 1.3 * strike + .4 * recoil
    wing.rotation.x = .3 * beat
    fins.forEach(([fin, s]) => { fin.rotation.z = s * (.06 * beat + .6 * strike - .2 * coil - .2 * recoil) })
    tail.rotation.y = .16 * beat + .5 * strike
    body.position.y += 1.6 * beat
    body.rotation.z += .3 * coil - .1 * strike
    body.rotation.y += .25 * strike - .3 * coil
    body.position.x -= 60 * leave
  })
}

// It fills itself with water and holds it. A blow is the whole of it swelling at you; hit, it loses the lot.
function coffinfish({ body, moves }: Rig) {
  const bag = body.joint(), coat = p.pink, web = p.rose, on = (x: number, y: number) => 25 * Math.sqrt(max(0, 1 - (x / 28) ** 2 - (y / 25) ** 2))
  bag.oval(coat, 0, 0, 0, 28, 25, 25, 0, 0, p.lure)
  for (const [x, y, r] of [[-14, 12, 3.6], [-4, 18, 3], [-18, 1, 2.8], [-6, 5, 4], [-10, -9, 3.2], [4, -4, 2.6], [5, 10, 2.4], [-22, 9, 2.2], [-1, -14, 2.6]] as const) {
    bag.oval(p.heat, x, y, on(x, y), r, r, .9)
  }
  const tail = body.joint(-24, -2)
  tail.tube(coat, [[8, 0, 0, 12], [-3, -1, 0, 8], [-14, 0, 0, 5, 4], [-20, 0, 0, 3.4]], 0, p.lure, 3)
  tail.fin(web, soft([[-15, 4], [-25, 11], [-35, 11], [-38, 0], [-35, -11], [-25, -11], [-15, -4]]), 0, 2)
  for (let i = -1; i < 2; i++) tail.tube(coat, [[-16, i * 1.6, 1.4, 1.2], [-34, i * 6.6, 1.4, .4]], 0, undefined, 1)
  const face = body.joint()
  eye(face, 14, 16.4, 17.4, 6.8, p.hunt)
  face.tube(p.wine, [[11, -4, 23, .4], [19, 3, 18, 1.8], [25, 7, 10, 2], [27.6, 8, 0, 1.6]], 0, undefined, 3)
  face.tube(p.lure, [[12, -7, 23, .6], [20, -.6, 17.6, 2.2], [26, 3.6, 9, 2.4], [28.6, 4.6, 0, 1.8]], 0, undefined, 3)
  face.tube(web, [[20, 20, 4, 2.2], [25, 25, 5, 1.5], [31, 26, 6, 1.4]], 0, undefined, 3)
  face.oval(p.foam, 32, 25, 6, 3.4, 3, 3)
  const hands = ([[-7, -16, 20, 0, 1], [14, -18, 13, PI, .74], [6, -17, -14, PI, .9]] as const).map(([x, y, z, beat, k]) => {
    const hand = body.joint(x, y, z)
    hand.scale.setScalar(k)
    hand.tube(coat, [[-3, 7, -4, 7], [-3, -1, 1, 5.4], [0, -8, 3, 4.4], [2, -11, 4, 3]], 0, p.lure, 2)
    hand.oval(web, 2, -11, 4, 6, 4.4, 4, -.2)
    for (let i = 0; i < 4; i++) {
      const a = -2.1 + i * .62, c = cos(a), s = sin(a)
      hand.tube(web, [[2 + 3 * c, -11 + 3 * s, 5, 2], [3 + 9 * c, -11 + 7 * s, 5.6, 2.2], [3 + 12 * c, -11 + 9 * s, 5.6, 1.5], [3 + 13 * c, -11 + 9.8 * s, 5.6, .1]], 0, undefined, 1)
    }
    return { hand, beat, x, y, z }
  })
  const puff = body.joint()
  for (const [x, y, r] of [[8, 0, 4], [18, 4, 6], [20, -7, 5], [32, 1, 5], [40, 8, 3], [42, -5, 2.4]] as const) puff.oval(p.foam, x, y, y, r, r, r, 0, 0, p.hunt)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    const full = 1 + .05 * breath * live + .5 * strike - .14 * coil, flat = 1 - .36 * recoil - .4 * sink
    bag.scale.set(full * (1 + .1 * recoil), full * flat, full)
    bag.position.y = 10 * strike
    face.scale.setScalar(full)
    face.position.set(2 * recoil, 10 * strike - 7 * recoil - 7 * sink, 0)
    tail.position.x = -24 - 12 * strike
    tail.rotation.z = .06 * breath + .3 * strike - .2 * recoil
    tail.rotation.y = .3 * sin(t * 1.4) * live
    for (const { hand, beat, x, y, z } of hands) {
      hand.position.set(x * (1 + .2 * strike), y - 4 * strike, z * (1 + .3 * strike))
      hand.rotation.z = .3 * sin(t * 1.4 + beat) * live + .6 * strike - .3 * recoil
    }
    puff.visible = recoil > .02
    puff.position.set(26, 0, 6)
    puff.scale.setScalar(max(.01, recoil))
    body.position.y += -4 * coil
    body.position.x -= 60 * leave
  })
}

// A barreleye with a mirror for a sole. It rears up and turns the light on whoever threw it.
function mirrorbelly({ body, moves }: Rig) {
  const coat = p.iris, trunk: Knot[] = [[-40, -5, 0, 3.4, 2.6], [-32, -4.4, 0, 5, 4], [-22, -1, 0, 9.5, 6.5], [-10, 2, 0, 13.6, 9], [4, 4, 0, 15.6, 10.5], [16, 3, 0, 14, 10.5], [26, -1, 0, 9.6, 8.5], [34, -4, 0, 5.4, 5], [39, -5, 0, 3, 3], [41, -5, 0, .2]]
  body.tube(coat, trunk, 0, p.moss, 3)
  const tail = body.joint(-37, -5)
  tail.fin(p.moss, [[4, 3], [-6, 7], [-18, 17], [-22, 15], [-13, 0], [-22, -15], [-18, -17], [-6, -7], [4, -3]], 0, 1.6)
  body.fin(p.moss, soft([[-11, 11], [-19, 20], [-29, 22], [-30, 12], [-29, 2]]), 0, 1.6)
  const on = flank(trunk)
  for (let i = 0; i < 10; i++) {
    const x = 1 - (i % 4) * 8 - (i > 3 && i < 8 ? 4 : 0) - (i > 7 ? 8 : 0), y = 11 - Math.floor(i / 4) * 7 - (i % 4) * 1.4
    body.tube(p.moss, [[x + 2, y + 4, on(x + 2, y + 4), .3], [x - 1.4, y, on(x - 1.4, y) + .3, .9], [x + 2, y - 4, on(x + 2, y - 4), .3]], 0, undefined, 2)
  }
  body.tube(p.moss, [[27, -7, 7.6, .3], [34, -6.4, 5, 1.2], [40, -5.4, 0, 1]], 0, undefined, 3)
  // Two barrels, side by side, looking straight up out of the crown.
  for (const [x, z] of [[13, -6], [18, 6]] as const) {
    body.tube(coat, [[x - 2, 2, z - 2, 9], [x - .6, 11, z, 7.6], [x, 17, z + .6, 7]], 0, coat, 2)
    eye(body, x + .4, 19.4, z + 3.4, 6.8, p.leaf)
  }
  const paddle = body.joint(6, -2, 11)
  paddle.fin(p.moss, soft([[3, 2], [-10, 4], [-24, 2], [-14, -5], [2, -4]]), 0, 1.4)
  const sole = body.joint(-1, -15)
  sole.rotation.x = 1.12
  sole.fin(p.moss, soft([[42, 0], [32, 12], [8, 17], [-18, 15], [-36, 8], [-40, 0], [-36, -8], [-18, -15], [8, -17], [32, -12]]), -2, 2)
  sole.fin(p.hunt, soft([[38, 0], [29, 9.6], [7, 14], [-17, 12.4], [-33, 6.4], [-36, 0], [-33, -6.4], [-17, -12.4], [7, -14], [29, -9.6]]), -.4, 2, 1)
  for (const [x, w] of [[18, 7], [4, 2.4], [-14, 5]] as const) sole.fin(p.foam, [[x - 6, -11], [x - 6 + w, -11], [x + 6 + w, 10.6], [x + 6, 10.6]], .8, 1.6, 1)
  // What the mirror throws back: one sheet of light, standing out from it, its edge in rays.
  const flash = sole.joint(0, 0, 2)
  flash.rotation.x = PI / 2
  const burst = (wide: number, long: number): XY[] => [[-30 * wide, 0], ...Array.from({ length: 13 }, (_, i): XY => {
    const u = i / 6 - 1
    return i % 2 ? [u * 40 * wide, long * .62 - 12 * u * u] : [u * 56 * wide, long - 26 * u * u]
  }), [30 * wide, 0]]
  flash.fin(p.hunt, burst(1, 60), 0, 1, 1)
  flash.fin(p.core, burst(.82, 50), -2, 1, 1)
  flash.fin(p.foam, burst(.58, 36), -4, 1, 1)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    tail.rotation.y = (.4 * sin(t * 2.8) + .4 * strike) * live
    paddle.rotation.z = .2 * sin(t * 2.8 + 1) * live - .3 * strike
    flash.visible = strike > .02
    flash.scale.set(.6 + .4 * strike, max(.01, strike), 1)
    body.rotation.z += -.6 * coil + 1.3 * strike + .04 * breath
    body.rotation.x += -.3 * strike + .3 * recoil
    body.rotation.y += .3 * recoil
    body.position.x -= 60 * leave
  })
}

export const lights = {
  alarm_jelly: { home: 'sparks', make: alarmJelly },
  orange_roughy: { home: 'sparks', make: orangeRoughy },
  viperfish: { home: 'sparks', make: viperfish },
  frilled_shark: { home: 'sparks', make: frilledShark },
  opah: { home: 'blue', make: opah },
  coffinfish: { home: 'blue', make: coffinfish },
  mirrorbelly: { home: 'sparks', make: mirrorbelly },
} satisfies Record<string, Made>
