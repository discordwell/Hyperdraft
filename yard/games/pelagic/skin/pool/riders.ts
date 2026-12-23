// The small ones that ride on another of the pool. Keys are the cards' keys with an underscore for a hyphen.
import * as T from 'three'
import { p } from '../palette.ts'
import type { Motion, Rig } from '../poses.ts'
import { eye, type Joint, type Knot, type V, type XY } from '../sculpt.ts'
import type { Made } from './make.ts'

const { sin, cos, PI, max, min } = Math
const { lerp, smoothstep: ease } = T.MathUtils
const TAU = 2 * PI
/** A shade between two of the palette's colours. */
const blend = (a: string, b: string, t: number) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString()

/** A fin's outline drawn as one soft curve through its points. */
const soft = (points: XY[]) => new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x, y, 0)), true, 'centripetal')
  .getPoints(points.length * 3).slice(0, -1).map((v): XY => [v.x, v.y])

/** A body with its girth drawn as smoothly through its knots as its middle is. */
function plump(path: Knot[], n = 11): Knot[] {
  const line = new T.CatmullRomCurve3(path.map(([x, y, z]) => new T.Vector3(x, y, z)))
  const girth = new T.CatmullRomCurve3(path.map(([, , , r, deep], i) => new T.Vector3(i, r, deep ?? r)))
  return Array.from({ length: n + 1 }, (_, i): Knot => {
    const at = line.getPoint(i / n), g = girth.getPoint(i / n)
    return [at.x, at.y, at.z, max(.1, g.y), max(.1, g.z)]
  })
}

/** A straight body, by how high and how deep it is at each x (rising). It gives any length of it, measured from `origin`. */
function hull(knots: readonly (readonly [x: number, high: number, deep: number])[]) {
  const girth = new T.CubicInterpolant(knots.map(k => k[0]), knots.flatMap(k => [k[1], k[2]]), 2, new Float64Array(2))
  return (from: number, to: number, origin = 0, n = 3) => Array.from({ length: n + 1 }, (_, i): Knot => {
    const x = lerp(from, to, i / n), [high, deep] = girth.evaluate(x) as unknown as [number, number]
    return [x - origin, 0, 0, max(.1, high), max(.1, deep)]
  })
}

/** Lays links end to end from a point, each turned as it is told by its place among them (0 the first, 1 the last). A step below 0 goes back. */
function lay(links: readonly Joint[], x: number, y: number, step: (i: number) => number, turn: (u: number) => number): XY {
  links.forEach((link, i) => {
    const angle = turn(i / (links.length - 1)), d = step(i)
    link.position.set(x, y, 0)
    link.rotation.z = angle
    x += cos(angle) * d
    y += sin(angle) * d
  })
  return [x, y]
}

/** Out of sight, and out of the measure that gives a figure its size: that one counts what is hidden, but not a point. */
function show(j: Joint, size: number) {
  j.visible = size > .01
  j.scale.setScalar(j.visible ? size : 0)
}

// ---- cloth: one skin that bends, laid again in each frame ------------------------------------------------------------------

/** A piece of cloth: its points in the cloth's own measure (first those of its border's start), how far it lies over it, and its colour. */
type Patch = { readonly at: readonly XY[], readonly faces: readonly number[], readonly proud: number, readonly color: string, readonly finish?: number }

/** A piece with straight sides, `u` across and `v` down. */
function strip(color: string, proud: number, cols: number, rows: readonly number[], at: (u: number, v: number) => XY): Patch {
  const points: XY[] = [], faces: number[] = []
  rows.forEach((v, r) => {
    for (let c = 0; c <= cols; c++) {
      const n = points.push(at(c / cols, v)) - 1
      if (r && c) faces.push(n - cols - 2, n - cols - 1, n, n - cols - 2, n, n - 1)
    }
  })
  return { at: points, faces, proud, color }
}

/** Where one point of the cloth is in a posture. What does not change from frame to frame is worked out once, when it is sewn. */
type Sewn = (m: Motion, to: T.Vector3) => T.Vector3
const rest: Motion = { t: 0, breath: 0, strike: 0, coil: 0, recoil: 0, sink: 0, leave: 0 }

/** What goes all round: its near side, and a far side that closes it for the ink round it. `u` is the angle, from below by the front to above. */
function wrap(color: string, proud: number, cols: number, rows: readonly number[], far = rows, lap = .3): readonly Patch[] {
  const back = strip(color, proud, max(3, cols >> 1), far, (u, v) => [lerp(PI + lap, TAU - lap, u), v])
  // The flat drawing leaves out a piece whose first corner is not its first point.
  return [
    { ...back, faces: [...back.faces.slice(1, 3), back.faces[0]!, ...back.faces.slice(3)] },
    strip(color, proud, cols, rows, (u, v) => [lerp(-lap, PI + lap, u), v]),
  ]
}
const steps = (from: number, to: number, n: number) => Array.from({ length: n + 1 }, (_, i) => lerp(from, to, i / n))

/**
 * Cloth that lives: every patch lies on the one surface that `sew` gives, and is laid again where that is now in each frame,
 * so that a wave runs through it and through what is painted on it.
 */
