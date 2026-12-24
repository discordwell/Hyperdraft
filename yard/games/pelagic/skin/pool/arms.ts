// Octopuses, squid and the nautilus of the pool. Keys are the cards' keys with an underscore for a hyphen.
import * as T from 'three'
import { COATS } from '../cuttle.ts'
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

// A body's few knots with its girth drawn through them as one soft line, as its middle is.
function plump(path: Knot[], n = 12): Knot[] {
  const line = new T.CatmullRomCurve3(path.map(([x, y, z]) => new T.Vector3(x, y, z)))
  const girth = new T.CatmullRomCurve3(path.map(([, , , r, deep], i) => new T.Vector3(i, r, deep ?? r)))
  return Array.from({ length: n + 1 }, (_, i): Knot => {
    const at = line.getPoint(i / n), g = girth.getPoint(i / n)
    return [at.x, at.y, at.z, max(.1, g.y), max(.1, g.z)]
  })
}

// Out of sight, and out of the measure that gives a figure its size: that one counts what is hidden, but not a point.
function show(j: Joint, on: boolean, x = 1, y = x, z = x) {
  j.visible = on
  if (on) j.scale.set(x, y, z)
  else j.scale.setScalar(0)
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
    ear.tube(coral.coat, plump([[0, -4, 0, 5, 3.4], [0, 4, s * 5, 6.4, 3.2], [-1, 12, s * 10, 8.4, 2.8], [-1, 18, s * 13, 7.6, 2.4], [-1, 21.6, s * 15, 4.4, 1.6], [-1, 23, s * 16, .1]]), 0, coral.hem, 1)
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

const devil = { coat: mix(p.red, p.cloak, .35), dark: mix(p.red, p.wine, .7), belly: p.pink, flash: p.foam, blush: mix(p.red, p.foam, .5), scar: p.pink }

// Heavy in front and finned like a spade; it runs white and red by turns, and throws two clubs.
function humboldt({ body: j, moves }: Rig) {
  const trunk = plump([[-65, 0, 0, 2.1], [-54, 0, 0, 8], [-39, 0, 0, 15], [-21, 0, 0, 19.6], [-3, 0, 0, 20], [7, 0, 0, 17], [11, 0, 0, 10]], 18)
  j.tube(devil.coat, trunk, 2, devil.belly, 1)
  // The white it flashes lies under its skin and swells through it.
  const flash = j.joint()
  flash.tube(devil.flash, trunk.slice(3, 17).map(([x, y, z, r]): Knot => [x, y, z, r * .97]), 0, undefined, 1)
  // Its red bands stay on the white as a blush, each a hoop that stands a little out of it.
  for (const k of [6, 9, 12]) {
    flash.tube(devil.blush, trunk.slice(k, k + 3).map(([x, y, z, r], i): Knot => [x, y, z, r * (i === 1 ? 1 : .96)]), 0, undefined, 2)
  }
  for (const s of [-1, 1]) {
    const fin = j.joint(-44)
    fin.fin(devil.coat, soft(fin, [[24, 9 * s], [10, 29 * s], [-2, 43 * s], [-17, 25 * s], [-28, 2 * s], [-4, -4 * s]]), 0, 2.6)
    for (let i = 0; i < 3; i++) fin.tube(devil.belly, [[10 - 9 * i, 12 * s, 1.6, .9], [4 - 7 * i, (28 - 5 * i) * s, 1.6, .6]], 0, undefined, 2)
    moves.push(({ t, strike, recoil, coil }) => {
      fin.rotation.x = s * (.34 + .34 * sin(t * 2.6) * (1 - strike) + .1 * strike - .5 * coil + .4 * recoil)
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
    club.tube(devil.belly, plump([[-2, 0, 0, 2.2], [5, s, 0, 5.4], [13, s * 2, 0, 5], [23, s, 0, .1]], 7), 0, devil.scar, 1)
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

// ---- cuttlefish ------------------------------------------------------------------------------------------------------------

const zebra = { coat: COATS.plain[0], stripe: COATS.plain[1], belly: mix(COATS.plain[0], p.foam, .55), hem: p.foam, warm: COATS.heat[0], burn: COATS.heat[1] }

// It hovers on the hem round its body and never quite settles on a coat: as it strikes, all of it is another animal's.
function cuttlefish({ body: j, moves }: Rig) {
  const trunk = plump([[-58, 0, 0, 2, 2], [-49, 0, 0, 12, 8], [-32, 0, 0, 20.5, 13.5], [-12, 0, 0, 23, 15.5], [4, 0, 0, 20, 14.5], [12, 0, 0, 13, 12]], 18)
  const wears = (skin: string, stripe: string, swell: number) => {
    const coat = j.joint()
    coat.tube(skin, trunk.map(([x, y, z, r, d]): Knot => [x, y, z, r * swell, d! * swell]), 1, skin === zebra.coat ? zebra.belly : undefined, 1)
    // Each stripe a hoop that stands a little out of the skin, and none of them straight.
    for (const [n, k] of [3, 6, 9, 12, 15].entries()) {
      coat.tube(stripe, trunk.slice(k, k + 3).map(([x, y, z, r, d], i): Knot => [x + 2 * sin(n * 2.1 + i), y, z, r * swell * (i === 1 ? 1.025 : .97), d! * swell * (i === 1 ? 1.035 : .97)]), 0, undefined, 2)
    }
    coat.oval(skin, 17, 0, 0, 13 * swell, 14 * swell, 12.5 * swell, 0, 0, skin === zebra.coat ? zebra.belly : undefined)
    return coat
  }
  wears(zebra.coat, zebra.stripe, 1)
  const other = wears(zebra.warm, zebra.burn, 1.03)
  // The hem runs the whole length of it on either side, in pieces that each swing a moment after the one before.
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const x = -50 + i * 13, r = [13, 20, 23, 22, 19][i]!, next = [20, 23, 22, 19, 14][i]!
    const hem = j.joint(x, 0, 0)
    hem.fin(zebra.hem, soft(hem, [[-3, s * (r - 6)], [-3, s * (r + 8)], [6, s * (max(r, next) + 11)], [16, s * (next + 8)], [16, s * (next - 6)]]), 0, 1.8)
    moves.push(({ t, strike, coil, sink }) => { hem.rotation.x = s * (.1 + .36 * sin(t * 3.4 - i * 1.1) * (1 - .6 * strike) - .5 * coil - .6 * sink) })
  }
  // A ball with a W across it.
  j.oval(p.pupil, 19, 3, 9.6, 8.6, 8.2, 4.4)
  j.oval(p.foam, 19, 3, 10.8, 7.4, 7, 4.2, 0, 1)
  j.tube(p.pupil, [[14, 4.6, 14.6, 1.1], [16.4, 1, 15.2, 1.3], [19, 4, 15.5, 1.3], [21.6, 1, 15.2, 1.3], [24, 4.6, 14.6, 1.1]], 0, undefined, 3)
  for (let i = 0; i < 8; i++) {
    const row = (i % 4 - 1.5) / 1.5, z = i < 4 ? 6 : -5, len = 1 + .1 * sin(i * 2.3)
    const arm = limb(j, i % 2 ? zebra.coat : zebra.stripe, [[24, row * 7, z, 4.6], [35, row * 9.5 - 1, z * 1.1, 4.4], [47 * len, row * 9 - 5, z, 3.4], [56 * len, row * 7 - 11, z * .8, 2], [59 * len, row * 6 - 15, z * .7, .1]], zebra.belly)
    moves.push(({ t, strike, coil, recoil, sink }) => {
      arm.rotation.z = .07 * sin(t * 2.2 + i * 1.7) + row * (.42 * strike - .06 * coil) + .3 * strike - .5 * sink
      arm.scale.x = 1 + .3 * strike - .2 * coil - .3 * recoil
    })
  }
  for (const s of [-1, 1]) {
    const root = j.joint(26, s * 2, 3), stalk = root.joint(), club = root.joint()
    stalk.tube(zebra.belly, [[0, 0, 0, 2.2], [10, 0, 0, 1.9], [20, 0, 0, 2]])
    club.tube(zebra.belly, plump([[-2, 0, 0, 2], [5, 0, 0, 4.6], [12, 0, 0, 3.6], [18, 0, 0, .1]], 6), 0, zebra.stripe, 1)
    moves.push(({ strike }) => {
      stalk.scale.x = .5 + 2.3 * strike
      club.position.set(20 * (.5 + 2.3 * strike), 0, 0)
      show(root, strike > .04)
      root.rotation.z = s * .06
    })
  }
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    const turned = max(a, h, smoothstep(sin(t * .9 + 4), .8, .95))
    show(other, turned > .04, 1, lerp(.94, 1, turned), lerp(.94, 1, turned))
    j.rotation.set(.34 + .05 * b, -.34 + .1 * a, -.08 + .05 * b + .2 * a + .5 * h - .7 * s)
    j.position.set(4 + 13 * a - 10 * c - 10 * h, 3 * b + 2 * a + 5 * h - 28 * s, 24)
    j.scale.set(1 + .06 * a - .08 * c, 1 + .05 * c, 1)
  })
}

// ---- nautilus --------------------------------------------------------------------------------------------------------------

const chambered = { shell: p.cream, stripe: mix(p.red, p.cloak, .4), dark: p.cloak, hood: ember, spot: p.cream, arm: mix(ember, p.cream, .62), cup: mix(ember, p.cream, .35) }

// The shell rocks about its own middle, as the living one does on every breath of its jet. The head has the last chamber
// to itself, and shuts the hood behind it. To strike it rocks right back, comes out of its door and throws every arm wide.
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
      const z = (i - 1.5) * 5.4, y = 7 * row + 2.6 * (i * 2 % 5 - 1.5), len = 28 + 4 * sin(i * 4.1 + row * 3)
      fan.tube(i % 2 ? chambered.arm : chambered.cup, [[-3, 0, z * .6, 2.3], [len * .3, y * .5 - .8, z * .9, 2], [len * .62, y * .9 - .9, z * 1.1, 1.5],
        [len * .88, y * 1.06 + .7, z * 1.2, 1], [len, y * 1.08 + 4.4, z * 1.2, .1]])
    }
    moves.push(({ t, coil, strike, recoil, sink }) => {
      fan.rotation.z = .12 * sin(t * 2.1 + row * 1.7) + row * (.52 * strike - .16 * coil) - .55 * sink
      fan.scale.set(1 + .42 * strike - .45 * coil - .85 * recoil + .2 * sink, 1 + .22 * strike - .5 * coil - .5 * recoil, 1)
    })
  }
  moves.push(({ recoil: h, coil: c, strike: a }) => {
    // Back round the bend of its chamber.
    const deep = .95 * h + .12 * c - .3 * a
    head.position.set(-mid * sin(deep), mid * (1 - cos(deep)), 0)
    head.rotation.z = -deep - 1.05 * a
    head.scale.setScalar(1 - .5 * h)
    hood.position.set(1 - 2 * h, 7 - 7 * h, 0)
    hood.rotation.z = .3 * a
    hood.scale.set(1 - .55 * h, 1 + 1.05 * h, 1 + .06 * h)
  })
  moves.push(({ breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    j.rotation.set(.12 + .04 * b, -.34 + .12 * a, .1 * b + .7 * a - .3 * c + .42 * h - 1.2 * s)
    j.position.set(17 * a - 9 * c - 12 * h, 3 * b + 4 * a + 5 * h - 30 * s, 24)
    j.scale.setScalar(1)
  })
}

