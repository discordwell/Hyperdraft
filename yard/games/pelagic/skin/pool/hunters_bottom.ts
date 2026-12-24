// The hunters of the Bottom that came after the first (docs/yard/pelagic/anew/hunts-more.md), and their kin. Each shows its
// rule with its body: what the rule counts comes in with the motion as `n`, and may stand between two whole numbers.
import * as T from 'three'
import { p } from '../palette.ts'
import type { Motion, Rig } from '../poses.ts'
import { eye, type Joint, type Knot, type V, type XY } from '../sculpt.ts'
import { gapes } from '../jaws.ts'
import { straight, strikesWith } from '../reach.ts'
import type { Made } from './make.ts'

const { sin, cos, PI, max, min, hypot, floor, sqrt, abs } = Math
const { lerp, clamp, smoothstep: ease } = T.MathUtils
/** A posture, and the count the hunt's rule goes by. Each hunter says what its own counts. */
type Told = Motion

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

/** A thorn, tooth or lock of hair: from its root to its point. */
const thorn = (j: Joint, color: string, [x, y, z]: V, [tx, ty, tz]: V, r: number, bow = 0) =>
  void j.tube(color, [[x, y, z, r], [lerp(x, tx, .5) + bow, lerp(y, ty, .5), lerp(z, tz, .5), r * .7], [tx, ty, tz, .05]], 0, undefined, 2)

/** An eye that stares: the whole ring of it shows round a small pupil. */
function stare(j: Joint, x: number, y: number, z: number, r: number, iris: string, pupil: number) {
  j.oval(p.pupil, x, y, z, r * 1.12, r * 1.12, r * .64)
  j.oval(iris, x + .04 * r, y, z + .23 * r, r * .96, r * .96, r * .58, 0, 1)
  j.oval(p.pupil, x + .12 * r, y, z + .6 * r, r * pupil, r * pupil, r * .3, 0, 1)
  j.oval(p.foam, x - .28 * r, y + .32 * r, z + .8 * r, r * .19, r * .16, r * .06, .28, 1)
}

/** A bank of something soft: it lies flat along y = 0. */
function bank(j: Joint, color: string, knots: Knot[], under: string, n = 18) {
  flesh(j, color, knots, under, n)
  j.deform((x, y, z) => [x, max(y, 0), z])
}

/** One skin in two colours, that run into each other along it: `at` is 0 for the first and 1 for the second, by its place. */
function washed(j: Joint, first: [string, string], second: [string, string], knots: Knot[], at: (x: number) => number) {
  if ('parts' in j) {
    // The flat drawing has one colour a part: the first, half and half, and the second.
    const part = (k: Knot) => Math.round(2 * at(k[0])) / 2
    for (const k of [0, .5, 1]) {
      const from = knots.findIndex(it => part(it) === k), to = knots.findLastIndex(it => part(it) === k)
      j.tube(blend(first[0], second[0], k), knots.slice(from, to + 2), 0, blend(first[1], second[1], k), 1)
    }
    return () => {}
  }
  j.tube(first[0], knots, 0, undefined, 1)
  const rgb = [...first, ...second].map(c => new T.Color(c).convertLinearToSRGB())
  let dyed = false
  return () => {
    const g = j.children.find((child): child is T.Mesh => child instanceof T.Mesh)?.geometry
    if (dyed || !g) return
    dyed = true
    const P = g.getAttribute('position'), N = g.getAttribute('normal'), D = g.getAttribute('pigment'), a = new T.Color(), b = new T.Color()
    // It was the first thing drawn on its joint: a ring of points for each knot.
    for (let i = 0; i < (j.detail ? 20 : 8) * knots.length; i++) {
      const under = ease(-N.getY(i), .16, .55), k = at(P.getX(i))
      a.copy(rgb[0]!).lerp(rgb[1]!, under).lerp(b.copy(rgb[2]!).lerp(rgb[3]!, under), k)
      D.setXYZ(i, a.r, a.g, a.b)
    }
  }
}

/** A part whose skin is pushed about: every point of it is laid anew from where it was drawn. */
function mould(j: Joint) {
  let mesh: T.Mesh | undefined, rest: Float32Array | undefined, laid = false
  return (to: (x: number, y: number, z: number) => V) => {
    mesh ??= j.children.find((child): child is T.Mesh => child instanceof T.Mesh)
    if (!mesh) {
      // The flat drawing has no mesh. It is laid once, at rest.
      if (!laid) j.deform(to)
      laid = true
      return
    }
    const P = mesh.geometry.getAttribute('position')
    if (!rest) {
      rest = P.array.slice() as Float32Array
      mesh.traverse(it => { it.frustumCulled = false })
    }
    for (let i = 0; i < P.count; i++) P.setXYZ(i, ...to(rest[3 * i]!, rest[3 * i + 1]!, rest[3 * i + 2]!))
    P.needsUpdate = true
  }
}

