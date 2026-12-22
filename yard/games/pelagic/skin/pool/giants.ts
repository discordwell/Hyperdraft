// The great ones of the pool, most of which join as young. Keys are the cards' keys with an underscore for a hyphen.
import * as T from 'three'
import { p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import { eye, type Joint, type Knot, type V, type XY } from '../sculpt.ts'
import type { Made } from './make.ts'

const { sin, cos, PI, max, min, sqrt } = Math
const { lerp, smoothstep: ease } = T.MathUtils
/** A shade between two of the palette's colours. */
const blend = (a: string, b: string, t: number) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString()
/** A fin's outline drawn as one soft curve through its points. */
const soft = (points: XY[]) => new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x, y, 0)), true)
  .getPoints(points.length * 2).slice(0, -1).map((v): XY => [v.x, v.y])

/** A part in one skin, laid anew in each frame: `to` says where a point goes from its place in the drawing. */
function supple(j: Joint) {
  let drawn: ArrayLike<number> = [], laid = false
  return (to: (x: number, y: number, z: number) => V) => {
    const mesh = j.children.find(child => child instanceof T.Mesh)
    if (!mesh) {
      // The flat drawing has no mesh. It is laid once, at rest.
      if (!laid) j.deform(to)
      laid = true
      return
    }
    const place = mesh.geometry.getAttribute('position')
    if (!drawn.length) {
      drawn = place.array.slice()
      mesh.traverse(it => { it.frustumCulled = false })
    }
    for (let i = 0; i < place.count; i++) place.setXYZ(i, ...to(drawn[3 * i]!, drawn[3 * i + 1]!, drawn[3 * i + 2]!))
    place.needsUpdate = true
    mesh.geometry.computeVertexNormals()
  }
}

/** The line a long body lies on: from (x, y) back, `long` in all, turned at each `u` of the way as `turn` says. The body is drawn straight, from 0 to -long. */
function line(long: number, taut: number, x: number, y: number, turn: (u: number) => number) {
  const n = 60, step = long / n, at = [{ x, y, a: turn(0) }]
  for (let i = 1; i <= n; i++) {
    const a = turn((i - .5) / n)
    x -= step * taut * cos(a)
    y -= step * taut * sin(a)
    at.push({ x, y, a: turn(i / n) })
  }
  return (px: number, py: number, pz: number): V => {
    const s = min(n, max(0, -px / step)), i = min(n - 1, Math.floor(s)), k = s - i, from = at[i]!, to = at[i + 1]!
    const a = lerp(from.a, to.a, k), over = (px + s * step) * taut
    return [lerp(from.x, to.x, k) + over * cos(a) - py * sin(a), lerp(from.y, to.y, k) + over * sin(a) + py * cos(a), pz]
  }
}

