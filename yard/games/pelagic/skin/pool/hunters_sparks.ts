// The Sparks' own hunters, drawn after what each does in its fight (docs/yard/pelagic/anew/hunts-more.md, Act 2).
import * as T from 'three'
import { p } from '../palette.ts'
import type { Motion, Rig } from '../poses.ts'
import { eye, type Joint, type Knot, type V, type XY } from '../sculpt.ts'
import { gapes } from '../jaws.ts'
import type { Made } from './make.ts'

const { sin, cos, PI, max, min, floor, abs, sign } = Math
const { lerp, smoothstep: ease } = T.MathUtils

/** How far a hunter's rule has gone, in its own steps; a part of a step is the way there. Not told, it is as the hunt begins. */
type Told = Motion

const blend = (a: string, b: string, t: number) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString()
/** A fin's outline as one soft curve through its points. */
const soft = (points: XY[], n = 3) => new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x, y, 0)), true, 'centripetal')
  .getPoints(points.length * n).slice(0, -1).map((v): XY => [v.x, v.y])
/** A few knots drawn out into many, the girth as soft a line as the middle. */
function flesh(j: Joint, color: string, knots: Knot[], belly?: string, n = 14, finish = 0) {
  const mid = new T.CatmullRomCurve3(knots.map(([x, y, z]) => new T.Vector3(x, y, z)))
  const girth = new T.CatmullRomCurve3(knots.map(([, , , r, deep], i) => new T.Vector3(i, r, deep ?? r)))
  j.tube(color, Array.from({ length: n + 1 }, (_, i): Knot => {
    const at = mid.getPoint(i / n), g = girth.getPoint(i / n)
    return [at.x, at.y, at.z, max(.05, g.y), max(.05, g.z)]
  }), finish, belly, 1)
}
function tooth(j: Joint, [x, y, z]: V, [tx, ty, tz]: V, r: number, color: string = p.foam) {
  j.tube(color, [[x, y, z, r], [lerp(x, tx, .5), lerp(y, ty, .5), lerp(z, tz, .5), r * .7], [tx, ty, tz, .05]], 0, undefined, 2)
}
/** An eye that stares: the whole ring of it shows, and the pupil is small in it. */
function stare(j: Joint, x: number, y: number, z: number, r: number, iris: string, pupil: number) {
  j.oval(p.pupil, x, y, z, r * 1.16, r * 1.14, r * .64)
  j.oval(iris, x + .04 * r, y, z + .23 * r, r * .95, r * .95, r * .58, 0, 1)
  j.oval(p.pupil, x + .16 * r, y, z + .6 * r, r * pupil, r * pupil, r * .3, 0, 1)
  j.oval(p.foam, x - .3 * r, y + .34 * r, z + .78 * r, r * .17, r * .14, r * .06, .28, 1)
}
/** A ring that stands across x, `h` high and `w` deep. (The flat drawing knows a ring only as a tube laid in a circle.) */
function hoop(j: Joint, color: string, x: number, h: number, w: number, thick: number, finish = 0) {
  if ('parts' in j) j.tube(color, Array.from({ length: 17 }, (_, i): Knot => { const a = PI * i / 8; return [x, h * cos(a), w * sin(a), thick] }), finish, undefined, 1)
  else j.paint(new T.TorusGeometry(h, thick, j.detail ? 10 : 6, j.detail ? 32 : 16).rotateY(PI / 2).scale(1, 1, w / h).translate(x, 0, 0), color, finish)
}
/** A mark on a round body that lies along x: `a` is how far round it is from the near side, `w` and `h` how far it reaches along and round, `bent` its uneven edge. */
function mark(j: Joint, color: string, x: number, a: number, r: (x: number) => number, w: number, h: number, bent: number, finish = 0) {
  const sides = j.detail ? 18 : 10, xyz: number[] = [], out: number[] = [], idx: number[] = []
  const on = (px: number, pa: number, lift: number) => {
    const s = r(px) * lift, y = sin(pa), z = cos(pa)
    xyz.push(px, s * y, s * z)
    out.push(0, y, z)
  }
  // The edge comes first: the flat drawing walks round it.
  for (const [ring, lift] of [[1, 1.008], [.5, 1.03]] as const) for (let i = 0; i < sides; i++) {
    const k = 2 * PI * i / sides, far = ring * (1 + .22 * sin(3 * k + bent) + .13 * sin(5 * k + 2.3 * bent))
    on(x + w * far * cos(k), a + h * far * sin(k) / r(x), lift)
  }
  on(x, a, 1.036)
  for (let i = 0; i < sides; i++) {
    const n = (i + 1) % sides
    idx.push(i, n, i + sides, n, n + sides, i + sides, i + sides, n + sides, 2 * sides)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(out, 3))
  g.setIndex(idx)
  j.paint(g, color, finish)
}
/** A part that is not always there. What is gone takes up no room: the stage measures hidden parts too. */
function show(j: T.Object3D, k: number) {
  j.visible = k > .02
  j.scale.setScalar(max(.001, k))
}

/**
 * The line a long body lies along. Its skins are drawn straight, the front at x = 0 and the rest behind it along -x, and
 * are laid anew in every frame. `put` sets another part on it, `up` over its middle and `near` to the eye.
 */
function spine(long: number, n = 32) {
  // Twelve numbers a step: where it is, and which way is ahead, up and near.
  const lie = new Float64Array(12 * (n + 1)), step = long / n
  const skins: (() => void)[] = []
  const base = new T.Matrix4()
  const at = (s: number, up = 0, near = 0): V => {
    const q = min(n, max(0, s / step)), i = min(n - 1, floor(q)), k = q - i, past = q * step - s, o = 12 * i
    const v = (c: number) => lerp(lie[o + c]!, lie[o + 12 + c]!, k)
    return [v(0) + v(3) * past + v(6) * up + v(9) * near, v(1) + v(4) * past + v(7) * up + v(10) * near, v(2) + v(5) * past + v(8) * up + v(11) * near]
  }
  /** `hem` moves a point of the skin before it is laid: a fin's edge. */
  function wear(j: Joint, hem?: (x: number, y: number, z: number) => V) {
    let mesh: T.Mesh | undefined, flat = false, place: Float32Array, normal: Float32Array, outward: Float32Array | undefined
    skins.push(() => {
      if (flat) return
      mesh ??= j.children.find((child): child is T.Mesh => child instanceof T.Mesh)
      if (!mesh) {
        // The flat drawing has no mesh. It is laid once, at rest.
        flat = true
        j.deform((x, y, z) => { const [a, b, c] = hem ? hem(x, y, z) : [x, y, z]; return at(-a, b, c) })
        return
      }
      const g = mesh.geometry, P = g.getAttribute('position'), N = g.getAttribute('normal'), O = g.getAttribute('outward')
      if (!place) {
        place = P.array.slice() as Float32Array
        normal = N.array.slice() as Float32Array
        outward = O === N ? undefined : O.array.slice() as Float32Array
        mesh.traverse(it => { it.frustumCulled = false })
      }
      const to = P.array, turned = N.array, out = O.array
      for (let v = 0; v < place.length; v += 3) {
        let x = place[v]!, y = place[v + 1]!, z = place[v + 2]!
        if (hem) [x, y, z] = hem(x, y, z)
        const q = min(n, max(0, -x / step)), i = min(n - 1, floor(q)), k = q - i, past = q * step + x, o = 12 * i
        const nx = normal[v]!, ny = normal[v + 1]!, nz = normal[v + 2]!
        for (let c = 0; c < 3; c++) {
          const a = o + c, b = a + 12
          const h = lie[a + 3]! + (lie[b + 3]! - lie[a + 3]!) * k, u = lie[a + 6]! + (lie[b + 6]! - lie[a + 6]!) * k, w = lie[a + 9]! + (lie[b + 9]! - lie[a + 9]!) * k
          to[v + c] = lie[a]! + (lie[b]! - lie[a]!) * k + h * past + u * y + w * z
          turned[v + c] = h * nx + u * ny + w * nz
          if (outward) out[v + c] = h * outward[v]! + u * outward[v + 1]! + w * outward[v + 2]!
        }
      }
      P.needsUpdate = true
      N.needsUpdate = true
      if (outward) O.needsUpdate = true
    })
  }
  /** `way` is where it heads at each part of its length, 0 to 1, in the picture; `yaw` to the eye; `roll` about itself. The part `hold` of it stands at (x, y). */
  function lay(x: number, y: number, way: (u: number) => number,
    { hold = 0, taut = 1, yaw = (_: number): number => 0, roll = (_: number): number => 0 } = {}) {
    let cx = 0, cy = 0, cz = 0, a = way(0), b = yaw(0)
    for (let i = 0; i <= n; i++) {
      const na = way(i / n), nb = yaw(i / n)
      if (i) {
        const ma = (a + na) / 2, mb = (b + nb) / 2, d = step * taut
        cx -= d * cos(ma) * cos(mb)
        cy -= d * sin(ma) * cos(mb)
        cz -= d * sin(mb)
      }
      a = na
      b = nb
      const ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b), r = roll(i / n), cr = cos(r), sr = sin(r)
      const near = [-sb * ca, -sb * sa, cb]
      lie.set([cx, cy, cz, ca * cb, sa * cb, sb, -sa * cr + near[0]! * sr, ca * cr + near[1]! * sr, near[2]! * sr,
        near[0]! * cr + sa * sr, near[1]! * cr - ca * sr, near[2]! * cr], 12 * i)
    }
    const o = 12 * Math.round(hold * n), dx = x - lie[o]!, dy = y - lie[o + 1]!, dz = -lie[o + 2]!
    for (let i = 0; i <= n; i++) {
      lie[12 * i] = lie[12 * i]! + dx
      lie[12 * i + 1] = lie[12 * i + 1]! + dy
      lie[12 * i + 2] = lie[12 * i + 2]! + dz
    }
    for (const skin of skins) skin()
  }
  function put(j: T.Object3D, s: number, up = 0, near = 0) {
    const o = 12 * min(n, max(0, Math.round(s / step))), v = (c: number) => lie[o + c]!
    base.set(v(3), v(6), v(9), 0, v(4), v(7), v(10), 0, v(5), v(8), v(11), 0, 0, 0, 0, 1)
    j.quaternion.setFromRotationMatrix(base)
    j.position.set(...at(s, up, near))
  }
  return { at, wear, lay, put }
}

