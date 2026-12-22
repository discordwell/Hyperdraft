// Octopuses, squid and the nautilus of the pool. Keys are the cards' keys with an underscore for a hyphen.
import * as T from 'three'
import { p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import { eye, type Joint, type Knot, type V, type XY } from '../sculpt.ts'
import type { Made } from './make.ts'

const { sin, cos, PI, max } = Math
const { lerp, smoothstep } = T.MathUtils
const TAU = 2 * PI

// Where an animal needs a colour between two of the palette's, it is mixed from them.
const mix = (a: string, b: string, k: number) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString()

// A skin stretched over a grid: `u` runs across, `v` down, and it faces the side where across, down and out are a right hand.
// Its normals are the surface's own, so two pieces of one surface meet without a seam. The flat drawing walks its border
// from the first point, so it is always an open piece.
type Surface = (u: number, v: number) => V
function sheet(j: Joint, across: number, down: number, at: Surface, color: string, lining?: string, finish = 0) {
  const cols = j.detail ? across * 3 : across, rows = j.detail ? down * 3 : down, e = .01
  const points: number[] = [], normals: number[] = [], faces: number[] = []
  const vec = (u: number, v: number) => new T.Vector3(...at(u, v))
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      const u = c / cols, v = r / rows, n = points.length / 3
      const a = T.MathUtils.clamp(u, e, 1 - e), b = T.MathUtils.clamp(v, e, 1 - e)
      points.push(...at(u, v))
      normals.push(...vec(a + e, b).sub(vec(a - e, b)).cross(vec(a, b + e).sub(vec(a, b - e))).normalize().toArray())
      if (r && c) faces.push(n - cols - 2, n - cols - 1, n, n - cols - 2, n, n - 1)
    }
  }
  for (const [ink, side] of [[color, 1], [lining, -1]] as const) {
    if (!ink) continue
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(normals.map(n => n * side), 3))
    g.setIndex(side > 0 ? faces : faces.toReversed())
    j.paint(g, ink, finish)
  }
}

// A limb on a joint of its own at its root, where it turns.
function limb(j: Joint, color: string, path: Knot[], belly?: string, finish = 0, steps = 4) {
  const [x, y, z] = path[0]!, arm = j.joint(x, y, z)
  arm.tube(color, path.map(([a, b, c, ...r]): Knot => [a - x, b - y, c - z, ...r]), finish, belly, steps)
  return arm
}

// A fin's edge drawn through a few points as one soft line.
function soft(j: Joint, points: XY[], n = j.detail ? 66 : 22): XY[] {
  const line = new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x, y, 0)), true, 'centripetal')
  return line.getPoints(n).slice(1).map(({ x, y }): XY => [x, y])
}

// A shell wound in one plane. `a` is the angle it has grown to and `b` the place round the whorl: 0 its outer edge, 1 and
// -1 its inner one, by the side towards us and by the far side.
type Shell = { end: number, reach: number, grow: number, wide: number }
const wound = ({ end, reach, grow, wide }: Shell, a: number, b: number, swell = 1): V => {
  const r = reach * grow ** ((a - end) / TAU), inner = r / grow
  const mid = (r + inner) / 2, half = (r - inner) / 2 * swell
  const out = mid + half * cos(b * PI)
  return [out * cos(a), out * sin(a), wide * r * sin(b * PI) * swell]
}

// ---- flapjack octopus ------------------------------------------------------------------------------------------------------

const ember = mix(p.red, p.heat, .3)
const coral = { coat: mix(ember, p.pink, .22), rib: mix(ember, p.red, .3), hem: mix(ember, p.cream, .3), under: mix(ember, p.cream, .7), sucker: mix(ember, p.pink, .3) }