function cloth(j: Joint, patches: readonly Patch[], sew: (u: number, v: number) => Sewn) {
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), e = .012
  const pieces = patches.map(({ at, faces, proud, color, finish }) => {
    const points = at.map(([u, v]) => {
      const here = sew(u, v), end = v > .98 ? -1 : 1
      here(rest, c)
      const out = sew(u + e, v)(rest, new T.Vector3()).sub(c).cross(sew(u, v + end * e)(rest, b).sub(c)).multiplyScalar(end)
      if (out.lengthSq() < 1e-9) out.set(0, 1, .2)
      return { here, out: out.normalize() }
    })
    const g = new T.BufferGeometry(), spot = new T.Vector3()
    g.setAttribute('position', new T.Float32BufferAttribute(points.flatMap(({ here, out }) => here(rest, spot).addScaledVector(out, proud).toArray()), 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(points.flatMap(({ out }) => out.toArray()), 3))
    g.setIndex([...faces])
    j.paint(g, color, finish)
    return { points, faces, proud }
  })
  return (m: Motion) => {
    // The flat drawing has no mesh: it is drawn from the cloth at rest.
    const mesh = j.children.find(child => child instanceof T.Mesh)
    if (!mesh) return
    const place = mesh.geometry.getAttribute('position'), normal = mesh.geometry.getAttribute('normal')
    normal.array.fill(0)
    let first = 0
    for (const { points, faces, proud } of pieces) {
      points.forEach(({ here, out }, i) => {
        here(m, a).addScaledVector(out, proud)
        place.setXYZ(first + i, a.x, a.y, a.z)
      })
      for (let i = 0; i < faces.length; i += 3) {
        const corners = [first + faces[i]!, first + faces[i + 1]!, first + faces[i + 2]!] as const
        c.fromBufferAttribute(place, corners[0])
        a.fromBufferAttribute(place, corners[1]).sub(c).cross(b.fromBufferAttribute(place, corners[2]).sub(c))
        for (const n of corners) normal.setXYZ(n, normal.getX(n) + a.x, normal.getY(n) + a.y, normal.getZ(n) + a.z)
      }
      first += points.length
    }
    for (let i = 0; i < first; i++) {
      a.fromBufferAttribute(normal, i).normalize()
      normal.setXYZ(i, a.x, a.y, a.z)
    }
    place.needsUpdate = normal.needsUpdate = true
  }
}

/**
 * The skin over a back whose links `lay` has laid, that runs on over every link without a break. Links go back from the neck by
 * `step`; `v` counts them, and `girth` tells how high and how deep it is at each. `z` sets it nearer.
 */
function hide(links: readonly Joint[], step: number, girth: (v: number) => readonly [high: number, deep: number], z = 0) {
  const last = links.length - 1
  return (u: number, v: number): Sewn => {
    const i = min(last, Math.floor(v)), f = v - i, [high, deep] = girth(v), up = -high * cos(u), near = z + deep * sin(u)
    const here = links[i]!, before = links[max(0, i - 1)]!, after = links[min(last, i + 1)]!
    return (_, to) => {
      // The links are the chords of a curve: this is the curve.
      const way = here.rotation.z, from = (before.rotation.z + way) / 2, on = (way + after.rotation.z) / 2, d = step * here.scale.x
      const x1 = here.position.x - cos(way) * d, y1 = here.position.y - sin(way) * d
      const k = f * f * (3 - 2 * f), p = -d * f * (1 - f) ** 2, q = d * f * f * (1 - f), turn = lerp(from, on, f)
      return to.set(
        lerp(here.position.x, x1, k) + p * cos(from) + q * cos(on) - sin(turn) * up,
        lerp(here.position.y, y1, k) + p * sin(from) + q * sin(on) + cos(turn) * up, near)
    }
  }
}

// ---- pilotfish: a slim fish in dark bands. It bends like a bow, and darts so fast that its bands stay behind --------------