// The Hooded Seal. Asleep it hangs on its nose and sinks like a leaf; awake it stands up behind a red balloon.
function hoodedSeal({ body, moves }: Rig) {
  const coat = '#8d91aa', under = '#b9bacd', blot = '#38314d', face = '#6a6782', hood = '#48425e', long = 150
  const trunk = body.joint(), line = spine(long, 30)
  const girth = new T.CatmullRomCurve3([17, 21, 27.6, 30.6, 29.6, 24.6, 17.4, 11, 7].map((r, i) => new T.Vector3(i, r))), high = (u: number) => girth.getPoint(min(1, max(0, u))).y
  trunk.tube(coat, Array.from({ length: 23 }, (_, i): Knot => { const u = i / 22, r = high(u); return [-u * long, 0, 0, r, r * .96] }), 0, under, 1)
  // Its blotches go the whole way round it, for it turns as it sinks.
  const round = (x: number) => .96 * high(-x / long)
  const blots = [[.12, .5, 7], [.2, 2.3, 10], [.25, -.5, 8], [.29, .95, 12], [.37, 3.6, 11], [.42, .1, 13], [.45, 5, 11], [.5, 2, 12], [.55, .95, 11], [.62, -.25, 10],
    [.64, 2.9, 10], [.7, .75, 8], [.78, 4.4, 7], [.8, 1.8, 7], [.82, 0, 7], [.93, .9, 4.4], [.14, 4.2, 9], [.33, -1.3, 8], [.72, -1.2, 7], [.5, -.75, 5], [.34, .45, 4], [.2, .2, 3.6], [.74, .2, 3.4]] as const
  blots.forEach(([u, a, w], i) => mark(trunk, blot, -u * long, a, round, w * 1.1, w * .86, i * 1.7))
  line.wear(trunk)
  const fins = [1, -1].map(s => {
    const fin = body.joint(), blade = fin.joint()
    blade.fin(face, soft([[6, 6], [-9, 7], [-28, 2], [-42, -7], [-45, -15], [-34, -19], [-14, -14], [4, -8]]), 0, 4)
    for (let i = 0; i < 4; i++) tooth(blade, [-42 + i * 4.6, -10 - i * 2.4, 1], [-50 + i * 4.4, -16 - i * 2.8, 1], 1.7, p.pupil)
    return { fin, blade, s }
  })
  const oars = [1, -1].map(s => {
    const oar = body.joint(), blade = oar.joint()
    blade.fin(face, soft([[8, 4 * s], [-8, 9 * s], [-24, 21 * s], [-35, 25 * s], [-36, 17 * s], [-29, 6 * s], [-20, -2 * s], [4, -3 * s]]), s * 1.6, 3)
    for (let i = 0; i < 3; i++) blade.tube(hood, [[-2, (3 + i) * s, s * 1.6 + 2, 1.5], [-32 + i * 2, (21 - i * 6) * s, s * 1.6 + 2, .4]], 0, undefined, 2)
    return { oar, blade, s }
  })
  const head = body.joint(), skull = head.joint(), jaw = head.joint(3, -7)
  head.joint(38, -4).name = 'tip'
  flesh(skull, face, [[-22, 0, 0, 14, 13.6], [-9, 2.4, 0, 19, 18], [5, 4, 0, 19, 18], [17, 2, 0, 15, 15.6], [27, -.6, 0, 10.6, 12.6], [33, -1.6, 0, 5, 7], [34.6, -2, 0, .1]], coat, 12)
  flesh(skull, p.wine, [[-4, -10, 0, 5, 12], [12, -11, 0, 5, 12], [25, -8, 0, 4, 8.6]], undefined, 5)
  head.oval(p.wine, 9, -11, 0, 8, 7, 11)
  // The hood he blows up hangs over his lip like an empty sack.
  flesh(skull, hood, [[0, 20, 0, .4, 1], [7, 19.4, 0, 6.6, 9], [18, 17, 0, 9.6, 11], [29, 10, 0, 9.4, 10.4], [35.6, 1, 0, 6.6, 7.6], [36.4, -5, 0, .1]], hood, 11)
  flesh(jaw, face, [[-12, 1, 0, 9, 12], [2, -4, 0, 8, 12.4], [16, -5, 0, 5.6, 9.4], [25, -3, 0, 3, 5.4], [27, -2, 0, .1]], under, 10)
  flesh(jaw, '#e0566a', [[-6, 3, 0, 4, 9.6], [8, 2.6, 0, 3.6, 9], [21, .6, 0, 2.4, 4.4]], undefined, 5)
  const fangs = skull.joint(21, -9)
  for (const s of [1, -1]) {
    tooth(fangs, [4, 0, s * 6.4], [3, -14, s * 6.4], 3.1)
    tooth(fangs, [-4, -3, s * 8.4], [-5, -11, s * 8.4], 2.3)
    if (!('parts' in body)) tooth(jaw, [21, 0, s * 5], [22, 11, s * 5], 2.6)
    for (let i = 0; i < 3; i++) skull.tube(p.lilac, [[25 - i * 3, -3 - i, s * 11, .8], [21 - i * 5, -9 - i * 2, s * 17, .7], [12 - i * 7, -15 - i * 1.6, s * 20, .1]], 0, undefined, 2)
  }
  const looks = [0, PI].map(turn => {
    const open = head.joint(8, 8), shut = head.joint(8, 7)
    open.rotation.y = shut.rotation.y = turn
    stare(open, 0, 0, 15.4, 7.6, p.heat, .56)
    shut.tube(p.pupil, [[-8, 2, 15.4, .4], [-4.6, -2, 17.4, 1.7], [0, -3.6, 17.8, 2], [4.6, -2, 17.4, 1.7], [8, 2, 15.4, .4]], 0, undefined, 2)
    return { open, shut }
  })
  // Out of one nostril, as big as his head.
  const balloon = head.joint(33, 5, 8), bag = balloon.joint(6, 0)
  bag.oval(p.red, 19, 6, 0, 23, 22, 20, .3, 0, '#8e1c3c')
  bag.tube(p.red, [[-7, -2, 0, 3.4], [-1, 0, 0, 4], [6, 3, 0, 9]], 0, undefined, 2)
  bag.oval('#ffb3a4', 13, 15, 14, 6, 3.6, 2, .6, 1)
  for (let i = -1; i <= 1; i++) bag.tube('#8e1c3c', [[2, 2 + i * 3, 8, .3], [14, 4 + i * 10, 18, 1.1], [30, 6 + i * 13, 14, .3]], 0, undefined, 3)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = 0, then = n }: Told) => {
    // Nothing it does is done asleep: to gather itself for a strike wakes it, told or not. What only the plan would wake is
    // half awake: its eyes are open, it is half up, and the balloon has begun to show.
    const wake = ease(max(n, .62 * then, ease(strike, 0, .3) * max(n, 1 - then), ease(coil, 0, .4) * max(n, 1 - then)), 0, 1), doze = (1 - wake) * (1 - sink), live = 1 - sink, sway = t * .62
    const down = (u: number) => -1.32 + .62 * u + .16 * cos(sway) * doze + (.5 * coil + .9 * recoil) * (u - .4) * 1.6
    const stand = (u: number) => lerp(1.02, 1.5, ease(u, 0, .4)) - 1.75 * ease(u, .42, 1) + .05 * breath * (1 - u) + .06 * sin(t * 1.3 - u * 3) * live
      + coil * (.34 - .7 * u) - strike * (.8 - .55 * u) + recoil * (.55 - .6 * u)
    const way = (u: number) => lerp(down(u), stand(u), wake) - .5 * sink * (1 - u)
    // It goes round once in fourteen seconds, and comes round to face you when it wakes.
    const spin = ((t * .45 + PI) % (2 * PI) - PI) * doze
    const x = 7 * sin(sway) * doze + wake * (-4 + 34 * strike - 16 * coil - 8 * recoil), y = 4 * cos(2 * sway) * doze + wake * (-2 - 6 * strike)
    line.lay(x, y, way, { hold: .46, roll: u => spin + .2 * sin(t * .9 - 2 * u) * doze })
    line.put(head, -3, 1)
    const nod = lerp(-.12 + .06 * breath, .2 - way(0) + .07 * sin(t * 1.1) * live, wake)
    head.rotateZ(nod + wake * (.18 * coil - .16 * strike + .5 * recoil) + doze * .7 * recoil)
    head.rotateY(-.3 * wake * (1 - strike))
    head.scale.setScalar(1.22)
    skull.rotation.z = wake * (.14 + .16 * strike + .04 * breath)
    jaw.rotation.z = .17 - wake * (.72 + .05 * sin(t * 2.6) + .3 * strike - .25 * coil) - .4 * recoil
    const seen = max(wake, ease(recoil, .02, .2))
    for (const { open, shut } of looks) {
      show(open, seen > .3 ? min(1, seen * 1.2) + .25 * recoil : 0)
      show(shut, seen > .3 ? 0 : 1)
    }
    show(fangs, ease(wake, .1, .5))
    show(balloon, ease(wake, .45, 1) * (1 + .05 * sin(t * 2.6) + .2 * coil - .3 * recoil) * (1 - .8 * sink))
    // It hangs behind whatever the head does.
    balloon.rotation.z = .3 + .13 * sin(t * 1.7 - 1) + 1.15 * strike - .35 * coil - .7 * recoil
    for (const { fin, blade, s } of fins) {
      line.put(fin, 40, -high(.27) * .72, s * high(.27) * .7)
      blade.rotation.set(s * (.5 + .3 * doze), 0, lerp(.8 + .14 * sin(sway + s), .62 + .16 * sin(t * 1.4 + s) - 1.1 * strike + .7 * coil, wake) + .6 * recoil)
    }
    for (const { oar, blade, s } of oars) {
      line.put(oar, long - 3)
      blade.rotation.set(0, .3 * sin(t * (.8 + wake)) * live, s * (.1 * sin(t * .9) - .18 * strike + .3 * recoil))
    }
    body.rotation.set(.06, -.14 * wake, .03 * breath * wake)
    body.position.set(6 * strike - 60 * leave, -30 * sink, 24)
    body.scale.set(1, 1, 1)
  })
}

