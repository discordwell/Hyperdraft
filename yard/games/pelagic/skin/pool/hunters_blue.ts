// The hunters of the Blue, and the Gannet that comes with its flock. Each shows on its body the one thing its hunt says of it
// (content/foes.ts): how many it still is, how much it has eaten, whether its tail is up.
import * as T from 'three'
import { p } from '../palette.ts'
import type { Motion, Rig } from '../poses.ts'
import { eye, type Joint, type Knot, type V, type XY } from '../sculpt.ts'
import { gapes } from '../jaws.ts'
import type { Made } from './make.ts'

const { sin, cos, tan, PI, max, min, floor, abs } = Math
const { lerp, clamp, smoothstep: ease } = T.MathUtils
/** The count a hunt's rule goes by comes in with the motion; it may be a fraction, so that a change of it can be played. */
export type Told = Motion & { readonly n?: number }
/** From 0 at `a` to 1 at `b`, evenly. */
const ramp = (u: number, a: number, b: number) => clamp((u - a) / (b - a), 0, 1)
/** A shade between two of the palette's colours. */
export const blend = (a: string, b: string, t: number) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString()
/** A fin's outline drawn as one soft curve through its points. */
export const soft = (points: XY[], n = 3) => new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x, y, 0)), true, 'centripetal')
  .getPoints(points.length * n).slice(0, -1).map((v): XY => [v.x, v.y])
const mirror = (points: XY[], s: number) => points.map(([x, y]): XY => [x, y * s])

/** A few knots drawn out into many, the girth as soft a line as the middle. */
export function plump(knots: Knot[], n = 14): Knot[] {
  const mid = new T.CatmullRomCurve3(knots.map(([x, y, z]) => new T.Vector3(x, y, z)))
  const girth = new T.CatmullRomCurve3(knots.map(([, , , r, deep], i) => new T.Vector3(i, r, deep ?? r)))
  return Array.from({ length: n + 1 }, (_, i): Knot => {
    const at = mid.getPoint(i / n), g = girth.getPoint(i / n)
    return [at.x, at.y, at.z, max(.05, g.y), max(.05, g.z)]
  })
}
/** The flat drawing (profile.ts) has no depth within a part: there, what lies on a skin is lifted off it by `z` to be seen. */
export const lift = (j: Joint, z: number) => 'parts' in j ? z : 0
export const flesh = (j: Joint, color: string, knots: Knot[], belly?: string, n = 14, finish = 0) => j.tube(color, plump(knots, n), finish, belly, 1)

/** A tooth: its root, its point, and how thick it stands. */
export function tooth(j: Joint, [x, y, z]: V, [tx, ty, tz]: V, r: number, color: string = p.foam, bow = 0) {
  j.tube(color, [[x, y, z, r], [lerp(x, tx, .5) + bow, lerp(y, ty, .5), lerp(z, tz, .5), r * .7], [tx, ty, tz, .05]], 0, undefined, 2)
}

/** The inside of a mouth: a wedge of dark hung at the corner of the jaws, opened as far as they part. */
export function maw(j: Joint, x: number, y: number, long: number, thick: number, color: string, dark: string) {
  const inside = j.joint(x, y), d = thick / 1.92
  inside.fin(color, [[0, 0], [long, long], [long * .76, long * .4], [long * .68, 0], [long * .76, -long * .4], [long, -long]], 0, d, 1)
  inside.fin(dark, [[0, 0], [long * .56, long * .5], [long * .4, 0], [long * .56, -long * .5]], .8, d, 1)
  return (upper: number, lower: number) => {
    inside.rotation.z = (upper + lower) / 2
    inside.scale.y = max(.02, tan((upper - lower) * .46))
  }
}

/**
 * One unbroken skin that bends (hunt.ts has the same). It is drawn straight, from its front at x = 0 back to x = -long, and
 * laid anew in every frame by the way it heads all along (`turn`). `at` finds a place on it once it lies.
 */
export function limber(j: Joint, long: number, n = 44) {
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
    /** `way` is its heading at each part of its length, 0 to 1; the point `hold` of it stands at (x, y). `swell` is its girth there. */
    turn(x: number, y: number, way: (u: number) => number, { taut = 1, hold = 0, yaw = (_: number): number => 0, swell = (_: number): number => 1 } = {}) {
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
        const ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b), g = swell(i / n)
        lie.set([cx, cy, cz, ca * cb, sa * cb, sb, -sa * g, ca * g, 0, -sb * ca * g, -sb * sa * g, cb * g], 12 * i)
      }
      const o = 12 * Math.round(hold * n), dx = x - lie[o]!, dy = y - lie[o + 1]!, dz = -lie[o + 2]!
      for (let i = 0; i <= n; i++) {
        lie[12 * i] = lie[12 * i]! + dx
        lie[12 * i + 1] = lie[12 * i + 1]! + dy
        lie[12 * i + 2] = lie[12 * i + 2]! + dz
      }
      lay()
    },
  }
}

