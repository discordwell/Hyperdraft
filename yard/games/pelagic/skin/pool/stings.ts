// Stinging jellies, those who steal their sting, and the crowded and the old of the seeps. Keys are the cards' keys with
// an underscore for a hyphen.
import * as T from 'three'
import { outline, p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import { eye, type Joint, type Knot, type V } from '../sculpt.ts'
import type { Made } from './make.ts'

const { sin, cos, PI, max, min, abs } = Math
const { lerp, smoothstep: ease } = T.MathUtils
const TAU = 2 * PI

/** A shade between two of the palette's colours. */
const mix = (a: string, b: string, k: number) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString()

/**
 * A skin stretched over a grid: `u` runs across, `v` down, and it faces the side where across, down and out are a right
 * hand. Its normals are the surface's own, so two pieces of one surface meet without a seam.
 */
function sheet(j: Joint, across: number, down: number, at: (u: number, v: number) => V, color: string, lining?: string, finish = 0) {
  const cols = j.detail ? across * 3 : across, rows = j.detail ? down * 3 : down, e = .01
  const points: number[] = [], normals: number[] = [], faces: number[] = []
  const vec = (u: number, v: number) => new T.Vector3(...at(u, v))
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
    const u = c / cols, v = r / rows, n = points.length / 3
    const a = T.MathUtils.clamp(u, e, 1 - e), b = T.MathUtils.clamp(v, e, 1 - e)
    points.push(...at(u, v))
    normals.push(...vec(a + e, b).sub(vec(a - e, b)).cross(vec(a, b + e).sub(vec(a, b - e))).normalize().toArray())
    if (r && c) faces.push(n - cols - 2, n - cols - 1, n, n - cols - 2, n, n - 1)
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

/**
 * A frilled arm, drawn straight down from the joint: a stalk with a ruffle along each side. `wide` is half its breadth at a
 * place along it (0 to 1), `folds` how often it is gathered. It is matt, so that the folds are shaded and not all edge.
 */
function frill(j: Joint, long: number, wide: (v: number) => number, folds: number, turn: number, color: string, lining: string) {
  const at = (u: number, v: number): V => {
    const e = 1 - 2 * u, w = wide(v), a = v * folds * TAU, side = abs(e) ** 1.3
    const x = e * w * (1 + .12 * side * cos(a + (e > 0 ? 0 : 2.2))), z = .62 * w * side * sin(a + (e > 0 ? 0 : 2.2)), way = turn + .7 * v
    return [x * cos(way) + z * sin(way), -long * v, z * cos(way) - x * sin(way)]
  }
  sheet(j, 6, Math.ceil(folds * 5), at, color, lining, 6)
  j.tube(color, Array.from({ length: 9 }, (_, i): Knot => [0, -long * i / 8, 0, max(.2, .2 * wide(i / 8))]), 6, undefined, 2)
}

type Lie = { turn: (u: number) => number, taut?: number, spread?: number, ripple?: (u: number) => number }

/**
 * A long part in one skin, drawn straight down from the joint, `long` in all. In each frame it is laid on a line that is
 * turned as `turn` says at each `u` of its way (0 to 1), `taut` times as long and `spread` times as broad, and stands out by `ripple`.
 */
function supple(j: Joint, long: number) {
  const n = 32, step = long / n, line = Array.from({ length: n + 1 }, () => ({ x: 0, y: 0, z: 0, a: 0, slope: 0 }))
  let drawn: ArrayLike<number> = [], facing: ArrayLike<number> = [], laid = false
  return ({ turn, taut = 1, spread = 1, ripple = () => 0 }: Lie) => {
    line.forEach((to, i) => {
      const from = line[i - 1], a = turn((i - .5) / n)
      to.x = from ? from.x + step * taut * sin(a) : 0
      to.y = from ? from.y - step * taut * cos(a) : 0
      to.z = ripple(i / n)
      to.a = turn(i / n)
      to.slope = from ? (from.z - to.z) / step : 0
    })
    // Where a point goes, and into `leans` the cosine and the sine of the turn there and the slope of the ripple.
    const leans: V = [1, 0, 0]
    const at = (x: number, y: number, z: number): V => {
      const s = T.MathUtils.clamp(-y / step, 0, n), i = min(n - 1, Math.floor(s)), k = s - i, from = line[i]!, to = line[i + 1]!
      const a = lerp(from.a, to.a, k), up = (y + s * step) * taut, across = x * spread, c = cos(a), d = sin(a)
      leans[0] = c
      leans[1] = d
      leans[2] = lerp(from.slope, to.slope, k)
      return [lerp(from.x, to.x, k) + across * c - up * d, lerp(from.y, to.y, k) + across * d + up * c, z + lerp(from.z, to.z, k)]
    }
    const mesh = j.children.find(child => child instanceof T.Mesh)
    if (!mesh) {
      // The flat drawing has no mesh. It is laid once, at rest.
      if (!laid) j.deform(at)
      laid = true
      return
    }
    const place = mesh.geometry.getAttribute('position'), normal = mesh.geometry.getAttribute('normal')
    if (!drawn.length) {
      drawn = place.array.slice()
      facing = normal.array.slice()
      mesh.traverse(it => { it.frustumCulled = false })
    }
    for (let i = 0; i < drawn.length; i += 3) {
      const [x, y, z] = at(drawn[i]!, drawn[i + 1]!, drawn[i + 2]!), [c, d, slope] = leans
      const nx = facing[i]!, nz = facing[i + 2]!, ny = facing[i + 1]! - slope * nz
      place.array[i] = x
      place.array[i + 1] = y
      place.array[i + 2] = z
      normal.array[i] = nx * c - ny * d
      normal.array[i + 1] = nx * d + ny * c
      normal.array[i + 2] = nz
    }
    place.needsUpdate = normal.needsUpdate = true
  }
}

// ---- mauve stinger ---------------------------------------------------------------------------------------------------------

const mauve = { bell: mix(p.lure, p.pink, .5), under: mix(p.lure, p.wine, .35), wart: mix(p.lure, p.wine, .5), lit: p.core, arm: mix(p.lure, p.pink, .25), frill: mix(p.lure, p.pearl, .6), fold: mix(p.lure, p.wine, .22) }

// Warts all over its bell, and they sting as its arms do: so it rams. It lights up when it is touched.
function mauveStinger({ body: j, moves }: Rig) {
  const bell = j.joint(0, 10), lamps = [0, 1, 2].map(() => bell.joint(0, 4))
  const at = (a: number, q: number, out = 1): V => {
    const r = 25 * out * sin(q) ** .86
    return [r * cos(a), 25 * out * cos(q), r * sin(a)]
  }
  for (let i = 0; i < 8; i++) sheet(bell, 3, 6, (u, v) => {
    const hem = ease(v, .8, 1), [x, y, z] = at((i + u) * TAU / 8, v * 1.86, 1 - .1 * hem)
    return [x, y - hem * 5 * sin(PI * u) ** .7, z]
  }, mauve.bell, mauve.under)
  for (const [q, n, off, r] of [[.05, 1, 0, 3.6], [.62, 6, .35, 3.8], [1.12, 9, .1, 3.7], [1.58, 11, .3, 3.2]] as const) {
    for (let i = 0; i < n; i++) {
      const a = off + i * TAU / n
      bell.oval(mauve.wart, ...at(a, q, 1.01), r)
      const [x, y, z] = at(a, q, 1.01)
      lamps[(i * 2 + n) % 3]!.oval(mauve.lit, x, y - 4, z, r * .92, r * .92, r * .92, 0, 1)
    }
  }
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 2 + .5, x = cos(a), z = sin(a), arm = bell.joint(5 * x, -3, 5 * z)
    frill(arm, 60 - 8 * (i % 2), v => 9 * (1 - v) ** .6 + .3, 3.5, i * 1.9, mauve.frill, mauve.fold)
    moves.push(({ t, strike, recoil, coil }) => {
      arm.rotation.z = x * (.2 - .25 * strike) + .1 * sin(t * 1.8 - 1 + i)
      arm.scale.y = 1 + .15 * strike - .3 * coil - .45 * recoil
    })
  }
  for (let i = 0; i < 8; i++) {
    const a = (i + .5) * PI / 4, x = cos(a), z = sin(a), arm = bell.joint(21 * x, -7, 21 * z), len = 1 + .12 * sin(i * 2.6)
    arm.tube(i % 2 ? mauve.arm : mauve.bell, [[0, 2, 0, 2.2], [13 * x, -4, 13 * z, 2], [26 * x, -17 * len, 24 * z, 1.7],
      [29 * x, -36 * len, 27 * z, 1.5], [39 * x, -49 * len, 34 * z, 1.2], [53 * x, -46 * len, 42 * z, .3]], 0, undefined, 6)
    moves.push(({ t, breath, coil, strike, recoil, sink }) => {
      const fold = .12 * sin(t * 2.1 - 1.2) + .3 * coil + .62 * strike - .75 * recoil + .4 * sink
      arm.rotation.set(z * fold, 0, -x * fold + .06 * sin(t * 1.4 + i * 1.7))
      arm.scale.y = 1 + .04 * breath + .25 * strike - .2 * recoil - .2 * coil
    })
  }
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s, leave }) => {
    const pulse = sin(t * 2.1), glow = max(a, h)
    bell.scale.set(1 + .07 * pulse * (1 - a) + .1 * c - .1 * a + .1 * h - .14 * s, 1 - .06 * pulse * (1 - a) - .12 * c + .14 * a - .2 * h - .22 * s, 1 + .07 * pulse + .08 * c)
    // At rest its light runs over it a few warts at a time.
    lamps.forEach((lamp, i) => { lamp.scale.setScalar(.84 + .27 * max(glow, ease(sin(t * 1.3 - i * TAU / 3), -.1, .5)) * (1 - s)) })
    j.rotation.set(.3 + .04 * b, 0, -.32 + .05 * b + .35 * c - 1.2 * a + .5 * h - .9 * s)
    j.position.set(24 * a - 14 * c - 12 * h, 3 * b + 2 * a + 5 * h - 32 * s + 40 * leave, 30)
    j.scale.setScalar(1)
  })
}

