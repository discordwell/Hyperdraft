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

/** A frilled arm that hangs from the joint: `wide` is half its breadth at a place along it (0 to 1), `folds` how often it is gathered. */
function frill(j: Joint, long: number, wide: (v: number) => number, folds: number, turn: number, color: string, lining: string) {
  sheet(j, 4, Math.ceil(folds * 4), (u, v) => {
    const e = 2 * u - 1, w = wide(v), a = v * folds * TAU + turn
    const x = e * w * (1 + .22 * sin(a + 1.3 * e)), z = w * .75 * e * e * sin(a + 1.6 * (e > 0 ? 1 : -1))
    return [x * cos(turn) + z * sin(turn) * .5, -long * v + 1.5 * abs(e) * cos(a), z * cos(turn) + x * sin(turn)]
  }, color, lining)
}

// ---- mauve stinger ---------------------------------------------------------------------------------------------------------

const mauve = { bell: mix(p.lure, p.pink, .5), under: mix(p.lure, p.wine, .35), wart: mix(p.lure, p.wine, .5), lit: p.core, arm: mix(p.lure, p.pink, .25), frill: p.pearl }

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
    frill(arm, 60 - 8 * (i % 2), v => 9 * (1 - v) ** .6 + .3, 3.5, i * 1.9, mauve.frill, mauve.arm)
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