// The Barracudinas. Six silver needles that stand in the water, and each of them is one strike.
function barracudinas({ body, moves }: Rig) {
  const coat = '#b3c4d4', back = '#6b81a0', web = '#93a8c0', light = '#fff08c', long = 108, ALL = 6
  // From the last that will be left to the first that goes: how high it hangs, how near, how big, and its own time.
  const plan = [[-5, -9, 1, 0], [9, -3, .96, 2.1], [-9, 4, 1.05, 5.3], [6, 8, 1, 1.2], [-4, 13, 1.07, 5.8], [8, 18, 1, 3.1]] as const
  const shoal = plan.map(([up, near, size, own], i) => {
    const fish = body.joint(), lie = limber(fish, long, 14)
    fish.rotation.order = 'ZYX'
    fish.scale.setScalar(size)
    const girth = (u: number) => 5.3 * (1 - .72 * ease(u, .42, 1))
    fish.tube(coat, [[3, 0, 0, 4.9, 4] as Knot, ...Array.from({ length: 13 }, (_, k): Knot => { const u = k / 12, r = girth(u); return [-u * long, 0, 0, r, r * .8] })], 0, p.foam, 1)
    fish.tube(back, Array.from({ length: 6 }, (_, k): Knot => { const u = k / 5, r = girth(u); return [3 - u * long, r * .62, 0, r * .5, r * .66] }), 0, undefined, 1)
    // Two thin jaws, a little apart, and the teeth in them.
    fish.fin(p.wine, [[2, -3], [6, 1.6], [28, 1.4], [15, -2], [26, -3.6], [6, -4.4]], 0, 2.4)
    flesh(fish, coat, [[-5, 0, 0, 5.4, 4.4], [6, 1.5, 0, 5.4, 4.6], [15, 2, 0, 3.4, 3.4], [25, 2, 0, 1.9, 2.1], [32, 1.6, 0, .3]], coat, 6)
    flesh(fish, coat, [[-3, -2, 0, 4, 4], [7, -3.8, 0, 3, 3.6], [18, -4.4, 0, 2, 2.6], [30, -3.4, 0, 1.6, 1.8], [35, -1.6, 0, .2]], p.foam, 5)
    for (const x of [27, 21, 15]) tooth(fish, [x, 1, 1.8], [x - 1, -3.4, 1.9], 1.1)
    eye(fish, 5, 1.4, 4, 4.3, '#fff6c0')
    // Its other side, which only one that has rolled over shows: an eye, and the line dark.
    fish.oval(p.pupil, 5, 1.4, -4.4, 4.4, 4.4, 2.2)
    fish.oval(web, 5, 1.4, -5.8, 2.3, 2.3, 1.2)
    // One line of light down the side of it.
    fish.tube(light, Array.from({ length: 9 }, (_, k): Knot => { const u = k / 8; return [-7 - u * (long - 11), -.6, girth(u) * .8, 2.1 - .8 * u, 1] }), 1, undefined, 1)
    for (const s of [1, -1]) fish.fin(web, [[-long + 5, s * 1.4], [-long - 6, s * 7], [-long - 15, s * 12], [-long - 9, s * 3.6], [-long - 5, 0], [-long + 3, 0]], 0, 1)
    fish.fin(web, [[-51, 4], [-57, 10], [-63, 12.4], [-65, 9], [-64, 3]], 0, 1)
    fish.fin(web, [[-73, -2], [-81, -8.4], [-89, -9.4], [-92, -6], [-93, -1]], 0, 1)
    return { fish, lie, up, near, size, own, i }
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n, then, away }: Told) => {
    const left = clamp(n ?? ALL, 0, ALL), live = 1 - sink, mid = (left - 1) / 2
    for (const { fish, lie, up, near, size, own, i } of shoal) {
      // The nearest goes first: it rolls belly up and sinks away.
      const gone = clamp(i + 1 - left, 0, 1), first = i === Math.ceil(left) - 1
      // One the plan will take off hangs back from the rest, half rolled, and does not strike.
      const fated = clamp(i + 1 - (then ?? left), 0, 1) * (1 - gone) * live
      const over = max(gone, sink, .3 * fated, first ? recoil * (n === undefined ? .8 : .45) : 0)
      const k = max(0, Math.ceil(left) - 1 - i), dart = ease(strike, .07 * k, .5 + .1 * k) * (1 - over)
      const side = i - mid, sway = .055 * sin(t * 1.1 + own) + .035 * sin(t * 1.9 + own * 2)
      // Now and then one of them turns end over end, and hangs head down, and turns again.
      const when = (t + own * 2.9) % 19, flip = own ? PI * (ease(when, 11, 11.5) - ease(when, 14.4, 14.9)) * live * (1 - max(strike, coil, over)) : 0
      const up90 = PI / 2 - .082 * side + sway * live - .42 * coil * (1 - strike) + recoil * .3 * (i % 2 ? 1 : -1) + flip
      fish.rotation.z = lerp(lerp(up90, -.06 + .05 * (k - 2.5), dart), -.3 + .2 * sin(own), ease(over, 0, .8))
      fish.rotation.x = PI * ease(over, .05, .6)
      const x = side * 29 * (1 - .24 * coil + .16 * recoil), y = up + 2.4 * sin(t * .9 + own) * live - 7 * coil
      fish.position.set(
        lerp(x, 40 + 15 * (i % 3) + 6 * side, dart) + 9 * over - 13 * fated,
        lerp(y, 6 + (2.5 - i) * 17, dart) - 92 * over * over - 24 * fated,
        near)
      // The nearest is the one that strikes: it is not here while it is on its way there.
      fish.visible = gone < .97 && !(first && away === true)
      fish.scale.setScalar(size * (1 - .7 * ease(gone, .6, 1)))
      const bow = (.2 + .1 * sin(t * 1.3 + own)) * (1 - dart) * (i % 2 ? 1 : -1) + .5 * coil
      lie.turn(long * .42, 0, u => bow * (u - .4) + .1 * sin(t * 3 + own - u * 5) * live * u * (1 - .7 * dart) + .9 * over * (u - .4))
    }
    body.rotation.set(.05, -.24 + .03 * breath, .012 * breath - .5 * leave)
    body.position.set(12 * strike - 8 * coil - 6 * recoil - 60 * leave, 1.2 * breath + 60 * leave, 0)
    body.scale.set(1, 1, 1)
  })
}