function pilotfish({ body: j, moves }: Rig) {
  const coat = p.pearl, band = blend('#637996', p.pupil, .55)
  const body = hull([[-46, 3.4, 3], [-36, 4.6, 3.8], [-20, 10.4, 7.4], [0, 15.4, 11], [16, 16.4, 12], [30, 13.6, 10.6], [40, 8.6, 7.4], [46, 3.6, 3.6], [47.4, .1, .1]])
  // Where the coat changes, from the gill to the tail: each length of one colour is a link of its back.
  const cuts = [24, 15, 6, -5, -13, -23, -29, -39]
  const sail = (x: number) => x < -35 ? 0 : 6.5 * (1 - ease(x, 5, 15)) * (.4 + .6 * ease(x, -30, 5))
  const head = j.joint()
  // Each length is tucked into the next at both ends, so that no colour shows through another.
  const tuck = (knots: Knot[], at: number, x: number) => { const [, y, z, high, deep] = knots.at(at)!; return [x, y, z, high * .93, deep! * .93] as Knot }
  const nape = body(47.4, 24, 24, 8)
  head.tube(coat, [...nape, tuck(nape, -1, -1.6)], 0, p.foam, 2)
  eye(head, 9, 3, 8.4, 6, p.core)
  head.tube(band, [[22, -3.6, 2, .2], [17, -5.4, 6, .9], [12, -5.4, 8.4, .2]])
  const links = cuts.slice(1).map((to, i) => {
    const from = cuts[i]!, color = i % 2 ? coat : band, link = j.joint(), high = body(from, to, from, 1)
    const own = body(from, to, from)
    link.tube(color, [tuck(own, 0, 1.6), ...own, tuck(own, -1, to - from - 1.6)], 0, i % 2 ? p.foam : undefined, 2)
    // The bands run on over the long low fins, but for the foot of the lower sickle.
    for (const s of [-1, 1]) {
      const a = sail(from + (s < 0 ? 9 : 0)), b = sail(to + (s < 0 ? 9 : 0))
      if (b > 0) link.fin(i === 3 && s < 0 ? band : color, [[.6, 0], [.6, s * (high[0]![3] + a - 1)], [to - from - .6, s * (high[1]![3] + b - 1)], [to - from - .6, 0]], 0, 1.4)
    }
    return link
  })
  // Above and below stands a sickle, and before the upper one four short spines that nothing joins.
  for (const [i, s] of [[2, 1], [3, -1]] as const) links[i]!.fin(band, soft([[1, s * 11], [-4, s * 24], [-13, s * 34], [-19, s * 37], [-17, s * 30], [-14, s * 21], [-13, s * 11]]), 0, 1.6)
  for (let k = 0; k < 4; k++) links[k >> 1]!.tube(band, [[-1.6 - 4.4 * (k % 2), 13.4, 0, 2.2], [-5 - 4.4 * (k % 2), 18, 0, 1.6], [-9 - 4.4 * (k % 2), 21.4, 0, .2]], 0, undefined, 2)
  const oar = links[0]!.joint(-3, -6, 10)
  oar.fin(band, soft([[2, 2], [-8, 2], [-18, -5], [-15, -9], [-4, -5]]), 0, 1.6)
  const tail = links.at(-1)!.joint(-9)
  for (const s of [-1, 1]) {
    tail.fin(band, soft([[5, s], [-4, s * 8], [-12, s * 18], [-19, s * 24], [-21, s * 18], [-15, s * 8], [-12, 0], [-2, -s]]), 0, 1.8)
    tail.fin(p.foam, soft([[-12.4, s * 17], [-19, s * 26], [-28, s * 32], [-27, s * 26], [-20.4, s * 16]]), .4, 2.2)
  }
  // What stays behind where it was: its bands, one after another.
  const wake = [0, 1, 2].map(i => {
    const ring = j.joint(), r = 17 - 3.4 * i
    ring.tube(i % 2 ? band : coat, [[-r * .7, r, 0, .2], [0, r * .62, 0, 3], [r * .24, 0, 0, 4.2], [0, -r * .62, 0, 3], [-r * .7, -r, 0, .2]], 0, undefined, 4)
    return ring
  })
  moves.push(({ t, breath: b, strike: a, coil: c, recoil: h, sink }) => {
    const live = 1 - sink, tilt = .13 + .03 * b + .62 * c - .62 * a + .5 * h - .3 * sink
    const x = 24 + 24 * a - 12 * c - 8 * h, y = 4 + 10 * c - 12 * a + 4 * h
    head.position.set(x, y, 0)
    head.rotation.z = tilt
    // It bends like a bow, tail to chin, and lets itself go: down on the foe, its tail still up behind it.
    lay(links, x, y, i => (cuts[i + 1]! - cuts[i]!) * (1 + .2 * a), u => tilt + (1.6 * c - 1.6 * h + .5 * sink) * u + 1.05 * a * u * u + .05 * sin(t * 5 - 3 * u) * live * u)
    links.forEach((link, i) => {
      link.rotation.y = (.1 + .3 * i / 6) * sin(t * 5 - i * .5) * live
      link.scale.x = 1 + .2 * a
    })
    tail.rotation.y = .45 * sin(t * 5 - 4.4) * live
    tail.scale.y = 1 - .3 * a
    oar.rotation.z = .25 * sin(t * 3) * live - .4 * a + .8 * h
    wake.forEach((ring, i) => {
      const gone = ease(a, .08 + .12 * i, .5 + .1 * i)
      show(ring, gone)
      ring.position.set(-61 - 13 * i, 1 + 2 * i, 0)
    })
    j.position.set(0, 1.6 * b - 33 * sink, 0)
    j.rotation.set(.06 + 2.4 * sink, -.18, 0)
    j.scale.setScalar(1)
  })
}

// ---- remora: the fin on its head is a sucker. It hangs from it upside down, and claps it on a foe --------------------------