// ---- sea nettle ------------------------------------------------------------------------------------------------------------

const nettle = { gold: mix(p.heat, p.cream, .22), stripe: mix(p.red, p.cloak, .45), under: mix(p.heat, p.cloak, .4), frills: [mix(p.cream, p.foam, .5), mix(p.cream, p.cloak, .22), mix(p.cream, p.cloak, .08)], fold: mix(p.cream, p.cloak, .45), arm: mix(p.red, p.cloak, .4) }

// It swims with arms three times as long as itself behind it, and strikes by turning over: they come round like whips, the ends last.
function seaNettle({ body: j, moves }: Rig) {
  const head = j.joint(), bell = head.joint(), n = 16
  for (let i = 0; i < n; i++) {
    // The stripes are narrow at the crown and widen to the hem.
    const dark = i % 2 === 1
    sheet(bell, dark ? 1 : 2, 7, (u, v) => {
      const q = v * 1.75, half = dark ? .06 + .3 * v : .94 - .3 * v
      const a = (i + .5 + (u - .5) * 2 * half) * TAU / n, hem = ease(v, .86, 1)
      const r = 25 * sin(q) ** .9
      return [r * cos(a), 27 * cos(q) - 2 - hem * 3.4 * abs(cos((i + .5 + (u - .5) * 2 * half) * PI / 2 + PI / 4)), r * sin(a)]
    }, dark ? nettle.stripe : nettle.gold, nettle.under)
  }
  // Every arm is one skin, and bends as a rope of so many parts would.
  const trail = (arm: Joint, long: number, parts: number, lag: number, curl: number) => {
    const lay = supple(arm, long)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      // Half way round, the ends are still where they were.
      const whip = 4 * strike * (1 - strike), sway = (k: number) => sin(t * 1.9 - k * 1.05 - lag) * (1 - .55 * strike)
      const root = .12 * sway(0) - .5 * recoil
      lay({
        taut: 1 + .5 * strike - .3 * recoil,
        turn: u => {
          const k = max(0, u) * parts
          return root + .19 * k ** .8 * sway(k * .8) - whip * .42 * k + strike * .05 * k * k - coil * .2 * k + recoil * curl * k + sink * .12 * k
        }
      })
    })
  }
  for (let i = 0; i < 3; i++) {
    const a = i * TAU / 3 + .9, arm = head.joint(9 * cos(a), 2, 12 - 12 * i), long = 156 - 14 * i
    frill(arm, long, v => 11 * (1 - v ** 1.5) ** .8 + .2, 8, [.35, -.3, .75][i]!, nettle.frills[i]!, nettle.fold)
    trail(arm, long, 6, i * .8, .95)
  }
  for (let i = 0; i < 5; i++) {
    const a = (i + .3) * TAU / 5, arm = head.joint(21 * cos(a), -5, 21 * sin(a)), long = 120 - 12 * (i % 3)
    arm.oval(nettle.arm, 0, 3, 0, 2.2)
    arm.tube(nettle.arm, Array.from({ length: 9 }, (_, k): Knot => [1.5 * sin(k * 2.1 + i) * min(1, k), 3 - (long + 3) * k / 8, 0, 2.2 - .25 * k]), 0, undefined, 4)
    trail(arm, long, 3, 1 + i * 1.3, .42)
  }
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s, leave }) => {
    const pulse = sin(t * 1.9)
    bell.scale.set(1 + .07 * pulse + .1 * c - .2 * h - .1 * s, 1 - .07 * pulse - .1 * c + .12 * a - .1 * h - .2 * s, 1 + .07 * pulse)
    j.rotation.set(.18, .1, -1.12 + .05 * b - .25 * c + 2.5 * a + .5 * h + .5 * s)
    j.position.set(34 - 34 * a - 10 * h, 14 + 3 * b + 10 * a + 6 * h - 32 * s + 40 * leave, 30)
    j.scale.setScalar(1)
  })
}