const nettle = { gold: mix(p.heat, p.cream, .22), stripe: mix(p.red, p.cloak, .45), under: mix(p.heat, p.cloak, .4), frill: p.cream, fold: mix(p.heat, p.cream, .5), arm: mix(p.red, p.cloak, .4) }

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
  const chain = (root: Joint, parts: number, long: number, lag: number, curl: number, draw: (part: Joint, k: number) => void) => {
    const links: Joint[] = []
    for (let k = 0; k < parts; k++) {
      const link = k ? links[k - 1]!.joint(0, -long) : root
      draw(link, k)
      links.push(link)
    }
    moves.push(({ t, coil, strike, recoil, sink }) => {
      // Half way round, the ends are still where they were.
      const whip = 4 * strike * (1 - strike)
      links.forEach((link, k) => {
        const u = (k + 1) / parts
        link.rotation.z = (k ? (.16 + .14 * u) : .08) * sin(t * 1.9 - k * 1.05 - lag) * (1 - .55 * strike)
          - whip * .42 + strike * .1 * k - coil * .2 + recoil * (k ? curl : -.5) + sink * .12
        link.scale.y = 1 + .14 * strike - .16 * recoil
      })
    })
  }
  for (let i = 0; i < 3; i++) {
    const a = i * TAU / 3 + .9, x = cos(a), z = sin(a), parts = 6, long = 26
    chain(head.joint(6 * x, 2, 6 * z), parts, long, i * .8, .95, (part, k) => {
      const from = k / parts, wide = (v: number) => 8.6 * (1 - (from + v / parts) ** 1.6) ** .8 + .3
      frill(part, long * 1.05, wide, 2, i * 1.1, nettle.frill, nettle.fold)
    })
  }
  for (let i = 0; i < 5; i++) {
    const a = (i + .3) * TAU / 5, x = cos(a), z = sin(a), long = 40 - 4 * (i % 3)
    chain(head.joint(21 * x, -5, 21 * z), 3, long, 1 + i * 1.3, .42, (part, k) => {
      const r = 2.1 - .55 * k
      part.oval(nettle.arm, 0, 0, 0, r)
      part.tube(nettle.arm, [[0, 1, 0, r], [1.6 * (k % 2 ? 1 : -1), -long * .5, 0, r - .28], [0, -long, 0, k === 2 ? .2 : r - .55]], 0, undefined, 3)
    })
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
    bell.tube(lion.rib, [.12, .3, .48, .64].map((v): Knot => { const [x, y, z] = at(.5, v); return [x, y, z, 2.4 * v + .9, .8] }), 0, undefined, 2)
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

const blanket = { coat: mix('#637996', p.drift, .3), belly: p.pearl, cape: mix(p.red, p.wine, .3), lining: mix(p.red, p.pink, .4), rod: mix(p.red, p.pupil, .3), patch: p.lure }

// She swims mantle first with her cape behind her, the end of it still on its roll. Threatened, she turns about and snaps
// the whole of it out at a foe like a towel.
function blanketOctopus({ body: j, moves }: Rig) {
  const her = j.joint(16, 0, 8), cape = j.joint(16, 0, 0), long = 17, count = 10, out = 5
  her.tube(blanket.coat, plump([[-9, -1, 0, 8], [3, 0, 0, 13.5], [16, 4, 0, 16], [30, 7, 0, 15], [41, 9, 0, 9], [46, 10, 0, .3]]), 3, blanket.belly, 1)
  her.oval(blanket.coat, -1, 0, 3, 13, 12.5, 12, 0, 3, blanket.belly)
  eye(her, 1, 2.6, 12.5, 7, p.heat)
  for (const [y, z, turn, size] of [[-6, 7, .75, 1], [-9, 2, 1.35, .9], [5, 8, -.45, .85], [-3, 10, .2, .8]] as const) {
    const arm = her.joint(-7, y, z)
    limb(arm, blanket.coat, [[0, 0, 0, 4.2 * size], [-13 * size, -2, 2, 3.4 * size], [-26 * size, -7, 3, 2.6 * size], [-34 * size, -2, 4, 1.9 * size], [-31 * size, 4, 5, 1.2], [-27 * size, 2, 5, .2]], blanket.belly)
    moves.push(({ t, strike, recoil, sink }) => {
      arm.rotation.z = turn + .12 * sin(t * 2.2 + y) - .35 * strike * turn - .5 * recoil * turn + .3 * sink
      arm.scale.x = 1 - .3 * recoil
    })
  }
  // Half the height of the cape at a place along it, 0 at her head and 1 at the end.
  const tall = (s: number) => 9 + 27 * sin(PI * (.08 + .5 * s)) ** 1.2
  const panels = Array.from({ length: count }, (_, k) => {
    const panel = cape.joint(), at = (u: number, v: number): V => {
      const s = (k + v) / count, e = 2 * u - 1
      return [-long * v, e * tall(s), 3.4 * cos(e * PI * 2) * ease(s, 0, .2) + 1.5 * sin(v * TAU)]
    }
    // Each stretch runs on under the next, so that no bend opens a gap between them.
    // Its three rows are made apart, so that the flat drawing (profile.ts) lays each row's spots over its own cloth.
    for (const [low, high] of [[-1, -.36], [-.36, .36], [.36, 1]] as const) {
      sheet(panel, 4, 2, (u, v) => at((lerp(low, high, u) + 1) / 2, v * 1.28), blanket.cape, blanket.lining)
    }
    for (const e of [-1, -.36, .36, 1]) {
      const [x, y, z] = at((e + 1) / 2, 0), [x1, y1, z1] = at((e + 1) / 2, 1.2), edge = abs(e) === 1
      const r = edge ? 2.8 - .1 * k : 1.5
      panel.tube(blanket.rod, [[x, y, z, r], [(x + x1) / 2, (y + y1) / 2, (z + z1) / 2 + .6, r], [x1, y1, z1, r]], 0, undefined, 2)
    }
    if (k) for (const row of [-.68, 0, .68]) {
      const h = .125 + .02 * (k % 2)
      sheet(panel, 3, 4, (u, v) => {
        const lat = (v - .5) * PI, [a, b, c] = at((row + 1) / 2 + (2 * u - 1) * cos(lat) * h, .56 + sin(lat) * .33)
        return [a, b, c + 1.7]
      }, blanket.patch, blanket.patch)
    }
    return panel
  })
  const roll = cape.joint()
  for (const [r, y, ink] of [[8, 0, blanket.lining], [5.6, 1, blanket.rod], [3.4, 1.8, blanket.lining]] as const) {
    roll.tube(ink, [[0, -36 - y, 0, r], [0, -12, 0, r * 1.04], [0, 12, 0, r * 1.04], [0, 36 + y, 0, r]], 0, undefined, 2)
    for (const s of [-1, 1]) roll.oval(ink, 0, s * (36 + y), 0, r, r * .3, r)
  }
  moves.push(({ t, breath: b, coil: c, strike: a, recoil: h, sink: s, leave }) => {
    // Its places along the cape, one by one: how far each stretch is off the roll, and which way it runs.
    const open = out + .5 * sin(t * .8) + (count - out) * max(ease(a, .15, .8), s) - 1.6 * c - 2.4 * h
    let x = 0, y = 0, way = 0
    panels.forEach((panel, k) => {
      const length = T.MathUtils.clamp(open - k, 0, 1), turn = ease(a, .015 * k, .8 + .02 * k)
      way = -PI * turn * 1.02 + .16 * sin(t * 2 - k * .8) * (1 - .5 * a) * (1 - s) * min(1, .4 + k * .2) - .12 * c * k + .3 * h + s * (.9 - .1 * k)
      panel.position.set(x, y, -.5 * k)
      panel.rotation.z = way
      panel.visible = length > 0
      panel.scale.setScalar(length ? 1 : 0)
      panel.scale.x = length * (1 + .16 * a)
      x -= cos(way) * long * length * (1 + .16 * a)
      y -= sin(way) * long * length * (1 + .16 * a)
    })
    const left = max(0, (count - open) / (count - out))
    roll.position.set(x, y, -3)
    roll.rotation.z = way
    roll.visible = left > .02
    roll.scale.set(roll.visible ? .3 + .7 * left : 0, roll.visible ? tall(min(1, open / count)) / 36 : 0, roll.visible ? .3 + .7 * left : 0)
    her.rotation.z = .1 * b + 2.75 * ease(a, 0, .7) + .25 * c + .4 * h - .5 * s
    her.scale.set(1 + .05 * sin(t * 2.2) * (1 - a) - .12 * h, 1 - .05 * sin(t * 2.2) * (1 - a) + .1 * h, 1)
    j.rotation.set(.3, -.12 + .05 * b, .06 + .04 * b + .06 * a)
    j.position.set(20 - 42 * a + 6 * c - 8 * h, 2.5 * b - 6 * a - 30 * s + 40 * leave, 40)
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
    for (const [on, x] of [[upper, 11], [fore, 8]] as const) on.tube(boxer.band, [[x - 2, -.6, 0, 4.7], [x + 2, -.5, 0, 4.7]], 0, undefined, 2)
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
    self.tube(coat, plump([[-12, -23, 0, 2.1], [-9, -19, 0, 7, 8], [-5, -10, 0, 13, 12], [0, 4, 0, 17, 13.5], [1, 17, 0, 15.5, 13], [2, 27, 0, 11, 11], [3, 33, 0, .4]], 10), 0, hoff.under, 1)
    if (near) for (let i = 0; i < 3; i++) self.oval(i % 2 ? hoff.under : coat, -14 - i * 5, -20 - i * 1.5 + i * i, -2, 6.9 - i, 5.4 - i * .7, 6.9 - i, .3 - i * .4)
    // Blank eyes under a short beak, and two feelers.
    self.tube(coat, [[3, 26, 9, 4], [5, 26, 15, 2.8], [6, 24.6, 20, .3]], 0, hoff.under, 2)
    for (const s of [-1, 1]) {
      self.oval(p.dusk, 4 + s * 7.4, 24, 11 - s, 3, 2.8, 2.2)
      self.tube(coat, [[4 + s * 4, 29, 6, 1.7], [6 + s * 9, 39, 7, 1.4], [8 + s * 17, 42, 7, .2]], 0, undefined, 3)
    }
    const fur = (near ? [[7, 1.15], [8, 1.3], [7, 1.15], [5, .8], [3, .42]] as const : [[5, 1.1], [5, 1], [3, .5]] as const).map(([count, half], r) => {
      const row = self.joint(0, 16 - r * (near ? 6.6 : 9))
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
        row.rotation.set(-.07 * sin(t * 1.9 - r * .7 - lag) * live - .62 * a + .2 * h, 0, .08 * sin(t * 1.5 - r * .6 - lag) + .3 * a)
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
    links[2]!.tube(old.ring, [[0, top - 3, 0, 2.7], [0, top, 0, 4], [0, top + .8, 0, 3]], 0, undefined, 2)
    const plume = links[2]!.joint(0, top)
    plume.tube(old.heart, [[0, -5, 0, 2.2], [0, 4, 0, 2.2], [0, 8, 0, 1.4]], 0, undefined, 2)
    for (let q = -2; q <= 2; q++) {
      const z = q % 2 ? -1.2 : 1.4, up = 14.5 - abs(q) * 1.6
      plume.tube(q % 2 ? mix(old.plume, p.pupil, .2) : old.plume, [[q * .8, -2, z, 1.6], [q * 2.4, up * .5, z, 2.6], [q * 4.8, up, z, .3]], 0, undefined, 3)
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