// The Thresher. A small shark on one end of a scythe. Where its tail stands is what its turn will be.
function thresher({ body, moves }: Rig) {
  const coat = '#8580ab', dark = '#615c86', belly = p.pearl, long = 100, scythe = 164
  const trunk = body.joint(), lie = limber(trunk, long, 26)
  const mid: Knot[] = [[14, 0, 0, 15, 13], [0, 0, 0, 18.6, 15.6], [-20, 0, 0, 20, 16.4], [-48, 0, 0, 16, 12.4], [-78, 0, 0, 10, 7.2], [-101, 0, 0, 7.4, 4.4], [-109, 0, 0, .2]]
  flesh(trunk, coat, mid, belly, 18)
  trunk.fin(coat, soft([[-24, 15], [-37, 33], [-48, 43], [-52, 42], [-49, 28], [-51, 12]]), 0, 2.4)
  trunk.fin(coat, soft([[-80, 6], [-87, 13], [-91, 13], [-91, 5]]), 0, 1.4)
  trunk.fin(coat, soft([[-60, -9], [-72, -20], [-79, -20], [-74, -7]]), 3, 1.6)
  for (let i = 0; i < 4; i++) trunk.tube(dark, [[1 - i * 4.4, 7, 14.4, .3], [-.4 - i * 4.4, 0, 16, 1.3], [1 - i * 4.4, -8, 14, .3]], 0, undefined, 2)
  // The tail is a blade: broad where it leaves the body, a notch before the tip.
  const tail = body.joint(), blade = limber(tail, scythe, 40)
  const wide = (u: number) => 7 + 8 * ease(u, 0, .15) - 11.6 * ease(u, .22, .9) + 2.6 * ease(u, .86, .9) - 6 * ease(u, .91, 1)
  tail.tube(coat, [[13, 0, 0, .2] as Knot, [9, 0, 0, 5.4, 3.4] as Knot, ...Array.from({ length: 31 }, (_, i): Knot => { const u = i / 30; return [-u * scythe, 0, 0, max(.1, wide(u)), max(.1, 4 - 2.8 * u)] })], 0, belly, 1)
  tail.tube(belly, Array.from({ length: 16 }, (_, i): Knot => { const u = .05 + i * .055; return [-u * scythe, -wide(u) * .72, 2.6 - 1.6 * u, i ? 1.9 - 1.3 * u : .1, 1.4] }), 0, undefined, 1)
  tail.fin(coat, soft([[-4, -5], [-13, -16], [-24, -25], [-22, -14], [-20, -5]]), 0, 2.4)
  const fins = [1, -1].map(s => {
    const fin = body.joint()
    fin.fin(s > 0 ? coat : dark, soft([[8, 3], [-8, -4], [-26, -22], [-37, -45], [-29, -40], [-12, -20], [-2, -8]]), 0, 2)
    return { fin, s }
  })
  const head = body.joint(), jaw = head.joint(2, -9)
  jaw.fin(p.wine, [[-6, 1], [4, 2.4], [16, 2], [22, 0], [10, -3], [-3, -3]], 0, 9)
  flesh(jaw, coat, [[-11, 1, 0, 7, 10], [0, -3.4, 0, 6.4, 10.4], [11, -3.6, 0, 5, 8.6], [21, -1.8, 0, 3.4, 5.4], [26, -.4, 0, .1]], belly, 10)
  flesh(head, coat, [[-15, 0, 0, 15, 13], [-4, 3, 0, 17, 14.6], [8, 4, 0, 15.4, 14], [20, 2.4, 0, 10.4, 10.6], [31, -.6, 0, 6, 6.6], [39, -3.2, 0, 2.6, 3], [41, -4, 0, .1]], coat, 16)
  for (const [x, h] of [[27, 6], [22, 7], [17, 6.4], [12, 5.4]] as const) tooth(head, [x, -5 - (27 - x) * .28, 4 + (27 - x) * .36], [x - 2, -5 - h - (27 - x) * .28, 4 + (27 - x) * .36], 1.7)
  for (const [x, h] of [[21, 7], [15, 8], [9, 7]] as const) tooth(jaw, [x, 0, 4 + (21 - x) * .4], [x - 2, h, 4 + (21 - x) * .4], 1.8)
  // The groove of its helmet, and one eye for the whole of the head.
  head.tube(dark, plump([[-6, 19.4, 3, .4], [-7.6, 15, 10, 1.7], [-10, 8, 13.6, 1.7], [-9, -2, 15, .3]], 7), 0, undefined, 1)
  eye(head, 8, 5, 10.6, 11.6, '#f1e58a')
  const throat = maw(head, -5, -5, 20, 10, p.wine, '#3c2242')
  // What the tip of it makes of the water.
  const tip = body.joint(), burst = tip.joint()
  tip.name = 'tip'
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = 6 + i * 2.7
    burst.oval(p.foam, r * cos(a), r * sin(a), 3 * sin(i * 2), 7.4 - i * .62, 7.4 - i * .62, 5, 0, i < 3 ? 1 : 0)
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n }: Told) => {
    const live = 1 - sink, up = clamp(n ?? max(coil, strike), 0, 1) * (1 - .8 * recoil) * live, crack = strike * up, bite = strike * (1 - up)
    const swim = t * 1.8
    // It brakes and stands on its nose, and the tail comes over.
    const pitch = -.5 * crack + .1 * up * (1 - strike) + .3 * coil * (1 - up) - .2 * bite
    lie.turn(28, 0, u => (.1 * sin(swim - u * 3) * live - .34 * crack - .2 * up + .1 * bite + .75 * coil * (1 - up)) * u + recoil * 1.5 * (u - .35) + .5 * sink * u, { yaw: u => .3 * sin(swim - u * 3) * live * u * (1 - up) * (1 - bite), swell: u => 1 + .16 * bite * (1 - u) })
    const root = lie.ahead(long), [rx, ry, rz] = lie.at(long)
    const slack = 1 - bite
    const trail = (u: number) => (-1.02 * ease(u, -.03, .12) * (1 - ease(u, .1, .62)) + .4 * ease(u, .5, 1) + .2 * sin(swim - 2.4 - u * 2.6) * live * u) * slack - .12 * bite * ease(u, 0, .2) + .5 * coil * ease(u, .1, .5)
    const cocked = (u: number) => -.95 * ease(u, 0, .16) - 1.5 * ease(u, .22, .74) - 1.45 * ease(u, .6, 1) + .05 * sin(t * 3) * u - .3 * coil * u
    const over = (u: number) => -1.25 * ease(u, 0, .12) - 1.5 * ease(u, .1, .34) - .75 * ease(u, .5, 1)
    const limp = (u: number) => .9 * u - .3
    blade.turn(rx, ry, u => root * (1 - u) + lerp(lerp(trail(u), cocked(u), up), over(u), crack) * live + limp(u) * sink - .9 * recoil * u, { taut: 1 + .12 * crack + .08 * bite })
    tail.position.z = rz
    const [tx, ty] = blade.at(scythe)
    tip.position.set(tx, ty, 6)
    burst.visible = crack > .3
    burst.scale.setScalar(1.5 * ease(crack, .3, 1))
    burst.rotation.z = 2 * crack
    const [hx, hy, hz] = lie.at(-10, 1)
    head.position.set(hx + 14 * bite, hy + 2 * bite, hz)
    head.scale.setScalar(1 + .5 * bite)
    head.rotation.z = lie.ahead(0) + .02 * breath + .82 * bite + .16 * recoil - .1 * coil
    const drop = -.3 - .03 * breath - 1.12 * bite - .2 * crack - .4 * recoil - .3 * sink
    jaw.rotation.z = drop
    throat(-.1, drop)
    for (const { fin, s } of fins) {
      fin.position.set(...lie.at(12, -11, s * 10))
      fin.rotation.set(0, s * .3, .08 * sin(t * 1.2 + s) * live + .34 * up + .5 * crack - .45 * bite + .7 * recoil + (s < 0 ? .22 : 0))
    }
    body.rotation.set(.06 + .1 * crack, -.2 + .05 * breath, .02 * breath + pitch + .24 * recoil - .5 * sink + .7 * leave)
    body.position.set(40 * bite + 4 * crack - 9 * coil - 10 * recoil - 50 * leave, 1.4 * breath + 10 * crack + 4 * recoil - 24 * sink + 70 * leave, 0)
    body.scale.set(1, 1, 1)
  })
}