// One bell carries it from a pancake to a parachute: only its height and its width change.
function flapjack({ body: j, moves }: Rig) {
  const bell = j.joint()
  const cap = (v: number, w: number, slack: number): V => {
    const q = v * 1.62, r = 46 * sin(q) * (1 - .07 * slack * v ** 3)
    return [r * cos(w), 8 - 32 * (1 - cos(q)) + 4.5 * slack * v ** 4, r * sin(w)]
  }
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4 + .2, x = cos(a), z = sin(a)
    const at = (u: number, v: number) => cap(v, a + u * PI / 4, sin(u * PI))
    sheet(bell, 4, 5, (u, v) => at(u, v * .86), coral.coat, coral.under)
    sheet(bell, 4, 2, (u, v) => at(u, .86 + v * .14), coral.hem, coral.under)
    for (let k = 0; k < 4; k++) {
      const [sx, sy, sz] = cap(.4 + k * .17, a, 0)
      bell.oval(coral.sucker, sx * .95, sy - 1.6, sz * .95, 2.6 - .3 * k, 1.5, 2.6 - .3 * k)
    }
    const [tx, ty, tz] = cap(.97, a, 0), tip = bell.joint(tx, ty, tz)
    tip.oval(coral.rib, -2 * x, 1.6, -2 * z, 4)
    tip.tube(coral.rib, [[-3 * x, 3, -3 * z, 3.6], [2 * x, -1, 2 * z, 3.3], [7 * x, -1, 7 * z, 2.4], [10 * x, 3, 10 * z, 1.4], [9.4 * x, 5, 9.4 * z, .1]], 0, coral.sucker, 3)
    moves.push(({ t, strike, recoil }) => {
      const curl = .2 * sin(t * 1.9 + i * 1.7) + .6 * strike - .4 * recoil
      tip.rotation.set(-z * curl, 0, x * curl)
    })
  }
  const head = j.joint(0, 5)
  head.oval(coral.coat, -3, 2, 0, 21, 16, 21, 0, 0, coral.hem)
  for (const s of [-1, 1]) {
    head.oval(coral.coat, 10, 5, s * 12, 9, 9.5, 8)
    const ear = head.joint(-5, 13, s * 12)
    ear.tube(coral.coat, [[0, -4, 0, 5, 3.4], [0, 4, s * 5, 6.4, 3.2], [-1, 12, s * 10, 8.4, 2.8], [-1, 18, s * 13, 7.6, 2.4], [-1, 21.6, s * 15, 4.4, 1.6], [-1, 23, s * 16, .1]], 0, coral.hem)
    moves.push(({ t, breath, coil, strike, recoil, sink }) => {
      ear.rotation.x = s * (.05 + .26 * sin(t * 3.1) + .2 * breath + .5 * coil - .3 * strike + .9 * recoil + sink)
    })
  }
  eye(head, 16, 6, 15, 6.6, p.cream)
  eye(head, 18, 6, -10, 6.2, p.cream)
  moves.push(({ breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    const flat = max(c, h, s), wide = 1.08 - .06 * b + .2 * flat - .22 * a
    bell.scale.set(wide, lerp(.62 + .13 * b, .26, flat) + .85 * a, wide)
    head.position.y = lerp(5, -2, flat) + 2 * a
    head.scale.set(1 + .08 * flat, 1 - .34 * flat, 1 + .08 * flat)
    j.rotation.set(.3 + .05 * b + .4 * h - .2 * a, -.82 + .1 * a, .05 * b + .98 * a - .1 * c + .3 * h + .1 * s)
    j.scale.setScalar(1)
    j.position.set(20 * a - 9 * h, 4 * b + 14 * a - 6 * c - 3 * h - 30 * s, 40)
  })
}

// ---- humboldt squid --------------------------------------------------------------------------------------------------------

const devil = { coat: mix(p.red, p.cloak, .35), dark: mix(p.red, p.wine, .7), belly: p.pink, flash: p.foam, scar: p.pink }