// ---- lion's mane -----------------------------------------------------------------------------------------------------------

const ember = mix(p.red, p.heat, .3), rust = mix(p.red, p.heat, .1)
const lion = { crown: mix(rust, p.pupil, .66), rib: mix(rust, p.pupil, .2), hem: mix(rust, p.pupil, .3), under: mix(rust, p.pupil, .6), locks: [ember, mix(p.red, p.cloak, .4), mix(ember, p.heat, .4), mix(ember, p.cream, .35)] }

// The widest bell in the sea over a mane that never ends. It climbs over a foe and lets the whole of it down.
function lionsMane({ body: j, moves }: Rig) {
  const bell = j.joint(0, 20)
  for (let i = 0; i < 8; i++) {
    const at = (u: number, v: number): V => {
      const a = (i + u) * TAU / 8 + .2, q = v * 1.7, hem = ease(v, .5, 1)
      const lobe = abs(sin(PI * u)) ** .45 * (1 - .16 * hem * sin(PI * u) ** 12)
      const r = 54 * sin(q) ** .95 * (1 - .26 * hem * (1 - lobe))
      return [r * cos(a), 22 * cos(q) - 6 * hem * lobe, r * sin(a)]
    }
    sheet(bell, 6, 4, (u, v) => at(u, v * .62), lion.crown)
    sheet(bell, 6, 3, (u, v) => at(u, .62 + v * .38), i % 2 ? lion.hem : mix(lion.hem, ember, .5), lion.under)
    bell.tube(lion.rib, [.1, .22, .34, .46, .58].map((v, k): Knot => { const [x, y, z] = at(.5, v); return [x, y, z, [.1, 1.5, 2.2, 1.7, .1][k]!, [.1, .9, 1.1, .9, .1][k]!] }), 0, undefined, 3)
  }
  for (let k = 0; k < 9; k++) {
    const a = (k + .5) * TAU / 9, x = cos(a), z = sin(a), lock = bell.joint(23 * x, -4, 20 * z)
    for (let i = 0; i < 5; i++) {
      const o = i / 4 - .5, side = o * 26, inner = i % 2 ? 1 : .45
      const px = 12 * x * inner - z * side, pz = 10 * z * inner + x * side * .8
      const long = 78 + 13 * sin(k * 2.3 + i * 1.9) - 22 * inner, w = 5 * sin(k * 1.7 + i * 2.7)
      lock.tube(lion.locks[(k + i * 2 + (i >> 1)) % 4]!, [[px, 3, pz, 2.8], [px * 1.08 + w, -long * .3, pz * 1.05, 3.3], [px * 1.12 - w, -long * .64, pz * 1.1, 2.5],
        [px * 1.3 + x * 9 + w * 1.6, -long, pz * 1.2, .15]], 0, undefined, 6)
    }
    moves.push(({ t, coil, strike, recoil, sink }) => {
      const sway = .09 * sin(t * 1.3 - .8 - a) + .05 * sin(t * 2.1 + k * 2)
      const out = .27 + .07 * sin(t * 1.3 - 1.4) + .42 * strike - .42 * coil + .15 * recoil + .6 * sink
      lock.rotation.set(-z * out, 0, x * out + sway * (1 - sink) + recoil * .55)
      lock.scale.set(1, 1 + .5 * strike - .1 * coil - .4 * recoil - .25 * sink, 1)
    })
  }
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s, leave }) => {
    const pulse = sin(t * 1.3)
    bell.scale.set(1 + .06 * pulse - .24 * c + .16 * a - .14 * h, 1 - .1 * pulse + .5 * c - .1 * a - .3 * h - .45 * s, 1 + .06 * pulse - .2 * c + .1 * a)
    j.rotation.set(.24, 0, -.1 + .03 * b - .1 * c + .5 * a + .3 * h - .25 * s)
    j.position.set(14 * a - 12 * c - 12 * h, 3 * b - 10 * c + 26 * a + 3 * h - 32 * s + 40 * leave, 40)
    j.scale.setScalar(1)
  })
}

/** A body's few knots with its girth drawn through them as one soft line, as its middle is. */
function plump(path: Knot[], n = 12): Knot[] {
  const line = new T.CatmullRomCurve3(path.map(([x, y, z]) => new T.Vector3(x, y, z)))
  const girth = new T.CatmullRomCurve3(path.map(([, , , r, deep], i) => new T.Vector3(i, r, deep ?? r)))
  return Array.from({ length: n + 1 }, (_, i): Knot => {
    const at = line.getPoint(i / n), g = girth.getPoint(i / n)
    return [at.x, at.y, at.z, max(.1, g.y), max(.1, g.z)]
  })
}

/** A limb with a round root, so that it grows out of the body and does not end in a cut. */
function limb(j: Joint, color: string, path: Knot[], belly?: string, steps = 4) {
  const [x, y, z, a, b = a] = path[0]!
  j.oval(color, x, y, z, a, a, b, 0, 0, belly)
  return j.tube(color, path, 0, belly, steps)
}