// The Tiger Shark. It eats what there is, and what it has eaten can be counted from outside.
function tigerShark({ body, moves }: Rig) {
  const coat = '#8f9c98', bar = '#4a5a5e', belly = p.belly, web = '#7d8b89', gut = '#e6dfc6', hard = '#a9a68f', long = 150
  const trunk = body.joint(), lie = limber(trunk, long, 30)
  const high = [[18, 21], [2, 24.5], [-22, 27], [-54, 23], [-90, 13.6], [-122, 7], [-151, 5]] as const
  flesh(trunk, coat, high.map(([x, r]): Knot => [x, 0, 0, r, r * (.86 - .0016 * abs(x))]), belly, 22)
  const round = (x: number) => { let k = 0; while (k < high.length - 2 && high[k + 1]![0] > x) k++; const [a, r] = high[k]!, [b, q] = high[k + 1]!; return lerp(r, q, clamp((a - x) / (a - b), 0, 1)) }
  // Its bars run down from the back and break off half way.
  const over = lift(trunk, 9)
  for (let i = 0; i < 9; i++) {
    const x = -6 - i * 14.6, r = round(x), d = r * (.88 - .0016 * abs(x)), low = i % 2 ? -.12 : .22, w = 3.5 - .22 * i
    trunk.tube(bar, plump([[x + 3, r, d * .1 + over, .7], [x + 1, r * .8, d * .62 + over, w], [x - 1, r * .42, d * .93 + over, w * .9], [x, r * low, d + over, .4]], 6), 0, undefined, 1)
  }
  for (let i = 0; i < 5; i++) trunk.tube(bar, [[9 - i * 4.6, 8, 18.6, .3], [7.6 - i * 4.6, 0, 20.4, 1.4], [9 - i * 4.6, -9, 18, .3]], 0, undefined, 2)
  trunk.fin(web, soft([[-20, 21], [-33, 41], [-46, 55], [-52, 54], [-51, 38], [-54, 18]]), 0, 3)
  trunk.fin(web, soft([[-98, 9], [-108, 19], [-114, 19], [-113, 7]]), 0, 1.8)
  trunk.fin(web, soft([[-92, -11], [-106, -23], [-113, -23], [-109, -7]]), 0, 1.8)
  // The upper lobe of the tail is long, and hooked before its end.
  trunk.fin(web, soft([[-138, 4], [-154, 16], [-172, 38], [-188, 56], [-194, 54], [-186, 40], [-189, 36], [-174, 16], [-163, 1], [-168, -14], [-177, -27], [-171, -29], [-155, -16], [-140, -5]]), 0, 2.4)
  const paddle = body.joint()
  paddle.fin(web, soft([[10, 3], [-8, 3], [-28, -8], [-46, -26], [-39, -29], [-16, -19], [2, -8]]), 0, 2.6)
  // What it has eaten: the sack itself, and then a tyre, a plate and a boot, each pushing its own shape out of the skin.
  const sack = body.joint(), skinOf = blend(gut, hard, .2)
  sack.oval(gut, 0, 0, 0, 44, 27, 20, 0, 0, belly)
  const tyre = body.joint(), plate = body.joint(), boot = body.joint()
  const ring = (j: Joint, color: string, r: number, thick: number, z: number, n = 16) => j.tube(color, Array.from({ length: n + 1 }, (_, i): Knot => [r * cos(2 * PI * i / n), r * sin(2 * PI * i / n), z, thick]), 0, undefined, 1)
  const wheel = (j: Joint, coatOf: string, tread: string) => {
    ring(j, coatOf, 12.6, 5.6, 0)
    for (let i = 0; i < 12; i++) { const a = i * PI / 6; j.oval(tread, 17.4 * cos(a), 17.4 * sin(a), 0, 2.6, 1.9, 4, a) }
    j.oval(tread, 0, 0, -2, 8, 8, 2)
  }
  wheel(tyre, skinOf, hard)
  plate.fin(skinOf, [[-16, -9], [-16, 9], [16, 9], [16, -9]], 0, 5)
  plate.fin(gut, [[-13, -6], [-13, 6], [13, 6], [13, -6]], 2.6, 2)
  for (const [x, w] of [[-7, 3.4], [1, 2.4], [8, 3]] as const) plate.fin(hard, [[x - w, -3], [x - w, 3], [x + w, 3], [x + w, -3]], 4.4, 1)
  boot.fin(skinOf, soft([[-6, 12], [6, 12], [6, -1], [15, -5], [17, -12], [-7, -12], [-6, 0]], 2), 0, 9)
  boot.fin(hard, [[-9, -11], [-9, -15], [18, -15], [18, -11]], 0, 9)
  // The tyre it gives back.
  const spat = body.joint()
  wheel(spat, '#59606c', '#8b909b')
  const head = body.joint(), upper = head.joint(), jaw = head.joint(0, -9)
  upper.fin(p.wine, [[-6, -4], [0, 4], [34, 3], [36, -2], [14, -6]], 0, 13)
  jaw.fin(p.wine, [[-4, 3], [12, 1], [27, -1], [24, -5], [0, -6]], 0, 12)
  flesh(upper, coat, [[-16, 2, 0, 21.4, 20], [-2, 5, 0, 20, 21], [14, 7, 0, 16.6, 21], [30, 7.4, 0, 13.4, 19.6], [41, 7.4, 0, 11, 16.6], [46, 7, 0, 7.4, 11.6], [48, 6.4, 0, .1]], belly, 18)
  flesh(jaw, coat, [[-15, 1, 0, 11, 17], [0, -5, 0, 9.4, 18], [16, -6, 0, 7, 16.4], [28, -4.4, 0, 5, 12.4], [34, -2.4, 0, 2.6, 7], [35.6, -1.6, 0, .1]], belly, 14)
  for (let i = 0; i < 6; i++) {
    const x = 42 - i * 5.6, z = [6, 12, 15.4, 16.6, 17, 17][i]!
    upper.fin(p.foam, [[x - 3, -3], [x + 3, -3], [x - 1.6, -10.5 + .5 * i]], z, 1.4)
    if (i < 5) jaw.fin(p.foam, [[x - 14, 0], [x - 8, 0], [x - 12.4, 7 - .3 * i]], z - 1.4, 1.4)
  }
  eye(upper, 24, 11, 17.4, 5.2, '#e7e5bd')
  upper.tube(bar, [[42, 5, 13, .3], [40, 3, 15.4, 1.5], [37, 3.4, 16.4, .3]], 0, undefined, 2)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = 5 }: Told) => {
    const live = 1 - sink, slow = t * 1.25, shed = ease(leave, .22, .42), eaten = clamp(n, 0, 9) * (1 - shed)
    lie.turn(20, 0, u => .16 * coil * u + .5 * strike * u + 1.15 * recoil * (u - .3) + .4 * sink * u, { yaw: u => (.52 * sin(slow - u * 1.9) + .5 * leave * sin(leave * 22 - u * 3)) * live * u + .3 * recoil * u })
    head.position.set(27 + 22 * strike, 2 * strike, 0)
    head.scale.setScalar(1.1 + .28 * strike)
    head.rotation.z = .04 + .1 * strike - .1 * coil + .24 * recoil
    // Its mouth never quite shuts, but for the bite.
    const gape = gapes(strike, .2 + .05 * sin(t * .9) * live, .84) + .2 * coil - .1 * recoil + .5 * shed * (1 - ease(leave, .5, .7))
    upper.rotation.z = gape * .55
    jaw.rotation.z = -gape * .95
    const [px, py] = lie.at(2, -9, 0)
    paddle.position.set(px, py, 17)
    paddle.rotation.z = .24 + .1 * sin(t * .8) * live - .3 * strike + .5 * recoil + .3 * coil
    // The sack fills a step at a time; each thing in it is there or not, and the skin quakes when it is struck.
    const quake = 1 + .1 * recoil * sin(t * 16) + .015 * breath, full = eaten / 9
    const [sx, sy] = lie.at(46, -11 - 17 * full, 0)
    sack.visible = full > .01
    sack.position.set(sx, sy, 0)
    sack.rotation.z = lie.ahead(46)
    sack.scale.set((.66 + .4 * full) * quake, (.3 + .94 * full) / quake, .84 + .2 * full)
    const put = (j: Joint, step: number, x: number, y: number, z: number, roll: number, size: number) => {
      const out = ease(eaten, step - 1, step), c = cos(sack.rotation.z), s = sin(sack.rotation.z)
      j.visible = out > .02
      j.position.set(sx + c * x - s * y, sy + s * x + c * y, z)
      j.rotation.z = roll + sack.rotation.z + .04 * sin(t * .7 + step)
      j.scale.setScalar(max(.02, out) * size)
    }
    const h = 27 * sack.scale.y, w = 44 * sack.scale.x
    put(tyre, 5, -.56 * w, -.4 * h, 15, .2, 1.16)
    put(plate, 7, .58 * w, -.52 * h, 16, -.42, 1.1)
    put(boot, 8, .06 * w, -.8 * h, 13, -1.2, .84)
    // It goes round and round over the heap. To leave it rolls over once, lets the tyre go, and swims up and out.
    const ring = t * .55, roll = 2 * PI * ease(leave, 0, .5), up = ease(leave, .4, 1)
    body.rotation.set(.1 + roll, -.3 + .24 * sin(ring) * live * (1 - strike) + .16 * strike, .02 * breath - .62 * coil + .24 * strike + .3 * recoil + .8 * up - .4 * sink)
    body.position.set(7 * (cos(ring) - 1) * live + 38 * strike - 9 * coil - 10 * recoil + 40 * up, 4 * sin(ring) * live - 9 * coil + 8 * strike + 130 * up - 24 * sink, 0)
    body.scale.set(1, 1, 1)
    spat.visible = shed > 0
    spat.position.set(0, 0, 0)
    if (spat.visible) {
      body.updateMatrix()
      spat.position.set(78 + 26 * shed, 4 - 120 * ease(leave, .3, 1.1), 10).applyMatrix4(body.matrix.clone().invert())
    }
    spat.rotation.z = 5 * leave
    spat.scale.setScalar(max(.01, ease(leave, .2, .32)))
  })
}