// Heavy in front and finned like a spade; it runs white and red by turns, and throws two clubs.
function humboldt({ body: j, moves }: Rig) {
  const trunk: Knot[] = [[-65, 0, 0, 2.1], [-54, 0, 0, 8], [-39, 0, 0, 15], [-21, 0, 0, 19.6], [-3, 0, 0, 20], [7, 0, 0, 17], [11, 0, 0, 10]]
  j.tube(devil.coat, trunk, 2, devil.belly)
  // The white it flashes lies under its skin and swells through it.
  const flash = j.joint()
  flash.tube(devil.flash, trunk.slice(1, 6).map(([x, y, z, r]): Knot => [x, y, z, r * .97]), 0, devil.flash)
  for (const s of [-1, 1]) {
    const fin = j.joint(-44)
    fin.fin(devil.coat, soft(fin, [[24, 9 * s], [10, 29 * s], [-2, 43 * s], [-17, 25 * s], [-28, 2 * s], [-4, -4 * s]]), 0, 2.6)
    for (let i = 0; i < 3; i++) fin.tube(devil.belly, [[10 - 9 * i, 12 * s, 1.6, .9], [4 - 7 * i, (28 - 5 * i) * s, 1.6, .6]], 0, undefined, 2)
    moves.push(({ t, strike, recoil, coil }) => {
      fin.rotation.x = s * (.34 + .34 * sin(t * 2.6) + .6 * strike - .5 * coil + .5 * recoil)
    })
  }
  j.oval(devil.coat, 15, 0, 0, 13, 14, 14, 0, 0, devil.belly)
  eye(j, 17, 1, 11.6, 6.8, p.cream)
  for (const [x, y, r] of [[-9, 6, 2.8], [-18, -3, 2.2], [-28, 5, 1.9]] as const) {
    j.oval(devil.scar, x, y, 19 + x * .1, r, r, 1.4)
    j.oval(devil.coat, x, y, 20 + x * .1, r * .55, r * .55, .9)
  }
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4 + .2, y = sin(a), z = cos(a), len = 1 + .12 * sin(i * 2.7)
    const arm = limb(j, i % 2 ? devil.coat : devil.dark, [[22, y * 8, z * 8, 6], [34, y * 17, z * 14, 5.2],
      [47 * len, y * 26, z * 20, 3.8], [57 * len, y * 26, z * 19, 2.2], [63 * len, y * 19, z * 14, .1]], devil.belly)
    moves.push(({ t, strike, coil, recoil, sink }) => {
      const shut = coil * .5 - strike * .22 - recoil * .5
      arm.rotation.z = -y * shut + .07 * sin(t * 2.3 + i * 1.9) - .4 * sink * (1 - y)
      arm.rotation.y = z * shut
      arm.scale.x = 1 + .12 * coil + .1 * strike - .25 * recoil
    })
  }
  for (const s of [-1, 1]) {
    const root = j.joint(24, s * 4, 6), stalk = root.joint(), club = root.joint()
    stalk.tube(devil.belly, [[0, 0, 0, 2.7], [6, s * 2, 2, 2.4], [14, s * 2, 3, 2.2], [20, 0, 3, 2.2]])
    club.tube(devil.belly, [[-2, 0, 0, 2.2], [5, s, 0, 5.4], [13, s * 2, 0, 5], [23, s, 0, .1]], 0, devil.scar)
    for (let i = 0; i < 4; i++) club.oval(devil.coat, 3 + i * 4, s, 4.6 - i * .4, 1.6, 1.6, .9)
    moves.push(({ t, strike, coil, recoil }) => {
      const out = 1 + 1.7 * strike - .55 * coil - .5 * recoil
      stalk.scale.x = out
      club.position.set(20 * out, 0, 3)
      club.rotation.z = -s * .5 * strike
      root.rotation.z = s * (.05 + .05 * sin(t * 2.3) + .02 * strike)
    })
  }
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    const pale = max(a, h, s, smoothstep(sin(t * 1.1 + 4), .86, .97))
    flash.visible = pale > .02
    flash.scale.set(1, lerp(.9, 1.06, pale), lerp(.9, 1.06, pale))
    j.rotation.set(.24 + .06 * b, -.3 + .1 * a, -.3 + .05 * b + .24 * a + .1 * c + .75 * h - .6 * s)
    j.position.set(16 * a - 12 * c - 10 * h, 2 * b + 2 * a + 7 * h - 30 * s, 24)
    j.scale.set(1 + .08 * a - .1 * c, 1 - .05 * a + .08 * c, 1)
  })
}

// ---- nautilus --------------------------------------------------------------------------------------------------------------

const chambered = { shell: p.cream, stripe: mix(p.red, p.cloak, .4), dark: p.cloak, hood: ember, spot: p.cream, arm: mix(ember, p.cream, .62), cup: mix(ember, p.cream, .35) }

