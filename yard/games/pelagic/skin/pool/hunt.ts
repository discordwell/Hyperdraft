// The hunt: the foes that no card of hers has a body for. Each is drawn after what it does in its fight (content/foes.ts).
import * as T from 'three'
import { p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import { eye, type Joint, type Knot, type V, type XY } from '../sculpt.ts'
import { gapes, shutting } from '../jaws.ts'
import { blunt, straight, strikesWith } from '../reach.ts'
import type { Made } from './make.ts'

const { sin, cos, PI, max, min, hypot, floor, abs } = Math
const { lerp, smoothstep: ease } = T.MathUtils
/** A shade between two of the palette's colours. */
const blend = (a: string, b: string, t: number) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString()
/** A fin's outline drawn as one soft curve through its points. */
const soft = (points: XY[], n = 3) => new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x, y, 0)), true, 'centripetal')
  .getPoints(points.length * n).slice(0, -1).map((v): XY => [v.x, v.y])

/** A few knots drawn out into many, the girth as soft a line as the middle. */
function plump(knots: Knot[], n = 14): Knot[] {
  const mid = new T.CatmullRomCurve3(knots.map(([x, y, z]) => new T.Vector3(x, y, z)))
  const girth = new T.CatmullRomCurve3(knots.map(([, , , r, deep], i) => new T.Vector3(i, r, deep ?? r)))
  return Array.from({ length: n + 1 }, (_, i): Knot => {
    const at = mid.getPoint(i / n), g = girth.getPoint(i / n)
    return [at.x, at.y, at.z, max(.05, g.y), max(.05, g.z)]
  })
}
const flesh = (j: Joint, color: string, knots: Knot[], belly?: string, n = 14) => j.tube(color, plump(knots, n), 0, belly, 1)

/** A tooth: its root, its point, and how thick it stands. */
function tooth(j: Joint, [x, y, z]: V, [tx, ty, tz]: V, r: number, color: string = p.foam, bow = 0) {
  j.tube(color, [[x, y, z, r], [lerp(x, tx, .5) + bow, lerp(y, ty, .5), lerp(z, tz, .5), r * .7], [tx, ty, tz, .05]], 0, undefined, 2)
}

/** A part that is not always there. What is gone takes up no room: the stage measures hidden parts too. */
function show(j: T.Object3D, k: number) {
  j.visible = k > .02
  j.scale.setScalar(max(.001, k))
}

/** An eye that stares: the whole ring of it shows, and the pupil is a pinprick. */
function stare(j: Joint, x: number, y: number, z: number, r: number, iris: string, pupil: number) {
  j.oval(p.pupil, x, y, z, r * 1.14, r * 1.14, r * .64)
  j.oval(iris, x + .04 * r, y, z + .23 * r, r * .95, r * .95, r * .58, 0, 1)
  j.oval(p.pupil, x + .16 * r, y, z + .6 * r, r * pupil, r * pupil, r * .3, 0, 1)
  j.oval(p.foam, x - .3 * r, y + .34 * r, z + .78 * r, r * .17, r * .14, r * .06, .28, 1)
}

/**
 * One unbroken skin that bends. It is drawn straight, from its front at x = 0 back to x = -long, and laid anew in every frame:
 * by the way it heads all along (`turn`), or through points (`through`). `at` finds a place on it once it lies.
 */
function limber(j: Joint, long: number, n = 44) {
  // Twelve numbers a step: where it is, and which way is ahead, up and near.
  const lie = new Float64Array(12 * (n + 1)), step = long / n
  let mesh: T.Mesh | undefined, laid = false
  let place: Float32Array, normal: Float32Array, outward: Float32Array | undefined, from: Uint16Array, part: Float32Array, over: Float32Array
  const at = (s: number, up = 0, near = 0): V => {
    const q = min(n, max(0, s / step)), i = min(n - 1, floor(q)), k = q - i, past = q * step - s, o = 12 * i
    const v = (c: number) => lerp(lie[o + c]!, lie[o + 12 + c]!, k)
    return [v(0) + v(3) * past + v(6) * up + v(9) * near, v(1) + v(4) * past + v(7) * up + v(10) * near, v(2) + v(5) * past + v(8) * up + v(11) * near]
  }
  function lay() {
    mesh ??= j.children.find((child): child is T.Mesh => child instanceof T.Mesh)
    if (!mesh) {
      // The flat drawing has no mesh. It is laid once, at rest.
      if (!laid) j.deform((x, y, z) => at(-x, y, z))
      laid = true
      return
    }
    const g = mesh.geometry, P = g.getAttribute('position'), N = g.getAttribute('normal'), O = g.getAttribute('outward'), count = P.count
    if (!laid) {
      laid = true
      place = P.array.slice() as Float32Array
      normal = N.array.slice() as Float32Array
      outward = O === N ? undefined : O.array.slice() as Float32Array
      from = new Uint16Array(count)
      part = new Float32Array(count)
      over = new Float32Array(count)
      for (let i = 0; i < count; i++) {
        const s = -place[3 * i]!, q = min(n, max(0, s / step))
        from[i] = min(n - 1, floor(q))
        part[i] = q - from[i]!
        over[i] = q * step - s
      }
      mesh.traverse(it => { it.frustumCulled = false })
    }
    const to = P.array, turned = N.array, out = O.array
    for (let i = 0; i < count; i++) {
      const o = 12 * from[i]!, k = part[i]!, e = over[i]!, y = place[3 * i + 1]!, z = place[3 * i + 2]!
      const nx = normal[3 * i]!, ny = normal[3 * i + 1]!, nz = normal[3 * i + 2]!
      for (let c = 0; c < 3; c++) {
        const a = o + c, b = a + 12
        const h = lie[a + 3]! + (lie[b + 3]! - lie[a + 3]!) * k, u = lie[a + 6]! + (lie[b + 6]! - lie[a + 6]!) * k, w = lie[a + 9]! + (lie[b + 9]! - lie[a + 9]!) * k
        to[3 * i + c] = lie[a]! + (lie[b]! - lie[a]!) * k + h * e + u * y + w * z
        turned[3 * i + c] = h * nx + u * ny + w * nz
        if (outward) out[3 * i + c] = h * outward[3 * i]! + u * outward[3 * i + 1]! + w * outward[3 * i + 2]!
      }
    }
    P.needsUpdate = true
    N.needsUpdate = true
    if (outward) O.needsUpdate = true
  }
  return {
    at,
    /** Which way it heads at s, in the picture's plane. */
    ahead: (s: number) => { const o = 12 * min(n, max(0, Math.round(s / step))); return Math.atan2(lie[o + 4]!, lie[o + 3]!) },
    /** `way` is its heading at each part of its length, 0 to 1; the point `hold` of it stands at (x, y). */
    turn(x: number, y: number, way: (u: number) => number, { taut = 1, hold = 0, yaw = (_: number): number => 0 } = {}) {
      let cx = 0, cy = 0, cz = 0, a = way(0), b = yaw(0)
      for (let i = 0; i <= n; i++) {
        const na = way(i / n), nb = yaw(i / n)
        if (i) {
          const ma = (a + na) / 2, mb = (b + nb) / 2, d = step * taut
          cx -= d * cos(ma) * cos(mb)
          cy -= d * sin(ma) * cos(mb)
          cz -= d * sin(mb)
        }
        a = na
        b = nb
        const ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b)
        lie.set([cx, cy, cz, ca * cb, sa * cb, sb, -sa, ca, 0, -sb * ca, -sb * sa, cb], 12 * i)
      }
      const o = 12 * Math.round(hold * n), dx = x - lie[o]!, dy = y - lie[o + 1]!, dz = -lie[o + 2]!
      for (let i = 0; i <= n; i++) {
        lie[12 * i] = lie[12 * i]! + dx
        lie[12 * i + 1] = lie[12 * i + 1]! + dy
        lie[12 * i + 2] = lie[12 * i + 2]! + dz
      }
      lay()
    },
    through(point: (u: number) => V) {
      const c = Array.from({ length: n + 3 }, (_, i) => point((i - 1) / n))
      let ux = 0, uy = 0, uz = 0
      for (let i = 0; i <= n; i++) {
        const a = c[i]!, m = c[i + 1]!, b = c[i + 2]!
        let hx = a[0] - b[0], hy = a[1] - b[1], hz = a[2] - b[2]
        const l = hypot(hx, hy, hz) || 1
        hx /= l; hy /= l; hz /= l
        // The back starts uppermost, and is carried along without a twist.
        if (!i) { const s = hx < 0 ? -1 : 1, edge = hypot(hx, hy) < .01; ux = edge ? 1 : -hy * s; uy = hx * s; uz = 0 }
        const d = ux * hx + uy * hy + uz * hz
        ux -= d * hx; uy -= d * hy; uz -= d * hz
        const r = hypot(ux, uy, uz) || 1
        ux /= r; uy /= r; uz /= r
        lie.set([m[0], m[1], m[2], hx, hy, hz, ux, uy, uz, hy * uz - hz * uy, hz * ux - hx * uz, hx * uy - hy * ux], 12 * i)
      }
      lay()
    },
  }
}