// ---- octopus squid ---------------------------------------------------------------------------------------------------------

const lantern = { coat: mix(p.red, p.pink, .5), dark: mix(p.red, p.rose, .6), fin: mix(p.red, p.pink, .72), belly: p.pearl, tip: p.leaf }

// Two fins as broad as a ray's wings, eight arms and no tentacles, a lamp at the end of each. The one it strikes with
// comes off and goes on burning.
function octopusSquid({ body: j, moves }: Rig) {
  j.tube(lantern.coat, plump([[-50, 0, 0, 2.1], [-41, 0, 0, 6], [-26, 0, 0, 10.5], [-8, 0, 0, 13], [3, 0, 0, 12.5], [8, 0, 0, 8]]), 3, lantern.belly, 1)
  for (const s of [-1, 1]) {
    const wing = j.joint(-20, 0, 3)
    wing.fin(lantern.fin, soft(wing, [[24, 6 * s], [17, 24 * s], [0, 39 * s], [-17, 33 * s], [-29, 13 * s], [-31, 0], [0, -3 * s]]), 0, 2.4)
    for (let i = 0; i < 5; i++) wing.tube(lantern.dark, [[12 - 8 * i, 8 * s, 2.3, .9], [10 - 7.4 * i, (17 + 6 * sin(.5 + i * .62)) * s, 2.3, .6]], 0, undefined, 2)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      // A blow is one stroke of both fins: they sweep back along it, and stay broad.
      const flap = .5 * sin(t * 2.2) * (1 - sink) * (1 - strike) * (1 - recoil)
      wing.rotation.set(s * (.3 + flap + .1 * strike - .3 * coil + .35 * recoil), 0, s * (.62 * strike + .3 * recoil))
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
    end.tube(i % 2 ? lantern.coat : lantern.dark, [[-3, -y * .4, 0, 2.2], [1, 0, 0, 2.2], [5, -y * 1.5, 0, 2]], 0, lantern.belly)
    end.oval(lantern.tip, 9, -y * 3, 0, 5.4, 4, 4, -y * .4, 1)
    end.oval(p.foam, 9.5, -y * 3 + .6, 2.6, 2.2, 1.7, 2, -y * .4, 1)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      arm.rotation.z = .1 * sin(t * 1.8 + i * 1.9) - y * (.42 * coil + .1 * strike - .55 * recoil) - .35 * sink * (1 - y)
      arm.scale.x = 1 + (near ? .3 : .06) * strike - .28 * recoil - .16 * coil
      const lost = near ? max(strike, recoil) : 0
      end.position.set(41 * len + 9 * lost, y * 25 + 5 * lost + (near ? 9 * recoil : 0), z * 11)
      end.rotation.z = lost * (2.2 * recoil - .3)
      end.scale.setScalar(1 + .3 * lost)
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

// She sits in the boat of her own making with two arms up for sails. They stream back over it when she lunges.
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
    sail.oval(paper.coat, 0, 0, 0, 5, 5, 4.6, 0, 0, paper.belly)
    sail.tube(paper.coat, [[0, 0, 0, 4], [-1, 8, s * 2, 3.2], [-3, 20, s * 4, 2.6]], 0, paper.belly)
    sail.fin(paper.sail, soft(sail, [[-2, 10], [13, 23], [15, 42], [1, 54], [-15, 48], [-20, 31], [-12, 17]]), s * 4, 2, 3)
    for (const k of [-1, 1]) sail.tube(paper.rim, [[-3, 24, s * 4 + 1.1, 1.1], [-3 + 8 * k, 34, s * 4 + 1.1, .9], [-2 + 11 * k, 42, s * 4 + 1.1, .2]], 0, undefined, 3)
    sail.tube(paper.rim, [[-3, 18, s * 4 + 1, 2], [-2, 32, s * 4 + 1.6, 1.5], [-3, 45, s * 4 + 1, .2]])
    moves.push(({ t, coil, strike, recoil, sink }) => {
      sail.rotation.z = (s > 0 ? -.5 : .62) + .1 * sin(t * 1.8 + s) - .3 * coil + (s > 0 ? .75 : .55) * strike + (s > 0 ? 1.5 : 1.1) * recoil + .7 * sink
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

// ---- turncoat octopus ------------------------------------------------------------------------------------------------------

// The one blue of the pool: two of these animals are known by the colour of an eye, and the palette has none.
const blue = '#7cc2f0'

const turn = { clear: mix(p.glass, p.foam, .42), shade: mix(p.glass, p.drift, .3), red: mix(p.red, p.cloak, .15), gut: mix(p.glass, p.drift, .12), belly: mix(p.red, p.pink, .6) }

// Clear as glass with a red coat folded up in dots. The coat is a second skin just under the first, high where the dots are:
// swelling, it comes through as dots, then blots, then all of it.
function turncoat({ body: j, moves }: Rig) {
  const bag = j.joint(-17), [a, b, c] = [30, 25, 24]
  const on = (along: number, round: number, f: number): V =>
    [-a * cos(along) * f, b * sin(along) * sin(round) * f, c * sin(along) * cos(round) * f]
  bag.oval(turn.clear, 0, 0, 0, a, b, c, 0, 0, turn.shade)
  // What it ate shows through it.
  const meal = bag.joint()
  sheet(meal, 3, 9, (u, v) => on(1.15 + 1.05 * v, .1 + (.5 - u) * .62 * sin(PI * v) ** .7, 1.012), turn.gut, undefined, 1)
  const dots = bag.joint(), coat = bag.joint()
  dots.oval(turn.red, -a * .62, 0, 0, 12.6, 18.4, 17.6)
  for (let row = 0; row < 5; row++) {
    const along = .98 + row * .36, size = 4.7 - row * .72, n = 6
    for (let i = 0; i < n; i++) dots.oval(turn.red, ...on(along, -1.75 + (i + row % 2 * .5) * .66, 1 - .82 * size / b), size * 1.12)
  }
  sheet(coat, 22, 16, (u, v) => {
    const along = PI * lerp(.01, .99, v), round = 2 - 4 * u
    const bump = cos(round * 4.8) * cos(along * 8.7) * sin(along)
    return on(along, round, 1 + .05 * bump + .055 * cos(along))
  }, turn.red)
  j.oval(turn.clear, 14, 0, 0, 14, 15, 15, 0, 0, turn.shade)
  eye(j, 13, 4.5, 12.6, 7.4, p.lemon)
  // The face and the arms go red at one stroke.
  const blush = [j.joint()]
  blush[0]!.oval(turn.red, 14, 0, 0, 14.6, 15.6, 15.6, 0, 0, turn.belly)
  for (let i = 0; i < 8; i++) {
    const w = i * PI / 4 + .25, y = sin(w), z = cos(w), len = 1 + .1 * sin(i * 2.9)
    // One line from the root to the tip, the root deep in the head: the red begins as a ring round
    // the clear, which goes on a little way inside it.
    const path = plump([[19, y * 6, z * 4, 5.4], [29, y * 13, z * 11, 5.6], [40 * len, y * 23, z * 17, 4.4], [40 * len + 8, y * 29, z * 17, 3.3], [40 * len + 9, y * 36, z * 15, 2], [40 * len + 4, y * 39, z * 14, .1]], 10)
    const arm = limb(j, turn.clear, path.slice(0, 6), turn.shade, 0, 2), sleeve = arm.joint()
    const own = path.map(([a, b, c, r]): Knot => [a - 19, b - y * 6, c - z * 4, r])
    arm.tube(turn.red, own.slice(4).map(([a, b, c, r]): Knot => [a, b, c, r + .35]), 2, turn.belly, 2)
    sleeve.tube(turn.red, own.map(([a, b, c, r]): Knot => [a, b, c, r + .7]), 0, turn.belly, 2)
    blush.push(sleeve)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      arm.rotation.z = .13 * sin(t * 1.7 + i * 2.1) + y * (.3 * strike - .55 * coil - .5 * recoil) - .4 * sink * (1 - y)
      arm.rotation.y = -z * (.3 * strike - .4 * coil - .4 * recoil)
      arm.scale.set(1 + .6 * strike - .1 * coil - .38 * recoil, 1 + .2 * strike - .38 * recoil, 1 + .05 * strike - .38 * recoil)
    })
  }
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    // At rest the red comes and goes over the bag; a blow frightens it clear.
    const red = max(.5 - .5 * cos(t * 1.1), 1.2 * c) * (1 - h) * (1 - s)
    const swell = lerp(.87 + .11 * red, 1.1, smoothstep(a, 0, .7))
    coat.visible = swell > .885
    meal.visible = a < .2
    coat.scale.setScalar(swell)
    for (const part of blush) part.visible = a > .4
    dots.visible = h < .5
    dots.scale.setScalar(1 - .1 * h)
    bag.scale.set(1 + .04 * b + .08 * a - .16 * h - .06 * c, 1 - .03 * b - .06 * a + .06 * c - .06 * h, 1)
    j.rotation.set(.1 + .05 * b, -.3 + .1 * a, .42 + .07 * b - .62 * a + .2 * c + .35 * h - 1.7 * s)
    j.position.set(17 * a - 9 * c - 12 * h, 3 * b + 5 * a - 3 * c - 30 * s, 24)
    j.scale.setScalar(1)
  })
}