// The shell rocks about its own middle, as the living one does on every breath of its jet. The head has the last chamber
// to itself, and shuts the hood behind it.
function nautilus({ body: j, moves }: Rig) {
  const coil: Shell = { end: TAU * .81, reach: 46, grow: 3, wide: .37 }
  const shell = j.joint(0, 0, 0), { end } = coil
  const span = (from: number, to: number, side: number, down: number, lining?: string) => sheet(shell, 5, down,
    (u, v) => wound(coil, lerp(from, to, v), side > 0 ? 1 - u : -u), chambered.shell, lining)
  for (const side of [1, -1]) {
    span(end - TAU, end - 1, side, 25)
    span(end - 1, end, side, 5, chambered.dark)
  }
  span(end - 2 * TAU, end - TAU, 1, 14)
  shell.oval(chambered.dark, 0, 0, 0, 4.4, 4.4, 5)
  // Flames run in from the keel over the back of the shell, and stop where the last chamber begins.
  for (let i = 0; i < 11; i++) {
    const a = end - TAU * (.27 + i * .066), broad = .16 - .004 * i
    for (const side of [1, -1]) {
      sheet(shell, 3, 8, (u, v) => {
        const taper = broad * (1 - v ** 2.4) * (1 - .3 * sin(v * 9 + i))
        return wound(coil, a + .5 * v * v + .05 * sin(v * 8 + i * 2) + (u - .5) * taper * side, side * v * .8, 1.015)
      }, chambered.stripe)
    }
  }
  const mid = coil.reach * 2 / 3
  shell.oval(chambered.dark, mid * cos(end - .16), mid * sin(end - .16), 0, 12.6, 5, 13.6, end)
  const mouth = shell.joint(mid * cos(end), mid * sin(end))
  mouth.rotation.z = end + PI / 2
  const head = mouth.joint(), hood = mouth.joint(1, 7)
  head.oval(chambered.arm, 3, -2, 0, 15, 12.5, 14, 0, 0, chambered.cup)
  // A pinhole and no lens: the same rings as another's eye, with a hole for a pupil.
  const [ex, ey, ez] = [6, 0, 13.4]
  head.oval(p.pupil, ex, ey, ez - 1, 7.6, 7.2, 4)
  head.oval(chambered.spot, ex, ey, ez + .6, 6.6, 6.2, 3.6, 0, 1)
  head.oval(p.pupil, ex + .8, ey, ez + 3.2, 2.4, 2.4, 1.6, 0, 1)
  head.oval(p.foam, ex - 2.6, ey + 2.6, ez + 3.4, 1, .8, .5, .3, 1)
  hood.oval(chambered.hood, 2, 1, 0, 16, 7.5, 15.5, -.16, 0, chambered.stripe)
  for (let i = 0; i < 9; i++) {
    const lat = i % 2 ? .3 : .75, lon = .35 + i * .3
    hood.oval(chambered.spot, 2 + 16 * cos(lat) * cos(lon), 1 + 7.5 * sin(lat), 15.5 * cos(lat) * sin(lon), 1.5, 1.1, 1.3)
  }
  for (const row of [-1.5, -.5, .5, 1.5]) {
    const fan = head.joint(12, -1 + row * 3.4)
    for (let i = 0; i < 4; i++) {
      const z = (i - 1.5) * 5.4, y = row * 7 + 2.4 * sin(i * 2.6 + row), len = 25 + 5 * sin(i * 4.1 + row * 3)
      fan.tube(i % 2 ? chambered.arm : chambered.cup, [[-3, 0, z * .6, 2.3], [len * .4, y * .7, z, 2], [len * .8, y * 1.35, z * 1.2, 1.5],
        [len, y * 1.2 + 3, z * 1.2, .1]], 0, undefined, 3)
    }
    moves.push(({ t, coil, strike, recoil, sink }) => {
      fan.rotation.z = .12 * sin(t * 2.1 + row * 1.7) + row * (.14 * strike - .16 * coil) - .55 * sink
      fan.scale.set(1 + .95 * strike - .45 * coil - .85 * recoil + .2 * sink, 1 - .2 * strike - .5 * coil - .5 * recoil, 1)
    })
  }
  moves.push(({ recoil: h, coil: c, strike: a }) => {
    // Back round the bend of its chamber.
    const deep = .95 * h + .12 * c - .1 * a
    head.position.set(-mid * sin(deep), mid * (1 - cos(deep)), 0)
    head.rotation.z = -deep
    head.scale.setScalar(1 - .5 * h)
    hood.position.set(1 - 2 * h, 7 - 7 * h, 0)
    hood.scale.set(1 - .55 * h, 1 + 1.05 * h, 1 + .06 * h)
  })
  moves.push(({ breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    j.rotation.set(.12 + .04 * b, -.34 + .12 * a, .1 * b - .3 * a + .34 * c + .42 * h - 1.2 * s)
    j.position.set(17 * a - 9 * c - 12 * h, 3 * b + 4 * a + 5 * h - 30 * s, 24)
    j.scale.setScalar(1)
  })
}

// ---- octopus squid ---------------------------------------------------------------------------------------------------------

const lantern = { coat: mix(p.red, p.pink, .5), dark: mix(p.red, p.rose, .6), fin: mix(p.red, p.pink, .72), belly: p.pearl, tip: p.leaf }

// Two fins as broad as a ray's wings, eight arms and no tentacles, a lamp at the end of each. The one it strikes with
// comes off and goes on burning.
function octopusSquid({ body: j, moves }: Rig) {
  j.tube(lantern.coat, [[-50, 0, 0, 2.1], [-41, 0, 0, 6], [-26, 0, 0, 10.5], [-8, 0, 0, 13], [3, 0, 0, 12.5], [8, 0, 0, 8]], 3, lantern.belly)
  for (const s of [-1, 1]) {
    const wing = j.joint(-20, 0, 3)
    wing.fin(lantern.fin, soft(wing, [[24, 6 * s], [17, 24 * s], [0, 39 * s], [-17, 33 * s], [-29, 13 * s], [-31, 0], [0, -3 * s]]), 0, 2.4)
    for (let i = 0; i < 5; i++) wing.tube(lantern.dark, [[12 - 8 * i, 8 * s, 2.3, .9], [10 - 7.4 * i, (17 + 6 * sin(.5 + i * .62)) * s, 2.3, .6]], 0, undefined, 2)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      wing.rotation.x = s * (.3 + .5 * sin(t * 2.2) * (1 - sink) + .75 * strike - .3 * coil + .8 * recoil)
    })
  }
  j.oval(lantern.coat, 13, 0, 0, 12, 12, 12.5, 0, 3, lantern.belly)
  eye(j, 15, 1, 9.6, 6.4, p.iris)
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4 + .2, y = sin(a), z = cos(a), near = i === 1
    const len = 1 + .1 * sin(i * 2.3)
    const arm = j.joint(20, y * 7, z * 7)
    arm.tube(i % 2 ? lantern.coat : lantern.dark, [[0, 0, 0, 4.4], [13, y * 11, z * 7, 3.6], [28 * len, y * 23, z * 11, 2.7], [41 * len, y * 25, z * 11, 2.1]], 0, lantern.belly)
    const end = arm.joint(41 * len, y * 25, z * 11)
    end.tube(i % 2 ? lantern.coat : lantern.dark, [[-1, 0, 0, 2.2], [5, -y * 1.5, 0, 2]], 0, lantern.belly)
    end.oval(lantern.tip, 9, -y * 3, 0, 5.4, 4, 4, -y * .4, 1)
    end.oval(p.foam, 9.5, -y * 3 + .6, 2.6, 2.2, 1.7, 2, -y * .4, 1)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      arm.rotation.z = .1 * sin(t * 1.8 + i * 1.9) - y * (.42 * coil + .3 * strike - .55 * recoil) - .35 * sink * (1 - y)
      arm.scale.x = 1 + (near ? .42 : .06) * strike - .28 * recoil - .16 * coil
      const lost = near ? max(strike, recoil) : 0
      end.position.set(41 * len + 13 * lost, y * 25 + 3 * lost, z * 11)
      end.rotation.z = lost * (2.2 * recoil - .3)
    })
  }
  moves.push(({ breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    j.rotation.set(.2 + .05 * b, -.26 + .1 * a, -.34 + .06 * b + .3 * a - .1 * c + .8 * h - .5 * s)
    j.position.set(15 * a - 8 * c - 16 * h, 3 * b + 3 * a + 8 * h - 30 * s, 24)
    j.scale.setScalar(1)
  })
}

