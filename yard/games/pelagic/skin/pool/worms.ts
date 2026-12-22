// Worms, stars and cucumbers of the pool. Keys are the cards' keys with an underscore for a hyphen.
import * as T from 'three'
import { p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import type { Joint, Knot, V, XY } from '../sculpt.ts'
import type { Made } from './make.ts'

const { sin, cos, PI, abs, max } = Math
const { lerp, smoothstep: ease } = T.MathUtils
/** A shade between two of the palette's colours. */
const blend = (a: string, b: string, t: number) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString()

// ---- bomber worm: Swima, seen from above, rowing with fans of bristles; the eight sacs at its neck fly at a foe ----------

function bomberWorm({ body: j, moves }: Rig) {
  const flesh = blend(p.pink, p.cream, .3), gold = blend(p.cream, p.lemon, .3)
  const count = 7
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1), r = 8.4 - 5.4 * u ** 1.3
    const part = j.joint()
    part.oval(flesh, 0, 0, 0, 9.6 - 2.4 * u, r, r, 0, 0, p.opal)
    part.oval(p.rose, 0, r * .1, r * .72, 6.2 - 2 * u, r * .4, r * .34)
    const long = 13 + 18 * sin(PI * (.18 + .68 * u))
    const fans = [-1, 1].map(s => {
      const fan = part.joint(0, s * r * .6, 0)
      fan.fin(p.rose, [[4.4, 0], [3.6, s * long * .36], [-1, s * long * .5], [-5, s * long * .36], [-4.6, 0]], 0, 1.8)
      for (let k = 0; k < 3; k++) {
        const x = 2.2 - k * 2.1, a = -.04 + k * .13, len = long * (1 - .08 * k)
        fan.tube(k % 2 ? gold : p.paper, [[x, s * 2, .6, 1.6], [x - sin(a) * len * .6, s * cos(a) * len * .6, 1, 1.9],
          [x - sin(a + .14) * len, s * cos(a + .14) * len, .4, .3]], 0, undefined, 2)
      }
      return { fan, s }
    })
    moves.push(({ t, strike: a, coil: c, recoil: h, sink }) => {
      const still = 1 - sink, swing = (2 + 4.6 * u) * (1 + .4 * c + .8 * h)
      const wave = (x: number) => swing * sin(x * 1.15 - 2.4 * t - .9)
      part.position.set(15 - i * (12.2 - 3.4 * c + 1.2 * a - 2 * h), wave(i) * still - 7 * sink * u * u, 0)
      part.rotation.z = .085 * (wave(i - .5) - wave(i + .5)) * still
      for (const { fan, s } of fans) {
        // Every pair rows a little after the pair before it.
        fan.rotation.z = s * (.16 + .3 * sin(t * 4.2 - i * .95) * still - .56 * c + .6 * a + .6 * h + .5 * sink)
        fan.scale.y = 1 - .25 * h
      }
    })
  }
  const head = j.joint(27, 0, 0)
  head.oval(flesh, 0, 0, 0, 10.5, 8, 7.6, 0, 0, p.opal)
  for (const s of [-1, 1]) {
    // Two thick feelers that curl away from each other.
    const palp = head.joint(6, s * 3.6, 2)
    palp.tube(p.rose, [[0, 0, 0, 3.3], [7, s * 1.4, 1, 3.1], [13, s * 4.4, 2, 2.5], [15.4, s * 9, 2, 1.8], [12.4, s * 11.6, 2, .5]], 0, p.pink)
    moves.push(({ t, strike: a, recoil: h }) => { palp.rotation.z = s * (.1 * sin(t * 2.3 + s) + .35 * a - .3 * h) })
  }
  const spots: [number, number][] = [[15, 19.5], [23, 27.5], [30.5, 19], [38, 26.5]]
  // Every sac hangs on a stalk of its own from the neck; what is left when it flies is a stub.
  const stalks = [-1, 1].map(s => {
    const bunch = j.joint(24, s * 4, 3)
    spots.forEach(([x, y], i) => bunch.tube(p.pink, [[(i - 1.5) * 2.4, 0, 0, 2.2], [(x - 24) * .5 + (i - 1.5), s * (y - 4) * .55, 1, 1.5], [x - 24, s * (y - 4), 1, 1.7]], 0, p.rose, 3))
    return bunch
  })
  spots.forEach(([x, y], i) => {
    for (const s of [-1, 1]) {
      const sac = j.joint()
      sac.oval(p.mat, 0, 0, 0, 6, 5.6, 5.6, .2, 1)
      sac.oval(p.light, .5, .6, 4.1, 4.5, 4.1, 2.4, .2, 1)
      sac.oval(p.core, 1.1, 1.5, 6, 2.4, 1.9, 1.2, .2, 1)
      if (i === spots.length - 1) {
        // The foremost sac bursts into light where it lands.
        const burst = sac.joint()
        for (let k = 0; k < 9; k++) {
          const a = k * PI * 2 / 9 + .2, r = k % 2 ? 15 : 11
          burst.tube(k % 2 ? p.glow : p.light, [[cos(a) * 5, sin(a) * 5, 0, 1.6], [cos(a) * r, sin(a) * r, 0, .1]], 1, undefined, 1)
        }
        moves.push(({ strike: a }) => burst.scale.setScalar(max(.001, ease(a, .45, .9))))
      }
      moves.push(({ t, breath: b, strike: a, coil: c, recoil: h, sink }) => {
        const go = ease(a, .05 * i, .75 + .05 * i)
        sac.position.set(x + go * (43 + 8 * i) - 5 * c - 3 * h, s * (y + .8 * sin(t * 2 + i) + go * (3 - 5 * (i % 2)) - 3 * c + 2 * h) - 8 * sink, 5 + 4 * go)
        sac.scale.setScalar(1 + .05 * b + .3 * go + .12 * c - .2 * h)
      })
    }
  })
  moves.push(({ strike: a, coil: c, recoil: h }) => {
    for (const bunch of stalks) bunch.scale.set(1, 1 - .5 * ease(a, 0, .5) - .16 * c - .1 * h, 1)
    // It throws and backs away in one stroke.
    j.position.x -= 26 * a
    j.rotation.z += .1 + .1 * a - .24 * h
    j.rotation.x = .1 - .5 * h
    j.scale.setScalar(1)
  })
}

