// A copy of skin/pool/riders.ts as the artist left it, until those figures are on this branch (figures.ts beside).
// The small ones that ride on another of the pool. Keys are the cards' keys with an underscore for a hyphen.
import * as T from 'three'
import { p } from '../../../skin/palette.ts'
import type { Motion, Rig } from '../../../skin/poses.ts'
import { eye, type Joint, type Knot, type V, type XY } from '../../../skin/sculpt.ts'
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
    // The bands run on over the long low fins.
    for (const s of [-1, 1]) {
      const a = sail(from + (s < 0 ? 9 : 0)), b = sail(to + (s < 0 ? 9 : 0))
      if (b > 0) link.fin(color, [[.6, 0], [.6, s * (high[0]![3] + a - 1)], [to - from - .6, s * (high[1]![3] + b - 1)], [to - from - .6, 0]], 0, 1.4)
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
    const live = 1 - sink, tilt = .13 + .03 * b + .62 * c - .18 * a + .5 * h - .3 * sink
    const x = 24 + 24 * a - 12 * c - 8 * h, y = 4 + 10 * c + 4 * h
    head.position.set(x, y, 0)
    head.rotation.z = tilt
    // It bends like a bow, tail to chin, and lets itself go.
    lay(links, x, y, i => (cuts[i + 1]! - cuts[i]!) * (1 + .12 * a), u => tilt + (1.6 * c - 1.6 * h + .5 * sink) * u + .05 * sin(t * 5 - 3 * u) * live * u)
    links.forEach((link, i) => {
      link.rotation.y = (.1 + .3 * i / 6) * sin(t * 5 - i * .5) * live
      link.scale.x = 1 + .12 * a
    })
    tail.rotation.y = .45 * sin(t * 5 - 4.4) * live
    oar.rotation.z = .25 * sin(t * 3) * live - .4 * a + .8 * h
    wake.forEach((ring, i) => {
      const gone = ease(a, .08 + .12 * i, .5 + .1 * i)
      show(ring, gone)
      ring.position.set(-44 - 15 * i, -1 - 2 * i, 0)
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
  head.tube(dark, [[29, 1, 6, .4], [20, .4, 9.4, 2, 1.2], [6, 0, 10.6, 3.2, 1.4], [-6, 0, 9, 3.4, 1.4]])
  // Its own mouth is at the very front, and the wrong way up as well.
  head.tube(dark, [[35, 4, 2, .3], [29, 4.6, 5.4, 1], [23, 6.4, 6.6, .2]])
  eye(head, 15, 1.8, 9.8, 5.4, p.iris)
  const count = 15, step = 6.2
  const links = Array.from({ length: count }, (_, i) => {
    const link = j.joint(), from = -i * step, to = from - step
    const high = body(from, to, from, 1), [a, b] = [high[0]!, high[1]!]
    link.tube(belly, body(from + 1.8, to - 1.8, from, 2), 0, coat, 1)
    link.tube(dark, [[1, 0, a[4]! - .5, a[3] * .32, 1.2], [-step - 1, 0, b[4]! - .5, b[3] * .32, 1.2]], 0, undefined, 1)
    // A long low fin above and below, highest at its front.
    const web = (x: number) => 8.6 * ease(-x, 33, 45) * (1 - .8 * ease(-x, 46, 84))
    for (const s of [-1, 1]) {
      if (web(to) > .2) link.fin(dark, [[.6, 0], [.6, s * (a[3] + web(from) - 1)], [-step - .6, s * (b[3] + web(to) - 1)], [-step - .6, 0]], 0, 1.2)
    }
    return link
  })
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
  moves.push(({ t, breath: b, strike: a, coil: c, recoil: h, sink }) => {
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
  })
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
    const edge = (k: number) => 2.6 * ease(k, 0, 3) * (1 - k / count)
    link.fin(web, [[1.4, -a - edge(i)], [1.4, a + edge(i)], [-step - 1.4, b + edge(i + 1)], [-step - 1.4, -b - edge(i + 1)]], 0, .7)
    link.tube(clear, body(from + 1.4, from - step - 1.4, from, 1), 0, undefined, 1)
    // Through the skin: the dark of the water, the spine with its ribs, and the gut.
    if (i < 17) link.tube(inside, [[1.2, 0, deep * .74, a * .66, deep * .3], [-step - 1.2, 0, deep * .7, b * .66, deep * .3]], 0, undefined, 1)
    link.tube(bone, [[1, a * .1, deep, max(.5, a * .15), .8], [-step - 1, b * .1, deep * .96, max(.4, b * .15), .8]], 1, undefined, 1)
    if (i < 14) for (const s of [-1, 1]) link.tube(bone, [[-step * .3, a * .1, deep, .55], [-step * .3 - 3, a * .1 + s * a * .52, deep * .94, .3]], 1, undefined, 1)
    if (i > 0 && i < 6) link.oval(p.opal, -step / 2, -a * .44, deep * .86, step * .56, a * .3, 1.4, 0, 0, p.pearl)
    return link
  })
  const head = j.joint()
  head.tube(clear, plump([[-3, 0, 0, 8.6, 6.6], [4, .3, 0, 10, 7.8], [12, 0, 0, 9.2, 7.4], [18, -.8, 0, 5.6, 5.2], [20.6, -1.2, 0, .1]], 8), 0, web, 2)
  head.oval(p.red, 0, -3.4, 7, 3.4, 3, 1.4)
  head.tube(p.rose, [[19, -3.8, 3, .3], [14, -5.4, 5.6, 1], [10, -5.2, 7, .2]])
  eye(head, 10.4, 2.4, 6, 5.4, p.core)
  moves.push(({ t, breath: b, strike: a, coil: c, recoil: h, sink }) => {
    const live = 1 - sink, x = 18 - 26 * a + 4 * c, y = -22 + 2 * a, tilt = .05 + .04 * b - .1 * a + .1 * c + .3 * h - .3 * sink
    head.position.set(x, y, 0)
    head.rotation.z = tilt
    // At rest it lies back and arches over its own head, the tip feeling the way; the lash goes over the head and out.
    lay(links, x, y, () => -step * (1 + .1 * a), u => {
      const rest = -3.7 * ease(u, .04, 1) + .2 * sin(t * 2.1 - u * 5) * live * u, lash = -3.15 * ease(u, 0, .36) + .12 * sin(u * 8), thrown = -1.5 * ease(u, 0, .3) + .5 * sin(u * 9)
      return tilt * (1 - u) + lerp(lerp(rest, lash, a), thrown, h) - 1.7 * c * ease(u, .3, 1) + 1.4 * sink * u
    })
    for (const link of links) link.scale.x = 1 + .1 * a
    j.position.set(0, .8 * b - 33 * sink, 0)
    j.rotation.set(.05, -.16, -.3 * sink)
    j.scale.setScalar(1)
  })
}