/** One unbroken skin that bends. It is drawn straight, from its root at x = 0 back to x = -long, and laid along a line in every frame. */
function limber(j: Joint, long: number, n: number) {
  // Twelve numbers a step: where it is, and which way is ahead, up and near.
  const lie = new Float64Array(12 * (n + 1)), step = long / n
  let mesh: T.Mesh | undefined, laid = false
  let place: Float32Array | undefined, normal: Float32Array, outward: Float32Array | undefined
  const at = (s: number, up = 0, near = 0): V => {
    const q = clamp(s / step, 0, n), i = min(n - 1, floor(q)), k = q - i, past = q * step - s, o = 12 * i
    const v = (c: number) => lerp(lie[o + c]!, lie[o + 12 + c]!, k)
    return [v(0) + v(3) * past + v(6) * up + v(9) * near, v(1) + v(4) * past + v(7) * up + v(10) * near, v(2) + v(5) * past + v(8) * up + v(11) * near]
  }
  function lay() {
    mesh ??= j.children.find((child): child is T.Mesh => child instanceof T.Mesh)
    if (!mesh) {
      if (!laid) j.deform((x, y, z) => at(-x, y, z))
      laid = true
      return
    }
    const g = mesh.geometry, P = g.getAttribute('position'), N = g.getAttribute('normal'), O = g.getAttribute('outward')
    if (!place) {
      place = P.array.slice() as Float32Array
      normal = N.array.slice() as Float32Array
      outward = O === N ? undefined : O.array.slice() as Float32Array
      mesh.traverse(it => { it.frustumCulled = false })
    }
    const to = P.array, turned = N.array, out = O.array
    for (let i = 0; i < to.length; i += 3) {
      const s = -place[i]!, q = clamp(s / step, 0, n), k0 = min(n - 1, floor(q)), k = q - k0, past = q * step - s, y = place[i + 1]!, z = place[i + 2]!
      for (let c = 0; c < 3; c++) {
        const a = 12 * k0 + c, b = a + 12
        const h = lie[a + 3]! + (lie[b + 3]! - lie[a + 3]!) * k, u = lie[a + 6]! + (lie[b + 6]! - lie[a + 6]!) * k, w = lie[a + 9]! + (lie[b + 9]! - lie[a + 9]!) * k
        to[i + c] = lie[a]! + (lie[b]! - lie[a]!) * k + h * past + u * y + w * z
        turned[i + c] = h * normal[i]! + u * normal[i + 1]! + w * normal[i + 2]!
        if (outward) out[i + c] = h * outward[i]! + u * outward[i + 1]! + w * outward[i + 2]!
      }
    }
    P.needsUpdate = N.needsUpdate = O.needsUpdate = true
  }
  return {
    at,
    /** Through points, root first. Its back stays in the picture's plane; or `back` is given, and carried along without a twist. */
    through(point: (u: number) => V, back?: V) {
      const c = Array.from({ length: n + 3 }, (_, i) => point((i - 1) / n))
      let [ux, uy, uz] = back ?? [0, 0, 0]
      for (let i = 0; i <= n; i++) {
        const a = c[i]!, m = c[i + 1]!, b = c[i + 2]!
        let hx = a[0] - b[0], hy = a[1] - b[1], hz = a[2] - b[2]
        const l = hypot(hx, hy, hz) || 1
        hx /= l; hy /= l; hz /= l
        if (!back && hypot(hx, hy) > .01) { const s = (i ? uy * hx - ux * hy : hx) < 0 ? -1 : 1; ux = -hy * s; uy = hx * s; uz = 0 }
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

/** A line `long` in all that sets out from a place and turns as `way` says, 0 to 1 along it. */
function track(long: number, n: number, [x, y, z]: V, way: (u: number) => number, side: (u: number) => number = () => 0) {
  const points: V[] = [[x, y, z]], step = long / n
  for (let i = 0; i < n + 1; i++) {
    const a = way((i + .5) / n), [px, py, pz] = points[i]!, b = side((i + .5) / n)
    points.push([px + step * cos(a) * cos(b), py + step * sin(a) * cos(b), pz + step * sin(b)])
  }
  const [a, b] = [points[0]!, points[1]!]
  return (u: number): V => u < 0 ? [2 * a[0] - b[0], 2 * a[1] - b[1], 2 * a[2] - b[2]] : points[min(n + 1, Math.round(u * n))]!
}

// The Rattails. Three of them with their noses in one heap. `n`: the food in the fall. The heap rises with it, the heads
// on the heap, and the tails beat faster.
function rattails({ body, moves }: Rig) {
  const long = 196, web = '#5d5478', bone = '#d9d2e6', big = 1.32
  // Where each neck is, how far its nose is down, where its tail points, and how near it is. The foremost is the nearest.
  const plan = [
    { x: 92, y: -18, z: 34, nose: -.72, tail: 1.56, coat: '#b9b0d0' },
    { x: 4, y: 24, z: 0, nose: -.76, tail: 2.12, coat: '#776d99' },
    { x: -66, y: -14, z: -34, nose: -.7, tail: 2.74, coat: '#a89fc2' },
  ]
  const heap = body.joint(40, -83)
  bank(heap, p.opal, [[-116, 0, -10, 1, 6], [-88, 0, -10, 11, 14], [-40, 0, -10, 25, 22], [20, 0, -10, 31, 24], [70, 0, -10, 21, 20], [100, 0, -10, 8, 12], [116, 0, -10, 1, 6]], p.lilac, 14)
  for (const [x, y, z, r] of [[-84, 9, 4, 6], [-60, 17, 8, 6.8], [-34, 24, 8, 6.9], [-8, 28, 8, 6.9], [20, 29, 8, 6.9], [47, 25, 8, 6.9], [72, 17, 8, 6.8], [94, 8, 4, 5.8], [-46, 7, 14, 6.6], [-18, 13, 16, 6.9], [10, 9, 18, 6.9], [36, 13, 16, 6.9], [62, 6, 14, 6.2]] as const) heap.oval(p.pearl, x, y, z, r)
  const fish = plan.map((it, i) => {
    const trunk = body.joint(), lie = limber(trunk, long, 26), head = body.joint(), sheen = blend(it.coat, p.pearl, .5)
    const high = (u: number) => 1.8 + 29 * (1 - u) ** 3.1
    trunk.tube(it.coat, [[10, 0, 0, 33, 26] as Knot, ...Array.from({ length: 15 }, (_, k): Knot => { const u = (k / 14) ** 1.15, r = k < 14 ? high(u) : .1; return [-u * long, 0, 0, r, r * .84] })], 0, sheen, 1)
    // One tall fin like a thorn, and under it a hem that runs the whole way to the whip.
    trunk.fin(web, soft([[-20, 18], [-31, 46], [-41, 62], [-45, 48], [-50, 9]], 2), 0, 1.8)
    const hem = [0, .12, .26, .42, .6, .8, 1], under = (u: number) => high((34 + u * 138) / long)
    trunk.fin(web, [...hem.map((u): XY => [-34 - u * 138, -under(u) * .7]), ...hem.map((_, k): XY => { const u = hem[6 - k]!; return [-34 - u * 138, -under(u) - 11 * ease(u, 0, .3) * (1 - .8 * u)] })], 0, 1.4)
    // The head is a third of it: armour, that runs out in a blunt point far over the mouth.
    head.scale.setScalar(big)
    flesh(head, it.coat, [[-16, 0, 0, 24, 19], [0, 4, 0, 28, 23], [18, 7, 0, 25, 22], [34, 8, 0, 17, 17], [46, 7, 0, 9.6, 11], [55, 6, 0, 5, 5.4], [59, 5, 0, .1]], sheen, 12)
    // A ridge of bone goes from the point back under the eye.
    flesh(head, bone, [[56, 5, 3, .4], [42, 1, 13, 3, 3], [22, -4.4, 21.4, 3.4, 3], [2, -5, 22.6, 3, 2.6], [-14, 2, 19, .4]], web, 9)
    head.tube(p.wine, [[-6, -14, 0, 5, 12], [12, -14, 0, 7, 17], [30, -8, 0, 5, 13], [42, -3, 0, 1, 5]], 0, undefined, 2)
    const jaw = head.joint(-8, -16)
    jaw.tube(bone, [[-6, 1, 0, 6, 12], [12, -6, 0, 7.4, 16], [30, -4, 0, 5.6, 13], [44, 0, 0, .4, 5]], 0, web, 2)
    jaw.tube(p.wine, [[-2, 6, 0, 4, 10], [14, 1, 0, 2.6, 13.6], [30, 1, 0, 1.6, 10]], 0, undefined, 2)
    for (let k = 0; k < 4; k++) {
      const x = 14 + k * 7.4, z = 17.6 - k * 2.5
      thorn(head, p.foam, [x, -9 + k * 2, z], [x + 1, -21 + k * 2, z + 1], 1.9)
      thorn(jaw, p.foam, [x + 5, -1, z - 1], [x + 6.4, 11 - k, z], 1.9)
    }
    stare(head, 13, 11, 18, 12.4, '#bfe6e6', .46)
    head.tube(web, [[-14, 17, 16, .3], [-20, 2, 20, 1.9], [-14, -15, 16, .3]], 0, undefined, 2)
    return { ...it, i, lie, head, jaw }
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = 8 }: Told) => {
    const live = 1 - sink, much = ease(n, 0, 14)
    heap.scale.set(.76 + .34 * much, .3 + 1.1 * much, 1)
    for (const { lie, head, jaw, x, y, z, nose, tail, i } of fish) {
      const first = i ? 0 : strike, stay = i ? strike : 0, nudge = sin(t * 2.3 + i * 1.9) * live * (1 - coil) * (1 - strike)
      const a = lerp(nose + .08 * nudge + .3 * (much - .5) + .8 * coil + .05 * breath, -.2, first) + recoil * (.9 - .2 * i) + (1.35 - .2 * i) * sink
      const px = x + 78 * first - 22 * stay - 18 * coil - 16 * recoil + 2 * nudge, py = y * (1 - .6 * sink) + 26 * (much - .5) + 16 * coil - 3 * nudge + 40 * first - 5 * stay + 8 * recoil
      // One that shoots out drags its tail straight after it, clear over the others', and theirs stiffen.
      const beat = (u: number) => (lerp(.3 * sin(t * 1.5 - u * 5 + i * 1.6), .42 * sin(t * 4.4 - u * 6 + i * 1.6), much) * (1 - .8 * strike) + .1 * sin(t * 11 - u * 9 + i) * strike * (i ? 1 : 0)) * live
      const end = lerp(lerp(tail, 2.62, first) + .3 * stay + .1 * coil + recoil * (i - 1) * .4, 3.7 + .16 * i, sink)
      lie.through(track(long, 26, [px, py, z], u => lerp(a + PI, end, ease(u, .04, .5)) + beat(u) * u, u => z > 0 ? -.2 * (1 - u) : 0))
      head.position.set(px, py, z)
      head.rotation.z = a + .14 * first
      jaw.rotation.z = -gapes(first, .16 + .12 * max(0, nudge), 1.02) - .2 * coil - .4 * recoil - .5 * sink
    }
    body.rotation.set(.06, -.12, .01 * breath + .05 * recoil)
    body.scale.set(1, 1, 1)
    body.position.set(4 * strike - 5 * coil - 5 * recoil - 70 * leave, -26 * sink, 0)
  })
}

// The Deep-Sea Lizardfish. A bank of mud with two eyes and a row of teeth in it. `n`: 1 while it is out of there, the whole
// long pale fish of it, and 0 while the mud is over it.
function mudLizardfish({ body, moves }: Rig) {
  const mud = '#a2939d', dark = '#83747f', pale = p.cream, web = '#93848f', floor = -34
  const bed = body.joint(0, floor)
  bank(bed, mud, [[-132, 0, 4, 1, 8], [-108, 0, 4, 11, 20], [-74, 0, 4, 29, 29], [-34, 0, 4, 41, 34], [6, 0, 4, 39, 34], [40, 0, 4, 25, 30], [72, 0, 4, 10, 20], [98, 0, 4, 1, 8]], dark, 22)
  const lumps = body.joint(0, floor)
  // Clods, sunk to their backs in it, and a slab before the throat.
  for (const [x, y, r, h, a] of [[-94, 15, 15, 9, .5], [-56, 33, 19, 9, .3], [-16, 38, 20, 8, 0], [22, 32, 19, 10, -.3], [48, 19, 17, 11, -.5], [-66, 12, 17, 9, .2], [-14, 17, 21, 10, 0], [32, 10, 20, 10, -.1]] as const) {
    const c = cos(a), d = sin(a), z = 26 - y * .3
    lumps.tube(mud, [[x - r * c, y - r * d, z - 6, 1, 1], [x - r * .5 * c, y - r * .5 * d, z, h * .84, 8], [x + r * .4 * c, y + r * .4 * d, z, h, 9], [x + r * c, y + r * d, z - 6, 1, 1]], 0, dark, 2)
  }
  const fish = body.joint(), head = fish.joint(44, 3), jaw = head.joint(-6, -5)
  // What lies under it: a long pale body, seen when the mud comes off.
  flesh(fish, pale, [[-116, -8, 0, 3, 3], [-96, -6, 0, 6, 6], [-60, -2, 0, 12, 13], [-20, 0, 0, 15.4, 17], [20, 0, 0, 14.4, 17], [48, 0, 0, 12, 16]], p.foam, 18)
  for (let i = 0; i < 5; i++) fish.oval(web, -78 + i * 24, 9 + 2 * sin(i), 9, 6.9, 3.4, 5, .1)
  // The tip of its tail is the one thing it forgot to cover.
  fish.fin(web, soft([[-106, -7], [-119, 6], [-134, 19], [-138, 15], [-131, 0], [-129, -8], [-118, -13]]), 0, 2.4)
  fish.fin(web, soft([[-26, 11], [-38, 29], [-50, 33], [-58, 26], [-60, 9]]), 0, 1.8)
  // Flat as a spade, and split to behind the eyes.
  head.scale.setScalar(1.22)
  flesh(head, mud, [[-18, 2, 0, 12, 17], [-4, 4, 0, 13.4, 20], [14, 5, 0, 11.6, 20], [34, 2.4, 0, 8.4, 16.4], [54, -.6, 0, 6, 11.4], [66, -2, 0, 3.8, 7], [71, -3, 0, .1]], mud, 16)
  flesh(jaw, mud, [[-10, -2, 0, 8, 17], [8, -5, 0, 7.4, 19], [30, -5.6, 0, 6.2, 16.6], [54, -4, 0, 4.8, 11.6], [73, -1.4, 0, 3.4, 6.4], [79, 0, 0, .1]], pale, 14)
  head.fin(p.wine, [[-8, -4], [10, 1], [60, -3], [30, -8]], 0, 14)
  jaw.fin(p.wine, [[-4, -4], [30, -2], [70, 0], [24, 3]], 0, 14)
  const edge = (x: number) => lerp(17.4, 6, ease(x, 10, 74))
  for (let i = 0; i < 8; i++) {
    const x = 6 + i * 8.2, l = i % 2 ? 9.6 : 14
    thorn(head, p.foam, [x, -3.4, edge(x)], [x + 1.4, -3.4 - l, edge(x) + 1.6], 2.3)
    thorn(jaw, p.foam, [x + 10, -1.6, edge(x + 4) + .4], [x + 10.6, 8.6 + (i % 2 ? 4.4 : 0), edge(x + 4) + 1.4], 2.2)
  }
  for (const [x, l] of [[60, 14], [48, 10]] as const) thorn(head, p.foam, [x, -3, -edge(x)], [x + 2, -3 - l, -edge(x)], 2)
  // Two lamps on the lid of it, and nothing else about it moves.
  const eyes = [1, -1].map(s => {
    head.oval(mud, s > 0 ? 9 : 19, 13, s * 8.6, 12.4, 10, 9)
    const ball = head.joint(s > 0 ? 9 : 19, 17.4, s * 8.6 + (s > 0 ? 5 : 1))
    stare(ball, 0, 0, 0, 10.6, p.glow, .52)
    return ball
  })
  moves.push(({ t, strike, coil, recoil, sink, leave, n = 0 }: Told) => {
    const live = 1 - sink, out = clamp(n, 0, 1), swims = sin(t * 9) * out * live
    // It looks: a glance, a wait, a glance.
    const look = clamp(3 * sin(t * .9), -1, 1) * .6 + clamp(5 * sin(t * .37 + 1), -1, 1) * .4
    eyes.forEach((ball, i) => {
      ball.rotation.set(-.2 * coil, .36 * look * live * (1 - strike) + .4 * strike, 0)
      ball.position.x = (i ? 19 : 9) + 1.9 * look * live * (1 - strike) + 2 * strike
      ball.scale.setScalar((1 + .14 * coil + .1 * strike - .22 * recoil) * (1 - .4 * sink))
    })
    // Out in one straight line, a third of it, and the mud closes where it was.
    fish.position.set((72 * strike - 13 * coil) * (1 - .7 * out) - 16 * recoil, lerp(floor + 17 - 4 * coil + 15 * strike, 2 * swims, out) + 19 * recoil + 26 * sink, 0)
    fish.rotation.set(2.7 * ease(sink, 0, .8), .08 * swims, .03 + .04 * strike + .1 * recoil + .1 * sink + .04 * swims)
    bed.visible = lumps.visible = out < .5
    head.rotation.z = .2 - .12 * coil + .16 * strike + .34 * recoil
    jaw.rotation.z = -gapes(strike, .05, .79) - .02 * coil - .5 * recoil - .3 * sink
    bed.scale.set(1 + .05 * recoil, 1 - .62 * max(recoil, sink) + .04 * coil - .1 * strike, 1)
    lumps.position.set(-20 * recoil + 6 * strike, floor - 3 * recoil, 0)
    lumps.scale.set(1 + .2 * recoil, 1 - .56 * max(recoil, sink) + .05 * coil - .1 * strike, 1)
    body.rotation.set(.1, -.08, 0)
    body.scale.set(1, 1, 1)
    body.position.set(-60 * leave, -20 * sink - 30 * leave, 0)
  })
}

/** An arm that is all hair: the locks that hang on it, row over row like thatch, and at the end of it a claw, `pinch` long. */
function mop(j: Joint, s: number, long: number, thick: number, coat: string, tip: string, rows: number, pinch: number) {
  const mid = plump([[0, -4, 0, thick * .4], [s * long * .14, long * .24, 2, thick * .56], [s * long * .17, long * .52, 3, thick * .7], [s * long * .1, long * .8, 4, thick * .74], [s * long * .06, long * .94, 4, thick * .4]], 9)
  j.tube(coat, mid, 0, undefined, 1)
  const [x, y, z] = mid[9]!
  for (const [w, h] of [[s * -.36, 1], [s * .4, .84]] as const) flesh(j, p.pearl, [[x, y - pinch * .35, z, pinch * .2], [x + w * pinch * .8, y + pinch * .16, z, pinch * .24], [x + w * pinch, y + h * pinch * .55, z, pinch * .17], [x + w * pinch * .3, y + h * pinch, z, .3]], p.opal, 7)
  for (let i = 0; i < rows; i++) {
    const u = (i + .9) / rows, q = u * 9, k = min(8, floor(q)), a = mid[k]!, b = mid[k + 1]!, r = lerp(a[3], b[3], q - k), len = thick * (.95 + .3 * u), round = 7
    for (let m = 0; m < round; m++) {
      const w = (m + (i % 2) * .5) / round * 2 * PI, c = cos(w), d = sin(w)
      if (d < -.5) continue
      const cx = lerp(a[0], b[0], q - k), cy = lerp(a[1], b[1], q - k), cz = lerp(a[2], b[2], q - k), l = len * (1 + .22 * sin(i * 2.3 + m * 4.1)), fat = thick * .21
      j.tube((i + m) % 3 ? coat : tip, [[cx + c * r * .55, cy + 2, cz + d * r * .55, fat * .8], [cx + c * (r + l * .24), cy - l * .3, cz + d * (r + l * .24), fat], [cx + c * (r + l * .3), cy - l * 1.12, cz + d * (r + l * .28), .1]], 0, undefined, 2)
    }
  }
}

/** The crab under the mops: wide, flat and without an eye. */
function blindCrab(j: Joint, w: number, legs: number) {
  const shell = p.pearl, under = p.opal
  flesh(j, shell, [[-w, -1, 0, 1, 3], [-w * .86, 0, 0, w * .19, w * .34], [-w * .4, 1, 0, w * .32, w * .56], [0, 2, 0, w * .35, w * .62], [w * .4, 1, 0, w * .32, w * .56], [w * .86, 0, 0, w * .19, w * .34], [w, -1, 0, 1, 3]], under, 14)
  // Where eyes would be there are two small blunt stumps.
  for (const s of [1, -1]) {
    j.oval(under, s * w * .15, w * .06, w * .6, w * .07, w * .055, w * .05)
    j.tube(under, [[s * w * .1, -w * .1, w * .58, 2.4], [s * w * .17, -w * .24, w * .62, 2.1], [s * w * .1, -w * .34, w * .62, .2]], 0, undefined, 2)
  }
  thorn(j, shell, [0, w * .14, w * .54], [0, w * .06, w * .8], w * .075)
  for (const s of [1, -1]) for (let i = 0; i < legs; i++) {
    const out = w * (.86 + .22 * (i % 2)) + i * w * .12, z = w * (.34 - .32 * i)
    flesh(j, i % 2 ? under : shell, [[s * w * .7, -w * .08, z, w * .1], [s * (w * .5 + out * .5), w * (.14 + .05 * i), z, w * .1], [s * out * 1.12, w * -.04, z, w * .075], [s * (out * 1.12 + w * .08), -w * .46, z + 3, .4]], p.drift, 7)
  }
}

// The Hairy Crab. Two mops as long as itself, held up over a body that is hardly there.
function mopCrab({ body, moves }: Rig) {
  const gold = '#ecc95c', pale = '#fbe9a4'
  blindCrab(body, 52, 3)
  const arms = [1, -1].map(s => {
    const arm = body.joint(s * 25, 8, 17)
    mop(arm, s, 92, 23, gold, pale, 7, 36)
    return { arm, s }
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }: Told) => {
    const live = 1 - sink, sway = sin(t * 1.15) * live * (1 - strike)
    for (const { arm, s } of arms) {
      // Both the same way, as weed does; up and apart; then down together on what is before it.
      arm.rotation.z = -s * .3 + .19 * sway - s * .36 * coil - strike * (s > 0 ? 1.34 : 1.42) + s * .9 * recoil - s * .7 * sink
      arm.rotation.x = .1 + .4 * strike - .1 * coil - .5 * recoil
      // One comes down before it and low, the other over its back, and its blind face is between them.
      arm.position.set(s * 25 + (s > 0 ? 14 : 2) * strike, 8 + 5 * coil + (s > 0 ? -3 : 3) * strike, 17 - (s > 0 ? 0 : 34) * ease(strike, 0, .5))
      arm.scale.set(1 + .05 * coil, 1 + .02 * breath + .13 * coil + .08 * strike - .16 * recoil, 1)
    }
    body.rotation.set(.24 + .1 * strike, .3 + .14 * strike, .05 * sway - .14 * strike + .05 * coil + .22 * recoil)
    body.scale.set(1 + .03 * strike, 1 - .06 * strike + .03 * coil, 1)
    body.position.set(15 * strike - 6 * coil - 12 * recoil - 70 * leave, 1.6 * breath - 5 * strike + 3 * coil + 5 * recoil - 30 * sink, 0)
  })
}

// A Waver. `n`: how often it has waved. Its arms are a size bigger each time, and it is not.
function waver({ body, moves }: Rig) {
  blindCrab(body, 27, 2)
  const arms = [1, -1].map(s => {
    const arm = body.joint(s * 12, 5, 9)
    mop(arm, s, 48, 13, '#f3d978', '#fff1bd', 5, 13)
    return { arm, s }
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = 1, then = n }: Told) => {
    // On the turn it waves they stand up and reach for the size they will be.
    const live = 1 - sink, soon = clamp(then - n, 0, 1) * live, big = .64 + .16 * clamp(n, 0, 5) + .1 * soon * (.5 + .5 * sin(t * 3.4)), sway = sin(t * 1.7) * live * (1 - strike)
    for (const { arm, s } of arms) {
      arm.rotation.z = -s * (.22 - .16 * soon) + (.26 + .16 * soon) * sway - s * .5 * coil - strike * (s > 0 ? 1.2 : 1.55) + s * 1.1 * recoil - s * .7 * sink
      arm.rotation.x = .1 + .4 * strike - .5 * recoil
      arm.scale.set(big * (1 + .06 * coil), big * (1 + .16 * coil + .1 * strike - .2 * recoil), big)
    }
    body.rotation.set(.22, .28 + .1 * strike, .08 * sway - .2 * strike + .3 * recoil)
    body.scale.set(1, 1 - .05 * strike, 1)
    body.position.set(12 * strike - 4 * coil - 9 * recoil - 60 * leave, 2 * abs(sway) + breath + 5 * strike + 5 * recoil - 30 * sink, 0)
  })
}

/** What rocks the Carrier Crab rocks its Sponge: one clock for the two of them. */
const rocking = (t: number) => sin(t * .8)

// The Carrier Crab. A small body on tall legs, claws that reach out from under what it carries, and the last pair of its
// legs turned up over its back like two hooks.
function carrierCrab({ body, moves }: Rig) {
  const red = '#d2453f', pale = '#f4ab8f', far = '#9c3245', FLOOR = -66
  const trunk = body.joint()
  flesh(trunk, red, [[-41, 4, 0, 1, 4], [-34, 4, 0, 16, 17], [-12, 4, 0, 26, 29], [14, 4, 0, 24, 28], [31, 1, 0, 13, 18], [40, 0, 0, 1, 5]], pale, 13)
  for (const [x, y, z] of [[-16, 26, 12], [2, 28, 8], [18, 23, 12], [-30, 17, 10], [-6, 17, 25], [14, 13, 26]] as const) thorn(trunk, pale, [x, y, z], [x - 1, y + 9, z + 2], 3.2)
  for (const s of [1, -1]) {
    thorn(trunk, red, [30, 12, s * 5], [52, 22, s * 6], 3.8)
    trunk.tube(s > 0 ? red : far, [[24, 8, s * 13, 4.6], [31, 15, s * 15, 4.2]], 0, undefined, 2)
    eye(trunk, 33, 18, s * 15 + 2, 6.2, p.cream)
  }
  // Under it, what it feeds with.
  for (const s of [1, -1]) thorn(trunk, pale, [28, -8, s * 5], [33, -20, s * 3], 3.4, 4)
  const legs = ([[17, 88, 1], [3, 24, 1], [-12, -74, 1], [15, 58, -1], [2, -20, -1], [-14, -104, -1]] as const).map(([hip, foot, s], i) => {
    const leg = body.joint(), long = 172, n = 20
    leg.tube(s > 0 ? red : far, Array.from({ length: 13 }, (_, k): Knot => { const u = k / 12; return [-u * long, 0, 0, k === 12 ? .1 : 5.4 - 2.4 * u + (k === 5 || k === 9 ? 1.1 : 0), k === 12 ? .1 : 4.6 - 2 * u] }), 0, s > 0 ? pale : far, 1)
    return { lie: limber(leg, long, n), hip, foot, s, i }
  })
  // The hooks. Each comes up behind, over the back and forward, and ends in a small shears.
  const hooks = [1, -1].map(s => {
    const hook = trunk.joint(-21 - s * 5, 10, s * 11), coat = s > 0 ? red : far
    flesh(hook, coat, [[0, -4, 0, 5], [-19, 14, s * 3, 5], [-29, 40, s * 5, 4.6], [-19, 65, s * 5, 4.2], [2, 74, s * 4, 3.8]], s > 0 ? pale : far, 11)
    thorn(hook, coat, [0, 75, s * 4], [19, 63, s * 3], 3.8, 5)
    thorn(hook, coat, [-1, 73, s * 4], [6, 58, s * 3], 3.2, 2)
    return { hook, s }
  })
  const arms = [1, -1].map(s => {
    const arm = body.joint(), coat = s > 0 ? red : far, under = s > 0 ? pale : far
    flesh(arm, coat, [[-4, 0, 0, 5.4], [18, 7, 0, 5.8], [40, 9, 0, 5.4], [56, 4, 0, 6]], under, 7)
    const palm = arm.joint(56, 4), thumb = palm.joint(28, -4)
    flesh(palm, coat, [[-5, 0, 0, 5, 5], [6, 0, 0, 9, 7.6], [24, 1, 0, 10.6, 8], [36, 5, 0, 6.4, 6], [50, 8, 0, 4, 4], [66, 3, 0, .2]], under, 10)
    flesh(thumb, coat, [[-6, 2, 0, 5.6, 5], [8, -4, 0, 5, 4.4], [22, -5, 0, 3.4, 3.4], [36, 2, 0, .2]], under, 7)
    for (let k = 0; k < 3; k++) thorn(palm, p.foam, [36 + k * 8, 2 + k * .6, 3], [36 + k * 8, -4 + k, 3], 2.4)
    return { arm, palm, thumb, s }
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }: Told) => {
    const live = 1 - sink, rock = rocking(t) * live
    const bx = 7 * rock * (1 - strike) + 16 * strike - 12 * coil - 10 * recoil, by = 26 + 1.6 * breath - 11 * strike + 5 * coil - 26 * recoil - 46 * sink
    trunk.position.set(bx, by, 0)
    trunk.rotation.z = -.05 * rock - .16 * strike + .12 * coil + .3 * recoil - .3 * sink
    hooks.forEach(({ hook, s }) => { hook.rotation.z = .06 * rock - .34 * strike + .2 * coil + .5 * recoil + (s > 0 ? .24 : -.16) + (s > 0 ? 1.5 : 1.1) * sink })
    for (const { arm, palm, thumb, s } of arms) {
      // The near claw goes out first and shuts; the far one after it.
      const go = s > 0 ? ease(strike, 0, .8) : ease(strike, .25, 1), a = trunk.rotation.z
      arm.position.set(bx + 24 * cos(a), by - 4 + 24 * sin(a), s * 16)
      arm.rotation.z = lerp((s > 0 ? .02 : .46) + .05 * rock + .4 * coil, s > 0 ? -.26 : -.02, go) + .9 * recoil - .7 * sink
      palm.rotation.z = lerp((s > 0 ? -1.2 : -1.02) - .05 * rock - .34 * coil, .02, go) - .5 * recoil
      thumb.rotation.z = -.16 - .06 * sin(t * 1.6 + s) * live - .5 * coil - .6 * go * (1 - ease(strike, .8, 1)) - .3 * recoil
      arm.scale.x = 1 + .32 * go
    }
    for (const { lie, hip, foot, s, i } of legs) {
      const step = max(0, sin(t * .8 - i * PI / 3)) ** 8 * live, z = s * 22, side = foot > hip ? 1 : -1
      const fx = foot + 5 * step * side + 14 * recoil * side, fy = FLOOR + 9 * step + (s < 0 ? 7 : 0), a = trunk.rotation.z
      const hx = bx + hip * cos(a), hy = by - 9 + hip * sin(a), kx = lerp(hx, fx, .5) + side * 9, ky = max(hy, fy + 30) + 27 - abs(foot) * .06 - 6 * strike
      const curve = new T.CatmullRomCurve3([[hx, hy, s * 9], [lerp(hx, kx, .55), lerp(hy, ky, .72), s * 14], [kx, ky, z * .8], [lerp(kx, fx, .56) + side * 7, lerp(ky, fy, .5), z], [fx, fy, z]].map(v => new T.Vector3(...v as V)), false, 'centripetal')
      lie.through(u => { const v = curve.getPoint(clamp(u, 0, 1)); return [v.x + (u > 1 ? .4 : u < 0 ? -.4 * side : 0), v.y - (u > 1 ? 4 : u < 0 ? 4 : 0), v.z] })
    }
    body.rotation.set(.14, -.2, .02 * recoil)
    body.scale.set(1, 1, 1)
    body.position.set(-60 * leave, 0, 0)
  })
}