// A thin fish over the meal it has just had. The stomach is glass: the meal is curled up in it, and still turns over.
function blackSwallower({ body, moves }: Rig) {
  const coat = blend(p.plum, p.dusk, .42), web = p.dusk, glass = p.glass
  const rear = body.joint(-24, 22), tail = rear.joint(-34, 3)
  body.tube(coat, [[-28, 22, 0, 8, 6], [-8, 22, 0, 9.4, 8], [12, 22, 0, 10, 9], [26, 22, 0, 9.4, 9]], 0, p.lilac, 5)
  rear.tube(coat, [[5, 0, 0, 8, 6], [-14, 1, 0, 6, 4.6], [-32, 3, 0, 3.6, 3], [-40, 4, 0, 0]], 0, p.lilac, 5)
  tail.fin(web, [[5, 2.6], [-6, 8], [-18, 21], [-23, 20], [-15, 3], [-13, 0], [-16, -4], [-23, -17], [-18, -19], [-6, -8], [5, -2.6]], 0, 1.5)
  body.fin(web, [[8, 28], [2, 42], [-3, 40], [-6, 35], [-12, 28]], -1, 1.2)
  rear.fin(web, soft([[2, 5], [-4, 17], [-10, 19], [-20, 11], [-30, 6], [-20, 3]]), -1, 1.2)
  rear.fin(web, soft([[-8, -4], [-13, -14], [-18, -15], [-26, -7], [-30, -1], [-20, 0]]), -1, 1.2)
  // The sac hangs from the back, so that it swings.
  const sac = body.joint(-9, 20), R = 32, H = 30, D = 25, cy = -30
  const on = (x: number, y: number, out = 0) => D * sqrt(max(0, 1 - (x / R) ** 2 - ((y - cy) / H) ** 2)) + out
  sac.oval(coat, 0, 0, 0, 25, 8, 9, 0, 0, glass)
  sac.oval(glass, 0, cy, 0, R, H, D, 0, 0, p.core)
  const meal = sac.joint(0, cy), dim = blend(p.scale, p.glass, .16)
  const curl = Array.from({ length: 9 }, (_, i): Knot => {
    const a = -.42 + i * .55, r = 16.5 - i * .2, x = r * cos(a) - 1, y = r * sin(a)
    return [x, y, on(x, y + cy, -1), [7.4, 9.6, 10.4, 10, 8.8, 7.2, 5.4, 3.8, 2.6][i]!, 2.6]
  })
  meal.tube(dim, curl, 0, undefined, 4)
  const [hx, hy, hz] = curl[0]!, [tx, ty, tz] = curl[8]!
  meal.oval(dim, hx - .6, hy - 3, hz, 7.4, 8.4, 2.6, .2)
  meal.fin(dim, [[tx - 2, ty + 3], [tx - 3, ty - 10], [tx + 4, ty - 6], [tx + 13, ty - 9], [tx + 9, ty + 2], [tx + 1, ty + 4]], tz + .6, 1.6)
  meal.fin(dim, [[3, 21], [-3, 26.4], [-13, 23.6], [-19, 16], [-12, 13]], on(-8, 21 + cy, -2), 1.6)
  meal.oval(p.core, hx - 1.4, hy - .6, hz + 2.8, 3, 3, .8, 0, 1)
  meal.oval(p.pupil, hx - 1.2, hy - .8, hz + 3.4, 1.7, 1.7, .8, 0, 1)
  meal.tube(p.foam, [[hx - 5, hy - 7.4, hz + 2, .2], [hx - 1.4, hy - 8.6, hz + 2.2, .9], [hx + 2, hy - 10, hz + 2, .2]], 1, undefined, 2)
  // What lies over the meal is the skin itself: its shine and its stretched veins.
  for (const s of [-1, 1]) {
    sac.tube(p.hunt, [-1, -6, -15, -30, -43, -51].map((y, i): Knot => {
      const x = s * [9, 17, 25, 27, 22, 12][i]! * .97
      return [x, y - 4, on(x, y - 4, 1), i % 5 ? 1 : .1]
    }), 1)
  }
  sac.tube(p.foam, [-9, -15, -24].map((y, i): Knot => { const x = [-15, -23, -26][i]!; return [x, y, on(x, y, 1.6), [.4, 2.4, .3][i]!] }), 1)
  const paddle = body.joint(12, 18, 9)
  paddle.fin(web, soft([[3, 2], [-7, 1], [-19, -5], [-22, -11], [-13, -12], [-2, -5]]), 0, 1.4)
  const skull = body.joint(24, 23), jaw = body.joint(24, 18)
  skull.fin(p.wine, [[-4, -4], [0, 3], [26, 3], [15, -5], [4, -8]], 0, 3)
  jaw.fin(p.wine, [[-2, -2], [25, -1], [14, 6], [4, 8]], 0, 3)
  skull.tube(coat, [[-8, 0, 0, 7, 7], [-1, 1, 0, 9.4, 9], [12, 3, 0, 8.4, 8], [25, 3, 0, 5, 6], [35, 2, 0, 2.8, 3.6], [38, 2, 0, .1]], 0, web, 5)
  jaw.tube(coat, [[-6, 0, 0, 6, 7], [6, -3, 0, 5.4, 7], [22, -3, 0, 4, 5], [34, 0, 0, 2.4, 3], [38, 2, 0, .1]], 0, p.lilac, 5)
  eye(skull, 14, 6, 6, 6, p.hunt)
  for (let i = 0; i < 5; i++) {
    const x = 13 + i * 5, h = [6, 10, 7, 10, 7][i]!
    skull.tube(p.foam, [[x, 0, 5 - i * .4, 1.5], [x + .4, -h * .5, 5.4 - i * .4, 1], [x - 1, -h, 5 - i * .4, .05]], 0, undefined, 2)
    jaw.tube(p.foam, [[x - 2, 0, 5 - i * .4, 1.5], [x - 1.6, h * .45, 5.4 - i * .4, 1], [x - 3, h * .9, 5 - i * .4, .05]], 0, undefined, 2)
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    sac.rotation.z = .07 * sin(t * 1.2) * live + .16 * coil - .34 * strike - .34 * recoil
    sac.scale.set(1 + .025 * breath + .13 * strike - .08 * coil + .1 * recoil, 1 - .02 * breath + .1 * strike + .04 * coil - .18 * recoil - .12 * sink, 1 + .1 * strike)
    meal.rotation.z = (.1 * sin(t * 1.9) + .07 * sin(t * 5.3)) * live + .5 * recoil - .5 * strike
    skull.rotation.z = .16 + .03 * breath + .62 * strike - .08 * coil - .1 * recoil
    jaw.rotation.z = -.2 - .04 * breath - .78 * strike + .12 * coil + .12 * recoil - .2 * sink
    rear.rotation.z = -.06 + .05 * breath + .24 * coil - .14 * strike - .4 * recoil
    rear.rotation.y = .16 * sin(t * 2.6) * live
    tail.rotation.y = (.45 * sin(t * 2.6 - .8) + .5 * strike) * live
    paddle.rotation.z = .3 * sin(t * 3.1) * live - .5 * strike + .5 * recoil
    // Dead, it floats up on the gas of its own meal, belly to the top.
    body.rotation.x += 2.6 * sink
    body.position.y += 46 * sink
    body.position.x += 9 * strike - 60 * leave
  })
}