/** A forked tail at the end of a body `long` in all. */
const fork = (long: number, up: number, down: number, back: number, waist: number): XY[] => [
  [-long + 6, waist], [-long - back * .3, up * .42], [-long - back * .72, up * .9], [-long - back, up], [-long - back * .8, up * .5], [-long - back * .52, 0],
  [-long - back * .8, -down * .5], [-long - back, -down], [-long - back * .72, -down * .9], [-long - back * .3, -down * .42], [-long + 6, -waist]]

// The Dragonfish. A serpent that hangs in its own dark with a lamp on a string under its chin, and calls with it.
function dragonfish({ body, moves }: Rig) {
  const coat = '#467a68', belly = p.glass, web = p.scale, lamp = '#a5f1e4', long = 196
  const trunk = body.joint(), lie = limber(trunk, long)
  const high = (u: number) => 3 + 8.4 * (1 - u) ** .8 * (.86 + .3 * sin(PI * min(1, u * 1.7)))
  trunk.tube(coat, [[5, 0, 0, 8.4, 7] as Knot, ...Array.from({ length: 40 }, (_, i): Knot => { const u = i / 39, r = high(u); return [-u * long, 0, 0, r, r * .84] })], 0, belly, 1)
  // Its fins stand where an arrow's do.
  for (const s of [1, -1]) {
    trunk.fin(web, soft(s > 0 ? [[-108, 5], [-124, 11], [-142, 11.6], [-158, 7.4], [-172, 3], [-140, 2]] : [[-112, -5], [-126, -17], [-140, -20], [-156, -13], [-172, -4], [-140, -2]]), 0, 1.4)
    for (let i = 0; i < 5; i++) trunk.tube(coat, [[-116 - i * 11, s * 5, 1, 1.5], [-126 - i * 10, s > 0 ? 10 - i : i * i * .6 - 17, 1, .3]], 0, undefined, 1)
  }
  trunk.fin(web, soft(fork(long, 17, 17, 22, 3)), 0, 1.6)
  const lights = Array.from({ length: 17 }, (_, i) => 6 + i * 10.6)
  for (const s of lights) { const r = high(s / long); trunk.oval(p.leaf, -s, -.52 * r, .72 * r, 2.5 - s * .006, 2.5 - s * .006, 1.3, 0, 1) }
  const head = body.joint(), skull = head.joint(0, 1), jaw = head.joint(-3, -3)
  skull.fin(p.wine, [[-4, -3], [0, 4], [30, 4], [18, -4], [6, -8]], 0, 6)
  jaw.fin(p.wine, [[-2, -3], [16, -4], [33, -1], [18, 5], [4, 7]], 0, 6)
  flesh(skull, coat, [[-12, -1, 0, 7.4, 6.4], [-3, 1.4, 0, 10.6, 8.6], [9, 4, 0, 11, 9.4], [21, 5, 0, 8, 8], [32, 4, 0, 4.6, 5.4], [39, 2.6, 0, 2, 2.4], [40, 2.4, 0, .1]], coat)
  flesh(jaw, coat, [[-9, 1, 0, 5, 6], [2, -3, 0, 6, 7.6], [16, -6, 0, 5, 7.4], [30, -4.4, 0, 3.8, 5.4], [40, 0, 0, 2.2, 2.8], [42, 1.4, 0, .1]], belly)
  for (const [x, h, r] of [[35, 17, 2.3], [27, 10, 1.9], [19, 14, 2.1], [11, 8, 1.8]] as const) tooth(skull, [x, 1, 4.6], [x - 4, 1 - h, 4.8], r, p.foam, 1.4)
  for (const [x, h, r] of [[37, 19, 2.3], [29, 9, 1.9], [21, 14, 2.1], [13, 8, 1.8]] as const) tooth(jaw, [x, -2, 4.6], [x - 5, h - 2, 4.8], r, p.foam, 1.4)
  eye(skull, 15, 8, 7.4, 6.2, lamp)
  skull.oval(p.pupil, 1.4, 1, 8, 5.6, 3.4, 1.6, .5)
  skull.oval(lamp, 1.4, 1, 9, 4.6, 2.5, 1.4, .5, 1)
  // The barbel, and the lamp that is the last thing a small fish sees.
  const string = body.joint(), hang = limber(string, 66, 22)
  string.tube(belly, Array.from({ length: 21 }, (_, i): Knot => [-i * 3.3, 0, 0, 2.5 - i * .02]), 0, undefined, 1)
  const bulb = body.joint()
  bulb.oval(lamp, 0, 0, 0, 8.4, 9.4, 7.4, 0, 1)
  bulb.oval(p.foam, .6, 1, 5, 4.8, 5.8, 3, 0, 1)
  for (let i = -1; i <= 1; i++) bulb.tube(lamp, [[i * 2, -7, 0, 2.1], [i * 5, -13, 0, 1.6], [i * 6.4, -19 + abs(i) * 3, 0, .2]], 1, undefined, 2)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink, straight = 1 - .8 * strike
    // It lies in a tall S. Drawn back it folds up; let go, the whole of it is one straight line behind the teeth.
    const way = (u: number) => (-1.24 * ease(u, 0, .16) + 2.62 * ease(u, .2, .5) - 2.5 * ease(u, .58, .92)) * straight * (1 + .22 * coil + .1 * recoil)
      + .13 * sin(u * 7 - t * 1.7) * live * (.3 + u) * straight + .06 * breath * (1 - u) + recoil * (1.25 * (1 - ease(u, 0, .34)) - .5 * ease(u, .7, 1)) + .8 * sink * u
    const x = 34 + 34 * strike - 20 * coil - 6 * recoil, y = -8 + 4 * strike + 8 * coil
    lie.turn(x, y, way)
    head.position.set(x, y, 1)
    head.rotation.z = way(0) * .4 - .08 + .1 * strike + .3 * recoil
    skull.rotation.z = gapes(strike, .12 + .02 * breath, .64) + .1 * coil
    jaw.rotation.z = -gapes(strike, .24 + .03 * breath, 1.1) - .1 * coil - .5 * recoil - .2 * sink
    const root = head.rotation.z + jaw.rotation.z, cx = x - 3 * cos(head.rotation.z) + 3 * sin(head.rotation.z) + 24 * cos(root) + 9 * sin(root), cy = y - 3 * cos(head.rotation.z) - 3 * sin(head.rotation.z) + 24 * sin(root) - 9 * cos(root)
    // It fishes: a slow swing, and now and then a twitch.
    const twitch = max(0, sin(t * 1.1)) ** 12 * sin(t * 19)
    const swing = .2 * sin(t * 1.3) * live + .16 * twitch
    hang.turn(cx, cy, u => PI - 1.36 + swing * (.4 + u) + .92 * u * (1 - strike) + coil * (.5 + .7 * u) - strike * (1.2 + .5 * u) + recoil * (1.1 + 1.3 * u))
    const [lx, ly] = hang.at(70)
    bulb.position.set(lx, ly, 4)
    bulb.rotation.z = hang.ahead(66) - PI / 2
    bulb.scale.setScalar((1 + .09 * sin(t * 2.6) + .4 * coil + .1 * twitch) * (1 - .45 * recoil) * (1 - .7 * sink))
    body.rotation.set(.04, -.16 + .1 * recoil, .03 * breath - .1 * strike + .05 * recoil)
    body.position.x -= 60 * leave
  })
}