// ---- vampire squid ---------------------------------------------------------------------------------------------------------

const night = { coat: mix(p.red, p.wine, .5), rib: mix(p.red, p.wine, .15), lining: mix(p.wine, p.pupil, .5), spine: p.pearl, spark: p.core }

// The cloak hangs open like an umbrella with its spines inside. Struck, it goes flat and on over the head, lining out: a
// second cloak, wound the other way, takes the place of the first where both are flat.
function vampire({ body: j, moves }: Rig) {
  const cape = (hem: Joint, up: 1 | -1) => {
    const at = (w: number, v: number, slack: number): V => {
      const r = 9 + 41 * v ** .85 - 11 * slack * v ** 2
      return [r * cos(w), up * (33 * v ** 1.25 - 10 * slack * v ** 2), r * sin(w)]
    }
    for (let i = 0; i < 8; i++) {
      const w = i * PI / 4 + .15, x = cos(w), z = sin(w)
      sheet(hem, 4, 6, (u, v) => at(w + (up < 0 ? u : 1 - u) * PI / 4, v, sin(u * PI)), up < 0 ? night.coat : night.lining, up < 0 ? night.lining : night.coat)
      const on = (v: number, r: number): Knot => { const [a, b, c] = at(w, v, 0); return [a, b, c, r] }
      const [ex, ey, ez] = at(w, 1, 0)
      hem.tube(night.rib, [on(.05, 3.4), on(.4, 3), on(.75, 2.4), on(1, 1.8), [ex + 9 * x, ey + up * 6, ez + 9 * z, .1]], 0, undefined, 3)
      hem.oval(night.spark, ex + 6 * x, ey + up * 4, ez + 6 * z, 2.3, 2.3, 2.3, 0, 1)
      for (let k = 0; k < 5; k++) {
        const [a, b, c] = at(w, .3 + k * .16, 0), out = up > 0 ? 1 : -1
        hem.tube(night.spine, [[a, b, c, 1.9], [a + out * 9 * x, b + up * 2, c + out * 9 * z, .1]], 0, undefined, 1)
      }
    }
  }
  const cloak = j.joint(), turned = j.joint()
  cape(cloak, -1)
  cape(turned, 1)
  const head = j.joint(0, 4)
  head.oval(night.coat, 0, 12, 0, 16, 21, 15.5, 0, 0, night.rib)
  head.oval(night.coat, 0, 0, 0, 13, 10, 13)
  for (const s of [-1, 1]) {
    const ear = head.joint(s * 9, 22, 2)
    ear.tube(night.rib, plump([[-s * 3, -1, 0, 5, 3.4], [s * 6, 3, 0, 7, 3], [s * 15, 9, 0, 8.6, 2.6], [s * 21, 14, 0, 7, 2], [s * 24, 17, 0, 3.4, 1], [s * 25, 18, 0, .1]]), 0, night.coat, 1)
    moves.push(({ t, strike, recoil, sink }) => {
      ear.rotation.set(0, s * (.35 + .4 * sin(t * 2.7)), s * (.12 * sin(t * 2.7) - .5 * strike - .3 * recoil - .6 * sink))
    })
  }
  eye(head, 5, 3, 12.4, 8.6, blue)
  const cloud = j.joint(0, -34)
  for (let i = 0; i < 15; i++) {
    const w = i * 2.4, r = 6 + 5 * (i % 4)
    cloud.oval(i % 3 ? p.core : p.leaf, r * cos(w), -5 * (i % 5) - i, r * sin(w), 2.4 + i % 3, undefined, undefined, 0, 1)
  }
  moves.push(({ breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    const open = 1 + .05 * b - .42 * c + .1 * a - .4 * s, over = 2 * h
    show(cloak, over < 1, open + .2 * over, (1 - .05 * b + .24 * c - .1 * a + .2 * s) * max(.01, 1 - over), open + .2 * over)
    show(turned, over >= 1, lerp(1.2, .82, over - 1), max(.01, over - 1) * 1.15, lerp(1.2, .82, over - 1))
    show(cloud, a > .05, .3 + .8 * a)
    cloud.position.y = a > .05 ? -20 - 34 * a : 0
    j.rotation.set(-.2 + .05 * b + .3 * h, -.46 - .3 * a, .72 + .07 * b + .5 * a - .1 * c - .5 * h - .6 * s)
    j.position.set(12 * a - 8 * c - 9 * h, 3 * b + 3 * a - 30 * s, 40)
    j.scale.setScalar(1)
  })
}

// ---- strawberry squid ------------------------------------------------------------------------------------------------------

const berry = { coat: p.red, dark: mix(p.red, p.wine, .6), belly: mix(p.red, p.pink, .4), seed: p.heat, lamp: mix(p.lemon, p.leaf, .4) }

// Half its face is one eye, turned up to the light; the small one looks down for sparks. The seeds are its lamps.
function strawberry({ body: j, moves }: Rig) {
  const trunk = plump([[-46, 0, 0, 2.1], [-40, 0, 0, 8.4], [-28, 0, 0, 17.4], [-12, 0, 0, 22.6], [1, 0, 0, 21.4], [8, 0, 0, 14]], 16)
  j.tube(berry.coat, trunk, 0, berry.belly, 1)
  for (const s of [-1, 1]) {
    const fin = j.joint(-35)
    fin.fin(berry.dark, soft(fin, [[10, 9 * s], [6, 20 * s], [-6, 24 * s], [-16, 16 * s], [-14, 3 * s], [0, 0]]), 0, 2.2)
    moves.push(({ t, strike, recoil }) => { fin.rotation.x = s * (.3 + .45 * sin(t * 3) + .5 * strike + .6 * recoil) })
  }
  const lamps = j.joint()
  for (let row = 0; row < 6; row++) {
    const x = -35 + row * 7.2, k = trunk.findIndex(q => q[0] > x), [m, n] = [trunk[k - 1]!, trunk[k]!]
    const r = lerp(m[3], n[3], (x - m[0]) / (n[0] - m[0]))
    for (let i = 0; i < 5; i++) {
      const w = -.95 + (i + row % 2 * .5) * .47
      lamps.oval(berry.seed, x, r * sin(w), r * cos(w), 2.1, 1.5, 1.2, 0, 1)
    }
  }
  j.oval(berry.coat, 14, 0, 0, 15, 16, 15, 0, 0, berry.belly)
  const big = j.joint(18, 17, 5)
  big.oval(berry.coat, 0, -1, -4, 16.4, 16.4, 12)
  eye(big, 0, 0, 5, 14.6, berry.lamp)
  const lid = big.joint()
  lid.oval(berry.dark, 0, 0, 6, 16, 16, 13)
  lid.tube(p.pupil, [[-13, 2, 13.4, .3], [-7, -2.6, 18, 1.3], [0, -4.4, 19.2, 1.5], [7, -2.6, 18, 1.3], [13, 2, 13.4, .3]], 0, undefined, 3)
  j.oval(berry.dark, 21, -9, 9.6, 7.4, 7, 4.4)
  eye(j, 22, -9, 12.8, 5.2, blue)
  for (let i = 0; i < 8; i++) {
    const w = i * PI / 4 + .3, y = sin(w), z = cos(w), len = 1 + .14 * sin(i * 2.2)
    const path: Knot[] = [[23, y * 9, z * 8, 5], [38, y * 14, z * 12, 4], [56 * len, y * 15, z * 14, 2.9], [70 * len, y * 21, z * 14, 1.9], [78 * len, y * 29, z * 12, .1]]
    const arm = limb(j, i % 2 ? berry.coat : berry.dark, path, berry.belly)
    // Each seed sits on the skin of the side towards us.
    for (const k of [2, 4, 6]) {
      const [a, b, c, r] = plump(path)[k]!
      arm.oval(berry.seed, a - 23, b - y * 9, c - z * 8 + .9 * r, 1.7, 1.3, .8, 0, 1)
    }
    moves.push(({ t, coil, strike, recoil, sink }) => {
      const jab = strike * (i % 2 ? 1 : .55)
      arm.rotation.z = .1 * sin(t * 2 + i * 1.7) - y * (.24 * coil - .4 * recoil) - .3 * sink * (1 - y)
      arm.rotation.y = z * .2 * coil
      arm.scale.set(1 + .5 * jab - .2 * coil - .4 * recoil, 1 - .3 * jab, 1)
    })
  }
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s }) => {
    // It winks shut when it is hurt, and every light of it goes out.
    const shut = max(h, s)
    lid.visible = shut > .02
    lid.scale.setScalar(lerp(.86, 1.08, shut))
    show(lamps, shut < .6, 1 + .014 * sin(t * 4) + .02 * a - .09 * shut)
    big.rotation.set(-.42 + .1 * sin(t * .8), .24 + .16 * sin(t * .55) + .3 * a, 0)
    j.rotation.set(.1 + .04 * b - .5 * a + .3 * c, -.3 + .06 * b, -.62 + .06 * b + .34 * a - .16 * c + .7 * h - .4 * s)
    j.position.set(18 * a - 10 * c - 12 * h, 3 * b + 2 * a + 7 * h - 30 * s, 28)
    j.scale.setScalar(1)
  })
}

export const arms = {
  flapjack_octopus: { home: 'sparks', make: flapjack },
  cuttlefish: { home: 'sparks', make: cuttlefish },
  humboldt_squid: { home: 'blue', make: humboldt },
  nautilus: { home: 'blue', make: nautilus },
  octopus_squid: { home: 'sparks', make: octopusSquid },
  argonaut: { home: 'blue', make: argonaut },
  turncoat_octopus: { home: 'sparks', make: turncoat },
  vampire_squid: { home: 'sparks', make: vampire },
  strawberry_squid: { home: 'sparks', make: strawberry },
} satisfies Record<string, Made>