// All head: a moon with two tall fins, and a rudder where a tail should be.
function oceanSunfish({ body, moves }: Rig) {
  const moon = p.belly, shade = p.lilac, web = p.dusk
  const rudder = body.joint(-33)
  // Seven round scallops, one after another down the hem.
  const hem: XY[] = [[1, 27]]
  for (let i = 0; i <= 28; i++) {
    const a = 1.12 - i * .08, r = 1.5 + 4.6 * Math.abs(sin(i * PI / 4))
    hem.push([2 - (11 + r) * cos(a), (31 + r * .8) * sin(a)])
  }
  rudder.fin(web, [...hem, [1, -27]], 0, 3)
  for (let i = -3; i <= 3; i++) rudder.tube(shade, [[0, i * 7.4, 2, 1.6], [-14.6 + i * i * .7, i * 9.2, 2, .4]], 0, undefined, 1)
  const [high, low] = [1, -1].map(s => {
    const fin = body.joint(-20, 30 * s)
    fin.fin(web, soft([[14, -8 * s], [9, 12 * s], [1, 28 * s], [-8, 41 * s], [-14, 42 * s], [-15, 32 * s], [-15, 13 * s], [-13, -6 * s]]), -1, 3)
    for (let i = 0; i < 3; i++) fin.tube(shade, [[7 - i * 7, 4 * s, 1, 1.8], [2 - i * 6, 20 * s, 1.4, 1.4], [-8 - i * 2.4, (35 - i * 3) * s, 1, .3]], 0, undefined, 2)
    return fin
  }) as [Joint, Joint]
  body.tube(moon, [[-37, 0, 0, 31, 4], [-32, 0, 0, 36, 7], [-20, 0, 0, 41, 11], [-6, 0, 0, 43, 14], [8, 0, 0, 42, 14.6], [20, 0, 0, 37.6, 14], [30, -.4, 0, 30, 12.6], [38, -.8, 0, 21, 10], [43, -1.2, 0, 13, 7.6], [47, -1.4, 0, 6.4, 5], [48.6, -1.4, 0, .1]], 0, p.foam, 3)
  // Its seas and craters.
  const sea = blend(moon, shade, .72)
  for (const [x, y, a, b, r] of [[-14, 21, 14, 8, .3], [-27, 2, 6, 9, 0], [6, 31, 6, 3.6, -.2], [-14, -25, 11, 6, .2], [11, -25, 4, 3.2, 0], [-26, 32, 4, 3, 0], [31, -14, 3, 2.4, 0]] as const) {
    body.oval(sea, x, y, 14.2 * sqrt(max(.1, 1 - (y / 43) ** 2 - (max(0, x - 8) / 46) ** 2)) - .8, a, b, 1.6, r)
  }
  const paddle = body.joint(1, -5, 14)
  paddle.fin(blend(web, shade, .45), soft([[3, 3], [-5, 11], [-14, 12], [-20, 5], [-19, -4], [-11, -8], [2, -4]]), 0, 2)
  for (let i = 0; i < 4; i++) paddle.tube(web, [[0, 0, 1.4, 1.2], [-10, 3.6 - i * 2.6, 1.6, 1], [-17, 8.4 - i * 4.4, 1.4, .3]], 0, undefined, 2)
  body.tube(p.rose, [[43, 5, 5, 2], [48.4, 4, 2, 2.8], [50.6, -1.4, 1, 3], [48, -6.8, 2, 2.8], [42.6, -7.6, 5, 1.8]], 0, p.pink)
  body.oval(p.pupil, 47.4, -1.4, 2.6, 2.4, 3, 3, 0, 1)
  eye(body, 25, 9, 12.4, 7.6, p.hunt)
  body.tube(web, [[11, 6, 14, .2], [8.6, -2, 14.8, 1.7], [11, -10, 14, .2]])
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink, scull = .5 * sin(t * 1.8) * live + .5 * coil
    // Both fins fall to the same side at once, and the rudder follows.
    high.rotation.x = scull - .3 * strike
    low.rotation.x = -scull + .3 * strike
    high.rotation.z = .06 * breath - .5 * strike + .3 * recoil
    low.rotation.z = -.06 * breath - .24 * strike - .3 * recoil
    rudder.rotation.y = .42 * sin(t * 1.8 - 1) * live + .4 * strike
    paddle.rotation.y = .4 * sin(t * 3.4) * live
    paddle.rotation.z = .3 * recoil - .4 * strike
    // It leaps and comes down edge first, the tall fin before it like an axe. Struck, it turns about like a coin.
    body.rotation.x += .1 * sin(t * .8) * live + 1.15 * sink
    body.rotation.y += .1 - 1.05 * recoil
    body.rotation.z += .04 + .4 * coil - .86 * strike - .3 * recoil + .5 * sink
    body.position.y += 18 * strike - 10 * coil
    body.position.x += 8 * strike - 60 * leave
  })
}