// ---- blanket octopus -------------------------------------------------------------------------------------------------------

const blanket = { coat: mix('#637996', p.drift, .3), belly: p.pearl, cape: mix(p.red, p.wine, .3), lining: mix(p.red, p.pink, .4), cup: p.pearl, patch: p.lure }

// Four of her eight arms are as long as she is again and again, and carry a web between them: she wears it like a cape.
// Threatened, she swings the whole of it over her head and snaps it out at a foe like a towel.
function blanketOctopus({ body: j, moves }: Rig) {
  const her = j.joint(0, 0, 10), cape = j.joint(-2, 2), long = 94
  her.oval(blanket.coat, 10, 15, -3, 17.5, 21, 16.5, -.55, 3, blanket.belly)
  her.oval(blanket.coat, 1, 0, 0, 14, 12.5, 13, 0, 3, blanket.belly)
  eye(her, 6, 2.5, 11.5, 7.4, p.heat)
  // Her other four are short.
  for (const [x, y, z, turn, size] of [[9, -5, 5, -.3, 1], [4, -8, 8, -1.05, .95], [-3, -8, 6, -1.75, .9], [-8, -5, 8, -2.5, .85]] as const) {
    const arm = her.joint(x, y, z)
    limb(arm, blanket.coat, ([[0, 0, 0, 5], [11, -2, 1, 4.1], [22, -4, 2, 3], [31, 1, 3, 2.2], [30, 8, 3, 1.5], [25, 8, 3, .2]] as const).map(([a, b, c, r]): Knot => [a * size, b * size, c, r * size]), blanket.belly)
    moves.push(({ t, strike, recoil, coil, sink }) => {
      arm.rotation.z = turn + .1 * sin(t * 2.2 + x) + .3 * strike * (turn + 1.6) - .3 * coil - .5 * recoil * (turn + 1.4) + .3 * sink
      arm.scale.x = 1 + .1 * strike - .25 * recoil
    })
  }
  // The cape is drawn hanging straight down: half its breadth at a place along it, 0 at her head and 1 at the hem.
  const wide = (s: number) => 6 + 29 * sin(PI * (.03 + .45 * min(1, s))) ** 1.1, ribs = [-1, -.36, .36, 1]
  for (let row = 0; row < 3; row++) {
    // Three webs, one between each arm and the next, bellied out and cut away at the hem. Each has its own row of eyes,
    // so that the flat drawing (profile.ts) lays them over their own cloth.
    const at = (u: number, s: number, proud = 0): V => [lerp(ribs[row + 1]!, ribs[row]!, u) * wide(s), -long * s, 5 * sin(PI * u) * ease(s, 0, .3) + proud]
    sheet(cape, 4, 12, (u, v) => at(u, v * (1 - .15 * sin(PI * u))), blanket.cape, blanket.lining)
    for (const [i, s] of [.3, .49, .69].entries()) {
      const r = 3.4 + 1.7 * i, across = r / (wide(s) * .7)
      sheet(cape, 4, 5, (u, v) => {
        const lat = (v - .5) * PI
        return at(.5 + (2 * u - 1) * cos(lat) * across, s + sin(lat) * r * 1.15 / long, 1.3)
      }, blanket.patch)
    }
  }
  for (const e of ribs) {
    const edge = abs(e) === 1, r = edge ? 4.4 : 3.2, end = wide(1) * e
    const path = [0, .15, .32, .5, .68, .85, 1].map((s): Knot => [e * wide(s), -long * s, 2, r * (1 - .62 * s)])
    cape.tube(blanket.coat, [...path, [end * 1.05, -long * 1.1, 2, r * .3], [end * 1.05 + e * 5, -long * 1.17, 2, r * .22], [end * 1.05 + e * 9, -long * 1.12, 2, .15]], 0, undefined, 4)
    for (let i = 0; i < 12; i++) {
      const s = .17 + i * .07, size = r * (1 - .62 * s) * .5
      cape.oval(blanket.cup, e * wide(s), -long * s, 2 + r * (1 - .62 * s) * .8, size, size, size * .6)
    }
  }
  // The arms' ends reach past the hem.
  const lay = supple(cape, 1.2 * long)
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s, leave }) => {
    const live = 1 - s
    lay({
      taut: 1 + .3 * a - .22 * c - .3 * h + .25 * leave,
      spread: 1 + .05 * b - .3 * c - .3 * h + .1 * a,
      ripple: way => 5.5 * sin(t * 1.9 - way * 8.5) * min(1, 2.8 * way),
      turn: way => {
        // It streams out behind her; it goes over her head to the front, the hem last.
        const u = 1.2 * way
        return -PI / 2 - PI * 1.03 * ease(a, .12 * u, .76 + .2 * u) + .2 * sin(t * 1.9 - u * 4.2) * min(1, .35 + u) * live * (1 - .7 * a)
          - .35 * c * u + 1.5 * h * u + s * (.9 - .5 * u)
      }
    })
    her.rotation.z = .05 * b + .3 * a + .2 * c + .35 * h - .5 * s
    her.scale.set(1 + .04 * sin(t * 2.2) - .1 * h, 1 - .04 * sin(t * 2.2) + .08 * h, 1)
    j.rotation.set(.2, -.12 + .05 * b, .04 * b + .06 * a)
    j.position.set(20 - 52 * a + 6 * c - 8 * h, 2.5 * b - 6 * a - 30 * s + 40 * leave, 40)
    j.scale.setScalar(1)
  })
}

// ---- boxer crab ------------------------------------------------------------------------------------------------------------

const boxer = { line: mix(p.red, p.pupil, .45), tiles: [p.cream, mix(p.heat, p.cream, .45), mix(ember, p.cream, .5)], leg: p.cream, band: mix(p.red, p.pupil, .3), bud: p.light, arm: p.core, tip: p.lure }