// ---- argonaut --------------------------------------------------------------------------------------------------------------

const paper = { shell: p.paper, rib: p.opal, knob: p.dusk, coat: mix(p.lure, p.rose, .35), belly: p.pearl, sail: p.drift, rim: p.rose }

// She sits in the boat of her own making with two arms up for sails.
function argonaut({ body: j, moves }: Rig) {
  const coil: Shell = { end: TAU * .985, reach: 47, grow: 4.2, wide: .24 }, { end } = coil
  const boat = j.joint()
  for (const side of [1, -1]) {
    sheet(boat, 5, 26, (u, v) => wound(coil, lerp(end - TAU, end, v), side > 0 ? 1 - u : -u), paper.shell, paper.rib)
    // The keel is pinched, with a row of knobs down each edge of it.
    for (let i = 0; i < 17; i++) {
      const a = end - .1 - i * .3, [x, y, z] = wound(coil, a, .17 * side), r = coil.reach * coil.grow ** ((a - end) / TAU)
      boat.oval(paper.knob, x, y, z, .055 * r, .055 * r, .05 * r)
      sheet(boat, 1, 5, (u, v) => wound(coil, a - .24 * v + (u - .5) * .07 * side, side * lerp(.2, .86, v), 1.02), paper.rib)
    }
  }
  sheet(boat, 3, 12, (u, v) => wound(coil, lerp(end - 1.9 * TAU, end - TAU, v), 1 - u), paper.shell)
  const mid = coil.reach * (1 + 1 / coil.grow) / 2
  const her = j.joint(mid - 3, 4)
  her.oval(paper.coat, -4, 6, 0, 15, 13, 11, .5, 3, paper.belly)
  her.oval(paper.coat, 6, 5, 0, 11, 10, 10, 0, 0, paper.belly)
  eye(her, 7, 7, 8.4, 6.6, p.cream)
  for (const s of [-1, 1]) {
    const sail = her.joint(-2, 12, s * 5)
    sail.tube(paper.coat, [[0, -4, 0, 4], [-1, 8, s * 2, 3.2], [-3, 20, s * 4, 2.6]], 0, paper.belly)
    sail.fin(paper.sail, soft(sail, [[-2, 10], [13, 23], [15, 42], [1, 54], [-15, 48], [-20, 31], [-12, 17]]), s * 4, 2, 3)
    for (const k of [-1, 1]) sail.tube(paper.rim, [[-3, 24, s * 4 + 1.1, 1.1], [-3 + 8 * k, 34, s * 4 + 1.1, .9], [-2 + 11 * k, 42, s * 4 + 1.1, .2]], 0, undefined, 3)
    sail.tube(paper.rim, [[-3, 18, s * 4 + 1, 2], [-2, 32, s * 4 + 1.6, 1.5], [-3, 45, s * 4 + 1, .2]])
    moves.push(({ t, coil, strike, recoil, sink }) => {
      sail.rotation.z = (s > 0 ? -.5 : .62) + .1 * sin(t * 1.8 + s) + .4 * coil - 1.1 * strike + (s > 0 ? 1.5 : 1.1) * recoil + .7 * sink
      sail.rotation.y = s * (.2 + .2 * sin(t * 1.8))
    })
  }
  for (let i = 0; i < 6; i++) {
    const z = (i % 2 ? 1 : -1) * (3 + i), len = 1 + .12 * sin(i * 3)
    const arm = limb(her, i % 2 ? paper.coat : paper.rim, [[10, 2, z, 3.6], [22, 5 - i * 1.5, z * 1.3, 3], [32 * len, -3 - i * 3, z * 1.5, 2.2],
      [36 * len, -14 - i * 3, z * 1.5, 1.5], [32 * len, -19 - i * 3, z * 1.5, .1]], paper.belly)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      arm.rotation.z = .1 * sin(t * 2 + i * 1.4) + .75 * strike - .3 * coil - .3 * recoil - .3 * sink
      arm.scale.setScalar(1 + .35 * strike - .6 * recoil - .2 * coil)
    })
  }
  moves.push(({ breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    her.position.set(mid - 3 - 5 * h, 4 - 17 * h - 2 * c + 2 * a, 0)
    j.rotation.set(.14 + .04 * b, -.36 + .14 * a, .08 * b - .16 * a + .24 * c + .3 * h - 1.3 * s)
    j.position.set(18 * a - 10 * c - 10 * h, 3 * b + 3 * a + 4 * h - 30 * s, 24)
    j.scale.setScalar(1)
  })
}

export const arms = {
  flapjack_octopus: { home: 'sparks', make: flapjack },
  humboldt_squid: { home: 'blue', make: humboldt },
  nautilus: { home: 'blue', make: nautilus },
  octopus_squid: { home: 'sparks', make: octopusSquid },
  argonaut: { home: 'blue', make: argonaut },
} satisfies Record<string, Made>