// ---- bone worm: Osedax, four red plumes on a stalk, its roots in a whale's bone -------------------------------------------

/** A feather that rises from its joint and curls over by `curl` at the tip. */
function plume(j: Joint, length: number, curl: number, color: string, barbs: number, width = .25, lean = 0, root: V = [0, 0, 0]) {
  const line: V[] = [root], turn: number[] = [lean]
  for (let i = 1; i <= 24; i++) {
    const u = i / 24, a = lean + curl * u * u, [x, y] = line[i - 1]!
    line.push([x + sin(a) * length / 24, y + cos(a) * length / 24, root[2] + 4 * sin(PI * u)])
    turn.push(a)
  }
  for (let i = 0; i < barbs; i++) {
    const u = .16 + .84 * i / (barbs - 1), n = Math.round(u * 24), [x, y, z] = line[n]!
    const len = length * width * sin(PI * (.2 + .68 * u)) ** .7
    for (const s of [-1, 1]) {
      const a = turn[n]! + s * .95, b = a - s * .45
      j.tube(color, [[x, y, z, 1.6], [x + sin(a) * len * .55, y + cos(a) * len * .55, z + 1, 1.5],
        [x + sin(b) * len, y + cos(b) * len, z, .2]], 0, blend(color, p.pink, .4), 2)
    }
  }
  j.tube(blend(color, p.pink, .55), [0, 5, 10, 15, 20, 24].map((n): Knot => [...line[n]!, 2.7 - .09 * n]))
}