// The Stoplight Loosejaw. Its lower jaw is a bare hoop of bone on two struts: no floor, no cheek, only the water in it.
function loosejaw({ body, moves }: Rig) {
  const coat = '#4d5168', belly = '#74748f', web = '#66607c', bone = '#8e88a8', long = 96
  const trunk = body.joint(), lie = limber(trunk, long, 30)
  const mid: Knot[] = [[8, 0, 0, 13, 11], [-4, 0, 0, 18.4, 15], [-22, 0, 0, 20, 16], [-46, 0, 0, 16, 12.4], [-72, 0, 0, 9, 6.6], [-88, 0, 0, 5, 3.6], [-98, 0, 0, 3.4, 2.4]]
  flesh(trunk, coat, mid, belly, 26)
  for (const s of [1, -1]) {
    trunk.fin(web, soft([[-52, s * 10], [-62, s * 27], [-72, s * 33], [-82, s * 28], [-88, s * 12], [-80, s * 3], [-62, s * 6]]), 0, 1.8)
    for (let i = 0; i < 4; i++) trunk.tube(belly, [[-59 - i * 7, s * 9, 1.4, 1.6], [-66 - i * 5.4, s * (27 - abs(i - 1.4) * 3), 1.4, .3]], 0, undefined, 1)
  }
  trunk.fin(web, soft(fork(long, 22, 22, 27, 4)), 0, 2)
  trunk.fin(web, soft([[-14, -8], [-30, -14], [-42, -24], [-36, -26], [-20, -20], [-10, -13]]), 13, 1.6)
  // The gullet stands open under the skull.
  trunk.oval(p.pupil, 5, -4, 0, 8, 12.4, 11.4, .3)
  trunk.oval(p.wine, 6.4, -4.6, 0, 7.6, 9.6, 10.4, .3)
  const head = body.joint()
  flesh(head, coat, [[-16, -1, 0, 10, 10], [-6, 3, 0, 15, 13.6], [6, 6, 0, 16.4, 15], [17, 6, 0, 14.6, 14], [25, 5, 0, 11, 11.4], [30.6, 4, 0, 6.6, 7.6], [33, 3.4, 0, .1]], coat, 16)
  for (const [x, h] of [[27, 12], [21, 8], [15, 11], [8, 7]] as const) tooth(head, [x, -2 - (27 - x) * .24, 7 + (27 - x) * .2], [x - 4, -3 - h - (27 - x) * .24, 7 + (27 - x) * .2], 2, p.foam, 1.4)
  eye(head, 14, 10.4, 11.4, 6.6, p.foam)
  const beam = head.joint(9.4, -2.2, 13.6)
  beam.name = 'tip'
  beam.oval(p.pupil, 0, 0, -1, 12, 6.6, 2.8, .22)
  beam.oval(p.red, 0, 0, .4, 10.4, 5.2, 2.6, .22, 1)
  beam.oval('#ff9d8c', 2, .8, 2, 5.4, 2.7, 1.4, .22, 1)
  head.oval(p.leaf, -4.6, 7, 13.4, 3, 2.2, 1.2, .3, 1)
  // Strut and hoop: each side's bones, joined at the chin alone.
  const strut = head.joint(-7, -4), wide = 13
  for (const s of [1, -1]) strut.tube(bone, plump([[-3, 3, s * (wide - 7), 4], [11, 0, s * wide, 4], [20, 0, s * (wide + .6), 3.8], [28, 0, s * (wide + 1), 4.4]], 7), 0, coat, 1)
  const hoop = strut.joint(28, 0)
  for (const s of [1, -1]) strut.oval(bone, 28, 0, s * (wide + 1), 5.6, 5.6, 4.8, 0, 0, coat)
  hoop.tube(bone, plump([[-3, 0, wide + 1, 4], [12, -4, wide + 6, 3.4], [34, -5, wide + 4, 3.2], [54, -1, 9, 3.6], [62, 3, 0, 4.4], [54, -1, -9, 3.6], [34, -5, -wide - 4, 3.2], [12, -4, -wide - 6, 3.4], [-3, 0, -wide - 1, 4]], 34), 0, coat, 1)
  for (const s of [1, -1]) {
    tooth(hoop, [59, 4, s * 5], [48, 27, s * 4], 2.6, p.foam, 3)
    tooth(hoop, [50, 0, s * 10], [44, 14, s * 9], 2.1, p.foam, 2)
    for (const [x, h] of [[40, 9], [31, 12], [22, 8], [13, 9]] as const) tooth(hoop, [x, -3, s * (wide + 4)], [x - 5, h - 3, s * (wide + 2)], s > 0 ? 2 : 1.8, p.foam, 1.6)
  }
  // The one cord that pulls it shut.
  const cord = body.joint(), pull = limber(cord, 60, 12)
  cord.tube('#c95a70', Array.from({ length: 11 }, (_, i): Knot => [-i * 6, 0, 0, 2.1 + .8 * (i / 10) ** 2]), 0, undefined, 1)
  const turned = (a: number, x: number, y: number): XY => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)]
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink, x = 6, y = 4
    const way = (u: number) => -.14 + .1 * sin(t * 1.5 - u * 3) * live * u - .3 * coil * u + .26 * strike * u + .75 * recoil * u + .3 * sink * u
    lie.turn(x, y, way, { yaw: u => .34 * sin(t * 2.4 - u * 2.6) * live * u * (1 - strike) + .3 * recoil * u })
    head.position.set(x + 6 * strike, y + 5, 0)
    head.rotation.z = .3 + .03 * breath + .34 * strike + .22 * coil - .12 * recoil
    // It hangs like a gate off the latch. Thrown, it goes out farther than the fish is long, and scoops; then it is hauled up shut.
    strut.rotation.z = -1.52 + .1 * sin(t * 1.2) * live + .36 * strike - .8 * shutting(strike) - .34 * coil - .3 * recoil - .2 * sink
    hoop.rotation.z = 1.02 + .13 * sin(t * 1.2 - .9) * live - .46 * strike + 1.1 * shutting(strike) - .5 * coil - .6 * recoil - .5 * sink
    hoop.scale.x = 1 + .26 * strike
    hoop.rotation.x = .16 * recoil
    const a = head.rotation.z, b = a + strut.rotation.z, c = b + hoop.rotation.z
    const [hx, hy] = turned(a, -7, -4), [sx, sy] = turned(b, 28, 0), [cx, cy] = turned(c, 57 * hoop.scale.x, 1)
    const ex = head.position.x + hx + sx + cx, ey = head.position.y + hy + sy + cy, sag = 7 * (1 - strike) + 4 * recoil
    pull.through(u => [lerp(ex, x + 6, u), lerp(ey, y - 5, u) - sag * sin(PI * u), 1])
    beam.scale.setScalar((1 + .07 * sin(t * 2.2) + .34 * coil + .12 * strike) * (1 - .6 * recoil) * (1 - .8 * sink))
    body.rotation.set(.12, -.5 + .16 * strike + .2 * recoil, .02 * breath + .1 * coil - .12 * strike + .16 * recoil)
    body.position.x += 4 * strike - 60 * leave
  })
}

// The Daggertooth. No sail, no lure: a blade with a pair of shears for a head, hung point down.
function daggertooth({ body, moves }: Rig) {
  const coat = '#a3b4c6', back = '#50607e', web = '#7487a1', tip = '#3b4058', long = 150
  const trunk = body.joint(), lie = limber(trunk, long, 36)
  flesh(trunk, coat, [[8, 0, 0, 9, 7.4], [-10, 0, 0, 11, 8.4], [-46, 0, 0, 12, 8.8], [-90, 0, 0, 9.4, 6.6], [-126, 0, 0, 5.4, 3.8], [-152, 0, 0, 3.6, 2.4]], p.foam, 30)
  flesh(trunk, back, [[8, 6.4, 0, 3.4, 4.6], [-10, 8, 0, 3.8, 5.6], [-46, 8.8, 0, 3.9, 5.8], [-90, 6.8, 0, 3.2, 4.6], [-126, 3.8, 0, 2.2, 3], [-152, 2, 0, 1.8, 2]], back, 24)
  trunk.fin(web, soft(fork(long, 27, 27, 32, 3.4)), 0, 1.8)
  for (const s of [1, -1]) trunk.tube(back, [[-long + 4, s * 2, 0, 2.6], [-long - 14, s * 13, 0, 1.8], [-long - 31, s * 26.4, 0, .2]], 0, undefined, 3)
  trunk.fin(web, soft([[-116, 4], [-126, 13], [-133, 13.6], [-134, 9], [-130, 3]]), 0, 1.2)
  trunk.fin(web, soft([[-106, -6], [-120, -20], [-128, -20], [-132, -8], [-126, -2]]), 0, 1.4)
  trunk.fin(web, soft([[-62, -9], [-74, -20], [-80, -19], [-76, -8]]), 5, 1.2)
  trunk.fin(web, soft([[-10, -5], [-26, -13], [-38, -20], [-34, -11], [-20, -3]]), 8.4, 1.4)
  const head = body.joint(), upper = head.joint(-2, 2), lower = head.joint(-2, -3)
  upper.fin(p.wine, [[-4, -4], [6, 2], [56, 0], [30, -3], [10, -7]], 0, 4)
  lower.fin(p.wine, [[-4, -2], [20, -3], [60, 0], [28, 3], [8, 6]], 0, 4)
  flesh(upper, coat, [[-14, -1, 0, 8, 7], [-2, 1, 0, 10.2, 8.4], [12, 2.6, 0, 9, 8], [28, 2.4, 0, 6, 6.2], [46, 1, 0, 3.8, 4.2], [57, 0, 0, 2.6, 2.8]], coat, 16)
  flesh(upper, tip, [[53, .3, 0, 3.3, 3.5], [62, -.6, 0, 2.2, 2.4], [69, -1.4, 0, .1]], tip, 6)
  flesh(upper, back, [[-14, 6, 0, 3, 5], [-2, 9, 0, 3.4, 5.6], [12, 9.4, 0, 2.8, 5], [28, 7, 0, 2, 3.4], [46, 3.6, 0, 1.6, 2]], back, 10)
  flesh(lower, coat, [[-12, 1, 0, 6, 6.6], [2, -3, 0, 6.4, 7.6], [22, -4.4, 0, 5, 6.2], [44, -3, 0, 3.8, 4.4], [60, -.4, 0, 3, 3.2]], p.foam, 14)
  flesh(lower, tip, [[56, -1.2, 0, 3.6, 3.8], [68, 1.6, 0, 2.8, 2.8], [76, 6.4, 0, 1.8, 1.8], [79, 9.4, 0, .1]], tip, 7)
  // Three daggers, and they point forward. In its own hunt as many stand out as strike it, up and down by turns, the middle
  // ones first; the rest lie back in its jaws, and the small ones with them.
  const daggers = ([[32, 21, 1], [40, 30, -1], [20, 21, 1], [26, 30, -1], [43, 21, 1], [13, 28, -1], [53, 15, 1], [53, 22, -1]] as const).map(([x, h, up]) => {
    const dagger = (up > 0 ? upper : lower).joint(x, up > 0 ? -1.6 : -.6, 5)
    tooth(dagger, [0, 0, 0], [9, -up * h, 0], 3.6, p.foam, -1)
    return dagger
  })
  const comb = lower.joint()
  for (const x of [12, 19, 26, 33, 40, 47, 54]) tooth(comb, [x, -.6 + max(0, x - 40) * .06, 4], [x + 2, 6.4 + (x % 2) * 2.4, 4], 1.9)
  eye(upper, 7, 4.6, 7, 6.4, p.foam)
  for (let i = 0; i < 2; i++) upper.tube(web, [[-9 - i * 5, 5, 7.4, .2], [-11 - i * 5, -1, 8.6, 1.5], [-8 - i * 5, -7, 7.4, .2]], 0, undefined, 2)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n }) => {
    const live = 1 - sink, wide = n === undefined ? 0 : min(1, n / 5)
    daggers.forEach((dagger, i) => show(dagger, n === undefined ? (i % 2 === 0 && i < 5 ? 1 : 0) : (i % 2 === 0 ? 1.4 : 1) * min(1, max(0, n - i))))
    comb.scale.y = n === undefined ? 1 : .55
    // Cocked in a bow; then nothing in it is bent, and it turns on its own length as it goes in.
    const bow = (.34 + .05 * breath) * (1 - strike) + .75 * coil
    const way = (u: number) => bow * (ease(u, 0, .4) * -1.1 + 2.1 * ease(u, .3, 1)) + .09 * sin(u * 5 - t * 2.2) * live * u - 1.5 * recoil * ease(u, .1, .7) + recoil * .5
    const x = 22 + 26 * strike - 22 * coil - 6 * recoil, y = -14 - 14 * strike + 10 * coil
    lie.turn(x, y, way, { yaw: u => .3 * sin(t * 2.8 - u * 3) * live * u * u * (1 - strike) })
    head.position.set(x, y, .5)
    head.rotation.z = way(0) + .25 * recoil
    const gape = gapes(strike, .2 + .03 * sin(t * 1.3) * live + .42 * wide, .72) + .3 * coil - .12 * recoil + .1 * sink
    upper.rotation.z = gape * .8
    lower.rotation.z = -gape
    body.rotation.set(.06 + .3 * strike, -.2 + .1 * strike, -.4 + .03 * breath + .12 * coil + .16 * strike + .5 * recoil)
    body.position.x += 4 * strike - 60 * leave
  })
}