// The Oarfish. A ribbon in nine bands. Whatever hits it takes one, and the head goes on as it was.
function oarfish({ body, moves }: Rig) {
  const silver = '#bccbdd', shade = '#7f91b8', bands = 9, each = 38, long = bands * each
  const line = spine(long, 60), high = (x: number) => 15.6 - 5 * ease(-x / long, 0, 1)
  let now = 0, crossing = 0
  const parts = Array.from({ length: bands }, (_, i) => {
    const part = body.joint(), a = -i * each - (i ? 1.2 : -8), b = -(i + 1) * each + 1.2, rows = body.detail ? 14 : 7
    const at = (k: number, of = rows) => lerp(a, b, k / of)
    part.tube(silver, Array.from({ length: rows + 1 }, (_, k): Knot => [at(k), 0, 0, high(at(k)) * (k && k < rows ? 1 : .93), 3.4]), 0, shade, 1)
    // The cut that is left when the next one goes, and the dark seam before this one.
    part.tube(p.rose, [[b + 1, 0, 0, high(b) * .86, 2.7], [b - .7, 0, 0, high(b) * .8, 2.4], [b - .9, 0, 0, .1]], 0, undefined, 1)
    if (i) part.tube(p.plum, [[a + 4, 0, 0, high(a) * .9, 2.4], [a - .4, 0, 0, high(a) * .9, 2.4]], 0, undefined, 1)
    const fine = body.detail ? 20 : 11
    part.tube(p.red, Array.from({ length: fine + 1 }, (_, k): Knot => { const up = k && k < fine ? 4.6 : 1.9; return [at(k, fine), high(at(k, fine)) + up - 2, -.2, up, .9] }), 1, undefined, 1)
    part.tube(p.foam, [[a - 3, high(a) * .3, 3.3, .3], [lerp(a, b, .5), high(a) * .36, 3.4, 1.4], [b + 3, high(b) * .3, 3.3, .3]], 1, undefined, 2)
    for (const k of [.3, .72]) part.tube(shade, [[lerp(a, b, k) + 3, -high(a) * .02, 3.2, .3], [lerp(a, b, k), -high(a) * .34, 3.2, 1.4], [lerp(a, b, k) - 3, -high(a) * .66, 2.8, .3]], 0, undefined, 2)
    line.wear(part, (x, y, z) => {
      const k = max(0, y - high(x) + 1) / 8
      if (!k) return [x, y, z]
      // A quick ripple all along the hem, and one tall wave that runs from the head to the tail.
      const tall = Math.exp(-(((-x / long - crossing) / .1) ** 2)), a = x * .2 + now
      return [x - 3 * k, y + k * (1.7 * sin(a) + 6.5 * tall), z + 4 * k * cos(a)]
    })
    return part
  })
  const head = body.joint(), jaw = head.joint(13, -6)
  flesh(head, silver, [[-9, 0, 0, 15, 4.4], [-1, .6, 0, 16, 7], [8, 1, 0, 15, 8.4], [16, -1.4, 0, 11.4, 8], [22, -4, 0, 7, 6.4], [24.6, -5, 0, .1]], shade, 11)
  jaw.tube(p.pink, [[-6, 2, 0, 7, 5.4], [4, -1, 0, 7, 6], [11, -1, 0, 6.6, 6]], 0, p.rose, 3)
  jaw.tube(p.red, [[8.6, -1, 0, 6.9, 6.3], [12, -1, 0, 7.6, 6.8]], 1, undefined, 2)
  jaw.oval(p.pupil, 12, -1, 0, 1.2, 5.8, 5.2)
  head.tube(shade, [[-6, 11, 4.6, .3], [-9.6, 2, 6, 1.5], [-6, -11, 4.6, .3]], 0, undefined, 3)
  stare(head, 7, 4.4, 6.6, 6.8, '#fff3a6', .5)
  // The first rays of the fin stand up and stream back, the foremost the longest.
  const crest = [[0, 1], [2, 3, 4]].map(bunch => {
    const rays = head.joint(4, 12.6)
    for (const k of bunch) {
      const x = 5 - k * 5, tall = [54, 50, 43, 35, 26][k]!, back = [10, 14, 17, 18, 17][k]!
      rays.tube(p.red, [[x + 1, -5, 0, 3.4], [x + 2, tall * .36, 0, 2.9], [x - back * .3, tall * .72, 0, 2.6], [x - back * 1.1, tall * .96, 0, 2.7], [x - back * 2.1, tall * 1.02, 0, 2.2], [x - back * 3, tall * .92, 0, .2]], 1, undefined, 2)
    }
    return rays
  })
  const oars = head.joint(-6, -12)
  for (const s of [1, -1]) {
    const x = s < 0 ? -9 : 0
    oars.tube(p.red, [[0, 2, s * 3, 2.2], [3 + x * .4, -16, s * 3, 1.7], [-1 + x * .8, -32, s * 3, 1.6], [2 + x, -42, s * 3, 1.4]], 1, undefined, 2)
    oars.oval(p.red, 3 + x, -46, s * 3, 3.6, 6.8, 1.6, .2, 1)
  }
  const middle = new T.Vector3(), adrift = new T.Vector3()
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n, then = n }: Told) => {
    const live = 1 - sink
    // Told of none, a hit shows one go; when it has settled the band is back. Those that the plan takes hang loose till then.
    const gone = n ?? .5 * recoil, going = max(gone, then ?? 0)
    now = t * 5
    crossing = (t * .16 + .3) % 1.4 - .2
    const way = (u: number) => {
      const front = 1 - ease(u, .16, .5)
      return (.1 + .74 * sin(2 * PI * (1.2 * u + .02)) * (1 - .8 * strike * front)) * (1 - .3 * strike) + .1 * sin(u * 9 - t * 1.3) * live * (.3 + u) + .04 * breath
        + front * (1.25 * coil * cos(u * 9) - .5 * strike * cos(u * 7)) + .45 * recoil * sin(u * 11 + 1) - .7 * sink * u
    }
    // It is flat: where it bends it leans, and you see how thin it is.
    const roll = (u: number) => .62 * sin(2 * PI * (1.2 * u + .27) + .2 * sin(t * .8)) * ease(u, .05, .3)
    line.lay(138 + 66 * strike - 34 * coil - 8 * recoil, 8 + 10 * coil - 20 * strike, way, { roll, taut: 1 + .1 * strike })
    parts.forEach((part, i) => {
      const off = min(1, max(0, gone - (bands - 1 - i)))
      part.visible = off < .995
      part.rotation.set(0, 0, 0)
      part.position.set(0, 0, 0)
      part.scale.setScalar(1)
      const loose = min(1, max(0, going - (bands - 1 - i)))
      if (!off && !loose) return
      // Cut through it hangs a little further from the head than the one before it, and rocks; then it breaks away, turns
      // over, and drifts up over the fish's own back, still shining: behind it is the edge of the page.
      const nth = max(1, i - (bands - going) + 1), rock = loose * (.16 * sin(t * 3.1 + i * 1.9) + (i % 2 ? .2 : -.2))
      const [bx, by] = line.at((i + 1) * each), [fx, fy] = line.at(i * each), gap = loose * 5.5 * nth / (Math.hypot(bx - fx, by - fy) || 1)
      const k = max(.001, 1 - ease(off, .9, 1))
      middle.set(...line.at((i + .5) * each))
      part.rotation.set(.3 * loose * sin(t * 2.3 + i) + 2.4 * off, 0, rock + 1.5 * off)
      part.scale.setScalar(k)
      adrift.copy(middle).multiplyScalar(k).applyEuler(part.rotation)
      part.position.set(middle.x + (bx - fx) * gap + 120 * off ** 1.6 - adrift.x, middle.y + (by - fy) * gap - 3 * loose * nth ** .5 + 104 * ease(off, 0, 1) - adrift.y, middle.z - adrift.z)
    })
    line.put(head, 0)
    head.rotateZ(-.1 - way(0) * .55 + .3 * coil + .16 * strike + .35 * recoil)
    // The mouth is a pipe, and shoots out of the face.
    jaw.position.x = 13 + 17 * strike
    jaw.scale.set(1 + 1.3 * strike, 1 + .6 * strike, 1 + .4 * strike)
    jaw.rotation.z = -.16 - .1 * strike - .3 * recoil
    crest.forEach((rays, i) => {
      rays.rotation.z = .02 + .05 * sin(t * 1.6 - i * .9) * live + .3 * coil + (.5 + .2 * i) * strike + (.8 - .2 * i) * recoil + .5 * sink
    })
    oars.rotation.z = -.5 + .16 * sin(t * 1.3) * live - .5 * strike + .4 * coil - .6 * recoil
    body.rotation.set(.05, -.06, .02 * breath)
    body.position.set(-60 * leave, -26 * sink, 24)
    body.scale.set(1, 1, 1)
  })
}

