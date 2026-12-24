// Animals of the dark that shine, and the red ones that hide there. Keys are the cards' keys with an underscore for a hyphen.
import * as T from 'three'
import type { Made } from './make.ts'
import { p, sequence } from '../palette.ts'
import type { Rig } from '../poses.ts'
import { eye, type Joint, type Knot, type V, type XY } from '../sculpt.ts'

const { sin, cos, PI, max, min, abs } = Math

/** A fin's outline drawn as one soft curve through its points. */
const soft = (points: XY[]) => new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x, y, 0)), true)
  .getPoints(points.length * 2).slice(0, -1).map((v): XY => [v.x, v.y])

/** A shade between two of the palette's colours. */
const blend = (a: string, b: string, k: number) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString()

/** A body with its girth drawn as smoothly through its knots as its middle is. */
function plump(path: Knot[], n: number): Knot[] {
  const line = new T.CatmullRomCurve3(path.map(([x, y, z]) => new T.Vector3(x, y, z)))
  const thick = new T.CatmullRomCurve3(path.map(([, , , r, deep], i) => new T.Vector3(i, r, deep ?? r)))
  return Array.from({ length: n + 1 }, (_, i): Knot => {
    const at = line.getPoint(i / n), g = thick.getPoint(i / n)
    return [at.x, at.y, at.z, max(.1, g.y), max(.1, g.z)]
  })
}

/** The middle height, the half height and the half depth of a body made along x, at a place on it. */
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

// The packet's palette has no blue, and this light is known by it.
const alarm = '#76c4f4'

/** A round body turned about y, its outline from the foot up. */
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