function boneWorm({ body: j, moves }: Rig) {
  const bone = p.cream, pit = blend(p.rose, p.cream, .35)
  j.tube(bone, [[-44, -30, 0, 6], [-37, -29, 0, 9.5], [-24, -28, 0, 8], [0, -28, 0, 7.4], [24, -29, 0, 8], [37, -30, 0, 9.5], [44, -31, 0, 6]], 0, p.belly)
  for (const s of [-1, 1]) {
    j.oval(bone, s * 44, -22 - s, 2, 9.5, 8.6, 9, 0, 0, p.belly)
    j.oval(bone, s * 44, -36 - s, 2, 9, 8.2, 9, 0, 0, p.belly)
  }
  for (const [x, y, r] of [[-37, -27, 2.4], [-30, -33, 1.6], [34, -27, 2], [29, -34, 1.4], [40, -34, 1.6]] as const) {
    j.oval(pit, x, y, 8.6, r, r * .8, .8)
  }
  // The roots go down into the bone: each fork leaves from inside the root before it, and each end sinks out of sight.
  const deep = (y: number) => 1.6 + Math.sqrt(max(0, 7.4 ** 2 - (y + 28.4) ** 2)) * .92
  for (const [from, path] of [[3, [[-17, -21], [-23, -24.4], [-29, -26.4], [-36, -26], [-41, -28]]], [2.8, [[-15, -21], [-16.6, -27], [-21, -31.6], [-28, -33.4]]],
    [3.2, [[-12, -21], [-6, -25], [2, -28.6], [12, -30], [23, -29], [31, -31]]], [2.2, [[-7, -24.4], [2, -24.6], [11, -23.8], [21, -25.4]]],
    [2, [[4, -29], [9, -32.4], [17, -34]]], [1.7, [[-20, -30.8], [-19, -33.4], [-14, -35]]]] as const) {
    const end = path.length - 1
    j.tube(p.red, path.map(([x, y], i): Knot => [x, y, deep(y) - (i === end ? 2.4 : 0), from * (1 - i / end) ** .8]), 0, undefined, 6)
  }
  const worm = (x: number, y: number, z: number, size: number, lag: number, fronds: number) => {
    const root = j.joint(x, y, z), mid = root.joint(0, 9), crown = mid.joint(0, 9)
    const trunk = blend(p.pink, p.red, .12)
    root.oval(p.red, 0, -1, 0, 8.5, 4.6, 6.5)
    root.tube(trunk, [[0, -4, 0, 6.6], [0, 3, 0, 5.6], [0, 9, 0, 5.4]], 0, p.pearl)
    mid.oval(trunk, 0, 0, 0, 5.2, 5.2, 5.2, 0, 0, p.pearl)
    mid.tube(trunk, [[0, 0, 0, 5.2], [0, 4, 0, 5.1], [0, 9, 0, 6]], 0, p.pearl)
    crown.oval(p.pink, 0, .5, 0, 6.6, 4.6, 6)
    const leaves = Array.from({ length: fronds }, (_, i) => {
      const at = i / (fronds - 1) * 2 - 1, back = i % 2 === 1
      const leaf = crown.joint(at * 3.6, 1, back ? -4 : 4)
      plume(leaf, back ? 59 : 55, (at || .3) * (back ? 2.5 : 3.1), back ? blend(p.red, p.wine, .35) : p.red, 11)
      return { leaf, at }
    })
    moves.push(({ t, breath: b, strike: a, coil: c, recoil: h, sink }) => {
      const sway = .06 * sin(t * 1.5 + lag) * (1 - sink)
      root.rotation.z = -.3 + sway + .3 * c - .34 * a + .1 * h - .5 * sink
      mid.rotation.z = -.08 + sway * 1.4 + .34 * c - .5 * a + .3 * h - .8 * sink
      crown.rotation.z = -.1 + sway * 1.6 + .2 * c - .3 * a - .8 * sink
      // Struck, it shuts and is gone into the bone; striking, it is a brush at the end of a whip.
      root.scale.set(size * (1 - .1 * h), size * (1 + .5 * a - .1 * c - .56 * h), size)
      for (const { leaf, at } of leaves) {
        const shut = .9 * a + h - .3 * c
        leaf.rotation.z = -at * (.2 + .06 * b - .3 * c) + at * .62 * shut + .05 * sin(t * 2.4 + at * 3 + lag) * (1 - sink) - .4 * sink * at
        leaf.scale.set(1 - .62 * max(0, shut), 1 + .1 * a - .3 * h, 1)
      }
    })
  }
  worm(-15, -20, 0, 1, 0, 4)
  moves.push(({ breath: b, strike: a, recoil: h, sink }) => {
    j.position.set(5 * a - 6 * h, .6 * b - 33 * sink, 0)
    j.rotation.set(.14, -.2 + .02 * b, .015 * b - .05 * a + .13 * h - .5 * sink)
    j.scale.setScalar(1)
  })
}

// ---- ventworm: Alvinella, a grey fleece on its back, red gills, and a tube too hot for anyone else -------------------------

