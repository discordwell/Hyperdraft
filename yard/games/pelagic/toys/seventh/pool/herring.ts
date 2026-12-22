// The ball of herring, drawn already (skin/pool/jellies.ts) and not yet on this branch: a copy, which goes when skin/pool is here.
import * as T from 'three'
import { p } from '../../../skin/palette.ts'
import type { Rig } from '../../../skin/poses.ts'
import type { Joint, Knot, V } from '../../../skin/sculpt.ts'

const { sin, cos, PI, max } = Math

/** A round body turned about y, its outline from the foot up. */
function turned(j: Joint, color: string, line: [r: number, y: number][], under?: string) {
  j.paint(new T.LatheGeometry(line.map(([r, y]) => new T.Vector2(r, y)), j.detail ? 44 : 14), color, 0, under)
}

/** A hoop round the side we see of a body turned about y. */
function hoop(j: Joint, color: string, y: number, r: number, thick: number) {
  const path: Knot[] = []
  for (let i = -3; i <= 3; i++) path.push([r * sin(i * .58), y, r * cos(i * .58), thick])
  j.tube(color, path, 0, undefined, 3)
}

/** A thin sheet, by its place along (0 to 1) and across (0 to 1), and its lining if that is seen. */
function sheet(j: Joint, color: string, lining: string | undefined, at: (u: number, v: number) => V, cols: number, rows: number, under?: string) {
  if (j.detail) { cols *= 3; rows *= 3 }
  const points: number[] = [], normals: number[] = [], faces: number[] = [], e = .01
  const way = (a: V, b: V) => new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
    const u = c / cols, v = max(r / rows, e), n = points.length / 3
    points.push(...at(u, r / rows))
    normals.push(...way(at(u - e, v), at(u + e, v)).cross(way(at(u, v - e), at(u, v + e))).normalize().toArray())
    if (r && c) faces.push(n - cols - 2, n - cols - 1, n, n - cols - 2, n, n - 1)
  }
  for (const [ink, side, below] of [[color, 1, under], [lining, -1, undefined]] as const) {
    if (!ink) continue
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(normals.map(n => n * side), 3))
    g.setIndex(side > 0 ? faces : faces.toReversed())
    j.paint(g, ink, 0, below)
  }
}

function herring(j: Joint, r: number, y: number, a: number, k: number, slope: number, deep = false) {
  const at = (u: number, v: number, w: number): V => [
    r * sin(a) + u * cos(a) + w * sin(a), y + v + u * slope, r * cos(a) - u * sin(a) + w * cos(a)]
  if (deep) {
    j.tube(p.shark, [[...at(-13 * k, 0, 0), 2.6 * k], [...at(-8 * k, 0, 0), .7 * k], [...at(1 * k, 0, 0), 3 * k], [...at(9 * k, 0, 0), .2]], 0, p.dusk, 2)
    return
  }
  j.tube(p.pearl, [[...at(-8 * k, 0, 0), .6 * k], [...at(-3 * k, .3, .4), 2.4 * k], [...at(3 * k, .3, .4), 2.9 * k], [...at(9 * k, 0, 0), .2]], 0, p.foam)
  for (const s of [-1, 1]) j.tube(p.pearl, [[...at(-7 * k, 0, 0), .9 * k], [...at(-12.5 * k, 4 * s * k, 0), .35]], 0, undefined, 2)
  j.oval(p.pupil, ...at(5.4 * k, .3, 2.2 * k), 1.05)
}

export function herringBall({ body, moves }: Rig) {
  const ball = body.joint()
  const dark = ball.joint()
  dark.oval(p.scale, 0, 0, 0, 26, 26, 26, 0, 6, p.deep)
  const count = [5, 9, 12, 12, 9, 5]
  const rings = count.map((n, i) => {
    const ring = ball.joint()
    for (let q = 0; q < n; q++) {
      const a = (q + .5 * (i % 2) + .2 * sin(q * 5 + i)) * 2 * PI / n
      const lat = (i - 2.5) * .46 + .12 * sin(q * 2.4 + i * 2)
      herring(ring, 34 * cos(lat) + 2 * sin(q * 3), 34 * sin(lat), a, 1.35 + .2 * sin(q * 2 + i), .08 + .2 * sin(q * 4 + i))
      // A second layer, in the shade of the first.
      herring(ring, 28.5 * cos(lat + .2), 28.5 * sin(lat + .2), a + PI / n, 1.3, .15 * sin(q * 3), true)
    }
    return ring
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const burst = max(recoil, sink, leave)
    ball.rotation.x = .42
    ball.rotation.z = -.3 + .45 * strike
    ball.scale.set(1 + .02 * breath - .1 * coil, 1 - .02 * breath - .1 * coil, 1)
    dark.scale.setScalar(max(.03, 1 - .97 * burst - .7 * strike))
    dark.position.x = 8 * strike
    rings.forEach((ring, i) => {
      ring.rotation.y = t * (.62 + .05 * (i % 3)) + 2.2 * strike
      // It strikes as an arrowhead: the middle of the ball runs ahead, and its top and foot trail.
      const trail = Math.abs(i - 2.5) - .5
      ring.position.set(strike * (24 - 26 * trail), (i - 2.5) * (5 * recoil + 6 * sink - 3.4 * strike), 0)
      ring.scale.setScalar(1 + .16 * burst - strike * (.2 - .1 * trail))
    })
  })
}