function remora({ body: j, moves }: Rig) {
  const coat = p.dusk, belly = p.pearl, dark = p.plum, lip = p.lilac, hollow = p.plum
  const body = hull([[-92, 2.6, 2.2], [-80, 3.4, 2.6], [-60, 6, 4.6], [-36, 9, 7], [-14, 10.6, 8.6], [4, 10.8, 9.6]])
  const head = j.joint(), plate = head.joint(-2, -18, 4)
  // Everything here is the wrong way up: the pale belly on top, the back and its plate underneath.
  head.tube(belly, plump([[-7, 0, 0, 10.8, 9.2], [4, 0, 0, 11, 11], [15, -.6, 0, 9.4, 11], [25, .8, 0, 6, 8], [33, 3.6, 0, 3, 4.4], [35.4, 4.6, 0, .1]], 10), 0, coat, 2)
  head.tube(dark, [[29, 1, 6, .4], [20, .4, 9.4, 2, 1.2], [6, -.2, 10.6, 3.2, 1.4], [-6.4, -.8, 9.4, 4, 1.4]], 1)
  // Its own mouth is at the very front, and the wrong way up as well.
  head.tube(dark, [[35, 4, 2, .3], [29, 4.6, 5.4, 1], [23, 6.4, 6.6, .2]])
  eye(head, 15, 1.8, 9.8, 5.4, p.iris)
  const count = 15, step = 6.2
  const links = Array.from({ length: count }, () => j.joint())
  const tail = links.at(-1)!.joint(-step)
  tail.fin(dark, soft([[5, 2], [-7, 8], [-18, 15], [-20, 8], [-17, 0], [-20, -8], [-18, -15], [-7, -8], [5, -2]]), 0, 1.6)
  for (const s of [-1, 1]) tail.fin(belly, soft([[-15, s * 11], [-22, s * 20], [-24, s * 13], [-19, s * 6]]), .4, 2)
  const oar = head.joint(-6, 7, 8)
  oar.fin(p.lilac, soft([[3, -2], [2, 9], [-7, 18], [-13, 16], [-9, 4], [-4, -3]]), 0, 1.6)
  // The sucker stands off the head on a neck, and looks down and towards us: a thick lip round two rows of slats.
  head.tube(coat, [[4, -4, 0, 12, 9], [1, -10, 0, 12, 8], [-2, -17, 1, 17, 9]], 0, undefined, 2)
  plate.oval(lip, 0, 0, -1.4, 24, 18, 5, 0, 0, coat)
  plate.oval(hollow, 0, 0, 2.8, 20.4, 14.4, 1.3)
  for (let i = 0; i < 8; i++) {
    const x = -15.4 + i * 4.4, w = 11.4 * Math.sqrt(1 - (x / 20) ** 2)
    for (const s of [-1, 1]) plate.tube(lip, [[x + 1.6, 0, 4.2, 1.2], [x - 1.4, s * w, 2.9, 1]], 0, undefined, 1)
  }
  plate.tube(lip, [[-19, 0, 2.8, 1], [0, 0, 4.4, 1.6], [19, 0, 2.8, 1]], 0, undefined, 2)
  let skin: ((m: Motion) => void) | undefined
  const move = (m: Motion) => {
    const { t, breath: b, strike: a, coil: c, recoil: h, sink } = m
    const live = 1 - sink, x = 20 + 30 * a - 12 * c, y = -4 + 6 * a + 10 * c, tilt = -.05 + .02 * b + 1.3 * a - .4 * c + .05 * h - .3 * sink
    // It strikes plate first. Struck, it stays stuck, and is thrown about behind its plate.
    head.position.set(x, y, 0)
    head.rotation.z = tilt
    lay(links, x - 6 * cos(tilt), y - 6 * sin(tilt), () => -step, u =>
      tilt - (.62 * sin(PI * u * .8) + 1.75 * a * ease(u, 0, .5) + .2 * c * u + 1.5 * h * ease(u, 0, .7)) + (.12 + .1 * h) * sin(t * 1.9 - u * 3.4) * u * live + .5 * a * u)
    tail.rotation.z = .16 * sin(t * 1.9 - 3.8) * live + .4 * h
    tail.rotation.y = .35 * sin(t * 1.9 - 4.2) * live
    oar.rotation.z = .16 * sin(t * 1.9) * live - .5 * a + .6 * h
    plate.rotation.x = .92 - .4 * a
    plate.scale.setScalar(1 + .015 * b + .2 * a - .08 * c)
    j.position.set(4, .5 * b - 33 * sink, 0)
    j.rotation.set(.04, -.12 + .1 * a, 0)
    j.scale.setScalar(1)
    skin?.(m)
  }
  // Its skin, the stripe down its side and the long low fins, highest at their front, are sewn on the back as it lies at rest.
  move(rest)
  const fine = j.detail ? 2 : 1, rows = steps(0, count, count * fine), across = 5 * fine
  const at = (v: number) => { const [, , , high, deep] = body(-v * step, -v * step, 0, 1)[0]!; return [high, deep!] as const }
  const low = (v: number) => at(v)[0] - 1.5 + 10 * ease(v * step, 33, 45) * (1 - .8 * ease(v * step, 46, 84))
  const fins = cloth(j.joint(), wrap(dark, 0, 4, rows), hide(links, step, v => [low(v), .7], -4))
  const [far] = wrap(coat, 0, across, rows)
  const sides = cloth(j.joint(), [
    far!, strip(coat, 0, across, rows, (u, v) => [lerp(-.3, .55 * PI, u), v]),
    strip(belly, .25, across, rows, (u, v) => [lerp(.5 * PI, PI + .3, u), v]),
    { ...strip(dark, .8, 2 * fine, rows, (u, v) => [PI * lerp(.4, .6, u), v]), finish: 1 },
  ], hide(links, step, at))
  skin = m => { fins(m); sides(m) }
  moves.push(move)
}

// ---- angler's mate: hardly more than a nose, an eye and a bite. Once it has bitten it does not let go -----------------------

function anglersMate({ body: j, moves }: Rig) {
  const coat = blend(p.plum, p.dusk, .3), pale = p.rose, nose = blend(p.pink, p.rose, .15)
  // It turns about its mouth, and hangs from it.
  const fish = j.joint(), jaw = fish.joint(-17, -3), rear = fish.joint(-38, 8), tail = rear.joint(-15)
  fish.tube(coat, plump([[-51, 8, 0, 5, 4], [-46, 8, 0, 11.4, 9.4], [-38, 9, 0, 16, 13], [-26, 10, 0, 19.4, 16], [-13, 9, 0, 16.4, 15], [-4, 6, 0, 9, 10], [0, 4, 0, .1]]), 0, pale, 2)
  rear.tube(coat, plump([[4, 1, 0, 13, 10.4], [-6, 0, 0, 9.4, 7.4], [-16, 0, 0, 4.6, 3.8], [-21, 0, 0, 2.6]], 6), 0, pale, 2)
  tail.fin(pale, soft([[4, 3], [-6, 8], [-17, 14], [-22, 11], [-19, 5], [-23, 0], [-19, -5], [-22, -11], [-17, -14], [-6, -8], [4, -3]]), 0, 1.6)
  for (let i = -2; i <= 2; i++) tail.tube(coat, [[0, i * 1.4, 1.2, 1.3], [-17, i * 4.4, 1.2, .5]], 0, undefined, 1)
  for (const s of [-1, 1]) rear.fin(pale, soft([[0, s * 9], [-6, s * 18], [-14, s * 15], [-14, s * 4]]), 0, 1.4)
  const oar = fish.joint(-35, 3, 14)
  oar.fin(pale, soft([[3, 3], [-7, 7], [-13, 2], [-11, -5], [-2, -4]]), 0, 1.6)
  // The nose, as big as the rest of its face, with the nostrils open.
  const snout = fish.joint(-3, 15)
  snout.oval(nose, 0, 0, 0, 12.6, 12, 13, .2, 0, p.rose)
  snout.oval(p.wine, 5.8, -.6, 9, 4.8, 5.8, 4.4, .2)
  snout.oval(p.pupil, 6.8, -.8, 10.8, 3.1, 4.1, 3.2, .2)
  eye(fish, -22, 19, 12, 9, p.core)
  jaw.tube(coat, plump([[-9, 0, 0, 6, 9], [1, -4, 0, 7, 9.4], [12, -4, 0, 5, 7], [19, -1, 0, .1]], 6), 0, pale, 2)
  // Hooks that cross like pincers.
  for (const [x, z] of [[1, 6.6], [-8, 9], [0, -5]] as const) fish.tube(p.foam, [[x - 5, 2, z - 1, 2.4], [x, -2, z, 2.5], [x + 1, -8, z, 1.6], [x - 3, -13, z, .1]], 0, undefined, 4)
  for (const [x, z] of [[14, 4], [6, 6.6], [13, -4]] as const) jaw.tube(p.foam, [[x - 5, -4, z, 2.4], [x, -2, z, 2.5], [x + 2, 3, z, 1.6], [x - 1, 8, z, .1]], 0, undefined, 4)
  moves.push(({ t, breath: b, strike: a, coil: c, recoil: h, sink }) => {
    const live = 1 - sink, wag = sin(t * 3.4) * live
    const gape = .95 * c + .75 * sin(PI * min(1, a)) + .5 * sink
    fish.position.set(13 + 24 * a - 12 * c, -24 + 14 * a + 14 * c, 0)
    fish.rotation.z = -.92 + .07 * sin(t * 1.5) * live + .5 * c + .85 * a - .42 * h + .5 * sink
    jaw.rotation.z = -gape
    rear.rotation.z = .1 * wag + .3 * c - .1 * a - .55 * h
    tail.rotation.z = .18 * sin(t * 3.4 - .8) * live + .3 * c - .5 * h
    tail.rotation.y = .4 * wag
    oar.rotation.z = .35 * sin(t * 2.6) * live + .5 * a
    // It never stops smelling for her.
    snout.scale.setScalar(1 + .04 * sin(t * 2.3) * live + .16 * c + .05 * a - .12 * h)
    j.position.set(0, .4 * b - 33 * sink, 0)
    j.rotation.set(.06, -.24, 0)
    j.scale.setScalar(1)
  })
}