function ventWorm({ body: j, moves }: Rig) {
  const slope = .4, mouth: XY = [-10, -8], wall = blend(p.cream, p.rose, .22)
  const tube = j.joint(...mouth)
  tube.rotation.z = slope
  const rings: Knot[] = [[-52, 0, 0, 12]]
  for (let i = 0; i < 8; i++) rings.push([-50 + i * 6.2, 0, 0, 15.6], [-46.6 + i * 6.2, 0, 0, 13.8])
  tube.tube(wall, [...rings, [-1, 0, 0, 17.4], [1.6, 0, 0, 17.8], [2.4, 0, 0, 15.6]], 0, p.dusk, 2)
  tube.oval(p.plum, 1.4, 0, 0, 1.4, 15.8, 15.8)
  const rim = Array.from({ length: 13 }, (_, i): Knot => [2.6, 14.8 * cos(i * PI / 6), 14.8 * sin(i * PI / 6), 1.5])
  tube.tube(p.heat, rim, 1, undefined, 2)
  for (const [x, y, z, r] of [[-46, -12, 6, 11], [-30, -15, 8, 7], [-53, 2, 2, 9]] as const) {
    tube.oval(p.dusk, x, y, z, r * 1.35, r * .9, r, -.35, 0, p.plum)
  }
  const count = 10, back = [p.lilac, p.pearl, blend(p.lilac, p.dusk, .45), p.opal]
  const parts = Array.from({ length: count }, (_, i) => {
    const part = j.joint(), r = 10.6 - i * .2
    part.oval(p.rose, 0, 0, 0, 6.6, r, r, 0, 0, p.pink)
    part.tube(p.pink, [[1, -r * .5, 8, 2.4], [0, -r - 2, 9, 1.9], [-2, -r - 6, 9, .3]], 0, undefined, 2)
    // The fleece stands up along the back and hangs over the shoulder.
    const hairs = j.detail ? 14 : 8
    for (let k = 0; k < hairs; k++) {
      const a = -.6 + 2 * k / (hairs - 1), x = 4 - 7 * ((k * 5 + i * 3) % 7) / 7, len = 11 + 4 * sin(k * 2.6 + i * 1.7)
      part.tube(back[(k + i) % 4]!, [[x, r * .8 * cos(a), r * .8 * sin(a), 2.1], [x - 5, (r + len * .6) * cos(a), (r + len * .5) * sin(a), 1.8],
        [x - 13, (r + len * .9) * cos(a) - 6 * sin(a), (r + len * .5) * sin(a), .1]], 0, undefined, 2)
    }
    return part
  })
  const head = j.joint(), above = head.joint(1, 5, 0), below = head.joint(1, -5, 0)
  head.oval(p.pink, 2, 0, 0, 9.5, 9, 9, 0, 0, p.pearl)
  for (let i = 0; i < 5; i++) {
    const y = 5 - i * 2.6
    head.tube(p.pink, [[8, y * .8, 5, 1.7], [14, y * 1.4, 7, 1.5], [18 - abs(i - 2), y * 2 - 1, 7, .3]], 0, p.pearl, 2)
  }
  // Four gills stand round the head like a crown and curl back from it.
  plume(above, 33, -1.5, blend(p.red, p.wine, .3), 8, .27, .5, [-2, 0, -4])
  plume(above, 32, -1.4, p.red, 8, .27, -.15, [-3, -1, 5])
  plume(below, 27, 1.4, blend(p.red, p.wine, .3), 7, .27, PI - .45, [-2, 0, 0])
  plume(below, 25, 1.3, p.red, 7, .27, PI + .2, [-3, 1, 7])
  moves.push(({ t, breath: b, strike: a, coil: c, recoil: h, sink }) => {
    // It shoots out of the tube as straight as a spear with its gills laid back, and is back in it at a touch.
    const slide = -23 + 1.4 * b + 25 * a - 19 * c - 42 * h, step = 8.4 + 3.4 * a - .8 * c
    const straight = ease(a, 0, .75), bend = (-.98 + .1 * b - .2 * c) * (1 - straight) - 1.2 * sink, arch = .35 - .25 * straight
    let x = mouth[0], y = mouth[1], at = 0
    const put = (joint: Joint, s: number) => {
      if (s <= 0) {
        const in_ = max(s, -42)
        joint.position.set(mouth[0] + cos(slope) * in_, mouth[1] + sin(slope) * in_, 0)
        joint.rotation.z = slope
        return
      }
      const angle = (u: number) => slope + arch * sin(PI * u / 62) + bend * u / 58 + .07 * sin(u * .09 - t * 2.1) * (1 - sink) * (1 - .7 * straight)
      for (let n = 0; n < 4; n++) {
        const d = (s - at) / 4, m = angle(at + d * (n + .5))
        x += cos(m) * d
        y += sin(m) * d
      }
      at = s
      joint.position.set(x, y, 0)
      joint.rotation.z = angle(s)
    }
    parts.forEach((part, i) => {
      const s = slide + i * step
      put(part, s)
      const free = ease(s, -7, 7)
      part.scale.setScalar(.56 + .44 * free)
      part.scale.x *= 1 + .3 * a
      part.scale.y *= 1 - .14 * a
      part.position.z = -14 * (1 - free)
    })
    put(head, slide + (count - .1) * step)
    above.rotation.z = .07 * sin(t * 2) + .3 * c + .5 * straight + .55 * h
    below.rotation.z = -.07 * sin(t * 2 + 1) - .3 * c - .14 * straight - .55 * h
    for (const gills of [above, below]) gills.scale.set(1 + .4 * straight, 1 - .12 * straight, 1)
    j.position.set(4 * a - 7 * h, .5 * b - 33 * sink, 0)
    j.rotation.set(.1, -.38 + .02 * b, .01 * b - .3 * straight + .1 * h - .4 * sink)
    j.scale.setScalar(1)
  })
}

// ---- swimming cucumber: Enypniastes, a long clear body with its gut in plain sight, and a webbed hood to row with ----------

/** A web between ribs that stand round the joint's x axis, each at its angle from straight up; `at` gives the length and reach of one. */
function veil(j: Joint, angles: readonly number[], at: (angle: number) => readonly [ahead: number, out: number], base: number, colors: { web: string, lining: string, rib: string }) {
  const point = (angle: number, u: number): V => {
    const [ahead, out] = at(angle), r = base + (out - base) * u
    return [ahead * u ** 1.7, r * cos(angle), r * sin(angle)]
  }
  const rows = j.detail ? 14 : 5, cols = j.detail ? 8 : 4
  for (let i = 1; i < angles.length; i++) {
    const a = angles[i - 1]!, b = angles[i]!, points: number[] = [], indices: number[] = []
    for (let row = 0; row <= rows; row++) for (let col = 0; col <= cols; col++) {
      const w = col / cols, hang = sin(PI * w)
      points.push(...point(lerp(a, b, w), row / rows * (.95 - .15 * hang)))
      const n = points.length / 3 - 1, prev = n - cols - 1
      if (col && row) indices.push(prev - 1, prev, n, prev - 1, n, n - 1)
    }
    for (const inside of [false, true]) {
      const web = new T.BufferGeometry()
      web.setAttribute('position', new T.Float32BufferAttribute(points, 3))
      web.setIndex(inside ? indices.toReversed() : indices)
      web.computeVertexNormals()
      j.paint(web, inside ? colors.lining : colors.web)
    }
  }
  for (const a of angles) {
    j.tube(colors.rib, [0, .35, .7, 1].map((u): Knot => [...point(a, u), 2.1 - 1.1 * u]), 0, undefined, 3)
    j.oval(p.pink, ...point(a, 1), 1.5)
  }
}