// A crowned bell with its ring of lights in the groove. The one long arm trails; to strike, the bell turns and throws it
// over the top. Struck, it opens to us with its whole ring of lights running round.
function alarmJelly({ body, moves }: Rig) {
  const count = 14, step = 2 * PI / count, glassy = blend(p.red, p.pink, .5), hem = blend(p.red, p.pink, .16)
  const bell = body.joint(14, 10)
  turned(bell, glassy, [[20, 2], [22.4, 7], [23, 13], [21.6, 20], [18, 26.6], [12.4, 31.6], [6, 34.4], [0, 35.2]], p.red)
  // Its red stomach, seen through the crown: soft lobes round the foot of it.
  for (const [a, y, r] of [[-.92, 10.6, 10.4], [0, 13, 11.6], [.92, 10.6, 10.4]] as const) {
    bell.oval(p.red, 15 * sin(a), y, 15 * cos(a), r, r * 1.1, r, 0, 0, p.wine)
  }
  bell.tube(p.foam, [[-15.4, 15, 15, .1], [-14.4, 22.6, 12.4, 1.4], [-9.6, 29, 8.6, .1]], 1)
  // The floor of the groove.
  const groove = bell.joint(0, 5)
  groove.rotation.x = -PI / 2
  groove.fin(p.wine, Array.from({ length: 28 }, (_, i): XY => [26 * cos(i * PI / 14), 26 * sin(i * PI / 14)]), 0, 1.6)
  // The skirt hangs from the groove in soft lappets, joined for the upper half of their length.
  for (let i = 0; i < count; i++) sheet(bell, hem, p.wine, 4, 5, (u, v) => {
    // Smooth where two lappets join, and notched only at the hem.
    const a = (i + u) * step, w = v - .3 * v ** 4 * (1 - sin(PI * u) ** .7)
    const r = 23 + 17.6 * sin(w * 1.9) ** .8 + 2.6 * v * sin(PI * u) ** 2
    return [r * cos(a), 6 - 23 * w ** 1.7, r * sin(a)]
  })
  // Each fifth light is lit together: its white heart comes out of the blue.
  const lit = Array.from({ length: 5 }, () => bell.joint())
  for (let i = 0; i < count; i++) {
    const a = (i + .5) * step, c = cos(a), s = sin(a)
    bell.oval(alarm, 28.6 * c, 6.6, 28.6 * s, 4.7, 4.3, 4.7, 0, 1)
    lit[i % 5]!.oval(p.foam, 31 * c, 8.8, 31 * s, 2.55, 2.5, 2.55, 0, 1)
  }
  const fringe = Array.from({ length: 4 }, () => bell.joint(0, -9))
  for (let i = 0; i < count; i++) {
    const a = i * step + .1, x = cos(a), z = sin(a), long = 46 + 9 * sin(i * 2.4)
    fringe[i % 4]!.tube(i % 2 ? glassy : p.pink, [[34 * x, 2, 34 * z, 2.6], [36 * x + 1.5, -long * .26, 36 * z, 2.5],
      [35 * x - 3.5, -long * .54, 35 * z, 2.1], [34 * x - 2, -long * .8, 34 * z, 1.5], [34 * x - 8, -long, 34 * z, .3]], 0, undefined, 4)
  }
  const arm = body.joint()
  const links = lengths(arm, p.red, p.red, [[4.8, 4.8], [4.7, 4.7], [4.4, 4.4], [4.1, 4.1], [3.7, 3.7], [3.2, 3.2], [2.7, 2.7], [2.1, 2.1], [.4, .4]], 15)
  links.forEach((link, i) => { for (const x of [-4, -11]) link.oval(p.pink, x, -1, 3.5 - i * .32, 2.1 - i * .12, 2.1 - i * .12, 1.3) })
  const hub = new T.Vector3()
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink, pulse = sin(t * 1.9) * live, thrown = T.MathUtils.smoothstep(strike, 0, 1)
    bell.rotation.set(.5 + .62 * recoil - .3 * sink, 0, -.3 - .16 * coil + .52 * strike + .3 * recoil)
    const wide = 1 + .05 * pulse - .14 * coil + .1 * strike + .1 * recoil - .3 * sink
    bell.scale.set(wide, 1 - .05 * pulse + .16 * coil - .06 * strike - .22 * recoil, wide)
    lit.forEach((ring, k) => {
      const runs = max(recoil, .5 * strike), on = max(strike, .5 + .5 * cos(t * (1.6 + 8 * runs) - k * 2 * PI / 5))
      ring.scale.setScalar(.88 + .12 * on * live)
    })
    fringe.forEach((f, k) => {
      f.rotation.z = .07 * sin(t * 1.9 - 1.1 + k * .6) * live - .3 * strike + .2 * coil
      f.scale.set(1 - .06 * pulse, 1 + .06 * pulse + .16 * strike - .16 * coil - .4 * recoil, 1)
    })
    // The arm grows from the back of the hem, and goes behind the bell to the front of it.
    const at = PI - PI * thrown
    hub.set(36 * cos(at), -4, -36 * sin(at)).multiply(bell.scale).applyEuler(bell.rotation).add(bell.position)
    arm.position.copy(hub)
    arm.rotation.z = .72 + .1 * breath - 3.52 * thrown + .5 * coil - .2 * recoil + .5 * sink
    links.forEach((link, i) => {
      if (i) link.rotation.z = (.3 * sin(t * 1.5 - i * .95 + 2) * live - .12 * live) * (1 - .8 * thrown) + 1.3 * thrown * (1 - thrown) + .24 * recoil - .2 * coil
    })
    body.position.y += 40 * leave
  })
}

// The packet's palette has no orange: these are its red and its yellow mixed, and that orange dark, pale and bone-pale.
const brick = '#cf5b41', rust = '#a03b36', ember = '#e8926c', bone = '#fbd5b0'