// The Hagfish Knot. Five of them make one rope, and the rope is tied; it never stops running through itself.
function hagfishKnot({ body, moves }: Rig) {
  const coats = ['#e3b7c6', '#b87293', '#d695ae', '#a5648a', '#dba3b3'], slime = '#e3f0e2', long = 172, n = 32, share = 2 * PI / 5
  // Where each head looks out (its angle in the picture), and how far.
  const plan = [[.04, 70], [2.0, 58], [-.92, 66], [.98, 68], [-2.1, 56]] as const
  /** The knot itself: a rope of three loops, over and under. */
  const rope = (a: number, r: number): V => { const w = r * (2 + 1.06 * cos(3 * a)); return [w * cos(2 * a), w * sin(2 * a), 1.05 * r * sin(3 * a)] }
  const all = plan.map(([out, far], i) => {
    const eel = body.joint(), coat = coats[i]!
    const snout: Knot[] = [[7, 0, 0, 2.2], [6.2, 0, 0, 4.4], [4, 0, 0, 6.4], [.6, 0, 0, 7.8]]
    const skin = [...snout, ...Array.from({ length: n }, (_, k): Knot => {
      const u = (k + 1) / n, r = (8.6 + 1.4 * sin(PI * u)) * (1 - .6 * ease(u, .82, 1))
      return [-u * long, 0, 0, r * (1 + .5 * ease(u, .88, .97)), r * (1 - .3 * ease(u, .84, 1))]
    })]
    // One skin; but the flat drawing (profile.ts), which has no depth within a part, takes it in three to lay it over and under.
    for (const [a, b] of 'parts' in eel ? [[0, 17], [16, 26], [25, skin.length]] : [[0, skin.length]]) eel.tube(coat, skin.slice(a, b), 0, blend(coat, p.pearl, .5), 1)
    eel.oval(p.wine, 5.8, -.6, 0, 2, 4.2, 4.2, 0, 1)
    eel.oval(p.pupil, 6.8, -.6, 0, 1.4, 2.6, 2.6, 0, 1)
    const lips = blend(coat, p.pearl, .55)
    for (let k = 0; k < 8; k++) { const a = (k + .5) * PI / 4, c = cos(a), d = sin(a); eel.tube(lips, [[3.6, 5 * c - .6, 5 * d, 1.7], [9, 6.4 * c - .8, 6.4 * d, 1.3], [13, 8.6 * c - 1.8, 8.6 * d, .7]], 0, undefined, 2) }
    return { out, far, lie: limber(eel, long, n), i }
  })
  // Each string of slime hangs from a back.
  const drips = ([[2, 72, 15], [4, 76, 22], [0, 104, 13]] as const).map(([of, s, h]) => {
    const drip = body.joint()
    drip.tube(slime, [[0, 1, 0, 3.6], [0, -h * .5, 0, 2.2], [0, -h, 0, 2.1]], 1, undefined, 3)
    drip.oval(slime, 0, -h - 1.4, 0, 3.4, 4.8, 3.2, 0, 1)
    return { drip, of, s }
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink, r = 13.4 * (1 + .02 * breath - .13 * coil + .22 * recoil - .06 * strike)
    const run = .28 + .3 * sin(t * .62) * live + .5 * coil - .4 * strike
    for (const { lie, out, far, i } of all) {
      const from = run + i * share, neck = .36
      const a = lerp(out + .1 * sin(t * 1.3 + i * 2.1) * live, out * .3, .9 * strike) + recoil * .4 * Math.sign(out), d = far * (1 + .03 * sin(t * 1.7 + i) - .2 * coil + .1 * recoil) + strike * (24 + 12 * cos(out))
      const hx = d * cos(a), hy = d * sin(a), hz = 13, k = rope(from, r), k2 = rope(from - .02, r), pull = 58, rush = share * .9 / (1 - neck) * neck / .02
      const point = (u: number): V => {
        if (u > neck) {
          const v = (u - neck) / (1 - neck), at = rope(from - share * .9 * v - .16 * ease(v, .7, 1), r), off = 1 + .34 * ease(v, .72, 1)
          return [at[0] * off, at[1] * off, at[2] - 7 * ease(v, .6, 1)]
        }
        // From the rope to the head in one bend that has no corner at either end.
        const s = u / neck, s2 = s * s, s3 = s2 * s, h0 = 2 * s3 - 3 * s2 + 1, h1 = s3 - 2 * s2 + s, h2 = 3 * s2 - 2 * s3, h3 = s3 - s2
        return [h0 * hx - h1 * pull * cos(a) + h2 * k[0] + h3 * rush * (k2[0] - k[0]), h0 * hy - h1 * pull * sin(a) + h2 * k[1] + h3 * rush * (k2[1] - k[1]), h0 * hz - h1 * pull * .62 + h2 * k[2] + h3 * rush * (k2[2] - k[2])]
      }
      lie.through(point)
    }
    drips.forEach(({ drip, of, s }, i) => {
      const [x, y, z] = all[of]!.lie.at(s, 0, 0)
      drip.position.set(x, y - 7, z + 3)
      drip.scale.set(1, 1 + .16 * sin(t * .9 + i * 2) * live + .5 * recoil + .2 * coil, 1)
      drip.rotation.z = -.5 * strike + .05 * sin(t + i) + .4 * recoil
    })
    body.rotation.set(.06, -.1 + .05 * breath, .06 * sin(t * .5) * live + .16 * coil - .1 * strike + .25 * recoil)
    body.scale.set(1 + .06 * strike, 1 - .05 * strike, 1)
    body.position.x += 6 * strike - 60 * leave
  })
}