// A ribbon of silver that hangs in the water with its head at the top.
function giantOarfish({ body, moves }: Rig) {
  const coat = '#becad5', under = blend(coat, p.opal, .5), long = 206, cut = .8
  const high = (u: number) => (8.8 + 1.6 * sin(PI * min(1, u * 2))) * (1 - u ** 2.6) ** .8
  // One smooth skin to the cut, and the end of the tail beyond it, that it can drop.
  const [ribbon, end] = [[0, cut], [cut, 1]].map(([from, to]) => {
    const part = body.joint(), n = Math.round((to! - from!) * 44)
    const us = Array.from({ length: n + 1 }, (_, i) => lerp(from!, to!, i / n))
    const fin = us.map((u): Knot => { const h = high(u), up = 4 * (1 - u ** 4); return [-u * long, h + up * .55, -.6, max(.1, up), .9] })
    part.tube(p.red, [[-from! * long + 2, high(from!), -.6, 2, .9], ...fin], 1, undefined, 2)
    part.tube(coat, [[-from! * long + (from ? 1 : 5), 0, 0, high(from!) * .8, high(from!) * .3], ...us.map((u): Knot => [-u * long, 0, 0, max(.1, high(u)), max(.1, high(u) * .42)])], 0, under, 2)
    part.oval(p.rose, -cut * long + (from ? .6 : -.6), 0, -.6, 1.2, high(cut) * .92, high(cut) * .32)
    for (let u = from! + .03, i = 0; u < min(to!, .95); u += .05, i++) {
      const h = high(u)
      part.oval(p.dusk, -u * long, h * (i % 2 ? .34 : -.2), h * .38, 1.5, 3 - 1.8 * u, 1, i % 2 ? .5 : -.5)
    }
    return supple(part)
  }) as [ReturnType<typeof supple>, ReturnType<typeof supple>]
  const head = body.joint()
  head.tube(coat, [[-6, 0, 0, 8.8, 4.4], [2, .4, 0, 10.4, 6], [10, .4, 0, 9.6, 6], [17, -1, 0, 6.6, 5], [21, -2, 0, 3.8, 3.4], [22, -2, 0, .1]], 0, under, 5)
  eye(head, 9, 2.4, 5, 5.4, p.iris)
  const mouth = head.joint(17, -4)
  mouth.tube(p.pink, [[-4, 2, 0, 4.4, 4], [4, 0, 0, 4.2, 4], [7, -.6, 0, 3.4]], 0, p.rose, 3)
  mouth.oval(p.wine, 7, -.6, 0, 1.4, 3, 2.8)
  // The crest is the first rays of the fin along the back, each with a small flag, in three bunches.
  const crest = [[0, 1], [2, 3, 4], [5, 6]].map(bunch => {
    const joint = head.joint(4, 5)
    for (const i of bunch) {
      const a = -.42 + i * .31, long = [31, 41, 46, 45, 41, 34, 25][i]!, x = 6 - i * 2.4
      const at = (along: number, bend: number): [number, number, number] => [x - sin(a) * along + bend * cos(a), cos(a) * along + bend * sin(a), 0]
      joint.tube(p.red, [[...at(-1, 0), 2], [...at(long * .4, 1), 1.6], [...at(long * .75, 0), 1.3], [...at(long, -4), 1]], 0, p.lure, 3)
      const [fx, fy] = at(long + 1, -5)
      joint.oval(p.red, fx, fy, 0, 4.8, 2.8, 1.4, a + 2.4)
    }
    return joint
  })
  const oars = [0, 1].map(i => {
    const oar = head.joint(-3 - i * 3, -7, i ? -3 : 4), long = 44 - i * 6
    oar.tube(p.red, [[0, 2, 0, 2], [3, -long * .4, 0, 1.4], [-1, -long * .75, 0, 1.2], [3, -long, 0, 1]], 0, p.lure, 4)
    oar.oval(p.red, 3.6, -long - 3, 0, 3.2, 6, 1.4, .2)
    return oar
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    // It rears, then throws itself out like a lance, the crest standing straight up and both oars flung ahead.
    const x = 20 + 30 * strike - 12 * coil - 6 * recoil, y = 44 - 22 * strike + 8 * coil
    const lie = (u: number) => (2.8 * ease(u, -.05, .32) - 2.9 * ease(u, .42, .82)) * (1 - .72 * strike) + .5 * coil * (1 - u)
      - (.3 + .3 * coil - .12 * strike) * (1 - ease(u, 0, .12))
      + .16 * sin(u * 8 - t * 1.7 * live) * (.4 + u) + recoil * .7 * sin(u * 9) - 1.2 * sink * ease(u, 0, .4)
    const at = line(long, 1 - .25 * strike, x, y, lie)
    ribbon(at)
    // Struck, it drops the end of its tail, and lives.
    end((px, py, pz) => { const [ex, ey] = at(px, py, pz); return [ex - 15 * recoil, ey - 14 * recoil, pz] })
    head.position.set(x, y, .4)
    head.rotation.z = lie(0)
    mouth.position.x = 17 + 6 * strike
    crest.forEach((ray, i) => {
      ray.rotation.z = .06 * sin(t * 1.7 - i * .9) * live + (i - 1) * .18 * strike + .35 * coil + (1.1 - .15 * i) * recoil + .4 * sink
      ray.scale.y = 1 + .12 * strike
    })
    oars.forEach((oar, i) => {
      oar.rotation.z = .35 - i * .3 + .16 * sin(t * 1.4 - i * 1.3) * live + (1.2 - i * .3) * strike - .4 * coil - .6 * recoil
    })
    body.rotation.z += .02 * breath
    body.position.x -= 60 * leave
  })
}