const PLUME = p.foam, HOOD = '#f0cd74', TIP = '#454b66', BILL = '#b3c6d6'
/** A gannet's head, `k` in size, its nape at x = `o`: the yellow hood, the dagger, and an eye with a pinprick in it. */
function hood(j: Joint, k: number, o = 0) {
  const at = (x: number) => o + (x + 12) * k
  flesh(j, HOOD, [[at(-13), 0, 0, 6.2 * k, 5.6 * k], [at(-5), .6 * k, 0, 7.4 * k, 6.6 * k], [at(4), .8 * k, 0, 6.6 * k, 6 * k], [at(10), 0, 0, 4.2 * k, 4 * k], [at(13), -.4 * k, 0, 3 * k, 3 * k]], blend(HOOD, PLUME, .6), 8)
  j.tube(BILL, [[at(9), -.2 * k, 0, 4 * k, 3.6 * k], [at(18), -.8 * k, 0, 2.7 * k, 2.4 * k], [at(31), -2 * k, 0, .1]], 0, undefined, 3)
  j.tube(TIP, [[at(3), -1.6 * k, 5.6 * k, .4 * k], [at(10), -1.4 * k, 3.9 * k, 1.1 * k], [at(24), -1.6 * k, 2 * k, .3 * k]], 0, undefined, 2)
  j.oval(p.pupil, at(4.4), 1.8 * k, 4.6 * k, 3.7 * k, 3.6 * k, 2 * k)
  j.oval('#d8f3f2', at(4.6), 1.8 * k, 5.4 * k, 3.1 * k, 3 * k, 1.8 * k, 0, 1)
  j.oval(p.pupil, at(5), 1.8 * k, 6.8 * k, 1.3 * k, 1.3 * k, .8 * k, 0, 1)
  j.oval(p.foam, at(4), 2.8 * k, 7 * k, .5 * k, .5 * k, .3 * k, 0, 1)
}

// The Gannets. The flock seen from under the water: a sheet of silver, the bellies on it, and every head put through to look.
function gannets({ body, moves }: Rig) {
  const silver = '#86bdb0', bright = '#d9f2e6', foot = '#7f89a6', web = '#b9d98a'
  const sheet = body.joint(0, 34)
  sheet.tube(silver, plump([[-112, 0, 0, 1, 5], [-98, 0, 0, 3.4, 26], [-54, 1, 0, 4.4, 40], [0, 0, 0, 4.6, 44], [54, 1, 0, 4.4, 40], [98, 0, 0, 3.4, 26], [112, 0, 0, 1, 5]], 18), 0, silver, 1)
  for (const [x, z, w] of [[-78, 18, 16], [-26, 32, 22], [30, 33, 20], [80, 20, 16], [-6, 16, 26], [54, 8, 20], [-56, 4, 18]] as const) sheet.oval(bright, x, -3.6, z, w, 1.4, 4, 0, 1)
  // Three sit and paddle; the one nearest her has its wings half shut and is on its way.
  const plan = [[-78, 16, 0, 1.06], [-29, 26, 1.9, 1.08], [20, 38, 3.4, 1.04], [80, 24, 5.2, 1.2]] as const
  const flock = plan.map(([x, z, own, size], i) => {
    const bird = body.joint(), diver = i === plan.length - 1
    bird.scale.setScalar(size)
    flesh(bird, PLUME, [[17, 3, 0, 5, 5], [11, 0, 0, 9.6, 8.6], [0, -2.4, 0, 12.4, 11], [-13, -.6, 0, 9.4, 8.6], [-24, 4, 0, 4.4, 5], [-34, 7, 0, .3, 2]], '#dde5ea', 12)
    // Folded, its wings end in two black points over the tail.
    const pinion = (j: Joint, z: number) => {
      j.fin(PLUME, soft([[6, 2], [-8, 6], [-20, 6], [-24, 1], [-12, -6], [2, -5]]), z, 2.4)
      j.fin(TIP, soft([[-18, 6.4], [-32, 8.4], [-45, 7], [-33, 1.6], [-20, 0]]), z + .4, 2.4)
    }
    if (!diver) pinion(bird, 8)
    const wings = diver ? [1, -1].map(s => {
      const wing = bird.joint(5, 4, s * 8)
      wing.scale.setScalar(1.25)
      pinion(wing, 0)
      return { wing, s }
    }) : []
    const feet = bird.joint(-9, -9, 3)
    for (const s of [1, -1]) {
      feet.tube(foot, [[0, 3, s * 5, 2.1], [s * 4, -9, s * 5, 1.7]], 0, undefined, 2)
      feet.fin(foot, [[s * 4 - 2, -7], [s * 4 + 9, -17], [s * 4 + 3, -19], [s * 4 - 3, -20], [s * 4 - 8, -16]], s * 5, 1.4)
      feet.tube(web, [[s * 4, -8, s * 5 + 1.6, .9], [s * 4 + 1, -18, s * 5 + 1.6, .5]], 0, undefined, 2)
    }
    const neck = bird.joint(), bend = limber(neck, 34, 10)
    neck.tube(PLUME, [[2, 0, 0, 5.8], [-8, 0, 0, 5.8], [-18, 0, 0, 6.6], [-28, 0, 0, 8.4], [-36, 0, 0, 8.6]], 0, undefined, 2)
    hood(neck, 1.12, -2)
    return { bird, wings, feet, neck: bend, x, z, own, diver, i }
  })
  // The straight line of air that each one leaves behind it.
  const wake = body.joint()
  for (const { x, i } of flock) for (let k = 0; k < 6; k++) wake.oval(p.foam, x - 92 + (k % 2) * 3 + k * .6, k * 8.4 + 2 * i, 0, 4.4 - k * .5, 4.4 - k * .5, 4, 0, k % 2)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }: Told) => {
    const live = 1 - sink
    sheet.rotation.set(-.34, 0, .012 * sin(t * .7) * live)
    sheet.position.y = 34 + .8 * breath
    for (const { bird, wings, feet, neck, x, z, own, diver, i } of flock) {
      // In the strike they fall in turn, the nearest first.
      const turn = plan.length - 1 - i, fall = ease(strike, .12 * turn, .55 + .14 * turn), out = 1 - fall, side = i % 2 ? 1 : -1
      const lean = (diver ? .5 : 0) + .42 * coil, bob = 1.7 * sin(t * 1.4 + own) * live
      const down = lean * out + 1.06 * fall
      bird.position.set(
        x + 30 * fall - 7 * recoil * side + (diver ? 6 * coil : 0),
        lerp((diver ? 14 : 27) + bob - 3 * coil, -46 - 8 * (i % 2), fall) + 5 * recoil * side - 62 * sink * (.7 + .1 * i), z)
      bird.rotation.set(0, -.14, -down + .05 * sin(t * 1.1 + own) * live + .5 * recoil * side - sink * (.5 + .16 * i))
      for (const { wing, s } of wings) {
        const open = (.5 + .06 * sin(t * 2.1)) * out * live + .9 * recoil
        wing.rotation.set(s * open * .4, 0, s > 0 ? -.3 * open : -1.25 * open)
      }
      feet.rotation.z = .5 * sin(t * 3.4 + own * 2) * live * out + (diver ? .8 * out : 0) + 1.35 * fall + .5 * recoil - .4 * sink
      // The neck goes down through the water, and the face turns to her.
      const peer = .1 * sin(t * .8 + own * 3) * live
      const root = lerp((diver ? -.5 : -1.35) + .5 * coil + 1.3 * recoil * (i % 2) - .3 * sink, 0, fall), face = lerp((diver ? .06 : -.78) + peer + .45 * coil - .4 * recoil - .9 * sink, 0, fall)
      neck.turn(14, 1, u => lerp(face, root, ease(u, 0, .7)), { hold: 1 })
    }
    wake.position.set(100 - 6 * strike, -20, 0)
    wake.visible = strike > .5
    wake.scale.y = ease(strike, .1, 1)
    body.rotation.set(0, 0, .01 * breath - .06 * leave)
    body.position.set(4 * strike - 5 * recoil, .8 * breath - 4 * coil + 80 * leave, 0)
    body.scale.set(1, 1, 1)
  })
}