// The Giant Isopod. Its small kin run about; it stands up on its tail, all plate, and comes down on you.
function giantIsopod({ body, moves }: Rig) {
  const plate = '#5a4e72', rim = p.drift, skirt = '#a596bf', limb = '#7d6f99', long = 122, plates = 11
  const trunk = body.joint(), lie = limber(trunk, long, 48)
  const high = (u: number) => lerp(18, 25, ease(u, 0, .3)) - 14.5 * ease(u, .5, 1), deep = (u: number) => high(u) * 1.16
  // Every plate swells to its hind edge and slides under the one before it.
  const shell: Knot[] = [[7, 0, 0, 13, 16]]
  for (let i = 0; i < plates; i++) for (const [f, k] of [[.04, .9], [.3, .98], [.72, 1.06], [.97, 1.1]] as const) {
    const u = (i + f) / plates
    shell.push([-u * long, 0, 0, high(u) * k, deep(u) * k])
  }
  trunk.tube(plate, shell, 0, skirt, 1)
  for (let i = 0; i < plates; i++) {
    const u = (i + .95) / plates, x = -u * long, h = high(u) * 1.12, d = deep(u) * 1.12
    trunk.tube(rim, [-.3, .3, .9, 1.5].map((a): Knot => [x - .6, h * cos(a), d * sin(a) + .3, a < 0 || a > 1.4 ? .5 : 1.6]), 0, undefined, 2)
  }
  const flaps: Knot[] = []
  for (let i = 0; i < 8; i++) for (const [f, k] of [[.06, .6], [.4, .96], [.8, 1.1], [.98, .98]] as const) {
    const u = (i + f - .1) / plates, h = high(u)
    flaps.push([-u * long, -h * .5, deep(u) * .84, h * .4 * k, 4.4])
  }
  trunk.tube(skirt, flaps, 0, p.drift, 1)
  // The tail fan it stands on, with its spines.
  for (const [a, l, w] of [[.62, 30, 8], [-.62, 30, 8], [0, 34, 10]] as const) {
    const c = cos(a), d = sin(a), at = (along: number, side: number): XY => [-long + 6 - along * c - side * d, along * d - side * c]
    trunk.fin(a ? skirt : plate, soft([at(-4, 4), at(10, w * .8), at(l * .7, w), at(l, w * .5), at(l + 1, 0), at(l, -w * .5), at(l * .7, -w), at(10, -w * .8), at(-4, -4)], 2), a ? 0 : 2, 3)
  }
  const head = body.joint()
  head.oval(plate, 6, 1, 0, 19, 18, 22, .1, 0, skirt)
  flesh(head, rim, [[-4, 16.6, 8, .3], [10, 17, 11, 1.5], [21.6, 8, 11, 1.5], [25, -1, 9, .4]], undefined, 8)
  eye(head, 12, 3.4, 18.6, 6.6, p.heat)
  for (const s of [1, -1]) head.tube(limb, [[15, -10, s * 7, 4], [24, -15, s * 5, 3], [23, -24, s * 2, .3]], 0, undefined, 3)
  // Two long horns of feelers, laid back over the shell.
  const horns = [1, -1].map(s => {
    const horn = head.joint(18, 7, s * 9)
    horn.tube(p.drift, plump([[-4, -2, 0, 3.8], [9, 4, 0, 3.4], [18, 15, 0, 3], [15, 28, s * 2, 2.4], [-1, 38, s * 4, 1.8], [-27, 42, s * 6, .3]], 11), 0, undefined, 1)
    return horn
  })
  const legs = [0, 1, 2, 3, 4, 5, 6].flatMap(i => [1, -1].filter(s => s > 0 || i % 3 === 0).map(s => {
    const leg = body.joint(), k = i < 3 ? 1.24 : i > 4 ? .92 : 1.1
    leg.tube(s > 0 ? limb : skirt, plump([[0, 4, 0, s > 0 ? 4 : 1.9], [5 * k, -8 * k, s * 3, 3.6], [3 * k, -20 * k, s * 4, 3], [9 * k, -29 * k, s * 3, 2.1], [16 * k, -30 * k, s * 2, .2]], 7), 0, undefined, 1)
    return { leg, s, i, u: (i + .7) / plates }
  }))
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = 0, then = n }) => {
    const live = 1 - sink, up = 1 - strike
    // Reared like a wall. Struck, it does what they all do: it rolls up. `n` 1 is the whole ball, nothing of it but shell;
    // on the turn that will curl it, it has begun to.
    const soon = max(0, then - n) * live * (.4 + .07 * sin(t * 2.6)), ball = min(1, max(max(0, min(1, n)) * (1 - .8 * strike), soon)), out = 1 - ball
    const loose = (u: number) => lerp(.1 + .06 * breath + .5 * coil, -.62, strike) * (1 - ease(u, 0, .5)) + (1.22 + .03 * breath + .16 * coil) * up * ease(u, 0, .34) * (1 - .9 * ease(u, .62, 1))
      + strike * .62 * ease(u, .1, .5) * (1 - ease(u, .6, 1)) + recoil * (-1.5 + 2.9 * u) + .6 * sink * (u - .5)
    const way = (u: number) => lerp(loose(u), -2.5 + 2 * PI * 1.02 * u + .03 * breath, ease(ball, 0, 1))
    lie.turn(lerp(-46 + 22 * strike, -12, ball), lerp(-42, 6, ball), way, { hold: 1 - .5 * ball })
    const [hx, hy] = lie.at(0)
    head.position.set(hx, hy, 0)
    head.scale.setScalar(max(.01, 1 - 1.4 * ease(ball, .4, .95)))
    head.rotation.z = way(0) - .22 + .03 * breath - .1 * strike - .4 * recoil
    horns.forEach((horn, k) => { horn.rotation.z = .05 * sin(t * 1.6 + k * 1.4) * live + .35 * strike - .2 * coil - .3 * recoil })
    for (const { leg, s, i, u } of legs) {
      const [x, y, z] = lie.at(u * long, -high(u) * .62, s * deep(u) * .55)
      leg.position.set(x, y, z)
      // The front ones pluck at the water, the hind ones stand.
      leg.rotation.z = lie.ahead(u * long) * (i < 4 ? .9 : .55) + .16 * sin(t * 2.3 + i * 1.1 + s) * live * (i < 4 ? 1 : .3) + strike * (i < 4 ? .75 - .12 * i : -.2) + coil * .3 - recoil * (.8 - .1 * i)
      leg.scale.setScalar(max(.01, (1 + .16 * strike * (i < 4 ? 1 : 0) - .3 * recoil) * (1 - 1.05 * ease(ball, .3, .9))))
    }
    body.rotation.set(.08, -.34 * out + .1 * strike, .012 * breath + .1 * coil - .1 * strike + .16 * recoil - .5 * sink)
    body.position.set(6 * strike - 6 * coil - 60 * leave, -4 * recoil - 20 * sink, 0)
    body.scale.setScalar(lerp(1, 1.36, ease(ball, .3, 1)))
  })
}

