// Stinging jellies, those who steal their sting, and the crowded and the old of the seeps. Keys are the cards' keys with
// an underscore for a hyphen.
import * as T from 'three'
import { p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import type { Joint, Knot, V } from '../sculpt.ts'
import type { Made } from './make.ts'

const { sin, cos, PI, max, abs } = Math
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
  for (let i = 0; i < 6; i++) {
    const a = (i + .3) * TAU / 6, x = cos(a), z = sin(a), long = 30 - 3 * (i % 3)
    chain(head.joint(21 * x, -5, 21 * z), 4, long, 1 + i * 1.3, .42, (part, k) => {
      const r = 2.1 - .42 * k
      part.oval(nettle.arm, 0, 0, 0, r)
      part.tube(nettle.arm, [[0, 1, 0, r], [0, -long * .5, 0, r - .25], [0, -long, 0, k === 3 ? .2 : r - .42]], 0, undefined, 3)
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
      const r = 47 * sin(q) ** .95 * (1 - .28 * hem * (1 - lobe))
      return [r * cos(a), 21 * cos(q) ** 1 - 7 * hem * lobe, r * sin(a)]
    }
    sheet(bell, 6, 4, (u, v) => at(u, v * .62), lion.crown)
    sheet(bell, 6, 3, (u, v) => at(u, .62 + v * .38), i % 2 ? lion.hem : mix(lion.hem, ember, .5), lion.under)
    bell.tube(lion.rib, [.12, .3, .48, .64].map((v): Knot => { const [x, y, z] = at(.5, v); return [x, y, z, 2.4 * v + .9, .8] }), 0, undefined, 2)
  }
  for (let k = 0; k < 9; k++) {
    const a = (k + .5) * TAU / 9, x = cos(a), z = sin(a), lock = bell.joint(26 * x, -4, 22 * z)
    for (let i = 0; i < 5; i++) {
      const o = i / 4 - .5, side = o * 26, inner = i % 2 ? 1 : .45
      const px = 12 * x * inner - z * side, pz = 10 * z * inner + x * side * .8
      const long = 78 + 13 * sin(k * 2.3 + i * 1.9) - 22 * inner, w = 5 * sin(k * 1.7 + i * 2.7)
      lock.tube(lion.locks[(k + i * 2 + (i >> 1)) % 4]!, [[px, 3, pz, 2.8], [px * 1.08 + w, -long * .3, pz * 1.05, 3.3], [px * 1.12 - w, -long * .64, pz * 1.1, 2.5],
        [px * 1.3 + x * 9 + w * 1.6, -long, pz * 1.2, .15]], 0, undefined, 6)
    }
    moves.push(({ t, coil, strike, recoil, sink }) => {
      const sway = .09 * sin(t * 1.3 - .8 - a) + .05 * sin(t * 2.1 + k * 2)
      const out = .22 + .07 * sin(t * 1.3 - 1.4) + .42 * strike - .42 * coil + .15 * recoil + .6 * sink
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

export const stings = {
  mauve_stinger: { home: 'blue', make: mauveStinger },
  sea_nettle: { home: 'blue', make: seaNettle },
  lions_mane: { home: 'blue', make: lionsMane },
} satisfies Record<string, Made>