// A Gannet. An arrow let go at her: it hangs at the top of the water, comes down the whole of it, and goes up to come again.
function gannet({ body, moves }: Rig) {
  const bird = body.joint()
  flesh(bird, PLUME, [[24, 0, 0, 6, 5.6], [14, 0, 0, 8.6, 8], [0, 0, 0, 10.6, 9.4], [-18, 0, 0, 8.4, 7], [-34, 0, 0, 4, 3], [-50, 0, 0, .3, .6]], '#dfe6ea', 14)
  const head = bird.joint(20, 0)
  hood(head, 1.14)
  // Swept back they make the barbs of the arrow.
  const wings = [1, -1].map(s => {
    const arm = bird.joint(13, s * 5, -2), hand = arm.joint(-15, s * 20)
    arm.fin(PLUME, soft(mirror([[5, -3], [-6, 13], [-14, 24], [-22, 24], [-30, 12], [-28, -2], [-10, -5]], s)), 0, 2.6)
    hand.fin(PLUME, soft(mirror([[4, 3], [-8, 6], [-20, 5], [-20, -10], [-8, -11], [2, -6]], s)), .2, 2.4)
    hand.fin(TIP, soft(mirror([[-12, 6.6], [-30, 7], [-52, 3], [-36, -5], [-17, -10], [-15, -2]], s)), .8, 2.4)
    return { arm, hand, s }
  })
  const beads = Array.from({ length: 5 }, (_, i) => {
    const bead = body.joint()
    bead.oval(p.foam, 0, 0, 0, 6.4 - i * .5, 6.4 - i * .5, 4, 0, i % 2)
    return bead
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink, brake = 4 * ease(strike, 0, .24) * (1 - ease(strike, .2, .5)) * .25
    const shut = ease(strike, .25, .7), wide = .1 * sin(t * 1.9) * (1 - shut) * live + .7 * max(brake, coil) + .9 * recoil
    for (const { arm, hand, s } of wings) {
      // The wrist swings back and the hand with it, till both lie along the body.
      const sweep = .38 + .34 * shut - .5 * wide
      arm.rotation.z = s * sweep
      hand.rotation.z = s * (-.62 * (1 - shut) - .5 * wide - sweep)
    }
    bird.rotation.set(.35 * recoil, 0, 0)
    bird.scale.set(1 + .14 * shut * strike, 1 - .1 * shut * strike, 1)
    head.rotation.z = .05 * sin(t * 1.1) * live + .5 * recoil
    const heading = -PI / 2 + .32 + .05 * sin(t * .9) * live - .06 * coil + .9 * recoil - .5 * sink
    bird.rotation.z = heading
    beads.forEach((bead, i) => {
      const k = (i + (t * .7) % 1) / beads.length, far = 48 + (40 + 60 * strike) * k
      bead.position.set(-far * cos(-PI / 2 + .32) + 2 * sin(t * 3 + i * 2), -far * sin(-PI / 2 + .32), -4)
      bead.scale.setScalar((1 - .6 * k) * (1 - .8 * recoil) * live + .01)
    })
    body.rotation.set(.04, -.12, 0)
    body.position.set(24 * strike - 4 * coil - 9 * recoil, 2.4 * breath - 66 * strike + 14 * coil + 10 * recoil - 40 * sink + 90 * leave, 0)
    body.scale.set(1, 1, 1)
  })
}