// The One That Hasn't Eaten. The husk of an isopod: a round mouth, and behind it ribs with the water between them.
function unfed({ body, moves }: Rig) {
  const bone = p.belly, old = blend(p.belly, p.dusk, .42), dark = '#2b2036', long = 104, pairs = 8
  const spine = body.joint(), lie = limber(spine, long, 30)
  const high = (u: number) => lerp(25, 6, max(0, u) ** .8), deep = (u: number) => lerp(19, 6, u)
  flesh(spine, old, [[4, 0, 0, 4, 5], [-30, 0, 0, 3.2, 4], [-70, 0, 0, 2.6, 3], [-104, 0, 0, 2.1, 2.4]], old, 14)
  for (let i = 0; i < pairs; i++) {
    const u = (i + .35) / pairs, x = -u * long, h = high(u), d = deep(u), r = 2.9 - 1.2 * u
    // A shell over each pair, too big for what is left under it.
    spine.oval(bone, x - 1, 1.6, 0, 6.9 - 2 * u, 4.4 - 1.4 * u, min(6.9, d * .6), -.16, 0, old)
    for (const s of [1, -1]) {
      spine.tube(s > 0 ? bone : old, plump([[x, .6, s * 3, s > 0 ? max(2, r) : 1.9], [x + 1, -h * .16, s * d * .8, r], [x + 2, -h * .7, s * d, r * .86], [x + 5, -h * 1.2, s * d * .86, r * .7], [x + 9, -h * 1.5, s * d * .5, .3]], s > 0 ? 6 : 5), 0, undefined, 1)
    }
  }
  // What is left of the tail fan.
  for (const [a, l] of [[.62, 25], [.2, 31], [-.24, 22], [-.66, 28]] as const) spine.tube(bone, [[-long + 6, 0, 0, 2.6], [-long - l * .5 * cos(a), l * .5 * sin(a), 0, 3], [-long - l * cos(a), l * sin(a), 0, .2]], 0, old, 3)
  // The gut: a thread with nothing in it, until it has eaten. Then a paunch hangs out of the husk, and whoever it ate is a
  // lump in it, a small fish each. One the plan has it eat is there already, and is not still.
  const gut = body.joint(), hollow = limber(gut, 80, 16)
  gut.tube(p.wine, Array.from({ length: 17 }, (_, i): Knot => [-i * 5, 0, 0, 1.9 + (i === 5 || i === 6 ? 1.4 : 0) - i * .04]), 0, undefined, 1)
  const meals = Array.from({ length: 8 }, (_, i) => {
    const meal = body.joint()
    meal.oval(p.pearl, 1, 0, 0, 7.6, 4.8, 4, 0, 0, p.belly)
    meal.fin(p.belly, [[-5, 0], [-12, 4.6], [-10.4, 0], [-12, -4.6]], 0, 1.6)
    meal.oval(p.pupil, 5, 1, 3.6, 1.2, 1.2, .8, 0, 1)
    meal.rotation.z = [.2, -.35, .5, -.1, .3, -.5, .1, -.25][i]!
    return meal
  })
  const paunch = body.joint()
  paunch.oval(p.wine, 0, 0, 0, 33, 19, 15, 0, 0, blend(p.wine, dark, .45))
  // The middle of the heap first, then outward and up.
  const heap = [[0, -5], [-14, -2], [14, -3], [-3, 7], [-18, 7], [15, 7], [24, 1], [2, 13]] as const
  const head = body.joint(), maw = head.joint(13, -16)
  // Funnel, dark, lip and teeth all widen together.
  maw.name = 'tip'
  maw.tube(old, plump([[-26, 8, 0, 6, 8], [-14, 5, 0, 15, 14], [2, 1, 0, 24, 21], [12, 0, 0, 28, 25]], 9), 0, blend(old, p.plum, .4), 1)
  maw.oval(dark, 12, 0, 0, 2, 26.6, 24, 0, 1)
  maw.oval(p.wine, 13, -1, 0, 1.6, 6.9, 6.2, 0, 1)
  const lip = maw.joint(), round = limber(lip, 170, 28)
  lip.tube(bone, Array.from({ length: 29 }, (_, i): Knot => [-i * 170 / 28, 0, 0, 3.8]), 0, undefined, 1)
  const teeth = 13
  for (let i = 0; i < teeth; i++) {
    const a = (i + .5) / teeth * 2 * PI, c = cos(a), s = sin(a), deep = i % 2 ? .44 : .6
    tooth(maw, [14, 26.4 * c, 23.6 * s], [22, 26.4 * deep * c, 23.6 * deep * s], 3, p.foam, 3)
  }
  flesh(head, bone, [[-16, -3, 0, 6, 10], [-5, 5, 0, 10, 17], [9, 11, 0, 9.4, 21], [22, 11.4, 0, 6.6, 19], [31, 8, 0, 3.6, 13], [34, 6.6, 0, .1]], old, 14)
  head.oval(dark, 11, 9.4, 17.4, 8, 7.2, 6.2, 0, 1)
  eye(head, 11.8, 9.2, 22.4, 4, p.heat)
  const feelers = [1, -1].map(s => {
    const feeler = head.joint(26, 12, s * 9)
    feeler.tube(old, plump([[-3, -1, 0, 2.4], [8, 9, 0, 2.1], [22, 13, s * 2, 1.7], [38, 5, s * 5, .2]], 9), 0, undefined, 1)
    return feeler
  })
  const legs = [[.1, 1], [.1, -1], [.26, 1], [.42, 1], [.42, -1], [.6, 1]].map(([u, s], i) => {
    const leg = body.joint(), k = i < 2 ? 1.2 : 1.06 - .14 * u!
    leg.tube(s! > 0 ? bone : old, plump([[-3, 4, 0, s! > 0 ? 2.4 : 1.9], [8 * k, -5 * k, s! * 5, 3], [4 * k, -24 * k, s! * 6, 1.9], [15 * k, -37 * k, s! * 4, 1.9], [24 * k, -35 * k, s! * 3, .1]], 8), 0, undefined, 1)
    return { leg, u: u!, s: s!, i }
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = 0, then = n }) => {
    const live = 1 - sink, pant = sin(t * 2.7) * live, soon = max(0, then - n) * live, will = .62 + .12 * sin(t * 3)
    // It bows over its own empty middle. In the leap all of it is let out to its full length behind the mouth.
    const way = (u: number) => lerp(-.42 + .05 * breath, .06, strike) + (1.02 + .3 * coil) * u * (1 - .7 * strike) + recoil * (1.5 * u - .9) + .4 * sink * u
    const x = 16 + 18 * strike - 14 * coil - 6 * recoil, y = 26 - 6 * strike + 3 * coil
    lie.turn(x, y, way, { taut: 1 + .2 * strike - .16 * coil - .3 * recoil })
    head.position.set(x + 2, y - 4, 0)
    head.rotation.z = -.06 + .03 * pant + .2 * strike + .12 * coil - .3 * recoil
    const gape = .7 + gapes(strike, .14 + .1 * sin(t * 1.35) * live, .54) - .2 * coil - .34 * recoil
    maw.scale.set(1 + .4 * strike, gape, .9 + .12 * strike)
    maw.rotation.z = -.1 + .14 * strike
    round.through(u => [13.4, 27.4 * cos(2 * PI * u), 24.6 * sin(2 * PI * u)])
    const within = (u: number) => lie.at(u * 92, -high(u) * (.7 + .16 * sin(t * 1.35 + 5 * u)) * sin(PI * min(1, .25 + .75 * u)))
    hollow.through(u => { const [gx, gy] = within(u); return [gx, gy, 0] })
    const held = n + will * soon, full = min(1, held / 5), wide = held > 0 ? .5 * min(1, 1.6 * held) + .56 * full : .001, [bx, by] = within(.46), sag = by - 5 - 5 * full + .8 * pant
    paunch.position.set(bx, sag, 2)
    paunch.scale.set(wide, wide * (1 + .03 * pant), wide)
    meals.forEach((meal, i) => {
      const [mx, my] = heap[i]!
      meal.position.set(bx + mx * wide, sag + my * wide, 22)
      meal.scale.setScalar(max(.001, min(1, max(0, n - i, will * min(1, max(0, n + soon - i)))) * min(1.12, .5 + .62 * wide)))
    })
    feelers.forEach((feeler, k) => { feeler.rotation.z = .16 * sin(t * 2.1 + k * 1.9) * live + .5 * strike + .4 * recoil })
    for (const { leg, u, s, i } of legs) {
      const [lx, ly, lz] = lie.at(u * long, -high(u) * (i < 2 ? 1.42 : 1.1), s * deep(u) * .8)
      leg.position.set(lx, ly, lz)
      leg.rotation.z = .1 * sin(t * 2 + i * 1.9) * live + (i < 2 ? .3 : 0) + strike * (i < 2 ? .5 : -.4) + coil * .25 - recoil * .8
    }
    body.rotation.set(.1, -.56 + .12 * strike, .02 * breath + .12 * coil - .06 * strike + .2 * recoil - .3 * sink)
    body.scale.set(1, 1 + .02 * pant, 1)
    body.position.x += 6 * strike - 60 * leave
    // The still pictures lay the ink at a fixed depth: the whole of it stands before that.
    body.position.z = 24
  })
}

// A Little Light. Somebody's small lamp bobbing in the dark, with an open mouth under it.
function littleLight({ body, moves }: Rig) {
  const coat = '#566896', face = '#cfc07a', web = '#8293bd', lamp = '#ffe98a', gloom = '#2c1c36', long = 40
  const trunk = body.joint(), lie = limber(trunk, long, 16)
  flesh(trunk, coat, [[8, 0, 0, 12, 12], [2, 0, 0, 15.4, 14.6], [-7, 0, 0, 16, 14], [-18, 0, 0, 11, 9], [-30, 0, 0, 5.2, 4], [-40, 0, 0, 3, 2.2]], '#8e94b8', 16)
  trunk.oval(gloom, 7, -1, 0, 5.4, 10.6, 11, 0, 1)
  trunk.fin(web, soft([[-35, 2.6], [-45, 9], [-53, 10], [-56, 4], [-56, -4], [-53, -10], [-45, -9], [-35, -2.6]]), 0, 1.8)
  trunk.fin(web, soft([[-10, 12], [-18, 20], [-25, 19], [-25, 10], [-20, 6]]), 0, 1.6)
  const paddle = body.joint(-9, -5, 13)
  paddle.fin(web, soft([[4, 2], [-5, 4], [-13, 2], [-15, -4], [-9, -8], [0, -5]]), 0, 1.6)
  // Each jaw is a scoop with its own half of the dark in it.
  const upper = body.joint(2, 1), lower = body.joint(2, -4)
  upper.fin(gloom, [[-4, -4], [0, 4], [17, 3], [8, -4]], 0, 9, 1)
  lower.fin(gloom, [[-4, 4], [0, -4], [18, -2], [8, 4]], 0, 9, 1)
  flesh(upper, coat, [[-10, 1, 0, 9, 11], [0, 5, 0, 10.6, 14], [10, 6.6, 0, 7.6, 13], [18, 4.6, 0, 4.4, 9], [22.4, 3, 0, .1]], face, 12)
  flesh(lower, coat, [[-10, -1, 0, 7, 11], [1, -5.4, 0, 6.4, 13.6], [13, -6, 0, 4.6, 11.6], [21, -2.6, 0, 3.2, 7], [24.4, -.6, 0, .1]], face, 12)
  for (const [x, h] of [[19, 9], [12, 6]] as const) tooth(upper, [x, 2, 6.6 + (19 - x) * .6], [x - 2, 2 - h, 6.6 + (19 - x) * .6], 2.1)
  for (const [x, h] of [[21, 10], [14, 7]] as const) tooth(lower, [x, -2, 5.6 + (21 - x) * .6], [x - 2.4, h - 2, 5.6 + (21 - x) * .6], 2.1)
  eye(upper, 3, 8.4, 11.6, 6.4, lamp)
  const rod = body.joint(), arch = limber(rod, 36, 16)
  rod.tube(web, Array.from({ length: 15 }, (_, i): Knot => [-i * 2.6, 0, 0, 2.5 - i * .02]), 0, undefined, 1)
  const bulb = body.joint()
  bulb.oval(lamp, 0, 0, 0, 13, 13.6, 11, 0, 1)
  bulb.oval(p.foam, .4, .8, 7.6, 7.6, 8.4, 4.4, 0, 1)
  for (let i = 0; i < 7; i++) { const a = 1.2 - i * .72; bulb.tube(lamp, [[11 * cos(a), 11 * sin(a), 0, 3], [15 * cos(a), 15 * sin(a), 0, 2.4], [19 * cos(a), 19 * sin(a), 0, .8]], 1, undefined, 2) }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    lie.turn(0, 0, u => -.1 * u + .5 * recoil * u, { yaw: u => .55 * sin(t * 4.2 - u * 1.4) * live * u + .4 * strike * u })
    paddle.rotation.z = .4 * sin(t * 6) * live - .6 * strike + .5 * recoil
    upper.rotation.z = gapes(strike, .5 + .04 * breath, .94) - .2 - .12 * coil - .26 * recoil
    lower.rotation.z = .24 - gapes(strike, .58 + .05 * breath, 1.12) + .1 * coil + .26 * recoil - .2 * sink
    // The lamp bobs on its own time, before the mouth. At the bite it is snatched up out of the way.
    const bob = .16 * sin(t * 2.2) * live
    arch.turn(1, 15, u => PI + 1.5 - 1.9 * u * (1 - .3 * strike) + bob * (.3 + u) + .62 * strike - .3 * coil + 1.5 * recoil * u - .5 * sink * u)
    const [lx, ly] = arch.at(44)
    bulb.position.set(lx, ly, 5)
    bulb.rotation.z = .3 * bob - .5 * strike
    bulb.scale.setScalar((1 + .08 * sin(t * 3.3) + .3 * coil + .14 * strike) * (1 - .5 * recoil) * (1 - .8 * sink))
    body.rotation.set(.04, -.3 + .1 * strike, .06 * sin(t * 2.2 - .7) * live + .2 * coil - .1 * strike + .5 * recoil)
    body.scale.set(1 + .08 * strike, 1 - .04 * strike, 1)
    body.position.x -= 60 * leave
    body.position.z = 24
  })
}