/** An oval's near side laid with tiles, the dark ground showing between them: each takes the ground nearest its own middle. */
function tiled(j: Joint, [a, b, c]: V, seeds: readonly [x: number, y: number][], inks: readonly string[], gap: number) {
  seeds.forEach(([x, y], i) => {
    const reach = (way: number) => min(.62, ...seeds.filter(s => s[0] !== x || s[1] !== y).map(([u, v]) => {
      const lean = cos(way - Math.atan2(v - y, u - x))
      return lean > .05 ? (Math.hypot(u - x, v - y) / 2 - gap) / lean : 9
    }))
    sheet(j, 9, 2, (u, v) => {
      const way = -u * TAU, r = reach(way) * v, lon = x + r * cos(way), lat = y + r * sin(way), k = 1.035 - .02 * v ** 4
      return [a * k * sin(lon) * cos(lat), b * k * sin(lat), c * k * cos(lon) * cos(lat)]
    }, inks[i % inks.length]!)
  })
}

// It boxes with a live anemone in each claw: a dancer on its toes, its guard up, then one straight jab.
function boxerCrab({ body: j, moves }: Rig) {
  const trunk = j.joint()
  // The ground lies a little back, so that the flat drawing (profile.ts) lays every tile over it.
  trunk.oval(boxer.line, 0, 0, -8, 27, 17, 17)
  // The rest of it closes the shell at the edges, where the tiles turn away. The flat drawing leaves out a lining.
  sheet(trunk, 14, 7, (u, v) => {
    const way = u * TAU, r = v * 2.4
    return [27 * sin(r) * cos(way), 17 * sin(r) * sin(way), 17 * cos(r)]
  }, '', boxer.line)
  const seeds: [number, number][] = []
  for (const [y, n, off] of [[-.62, 4, .25], [-.08, 5, 0], [.45, 5, .3], [.95, 4, 0]] as const) {
    for (let i = 0; i < n; i++) seeds.push([(i - (n - 1) / 2) * (2.7 / n) * (1 + .5 * max(0, y)) + off * .5, y + .12 * sin(i * 2.4 + n)])
  }
  tiled(trunk, [27, 17, 17], seeds, boxer.tiles, .045)
  for (const s of [-1, 1]) {
    trunk.tube(boxer.leg, [[s * 6, 5, 13, 2.6], [s * 7.5, 11, 17, 2.4]])
    eye(trunk, s * 7.8, 13, 18, 5, p.leaf)
  }
  const legs = [0, 1, 2].flatMap(i => [-1, 1].map(s => {
    const leg = j.joint(s * (17 + i * 2.4), -7, 8 - i * 8), wide = 12 + i * 6
    const line = limb(leg, boxer.leg, [[0, 0, 0, 3], [s * wide * .55, 2 + i * 3, 1, 3], [s * wide, -7 + i * 2, 1, 2.5], [s * (wide + 2), -23 + i * 3, 1, .3]])
    for (const u of [.22, .5, .74]) {
      const [a, b] = [line.getPoint(u - .045), line.getPoint(u + .045)]
      leg.tube(boxer.band, [[a.x, a.y, a.z, 3.5 - u * .9], [b.x, b.y, b.z, 3.4 - u]], 0, undefined, 2)
    }
    return { leg, s, i }
  }))
  const arms = [-1, 1].map(s => {
    const upper = j.joint(s * 20, 1, 11), fore = upper.joint(19), glove = fore.joint(17)
    limb(upper, boxer.leg, [[0, 0, 0, 4], [10, -1, 0, 4.2], [19, 0, 0, 3.4]])
    limb(fore, boxer.leg, [[0, 0, 0, 3.8], [9, 0, 0, 4.4], [17, 0, 0, 3]])
    for (const [on, x, y] of [[upper, 11, -.6], [fore, 8, 0]] as const) on.tube(boxer.band, [[x - 2, y, 1, 5], [x + 2, y, 1, 5]], 0, undefined, 2)
    for (const y of [-1, 1]) glove.tube(boxer.leg, [[-3, y * 2, 3, 2.4], [3, y * 7, 5, 2], [9, y * 8, 7, .3]], 0, undefined, 3)
    // The anemone, its mouth away from the claw.
    const bloom = glove.joint(8)
    bloom.oval(boxer.bud, 0, 0, 0, 9.5, 9.5, 9.5)
    for (let i = 0; i < 26; i++) {
      const up = 1 - 1.72 * (i + .5) / 26, a = i * 2.4, r = Math.sqrt(1 - up * up), n: V = [up, r * cos(a), r * sin(a)]
      if (n[2] < -.75) continue
      const len = 17 + 2.4 * sin(i * 1.9), sag = 2 * sin(i * 3.1)
      bloom.tube(boxer.arm, [[n[0] * 7, n[1] * 7, n[2] * 7, 2.6], [n[0] * len * .75, n[1] * len * .75 + sag, n[2] * len * .75, 2.2], [n[0] * len, n[1] * len + sag * .4, n[2] * len, 1.7]], 0, undefined, 2)
      bloom.oval(boxer.tip, n[0] * len, n[1] * len + sag * .4, n[2] * len, 2.55, 2.55, 2.55, 0, 1)
    }
    return { s, upper, fore, glove, bloom }
  })
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s, leave }) => {
    const live = 1 - s, hop = abs(sin(t * 2.6)) * live, side = sin(t * 1.3) * live
    for (const { upper, fore, glove, bloom, s: hand } of arms) {
      // Right hand jabs; the left stays by the face. Hurt, it hides behind both.
      const lead = hand > 0, roll = .22 * sin(t * 2.6 + (lead ? 0 : 1.7)) * live
      const shoulder = lead ? lerp(-.12, .5, c) + .22 * a + .9 * h : PI - .35 - .1 * c - 1.1 * a - 1.0 * h
      const elbow = lead ? lerp(1.12, 2.3, c) * (1 - a) - .06 * a + .75 * h : -1.05 - .2 * c - .45 * a - .7 * h
      upper.rotation.z = shoulder + roll * (1 - a) - 1.1 * s * hand
      fore.rotation.z = elbow - roll * 1.3 * (1 - a) + .5 * s * hand
      upper.scale.setScalar(1 + (lead ? .38 * a : 0))
      glove.rotation.z = lead ? -.5 * (1 - a) * (1 - h) : .4 * (1 - h)
      bloom.scale.setScalar(1 + .05 * sin(t * 3 + hand) + (lead ? .22 * a : 0) - .1 * h)
      bloom.rotation.x = .16 * sin(t * 1.7 + hand)
    }
    legs.forEach(({ leg, s: hand, i }) => {
      leg.rotation.z = hand * (.1 * sin(t * 2.6 + i * 2 + hand) * live - .1 * hop) - .3 * a + .24 * c + .2 * h * hand + s * hand * .5
      leg.scale.y = 1 + .12 * hop - .3 * h - .1 * c
    })
    j.rotation.set(.16 + .06 * b, .3 + .1 * side - .5 * c + .45 * a, -.05 * side + .12 * c - .16 * a + .18 * h - 2.7 * s)
    j.position.set(4 * side - 12 * c + 25 * a - 13 * h, 3.4 * hop - 3 * c - 5 * h - 30 * s + 40 * leave, 36)
    j.scale.setScalar(1)
  })
}