// ---- fire urchin: a soft flat cushion, red and yellow, every short spine with a bright bulb. All of them turn on a foe ------

function fireUrchin({ body: j, moves }: Rig) {
  const red = p.red, deep = blend(p.red, p.wine, .5), gold = p.heat
  const R = 27, H = 13, dome = j.joint()
  dome.oval(red, 0, 0, 0, R, H, R, 0, 0, deep)
  const on = (a: number, up: number, out = 1): V => [cos(a) * cos(up) * R * out, sin(up) * H * out, sin(a) * cos(up) * R * out]
  // Five golden double rays from the crown.
  for (let k = 0; k < 5; k++) for (const s of [-1, 1]) {
    const a = .5 * PI + k * TAU / 5
    dome.tube(gold, [1.4, 1, .6, .2, -.2].map((up, i): Knot => [...on(a + s * (.12 + .1 * i / 4), up, 1.01), 1.5 + .4 * i, 1.2]), 0, undefined, 2)
  }
  dome.oval(gold, 0, H, 0, 5, 1.6, 5)
  dome.oval(deep, 0, H + 1, 0, 2.6, 1.2, 2.6)
  const count = 12, upright = new T.Vector3(0, 1, 0), turn = new T.Quaternion()
  const sectors = Array.from({ length: count }, (_, i) => {
    const a = i * TAU / count + .1, sector = j.joint()
    for (const [up, long, side] of [[-.3, 11, .1], [.1, 12, -.14], [.46, 10.6, .12], [.92, 9, 0]] as const) {
      if (up > .4 && i % 2 === (up > .8 ? 1 : 0)) continue
      const [x, y, z] = on(a + side, up, .96), n = new T.Vector3(x / R / R, y / H / H * .55, z / R / R).normalize()
      const at = (d: number): V => [x + n.x * d, y + n.y * d, z + n.z * d]
      sector.tube((i + Math.round(up * 4)) % 2 ? gold : deep, [[...at(0), 2.6], [...at(long * .55), 2.1], [...at(long), 1.5]], 0, undefined, 1)
      sector.oval(p.core, ...at(long + 1.2), 2.7, 2.7, 2.7, 0, 1)
    }
    // The angle from the foe's side, and the axis its spines rise about.
    return { sector, off: Math.atan2(sin(a), cos(a)), hinge: new T.Vector3(-sin(a), 0, cos(a)) }
  })
  moves.push(({ t, breath: b, strike: a, coil: c, recoil: h, sink }) => {
    const live = 1 - sink, puff = 1 + .05 * b + .35 * c - .5 * h - .5 * sink
    dome.scale.set(1 + .02 * b - .06 * c + .14 * h, puff, 1 + .14 * h)
    for (const { sector, off, hinge } of sectors) {
      // Those nearest the foe reach out, and the rest crowd after them.
      const near = (1 + cos(off)) / 2, ripple = sin(t * 2.4 - off * 2) * live
      sector.quaternion.setFromAxisAngle(hinge, .12 * ripple + .45 * c + .2 * h - .2 * sink).premultiply(turn.setFromAxisAngle(upright, off * .42 * a))
      sector.scale.set(1 + .6 * a * near - .16 * h, puff, 1 - .16 * h)
    }
    // It stands forward, for the still pictures draw their ink over what is far behind.
    j.position.set(10 * a - 6 * c - 6 * h, .8 * b + 4 * a - 33 * sink, 36)
    j.rotation.set(.5 + .06 * b, 0, .05 * b - .42 * a + .3 * c + .3 * h - .3 * sink)
    j.scale.setScalar(1)
  })
}