// The Sponge. It is on nobody's side; it is held up. A yellow lump full of holes that rocks as its crab does, tips over
// before whatever is coming (the strike), dents where it is hit and fills out again.
function sponge({ body, moves }: Rig) {
  const coat = '#f0e29a', shade = '#d2be70', rim = '#fbf3c6', hole = '#7a5a3a'
  const lump = body.joint(), push = mould(lump)
  lump.oval(coat, 0, 0, 0, 46, 34, 30, .06, 0, shade)
  // It is made of knuckles, each with a mouth in it.
  const knuckles = [[-30, 17, 8, 22, 19], [2, 27, 4, 24, 19], [32, 14, 6, 20, 20], [-34, -13, 8, 19, 16], [36, -14, 10, 18, 15], [0, -20, 12, 26, 16]] as const
  for (const [x, y, z, r, h] of knuckles) lump.oval(coat, x, y, z, r, h, r * .9, 0, 0, shade)
  const holes = [[-32, 19, 26, 6.8], [4, 31, 23, 6.8], [33, 17, 22, 6.8], [-13, 7, 30, 5.6], [15, 8, 30, 6.2], [-36, -10, 23, 5.4], [37, -12, 24, 6], [-9, -17, 34, 6.6], [16, -21, 32, 4.8], [-16, 29, 21, 4.4], [21, 29, 21, 4], [-22, -22, 26, 4], [45, 1, 20, 4]] as const
  for (const [x, y, z, r] of holes) {
    lump.oval(rim, x, y, z, r * 1.02, r * .98, 4)
    lump.oval(hole, x - .1 * r, y - .06 * r, z + 2.6, r * .76, r * .7, 3, 0, 1)
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }: Told) => {
    const live = 1 - sink, rock = rocking(t) * live
    // A blow goes in at the front and comes out as a bulge behind and above.
    push((x, y, z) => {
      const near = ease(x, -40, 60), mid = 1 / (1 + ((y - 2) / 17) ** 2), breathe = 1 + .022 * breath * (y / 30)
      return [x * breathe - recoil * (50 * near * mid - 4 * near), y * breathe * (1 + .2 * recoil * (1 - .5 * near)) - 16 * sink * (y / 30 + 1), z]
    })
    body.rotation.set(.1 + .1 * strike, -.18 - .1 * strike, .07 * rock - .52 * strike + .3 * coil + .16 * recoil - .6 * sink)
    body.scale.set(1 + .05 * strike, 1 - .02 * strike, 1)
    body.position.set(5 * rock + 20 * strike - 9 * coil - 7 * recoil - 60 * leave, breath - 13 * strike + 7 * coil - 30 * sink, 0)
  })
}