// ---- tongue louse: it sits up where the tongue was, all hooks. It strikes as a hand closes ----------------------------------

function tongueLouse({ body: j, moves }: Rig) {
  const shell = p.paper, seam = blend(p.cream, p.rose, .35), leg = blend(p.cream, p.pink, .5), hook = p.wine
  // From the tail to the neck: how wide, how thick, how long.
  const plates = [[13, 3.6, 10], [10, 5.4, 4.6], [11, 6, 4.8], [15, 8.4, 7.2], [18, 10.4, 7.6], [19.4, 11.4, 7.8], [19, 11.4, 7.8], [17, 10, 7.4], [14, 8.4, 6.8]] as const
  const links = plates.map(([w, h, len], i) => {
    const link = j.joint(), x = len / 2
    link.oval(seam, x, -1, 0, len * .82, h * .9, w * .93, 0, 0, p.rose)
    link.oval(shell, x + .5, 0, 0, len * .64, h, w, 0, 0, p.cream)
    if (i > 2) for (const s of [-1, 1]) {
      const z = s > 0 ? w : 4 - w * .6
      // Out from under the edge of its plate, and forward to a dark hook.
      link.tube(leg, [[x, -h * .4, z * .8, 2.4], [x + 1, -h - 1, z + 2 * s, 2.4], [x + 6, -h - 7, z + 3 * s, 2.1], [x + 11, -h - 7, z, 1.9]], 0, p.rose, 3)
      link.tube(hook, [[x + 9.6, -h - 7.4, z, 2.5], [x + 15.4, -h - 5, z - s, 1.9], [x + 15, -h + 2, z - 2 * s, .1]], 0, undefined, 3)
    }
    return link
  })
  const head = j.joint()
  head.oval(shell, 5, 0, 0, 9.4, 8.4, 12.4, 0, 0, p.cream)
  for (const s of [-1, 1]) {
    eye(head, 9, 3, s * 7.6 + 1, 4.8, p.plum)
    head.tube(leg, [[11, -3, s * 3, 2], [16, -4, s * 5, 1.6], [19, -8, s * 6, .3]], 0, undefined, 2)
  }
  moves.push(({ t, breath: b, strike: a, coil: c, recoil: h, sink }) => {
    const live = 1 - sink
    // The way each plate points, tail to neck: up from its tail, and the head bowed forward.
    const heading = (u: number) => {
      const sits = .3 + .92 * sin(PI * (.12 + .8 * u)) - .22 * u + .05 * sin(t * 1.7 - u * 2) * live
      const grabs = 1 - 1.9 * u, ball = 2.3 - 4.5 * u
      return lerp(lerp(sits, grabs, a), ball, .85 * h) + (.5 * u + .1) * c - .9 * sink * u
    }
    const [x, y] = lay(links, -30 + 22 * a - 2 * c + 10 * h, -26 + 8 * a + 4 * h, i => plates[i]![2], heading)
    head.position.set(x, y, 0)
    head.rotation.z = heading(1) - .1 + .1 * sin(t * 1.3) * live
    for (const link of links) link.scale.set(1, 1 + .03 * b, 1)
    j.position.set(0, .4 * b - 33 * sink, 0)
    j.rotation.set(.12, -.5 + .06 * a, -.6 * sink)
    j.scale.setScalar(1)
  })
}

// ---- pearlfish: as clear as water, its spine and its silver gut in plain sight. It goes everywhere tail first ---------------