// ---- hoff crab -------------------------------------------------------------------------------------------------------------

const hoff = { coat: p.paper, mate: mix(p.paper, p.opal, .75), under: p.opal, hair: [.6, .42, .78].map(k => mix(ember, p.pupil, k)) }

// White, upright, and as shaggy down the front as the man it is named for. It never stands alone: two more hold its
// shoulders, and all three go in together, chest first.
function hoffCrab({ body: j, moves }: Rig) {
  // `side` is the shoulder one stands at: 0 is the one in front. Of the two behind, only what it leaves in sight is made.
  const one = (x: number, y: number, z: number, size: number, lag: number, side: -1 | 0 | 1) => {
    const self = j.joint(x, y, z), near = side === 0, coat = near ? hoff.coat : hoff.mate, hands = near ? [-1, 1] : [side]
    self.tube(coat, plump([[-14, -25, 0, .2], [-9, -19, 0, 7, 8], [-5, -10, 0, 13, 12], [0, 4, 0, 17, 13.5], [1, 17, 0, 15.5, 13], [2, 27, 0, 11, 11], [3, 33, 0, .4]], 10), 0, hoff.under, 1)
    if (near) for (let i = 0; i < 3; i++) self.oval(i % 2 ? hoff.under : coat, -14 - i * 5, -20 - i * 1.5 + i * i, -2, 6.9 - i, 5.4 - i * .7, 6.9 - i, .3 - i * .4)
    // Blank eyes under a short beak, and two feelers.
    self.tube(coat, [[3, 26, 9, 4], [5, 26, 15, 2.8], [6, 24.6, 20, .3]], 0, hoff.under, 2)
    for (const s of [-1, 1]) {
      self.oval(p.dusk, 4 + s * 7.4, 24, 11 - s, 3, 2.8, 2.2)
      self.tube(coat, [[4 + s * 4, 29, 6, 1.7], [6 + s * 9, 39, 7, 1.4], [8 + s * 17, 42, 7, .2]], 0, undefined, 3)
    }
    const tops = [0, 1, 2, 3, 4].map(r => 16 - r * (near ? 6.6 : 9))
    const fur = (near ? [[7, 1.15], [8, 1.3], [7, 1.15], [5, .8], [3, .42]] as const : [[5, 1.1], [5, 1], [3, .5]] as const).map(([count, half], r) => {
      const row = self.joint(0, tops[r])
      for (let i = 0; i < count; i++) {
        const a = .12 + ((i + .5) / count * 2 - 1) * half, w = sin(i * 2.7 + r * 1.9), long = (near ? 13 : 14) + 3 * sin(i * 1.9 + r * 3)
        row.tube(hoff.hair[(i * 2 + r) % 3]!, [[15 * sin(a), 3, 12 * cos(a), 1.95], [18.4 * sin(a) + w, -1, 15.6 * cos(a) + 1, 2.9], [19 * sin(a) - w * 2, -long * .6, 16 * cos(a) + 1.4, 2.3], [18 * sin(a) + w * 3.4, -long, 15.4 * cos(a) + 1, .2]], 0, undefined, 3)
      }
      return row
    })
    const legs = hands.map(s => {
      const set = self.joint(s * 9, -12, 2)
      for (let i = 0; i < (near ? 3 : 2); i++) limb(set, coat, [[0, 0, 4 - i * 5, 3.8], [s * (10 + i * 7), 3 + i * 4, 6 - i * 6, 3.8], [s * (15 + i * 9), -9 + i * 3, 7 - i * 6, 2.9], [s * (14 + i * 9), -21 + i * 2, 7 - i * 6, .3]], hoff.under)
      return { s, set }
    })
    const arms = hands.map(s => {
      const upper = self.joint(s * 14, 13, 4), fore = upper.joint(17), hand = fore.joint(14)
      limb(upper, coat, [[0, 0, 0, 4.6], [8, 0, 0, 5.4], [17, 0, 0, 4.2]], hoff.under)
      limb(fore, coat, [[0, 0, 0, 4.4], [7, 0, 0, 4.8], [14, 0, 0, 3.4]], hoff.under)
      hand.oval(coat, 4, 0, 0, 7.6, 6, 5.4, 0, 0, hoff.under)
      for (const y of [-1, 1]) hand.tube(coat, [[6, y * 3, 0, 3.4], [14, y * 7, 1, 2.7], [22, y * 2.2, 1, .3]], 0, hoff.under, 3)
      return { s, upper, fore, hand }
    })
    moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink }) => {
      const live = 1 - sink, sway = sin(t * 1.5 - lag) * live
      // The two behind fall in at its back and push.
      const go = near ? 24 * a - 6 * c - 6 * h : (side > 0 ? -22 : 12) * a + (side > 0 ? -5 : 3) * c - 11 * side * h
      self.position.set(x + go + sway * 1.6 + sink * (near ? 6 : 12 * side),
        y + 1.4 * abs(sin(t * 1.5 - lag)) * live - 3 * c - 7 * h + (near ? 3 : side > 0 ? 9 : -5) * a - sink * (near ? 2 : 10), z)
      // Chest out: it leans back from what it hits.
      self.rotation.set(0, .34 - .1 * sway + .3 * a, .05 * sway - .16 * c + (near ? .3 : -.12) * a + .16 * h - sink * (near ? 1.35 : -.7 * side))
      self.scale.set(size * (1 + (near ? .14 : 0) * a + .015 * b), size * (1 - .06 * c - .16 * h), size)
      fur.forEach((row, r) => {
        const out = -.07 * sin(t * 1.9 - r * .7 - lag) * live - .62 * a + .2 * h
        row.rotation.set(out, 0, .08 * sin(t * 1.5 - r * .6 - lag) + .1 * a)
        // It swings from its roots at the front of the chest, and so stays below the eyes.
        row.position.set(0, tops[r]! + 3 - 3 * cos(out) + 13 * sin(out), 13 - 13 * cos(out) - 3 * sin(out))
        row.scale.y = 1 + .25 * a - .1 * h
      })
      for (const { s, set } of legs) set.rotation.z = s * (-.05 * sway - .1 * a + .2 * h) - .3 * a
      for (const { s, upper, fore, hand } of arms) {
        const flex = .12 * sin(t * 1.5 - lag + s) * live, throwing = near ? a : .3 * a
        const shoulder = -.22 + flex + (s > 0 ? .95 : .3) * throwing - .3 * c - .6 * h - .9 * sink, elbow = 1.3 - flex - .8 * throwing + .3 * c + .8 * h - .7 * sink
        upper.rotation.z = s > 0 ? shoulder : PI - shoulder
        fore.rotation.z = s * elbow
        hand.rotation.z = s * (.15 + .1 * sin(t * 1.5 - lag))
        hand.scale.setScalar(1 + .12 * throwing)
      }
    })
  }
  one(-36, 9, -20, .84, 2.1, -1)
  one(37, 11, -24, .8, 4, 1)
  one(0, -3, 12, 1.08, 0, 0)
  moves.push(({ breath: b, sink: s, leave }) => {
    j.rotation.set(.08, -.06, .01 * b)
    j.position.set(0, -26 * s + 40 * leave, 40)
    j.scale.setScalar(1)
  })
}