// Four hundred years old and as heavy as a log. Everything that stands out from it is too small for it.
function greenlandShark({ body, moves }: Rig) {
  const coat = p.shark, pale = blend(p.shark, p.belly, .5), web = p.whale
  const rear = body.joint(-24, 0), tail = rear.joint(-36, 1)
  body.tube(coat, [[-34, 0, 0, 12, 9], [-25, 0, 0, 19.4, 15], [-12, -1, 0, 23.6, 20], [6, -2, 0, 25, 22], [20, -1, 0, 23.4, 21.4], [27, 0, 0, 17, 15], [30, 0, 0, .1]], 4, pale, 5)
  rear.tube(coat, [[8, 0, 0, 18, 14], [-2, 0, 0, 19, 14.6], [-13, .6, 0, 14, 10], [-26, 1, 0, 8.4, 6], [-38, 1, 0, 5.4, 4]], 4, pale, 4)
  tail.tube(coat, [[6, 0, 0, 5.4, 4], [-9, 5, 0, 4, 3], [-26, 20, 0, 1.4]], 0, coat, 3)
  tail.fin(web, soft([[5, 4], [-8, 14], [-22, 30], [-32, 33], [-32, 22], [-24, 6], [-17, -2], [-17, -9], [-15, -14], [-9, -13], [-2, -9], [5, -4]]), 0, 2.4)
  body.fin(web, soft([[4, 20], [-2, 28], [-8, 30], [-12, 27], [-13, 18]]), 0, 2)
  rear.fin(web, soft([[-14, 10], [-19, 17], [-24, 17.6], [-27, 13], [-29, 5]]), 0, 2)
  rear.fin(web, soft([[-10, -11], [-16, -18], [-22, -18], [-24, -12], [-22, -5]]), 2, 2)
  const paddle = body.joint(8, -14, 17)
  paddle.fin(web, soft([[7, 2], [-5, 1], [-15, -6], [-18, -14], [-11, -16], [-1, -11], [7, -4]]), 0, 2.4)
  for (let i = 0; i < 5; i++) body.tube(p.scale, [[17 - i * 3.4, 6, 20.6, .1], [15.4 - i * 3.4, -1, 22, 1.4], [17 - i * 3.4, -9, 20.8, .1]], 0, undefined, 2)
  const skull = body.joint(28, 0), jaw = body.joint(19, -11)
  skull.tube(p.wine, [[-10, -8, 0, 5, 13], [6, -8, 0, 5.4, 14], [18, -6.4, 0, 4.4, 11.6], [27, -4, 0, 3, 8], [31, -2, 0, .1]], 0, p.rose)
  jaw.tube(p.wine, [[-12, -1, 0, 5, 12], [8, -1, 0, 4.8, 13], [19, -1, 0, 3.7, 9.4], [26, 0, 0, .1]], 0, p.rose)
  skull.tube(coat, [[-14, 2, 0, 20, 19], [-6, 4, 0, 19.4, 21], [6, 5.4, 0, 18, 20.4], [17, 5.4, 0, 15.6, 18.4], [26, 4.6, 0, 12, 14.6], [32, 3.6, 0, 7.6, 9.6], [35, 3, 0, 3.6, 5], [36, 2.8, 0, .1]], 4, coat, 6)
  jaw.tube(coat, [[-14, -2, 0, 9, 16], [-3, -4, 0, 9.4, 18], [10, -4.4, 0, 7.4, 16], [20, -3, 0, 5, 11.4], [27, -.8, 0, 2.6, 6], [29, 0, 0, .1]], 4, pale, 5)
  for (let i = 0; i < 6; i++) jaw.fin(p.foam, [[i * 3.4 + 5, 1], [i * 3.4 + 6.2, 7], [i * 3.4 + 8.2, .6]], 9 - i * .7, .8)
  for (let i = 0; i < 6; i++) skull.fin(p.foam, [[i * 3.4 + 9, i * .7 - 8], [i * 3.4 + 9.8, i * .7 - 12.6], [i * 3.4 + 11.6, i * .7 - 8]], 12.4 - i * .8, .8)
  eye(skull, 15, 7, 17, 5, p.cream)
  // The guest that hangs from the eye of nearly every one of them.
  const guest = skull.joint(12, 5, 20.2)
  guest.tube(p.pink, [[1, 1, 0, 2, 1], [-3, -1, .6, 1.3], [-7, -3, .8, 1.5], [-10, -4.4, .8, 1.1]], 0, p.rose, 3)
  for (const s of [-1, 1]) guest.tube(p.pink, [[-9, -4, .8, 1], [-14, -5.2 + s * 1.8, 1.4, 1], [-19, -5.6 + s * 2.4, 1, .2]], 0, undefined, 3)
  // The scars of a long life.
  for (const [x, y, dx, dy] of [[-4, 13, 9, -5], [-9, 9, 9, -5], [-18, -5, 6, 4]] as const) {
    const z = (v: number) => 21.4 * sqrt(max(.1, 1 - ((v + 2) / 24) ** 2))
    body.tube(p.belly, [[x, y, z(y), .1], [x + dx * .5, y + dy * .5, z(y + dy * .5) + .6, 1], [x + dx, y + dy, z(y + dy), .1]], 0, undefined, 2)
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    // It takes hold and rolls its whole weight over, the way it cuts a plug out of a carcass.
    rear.rotation.y = .16 * sin(t * .9) * live + .4 * strike - .3 * coil
    tail.rotation.y = .4 * sin(t * .9 - .9) * live + .6 * strike
    rear.rotation.z = -.05 + .03 * breath - .18 * coil + .12 * strike + .3 * recoil + .3 * sink
    skull.rotation.z = .02 * breath + .52 * strike - .05 * coil
    jaw.rotation.z = -.2 - .04 * breath - .74 * strike - .2 * sink
    paddle.rotation.z = .08 * sin(t * .9) * live - .4 * strike + .4 * recoil
    guest.rotation.z = .2 * sin(t * 1.3) * live + .3 * coil + .5 * strike - .6 * recoil
    body.rotation.x += -.5 * strike + .25 * coil + .5 * recoil + 1.9 * sink
    body.rotation.y += .36 * coil
    body.rotation.z += -.03 + .12 * strike - .2 * recoil
    body.position.x += 12 * strike - 8 * coil - 60 * leave
  })
}