// Two hundred years old and all skull. It has no teeth to speak of: it puts its head down and rams.
function orangeRoughy({ body, moves }: Rig) {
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

// Its fangs do not fit its mouth: shut, the lower ones stand up past its eyes. To strike it throws its whole face open.
function viperfish({ body, moves }: Rig) {
  const coat = '#637996', belly = p.hunt, web = p.glass
  const trunk = body.joint(4, 0), radii = [[9.6, 7.6], [9.2, 7], [7.8, 6], [6.2, 4.8], [4.6, 3.6], [2.6, 2.2]] as const
  const back = lengths(trunk, coat, belly, radii, 15)
  const tail = back[4]!.joint(-14)
  tail.fin(web, [[3, 2], [-6, 6], [-17, 16], [-22, 15], [-12, 0], [-22, -15], [-17, -16], [-6, -6], [3, -2]], 0, 1.4)
  back[4]!.fin(web, [[2, 3], [-5, 11], [-9, 10], [-9, 2]], 0, 1.2)
  back[3]!.fin(web, [[-3, -4], [-9, -15], [-14, -13], [-17, -3]], 0, 1.2)
  back[1]!.fin(web, [[-2, -6], [-14, -22], [-18, -20], [-11, -5]], 5, 1.2)
  const lamps = back.map((part, i) => {
    const [r, d] = radii[i]!, row = part.joint(0, -.6 * r, .8 * d)
    for (const x of [-1, -6, -11]) row.oval(p.leaf, x, -x * .08, x * .05, 2.2 - i * .16, 2.2 - i * .16, 1.4, 0, 1)
    return row
  })
  const skull = trunk.joint(0, 1), jaw = trunk.joint(-2, -4)
  skull.fin(p.wine, [[-6, -2], [4, 1], [27, 5], [18, -4], [6, -9]], 0, 5)
  jaw.fin(p.wine, [[-4, -3], [12, -3], [30, -1], [16, 5], [4, 8]], 0, 5)
  skull.tube(coat, [[-12, 0, 0, 3, 3], [-7, .4, 0, 8.4, 6.6], [-1, 2, 0, 10.8, 8.6], [6, 4, 0, 11, 9.4], [16, 5.6, 0, 8.6, 8.6], [25, 5.6, 0, 5.2, 6], [31, 5, 0, 2.8, 3.4], [33, 4.6, 0, .2]], 0, belly, 3)
  eye(skull, 11, 7.6, 8, 6.2, p.heat)
  jaw.tube(coat, [[-13, 3, 0, 2, 2], [-5, .6, 0, 5, 6], [6, -5, 0, 5, 7.4], [20, -7, 0, 4.2, 7], [32, -4, 0, 3.4, 4.6], [38, 0, 0, 1.6, 2], [39, 1, 0, .2]], 0, belly, 3)
  // Each fang stands in a swelling of the gum.
  const fang = (j: Joint, x: number, y: number, z: number, long: number, r: number) => {
    j.oval(coat, x, y - .02 * long, z - .3, r * 2.3, r * 1.2, r * 1.4, j === jaw ? -.1 : 0)
    j.tube(p.foam, [[x, y, z, r], [x + 3, y + long * .36, z + 1.4, r * .86], [x + 1, y + long * .72, z + 1.6, r * .56], [x - 5, y + long, z + .6, .05]], 0, undefined, 3)
  }
  fang(jaw, 34, -2, 2.6, 42, 2.5)
  fang(jaw, 24, -5, 5.6, 24, 2)
  fang(jaw, 14, -5, 7, 14, 1.6)
  fang(skull, 27, 4, 4, -26, 2.4)
  fang(skull, 18, 3, 7, -17, 1.9)
  const ray = trunk.joint(-10, 8)
  ray.tube(web, [[2, -2, 0, 2.3], [-5, 15, 0, 1.8], [2, 31, 0, 1.4], [20, 41, 0, 1.2], [42, 41, 0, 1.1], [57, 31, 0, 1]], 0, undefined, 4)
  const lure = ray.joint(57, 28)
  lure.oval(p.lure, 0, 0, 0, 4.4, 5.4, 4.4, 0, 1)
  lure.oval('#ffe5f4', .6, .6, 3.4, 2.2, 2.8, 1.6, 0, 1)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    back.forEach((part, i) => {
      part.rotation.z = (.06 + .15 * sin(t * 1.9 - i * .95 + 3.4)) * live * (1 - strike) + (i % 2 ? .3 : -.24) * coil + .13 * recoil + .1 * sink
      lamps[i]!.scale.setScalar(1 + .22 * sin(t * 3 - i) * live)
      lamps[i]!.visible = sink < .3 + i * .12
    })
    tail.rotation.y = .3 * sin(t * 3.2) * live
    skull.rotation.z = .02 * breath + .7 * strike + .1 * sink
    jaw.rotation.z = -.03 * breath - 1.08 * strike - .1 * coil - .16 * recoil - .3 * sink
    jaw.position.x = -2 + 5 * strike
    ray.rotation.z = .08 * sin(t * 1.4) * live - .3 * coil + .7 * strike + .5 * recoil - .4 * sink
    lure.scale.setScalar(1 + .1 * sin(t * 3) + .5 * coil - .8 * sink)
    trunk.rotation.z = .1
    body.position.x += 8 * strike - 60 * leave
  })
}