/** How thick a body of revolution is at x. */
function girth(body: readonly Knot[], x: number) {
  const i = Math.min(body.length - 2, max(0, body.findIndex(k => k[0] > x) - 1)), a = body[i]!, b = body[i + 1]!
  return lerp(a[3], b[3], (x - a[0]) / (b[0] - a[0]))
}

/** A band that lies in the skin of a body of revolution: it takes the body's own light, so it is seen through the skin and not on it. */
function inlay(j: Joint, body: readonly Knot[], color: string, path: readonly [x: number, y: number, half: number][], lift = .4) {
  const line = new T.CatmullRomCurve3(path.map(k => new T.Vector3(...k)))
  const rows = (path.length - 1) * (j.detail ? 8 : 3), cols = j.detail ? 8 : 4
  const points: number[] = [], normals: number[] = [], indices: number[] = []
  for (let row = 0; row <= rows; row++) {
    const at = line.getPoint(row / rows), way = line.getTangent(row / rows).setZ(0).normalize()
    for (let col = 0; col <= cols; col++) {
      const w = (1 - 2 * col / cols) * at.z, x = at.x - way.y * w, r = girth(body, x) + lift, y = T.MathUtils.clamp(at.y + way.x * w, -.96 * r, .96 * r)
      const z = Math.sqrt(r * r - y * y), n = new T.Vector3((girth(body, x - 3) - girth(body, x + 3)) / 6 * r, y, z).normalize()
      points.push(x, y, z)
      normals.push(n.x, n.y, n.z)
      const m = points.length / 3 - 1, prev = m - cols - 1
      if (col && row) indices.push(prev - 1, prev, m, prev - 1, m, m - 1)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  g.setIndex(indices)
  j.paint(g, color)
}

function swimmingCucumber({ body: j, moves }: Rig) {
  const flesh = blend(p.red, p.pink, .2), clear = blend(p.red, p.pink, .62), gut = blend(p.wine, p.plum, .35)
  const trunk = j.joint()
  const body: Knot[] = [[-49, 0, 0, 2], [-46, 0, 0, 7.5], [-37, 0, 0, 13], [-22, 0, 0, 16.6], [-4, 0, 0, 17.4], [12, 0, 0, 16], [24, 0, 0, 12.6], [32, 0, 0, 8]]
  trunk.tube(flesh, body, 0, blend(flesh, p.wine, .35))
  // The skin is clear along the flank, and the gut runs down it, back and down again.
  inlay(trunk, body, clear, [[-46, 0, .3], [-42, 0, 5.4], [-34, 0, 9], [-20, 0, 12], [-2, 0, 12.8], [11, 0, 11.4], [20, 0, 8.4], [25, 0, 4], [27, 0, .3]], .3)
  const loop: [number, number, number][] = [[24, 2, .1], [15, 7, 2], [3, 8.6, 2.8], [-10, 9, 2.2], [-23, 7.6, 2.8], [-33, 4.6, 2.3], [-36, .4, 2.5], [-31, -2.6, 2.3], [-20, -1.4, 2.8],
    [-7, .6, 2.2], [5, 1, 2.7], [12, -1.8, 2.2], [11, -6, 2.4], [2, -8.4, 2.7], [-11, -9, 2.1], [-23, -8.6, 2.4], [-34, -6.6, .1]]
  inlay(trunk, body, gut, loop, .7)
  inlay(trunk, body, blend(gut, p.pink, .17), loop.map(([x, y, half]) => [x, y + .5, half * .4]), .9)
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) {
    const x = -34 + i * 8, r = 12.4 + 3.6 * sin(PI * (i + 1) / 8)
    trunk.tube(flesh, [[x, -r * .7, s * 6.4, 2.6], [x - .6, -r - 3, s * 8, 2.1], [x - 1, -r - 6.4, s * 8.4, 1.5]], 0, p.pink, 2)
    trunk.oval(p.pink, x - 1, -r - 6.8, s * 8.4, 2, 1.7, 2)
  }
  const lips = trunk.joint(30, 0, 0)
  lips.oval(p.plum, 1, 0, 0, 2.4, 6.4, 6.4)
  for (let i = 0; i < 10; i++) {
    const a = i * PI / 5 + .2, y = cos(a), z = sin(a)
    lips.tube(p.pink, [[-1, y * 6.6, z * 6.6, 2.2], [3.4, y * 8.6, z * 8.6, 2], [6, y * 9.6, z * 9.6, 1.8]], 0, undefined, 2)
    lips.oval(p.cream, 7, y * 9.9, z * 9.9, 2.8, 2.6, 2.6)
  }
  const colors = { web: blend(p.red, p.wine, .3), lining: blend(p.red, p.wine, .15), rib: blend(p.red, p.pink, .45) }
  const hood = trunk.joint(15, 0, 0), tail = trunk.joint(-37, 0, 0)
  veil(hood, Array.from({ length: 8 }, (_, i) => (i - 5) * .36), a => [13, 38 - 9 * (1 - cos(a))], 12, colors)
  veil(tail, Array.from({ length: 5 }, (_, i) => PI + (i - 3.3) * .46), () => [-11, 21], 7, colors)
  // Hurt, it sheds its glowing skin at the one that touched it.
  const sparks = Array.from({ length: 11 }, (_, i) => {
    const x = -32 + i * 5.6, a = .5 + 1.3 * ((i * 7) % 11) / 11, flake = trunk.joint()
    flake.oval(i % 3 ? p.glow : p.core, 0, 0, 0, 2.6 + i % 3, 2 + i % 2, 1.2, i, 1)
    return { flake, x, a }
  })
  moves.push(({ t, breath: b, strike: a, coil: c, recoil: h, sink }) => {
    // It throws the hood out ahead of its mouth like a net, and its body follows it.
    const live = 1 - sink, row = sin(t * 2.2) * live
    hood.scale.x = 1 + .4 * row - 1.7 * c + 1.9 * a - 2.2 * h - .6 * sink
    hood.scale.y = hood.scale.z = 1 - .05 * row - .12 * c + .34 * a - .3 * h - .24 * sink
    tail.scale.x = 1 - .24 * row + .3 * c + .5 * a
    tail.scale.y = tail.scale.z = 1 + .08 * row + .1 * c - .3 * a - .3 * h
    lips.scale.x = 1 + .1 * sin(t * 3) * live + .5 * a - .6 * h
    lips.scale.y = lips.scale.z = 1 + .06 * b + .12 * a - .36 * h
    trunk.scale.set(1 + .03 * row + .14 * a - .12 * c - .16 * h, 1 - .02 * row - .1 * a + .1 * c + .08 * h, 1)
    sparks.forEach(({ flake, x, a: at }, i) => {
      const r = 8 + 22 * h + (i % 4) * 3 * h
      flake.position.set(x - 6 * h, r * cos(at), r * sin(at))
      flake.scale.setScalar(max(.001, ease(h, .1, .8)))
    })
    j.position.y += 1.6 * sin(t * 2.2 - .8) * live
    j.position.z = 14
    j.rotation.set(.12, -.54 + .04 * b + .2 * a, .17 + .03 * b - .15 * a + .16 * c + .3 * h - .9 * sink)
  })
}

// ---- splitting star: four old arms, four that are growing back, and the tear between them ---------------------------------

function splittingStar({ body: j, moves }: Rig) {
  const old = blend(p.rose, p.pink, .3), young = blend(p.pink, p.opal, .3)
  const tear: XY[] = [[2, -18], [-2.4, -12], [3, -6], [-2.6, 0], [3, 6], [-2.4, 12], [2, 18]]
  const tornAt = (y: number) => {
    const n = Math.min(5, Math.floor((y + 18) / 6)), [x, from] = tear[n]!
    return lerp(x, tear[n + 1]![0], (y - from) / 6)
  }
  /** One half of the disc, domed, from its torn edge to its rim. */
  function dome(half: Joint, s: number, color: string, under: string) {
    const rows = j.detail ? 36 : 12, cols = j.detail ? 8 : 4, points: number[] = [], indices: number[] = []
    for (let row = 0; row <= rows; row++) for (let col = 0; col <= cols; col++) {
      const y = lerp(-18, 18, row / rows), out = lerp(tornAt(y), s * Math.sqrt(19.5 ** 2 - y * y), col / cols)
      points.push(s * 2.6 + out, y, 9.5 * Math.sqrt(max(0, 1 - (out * out + y * y) / 19.6 ** 2)))
      const n = points.length / 3 - 1, prev = n - cols - 1
      if (col && row) indices.push(...(s > 0 ? [prev - 1, prev, n, prev - 1, n, n - 1] : [prev - 1, n, prev, prev - 1, n - 1, n]))
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setIndex(indices)
    g.computeVertexNormals()
    half.paint(g, color, 0, under)
  }
  const halves = [1, -1].map(s => {
    const half = j.joint(), long = s > 0, color = long ? old : young
    // The raw flesh of the tear shows under the skin's edge.
    half.fin(p.red, [...tear.map(([x, y]): XY => [x + s * 1.2, y * .94]), ...(s > 0 ? [[12, 14], [16, 0], [12, -14]] as XY[] : [[-12, 14], [-16, 0], [-12, -14]] as XY[])], 1.4, 3)
    dome(half, s, color, long ? p.wine : p.lilac)
    for (let i = 0; i < 4; i++) {
      const base = s > 0 ? (1.5 - i) * .76 : PI + (i - 1.5) * .76, up = i < 2 ? 1 : -1
      const arm = half.joint(s * 3 + 11 * cos(base), 11 * sin(base), 1)
      const len = long ? 25 : 11, w = long ? 7.6 : 5.4
      arm.tube(color, [[-3, 0, 0, w, 6], [len * .5, 0, 0, w * .9, 6], [len, 0, 0, w * .74, 5]], 0, long ? p.wine : p.lilac)
      const tip = arm.joint(len, 0, 0)
      tip.oval(color, 0, 0, 0, w * .74, w * .74, 5, 0, 0, long ? p.wine : p.lilac)
      tip.tube(color, [[0, 0, 0, w * .74, 5], [len * .55, 0, 0, w * .52, 4], [len * .96, 0, 0, w * .3, 2], [len * 1.06, 0, 0, .1]], 0, long ? p.wine : p.lilac)
      const beads = long ? 5 : 2
      for (let k = 0; k < beads; k++) {
        const u = (k + .6) / beads
        arm.oval(p.cream, u * len, 0, 6.2 - u, 1.7, 1.7, 1.2)
        if (long) {
          tip.oval(p.cream, u * len, 0, 5.2 - 2.6 * u, 1.6 - .6 * u, 1.6 - .6 * u, 1)
          for (const e of [-1, 1]) {
            arm.tube(p.cream, [[u * len, e * w * .7, 1, 1.4], [u * len + 1.5, e * (w + 2.4), 1, .1]], 0, undefined, 1)
            tip.tube(p.cream, [[u * len, e * w * (.6 - .34 * u), 1, 1.2], [u * len + 1.5, e * (w * (.78 - .4 * u) + 2), 1, .1]], 0, undefined, 1)
          }
        }
      }
      moves.push(({ t, strike: a, coil: c, recoil: h, sink }) => {
        const sway = .07 * sin(t * 1.3 + i * 1.7 + s) * (1 - sink)
        const side = base === 0 ? 0 : s > 0 ? Math.sign(base) : -Math.sign(base - PI)
        arm.rotation.z = base + sway + (long ? side * (.26 * c - .34 * a) : 0) + side * .2 * h
        tip.rotation.z = up * (.34 + .12 * sin(t * 1.3 + i * 1.7 - 1) * (1 - sink)) - (long ? up * .7 * a : 0) + up * (.3 * c + 1.3 * h - .5 * sink)
        arm.scale.x = 1 + (long ? .16 * a : 0) - .14 * h
      })
    }
    return { half, s }
  })
  // What still holds the halves together.
  const cords = j.joint()
  for (const [y, k] of [[11, 1], [4, -1], [-4, 1], [-12, -1]] as const) {
    cords.tube(k > 0 ? p.pink : p.red, [[-6, y, 0, 1.7], [0, y - k * 1.6, .6, .9], [6, y + k, 0, 1.7]], 0, undefined, 3)
  }
  moves.push(({ breath: b, strike: a, coil: c, recoil: h, sink }) => {
    // It tears itself in half: the old arms leap at the foe and the young ones are dragged after.
    const apart = 1.2 + .8 * b + 15 * a - 1.4 * c
    for (const { half, s } of halves) {
      half.position.x = s * apart
      half.rotation.z = s * (-.03 * b - .1 * a + .05 * c)
    }
    cords.scale.set(.55 + apart * .13, 1 - .2 * a, 1)
    j.rotation.set(-.5 - .2 * h, -.2 + .05 * b + .1 * a, .12 + .04 * b - .14 * a + .2 * c + .6 * h - .8 * sink)
    j.scale.setScalar(1 - .08 * h)
  })
}

// ---- sea pigs: a herd of three, all facing into the current ----------------------------------------------------------------

function seaPigs({ body: j, moves }: Rig) {
  const herd = [
    { x: 34, y: -2, z: 26, size: 1, lag: 0 },
    { x: -31, y: 4, z: -10, size: .8, lag: 1.9 },
    { x: -70, y: -9, z: 14, size: .52, lag: 3.4 },
  ]
  for (const { x, y, z, size, lag } of herd) {
    const pig = j.joint()
    const trunk: Knot[] = [[-29, -1, 0, 5], [-26, 1, 0, 12], [-13, 4, 0, 18.5], [4, 4, 0, 19], [18, 1, 0, 15.6], [27, -4, 0, 9.5], [31, -6, 0, 4]]
    pig.tube(p.pink, trunk, 0, p.pearl)
    // A row of small warts along the flank.
    for (let i = 0; i < 6; i++) {
      const u = -20 + i * 7.4, up = (i % 2 ? 8.6 : 3.6) - (i - 2) ** 2 * .3, r = i % 2 ? 1.6 : 2.3
      pig.oval(blend(p.rose, p.pink, .4), u, 3 + up, Math.sqrt(girth(trunk, u) ** 2 - up * up), r, r * .85, 1.3)
    }
    for (let i = 0; i < 6; i++) {
      const a = -2.6 + i * .62
      pig.tube(p.rose, [[28, -7, 0, 2.6], [33 + cos(a), -9 + 5 * sin(a), 5 * cos(a), 2.1], [36 + cos(a), -11 + 7 * sin(a), 7 * cos(a), 1.5]], 0, p.pink, 2)
      pig.oval(p.pearl, 36.4 + cos(a), -11.4 + 7.4 * sin(a), 7.4 * cos(a), 2.4)
    }
    const fore = pig.joint(12, 12, 0), aft = pig.joint(-14, 14, 0)
    for (const s of [-1, 1]) {
      fore.tube(p.pink, [[0, 0, s * 7, 3], [0, 15, s * 10, 2.4], [5, 27, s * 13, 2], [16, 32, s * 14, 1.6], [26, 28, s * 14, 1.1], [30, 22, s * 14, .3]], 0, p.pearl)
      aft.tube(p.pink, [[0, 0, s * 7, 3], [-4, 9, s * 9, 2.4], [-12, 14, s * 11, 1.8], [-22, 13, s * 12, .3]], 0, p.pearl)
    }
    // Each pair of legs swings from hips inside the belly, so none comes off in a stride.
    for (let i = 0; i < 5; i++) {
      const legs = pig.joint(-19 + i * 9.8, i ? -4 : -2, 0), out = i % 4 ? 8 : 5.4, fan = i / 2 - 1
      for (const s of [1, -1]) {
        const skin = s > 0 ? p.pearl : p.opal
        legs.oval(skin, 0, -2, s * out, 4.6, 6, 5)
        legs.tube(skin, [[0, -2, s * out, 4.6], [.6, -12, s * (out + 4), 3.6], [.6, -19, s * (out + 5), 2.8]], 0, s > 0 ? p.pink : p.lilac, 2)
        legs.oval(skin, 1.4, -20, s * (out + 5), 4.4, 2.8, 4)
      }
      moves.push(({ t, strike: a, coil: c, recoil: h, sink }) => {
        // A wave runs up the legs as it walks. In the charge the front ones reach for the foe and the hind ones push.
        const step = t * 3.2 + lag - i * 2.2, live = 1 - sink
        legs.rotation.z = .16 * sin(step) * live + (.98 * fan + (i % 2 ? .1 : -.1)) * a - .3 * c + (.4 * fan + (i % 2 ? .3 : -.3)) * h
        legs.scale.y = 1 - .14 * max(0, cos(step)) * live + .1 * a
      })
    }
    moves.push(({ t, breath: b, strike: a, coil: c, recoil: h, sink }) => {
      const beat = t * 3.2 + lag, live = 1 - sink
      const late = lag * .06, go = ease(a, late, .8 + late)
      // The herd rears, then charges long and low with its horns down, the biggest well ahead.
      pig.position.set(x + (52 * size - 20) * go - 5 * c * (1.5 - size) - h * (6 + 5 * lag),
        y + (.9 * sin(beat * 2) + .4 * b) * live + 9 * c * size + 3 * go * size + h * (3 + 3 * sin(lag * 2)), z)
      pig.rotation.z = .03 * sin(beat) * live + .5 * c - .06 * go + h * (.34 - .2 * lag) - sink * (.4 + lag)
      pig.scale.set(size * (1 + .26 * go + .1 * h), size * (1 + .02 * b - .2 * go - .18 * h), size)
      fore.rotation.z = .05 * sin(t * 1.9 + lag) * live + .2 * c - 1.2 * go + .3 * h
      fore.scale.set(1 - .55 * go, 1 + .3 * go, 1)
      aft.rotation.z = .05 * sin(t * 1.9 + lag + 1) * live - .3 * c + .1 * go - .3 * h
    })
  }
  moves.push(({ breath: b, strike: a, coil: c, recoil: h, sink }) => {
    j.rotation.set(.12, -.3 + .02 * b, .02 * b - .02 * a + .05 * c + .1 * h - .5 * sink)
    j.scale.setScalar(1)
  })
}

export const worms = {
  bomber_worm: { home: 'sparks', make: bomberWorm },
  bone_worm: { home: 'bottom', make: boneWorm },
  ventworm: { home: 'bottom', make: ventWorm },
  swimming_cucumber: { home: 'sparks', make: swimmingCucumber },
  splitting_star: { home: 'blue', make: splittingStar },
  sea_pigs: { home: 'bottom', make: seaPigs },
} satisfies Record<string, Made>