// A soft bag of a shark behind a mouth with lit lips.
function megamouth({ body, moves }: Rig) {
  const coat = p.dusk, web = blend(p.dusk, p.plum, .45), lip = p.foam
  const rear = body.joint(-22, 0), tail = rear.joint(-32, 1)
  body.tube(coat, [[-32, 0, 0, 9, 7], [-23, 0, 0, 15.4, 12.8], [-12, 0, 0, 18.6, 17], [2, 1, 1, 22, 21], [14, 1, 4, 25, 24], [23, 0, 7.4, 25, 23], [27, 0, 9.6, 21, 19], [30, 0, 11.4, 11, 10], [31, 0, 12, .1]], 0, p.pearl, 5)
  rear.tube(coat, [[8, 0, 0, 14, 11], [-1, 0, 0, 15, 12.4], [-14, 0, 0, 10, 8], [-34, 1, 0, 5, 4], [-37, 1, 0, 0]], 0, p.pearl, 5)
  tail.fin(web, soft([[5, 4], [-10, 13], [-28, 29], [-42, 37], [-47, 33], [-36, 18], [-21, 3], [-18, -8], [-20, -16], [-14, -17], [-5, -9], [5, -4]]), 0, 2)
  body.fin(web, soft([[2, 18], [-5, 27], [-13, 32], [-18, 29], [-19, 15]]), 0, 2)
  rear.fin(web, soft([[-10, 8], [-16, 15], [-22, 15], [-26, 5]]), 0, 1.6)
  rear.fin(web, soft([[-8, -8], [-15, -17], [-22, -17], [-24, -4]]), 0, 1.6)
  const paddle = body.joint(0, -9, 18)
  paddle.fin(web, soft([[6, 3], [-7, 1], [-24, -9], [-37, -23], [-35, -28], [-21, -24], [-4, -11]]), 0, 2)
  const gills = body.joint()
  for (let i = 0; i < 5; i++) gills.tube(p.plum, [[4 - i * 3.4, 8, 20 - i * 1, .1], [2 - i * 3.4, 0, 22.6 - i * 1.1, 1.2], [4 - i * 3.4, -8, 20.4 - i * 1, .1]], 0, undefined, 2)
  eye(body, 0, 11, 21.4, 6, p.iris)
  // The mouth lies in the blunt front of the head, and that face looks past us, to the right.
  const mouth = body.joint(33, -1, 13), hole = mouth.joint(0, 0, 5.4), lips = mouth.joint()
  mouth.rotation.y = 1.02
  mouth.tube(coat, [[-3, 0, -26, 20], [-1, 0, -12, 24], [0, 0, -3, 25]], 0, p.pearl, 3)
  mouth.oval(coat, 0, 0, -4, 25, 25, 9, 0, 0, p.pearl)
  hole.oval(p.wine, 0, 0, 0, 22, 22, 1.4)
  hole.oval(p.plum, 0, 2, 1, 16, 16, 1)
  hole.oval(p.pupil, 0, 3.4, 2.2, 11, 11, .8, 0, 1)
  hole.oval(p.rose, 0, -13, 2, 12, 6.4, 2, 0, 0, p.pink)
  // Two lips and the lit band inside the upper one, drawn wide open. They close to a line, as thick as before.
  const lipped = (color: string, w: number, r: number, from: number, to: number, z: number, thin: number, finish = 0, belly?: string) =>
    lips.tube(color, Array.from({ length: 13 }, (_, i): Knot => {
      const a = lerp(from, to, i / 12)
      return [w * cos(a), w * sin(a), z, r * lerp(thin, 1, sin(PI * i / 12))]
    }), finish, belly, 2)
  lipped(coat, 24.4, 7, -.3, PI + .3, 3, .3)
  lipped(p.pearl, 23.4, 6.4, PI - .3, 2 * PI + .3, 3.4, .3, 0, p.lilac)
  lipped(lip, 21.4, 4.8, -.3, PI + .3, 6, .2, 1)
  const purse = supple(lips)
  // What it draws in: a few lit motes, gone at rest.
  const motes = Array.from({ length: 6 }, (_, i) => {
    const mote = mouth.joint()
    mote.oval(p.core, 0, 0, 0, 2.6, 2.6, 2.6, 0, 1)
    return { mote, a: i * 2.4, far: 34 + 7 * (i % 3) }
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    // At rest it is all but shut. To feed it throws the whole ring open and forward.
    const open = max(.06, .19 + .05 * breath + .87 * strike - .12 * coil - .13 * recoil - .1 * sink)
    purse((x, y, z) => [x, y - 20.4 * (1 - open) * y / Math.hypot(x, y), z])
    hole.scale.set(1 - .1 * (1 - open), open, 1)
    mouth.scale.setScalar(1 + .24 * strike - .06 * recoil)
    mouth.rotation.y = 1.02 - .3 * strike
    mouth.position.set(33 + 8 * strike - 3 * coil - 4 * recoil, -1 - 3 * strike + 1.5 * sin(t * 1.1) * live, 13 + 5 * strike)
    for (const { mote, a, far } of motes) {
      const on = ease(strike, .1, .4), d = far * (1 - .6 * strike)
      mote.position.set(cos(a) * d * .6, sin(a) * d * .6, 6 + d * on)
      mote.scale.setScalar(max(.001, on * (1.3 - .5 * strike)))
      mote.visible = on > .05
    }
    gills.scale.x = 1 + .5 * strike
    rear.rotation.y = .16 * sin(t * 1.3) * live
    rear.rotation.z = -.05 + .04 * breath + .16 * coil - .1 * strike - .34 * recoil
    tail.rotation.y = .42 * sin(t * 1.3 - .9) * live + .4 * strike
    paddle.rotation.z = .1 * breath - .3 * strike + .3 * coil + .5 * recoil
    paddle.rotation.x = -.25 + .15 * sin(t * 1.3) * live
    body.rotation.x += 2.2 * sink
    body.rotation.z += .05 + .1 * strike
    body.position.x += 4 * strike - 60 * leave
  })
}