function pearlfish({ body: j, moves }: Rig) {
  const clear = blend(p.glass, p.foam, .5), inside = blend(p.glass, p.deep, .16), web = blend(p.glass, p.drift, .6), bone = p.foam
  const count = 22, step = 6.6, length = count * step
  const body = hull([[-length, .5, .4], [-length * .8, 1.5, 1.2], [-length * .5, 4, 3], [-length * .2, 6.8, 5.2], [0, 8, 6.4]])
  const links = Array.from({ length: count }, (_, i) => {
    const link = j.joint(), from = -i * step, high = body(from, from - step, from, 1), [a, b] = [high[0]![3], high[1]![3]], deep = high[0]![4]!
    // Through the skin: the dark of the water, the spine with its ribs, and the gut.
    if (i < 17) link.tube(inside, [[1.2, 0, deep * .74, a * .66, deep * .3], [-step - 1.2, 0, deep * .7, b * .66, deep * .3]], 0, undefined, 1)
    link.tube(bone, [[1, a * .1, deep, max(.5, a * .15), .8], [-step - 1, b * .1, deep * .96, max(.4, b * .15), .8]], 1, undefined, 1)
    if (i < 14) for (const s of [-1, 1]) link.tube(bone, [[-step * .3, a * .1, deep, .55], [-step * .3 - 3, a * .1 + s * a * .52, deep * .94, .3]], 1, undefined, 1)
    if (i > 0 && i < 6) link.oval(p.opal, -step / 2, -a * .44, deep * .86, step * .56, a * .3, 1.4, 0, 0, p.pearl)
    return link
  })
  const head = j.joint()
  head.tube(clear, plump([[-9, 0, 0, 6.4, 4.6], [-2, .1, 0, 8.8, 6.8], [5, .3, 0, 10, 7.8], [12, 0, 0, 9.2, 7.4], [18, -.8, 0, 5.6, 5.2], [20.6, -1.2, 0, .1]], 8), 0, web, 2)
  head.oval(p.red, 0, -3.4, 7, 3.4, 3, 1.4)
  head.tube(p.rose, [[19, -3.8, 3, .3], [14, -5.4, 5.6, 1], [10, -5.2, 7, .2]])
  eye(head, 10.4, 2.4, 6, 5.4, p.core)
  let skin: ((m: Motion) => void) | undefined
  const move = (m: Motion) => {
    const { t, breath: b, strike: a, coil: c, recoil: h, sink } = m
    const live = 1 - sink, x = 18 - 26 * a + 4 * c, y = -22 + 2 * a, tilt = .05 + .04 * b - .1 * a + .1 * c + .3 * h - .3 * sink
    head.position.set(x, y, 0)
    head.rotation.z = tilt
    // At rest it lies back and arches over its own head, the tip feeling the way; the lash goes over the head and out.
    for (const link of links) link.scale.x = 1 + .1 * a
    lay(links, x, y, () => -step * (1 + .1 * a), u => {
      const rest = -3.7 * ease(u, .04, 1) + .2 * sin(t * 2.1 - u * 5) * live * u, lash = -3.15 * ease(u, 0, .36) + .12 * sin(u * 8), thrown = -1.5 * ease(u, 0, .3) + .5 * sin(u * 9)
      return tilt * (1 - u) + lerp(lerp(rest, lash, a), thrown, h) - 1.7 * c * ease(u, .3, 1) + 1.4 * sink * u
    })
    skin?.(m)
    j.position.set(0, .8 * b - 33 * sink, 0)
    // Square to us, so that its bones lie before its skin from end to end.
    j.rotation.set(.02, 0, -.3 * sink)
    j.scale.setScalar(1)
  }
  // Its skin and the low fin all along it are sewn on the back as it lies at rest.
  move(rest)
  const fine = j.detail ? 2 : 1, rows = steps(0, count, count * fine)
  const at = (v: number) => { const [, , , high, deep] = body(-v * step, -v * step, 0, 1)[0]!; return [high, deep!] as const }
  const fin = cloth(j.joint(), wrap(web, 0, 4, rows), hide(links, step, v => [at(v)[0] + 2.6 * ease(v, 0, 3) * (1 - v / count) + .3, .7], -4))
  const coat = cloth(j.joint(), wrap(clear, 0, 8 * fine, rows), hide(links, step, at))
  skin = m => { fin(m); coat(m) }
  moves.push(move)
}

// ---- fire urchin: a soft flat cushion, red and yellow, that stands on its foot. Every spine is a needle with a sac of fire ----

function fireUrchin({ body: j, moves }: Rig) {
  const red = p.red, deep = blend(p.red, p.wine, .5), gold = p.heat
  const R = 27, H = 14, dome = j.joint()
  /** On the shell, `a` round it and `up` from its rim: round above, flat below. */
  const on = (a: number, up: number, out = 1): V => [cos(a) * cos(up) * R * out, sin(up) * (up < 0 ? .5 : 1) * H * out, sin(a) * cos(up) * R * out]
  dome.oval(red, 0, 0, 0, R, H, R, 0, 0, deep)
  dome.deform((x, y, z) => [x, y < 0 ? y * .5 : y, z])
  // Five golden double rays from the crown to the foot.
  const rays = [0, 1, 2, 3, 4].map(k => .5 * PI + k * TAU / 5)
  for (const ray of rays) for (const s of [-1, 1]) {
    dome.tube(gold, [1.4, 1, .6, .2, -.1, -.4].map((up, i): Knot => [...on(ray + s * (.12 + .02 * i), up, 1.01), [1.5, 1.9, 2.3, 2.6, 2, .1][i]!, 1.2]), 0, undefined, 2)
  }
  dome.oval(gold, 0, H, 0, 5, 1.6, 5)
  dome.oval(deep, 0, H + 1, 0, 2.6, 1.2, 2.6)
  // Between the rays the spines stand in tufts, and each tuft turns about its foot, that is inside the shell.
  const right = new T.Vector3(1, 0, 0), foe = new T.Vector3(.94, .34, .12).normalize(), way = new T.Vector3()
  const tufts = rays.flatMap((ray, k) => ([[-.3, .1, 3, 15], [.3, .1, 3, 15], [-.22, .5, 2, 12.4], [.24, .56, 2, 12.4], [0, 1.02, 2, 10]] as const).map(([side, up, count, long], n) => {
    const a = ray + PI / 5 + side, tuft = j.joint(), foot = new T.Vector3(...on(a, up, .84)), stem = (k + n) % 2 ? gold : deep
    for (let i = 0; i < count; i++) {
      const turn = i * TAU / count + n + k, y = .34 * sin(turn), z = .34 * cos(turn), end = long * (1 - .12 * i)
      const at = (d: number): V => [d, y * d, z * d]
      tuft.tube(stem, [[...at(0), 2], [...at(end), 1.8]], 0, undefined, 1)
      tuft.tube(p.core, [[...at(end - .8), 2], [...at(end + .5), 2.3], [...at(end + 2.2), 2.1], [...at(end + 3.8), .8], [...at(end + 9), .1]], 1, undefined, 2)
    }
    // They stand off the shell, and rather to the side than at us, for a spine is known by its length.
    const out = new T.Vector3(foot.x / R / R, foot.y / H / H * .6, .6 * foot.z / R / R).normalize()
    return { tuft, foot, out, a, near: (1 + out.x) / 2 }
  }))
  moves.push(({ t, breath: b, strike: a, coil: c, recoil: h, sink }) => {
    const live = 1 - sink, puff = 1 + .05 * b + .3 * c - .42 * h - .4 * sink
    dome.scale.set(1 + .02 * b - .06 * c + .1 * h, puff, 1 + .1 * h)
    for (const { tuft, foot, out, a: round, near } of tufts) {
      tuft.position.copy(foot).multiply(dome.scale)
      // They bristle, and then all turn on the foe, but none so far that it would lie in the shell.
      way.copy(out).lerp(foe, a * (.3 + .6 * near))
      way.y += .07 * sin(t * 2.4 - round * 2) * live + .5 * c - .34 * h - .3 * sink
      way.addScaledVector(out, max(0, .4 - way.dot(out))).normalize()
      tuft.quaternion.setFromUnitVectors(right, way)
      tuft.scale.set(1 + .7 * a * near + .16 * c - .3 * h - .2 * sink, 1, 1)
    }
    // It stands forward, for the still pictures draw their ink over what is far behind.
    j.position.set(10 * a - 6 * c - 6 * h, .8 * b + 4 * a - 33 * sink, 36)
    j.rotation.set(.42 + .05 * b, 0, .04 * b - .34 * a + .24 * c + .3 * h - .3 * sink)
    j.scale.setScalar(1)
  })
}