// Held like a snake's, then thrown: it bites three times in the one lunge.
function frilledShark({ body, moves }: Rig) {
  const coat = p.dusk, belly = p.opal, count = 12
  const neck = body.joint(28, 16)
  const rest = [.6, .3, .1, -.16, -.36, -.42, -.36, -.22, .02, .22, .3, .3]
  const back = lengths(neck, coat, belly, Array.from({ length: count + 1 }, (_, i): [number, number] => {
    const u = i / count
    return [.6 + 8.6 * cos(u * 1.5) ** .8, .6 + 7.8 * cos(u * 1.5) ** .9]
  }), 10.8)
  back[8]!.fin(coat, soft([[4, 5], [-6, 15], [-17, 17], [-15, 3]]), 0, 1.6)
  back[8]!.fin(coat, soft([[5, -4], [-4, -16], [-16, -17], [-13, -2]]), 0, 1.6)
  back[10]!.fin(coat, soft([[12, -3], [0, -11], [-18, -13], [-36, -3], [-30, 3], [-10, 5], [5, 5]]), 0, 1.4)
  // Six gills, each a red ruffle standing out of its slit; the first runs right under the throat.
  for (let i = 0; i < 6; i++) {
    const host = back[Math.floor(i / 1.5)]!, x = -1 - (i % 3) * 7.2 + (i % 3 === 2 ? 10.8 : 0), top = 9.4 - i * .5, foot = -15 + i * 1.1
    const edge = (k: number, wide: number): XY => [x - 3.4 * k + 2.6 * sin(PI * k) - wide * sin(PI * min(1, k + .12)) ** .5, top + (foot - top) * k]
    host.fin(p.red, [...Array.from({ length: 5 }, (_, k) => edge(k / 4, 0)), ...Array.from({ length: 11 }, (_, k) => edge(1 - k / 10, k % 2 ? 6.4 : 3.8))], 7.4 - i * .2, 1.4)
    host.tube(p.wine, Array.from({ length: 5 }, (_, k): Knot => [...edge(k / 4, .6), 8.6 - i * .2, k % 4 ? 1.1 : .2]), 0, undefined, 2)
  }
  const head = neck.joint(2)
  const jaw = head.joint(0, -4)
  head.fin(p.wine, [[-4, 0], [28, 2], [20, -3], [4, -6]], 0, 7)
  jaw.fin(p.wine, [[-4, -2], [20, -1], [13, 3], [2, 5]], 0, 6)
  head.tube(coat, [[-15, -.6, 0, 4.4, 4], [-8, 0, 0, 8.6, 7.8], [-1, 1.4, 0, 9, 9], [5, 3, 0, 8.4, 10], [14, 4, 0, 7, 10], [24, 4, 0, 4.8, 8.4], [31, 3.4, 0, 2.6, 5.4], [33, 3, 0, .2]], 0, coat, 3)
  jaw.tube(coat, [[-13, 3, 0, 3, 3], [-6, 1.4, 0, 6.6, 7.8], [4, -2, 0, 5.8, 9.6], [14, -2.4, 0, 4.4, 9.4], [23, -1, 0, 3, 7.4], [30, 1, 0, 1.4, 4], [31, 1.4, 0, .2]], 0, belly, 3)
  for (let i = 0; i < 9; i++) {
    const x = 5 + i * 2.8, z = 10.4 - .011 * (x - 4) ** 2
    head.tube(p.foam, [[x, .6, z, 1.3], [x - 1.4, -5, z - .4, .05]], 0, undefined, 1)
    // The lower ones stand in the gaps of the upper.
    if (i < 8) jaw.tube(p.foam, [[x + .8, 0, z - 1.2, 1.3], [x - .4, 4.6, z - 1.6, .05]], 0, undefined, 1)
  }
  eye(head, 13, 7.4, 8.4, 4.6, p.leaf)
  moves.push(({ t, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink, snap = .5 - .5 * cos(3 * PI * strike)
    back.forEach((part, i) => {
      const u = i / count
      part.rotation.z = (rest[i]! + .09 * sin(t * 1.6 - i * .55) * live) * (1 - .88 * strike)
        + (i ? .34 * cos(u * 7.4) : .4) * coil + .26 * cos(u * 9) * recoil - .04 * sink
    })
    head.rotation.z = -.12 + .3 * snap - .1 * coil + .2 * recoil
    jaw.rotation.z = -.22 - .7 * snap - .2 * recoil - .3 * sink
    body.position.x += 12 * strike - 60 * leave
  })
}

// The moon of the pool, and the one warm fish: it does not swim with its tail, it beats its wings.
function opah({ body, moves }: Rig) {
  // A moon with a short stalk to its tail.
  const disc = plump([[-49, 1, 0, 3.6, 2.4], [-43, 1, 0, 5, 3.2], [-37, 1, 0, 10, 5.4], [-29, 1, 0, 22, 9], [-18, 1, 0, 32.6, 12], [-4, 1, 0, 38, 14], [10, .4, 0, 37, 14], [22, -.8, 0, 30, 12.6], [32, -2.6, 0, 19, 9.4], [38, -4, 0, 9, 6], [40.6, -4.6, 0, 3, 3], [41.4, -4.8, 0, .1]], 20)
  const vane = blend(p.red, p.wine, .55)
  body.tube(p.pink, disc, 0, p.red, 2)
  const on = flank(disc), rand = sequence(41)
  const tail = body.joint(-44, 1)
  tail.fin(p.red, soft([[6, 3.4], [-4, 5.6], [-13, 15], [-21, 27], [-28, 34], [-24, 19], [-18, 6], [-16, 0], [-18, -6], [-24, -19], [-28, -34], [-21, -27], [-13, -15], [-4, -5.6], [6, -3.4]]), 0, 1.8)
  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) {
    tail.tube(vane, [[-3, k * (1.6 + i * 1.2), 1.1, .5], [-10 - i * .6, k * (3.4 + i * 4.2), 1.2, 1], [-17 - i * 2.8, k * (5.4 + i * 8.6), 1, .3]], 0, undefined, 2)
  }
  // Its white spots, sown in turns like a sunflower's so that none run together.
  for (let i = 1; i < 26; i++) {
    const x = 31 * Math.sqrt(i / 26) * cos(i * 2.4) - 3, y = 31 * Math.sqrt(i / 26) * sin(i * 2.4) + 1, r = 1.7 + 1.3 * rand(), near = on(x, y)
    if (Math.hypot(x - 26, y - 4) > 11 && near > 5) body.oval(p.foam, x * .97, y * .97, near - .5 * r, r * 1.14, r * 1.14, r, 0, 1)
  }
  body.tube(p.red, [[32, -7, 7, .4], [37, -6.6, 5, 1.6], [40.6, -5, 0, 1.6]], 0, undefined, 2)
  eye(body, 26, 4, 11.4, 7, p.heat)
  const fins = [[body.joint(12, 32), 1], [body.joint(6, -34), -1]] as const
  for (const [fin, s] of fins) {
    fin.fin(p.red, soft([[8, -5 * s], [3, 8 * s], [-10, 20 * s], [-32, 29 * s], [-22, 15 * s], [-18, 3 * s], [-32, -8 * s], [-12, -9 * s]]), 0, 1.8)
    for (let i = 0; i < 4; i++) fin.tube(vane, [[3 - i * 5, -3 * s, 1.1, 1.2], [-7 - i * 2.5, (9.4 - i * 2.2) * s, 1.2, 1], [-20 + i * 1.2, (19 - i * 4.5) * s, 1, .3]], 0, undefined, 2)
  }
  const wing = body.joint(6, -2, 15.4)
  wing.rotation.y = .2
  wing.fin(p.red, soft([[6, -1], [2, 4], [-10, 8], [-30, 15], [-53, 31], [-44, 10], [-26, -4], [-8, -8], [2, -6]]), 0, 1.8)
  for (let i = 0; i < 4; i++) wing.tube(vane, [[-1, 1.4 - i * 1.8, 1.1, .6], [-20, 7 - i * 3.8, 1.3, 1.1], [-43 + i * 5, 20 - i * 7, 1.2, .3]], 0, undefined, 2)
  moves.push(({ t, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink, beat = sin(t * 2.6) * live
    wing.rotation.z = -.1 - .4 * beat - .8 * coil + 1.3 * strike + .4 * recoil
    wing.rotation.x = .3 * beat
    fins.forEach(([fin, s]) => { fin.rotation.z = s * (.06 * beat + .6 * strike - .2 * coil - .2 * recoil) })
    tail.rotation.y = .16 * beat + .5 * strike
    body.position.y += 1.6 * beat
    body.rotation.z += .3 * coil - .1 * strike
    body.rotation.y += .25 * strike - .3 * coil
    body.position.x -= 60 * leave
  })
}

// It fills itself with water and holds it. To strike it gulps: it springs off its hands, round as a buoy, with its mouth
// wide open at you. Hit, it loses the lot.
function coffinfish({ body, moves }: Rig) {
  const bag = body.joint(), coat = p.pink, web = p.rose, on = (x: number, y: number) => 25 * Math.sqrt(max(0, 1 - (x / 28) ** 2 - (y / 25) ** 2))
  bag.oval(coat, 0, 0, 0, 28, 25, 25, 0, 0, p.lure)
  for (const [x, y, r] of [[-14, 12, 3.6], [-4, 18, 3], [-18, 1, 2.8], [-6, 5, 4], [-10, -9, 3.2], [4, -4, 2.6], [5, 10, 2.4], [-22, 9, 2.2], [-1, -14, 2.6]] as const) {
    // A ball sunk in the skin, so that each spot is round wherever the skin turns.
    const deep = 1 - .033 * r
    bag.oval(p.heat, x * deep, y * deep, on(x, y) * deep, r * 1.24)
  }
  const tail = body.joint(-24, -2)
  tail.tube(coat, [[8, 0, 0, 12], [-3, -1, 0, 8], [-14, 0, 0, 5, 4], [-20, 0, 0, 3.4]], 0, p.lure, 3)
  tail.fin(web, soft([[-15, 4], [-25, 11], [-35, 11], [-38, 0], [-35, -11], [-25, -11], [-15, -4]]), 0, 2)
  for (let i = -1; i < 2; i++) tail.tube(coat, [[-16, i * 1.6, 1.4, 1.2], [-34, i * 6.6, 1.4, .4]], 0, undefined, 1)
  const face = body.joint()
  eye(face, 14, 16.4, 17.4, 6.8, p.hunt)
  const sulk = face.joint(), gulp = face.joint(20.4, -7, 13.6)
  sulk.tube(p.wine, [[11, -4, 23, .4], [19, 3, 18, 1.8], [25, 7, 10, 2], [27.6, 8, 0, 1.6]], 0, undefined, 3)
  sulk.tube(p.lure, [[12, -7, 23, .6], [20, -.6, 17.6, 2.2], [26, 3.6, 9, 2.4], [28.6, 4.6, 0, 1.8]], 0, undefined, 3)
  // The mouth it gulps with: a ring of lip round the dark, facing the way the front of it faces.
  gulp.rotation.y = .9
  gulp.oval(p.wine, 0, 0, 0, 13, 13, 4)
  gulp.oval(p.pupil, 0, 1, 2.4, 9, 9, 2.6)
  gulp.paint(new T.TorusGeometry(12.6, 3.4, 12, 30).translate(0, 0, 2), p.lure)
  face.tube(web, [[20, 20, 4, 2.2], [25, 25, 5, 1.5], [31, 26, 6, 1.4]], 0, undefined, 3)
  face.oval(p.foam, 32, 25, 6, 3.4, 3, 3)
  const hands = ([[-7, -16, 20, 0, 1], [14, -18, 13, PI, .74], [6, -17, -14, PI, .9]] as const).map(([x, y, z, beat, k]) => {
    const hand = body.joint(x, y, z)
    hand.scale.setScalar(k)
    hand.tube(coat, [[-3, 7, -4, 7], [-3, -1, 1, 5.4], [0, -8, 3, 4.4], [2, -11, 4, 3]], 0, p.lure, 2)
    hand.oval(web, 2, -11, 4, 6, 4.4, 4, -.2)
    for (let i = 0; i < 4; i++) {
      const a = -2.1 + i * .62, c = cos(a), s = sin(a)
      hand.tube(web, [[2 + 3 * c, -11 + 3 * s, 5, 2], [3 + 9 * c, -11 + 7 * s, 5.6, 2.2], [3 + 12 * c, -11 + 9 * s, 5.6, 1.5], [3 + 13 * c, -11 + 9.8 * s, 5.6, .1]], 0, undefined, 1)
    }
    return { hand, beat, x, y, z }
  })
  const puff = body.joint()
  for (const [x, y, r] of [[8, 0, 4], [18, 4, 6], [20, -7, 5], [32, 1, 5], [40, 8, 3], [42, -5, 2.4]] as const) puff.oval(p.foam, x, y, y, r, r, r, 0, 0, p.hunt)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    const full = 1 + .05 * breath * live + .36 * strike - .1 * coil, flat = 1 - .36 * recoil - .4 * sink - .22 * coil
    bag.scale.set(full * (1 + .1 * recoil + .14 * coil), full * flat, full)
    bag.position.y = 5 * strike - 5 * coil
    face.scale.setScalar(full)
    face.position.set(2 * recoil + 3 * coil, 5 * strike - 7 * recoil - 7 * sink - 9 * coil, 0)
    sulk.visible = strike < .1
    gulp.visible = !sulk.visible
    gulp.scale.set(gulp.visible ? .7 + .3 * strike : 0, gulp.visible ? strike : 0, 1)
    tail.position.x = -24 - 9 * strike
    tail.position.y = -2 + 4 * strike - 4 * coil
    tail.rotation.z = .06 * breath + .1 * strike - .2 * recoil
    tail.rotation.y = .3 * sin(t * 1.4) * live
    for (const { hand, beat, x, y, z } of hands) {
      hand.position.set(x * (1 + .3 * strike), y - 2 * strike + 2 * coil, z * (1 + .4 * strike))
      hand.rotation.z = .3 * sin(t * 1.4 + beat) * live * (1 - strike) - 1.1 * strike + .3 * coil - .3 * recoil
    }
    puff.visible = recoil > .02
    puff.position.set(26, 0, 6)
    puff.scale.setScalar(max(.01, recoil))
    body.position.y += 7 * strike
    body.rotation.z += .5 * strike - .28 * coil
    body.rotation.y -= .24 * strike
    body.position.x -= 60 * leave
  })
}