// ---- old seep worm ---------------------------------------------------------------------------------------------------------

const old = { bark: mix(p.cream, p.cloak, .62), young: mix(p.cream, p.dusk, .12), ring: p.paper, root: mix(p.dusk, p.cloak, .35), plume: p.red, heart: p.pink }

// Two and a half centuries of bends. The tubes never move but to strike, when every crook in them pulls out straight.
function oldSeepWorm({ body: j, moves }: Rig) {
  const foot = j.joint(-4, -34)
  for (const [x0, x1, z, r] of [[-34, 12, 8, 5], [-14, 36, 4, 5.4], [-24, 26, 14, 4.2], [-6, 20, 18, 3.6]] as const) {
    foot.tube(old.root, plump([[x0, -4, z - 4, 2.2], [lerp(x0, x1, .25), 1, z, r], [lerp(x0, x1, .5), -3, z + 2, r], [lerp(x0, x1, .75), 2, z, r * .9], [x1, -5, z - 4, 2.1]], 12), 0, p.plum, 2)
  }
  const kinds = [
    [-28, -6, .95, 1.05, [.6, -1.1]], [-17, 2, .5, 1.1, [-.95, 1.1]], [-6, -4, .3, 1.36, [-.9, .85]], [3, 6, .05, .92, [.85, -1.2]],
    [13, -8, -.05, 1.24, [-.75, 1]], [20, 4, -.7, 1.1, [.95, -1]], [27, 0, -1.2, .84, [-.4, 1.05]], [-22, -12, .1, 1.24, [.65, -1.1]],
  ] as const
  kinds.forEach(([x, z, lean, size, bends], i) => {
    const links: Joint[] = []
    for (let k = 0; k < 3; k++) {
      const long = 23.5 * size, link = k ? links[k - 1]!.joint(0, long) : foot.joint(x, -2, z), r = 4.3 - .75 * k
      const ink = mix(old.bark, old.young, k / 2)
      link.oval(ink, 0, 0, 0, r * 1.08)
      const knots: Knot[] = [[0, 0, 0, r]]
      const crook = 1.5 * (sin(i * 2.3 + k * 1.9) > 0 ? 1 : -1)
      for (const [at, x] of [[.24, crook], [.52, .3 * crook], [.78, -crook]] as const) knots.push([x, long * at, 0, r * .9], [x, long * (at + .035), 0, r * 1.32], [x, long * (at + .07), 0, r * .9])
      knots.push([0, long, 0, r * .92])
      link.tube(ink, knots, 0, undefined, 2)
      links.push(link)
    }
    const top = 23.5 * size
    // The collar is a cup. The plume is gathered inside its rim, so that neither cuts through the other.
    const cup = [[2.5, -4.5], [3.4, -2.6], [4.7, .4], [4.9, 1.3], [4.4, 1.6], [3.7, .6], [3, -2]].map(([x, y]) => new T.Vector2(x, y))
    links[2]!.paint(new T.LatheGeometry(cup, j.detail ? 28 : 10).translate(0, top, 0), old.ring)
    const plume = links[2]!.joint(0, top)
    plume.tube(old.heart, [[0, -5, 0, 1.4], [0, 3, 0, 1.5], [0, 8, 0, 1.4]], 0, undefined, 2)
    for (let q = -2; q <= 2; q++) {
      const z = q % 2 ? -1.2 : 1.4, up = 14.5 - abs(q) * 1.6
      plume.tube(q % 2 ? mix(old.plume, p.pupil, .2) : old.plume, [[q * .4, -3, z * .6, 1.4], [q * .8, 2, z * .8, 1.7], [q * 2.6, up * .55, z, 2.7], [q * 4.8, up, z, .3]], 0, undefined, 3)
    }
    moves.push(({ t, breath, coil, strike, recoil, sink }) => {
      const pull = ease(strike, .03 * i, .8 + .03 * i), slow = sin(t * .8 + i * 1.7) * (1 - sink)
      // Straight, they stand like a sheaf of spears, the highest rooted ones on top.
      const aim = -1.42 + .11 * (i === 7 ? 3.6 : 3 - i) + .03 * slow
      links[0]!.rotation.z = lerp(lean + .03 * slow + .22 * coil + .12 * recoil, aim, pull) + sink * (lean > 0 ? .75 : -.75)
      bends.forEach((bend, k) => {
        links[k + 1]!.rotation.z = bend * (1 - pull) * (1 + .3 * coil + .35 * recoil + .12 * sink) + .035 * sin(t * 1.1 + i * 2.3 + k) * (1 - sink)
      })
      // One or another draws its plume in for a while, as they do all day; at a touch they all do.
      const shy = max(ease(sin(t * .7 + i * 2.2), .72, .95), ease(recoil, 0, .5), sink)
      plume.position.y = top - 11 * shy
      plume.scale.set((1 - .75 * shy) * (1 + .05 * breath - .3 * pull), (1 - .5 * shy) * (1 + .45 * pull), 1 - .75 * shy)
    })
  })
  moves.push(({ breath: b, coil: c, strike: a, recoil: h, sink: s, leave }) => {
    j.rotation.set(.1, -.16, .01 * b + .06 * c - .1 * a + .1 * h)
    j.position.set(-22 * a - 4 * h, -20 * s + 40 * leave + 12 * a, 30)
    j.scale.set(1, 1 - .1 * h, 1)
  })
}