// The Cookiecutters. One is the biggest; the rest are a third of it, and nothing but a mouth. What glows is the belly, and
// the dark collar in the middle of the glow is the bait.
const cookiecutter = (small: boolean) => ({ body, moves }: Rig) => {
  const coat = small ? '#a87d60' : '#9a7055', under = '#c69c7c', collar = '#33203a', glow = '#8fe8a4', lips = '#dd9f88', long = small ? 128 : 168, fat = small ? 13.4 : 22
  const k = fat / 22, line = spine(long, 26), whole = body.joint(), trunk = whole.joint()
  const girth = new T.CatmullRomCurve3([.94, 1, 1.02, .98, .86, .66, .42, .27].map((r, i) => new T.Vector3(i, r * fat))), high = (u: number) => girth.getPoint(min(1, max(0, u))).y
  const sized = (knots: Knot[]) => knots.map(([x, y, z, a, b = a]): Knot => [x * k, y * k, z * k, a * k, b * k])
  const run = (from: number, to: number, count: number, knot: (u: number) => Knot) => Array.from({ length: count + 1 }, (_, i) => knot(lerp(from, to, i / count)))
  trunk.tube(coat, run(0, 1, 18, u => [-u * long, 0, 0, high(u), high(u) * .95]), 0, under, 1)
  trunk.tube(collar, run(.045, .195, 6, u => { const end = u < .05 || u > .19 ? .97 : 1.035; return [-u * long, 0, 0, high(u) * end, high(u) * end * .95] }), 0, undefined, 1)
  trunk.tube(glow, run(.2, .84, 11, u => { const r = high(u), end = min(1, .4 + min(u - .2, .84 - u) * 9); return [-u * long, -r * .56, r * ('parts' in trunk ? .7 : .1), r * .5 * end, r * .86 * end] }), 1, undefined, 1)
  // Its small fins sit far back, and the tail is a paddle.
  const web = '#6d4b4a'
  for (const [u, h] of [[.66, 1], [.82, .9]] as const) trunk.fin(web, soft([[8, -3], [2, 9], [-7, 15], [-14, 14], [-12, 6], [-13, -3]].map(([x, y]): XY => [-u * long + x! * k * h, high(u) + (y! - 1) * k * h])), 0, 3 * k)
  trunk.fin(web, soft([[4, 4], [-6, -8], [-15, -10], [-12, 3]].map(([x, y]): XY => [-.76 * long + x! * k, -high(.76) + y! * k])), 6 * k, 2.4 * k)
  trunk.fin(web, soft([[8, 4], [-8, 14], [-24, 28], [-36, 30], [-35, 12], [-31, 0], [-33, -10], [-34, -21], [-24, -22], [-8, -11], [8, -4]].map(([x, y]): XY => [-long + x! * k, y! * k])), 0, 3 * k)
  line.wear(trunk)
  const paddles = [1, -1].map(s => {
    const paddle = whole.joint()
    paddle.fin(web, soft([[5, 3], [-6, 4], [-18, -3], [-20, -10], [-10, -11], [2, -4]].map(([x, y]): XY => [x! * k, y! * k])), 0, 2.6 * k)
    return { paddle, s }
  })
  const head = whole.joint(), snout = head.joint()
  flesh(snout, coat, sized([[-10, 0, 0, 20.6, 19.6], [2, 2, 0, 20.4, 20], [13, 5, 0, 16.6, 17.4], [23, 7.6, 0, 11, 13], [29, 8.4, 0, 5.6, 7], [31, 8.4, 0, .1]]), under, 11)
  flesh(head, under, sized([[-10, -4, 0, 15.6, 17], [2, -9, 0, 12, 15], [12, -11, 0, 11, 13], [19, -11, 0, 10, 12]]), under, 7)
  const eyes = [0, PI].map(turn => {
    const at = head.joint(11 * k, 9 * k)
    at.rotation.y = turn
    stare(at, 0, 0, 14 * k, (small ? 10.4 : 10) * k, '#6df5a0', .46)
    return at
  })
  // The lips are a ring, and all that they do is open.
  const wide = small ? 15 : 13, mouth = head.joint((small ? 21 : 22) * k, (small ? -6 : -10) * k), saw = mouth.joint(1.5 * k)
  hoop(mouth, lips, 0, wide * k, wide * k, 4.2 * k)
  mouth.oval(p.pupil, -2 * k, 0, 0, 2 * k, wide * k, wide * k)
  mouth.oval(p.wine, -1 * k, wide * k * .1, 0, 1.6 * k, wide * k * .5, wide * k * .5)
  saw.rotation.y = -PI / 2
  const row: XY[] = [], teeth = 6, r = (wide - 2.4) * k
  for (let i = 0; i <= teeth; i++) {
    const a = lerp(-2.86, -.28, i / teeth), b = lerp(-2.86, -.28, (i + .5) / teeth)
    row.push([r * cos(a) * .82, r * sin(a) * .82 + r * .1])
    if (i < teeth) row.push([r * cos(b) * .72, r * sin(b) * .5 + r * .34])
  }
  saw.fin(p.foam, [...row, ...Array.from({ length: 9 }, (_, i): XY => { const a = lerp(-.28, -2.86, i / 8); return [r * 1.06 * cos(a), r * 1.06 * sin(a)] })], 0, 2.2 * k)
  for (let i = -2; i <= 2; i++) tooth(mouth, [1.4 * k, r * .96 * cos(i * .42), r * .96 * sin(i * .42)], [2 * k, r * .62 * cos(i * .36), r * .62 * sin(i * .36)], 2 * k)
  // Far off it is two green points and nothing else.
  const far = body.joint()
  if (small) for (const s of [1, -1]) {
    far.oval('#3f8d74', s * 12, 0, 0, 8.6, 8.6, 2, 0, 1)
    far.oval('#a9ffc4', s * 12, 0, 3, 5.6, 5.6, 2, 0, 1)
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = 0 }: Told) => {
    const live = 1 - sink, away = small ? min(1, max(0, n)) : 0, here = 1 - ease(away, 0, .5)
    // It goes in straight; once its lips are on, it turns once round itself, the head first and the tail after, and is done.
    const go = ease(strike, 0, .72), turn = (u: number) => 2 * PI * ease(strike, .73 + .08 * u, .92 + .08 * u)
    // Between bites the big one hangs in the water with its head up; the small ones are always on their way.
    // Before a bite the big one rears back, and a small one humps its back like a cat.
    line.lay((small ? 16 : -6) + (small ? 40 : 56) * go - 16 * coil - 8 * recoil, 2 * breath + (small ? 0 : 34 * (1 - go)), u => (small ? .2 - .72 * u : 1.02 - 1.15 * u) * (1 - go) + coil * (small ? 2.9 * u - .95 : .5 - 1.3 * u) + recoil * (.7 - 1.5 * u) - .6 * sink * u, {
      yaw: u => (.42 * sin(t * (small ? 3.6 : 2.2) - u * 3.2) * live * (.12 + u) + .3 * coil * u) * (1 - .8 * go), roll: u => turn(u) + .5 * recoil, taut: 1 + .08 * go
    })
    line.put(head, 0)
    head.rotateZ((small ? .05 + .75 * coil : -.62 + .57 * go + .1 * coil) + .2 * go + .3 * recoil)
    snout.rotation.z = .06 + .32 * go
    mouth.rotation.set(0, -.62 - .1 * go, small ? .04 : -.16 + .24 * go)
    mouth.position.set(((small ? 21 : 22) + 9 * go) * k, ((small ? -6 : -10) - (small ? 5 : 1) * go) * k, 0)
    // The lips purse, and then they flare.
    const open = small ? .92 + .05 * sin(t * 3) + .6 * go - .34 * coil - .2 * recoil : .96 + .04 * breath + .6 * go - .28 * coil - .3 * recoil
    mouth.scale.set(1 + .5 * go, open, open)
    saw.position.y = small ? 0 : -r * .5 * (1 - go)
    for (const at of eyes) at.scale.setScalar(1 + .12 * coil + .22 * recoil)
    for (const { paddle, s } of paddles) {
      line.put(paddle, .22 * long, -high(.22) * .3, s * high(.22) * .92)
      paddle.rotateZ(.2 * sin(t * 2.6 + s) * live - .6 * go + .6 * recoil)
      paddle.rotateX(s * .5)
    }
    show(whole, here)
    show(far, away > 0 ? ease(away, 0, .3) * (.8 + .16 * sin(t * 2.4)) * lerp(1.5, 1, away) : 0)
    body.rotation.set(.04, -.44 + .16 * go, .03 * breath - .05 * coil)
    body.position.set((small ? 24 : 16) * go - 60 * leave, 3 * sin(t * 1.3) * live - 26 * sink, 24)
    body.scale.set(1, 1, 1)
  })
}

