// The orange roughy, drawn already (skin/pool/lights.ts) and not yet on this branch: a copy, which goes when skin/pool is here.
import * as T from 'three'
import { p, sequence } from '../../../skin/palette.ts'
import type { Rig } from '../../../skin/poses.ts'
import { eye, type Joint, type Knot, type V, type XY } from '../../../skin/sculpt.ts'

const { sin, cos, PI, max, min, abs } = Math

/** A fin's outline drawn as one soft curve through its points. */
const soft = (points: XY[]) => new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x, y, 0)), true)
  .getPoints(points.length * 2).slice(0, -1).map((v): XY => [v.x, v.y])

/** A shade between two of the palette's colours. */
const blend = (a: string, b: string, k: number) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString()

/** A body with its girth drawn as smoothly through its knots as its middle is. */
const girth = (body: readonly Knot[]) => (x: number) => {
  const i = max(1, body.findIndex(k => k[0] >= x)), a = body[i - 1]!, b = body[i]!, u = (x - a[0]) / (b[0] - a[0])
  return [1, 3, 4].map(k => T.MathUtils.lerp(a[k] ?? a[3], b[k] ?? b[3], u)) as [mid: number, high: number, thick: number]
}

/** The near side of a body made along x: how far it comes toward us at a place on it. */
const flank = (body: readonly Knot[]) => (x: number, y: number) => {
  const [mid, high, thick] = girth(body)(x)
  return thick * Math.sqrt(max(0, 1 - ((y - mid) / high) ** 2))
}

/** One body in lengths, each hung behind the one before it, so that it can bend. */
function lengths(from: Joint, color: string, belly: string, radii: readonly (readonly [high: number, thick: number])[], step: number) {
  let part = from
  return radii.slice(1).map(([r, d], i) => {
    const [a, b] = radii[i]!
    part = part.joint(i ? -step : 0)
    part.oval(color, 0, 0, 0, b, a, b, 0, 0, belly)
    part.tube(color, [[0, 0, 0, a, b], [-step / 2, 0, 0, (a + r) / 2, (b + d) / 2], [-step - 1, 0, 0, r, d]], 0, belly, 3)
    return part
  })
}

const turned = (j: Joint, color: string, line: XY[], under?: string) =>
  j.paint(new T.LatheGeometry(line.map(([r, y]) => new T.Vector2(r, y)), j.detail ? 44 : 16), color, 0, under)

/** A thin sheet by its place across (0 to 1) and down (0 to 1), with its lining. */
function sheet(j: Joint, color: string, lining: string, across: number, down: number, at: (u: number, v: number) => V) {
  const cols = j.detail ? across * 2 : across, rows = j.detail ? down * 2 : down, points: number[] = [], faces: number[] = []
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
    const n = points.length / 3
    points.push(...at(c / cols, r / rows))
    if (r && c) faces.push(n - cols - 2, n - cols - 1, n, n - cols - 2, n, n - 1)
  }
  for (const [ink, index] of [[color, faces], [lining, faces.toReversed()]] as const) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setIndex(index)
    g.computeVertexNormals()
    j.paint(g, ink)
  }
}

// The packet's palette has no orange: these are its red and its yellow mixed, and that orange dark, pale and bone-pale.
const brick = '#cf5b41', rust = '#a03b36', ember = '#e8926c', bone = '#fbd5b0'