// ---- pearl octopus ---------------------------------------------------------------------------------------------------------

const brood = { coat: mix(outline.sparks, p.boss, .5), dark: mix(outline.sparks, p.boss, .3), belly: mix(p.boss, p.drift, .5), cup: p.cream, egg: p.paper, shade: p.drift }

// She sits on her eggs with every arm turned out and curled, and has not eaten for years. To strike she lets two arms fly
// and keeps the rest where they are.
function pearlOctopus({ body: j, moves }: Rig) {
  const eggs = [[-9, -25, 17], [0, -26, 20], [9, -25, 19], [-14.5, -23, 11], [16, -23.5, 13], [-5, -17, 17], [5, -17, 18.5]].map(([x, y, z], i) => {
    const egg = j.joint(x!, y! - 7, z!)
    egg.oval(brood.egg, 0, 7, 0, 5, 7.8, 5, 0, 0, brood.shade)
    for (const s of [-1, 1]) egg.oval(p.pupil, s * 1.7 + .5, 9, 4.6, .9, 1.1, .6, 0, 1)
    return { egg, i }
  })
  const mantle = j.joint(-2, 2)
  mantle.oval(brood.coat, -6, 13, -4, 22, 18, 18, .35, 3, brood.belly)
  mantle.oval(brood.coat, 7, 4, 2, 17, 13.5, 16, 0, 3, brood.belly)
  eye(mantle, 12, 7, 15, 6.6, p.heat)
  // Two short arms cup the eggs in front.
  for (const s of [-1, 1]) {
    const hold = j.joint(s * 11 + 2, -6, 12)
    limb(hold, brood.coat, [[0, 0, 0, 6], [s * 10, -8, 5, 5.2], [s * 10, -19, 9, 4], [s * 2, -25, 13, 2.8], [-s * 5, -24, 15, .4]], brood.belly)
    moves.push(({ t, strike, recoil }) => { hold.rotation.z = s * (.05 * sin(t * 1.3 + s) + .06 * strike - .14 * recoil) })
  }
  const arms = [[1, 17, -9, 3, 1.08, -.5], [1, 14, -1, -9, 1, .45], [-1, -14, -9, 3, 1.08, -.5], [-1, -17, 1, -9, 1, .4]] as const
  arms.forEach(([s, x, y, z, size, from], n) => {
    const links: Joint[] = [], count = n % 2 ? 6 : 7, reach = (k: number) => size * (15 - 1.5 * k)
    for (let k = 0; k < count; k++) {
      const long = reach(k), link = k ? links[k - 1]!.joint(s * reach(k - 1)) : j.joint(x, y, z), r = (6.4 - .78 * k) * size, end = max(.3, r - .78 * size)
      link.oval(n % 2 ? brood.dark : brood.coat, 0, 0, 0, r, r, r, 0, 0, brood.belly)
      link.tube(n % 2 ? brood.dark : brood.coat, [[0, 0, 0, r], [s * long * .5, -.11 * long, 0, (r + end) / 2], [s * long, 0, 0, k === count - 1 ? .3 : end]], 0, brood.belly, 3)
      if (k) for (const at of [.12, .58]) link.oval(brood.cup, s * long * at, -r * .8 - (at > .5 ? 1.2 : 0), r * .45, r * .46, r * .32, r * .46)
      links.push(link)
    }
    moves.push(({ t, coil, strike, recoil, sink }) => {
      const lash = s > 0 ? strike : -.12 * strike, slow = sin(t * 1.1 + n * 1.9) * (1 - sink)
      links.forEach((link, k) => {
        const curl = k ? .5 + .14 * k + .07 * slow : from + .06 * slow
        const flung = k ? .05 * sin(k * 1.5 + n) : n % 2 ? .3 : .02
        const loose = k ? .12 : n % 2 ? -.15 : -.5
        link.rotation.z = s * lerp(lerp(curl + (k ? .1 * coil + .16 * recoil : .3 * coil + .5 * recoil), flung, lash), loose, sink)
      })
      links[0]!.scale.setScalar(1 + (s > 0 ? .16 * strike : 0) - .08 * recoil)
    })
  })
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s, leave }) => {
    const pant = sin(t * 1.6)
    mantle.scale.set(1 + .03 * pant + .08 * a + .1 * h + .12 * s, 1 - .03 * pant - .08 * a - .26 * h - .42 * s, 1)
    mantle.rotation.z = -.26 * a + .16 * c + .1 * h + .1 * s
    mantle.position.set(-2 + 7 * a - 5 * c, 2 - 5 * h - 9 * s + b, 0)
    // The eggs outlive her: they stir as she sinks.
    for (const { egg, i } of eggs) {
      egg.rotation.z = .08 * sin(t * 1.6 + i * 2) + .3 * s * sin(i * 2.4)
      egg.scale.setScalar(1 + .16 * s)
    }
    j.rotation.set(.1, -.14 + .1 * a, .015 * b - .04 * a + .05 * h)
    j.position.set(6 * a - 5 * c - 7 * h, -14 * s + 40 * leave, 40)
    j.scale.setScalar(1)
  })
}

export const stings = {
  mauve_stinger: { home: 'blue', make: mauveStinger },
  sea_nettle: { home: 'blue', make: seaNettle },
  lions_mane: { home: 'blue', make: lionsMane },
  blanket_octopus: { home: 'blue', make: blanketOctopus },
  boxer_crab: { home: 'blue', make: boxerCrab },
  hoff_crab: { home: 'bottom', make: hoffCrab },
  old_seep_worm: { home: 'bottom', make: oldSeepWorm },
  pearl_octopus: { home: 'bottom', make: pearlOctopus },
} satisfies Record<string, Made>