// The Blackfish. One long run out of the dark; and each turn it has less breath behind it.
function blackfish({ body, moves }: Rig) {
  const coat = '#464a70', under = '#62678e', web = '#3b3f64', pale = '#dfdbea', saddle = '#8288ae', long = 158
  const whale = body.joint(), trunk = whale.joint(), line = spine(long, 28)
  const girth = new T.CatmullRomCurve3([24.6, 33, 34, 30.4, 24, 16.4, 10, 6].map((r, i) => new T.Vector3(i, r))), high = (u: number) => girth.getPoint(min(1, max(0, u))).y
  trunk.tube(coat, Array.from({ length: 21 }, (_, i): Knot => { const u = i / 20; return [-u * long, 0, 0, high(u), high(u) * (.96 - .3 * u)] }), 0, under, 1)
  // Low and long at the root, and hooked: it stands well forward.
  trunk.fin(web, soft([[-22, 29], [-34, 45], [-52, 58], [-74, 59], [-84, 51], [-72, 50], [-64, 39], [-66, 26], [-46, 24]]), 0, 5)
  // The anchor on its throat runs out in a line along the belly; behind the fin lies a grey saddle.
  const round = (x: number) => .95 * high(-x / long)
  mark(trunk, pale, -18, -.8, round, 11, 19, 0)
  mark(trunk, pale, -34, -1.02, round, 20, 7, 1)
  mark(trunk, pale, -70, -1.1, round, 34, 4.4, 2)
  mark(trunk, saddle, -92, .72, round, 19, 7, 4)
  line.wear(trunk)
  const flukes = whale.joint()
  for (const s of [1, -1]) flukes.fin(web, soft([[10, 3 * s], [-4, 9 * s], [-16, 25 * s], [-30, 39 * s], [-39, 41 * s], [-32, 23 * s], [-27, 9 * s], [-22, 0], [4, -2 * s]]), 0, 3.6)
  const sickles = [1, -1].map(s => {
    const sickle = whale.joint()
    sickle.fin(web, soft([[9, 4], [-5, 7], [-24, -3], [-42, -21], [-50, -37], [-41, -33], [-24, -19], [-4, -9], [8, -5]]), 0, 4)
    return { sickle, s }
  })
  // Nearly all of the head is forehead; it hangs over the mouth like a boulder. The mouth is split far back, under the eye.
  const head = whale.joint(), skull = head.joint(-14, -10), jaw = head.joint(-14, -11), gullet = head.joint(-14, -10)
  flesh(skull, coat, [[-6, 10, 0, 27, 25], [8, 14, 0, 30, 27], [23, 19, 0, 31, 27.6], [38, 22.4, 0, 28, 25], [50, 23, 0, 20, 18.6], [56.4, 22, 0, 10, 10.6], [58.4, 22, 0, .1]], under, 15)
  flesh(skull, p.wine, [[2, -5, 0, 6, 17], [20, -5, 0, 7, 17], [40, 1.6, 0, 6, 12.6]], undefined, 5)
  flesh(jaw, coat, [[-6, 1, 0, 14, 19], [10, -5, 0, 11.6, 18], [27, -6, 0, 9, 14], [42, -3, 0, 6.4, 9.4], [51, 1, 0, 3, 4.4], [53, 2, 0, .1]], under, 11)
  flesh(jaw, '#c65a78', [[0, 3, 0, 5, 14], [18, 2.2, 0, 5, 13], [42, 3, 0, 3, 7]], undefined, 5)
  gullet.oval('#4a2036', 10, -1, 0, 21, 19, 16)
  // (The flat drawing is of a shut mouth, and lays all teeth over it.)
  const flat = 'parts' in body
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) {
    if (!flat) tooth(jaw, [46 - i * 6.6, 3 - i * .6, s * (6 + i * 1.8)], [44.6 - i * 6.6, 16 - i * .9, s * (5.6 + i * 1.7)], 3.1)
    if (!flat || (s > 0 && i < 5)) tooth(skull, [42 - i * 6.6, 0 - i * 1.4, s * (9.4 + i * 1.3)], [40 - i * 6.6, -11.4 - i * 1.1, s * (9 + i * 1.3)], 3)
  }
  // A small bright eye under a heavy brow, and the pale streak that runs back from it.
  for (const turn of [0, PI]) {
    const at = skull.joint(9, 8), way = turn ? -1 : 1
    at.rotation.y = turn
    stare(at, 0, 0, 25.4, 6.8, p.heat, .4)
    at.tube(web, [[-12 * way, 9.6, 24, .6], [-5 * way, 7.4, 28.6, 3.4], [4 * way, 3.6, 30, 3.6], [11 * way, -1.4, 27, .8]], 0, undefined, 3)
    at.tube(pale, [[-11 * way, 3, 27, .5], [-20 * way, 8, 30.6, 2.6], [-33 * way, 13, 29, .4]], 0, undefined, 3)
  }
  // Its wake comes off the flukes: white lines that shorten, and the bubbles on them in three lots, the furthest the first to go.
  const wake = body.joint(), streak = wake.joint()
  for (const [y, from, to, r] of [[0, 12, -84, 4], [13, 6, -52, 3], [-13, 4, -60, 3]] as const) {
    streak.tube(y ? '#a9b2dc' : '#dfe4f7', [[from, y, -5, .4], [from - 16, y * .86, -5, r], [lerp(from, to, .5), y * .6, -5, r * .8], [to, y * .3, -5, .2]], 1, undefined, 3)
  }
  const lots = ([[[6, 15, 4.8], [0, -14, 6.8], [-10, 9, 8], [-20, -9, 6]], [[-31, 9, 6], [-41, -6, 5.4], [-50, 6, 4.6]], [[-61, -4, 4.4], [-70, 4, 3.6], [-80, -1, 3]]] as const).map(lot => {
    const some = wake.joint()
    for (const [x, y, r] of lot) some.oval(p.foam, x, y, 5, r, r, r, 0, 1)
    return some
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = 0 }: Told) => {
    // Turn 1 is -1: far down, and coming head on. 0 is fresh, 1 is half its breath, 2 is none.
    const live = 1 - sink, far = min(1, max(0, -n)), tired = min(1, max(0, n / 2)), dash = strike * (1 - .45 * tired), beat = t * lerp(3.4, 1.5, tired)
    // It hunts with its head low and its tail high; to strike it throws the head up and forward, and drives the tail down.
    const prowl = (1 - tired) * (1 - strike) * (1 - coil)
    const way = (u: number) => (.2 * sin(beat - u * 2.6) * live * (.1 + u) * (1 - .6 * strike)) - prowl * (.1 + .34 * ease(u, .2, 1)) + tired * (1.25 * ease(u, .05, .95) - .1) * (1 - .6 * strike)
      + strike * (.02 + .4 * ease(u, .45, 1)) + coil * (.42 - 1.25 * u) + recoil * (.9 - 1.5 * ease(u, 0, .7)) - .6 * sink * u
    const x = 34 - 22 * tired + 66 * dash - 26 * coil - 8 * recoil, y = 16 * tired - 6 * recoil
    line.lay(x, y, way, { taut: 1 + .1 * dash - .06 * coil })
    line.put(head, 0)
    head.rotateZ(.02 * breath + .12 * tired * (1 - strike) + .05 * coil + .5 * recoil)
    const gape = min(1.1, gapes(strike, .2 * prowl, 1) + .24 * recoil), hang = tired * gapes(strike, .6 + .1 * sin(t * 2.8), 0)
    skull.rotation.z = .04 + .54 * gape
    jaw.rotation.z = .1 - .94 * gape - hang
    show(gullet, min(1, .3 + gape + hang))
    line.put(flukes, long - 4)
    flukes.rotateX(-.96)
    flukes.rotateY(.5 * sin(beat - 3.2) * live * (1 - strike))
    for (const { sickle, s } of sickles) {
      line.put(sickle, 30, -high(.16) * .5, s * high(.16) * .72)
      sickle.rotateX(s * .7)
      sickle.rotateZ(.12 * sin(t * 1.4 + s) * live + .3 * tired - .7 * strike + .3 * coil + .6 * recoil)
    }
    // The wake leaves the flukes the way the tail lies, and there is none while it stands and gathers itself.
    const trail = (1 - tired) * (1 - min(1, 2.4 * far)) * live, [wx, wy] = line.at(long + 24), [ax, ay] = line.at(long - 16)
    wake.position.set(wx, wy, 0)
    wake.rotation.z = Math.atan2(ay - wy, ax - wx) * (.6 - .45 * strike)
    const run = 1 + .8 * dash - .86 * coil - .6 * recoil
    show(streak, trail)
    streak.scale.set(max(.001, trail * run), 1, 1)
    lots.forEach((some, i) => {
      show(some, ease(trail * min(1, run), .3 * i, .3 * i + .26))
      some.position.set(-46 * i * .8 * dash, 2.4 * sin(t * 2.2 - i * 1.3), 0)
      if (some.visible) some.scale.x *= 1 + .5 * dash
    })
    whale.rotation.y = -1.42 * far
    whale.scale.setScalar(1 - .5 * far)
    whale.position.set(0, 10 * far * sin(t * .8), 0)
    body.rotation.set(-.12, -.2 + .1 * strike + .1 * far, .02 * breath - .03 * strike)
    body.position.set(12 * dash - 60 * leave, 2 * breath - 26 * sink, 24)
    body.scale.set(1 + .05 * dash, 1, 1)
  })
}