// Long, brown and low, with nothing on its back until near the tail. Six slits where others have five.
function sixgill({ body, moves }: Rig) {
  const coat = '#8a6d55', web = '#65493f', pale = p.cream
  const mid = body.joint(-14, 0), rear = mid.joint(-32, 0), tail = rear.joint(-28, 0)
  body.tube(coat, [[-24, 0, 0, 8, 6], [-15, 0, 0, 12.8, 10.8], [0, 0, 0, 14.4, 13], [18, 0, 0, 14, 13.4], [30, .4, 0, 13, 13]], 0, pale, 5)
  mid.tube(coat, [[8, 0, 0, 11, 9], [-1, 0, 0, 12.8, 10.8], [-15, 0, 0, 11.3, 9], [-32, 0, 0, 8.3, 6.3], [-39, 0, 0, 4, 3]], 0, pale, 5)
  rear.tube(coat, [[7, 0, 0, 7, 5], [0, 0, 0, 8.3, 6.3], [-14, .4, 0, 6.6, 5], [-30, 1, 0, 4.4, 3.4]], 0, pale, 5)
  tail.tube(coat, [[4, 0, 0, 4.6, 3.4], [-20, 5, 0, 3.4, 2.6], [-46, 13, 0, 1.6], [-54, 16, 0, 0]], 0, coat, 4)
  tail.fin(web, [[4, 3], [-20, 10], [-48, 21], [-56, 20], [-55, 13], [-49, 10], [-50, 5], [-44, 4], [-24, -2], [-19, -12], [-13, -14], [-6, -8], [4, -3]], 0, 1.8)
  rear.fin(web, soft([[0, 6], [-7, 19], [-15, 26], [-20, 24], [-20, 14], [-23, 4]]), 0, 2)
  rear.fin(web, soft([[-6, -5], [-13, -13], [-20, -14], [-22, -4]]), 0, 1.6)
  mid.fin(web, soft([[-16, -8], [-23, -18], [-31, -20], [-33, -7]]), 3, 1.6)
  const paddle = body.joint(2, -8, 11)
  paddle.fin(web, soft([[7, 2], [-7, 0], [-21, -9], [-27, -18], [-19, -20], [-4, -13], [7, -4]]), 0, 2)
  // The pale line along the side, a length to each part.
  body.tube(p.cream, [[-18, 5, 10, 1.2], [-4, 5.4, 12, 1.2], [4, 5.4, 12.4, .2]], 1)
  mid.tube(p.cream, [[4, 5, 10, 1.2], [-14, 4.4, 8.4, 1.1], [-34, 3.4, 5.8, 1]], 1)
  rear.tube(p.cream, [[4, 3.4, 5.8, 1], [-14, 3, 4.4, .9], [-28, 2.6, 3.4, .3]], 1)
  const gills = Array.from({ length: 6 }, (_, i) => {
    const gill = body.joint(29 - i * 4.4, 0, 13)
    gill.tube(p.plum, [[1.6, 9 - i * .3, -3.6, .1], [-.6, 2, .8, 1.5], [0, -5, .2, 1.4], [2.4, -10 + i * .3, -4.6, .1]], 0, undefined, 2)
    return gill
  })
  const skull = body.joint(30, 1), jaw = body.joint(29, -6)
  skull.fin(p.wine, [[-4, 0], [17, -1], [11, -6], [-2, -8]], 0, 8)
  jaw.fin(p.wine, [[-4, 0], [14, -1], [9, 5], [-2, 7]], 0, 8)
  skull.tube(coat, [[-6, 0, 0, 12.6, 12.6], [6, 1.4, 0, 11.4, 13], [18, 2.4, 0, 8.6, 11.4], [27, 2.4, 0, 5.6, 8], [32, 2, 0, 2.6, 4], [33, 2, 0, .1]], 0, coat, 5)
  jaw.tube(coat, [[-7, -1, 0, 6.6, 11], [4, -2.4, 0, 5.4, 11], [15, -1.4, 0, 3.8, 8], [23, .6, 0, 1.6, 3], [24, .8, 0, .1]], 0, pale, 5)
  for (let i = 0; i < 6; i++) jaw.fin(p.foam, [[i * 3.4 + 1, .6], [i * 3.4 + 1.6, 4.6], [i * 3.4 + 4, .6]], 9.6 - i * i * .22, .8)
  eye(skull, 13, 5, 9.6, 6.4, p.light)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink, sway = (lag: number) => sin(t * 1.5 - lag) * live
    // It comes up from beneath: the back arches, then head and tail change places.
    mid.rotation.z = -.1 + .05 * sway(.4) - .3 * coil + .34 * strike + .42 * recoil + .2 * sink
    rear.rotation.z = -.12 + .07 * sway(1.1) - .3 * coil + .42 * strike + .36 * recoil + .25 * sink
    tail.rotation.z = .02 + .08 * sway(1.8) - .2 * coil + .34 * strike - .3 * recoil + .2 * sink
    mid.rotation.y = .1 * sway(.4)
    rear.rotation.y = .16 * sway(1.1)
    tail.rotation.y = .3 * sway(1.8)
    skull.rotation.z = -.05 + .5 * strike - .05 * coil
    jaw.rotation.z = -.05 - .03 * breath - .6 * strike - .2 * sink
    paddle.rotation.z = .08 * sway(0) - .5 * strike + .4 * coil + .5 * recoil
    gills.forEach((gill, i) => { gill.scale.x = 1 + .4 * sin(t * 1.7 - i * .5) * live * (1 - strike); gill.position.x = 29 - i * 4.4 - 4 * strike })
    body.rotation.x += 2.3 * sink
    body.rotation.y += .16
    body.rotation.z += -.05 - .3 * coil + .52 * strike - .2 * recoil
    body.position.y += 14 * strike - 10 * coil
    body.position.x += 6 * strike - 60 * leave
  })
}