// Two hundred years old and all skull. It has no teeth to speak of: it puts its head down and rams.
export function orangeRoughy({ body, moves }: Rig) {
  const trunk: Knot[] = [[-46, 1, 0, 4.6, 3], [-38, 1, 0, 6.6, 4.4], [-31, 2, 0, 11, 7], [-22, 3, 0, 20, 11], [-11, 4, 0, 30.6, 14.4], [2, 4, 0, 35, 16.4], [14, 3, 0, 33, 17], [26, 1, 0, 25, 16]]
  body.tube(brick, trunk, 0, ember, 2)
  const tail = body.joint(-43, 1)
  tail.fin(rust, [[4, 5], [-8, 11], [-24, 27], [-31, 27], [-22, 9], [-15, 0], [-22, -9], [-31, -27], [-24, -27], [-8, -11], [4, -5]], 0, 2)
  body.fin(rust, soft([[-10, 31], [-15, 41], [-24, 38], [-34, 17], [-35, 6], [-21, 17]]), 0, 2)
  const crown = Array.from({ length: 5 }, (_, i) => {
    const spine = body.joint(12 - i * 5.4, 36 - i * .6, 0), h = 8 + i * 2.4
    spine.fin(rust, [[4, -4], [-1, h * .7], [-7, h * .5], [-7, -4]], 0, 1.4)
    spine.tube(ember, [[2, -4, 0, 2.2], [-3, h + 1, 0, .1]], 0, undefined, 2)
    return spine
  })
  body.fin(rust, soft([[-18, -14], [-24, -29], [-31, -30], [-36, -9], [-26, -6]]), 0, 2)
  // A keel of scutes, like a saw.
  for (let i = 0; i < 6; i++) {
    const x = 17 - i * 6.6, y = -28 + .034 * (x - 4) ** 2
    body.fin(p.cream, [[x, y - 1], [x - 10, y - 11.6], [x - 9, y + 3]], 0, 4)
  }
  const on = flank(trunk)
  for (let i = 0; i < 9; i++) {
    const x = -5 - (i % 3) * 9 - (i > 2 && i < 6 ? 4 : 0), y = 15 - Math.floor(i / 3) * 9 - (i % 3) * 1.6
    body.tube(rust, [[x + 2, y + 5, on(x + 2, y + 5), .3], [x - 1.6, y, on(x - 1.6, y) + .4, 1.1], [x + 2, y - 5, on(x + 2, y - 5), .3]], 0, undefined, 2)
  }
  const paddle = body.joint(0, -8, 16)
  paddle.fin(rust, soft([[4, 3], [-8, 6], [-24, 3], [-31, -5], [-22, -11], [-8, -9], [3, -5]]), 0, 2)
  for (let i = -1; i < 3; i++) paddle.tube(ember, [[2, -i * 1.2, 1.2, .3], [-6, -.2 - i * 1.9, 1.4, 1.2], [-25 + i * i * .8, -1 - i * 3.4, 1.4, .3]], 0, undefined, 2)
  // The skull is one plate of bone, spurred along the gill, with a ridge run out from it under the eye to the lip.
  // Its back edge is tucked in under the shoulders, so the nape has no step.
  const plate: Knot[] = [[-19, 1.6, 0, 28, 12], [-9, 1, 0, 33.6, 17.4], [0, 0, 0, 32, 18.4], [9, -2, 0, 26.4, 17.6], [17, -5, 0, 18, 15], [23, -8, 0, 10.6, 10], [26.6, -10, 0, 3.6, 4], [27.4, -10, 0, .1]]
  const skull = body.joint(21, 3), face = flank(plate)
  skull.tube(ember, plate, 0, ember, 3)
  const jaw = body.joint(20, -13)
  jaw.tube(brick, [[-12, -4, 0, 9, 13], [0, -6, 0, 9, 14], [12, -4, 0, 7, 11], [21, 2, 0, 4, 6], [27, 8, 0, 2, 3], [28, 9, 0, .2]], 0, ember, 3)
  const ridge = (points: XY[], thick: number) =>
    skull.tube(bone, points.map(([x, y], i): Knot => [x, y, face(x, y) + .3, i && i < points.length - 1 ? thick : .3]), 0, undefined, 2)
  ridge([[-6, 31], [-8, 20], [-8.6, 6], [-8.4, -8], [-6, -23]], 2.4)
  ridge([[-8, 2], [-4, -6], [4, -10.4], [13, -10], [21, -5]], 1.8)
  for (const [y, long] of [[13, 7], [3, 10], [-7, 7]] as const) skull.tube(bone, [[-7, y, face(-7, y) - .4, 2.6], [-8 - long, y + 1.4, face(-8, y) - .6, .1]], 0, undefined, 2)
  jaw.tube(rust, [[-1, 3, 13.4, .4], [10, 3, 11.4, 1.5], [19, 7, 7, 1.7], [27, 10, 0, 1.5]], 0, undefined, 3)
  eye(skull, 5, 6, 16.2, 9.6, p.heat)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    tail.rotation.y = (.4 * sin(t * 2.4) + .6 * strike) * live
    paddle.rotation.z = .2 * sin(t * 2.4 + 1) * live - .5 * strike + .6 * coil + .5 * recoil
    crown.forEach((spine, i) => { spine.rotation.z = .05 * sin(t * 1.6 - i * .7) * live + .7 * strike - .3 * coil - .2 * recoil + .5 * sink })
    jaw.rotation.z = -.06 - .06 * breath + .1 * strike - .4 * recoil - .3 * sink
    skull.rotation.z = -.12 * strike + .08 * recoil
    body.rotation.z += .26 * coil - .42 * strike
    body.position.x += 10 * strike - 6 * coil - 60 * leave
  })
}