/** Clear skin, seen only where it turns away from us. It is hung on a figure once the opaque rest of it is made. */
function glass(tint: string, clear: number, edge: number, side: T.Side = T.FrontSide) {
  const colour = (c: string) => ({ value: new T.Color(c).convertLinearToSRGB() })
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, side,
    uniforms: { tint: colour(tint), crest: colour(p.foam), clear: { value: clear }, edge: { value: edge }, shade: { value: 1 }, pale: { value: 0 } },
    vertexShader: `
      varying vec3 N;
      void main() {
        N = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform vec3 tint, crest;
      uniform float clear, edge, shade, pale;
      varying vec3 N;
      void main() {
        vec3 n = normalize(N);
        float rim = pow(1. - abs(n.z), 1.8);
        float light = pow(max(0., dot(n, normalize(vec3(-.3, .7, .62)))), 46.);
        vec3 c = mix(tint, crest, clamp(rim * .55 + light, 0., 1.)) * shade;
        gl_FragColor = vec4(mix(c, vec3(.90, .92, .83), pale), min(.94, clear + edge * rim + .7 * light * step(.01, edge)));
      }`
  })
}
/** Hangs clear walls on a part, the furthest first, and keeps them in the light the rest of the figure stands in. */
function glaze(material: T.ShaderMaterial, on: Joint, make: () => T.BufferGeometry, walls: T.ShaderMaterial[]) {
  let hung = false
  return (sink: number) => {
    if (!hung) {
      hung = true
      const shape = make()
      walls.forEach((wall, i) => {
        const mesh = new T.Mesh(shape, wall)
        mesh.renderOrder = i + 1
        on.add(mesh)
      })
    }
    const u = material.uniforms, light = u['light']?.value as T.Color | undefined
    for (const wall of walls) {
      wall.uniforms['shade']!.value = (light?.r ?? 1) * (1 - .5 * sink)
      wall.uniforms['pale']!.value = u['pale']?.value ?? 0
    }
  }
}