// It fishes with its own tail: the light at the tip hangs before the jaws, over its back.
function whiptailGulper({ body, moves }: Rig) {
  const coat = p.cloak, dark = p.wine, long = 224
  const tail = body.joint(), thick = (u: number) => 1.3 + 5.4 * (1 - u) ** 1.5
  tail.tube(coat, Array.from({ length: 49 }, (_, i): Knot => { const u = i / 48, r = thick(u); return [-u * long, 0, 0, r, r * .86] }), 0, p.rose, 2)
  for (let u = .07; u < .95; u += .09) tail.oval(p.foam, -u * long, 0, thick(u) * .82, 1.6, 1.1, .8, 0, 1)
  const whip = supple(tail)
  const lamp = body.joint()
  lamp.oval(p.lure, 0, 0, 0, 7, 8.4, 6, 0, 1)
  lamp.oval('#ffe5f4', .6, .8, 5, 3.6, 4.4, 1.8, 0, 1)
  for (let i = 0; i < 3; i++) lamp.tube(p.lure, [[0, -4, 0, 1.6], [(i - 1) * 3.4, -9, 0, 1.2], [(i - 1) * 5, -14 + Math.abs(i - 1) * 2, 0, .1]], 1, undefined, 2)
  // The stomach, full of the last one.
  body.tube(coat, [[-34, 4, 0, 6, 5], [-24, 3, 0, 9, 8], [-10, 1, 0, 11, 10], [4, 1, 0, 11, 10], [11, .4, 0, 9.4, 9], [17, 0, 0, 6.4, 7], [20, 0, 0, .1]], 0, p.rose, 5)
  const sac = body.joint(-10, 0)
  sac.oval(blend(coat, p.rose, .6), -1, -9, 0, 27, 16, 15, -.06, 0, p.pink)
  for (let i = -1; i <= 1; i++) sac.tube(p.pink, [[i * 11 - 1, 0, 12, .2], [i * 13, -9, 15 - i * i * 1.6, 1.1], [i * 11, -19, 11, .2]], 0, undefined, 3)
  const upper = body.joint(6, 4), lower = body.joint(6, -2)
  upper.fin('#36253e', [[-6, -3], [0, 4], [48, 7], [30, -5], [8, -10]], 0, 3)
  lower.fin('#36253e', [[-6, 3], [44, 0], [24, 8], [6, 12]], 0, 3)
  upper.tube(coat, [[-17, -2, 0, 2, 2], [-10, -1, 0, 7, 7], [0, 2, 0, 9, 8.6], [16, 6, 0, 7.4, 7.4], [34, 8, 0, 5, 6], [47, 6, 0, 3, 4], [52, 3, 0, .2]], 0, dark, 5)
  lower.tube(coat, [[-15, 1, 0, 2, 2], [-9, 0, 0, 7, 7], [2, -3, 0, 7, 8], [20, -6, 0, 5, 7], [38, -3, 0, 3.6, 5], [50, 4, 0, .2]], 0, p.rose, 5)
  eye(upper, 34, 11, 4.6, 4.4, p.iris)
  for (let i = 0; i < 5; i++) {
    const x = 14 + i * 7.4, h = [7, 9, 10, 9, 11][i]!
    upper.tube(p.foam, [[x, 3 + i * .4, 5, 1.7], [x + .6, 3 - h * .5, 5.4, 1.1], [x - 2.4, 3 - h, 5, .05]], 0, undefined, 2)
    if (i < 4) lower.tube(p.foam, [[x + 3, -3 + i * .6, 5, 1.7], [x + 3.6, h * .5 - 3, 5.4, 1.1], [x + .6, h - 3, 5, .05]], 0, undefined, 2)
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    const round = 5.4 + .08 * breath + .35 * coil + .7 * recoil
    const lie = (u: number) => .5 - round * (.4 * ease(u, -.1, .24) + .26 * ease(u, .16, .55) + .34 * ease(u, .74, 1.05)) * (1 - strike)
      - strike * (.6 + 2 * ease(u, 0, .4) + 4.9 * (max(0, u - .35) / .65) ** 1.5) + .1 * sin(u * 7 - t * 1.9 * live) - .5 * recoil * u
    const at = line(long, 1 - .25 * strike, -30, 4, lie), [lx, ly] = at(-long - 3, 0, 0)
    whip(at)
    lamp.position.set(lx, ly, 3)
    lamp.rotation.z = lie(1) + PI / 2
    lamp.scale.setScalar((1 + .14 * sin(t * 3.2) + .3 * coil) * (1 - .45 * recoil) * (1 - .7 * sink))
    // The jaws hang open round the light, and clap shut as it is snatched away.
    const gape = max(.02, .5 + .05 * breath + .3 * coil - .5 * strike - .32 * recoil + .1 * sink)
    upper.rotation.z = gape * .85
    lower.rotation.z = -gape
    for (const jaw of [upper, lower]) jaw.scale.setScalar(1 + .18 * strike)
    sac.scale.set(1 + .03 * breath + .08 * strike, 1 - .03 * breath + .2 * strike - .16 * coil - .2 * recoil, 1 + .1 * strike)
    sac.rotation.z = .05 * sin(t * 1.4) * live + .2 * recoil
    body.position.x += 16 * strike - 60 * leave
    body.rotation.y += .12
    body.rotation.z += .1 * strike
  })
}

export const giants = {
  black_swallower: { home: 'sparks', make: blackSwallower },
  ocean_sunfish: { home: 'blue', make: oceanSunfish },
  giant_oarfish: { home: 'blue', make: giantOarfish },
  greenland_shark: { home: 'bottom', make: greenlandShark },
  megamouth: { home: 'blue', make: megamouth },
  sixgill_shark: { home: 'sparks', make: sixgill },
  whiptail_gulper: { home: 'sparks', make: whiptailGulper },
} satisfies Record<string, Made>