// A Lightfish. It is not hunting: it is being drawn, eyes first, and cannot look away.
function lightfish({ body, moves }: Rig) {
  const coat = '#b9c9dc', belly = p.foam, web = '#90a5c4', long = 82
  const trunk = body.joint(), lie = limber(trunk, long, 28)
  flesh(trunk, coat, [[8, 0, 0, 7, 6.6], [-6, 0, 0, 9.4, 8], [-24, 0, 0, 9, 7], [-50, 0, 0, 6.2, 4.6], [-72, 0, 0, 3.6, 2.6], [-83, 0, 0, 2.6, 2]], belly, 20)
  for (let i = 0; i < 8; i++) trunk.oval(p.heat, -4 - i * 8.6, -4.4 + i * .3, 6.6 - i * .55, 2.1 - i * .07, 2.1 - i * .07, 1.2, 0, 1)
  trunk.fin(web, soft([[-46, 5], [-56, 17], [-64, 17], [-64, 5], [-58, 2]]), 0, 1.4)
  trunk.fin(web, soft([[-50, -4], [-60, -15], [-67, -14], [-66, -3], [-58, -1]]), 0, 1.4)
  // The tail's lower ray is longer than the fish.
  trunk.fin(web, soft([[-long + 5, 2.6], [-long - 9, 10], [-long - 20, 16], [-long - 15, 4], [-long - 12, -2], [-long - 9, -5], [-long + 5, -2.6]]), 0, 1.5)
  const ray = body.joint(), trail = limber(ray, 44, 18)
  ray.tube(web, Array.from({ length: 17 }, (_, i): Knot => [-i * 2.75, 0, 0, 2.6 * (1 - i / 17) ** .7]), 0, undefined, 1)
  const head = body.joint(), jaw = head.joint(4, -4)
  // Two tubes of eyes, held to the front, that take up the whole of the head.
  flesh(head, coat, [[-10, 0, 0, 7, 6.6], [-1, 1, 0, 10, 9], [8, .6, 0, 9.4, 9], [15, -2, 0, 6.4, 7], [20, -4, 0, 2.6, 3.4], [21, -4.4, 0, .1]], belly, 12)
  jaw.oval(p.wine, 8.6, -1, 0, 4.6, 3, 3.6)
  flesh(jaw, coat, [[-6, 0, 0, 4, 6], [4, -3, 0, 4, 6.4], [12, -3.4, 0, 3, 5], [17, -1.6, 0, 2.1, 3], [18.4, -1, 0, .1]], belly, 10)
  const far = head.joint(12, 9.6, -7), near = head.joint(8, 7, 8)
  for (const it of [far, near]) {
    it.tube(web, plump([[-9, -4, 0, 5, 5], [-3, -1.6, 0, 8.6, 7], [3, 0, 0, 10, 7.6], [7, .8, 0, 9.4, 7]], 6), 0, coat, 1)
    stare(it, 4, .6, 4, 9.4, '#fff3a6', .3)
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink, beat = t * 5.4
    // The head does not move. Everything behind it does the going.
    const way = (u: number) => .1 - .34 * ease(u, 0, .6) * (1 - strike) + .16 * sin(beat - u * 4.6) * live * u * (1 - .5 * strike) + .55 * coil * u - recoil * (1.5 * ease(u, 0, .6) - .5)
    lie.turn(6, 0, way)
    const [tx, ty] = lie.at(long + 6, -4), a = lie.ahead(long)
    trail.turn(tx, ty, u => a + (.75 - .5 * u) * (1 - strike) + .3 * sin(beat * .6 - u * 5 - 3) * live * (.2 + u) * (1 - .6 * strike) - .8 * recoil * u)
    head.position.set(6, 0, .4)
    head.rotation.z = way(0) + .06 * strike
    jaw.rotation.z = -.2 - .04 * breath - .5 * strike - .2 * recoil
    const wide = 1 + .1 * strike + .06 * coil + .14 * recoil
    near.scale.set(wide, wide, 1)
    far.scale.set(wide, wide, 1)
    near.position.x = 8 + 2 * strike
    far.position.x = 12 + 2 * strike
    body.rotation.set(.06, -.34, .012 * sin(t * 7) * live - .02 * strike + .45 * recoil)
    body.position.set(20 * strike - 12 * coil - 9 * recoil - 60 * leave, .6 * breath + 5 * recoil - 20 * sink, 0)
    body.scale.set(1 + .06 * strike, 1, 1)
  })
}