// The Swallower. Whom it has eaten can be counted: they sit in its belly and look out. Too full, it floats away on its own gas.
function swallower({ body, moves, material }: Rig) {
  const coat = '#555679', under = '#8783a6', web = '#77769a', shadow = '#2b2947', clear = '#9adcc0', long = 118, BELLY = 50
  const trunk = body.joint(), line = spine(long, 22)
  flesh(trunk, coat, [[6, 0, 0, 9.4, 9], [-8, 0, 0, 10.6, 9.4], [-36, 0, 0, 10, 8.4], [-68, 0, 0, 7, 5.4], [-98, 0, 0, 4, 3], [-118, 0, 0, 2.8, 2.2]], under, 18)
  trunk.fin(web, soft([[-20, 7], [-28, 22], [-35, 23], [-40, 16], [-46, 6]]), 0, 1.6)
  trunk.fin(web, soft([[-58, 5], [-66, 17], [-74, 17], [-90, 8], [-100, 2]]), 0, 1.6)
  trunk.fin(web, soft([[-long + 6, 3], [-long - 10, 16], [-long - 25, 25], [-long - 19, 7], [-long - 14, 0], [-long - 19, -7], [-long - 25, -25], [-long - 10, -16], [-long + 6, -3]]), 0, 1.8)
  line.wear(trunk)
  // The belly is a bag of its own, that swings. Its wall is clear; its edge is drawn, and the veins that stretch over it.
  const sac = body.joint(), bag = sac.joint()
  // The fight's page draws whom it holds, by this (client/board/skin-own.ts).
  bag.name = 'tip'
  bag.userData['r'] = BELLY
  if ('parts' in bag) bag.oval(blend(clear, '#43365c', .36), 0, 0, -2, BELLY, BELLY, 0, 0, 1)
  bag.tube(clear, Array.from({ length: 33 }, (_, i): Knot => { const a = PI * i / 16; return [BELLY * cos(a), BELLY * sin(a), 0, 1.7] }), 1, undefined, 1)
  const vein = '#a45f86', out = BELLY + .6
  for (const [a, bend, reach] of [[-.95, -.3, 1.95], [-.42, .26, 2.3], [.16, -.2, 2.1], [.72, .3, 2.2]] as const) {
    const on = (k: number, side = 0): V => { const down = .25 + k * reach, turn = a + bend * sin(k * 3) + side; return [out * sin(down) * sin(turn), out * cos(down), out * sin(down) * cos(turn)] }
    bag.tube(vein, Array.from({ length: 11 }, (_, i): Knot => [...on(i / 10), 1.9 * (1 - i / 10) + .25]), 0, undefined, 1)
    bag.tube(vein, [0, .3, .6, 1].map((k): Knot => [...on(.42 + .36 * k, .34 * k * sign(-bend)), 1.2 * (1 - k) + .15]), 0, undefined, 2)
  }
  const walls = glaze(material, bag, () => new T.SphereGeometry(BELLY, body.detail ? 48 : 24, body.detail ? 32 : 16), [glass(clear, .5, .1, T.BackSide), glass(clear, .1, .7)])
  // Three who were bigger than the rest.
  const eaten = [0, 1, 2].map(i => {
    const one = sac.joint()
    if (i === 0) {
      flesh(one, shadow, [[17, 0, 0, 3, 3], [12, 1, 0, 9, 7], [0, 1, 0, 14, 9], [-12, 0, 0, 9, 5], [-19, 0, 0, 3.4, 2.4]], undefined, 9)
      one.fin(shadow, soft([[-16, 2], [-27, 12], [-29, 0], [-27, -11], [-16, -2]]), 0, 1.6)
      one.fin(shadow, soft([[8, 12], [-2, 21], [-11, 17], [-9, 8]]), 0, 1.6)
      stare(one, 6, 3, 8, 6, p.foam, .5)
    } else if (i === 1) {
      flesh(one, shadow, [[0, 21, 0, 3, 3], [0, 14, 0, 10, 8], [0, 4, 0, 11, 8], [0, -5, 0, 8, 7]], undefined, 8)
      for (let k = 0; k < 5; k++) one.tube(shadow, [[-6 + k * 3, -5, 1, 3.4], [-12 + k * 6, -14, 3, 2.8], [-14 + k * 7.4, -21 + abs(k - 2) * 2, 1, 2.2], [-9 + k * 7.6, -25 + abs(k - 2) * 4, 0, .3]], 0, undefined, 2)
      stare(one, 1, 3, 8, 6.4, p.foam, .5)
    } else {
      flesh(one, shadow, [[13, 5, 0, 3, 3], [8, 7, 0, 7, 6], [-4, 6, 0, 7.4, 6], [-14, -2, 0, 6, 5], [-12, -12, 0, 4.6, 4], [0, -16, 0, 3, 3], [12, -12, 0, .4]], undefined, 14)
      stare(one, 5, 8, 6, 5, p.foam, .5)
    }
    return one
  })
  // Head: a small skull, and under it a jaw that is too long for it and comes off its hinge.
  const head = body.joint(), skull = head.joint(), jaw = head.joint(-4, -5)
  flesh(skull, coat, [[-14, -1, 0, 9, 9], [-2, 2, 0, 12, 11], [9, 3, 0, 10.6, 10], [20, 1, 0, 6.6, 7.6], [28, -1, 0, 3.4, 4.6], [30, -1.4, 0, .1]], under, 11)
  flesh(skull, p.wine, [[-4, -6, 0, 3.6, 7], [8, -5, 0, 3.4, 6.6], [22, -3.4, 0, 2.6, 4.4]], undefined, 4)
  stare(skull, 6, 5.6, 8, 6.6, '#ffe08a', .42)
  flesh(jaw, coat, [[-6, 1, 0, 6, 8], [6, -4, 0, 7, 9], [22, -5, 0, 6, 8], [36, -1, 0, 4.4, 6], [45, 5, 0, 3, 4], [48, 8.4, 0, .1]], under, 13)
  flesh(jaw, p.wine, [[2, 1, 0, 4, 7.4], [20, 0, 0, 3.4, 6.6], [36, 2.4, 0, 2.4, 4]], undefined, 5)
  for (const s of [1, -1]) {
    for (const [x, y, h] of [[44, 5, 18], [35, 2, 10], [26, 1, 14]] as const) tooth(jaw, [x, y, s * 4.6], [x - 5, y + h, s * 4.2], 2.4)
    for (const [x, h] of [[25, 10], [17, 14]] as const) tooth(skull, [x, -4, s * 5], [x - 3, -4 - h, s * 5], 2.3)
  }
  // The skin between the two, that lets it swallow what is wider than itself.
  const gullet = head.joint(-4, -5)
  gullet.oval('#4a2b52', 8, -7, 0, 13, 15, 7.4, .3)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = 0, held }: Told) => {
    // `n` is how far the belly has grown, 0 to 5, or under 0 how far it has shrunk; `held` how many are in it. Told only the first, it guesses the other.
    const live = 1 - sink, inside = held ?? min(3, Math.ceil(n * .6 - .01)), size = 38 + 5.2 * min(5, max(-5, n))
    // First the jaw comes off its hinge and stands open, wider than the head; then all of it goes forward, and shuts.
    const gape = min(1, gapes(strike, 0, 1) * (1 - .5 * ease(strike, .8, 1)) + .3 * coil), snap = ease(strike, .74, 1)
    const x = 26 + 8 * gape + 40 * snap - 20 * coil - 8 * recoil, y = 34 + .24 * (size - 38) + 1.6 * breath
    line.lay(x, y, u => .16 - 1.2 * ease(u, .5, 1) * (1 - .7 * snap) + .1 * sin(t * 1.9 - u * 4) * live * u + coil * (.75 - 1.7 * u) + recoil * (.5 - 1.1 * u) - .3 * gape * (1 - u), { yaw: u => .3 * sin(t * 2.3 - u * 3) * live * u })
    line.put(head, -4)
    head.rotateZ(.1 + .16 * gape + .24 * recoil)
    skull.rotation.z = .06 + .02 * breath + .62 * gape + .06 * coil
    jaw.rotation.z = -.1 - .03 * breath - 1.22 * gape + .1 * coil - .24 * recoil
    jaw.position.set(-4 + 5 * gape, -5 - 9 * gape, 0)
    gullet.rotation.z = -.36 * gape
    gullet.scale.set(max(.001, gape), max(.001, gape), max(.001, gape))
    // The belly comes after, whatever the fish does.
    const lag = .1 * sin(t * 1.15) * live - .62 * snap - .1 * gape + .55 * coil - .6 * recoil
    // All of it hangs on the far side of the fish, so that no jaw is seen through it.
    sac.position.set(x - 34 - 22 * snap - .24 * size, y - 3, -.9 * size)
    sac.rotation.z = lag
    const squash = .02 * sin(t * 1.9) * live + .1 * snap + .12 * recoil
    bag.position.y = -size * (1 - squash)
    bag.scale.set(size / BELLY * (1 + squash), size / BELLY * (1 - squash), size / BELLY)
    eaten.forEach((one, i) => {
      const there = min(1, max(0, inside - i)), [px, py] = [[.3, .22], [-.4, -.06], [.2, -.5]][i]!
      show(one, there * lerp(.86, 1.06, min(1, n / 5)))
      // They drift, and each now and then comes up to the wall.
      const press = max(0, sin(t * .5 + i * 2.1)) ** 6 * live
      one.position.set(size * px! + 2 * sin(t * .8 + i * 2) * live - 8 * recoil, -size * (1 - squash) + size * py! + 2 * cos(t * .7 + i) * live, size * (.18 + .3 * press))
      one.rotation.set(0, i === 1 ? 0 : -.1, .14 * sin(t * .9 + i * 1.7) * live - lag * .7 + [.18, .1, -.1][i]!)
    })
    walls(sink)
    body.rotation.set(.04 + PI * ease(leave, 0, .7), -.24 + .1 * snap, .012 * breath)
    body.position.set(4 * snap, 86 * leave - 20 * sink, 24)
    body.scale.set(1, 1, 1)
  })
}