// The Snake Mackerel. It lies in a coil at the foot of the water with its jaws turned up, or it is under and gone.
function snakeMackerel({ body, moves }: Rig) {
  const coat = '#b4c3d3', back = '#46506a', web = '#65728f', long = 292, finlets = 8
  const trunk = body.joint(), lie = limber(trunk, long, 54)
  const girth = (u: number) => 8.7 - 5.6 * ease(u, .5, 1)
  const row = (n: number, make: (u: number) => Knot) => Array.from({ length: n }, (_, i) => make(i / (n - 1)))
  trunk.tube(coat, [[8, 0, 0, 9, 7.4], ...row(44, u => [-u * long, 0, 0, girth(u), girth(u) * .8]), [-long - 5, 0, 0, .1]], 0, p.foam, 1)
  const over = lift(trunk, 5)
  trunk.tube(back, [[8, 4.6, over, 5.4, 5.8], ...row(30, u => [-u * (long - 2), girth(u) * .44, over, girth(u) * .62, girth(u) * .74])], 0, undefined, 1)
  // A low sail of spines all down the back, and behind it the small fins in a row.
  for (let i = 0; i < 11; i++) {
    const x = -13 - i * 15.6
    trunk.fin(web, [[x, 6], [x - 6, 19 - i * .7], [x - 16.4, 11.6 - i * .3], [x - 16.4, 5]], 0, 1.4)
  }
  for (let i = 0; i < finlets; i++) for (const s of [1, -1]) {
    const x = -200 - i * 11, r = girth(-x / long)
    trunk.fin(web, mirror([[x + 3, r * .6], [x - 5, r + 7.4 - i * .3], [x - 8, r + 6.4 - i * .3], [x - 4, r * .6]], s), 0, 1.4)
  }
  for (const s of [1, -1]) trunk.fin(web, soft([[-long + 6, s * 2], [-long - 9, s * 9], [-long - 24, s * 21], [-long - 27, s * 19], [-long - 15, s * 5], [-long - 4, 0]]), 0, 1.6)
  const head = body.joint(), upper = head.joint(-3, 2), jaw = head.joint(-3, -4)
  upper.fin(p.wine, [[-4, -4], [2, 3], [34, 1], [18, -5]], 0, 7)
  jaw.fin(p.wine, [[-4, -3], [18, -2], [42, 1], [18, 5], [2, 6]], 0, 7)
  flesh(upper, coat, [[-11, 0, 0, 9.4, 8], [0, 2, 0, 11, 9.4], [12, 3, 0, 9.4, 8.8], [25, 2.4, 0, 5.6, 6.4], [35, 1, 0, 2.8, 3.6], [37.6, .4, 0, .1]], coat, 14)
  flesh(upper, back, [[-11, 6, 0, 4.6, 6], [0, 9, 0, 4.4, 6.6], [12, 9, 0, 3.4, 6], [25, 6, 0, 2.2, 4], [34, 3, 0, 1.2, 2]], back, 9)
  // The lower jaw goes out past the upper.
  flesh(jaw, coat, [[-10, 1, 0, 6.4, 7], [4, -3, 0, 6.4, 8], [20, -4, 0, 5, 7], [36, -2, 0, 3.8, 5], [46, 1.4, 0, 2.6, 3], [49, 3.6, 0, .1]], p.foam, 13)
  for (const [x, h, r] of [[33, 9, 1.8], [27, 13, 2.2], [19, 8, 1.8], [12, 9, 1.8]] as const) tooth(upper, [x, -1, 4.4], [x - 2, -1 - h, 4.6], r)
  for (const [x, h, r] of [[43, 11, 2.2], [35, 8, 1.8], [26, 9, 1.9], [17, 7, 1.7]] as const) tooth(jaw, [x, 0, 4], [x - 2, h, 4.2], r)
  eye(upper, 5, 4.4, 6.6, 7.6, '#f4efbe')
  const throat = maw(head, -5, -1, 30, 8, p.wine, '#3c2242')
  const beads = Array.from({ length: 5 }, (_, i) => {
    const bead = body.joint()
    bead.oval(p.foam, 0, 0, 0, 5 - i * .4, 5 - i * .4, 4, 0, i % 2)
    return bead
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = 0 }: Told) => {
    const live = 1 - sink, under = clamp(n, 0, 1), swim = t * 2.2
    // Wound: three lengths of it one over another, and the jaws up out of the front of them.
    const wound = (u: number) => (.86 + .06 * breath) * (1 - ease(u, .02, .17)) + coil * (1.1 * ease(u, 0, .07) * (1 - ease(u, .1, .24)) - .3 * (1 - ease(u, 0, .06))) + (PI + .42 * coil) * (ramp(u, .24, .395) - ramp(u, .555, .735)) - .5 * ease(u, .88, 1) + .05 * sin(swim - u * 9) * live
    // Let go, it stands up out of the deep, and its neck comes over at her.
    const sprung = (u: number) => .3 + 1.5 * ease(u, .02, .42) - .95 * ease(u, .46, .8) + .5 * ease(u, .84, 1)
    const way = (u: number) => {
      const lying = lerp(wound(u), (.11 * sin(swim - u * 7) + .5 * coil * (1 - 2 * u)) * live, under)
      // A blow throws its head back, and it is a bow with the string let go.
      return lerp(lerp(lerp(lying, sprung(u), strike), 2.3 - 2.5 * u, .9 * recoil), .5 - 1.3 * u, sink)
    }
    const hx = lerp(lerp(54 - 22 * coil, 118, under), 92, strike) - 34 * recoil, hy = lerp(lerp(22 - 2 * coil, -34, under), 112, strike) + 62 * recoil
    lie.turn(hx, hy, way, { swell: u => 1 + .6 * strike * (1 - ease(u, .1, .8)) })
    head.position.set(hx, hy, .4)
    head.rotation.z = way(0) + .06 * sin(t * .8) * live * (1 - strike) - .2 * recoil
    head.scale.setScalar(1 + .55 * strike)
    const gape = gapes(strike, .13 + .03 * breath, .74) + .2 * coil + .2 * recoil - .08 * under
    upper.rotation.z = gape * .8
    jaw.rotation.z = -gape
    throat(gape * .8, -gape)
    beads.forEach((bead, i) => {
      const k = (i + (t * .5) % 1) / beads.length
      bead.visible = under > .1
      bead.position.set((108 + 3 * sin(t * 2 + i * 2.2)) * under, (-18 + 104 * k) * under, 0)
      bead.scale.setScalar(under * (.5 + .7 * k) + .01)
    })
    body.rotation.set(.06, -.16, -.4 * leave)
    body.position.set(-5 * coil - 6 * recoil, 22 * strike - 8 * coil - 62 * under * (1 - strike) - 90 * leave - 20 * sink, 0)
    body.scale.set(1, 1, 1)
  })
}