// Long Legs. A sea spider seen from the floor: stilts, a waist, and the one long snout it feeds through.
function longLegs({ body, moves }: Rig) {
  const rust = '#c2603f', pale = '#eba882', knee = '#8d4336', HEIGHT = 62
  const trunk = body.joint()
  flesh(trunk, rust, [[-31, 6, 0, .1], [-29, 5.4, 0, 2.2], [-19, 2.6, 0, 4.4], [-8, 0, 0, 7, 8], [4, 0, 0, 7.6, 8.6], [14, 1, 0, 6, 7], [20, 1, 0, 4, 5]], pale, 14)
  trunk.oval(rust, 11, 9, 0, 5, 7, 5, 0, 0, pale)
  eye(trunk, 12, 12, 3.4, 4.4, p.cream)
  const snout = trunk.joint(17, 0)
  flesh(snout, rust, [[-3, 0, 0, 4, 4.4], [6, 0, 0, 4.6], [16, 0, 0, 7.6], [27, 0, 0, 8.6], [37, 0, 0, 6], [44, 0, 0, 3.4], [46, 0, 0, 2.6]], pale, 14)
  snout.oval(p.pupil, 45.6, 0, 0, 1.6, 2.6, 2.6)
  // Hip, foot at rest, and how near: the near four, then the far four.
  const plan = [[14, 80, 1], [5, 34, 1], [-5, -26, 1], [-14, -64, 1], [15, 49, -1], [6, 0, -1], [-5, -52, -1], [-13, -92, -1]] as const
  const legs = plan.map(([hip, foot, s], i) => {
    const leg = body.joint(), long = 170, n = 24, coat = s > 0 ? rust : blend(rust, knee, .5)
    const thick = (u: number) => 3.1 + 1.6 * max(0, 1 - abs(u - .42) / .07) + 1 * max(0, 1 - abs(u - .75) / .06) - 1.4 * ease(u, .5, 1)
    leg.tube(coat, Array.from({ length: n + 1 }, (_, k): Knot => { const u = k / n; return [-u * long, 0, 0, k === n ? .1 : thick(u)] }), 0, undefined, 1)
    for (const u of [.42, .75]) leg.tube(knee, [[-(u - .02) * long, 0, 0, thick(u) + .3], [-(u + .02) * long, 0, 0, thick(u) + .3]], 0, undefined, 2)
    return { lie: limber(leg, long, n), hip, foot, s, i }
  })
  // `n` is how many turns it has stood up for: low on bent legs at first, and by the sixth turn high on straight ones.
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = 1 }) => {
    const live = 1 - sink, tall = min(1, max(0, n) / 5), drop = (30 + 14 * tall) * recoil + (46 + 30 * tall) * sink, bx = 3 * sin(t * .6) * live + 12 * strike - 12 * coil - 6 * recoil, by = 12 + 46 * tall + 2.4 * breath - drop - 4 * strike + 8 * coil
    trunk.position.set(bx, by, 0)
    trunk.rotation.z = -.04 + .05 * sin(t * .6 + 1) * live - .16 * strike + .22 * coil + .3 * recoil
    snout.rotation.z = -.62 + .1 * sin(t * .9) * live + .5 * strike - .2 * coil - .5 * recoil
    snout.scale.x = 1 + .12 * strike
    for (const { lie, hip, foot, s, i } of legs) {
      // It feels its way: one foot at a time goes up and is set down again, and the others stand where they stand.
      const step = max(0, sin(t * 1.1 - i * PI / 4)) ** 6 * live, first = i === 0 ? ease(strike, 0, .8) : i === 4 ? ease(strike, .3, 1) : 0, lift = i === 0 ? coil : i === 4 ? .7 * coil : 0
      const z = s * 24
      let fx = foot + 5 * step * (foot > 0 ? 1 : -1) + recoil * foot * .34, fy = -HEIGHT + 15 * step
      // The front pair are its spears, thrown one after the other.
      fx = lerp(lerp(fx, 66, lift), i ? 118 : 146, first)
      fy = lerp(lerp(fy, 8, lift), i ? 22 : -4, first)
      const hx = bx + hip * cos(trunk.rotation.z), hy = by + hip * sin(trunk.rotation.z)
      const side = foot > 0 ? 1 : -1, kx = lerp(hx, fx, .42) + side * (5 + 10 * recoil), ky = max(hy, fy) + (40 - 22 * tall + abs(foot) * .1) * (1 - .8 * first) - 8 * recoil + 10 * lift
      const ax = lerp(kx, fx, .52) + side * (8 + 5 * recoil) * (1 - first), ay = lerp(ky, fy, .54) + 5 * first
      const points = [[hx, hy, s * 5], [lerp(hx, kx, .5), lerp(hy, ky, .56), s * 12], [kx, ky, z * .7], [ax, ay, z * .9], [fx, fy, z]].map(v => new T.Vector3(v[0], v[1], v[2]))
      const curve = new T.CatmullRomCurve3(points, false, 'centripetal')
      lie.through(u => { const v = curve.getPoint(min(1, max(0, u))); return u > 1 ? [v.x + (fx - ax) * (u - 1), v.y + (fy - ay) * (u - 1), v.z] : [v.x, v.y, v.z] })
    }
    body.rotation.set(.12, -.2, -.02 * strike + .04 * recoil)
    body.scale.set(1, 1, 1)
    body.position.set(-60 * leave, 0, 24)
  })
}

/** A fin drawn along -x on one side of a body (`s`: 1 above it, -1 below). A wave runs down its free edge. */
function rippling(j: Joint, s: number) {
  let mesh: T.Mesh | undefined, rest: Float32Array, laid = false
  return (t: number, strike: number, recoil: number) => {
    const to = (x: number, y: number, z: number): V => {
      const k = min(1, max(0, abs(y) - 8) / 20), a = x * .16 + t * 4.2 + s
      return [x - 9 * k * recoil, y + s * k * (3.6 * sin(a) - 7 * strike + 4 * recoil), z + 7 * k * cos(a)]
    }
    mesh ??= j.children.find((child): child is T.Mesh => child instanceof T.Mesh)
    if (!mesh) {
      if (!laid) j.deform(to)
      laid = true
      return
    }
    const P = mesh.geometry.getAttribute('position')
    if (!laid) {
      laid = true
      rest = P.array.slice() as Float32Array
      mesh.traverse(it => { it.frustumCulled = false })
    }
    for (let i = 0; i < P.count; i++) P.setXYZ(i, ...to(rest[3 * i]!, rest[3 * i + 1]!, rest[3 * i + 2]!))
    P.needsUpdate = true
  }
}

// The Pack Squid that leads. Its fin goes the whole way round it and never lies still, and its bars go dark when it calls.
function packLeader({ body: j, moves }: Rig) {
  const coat = p.pearl, bar = p.wine, hem = '#b9a3d6', long = 96
  const fin = j.joint(), half = 25
  // The fin is one sheet each side, broad in the middle; its edge runs in waves from the head to the tip.
  const wave = [1, -1].map(s => {
    const part = fin.joint(), n = j.detail ? 48 : 26
    const top: Knot[] = Array.from({ length: n + 1 }, (_, i): Knot => { const u = i / n, w = half * sin(PI * min(1, .05 + u * .98)) ** .62; const r = 12 * (1 - u) ** .6; const o = (12 * (1 - u) ** .6 + w) * min(1, 7 * u + .1); return [-4 - u * (long + 4), s * o / 2, 0, o / 2 + .3, 1.5] })
    part.tube(hem, top, 0, undefined, 1)
    return rippling(part, s)
  })
  const mantle = j.joint()
  flesh(mantle, coat, [[2, 0, 0, 13, 12], [-10, 0, 0, 16.4, 15], [-34, 0, 0, 17, 15.6], [-62, 0, 0, 13, 12], [-86, 0, 0, 6.6, 6], [-103, 0, 0, .2]], '#cdb6d8', 22)
  for (let i = 0; i < 5; i++) {
    const x = -14 - i * 15, r = [16.6, 17, 16, 13.4, 9.6][i]!
    mantle.tube(bar, plump([[x - 5, r * .97, r * .2, .6], [x - 1, r * .74, r * .66, 3.4], [x + 1, r * .1, r * .96, 4], [x - 1, -r * .55, r * .78, 2.6], [x - 4, -r * .86, r * .44, .3]], 8), 2, undefined, 1)
  }
  const head = j.joint(5, 0)
  head.oval(coat, 2, 0, 0, 14, 13, 12.6, 0, 0, '#cdb6d8')
  head.oval(bar, -2, 9, 5, 9, 4.4, 7, -.2, 2)
  eye(head, 4, 0, 10.4, 8.6, p.heat)
  // Two arms stand up and call; the rest hang in a sheaf.
  const arms = Array.from({ length: 8 }, (_, i) => {
    const call = i < 2, s = i % 2 ? -1 : 1, arm = j.joint(), l = call ? 62 : 44 + (i * 5 % 9)
    arm.tube(call ? bar : i % 2 ? coat : p.opal, Array.from({ length: 13 }, (_, k): Knot => { const u = k / 12; return [-u * l, 0, 0, (call ? 5.4 : 4.6) * (1 - u) ** .7 + .1] }), call ? 2 : 0, call ? undefined : p.pink, 1)
    const lie = limber(arm, l, 14)
    // One of the two that call is the one that strikes.
    if (i === 0) strikesWith(j, {
      rest: arm, long: l, root: 14, end: 10, broad: 1.35,
      line: () => Array.from({ length: 10 }, (_, k) => lie.at(l * k / 9)),
      draw: skin => { skin.tube(bar, straight(l, u => 5.2 * (1 - .66 * u) * blunt(u, .1), 46), 2, undefined, 1) },
    })
    return { lie, call, s, i }
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    wave.forEach(run => run(t * live, strike, recoil))
    for (const { lie, call, s, i } of arms) {
      const row = (i - 2) / 5, a = call
        ? lerp(1.0 + (s > 0 ? .24 : -.16) + .12 * sin(t * 1.5 + i), .1 * s, strike) + .4 * coil + .8 * recoil
        : lerp(-.62 + row * .74 + .07 * sin(t * 2 + i * 1.7) * live, (row - .5) * .46, strike) + (row - .5) * 1.2 * recoil
      const curl = call ? lerp(-1.5, .1, strike) : lerp(.7 - .5 * row, .1, strike)
      lie.turn(13 + (call ? -2 : 1), call ? 7 : 5 - row * 12, u => PI + a + curl * u + .16 * sin(t * 2.2 + i * 2 - u * 3) * live * u, { taut: 1 + .42 * strike - .16 * coil - .2 * recoil })
    }
    mantle.scale.set(1 + .06 * strike - .05 * coil, 1 + .03 * breath + .1 * coil - .12 * strike - .06 * recoil, 1)
    fin.scale.x = mantle.scale.x
    j.rotation.set(.1, -.16, .16 + .03 * breath + .1 * coil - .1 * strike + .34 * recoil - .5 * sink)
    j.position.x += 6 * strike - 64 * leave
  })
}
export const hunt = {
  dragonfish: { home: 'sparks', make: dragonfish },
  loosejaw: { home: 'sparks', make: loosejaw },
  daggertooth: { home: 'sparks', make: daggertooth },
  hagfish_knot: { home: 'bottom', make: hagfishKnot },
  giant_isopod: { home: 'bottom', make: giantIsopod },
  unfed: { home: 'bottom', make: unfed },
  little_light: { home: 'sparks', make: littleLight },
  lightfish: { home: 'sparks', make: lightfish },
  long_legs: { home: 'bottom', make: longLegs },
  pack_leader: { home: 'blue', make: packLeader },
} satisfies Record<string, Made>