// The Pram Bug. Somebody's empty skin with a bug in the mouth of it, and the bug is nearly all eyes.
function pramBug({ body, moves, material }: Rig) {
  const pale = '#c4e2e4', under = '#8fb2c9', joints = '#6f94b4', clear = '#a8e6da', blood = '#c01738', HALF = 48
  const pram = body.joint(-14, -10), drum = pram.joint(), wide = (x: number) => 37 - 6 * (x / HALF) ** 2 + 2 * (x / HALF)
  // What turns: the rims, the ribs of whoever it was, and the young in a row round the inside.
  for (const x of [HALF, -HALF]) hoop(drum, clear, x, wide(x), wide(x), x > 0 ? 3 : 2.4)
  for (let i = 0; i < 6; i++) {
    const a = PI * i / 3 + .3
    drum.tube(clear, [-1, -.5, 0, .5, 1].map((k): Knot => { const x = k * HALF, r = wide(x); return [x, r * cos(a), r * sin(a), 1.2] }), 0, undefined, 1)
  }
  for (let i = 0; i < 11; i++) {
    const a = i * 1.02, x = 26 - i * 6.2, r = wide(x) - 4
    drum.oval('#ff6276', x, r * cos(a), r * sin(a), 3.3, 3.3, 3.3, 0, 1)
  }
  const walls = glaze(material, drum, () => new T.LatheGeometry(Array.from({ length: 9 }, (_, i) => { const x = lerp(-HALF, HALF, i / 8); return new T.Vector2(wide(x), x) }), body.detail ? 56 : 26).rotateZ(-PI / 2),
    [glass(clear, .13, .3, T.BackSide), glass(clear, .06, .62)])
  if ('parts' in drum) drum.oval(blend(clear, '#43365c', .72), 0, 0, -8, HALF, 35, 0, 0, 1)
  // Bent like a comma: the head out of the mouth, the tail out at the other end.
  const bug = pram.joint(), back: Knot[] = [[50, 13, 0, 9, 8], [38, 13, 0, 13, 11], [20, 6, 0, 14.4, 12], [0, -4, 0, 13, 11], [-20, -9, 0, 10.4, 9], [-40, -5, 0, 7.6, 6.6], [-56, 5, 0, 5, 4.6], [-66, 16, 0, 3.4, 3]]
  flesh(bug, pale, back, under, 20)
  for (let i = 0; i < 6; i++) {
    const [x, y, , r, d] = back[i + 1]!
    bug.tube(joints, [[x - 3, y + r * .98, d! * .2, .3], [x + 1, y + r * .6, d! * .84, 1.4], [x + 1, y - r * .3, d! * .98, 1.4], [x - 2, y - r * .9, d! * .4, .3]], 0, undefined, 2)
  }
  const oars = [0, 1].map(i => {
    const oar = bug.joint(-52 - i * 9, 3 + i * 8, 4)
    for (const x of [0, -6 + i * 3]) oar.tube(pale, [[2 + x, 0, 0, 3], [-6 + x, -10, 2, 2.6], [-15 + x, -17, 2, .3]], 0, undefined, 2)
    return oar
  })
  const head = bug.joint(56, 17)
  flesh(head, pale, [[-14, -4, 0, 11, 10], [-6, 3, 0, 20, 17], [6, 6, 0, 24, 19], [17, 2, 0, 18, 15], [24, -6, 0, 8, 8], [26, -9, 0, .1]], under, 11)
  // The far one and the near one, each a dome with a light deep in it.
  for (const [x, y, z, r] of [[21, 9, 6, 15.6], [-3, 6, 15, 19.4]] as const) {
    head.oval(p.pupil, x, y, z, r * 1.13, r * 1.13, r * .64)
    head.oval('#96102f', x + .04 * r, y, z + .23 * r, r * .97, r * .97, r * .58, 0, 1)
    head.oval(p.pupil, x + .3 * r, y - .12 * r, z + .84 * r, r * .23, r * .23, r * .08, 0, 1)
    head.oval(p.foam, x - .34 * r, y + .42 * r, z + .7 * r, r * .15, r * .11, r * .06, .28, 1)
    head.oval('#e2304a', x + .24 * r, y - .13 * r, z + .72 * r, r * .5, r * .47, r * .12, .3, 1)
  }
  for (const s of [1, -1]) head.tube(joints, [[18, -13, s * 4, 2.8], [23, -20, s * 3, 2.2], [19, -26, s, .3]], 0, undefined, 2)
  // Two arms with a hook on each. At rest they come out under the chin and hold the barrel by its lip.
  const arms = [1, -1].map(s => {
    const arm = bug.joint(46, 0, s * 14), fore = arm.joint(30, 0, s * 3), hook = fore.joint(34, 0)
    flesh(arm, pale, [[-5, 0, 0, 4.4], [12, 1, s * 2, 5.4], [30, 0, s * 3, 4]], under, 6)
    fore.oval(joints, 0, 0, 0, 5, 5, 5)
    flesh(fore, pale, [[0, 0, 0, 4], [14, -1.6, 0, 6.4], [34, 0, 0, 4]], under, 7)
    for (const x of [13, 23]) tooth(fore, [x, -5, 0], [x + 7, -13, 0], 2.4)
    hook.tube('#e9505f', [[-1, 0, 0, 4.4], [9, 1.6, 0, 3.8], [18, -4, 0, 2.6], [20, -14, 0, .1]], 0, undefined, 3)
    return { arm, fore, hook, s }
  })
  // The small legs that keep it in its seat.
  for (let i = 0; i < 4; i++) bug.tube(joints, [[30 - i * 11, -4 - i * 3, 9, 2.6], [36 - i * 14, -18, 15, 2.2], [30 - i * 16, -31, 13, .4]], 0, undefined, 2)
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }: Told) => {
    const live = 1 - sink
    // It pushes the barrel round as it goes; that never stops.
    drum.rotation.x = t * .5 + 1.6 * strike
    walls(sink)
    pram.rotation.z = .4 + .05 * sin(t * .8) * live - .34 * strike + .2 * coil + .16 * recoil - .7 * sink
    pram.position.x = -14 + 8 * strike
    // Out to the waist to strike; hit, it is all indoors.
    bug.position.set(34 * strike - 12 * coil - 40 * recoil, -4 * strike - 8 * recoil, 0)
    bug.rotation.z = .03 * breath + .1 * coil - .06 * strike
    head.rotation.z = -.36 + .05 * sin(t * .9) * live + .3 * strike - .2 * coil - .3 * recoil
    head.scale.setScalar(1 + .05 * coil)
    for (const { arm, fore, hook, s } of arms) {
      // Folded like a knife, thrown up and wide before a blow, and then straight out.
      const far = s < 0 ? .34 : 0, a = lerp(-.5 + far * .6 + .05 * sin(t * 1.5 + s) * live + 1.5 * coil + .4 * recoil, .06 + far * .5, strike)
      const b = lerp(-1.98 - far * .4 + .08 * sin(t * 1.5 + s - .8) * live + .7 * coil - .3 * recoil, -.1, strike)
      arm.rotation.z = a
      fore.rotation.z = b
      arm.scale.setScalar(1 + .2 * strike - .4 * recoil)
      hook.rotation.z = -.16 + .14 * sin(t * 2.2 + s) * live + .6 * coil + .2 * strike
    }
    oars.forEach((oar, i) => { oar.rotation.z = .5 * sin(t * 5 - i * 1.1) * live + .4 * strike })
    body.rotation.set(.08, -.42 + .14 * strike, .02 * breath)
    body.position.set(6 * strike - 60 * leave, 2.4 * sin(t * .8) * live - 24 * sink, 24)
    body.scale.set(1, 1, 1)
  })
}

// A Pram. What was a fish is a clear skin, and something in it has two red eyes.
function barrel({ body, moves, material }: Rig) {
  const clear = '#b4ece0', gloom = '#241d3a'
  const shell = body.joint(), radius = (x: number) => 27 * sin(PI * min(1, max(0, (x + 47) / 108))) ** .62
  // Its edge, all in one line: the back, the tail, the belly and the round hole it was emptied through.
  const edge: XY[] = [[41, 15], [28, 23], [12, 27.4], [4, 36], [-8, 35], [-14, 24], [-28, 16], [-40, 8], [-54, 21], [-66, 26], [-61, 9], [-58, 0], [-61, -9], [-66, -26], [-54, -21], [-40, -8], [-26, -17], [-8, -25.4], [12, -27.4], [28, -23], [41, -15]]
  // The line is heavy over the back and under the belly, and thin as a hair out at the tips.
  shell.tube(clear, soft(edge).slice(0, -2).map(([x, y]): Knot => [x, y, 0, 1 + 1.2 * ease(x, -52, 6) * (1 - .4 * ease(abs(y), 27, 36))]), 1, undefined, 1)
  if ('parts' in shell) shell.fin(blend(gloom, clear, .12), soft(edge), -2, .5, 1)
  const hole = shell.joint(41, 0)
  hoop(hole, clear, 0, 15, 11, 2.4)
  for (const x of [-4, -19, -32]) shell.tube(clear, [-.42, -.2, 0, .2, .42].map((k): Knot => { const r = radius(x); return [x - 3 * cos(k * PI), r * sin(k * PI), r * .74 * cos(k * PI), 1.1 * cos(k * PI) + .1] }), 1, undefined, 3)
  const walls = glaze(material, shell, () => {
    const side = Array.from({ length: 13 }, (_, i) => { const x = lerp(-44, 41, i / 12); return new T.Vector2(max(.5, i === 12 ? 15 : radius(x)), x) })
    return new T.LatheGeometry(side, body.detail ? 48 : 22).rotateZ(-PI / 2).scale(1, 1, .74)
  }, [glass(gloom, .72, 0, T.BackSide), glass(clear, .05, .8)])
  const who = body.joint()
  // They look out over the rim, from under lids as dark as the rest of it.
  for (const [x, y, r] of [[26, 1, 8.4], [8.4, 2.4, 7.6]] as const) {
    stare(who, x, y, 8, r, '#f0213f', .3)
    who.tube(gloom, [[x - 1.06 * r, y + .98 * r, 10, .1 * r], [x - .3 * r, y + .86 * r, 13, .36 * r], [x + .5 * r, y + .54 * r, 13, .34 * r], [x + 1.06 * r, y + .16 * r, 10, .1 * r]], 0, undefined, 3)
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }: Told) => {
    const live = 1 - sink
    // The skin has no will of its own. The eyes go first, and it is pushed along after them.
    who.position.set(2.4 * sin(t * .7) * live + 27 * strike - 18 * coil - 18 * recoil, 2.4 * sin(t * 1.1 + 1) * live - 2 * strike, 6 * strike)
    who.scale.setScalar(1 + .16 * coil + .44 * strike - .2 * recoil)
    shell.scale.set(1 + .2 * strike - .1 * coil - .16 * recoil, 1 + .03 * breath - .2 * strike + .08 * coil + .14 * recoil, 1)
    hole.scale.set(1, 1 + .8 * strike - .14 * coil - .2 * recoil, 1 + .7 * strike)
    walls(sink)
    body.rotation.set(.1 * sin(t * .6) * live, -.34 + .12 * strike, .1 * sin(t * .75) * live + .2 * coil - .34 * strike + .5 * recoil - .8 * sink)
    body.position.set(22 * strike - 12 * coil - 10 * recoil - 60 * leave, 3 * sin(t * .75 + 1) * live - 24 * sink, 24)
    body.scale.set(1, 1, 1)
  })
}

export const huntersSparks = {
  hooded_seal: { home: 'sparks', make: hoodedSeal },
  oarfish: { home: 'sparks', make: oarfish },
  big_cookiecutter: { home: 'sparks', make: cookiecutter(false) },
  cookiecutter: { home: 'sparks', make: cookiecutter(true) },
  blackfish: { home: 'sparks', make: blackfish },
  swallower: { home: 'sparks', make: swallower },
  pram_bug: { home: 'sparks', make: pramBug },
  barrel: { home: 'sparks', make: barrel },
} satisfies Record<string, Made>