// The Humpback. A dark back and two long white wings, and a throat that takes in the middle of a shoal at once.
function humpback({ body, moves }: Rig) {
  const coat = '#5d6c80', knob = '#93a3b2', white = p.foam, groove = '#8c98a8', fold = '#4a5769', long = 150
  const trunk = body.joint(), lie = limber(trunk, long, 30)
  flesh(trunk, coat, [[14, 0, 0, 25, 24], [-4, 0, 0, 29, 27], [-30, 0, 0, 30, 27], [-64, 0, 0, 23, 20], [-100, 0, 0, 13, 10.4], [-132, 0, 0, 6.6, 5], [-151, 0, 0, 5, 3.6]], '#b9c6cf', 22)
  trunk.fin(coat, soft([[-76, 17], [-88, 28], [-97, 30], [-99, 24], [-104, 11]]), 0, 4)
  for (let i = 0; i < 4; i++) trunk.oval(coat, -110 - i * 8, 10.6 - i * 1.7, 0, 3.4, 2.8, 2.6)
  const stock = body.joint()
  for (const s of [1, -1]) {
    stock.fin(coat, soft(mirror([[10, 0], [2, 10], [-9, 24], [-22, 40], [-27, 39], [-23, 22], [-19, 9], [-16, 0]], s)), 0, 3)
    stock.fin(white, soft(mirror([[-2, 9], [-11, 23], [-21, 34], [-20, 22], [-13, 10]], s)), 1.4, 2.4)
  }
  const head = body.joint(), upper = head.joint(), jaw = head.joint(-6, -4)
  // The upper jaw is flat and narrow; the lower is a boat, and the throat hangs in it.
  flesh(upper, coat, [[-20, 0, 0, 25, 24], [-4, 4, 0, 21, 23], [18, 6, 0, 14, 19], [42, 4, 0, 8.6, 14], [62, 1, 0, 5, 8.6], [70, -.6, 0, 2.4, 4], [72, -1, 0, .1]], coat, 16)
  for (const [x, y, z, r] of [[60, 5, 4, 3.2], [49, 9, 6, 3.6], [37, 12.6, 7, 3.8], [25, 16.4, 8, 3.8], [54, 1.6, 9.4, 2.8], [42, 4, 13, 3.1], [30, 6.6, 15.6, 3.2], [13, 20, 7, 3.4]] as const) upper.oval(knob, x, y, z, r, r * .84, r)
  const pouch = jaw.joint(), gape = maw(head, -12, -5, 56, 15, p.wine, '#3c2242')
  flesh(pouch, blend(coat, white, .24), [[-22, -4, 0, 18, 21], [-4, -7, 0, 20, 23], [18, -8, 0, 17, 21.6], [42, -5, 0, 12, 16], [60, 0, 0, 6.4, 9], [70, 3, 0, .2]], '#d9e0e2', 15)
  for (let i = 0; i < 6; i++) {
    const v = -.12 - i * .24, on = (x: number, r: number, d: number, y: number): V => [x, y + r * sin(v), d * cos(v)]
    const line: [V, number][] = [[on(-20, 18.4, 21.4, -4), .3], [on(-4, 20.4, 23.4, -7), 1.7], [on(18, 17.4, 22, -8), 1.7], [on(42, 12.3, 16.4, -5), 1.4], [on(59, 6.8, 9.4, 0), .3]]
    pouch.tube(white, plump(line.map(([[x, y, z], r]): Knot => [x, y, z, r]), 8), 0, undefined, 1)
  }
  const lip = jaw.joint()
  lip.tube(coat, plump([[-20, 6, 21, 3], [6, 3, 22, 4.4], [34, 4, 17, 4], [58, 5, 9, 3.4], [70, 5.4, 0, 3]], 10), 0, undefined, 1)
  for (const [x, y, z] of [[60, 2.4, 9], [48, .4, 14], [36, -1, 17.6]] as const) lip.oval(knob, x, y, z, 2.9, 2.5, 2.4)
  eye(head, -4, 0, 23.4, 6, '#dfe7ec')
  // Its wings: white, long as a third of it, knuckled all down the front edge.
  const wings = [1, -1].map(s => {
    const wing = body.joint(), bend = limber(wing, 96, 18), shade = s > 0 ? white : '#d3dee4'
    const wide = (u: number) => 7.6 + 4.4 * ease(u, 0, .3) - 9 * ease(u, .45, 1)
    wing.tube(shade, [[5, 0, 0, 6.4, 4.6], ...Array.from({ length: 16 }, (_, i): Knot => { const u = i / 15; return [-u * 96, 0, 0, u === 1 ? .1 : max(.2, wide(u) + .9 * sin(u * 34)), 3.8 - 2.2 * u] })], 0, undefined, 1)
    wing.oval(coat, 4, 0, -2, 14, 10, 4.6)
    for (let i = 0; i < 6; i++) { const u = .16 + i * .145; wing.oval(shade, -u * 96, wide(u) * .86, 0, 3.6 - i * .26, 3.2 - i * .24, 2.8) }
    return { bend, wing, s }
  })
  const bursts = [0, 1, 2].map(i => {
    const burst = upper.joint(52 - i * 25, 8 + i * 6.4)
    for (let k = 0; k < 6; k++) burst.oval(p.foam, 6 * sin(k * 2.4 + i) * (.3 + k * .16), k * 9, 3 * cos(k * 2), 7.6 - k * .8, 7.6 - k * .8, 5, 0, k % 2)
    return burst
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = 0 }: Told) => {
    const live = 1 - sink, slow = t * .5
    lie.turn(6, 0, u => (-.5 + .12 * sin(slow * 2 - u * 2)) * u * live * (1 - strike) + .3 * strike * u + 1.5 * coil * u + 1.1 * recoil * (u - .3) + .5 * sink * u)
    const [tx, ty] = lie.at(long - 4)
    stock.position.set(tx, ty, 0)
    stock.rotation.set(1.0, 0, 0)
    stock.rotation.order = 'ZYX'
    stock.rotation.z = lie.ahead(long) + .16 * sin(slow * 2 - 2.6) * live
    head.position.set(20 + 5 * strike, 1, 0)
    head.rotation.z = -.06 * coil + .06 * strike + .2 * recoil
    const rise = gapes(strike, .03 + .015 * breath, .53), drop = -gapes(strike, .05 + .02 * breath, .71) - .1 * recoil - .2 * sink
    upper.rotation.z = rise
    jaw.rotation.z = drop
    gape(rise, drop)
    // The throat is a sack: it is full when it comes up.
    pouch.scale.set(1, 1 + .62 * strike + .1 * coil, 1 + .1 * strike)
    pouch.position.y = -5 * strike
    for (const { bend, wing, s } of wings) {
      const beat = .1 * sin(slow * 2.2 + (s > 0 ? 0 : 1)) * live
      const rise = s > 0 ? -1.35 : 1.5
      const a = lerp(rise + beat * s + .5 * coil * s, s > 0 ? -.34 : .5, strike) - 1.0 * recoil * s
      bend.turn(...(s > 0 ? [2, 2] : [-4, -20]) as [number, number], u => a + s * (.62 * u * (1 - strike) + .3 * breath * u * .3) + .9 * recoil * s * u)
      wing.position.z = s > 0 ? 28 : -20
    }
    body.rotation.set(-.1 + .12 * sin(slow) * live - .1 * recoil - 1.5 * sink, -.26 + .06 * sin(slow + 1) * live, .42 + .05 * sin(slow) * live - 1.02 * coil + .72 * strike - .3 * recoil - .5 * sink)
    // They stand up from its head, however it lies.
    const upright = -(body.rotation.z + head.rotation.z + rise)
    bursts.forEach((burst, i) => {
      const on = ease(n, i, i + 1), lifts = (t * .6 + i * .37) % 1
      burst.visible = on > .02
      burst.rotation.z = upright
      burst.scale.setScalar(on * (.86 + .2 * lifts) + .01)
    })
    body.position.set(8 * strike - 6 * coil - 10 * recoil - 30 * leave, 1.6 * breath + 26 * strike - 14 * coil - 24 * sink + 110 * leave, 0)
    body.scale.set(1, 1, 1)
  })
}

export const huntersBlue = {
  barracudinas: { home: 'blue', make: barracudinas },
  tiger_shark: { home: 'blue', make: tigerShark },
  gannets: { home: 'blue', make: gannets },
  gannet: { home: 'blue', make: gannet },
  snake_mackerel: { home: 'blue', make: snakeMackerel },
  thresher: { home: 'blue', make: thresher },
  humpback: { home: 'blue', make: humpback },
} satisfies Record<string, Made>