// ---- cloak anemone: a soft spotted cloak drawn round itself, with its mouth and its fringe underneath. It throws threads -----

/** Where the cloak falls open on the shell, round it, and how far round the opening goes. */
const slit = .36 * PI, gap = .3 * PI
/** The cloak: `u` round it, from below by the front to above; `v` from the collar under its arms to the hem, that rolls out. */
function cloak(u: number, v: number): Sewn {
  const hang = min(v, .88), roll = max(0, v - .88) / .12 * 3.4 - 1.1
  const open = max(0, 1 - Math.abs(u - slit) / gap), s = hang * (1 - .46 * open)
  const girth = lerp(10.5, 23.4, ease(s, .04, .6)) - 6 * ease(s, .66, .9) + 2.3 * (cos(roll) - cos(1.1)), back = 2.3 * (sin(roll) + sin(1.1))
  const pleat = 1.7 * hang ** 3, x = cos(u), z = sin(u), keep = (1 - s) ** 2, mid = 2 * s * (1 - s), end = s * s
  return (m, to) => {
    const { t, breath: b, coil: c, recoil: h, sink } = m, { x: x0, y: y0 } = neck(m)
    const [x1, y1, x2, y2] = [4, -16, -25 - 8 * h, 1 + 4 * h]
    const dx = (1 - s) * (x1 - x0) + s * (x2 - x1), dy = (1 - s) * (y1 - y0) + s * (y2 - y1), d = Math.hypot(dx, dy)
    const r = girth + pleat * sin(8 * u - t * 1.7 * (1 - sink)) + (.5 * b + 2.4 * c + 1.4 * h) * sin(PI * min(1, s * 1.3)) - 4 * h * end, high = r * (x < 0 ? .86 : 1)
    return to.set(keep * x0 + mid * x1 + end * x2 - dy / d * high * x - dx / d * back, keep * y0 + mid * y1 + end * y2 + dx / d * high * x - dy / d * back, r * z * .9)
  }
}
const nape = new T.Vector3()
/** Where the collar is: it stretches at a foe, and is drawn down on the shell when it is struck. */
const neck = ({ breath: b, strike: a, coil: c, recoil: h, sink }: Motion) => nape.set(22 + 9 * a - 7 * c - 10 * h, 18 + .8 * b + 2 * a - 4 * c - 13 * h - 10 * sink, 0)