// The Brisinga. A button with eleven arms that stand up like the ribs of an umbrella. `n`: how many of hers strike. As
// many arms, the foremost first, are bent down toward them.
function brisinga({ body, moves }: Rig) {
  const coral = '#f0705a', deep = '#c94453', spine = '#ffc9a8', arms = 11, long = 122
  const button = body.joint(0, -46)
  flesh(button, coral, [[-24, 0, 0, 1, 3], [-20, 0, 0, 9, 14], [-9, 1, 0, 14, 20], [9, 1, 0, 14, 20], [20, 0, 0, 9, 14], [24, 0, 0, 1, 3]], deep, 10)
  button.oval(spine, 0, 6, 17, 6.8, 5, 4)
  for (const [x, y] of [[-12, 5], [12, 5], [-6, -5], [7, -5], [0, 15]] as const) thorn(button, spine, [x, y, 15], [x * 1.3, y * 1.4, 25], 2.6)
  const all = Array.from({ length: arms }, (_, i) => {
    const arm = body.joint(), n = 22
    arm.tube(i % 2 ? deep : coral, Array.from({ length: 12 }, (_, k): Knot => { const u = k / 11; return [-u * long, 0, 0, 4.7 * (1 - u) ** .6 + 1.2 + (k === 11 ? -1 : 0)] }), 0, blend(coral, spine, .5), 1)
    // The fine spines on either edge, longest in the middle of it.
    for (let k = 0; k < 11; k++) for (const s of [1, -1]) {
      const u = .2 + k * .075, l = 5 + 9 * sin(PI * min(1, .2 + u))
      arm.tube(spine, [[-u * long, s * 2, 0, 1.7], [-u * long - 6, s * (3 + l), 1, .1]], 0, undefined, 2)
    }
    const lie = limber(arm, long, n), rows = Array.from({ length: 15 }, (_, k) => 18 + k * 6.6)
    if (i === 0) strikesWith(body, {
      rest: arm, long, root: 16, end: 12, broad: 1.7, beads: rows,
      line: () => Array.from({ length: 12 }, (_, k) => lie.at(long * k / 11)),
      draw(skin, beads) {
        skin.tube(coral, straight(long, u => 4.7 * (1 - u) ** .6 + 1.2 - (u === 1 ? 1 : 0), 46), 0, blend(coral, spine, .5), 1)
        for (const s of rows) for (const way of [1, -1]) {
          const l = 3 + 6 * sin(PI * min(1, .15 + s / long))
          beads.tube(spine, [[-s + 3, way * 2, 0, 1.6], [-s - 3, way * (3 + l), 1, .1]], 0, undefined, 2)
        }
      },
    })
    return { lie, i, rest: lerp(.16, PI - .16, i / (arms - 1)), hook: lerp(-.5, .78, min(5, i) / 5) }
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = 0 }: Told) => {
    const live = 1 - sink, point = ease(strike, 0, .7), whip = ease(strike, .7, 1)
    button.scale.set(1 + .03 * breath + .1 * coil, 1 + .06 * breath - .1 * coil + .1 * strike, 1)
    for (const { lie, i, rest, hook } of all) {
      // With nobody to answer it still strikes with the first two.
      const bent = i < 6 ? max(clamp(n - i, 0, 1), clamp(2 - i, 0, 1) * point) : 0
      const wave = .13 * sin(t * 1.3 - i * .62) * live, side = clamp((rest - PI / 2) / .9, -1, 1), fall = (i < 5 || i === 6 ? -1 : 1) * (1.3 - .8 * abs(side))
      const back = (i < 6 ? .22 : .16 * (1 - (i - 5) / 6)) * clamp(n / 3, 0, 1)
      const way = (u: number) => {
        // To strike, the whole fan draws back over the button, and the tips of it hook forward.
        const open = lerp(PI / 2, rest, ease(u, -.3, .34)) + side * .62 * ease(u, .3, 1) + back * (1 - bent) + wave * u + coil * (.5 - .42 * side - 1.6 * ease(u, .5, 1))
        const claw = hook + (.34 * (1 - u) - 1.25 * ease(u, .66, 1)) * (1 - point) - whip * (2.1 * ease(u, .76, 1) - .3 * (1 - u)) + .5 * wave * u + .5 * coil * (1 - .3 * u)
        const reach = lerp(open, claw, bent)
        // Struck, the whole of it shuts like an umbrella over the button.
        return lerp(reach, PI / 2 + side * (.92 * (1 - ease(u, 0, .4)) - 1.1 * ease(u, .45, 1)), recoil) + sink * fall * (.5 + 1.3 * u)
      }
      const root: V = [cos(rest) * 15, -46 + sin(rest) * 9, (i % 2 ? -1 : 1) * 7 + (i < 6 ? 6 * bent : 0)]
      lie.through(track(long * (1 + (.06 + .12 * point + .16 * whip) * bent - .04 * coil), 22, root, way, u => (i % 2 ? -.2 : .16) * (1 - bent) * (1 - u)))
    }
    body.rotation.set(.1, -.06, .012 * breath)
    body.scale.set(1, 1, 1)
    body.position.set(5 * strike - 4 * coil - 5 * recoil - 60 * leave, -26 * sink, 0)
  })
}