// A barreleye with a mirror for a sole. It rears up and turns the light on whoever threw it.
function mirrorbelly({ body, moves }: Rig) {
  const coat = p.iris, trunk: Knot[] = [[-41, -7, 0, 3.2, 2.4], [-32, -5.6, 0, 5, 4], [-22, -1.6, 0, 9.5, 6.5], [-10, 2, 0, 13.6, 9], [4, 4, 0, 15.6, 10.5], [16, 3, 0, 14, 10.5], [26, -1.6, 0, 9.6, 8.5], [34, -6, 0, 5.6, 5], [39.4, -8.6, 0, 3, 3], [41.6, -9, 0, .2]]
  body.tube(coat, trunk, 0, p.moss, 3)
  // The mirror lies aslant, its near edge the higher. Below the middle the flanks run out to that edge, and close over it.
  const slant = 1.12, foot = -13.4, wide = (x: number) => 15 * max(0, 1 - abs(x / 40) ** 2.6) ** .7, at = girth(trunk)
  body.deform((x, y, z) => {
    const [mid, high] = at(T.MathUtils.clamp(x, -41, 41.6)), low = (mid - y) / high
    if (low <= 0 || abs(x) >= 40) return [x, y, z]
    const edge = wide(x) * sin(slant), u = min(1, low / .7), v = max(0, low - .7) / .3
    return [x, T.MathUtils.lerp(mid, foot + edge / Math.tan(slant), u), T.MathUtils.lerp(z, Math.sign(z) * edge, u * u) * (1 - v)]
  })
  const tail = body.joint(-38, -7)
  tail.fin(p.moss, [[4, 3], [-6, 7], [-18, 17], [-22, 15], [-13, 0], [-22, -15], [-18, -17], [-6, -7], [4, -3]], 0, 1.6)
  body.fin(p.moss, soft([[-11, 11], [-19, 20], [-29, 22], [-30, 12], [-29, 2]]), 0, 1.6)
  const on = flank(trunk)
  for (let i = 0; i < 10; i++) {
    const x = 1 - (i % 4) * 8 - (i > 3 && i < 8 ? 4 : 0) - (i > 7 ? 8 : 0), y = 11 - Math.floor(i / 4) * 7 - (i % 4) * 1.4
    body.tube(p.moss, [[x + 2, y + 4, on(x + 2, y + 4), .3], [x - 1.4, y, on(x - 1.4, y) + .3, .9], [x + 2, y - 4, on(x + 2, y - 4), .3]], 0, undefined, 2)
  }
  body.tube(p.moss, [[27, -7, 7.6, .3], [34, -6.4, 5, 1.2], [40, -5.4, 0, 1]], 0, undefined, 3)
  // Two barrels, side by side, looking straight up out of the crown.
  for (const [x, z] of [[13, -6], [18, 6]] as const) {
    body.tube(coat, [[x - 3, -7, 0, 5], [x - 2.4, 2, z * .2, 8.4], [x - .6, 11, z, 7.8], [x, 17, z + .6, 7]], 0, coat, 2)
    eye(body, x + .4, 19.4, z + 3.4, 6.8, p.leaf)
  }
  const paddle = body.joint(4, -1, 12.6)
  paddle.fin(p.moss, soft([[3, 2], [-10, 4], [-24, 2], [-14, -5], [2, -4]]), 0, 1.4)
  const sole = body.joint(0, foot)
  sole.rotation.x = slant
  const oblong = (k: number): XY[] => [1, -1].flatMap(s => Array.from({ length: 14 }, (_, i): XY => {
    const x = -40 * s * cos(i * PI / 14)
    return [x * k, s * wide(x) * k]
  }))
  sole.fin(p.moss, oblong(1), -1, 1.4)
  sole.fin(p.hunt, oblong(.94), -.2, 1.6, 1)
  for (const [x, w] of [[18, 7], [4, 2.4], [-14, 5]] as const) sole.fin(p.foam, [[x - 6, -11], [x - 6 + w, -11], [x + 6 + w, 10.6], [x + 6, 10.6]], .8, 1.6, 1)
  // What the mirror throws back: one sheet of light, standing out from it, its edge in rays.
  const flash = sole.joint(0, 0, 2)
  flash.rotation.x = PI / 2
  const burst = (wide: number, long: number): XY[] => [[-30 * wide, 0], ...Array.from({ length: 13 }, (_, i): XY => {
    const u = i / 6 - 1
    return i % 2 ? [u * 40 * wide, long * .62 - 12 * u * u] : [u * 56 * wide, long - 26 * u * u]
  }), [30 * wide, 0]]
  flash.fin(p.hunt, burst(1, 60), 0, 1, 1)
  flash.fin(p.core, burst(.82, 50), -2, 1, 1)
  flash.fin(p.foam, burst(.58, 36), -4, 1, 1)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const live = 1 - sink
    tail.rotation.y = (.4 * sin(t * 2.8) + .4 * strike) * live
    paddle.rotation.z = .2 * sin(t * 2.8 + 1) * live - .3 * strike
    flash.visible = strike > .02
    flash.scale.set(.6 + .4 * strike, max(.01, strike), 1)
    body.rotation.z += -.6 * coil + 1.3 * strike + .04 * breath
    body.rotation.x += -.3 * strike + .3 * recoil
    body.rotation.y += .3 * recoil
    body.position.x -= 60 * leave
  })
}

export const lights = {
  alarm_jelly: { home: 'sparks', make: alarmJelly },
  orange_roughy: { home: 'sparks', make: orangeRoughy },
  viperfish: { home: 'sparks', make: viperfish },
  frilled_shark: { home: 'sparks', make: frilledShark },
  opah: { home: 'blue', make: opah },
  coffinfish: { home: 'blue', make: coffinfish },
  mirrorbelly: { home: 'sparks', make: mirrorbelly },
} satisfies Record<string, Made>