function cloakAnemone({ body: j, moves }: Rig) {
  const coat = p.paper, spot = blend(p.wine, p.lure, .3), trim = blend(p.pink, p.lure, .45), horn = blend(p.heat, p.rose, .4), seam = blend(horn, p.plum, .55), crust = blend(p.red, p.cream, .25)
  const shell = j.joint(-8, -7, -8), crab = j.joint(25, -18, 2), drape = j.joint(), crown = j.joint(), fine = j.detail ? 3 : 1
  // The shell of a whelk, a whorl on a whorl, its point up and behind.
  const whorls = [[0, 17, 19], [14, 11, 15.4], [24, 8.4, 11.4], [32, 6.4, 8], [38.6, 5, 5.2], [44, 5, 2.8]] as const
  whorls.forEach(([x, long, r], i) => {
    shell.oval(horn, x, 0, 0, long, r, r, 0, 0, blend(horn, p.rose, .5))
    const next = whorls[i + 1]
    if (!next) return
    // The line where the next whorl comes out of this one.
    let at = x
    while ((1 - ((at - x) / long) ** 2) * r * r > (1 - ((at - next[0]) / next[1]) ** 2) * next[2] ** 2) at += .1
    const wide = r * Math.sqrt(1 - ((at - x) / long) ** 2)
    shell.tube(seam, [-.1, .25, .5, .75, 1.1].map((k): Knot => [at + .5, wide * cos(k * PI), wide * sin(k * PI), 1.4 - .14 * i]), 0, undefined, 3)
  })
  shell.rotation.z = PI - .52
  // The crab that carries it looks out from under it.
  crab.oval(crust, -2, 0, 0, 9, 7, 7)
  for (const [x, y, z] of [[4, 5, 5], [1, 5.6, -2]] as const) {
    crab.tube(crust, [[x - 3, y - 5, z - 2, 2], [x + 2, y - 1, z, 1.8], [x + 5, y + 1, z, 1.8]], 0, undefined, 2)
    eye(crab, x + 6.4, y + 1.6, z + 1, 4, p.core)
  }
  const legs = [[6, -3, 6], [1, -5, 7], [-5, -6, 8]].map(([x, y, z]) => {
    const leg = crab.joint(x, y, z)
    leg.tube(crust, [[-2, 1, -2, 2.4], [5, 1, 0, 2.4], [9, -3, 0, 2], [11, -12, 0, .1]], 0, p.wine, 3)
    return leg
  })
  const threads = [0, 1, 2, 3, 4].map(i => {
    const thread = crown.joint(0, 0, 6 + 3 * (i % 2) + 1.2 * i), y = (i - 2) * 9
    thread.tube(i % 2 ? p.lure : spot, Array.from({ length: 7 }, (_, k): Knot => [6 + k * 8.4, y * (k / 6) + 3 * sin(k * 2 + i), 0, k < 6 ? 3.4 - .36 * k : .1]), 1, undefined, 6)
    return thread
  })
  // The flower of its arms, open to us and to the foe, about its mouth.
  const face = crown.joint()
  face.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(.5, .3, .8).normalize())
  face.oval(trim, 0, 0, -1, 12, 12, 5)
  face.oval(p.rose, 0, 0, 2.4, 8, 8, 3)
  face.oval(p.wine, 0, 0, 4.4, 4.6, 2.6, 2)
  const arms = Array.from({ length: 20 }, (_, i) => {
    const outer = i < 12, a = outer ? i * TAU / 12 : (i + .5) * TAU / 8, long = outer ? 23 + 2 * sin(i * 2.4) : 14, r = outer ? 9.6 : 8
    const arm = face.joint(cos(a) * r, sin(a) * r, outer ? 0 : 2), curl = 2 * sin(i * 1.9)
    arm.rotation.order = 'ZYX'
    arm.tube(outer ? blend(p.foam, p.pink, .5) : p.pink, [[-2, 0, 0, 2.8], [long * .35, curl, 0, 2.5], [long * .7, -curl, 0, 2], [long, curl, 0, .1]], 0, undefined, 4)
    return { arm, a, outer }
  })
  const dot = (angle: number, v: number, r: number): Patch => {
    const n = 9 * fine
    // Two rings and a middle, so that it bends with the cloth under it.
    const ring = (k: number) => Array.from({ length: n }, (_, i): XY => [angle * PI + k * r / 22 * cos(i * TAU / n), v + k * r / 58 * sin(i * TAU / n)])
    return {
      at: [...ring(1), ...ring(.55), [angle * PI, v]], proud: 1.1, color: spot,
      faces: Array.from({ length: n }, (_, i) => { const k = (i + 1) % n; return [i, k, n + k, i, n + k, n + i, n + i, n + k, 2 * n] }).flat(),
    }
  }
  const round = (u: number) => lerp(-.35, PI + .35, u)
  const redraw = cloth(drape, [
    ...wrap(coat, 0, 28 * fine, steps(0, .8, 6 * fine), [0, .1, .25, .45, .65, .8], .35),
    strip(trim, .8, 28 * fine, steps(.76, .88, 2 * fine), (u, v) => [round(u), v]),
    strip(trim, 0, 28 * fine, steps(.88, 1, 4 * fine), (u, v) => [round(u), v]),
    strip(trim, .9, 1 + fine, steps(.1, .8, 6 * fine), (u, v) => [slit + (u - .5) * .12, v]),
    dot(.6, .3, 4.4), dot(.82, .24, 3), dot(.72, .48, 5.4), dot(.92, .5, 3.4), dot(.84, .64, 4),
    dot(.24, .3, 3.2), dot(.2, .58, 3.4),
  ], cloak)
  moves.push(m => {
    const { t, breath: b, strike: a, coil: c, recoil: h, sink } = m, live = 1 - sink, shut = max(h, .6 * c)
    redraw(m)
    crown.position.copy(neck(m))
    // Struck, the crab goes in, and pulls the flower after it.
    crab.position.set(25 - 21 * shut + 9 * a, -18 + 7 * shut, 2 - 4 * shut)
    crab.scale.setScalar(1 - .4 * shut)
    legs.forEach((leg, i) => { leg.rotation.z = -.35 * i + .1 * sin(t * 1.6 + i * 2) * live + .3 * a - .6 * sink })
    face.scale.setScalar(1 + .12 * a - .42 * shut)
    for (const { arm, a: at, outer } of arms) {
      arm.rotation.z = at + .1 * sin(t * 1.9 - at * 2) * live
      arm.rotation.y = -(outer ? .2 : .75) - .12 * sin(t * 2.2 + at * 3) * live - .8 * shut + .15 * a + .3 * sink
      arm.scale.setScalar(1 - .5 * shut)
    }
    threads.forEach((thread, i) => {
      const out = ease(a, .06 * i, .6 + .08 * i)
      show(thread, out)
      thread.rotation.z = .3 * (1 - out)
    })
    j.position.set(4 - 4 * a - 4 * h, .6 * b - 33 * sink, 30)
    j.rotation.set(.1, -.1, .03 * b - .1 * a + .1 * c + .12 * h - .3 * sink)
    j.scale.setScalar(1)
  })
}

export const riders = {
  pilotfish: { home: 'blue', make: pilotfish },
  remora: { home: 'blue', make: remora },
  anglers_mate: { home: 'sparks', make: anglersMate },
  tongue_louse: { home: 'blue', make: tongueLouse },
  pearlfish: { home: 'sparks', make: pearlfish },
  fire_urchin: { home: 'bottom', make: fireUrchin },
  cloak_anemone: { home: 'bottom', make: cloakAnemone },
} satisfies Record<string, Made>