// ---- cloak anemone: a soft spotted cloak drawn round itself, with its mouth and its fringe underneath. It throws threads -----

/** A piece of cloth: its points in the cloth's own measure (first those of its border's start), how far it lies over it, and its colour. */
type Patch = { readonly at: readonly XY[], readonly faces: readonly number[], readonly proud: number, readonly color: string }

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

/**
 * Cloth that lives: every patch lies on the one surface that `sew` gives, and is laid again where that is now in each frame,
 * so that a wave runs through it and through what is painted on it.
 */
function cloth(j: Joint, patches: readonly Patch[], sew: (u: number, v: number) => Sewn) {
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), e = .012
  const pieces = patches.map(({ at, faces, proud, color }) => {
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
    j.paint(g, color)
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

/** How far the body under the cloak stands out from its middle, and how much the skirt adds, at `v` of the way down. */
const stout = (v: number) => 26 * sin(min(1, 1.35 * v) * PI / 2) ** .85
const skirt = (v: number) => ease(v, .42, .9)
/** Where the cloak's edge crosses its front, from the shoulder down. */
const edge = (v: number) => PI * (.3 + .36 * v ** .8)
/** The cloak: `u` the angle round it, from the foe's side by the front to the back; `v` from the crown to the hem, that rolls under. */
function cloak(u: number, v: number): Sewn {
  const hang = min(v, .88), roll = max(0, v - .88) / .12 * 2.7, low = hang * hang, x = cos(u), z = sin(u)
  const back = low * max(0, -x) ** 2, front = low * max(0, x) ** 2, lap = 2.6 * (1 - ease(u, edge(hang) - .02, edge(hang) + .24)) * ease(hang, 0, .3)
  const girth = stout(hang) + lap + 1.8 * (sin(roll) - 1 + cos(roll)), top = 21 - 1.8 * (sin(roll) + 1 - cos(roll))
  const wide = skirt(hang), pleat = 4.4 * hang ** 2.4, lift = 2.4 * hang ** 3, fall = hang ** 1.5
  return ({ t, breath: b, strike: a, coil: c, recoil: h, sink }, to) => {
    // Struck, it draws itself shut, and its pleats wind round it.
    const shut = max(h, .7 * c), wave = 8 * (u + 1.3 * shut * low) - t * 1.7 * (1 - sink)
    const r = girth + (14 + 1.2 * b + 7 * a - 20 * shut + 6 * sink) * wide + pleat * sin(wave)
    return to.set(r * x * 1.1 - 13 * back * (1 - shut), top - (36 - 9 * sink + 5 * shut) * fall + lift * sin(wave + 1.3) + 10 * back * (1 - shut) + 13 * front * a, r * z * .78)
  }
}

function cloakAnemone({ body: j, moves }: Rig) {
  const coat = p.paper, spot = blend(p.wine, p.lure, .3), trim = blend(p.pink, p.lure, .45)
  const mouth = j.joint(0, -9), drape = j.joint(), fine = j.detail ? 3 : 1
  const threads = [0, 1, 2, 3, 4].map(i => {
    const thread = j.joint(18, -12, 4), y = (i - 2) * 9
    thread.tube(i % 2 ? p.lure : spot, Array.from({ length: 7 }, (_, k): Knot => [k * 8.4, y * (k / 6) + 3 * sin(k * 2 + i), 0, 2.4 - .32 * k]), 1, undefined, 6)
    return thread
  })
  // Underneath, the mouth in its fringe of fine tentacles.
  mouth.oval(p.rose, 0, 1, -3, 24, 6, 9)
  const fringe = Array.from({ length: 19 }, (_, i) => {
    const u = i / 9 - 1, near = i % 2 === 0, one = mouth.joint(u * 27, -1 + 3 * u * u, near ? 8 : 0), long = 25 + 4 * sin(i * 2.4) - 8 * u * u, curl = 3 * sin(i * 1.9)
    one.tube(near ? blend(p.foam, p.pink, .3) : p.pink, [[0, 3, 0, 2.2], [u * 3 + curl * .6, -long * .3, 0, 2], [u * 7 - curl * .5, -long * .65, 0, 1.6], [u * 15 + curl, -long, 0, .4]], 0, undefined, 4)
    return { one, u }
  })
  const rows = (from: number, to: number, n: number) => Array.from({ length: n + 1 }, (_, i) => lerp(from, to, i / n))
  const round = (u: number) => lerp(-.3, PI + .3, u)
  const dot = (angle: number, v: number, r: number): Patch => {
    const n = 9 * fine, wide = r / (stout(v) + 14 * skirt(v))
    // Two rings and a middle, so that it bends with the cloth under it.
    const ring = (k: number) => Array.from({ length: n }, (_, i): XY => [angle * PI + k * wide * cos(i * TAU / n), v + k * r / 36 * sin(i * TAU / n)])
    return {
      at: [...ring(1), ...ring(.55), [angle * PI, v]], proud: 1.1, color: spot,
      faces: Array.from({ length: n }, (_, i) => { const k = (i + 1) % n; return [i, k, n + k, i, n + k, n + i, n + i, n + k, 2 * n] }).flat(),
    }
  }
  // The far side closes it for the ink round it. The flat drawing leaves out a piece whose first corner is not its first point.
  const far = strip(coat, 0, 10 * fine, [0, .1, .25, .45, .65, .88], (u, v) => [lerp(PI + .3, TAU - .3, u), v])
  const redraw = cloth(drape, [
    { ...far, faces: [...far.faces.slice(1, 3), far.faces[0]!, ...far.faces.slice(3)] },
    strip(coat, 0, 28 * fine, [...rows(0, .84, 6 * fine), .88], (u, v) => [round(u), v]),
    strip(trim, 0, 28 * fine, rows(.86, 1, 3 * fine), (u, v) => [round(u), v]),
    strip(trim, .9, 1 + fine, rows(.1, .88, 6 * fine), (u, v) => [edge(v) + (.5 - u) * -.11, v]),
    // None lies on the edge.
    dot(.66, .26, 5), dot(.82, .42, 3.8), dot(.66, .54, 5.2), dot(.84, .67, 4.2), dot(.68, .78, 3), dot(.96, .72, 3.6),
    dot(.3, .3, 3.4), dot(.2, .5, 4.8), dot(.37, .57, 4.2), dot(.07, .7, 3.4), dot(.25, .75, 4.6), dot(.47, .79, 2.8),
  ], cloak)
  moves.push(m => {
    const { t, breath: b, strike: a, coil: c, recoil: h, sink } = m, live = 1 - sink, shut = max(h, .7 * c)
    redraw(m)
    mouth.scale.set(1 - .5 * shut, 1 + .05 * b - .6 * shut + .2 * a, 1)
    mouth.rotation.z = .12 * a
    for (const { one, u } of fringe) one.rotation.z = .14 * sin(t * 2.2 - u * 4) * live + .2 * u * a
    threads.forEach((thread, i) => {
      const out = ease(a, .06 * i, .6 + .08 * i)
      show(thread, out)
      thread.rotation.z = .1 + .3 * (1 - out)
    })
    j.position.set(4 - 10 * a - 4 * h, 6 + .6 * b - 33 * sink, 30)
    j.rotation.set(.1, -.1, .03 * b + .16 * a + .12 * h - .3 * sink)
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