// The Goosebeak. It hangs there and is in no hurry. `n`: the breath it has left, one bubble a turn, seven at the start.
function goosebeak({ body, moves }: Rig) {
  const brown = '#8d6f66', belly = '#c3aa9a', old = p.cream, scar = p.foam, long = 176, BREATHS = 7
  const trunk = body.joint(), lie = limber(trunk, long, 30)
  const high = (u: number) => 43 * sin(PI * clamp(.32 + u * .54, 0, 1)) ** .8 * (1 - .92 * ease(u, .46, 1)) + 4.6
  // Pale as old teeth at the head, and brown by the time it gets to the shoulders.
  const dye = washed(trunk, [old, blend(old, belly, .4)], [brown, belly], [[24, 0, 0, high(0) * .6, high(0) * .5], [14, 0, 0, high(0) * .88, high(0) * .74],
    ...Array.from({ length: 25 }, (_, i): Knot => { const u = (i / 24) ** 1.2, r = high(u); return [-u * long, 0, 0, r, r * .84] })], x => ease(-x, 14, 66))
  // Its own kind did this to it: long rakes across the back, two and two.
  const rake = (u0: number, y0: number, u1: number, y1: number, r = 1.95) => trunk.tube(scar, Array.from({ length: 6 }, (_, i): Knot => {
    const u = lerp(u0, u1, i / 5), y = lerp(y0, y1, i / 5), h = high(u)
    return [-u * long, y * h * 1.02, h * .86 * sqrt(max(0, 1 - y * y)) + .4, i % 5 ? r : .3]
  }), 1, undefined, 1)
  for (const [a, b, c, d] of [[.24, .92, .5, -.35], [.29, .94, .55, -.3], [.46, .92, .3, -.5], [.52, .9, .78, 0], [.57, .92, .83, .1], [.76, .85, .62, -.5]] as const) rake(a, b, c, d)
  // A fin like an afterthought, far back; and the flukes.
  trunk.fin(brown, soft([[-112, 24], [-121, 38], [-133, 43], [-132, 32], [-136, 16]]), 0, 2.6)
  trunk.fin(brown, soft([[-long + 34, 4], [-long + 4, 7], [-long - 16, 20], [-long - 35, 37], [-long - 39, 33], [-long - 29, 13], [-long - 24, 1], [-long - 32, -12], [-long - 46, -33], [-long - 41, -38], [-long - 14, -19], [-long + 6, -7], [-long + 34, -4]]), 0, 5)
  const flipper = body.joint()
  flesh(flipper, brown, [[7, 3, 0, 5, 3], [-8, -4, 0, 11, 5], [-26, -14, 0, 9.6, 4.4], [-40, -27, 0, 5, 3], [-46, -34, 0, .3]], belly, 8)
  const head = body.joint(), jaw = head.joint(20, -18)
  // A steep forehead, and a beak that runs out from under it like a goose's.
  flesh(head, old, [[-22, 0, 0, 30, 25], [-10, 1, 0, 39, 32], [4, 2, 0, 41, 33.6], [20, 4, 0, 35, 29], [35, -1, 0, 21, 21], [48, -8, 0, 11.6, 13], [60, -11, 0, 8, 9], [71, -12.4, 0, 5.4, 5.6], [76, -13, 0, .1]], blend(old, belly, .4), 20)
  // The lower jaw is the longer. At its tip, outside the beak, stand the only two teeth it has, and they are tusks.
  flesh(jaw, old, [[-34, 0, 0, 17, 25], [-14, -2, 0, 16, 23], [4, -7, 0, 12.6, 18], [22, -7, 0, 9, 12], [40, -4.6, 0, 7.6, 9], [58, -2, 0, 6, 6.4], [66, 0, 0, .1]], blend(old, belly, .5), 12)
  head.tube(p.wine, [[8, -18, 0, 8, 17], [26, -17, 0, 6, 10], [44, -14.6, 0, 4.4, 5], [66, -13.6, 0, 2, 2.6]], 0, undefined, 2)
  jaw.tube(p.wine, [[-8, 0, 0, 6, 18], [14, 0, 0, 2.6, 10], [36, .4, 0, 2, 4], [56, 1.6, 0, 1, 2]], 0, undefined, 2)
  // What shows between them when they are open: the cheek, as far as it stretches.
  jaw.fin(p.wine, soft([[-8, 0], [12, 0], [33, 1], [27, 8], [19, 19], [2, 20], [-8, 12]], 2), 0, 6)
  for (const s of [1, -1]) thorn(jaw, p.foam, [54, 0, s * 5], [67, 31, s * 7], 6.4, 4)
  // Its mouth is a long straight cut, down at the corner.
  head.tube('#5b4048', plump([[70, -16.6, 5, .8], [50, -18.4, 12.4, 2], [32, -20.6, 22.4, 2.4], [16, -23, 29.6, 2.4], [6, -28, 30, .4]], 10), 0, undefined, 1)
  // Its eye is small and dark, and lies low in a dark streak that runs back over the cheek, as its kind has it.
  flesh(head, blend(brown, p.plum, .55), [[20, -4, 26, .4, .4], [17, -3, 28.4, 8, 3.4], [9, 0, 30.8, 11.4, 4.2], [-2, 6, 32.4, 9.6, 4.2], [-11, 14, 32.4, 5, 3.4], [-19, 23, 30, .4, .4]], undefined, 14)
  eye(head, 7, 1, 34, 4.7, '#e9c67a')
  // Older rakes, gone brown on the pale of its head.
  for (const [x, y, u, v] of [[-8, 34, 18, 17], [-1, 37, 25, 19], [26, 26, 14, 35]] as const) head.tube(blend(old, brown, .6), [[x, y, 33 * sqrt(1 - (y / 43) ** 2) + .4, .3], [lerp(x, u, .5), lerp(y, v, .5), 33 * sqrt(max(0, 1 - ((y + v) / 84) ** 2)) + .6, 1.6], [u, v, 28 * sqrt(1 - (v / 41) ** 2) + .4, .3]], 0, undefined, 3)
  // Its breath, over its head: the one right over the blowhole is the last to go.
  const breaths = body.joint(), blow = mould(breaths), PITCH = 29, first = 58
  const spot = (i: number) => first - i * PITCH
  for (let i = 0; i < BREATHS; i++) {
    breaths.oval('#e8fbff', spot(i), 0, 1, 10.9, 10.9, 9, 0, 1)
    breaths.oval('#a9d8e6', spot(i) + .8, -.8, 9, 6.6, 6.6, 1.6, 0, 1)
    breaths.oval(p.foam, spot(i) - 3.4, 3.8, 11, 2.7, 2.3, 1, .5, 1)
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = BREATHS, then = n }: Told) => {
    dye()
    const live = 1 - sink, slow = sin(t * .7) * live
    // It draws its head back and up, and then all the weight of it comes forward behind an open mouth.
    const swing = -.1 * strike + .42 * coil + .5 * recoil + .4 * sink, tip = 1.24 * ease(leave, 0, .5)
    const neck: V = [58 + 52 * strike - 17 * coil - 11 * recoil, -32 - 5 * strike + 9 * coil + 6 * recoil, 0]
    lie.through(track(long, 30, neck, u => PI + swing * (1 - ease(u, 0, .5)) - .1 * strike * u + (.05 * sin(t * .9 - u * 2.4) * live - .06 * coil - .34 * recoil + .3 * strike) * ease(u, .4, 1) - .8 * sink * u))
    head.position.set(...neck)
    head.rotation.z = swing * 1.12 + .42 * strike + .02 * slow
    head.scale.setScalar(1 + .06 * strike)
    jaw.rotation.z = -gapes(strike, .05 + .02 * breath, 1.13) - .16 * coil - .34 * recoil - .2 * sink
    const [fx, fy] = lie.at(24, -23)
    flipper.position.set(fx, fy, 34)
    flipper.rotation.z = swing * .6 + .08 * slow - .5 * strike + .3 * coil + .4 * recoil
    // A bubble that goes swells, and is gone.
    blow((x, y, z) => {
      const i = clamp(Math.round((first - x) / PITCH), 0, BREATHS - 1), left = clamp(n * (1 - ease(sink, 0, .4)) - i, 0, 1)
      // Gone, it is laid inside the body, where its ink does not show either.
      if (!left) return [-30, -72, -10]
      // The one that goes as this turn ends has come loose of the row, and shakes.
      const goes = clamp(i + 1 - then, 0, 1) * live
      const k = left * (1 + 1.6 * (1 - left)) * (1 + .04 * sin(t * 2 + i) + goes * (.2 + .1 * sin(t * 6))), cx = spot(i) + 1.6 * goes * sin(t * 11)
      return [cx + (x - cx) * k, y * k + 14 * goes + 2 * sin(t * 1.2 - i * .8) * live + 6 * recoil * (i % 2 ? 1 : -1) + 24 * (1 - left), z * k]
    })
    breaths.position.set(6 * strike - 5 * coil - 5 * recoil, 40 + 1.2 * breath, 6)
    body.rotation.set(.06 + 2.5 * ease(sink, .1, .9), -.1, .012 * slow + tip)
    body.scale.set(1, 1, 1)
    body.position.set(-20 * leave, 1.6 * breath - 40 * sink + 330 * leave * leave, 0)
  })
}

