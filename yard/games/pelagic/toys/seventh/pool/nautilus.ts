// The nautilus, drawn already (skin/pool/arms.ts) and not yet on this branch: a copy, which goes when skin/pool is here.
import * as T from 'three'
import { p } from '../../../skin/palette.ts'
import type { Rig } from '../../../skin/poses.ts'
import { eye, type Joint, type V } from '../../../skin/sculpt.ts'

const { sin, cos, PI } = Math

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

// A shell wound in one plane. `a` is the angle it has grown to and `b` the place round the whorl: 0 its outer edge, 1 and
// -1 its inner one, by the side towards us and by the far side.
type Shell = { end: number, reach: number, grow: number, wide: number }

const wound = ({ end, reach, grow, wide }: Shell, a: number, b: number, swell = 1): V => {
  const r = reach * grow ** ((a - end) / TAU), inner = r / grow
  const mid = (r + inner) / 2, half = (r - inner) / 2 * swell
  const out = mid + half * cos(b * PI)
  return [out * cos(a), out * sin(a), wide * r * sin(b * PI) * swell]
}

const ember = mix(p.red, p.heat, .3)

const chambered = { shell: p.cream, stripe: mix(p.red, p.cloak, .4), dark: p.cloak, hood: ember, spot: p.cream, arm: mix(ember, p.cream, .62), cup: mix(ember, p.cream, .35) }

// The shell rocks about its own middle, as the living one does on every breath of its jet. The head has the last chamber
// to itself, and shuts the hood behind it. To strike it rocks right back, comes out of its door and throws every arm wide.
export function nautilus({ body: j, moves }: Rig) {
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