/** A strip `long` in all that hangs from a place along `way` and is rolled up toward the eye from `open` on. */
function scroll(long: number, n: number, [x, y, z]: V, open: number, way: (u: number) => number, fold: (u: number) => number) {
  const pitch = 5.2, inner = 9, wide = sqrt(max(0, long - open) * pitch / PI + inner)
  const hang = track(long, n, [x, y, z], way), o = min(long, open)
  const [hx, hy, hz] = hang(o / long), a = way(o / long), dx = cos(a), dy = sin(a)
  return (u: number): V => {
    const s = u * long
    if (s <= o || o >= long) { const [px, py, pz] = hang(u); return [px, py, pz + fold(u)] }
    const r = sqrt(max(1, wide * wide - (s - o) * pitch / PI)), turn = (wide - r) * 2 * PI / pitch
    return [hx + dx * r * sin(turn), hy + dy * r * sin(turn), hz + fold(o / long) + wide - r * cos(turn)]
  }
}

// The Phantom Jelly. A hat as wide as the water with nothing on its rim, and under it four ribbons. `n`: how many are down.
function phantomJelly({ body, moves }: Rig) {
  const dome = '#a03448', light = '#e4776a', under = '#5c2138', long = 150, RIBBONS = 4
  const bell = body.joint(0, 62), press = mould(bell)
  flesh(bell, dome, [[0, 47, 0, 1, 1], [0, 45, 0, 24, 18], [0, 38, 0, 47, 34], [0, 25, 0, 66, 46], [0, 11, 0, 80, 54], [0, 0, 0, 96, 62], [0, -7, 0, 102, 66], [0, -11, 0, 99, 64]], light, 16)
  bell.oval(under, 0, -11, 0, 97, 4.6, 62)
  bell.oval(light, 0, -13, 0, 60, 6.6, 34, 0, 0, '#ffb59b')
  // Two soft folds, and they are all there is to see on it.
  for (const [x, r] of [[-34, 44], [30, 46]] as const) bell.tube(blend(dome, light, .4), [[x * .5, 42, 30, .3], [x, 24, r, 2.6], [x * 1.5, 2, r + 8, .3]], 0, undefined, 4)
  const ribbons = Array.from({ length: RIBBONS }, (_, i) => {
    const strip = body.joint(), n = 40, wide = 14.5, knots = 24
    const frill = (k: number) => 2.6 * sin(k * 1.35), end = (u: number) => sqrt(1 - .96 * ease(u, .86, 1) ** 2)
    strip.tube(blend(dome, light, .16 + .12 * i), Array.from({ length: knots + 1 }, (_, k): Knot => { const u = k / knots; return [-u * long, 0, 0, ((wide - 2) * (1 - .34 * u * u) + frill(k)) * end(u), 1.7] }), 0, undefined, 1)
    // The frill is the lit part of it.
    for (const s of [1, -1]) strip.tube(light, Array.from({ length: knots + 1 }, (_, k): Knot => { const u = k / knots; return [-u * long, s * ((wide - 1.6) * (1 - .34 * u * u) + frill(k)) * end(u), .8, 1.95, 2.2] }), 0, undefined, 1)
    const lie = limber(strip, long, n)
    // The front one is always down, and it is what she strikes with.
    if (i === 0) {
      const girth = (u: number) => wide * (1.1 - .55 * u) * end(u), rim = (u: number) => girth(u) + 1.4 * sin(u * 60)
      strikesWith(body, {
        rest: strip, long, root: 24, end: 20, broad: 1.3,
        line: () => Array.from({ length: 16 }, (_, k) => lie.at(long * k / 15)),
        draw(skin) {
          skin.tube(blend(dome, light, .16), straight(long, u => max(.1, rim(u) - 1.6), 46, () => 1.9), 0, undefined, 1)
          for (const s of [1, -1]) skin.tube(light, straight(long, () => 1.95, 46, () => 2.3).map(([x, , z, r], k): Knot => [x, s * max(0, rim(k / 46) - 1.4), z + .8, r, 2.3]), 0, undefined, 1)
          skin.tube(blend(dome, light, .5), straight(long, u => 1.5 * end(u), 46).map(([x, y, , r]): Knot => [x, y, 1.6, r, 1]), 0, undefined, 1)
        },
      })
    }
    return { lie, i, x: 54 - i * 36, n }
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = RIBBONS, then = n }: Told) => {
    const live = 1 - sink, beat = sin(t * 1.05) * live
    // It opens and shuts as slowly as a door in a house where nobody lives.
    press((x, y, z) => {
      const low = clamp((40 - y) / 50, 0, 1), side = ease(x, -20, 90) * recoil, sag = low * low
      const w = 1 + .08 * beat * low - .2 * coil * low + .1 * strike * low
      return [x * w * (1 - .4 * side) * (1 - .16 * sink * low) - 8 * recoil * low, y * (1 - .08 * beat + .3 * coil - .14 * strike - .6 * sink) - 5 * beat * sag * abs(x) / 96 - side * (26 * low - 12) + side * 5 * sin(x * .22 + y * .3), z * w]
    })
    for (const { lie, i, x, n: steps } of ribbons) {
      const down = clamp(n - i, 0, 1), next = n < RIBBONS && floor(n) === i ? 1 : 0
      // The one that comes down as this turn ends hangs a third of the way already, lower with every breath; it rolls up again where she inks.
      const soon = clamp(then - i, 0, 1) * (1 - down) * live
      const loose = clamp(max(.07, down) + next * .16 * coil + soon * (.3 + .05 * sin(t * 1.6)), 0, 1), open = long * loose
      // One after another, each that is down swings in.
      const go = down * ease(strike, .1 + i * .16, .5 + i * .16)
      const way = (u: number) => -PI / 2 + (.2 * sin(t * 1.1 - u * 5 + i * .9) * live + .06 * (1.5 - i)) * ease(u, 0, .3) * down + go * (1.02 * ease(u, -.2, .5) + .5 * ease(u, .5, 1)) - coil * down * ((1.12 - .1 * i) * ease(u, -.1, .5) - (.5 - .3 * i) * ease(u, .5, 1)) + (recoil + sink) * (1.5 - i) * 1.1 * ease(u, .1, 1) + sink * (i % 2 ? 2.4 : -2.4) * ease(u, .5, 1)
      const give = recoil * ease(x, -20, 90)
      lie.through(scroll(long, steps, [x * (1 + .04 * beat - .4 * give) - 8 * recoil, 50 - 3 * beat - 20 * give, 10 - 6 * (i % 2)], open, way, u => 5 * sin(t * 1.6 - u * 9 + i * 1.7) * live * u * down), [1, 0, 0])
    }
    body.rotation.set(.1, -.3 + .05 * recoil, .03 * sin(t * .5) * live - .1 * strike + .16 * coil + .12 * recoil + .3 * sink)
    body.scale.set(1, 1, 1)
    body.position.set(12 * strike - 10 * coil - 6 * recoil - 60 * leave, 3 * beat + 5 * coil - 34 * sink, 0)
  })
}

export const huntersBottom = {
  rattails: { home: 'bottom', make: rattails },
  mud_lizardfish: { home: 'bottom', make: mudLizardfish },
  mop_crab: { home: 'bottom', make: mopCrab },
  waver: { home: 'bottom', make: waver },
  carrier_crab: { home: 'bottom', make: carrierCrab },
  sponge: { home: 'bottom', make: sponge },
  brisinga: { home: 'bottom', make: brisinga },
  goosebeak: { home: 'bottom', make: goosebeak },
  phantom_jelly: { home: 'bottom', make: phantomJelly },
} satisfies Record<string, Made>
