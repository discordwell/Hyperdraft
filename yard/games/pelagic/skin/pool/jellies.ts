// Jellies and drifters of the pool. Keys are the cards' keys with an underscore for a hyphen.
import * as T from 'three'
import { p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import type { Joint, Knot, V } from '../sculpt.ts'
import type { Made } from './make.ts'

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

// A row of comb plates splits white light: each plate is one colour of it.
const prism = [p.lure, p.heat, p.light, p.drift]
/** A comb row along `at` (0 to 1), its plates apart or in one ribbon, and its lit plates on the joints of the beat they flash in. */
function comb(j: Joint, at: (u: number) => V, plates: number, r: number, beat: readonly Joint[], ribbon = false) {
  const gap = ribbon ? 0 : .06, tip = ribbon ? 1 : .8, lit = ribbon ? 1.25 : 1.45
  for (let i = 0; i < plates; i++) {
    const [a, b, c, d] = [gap, .34, .66, 1 - gap].map(u => at((i + u) / plates)) as [V, V, V, V]
    j.tube(prism[i % 4]!, [[...a, r * tip], [...b, r], [...d, r * tip]], 1, undefined, 2)
    beat[i % beat.length]!.tube(p.foam, [[...a, r * .6], [...b, r * lit], [...c, r * lit], [...d, r * .6]], 1, undefined, 2)
  }
}

function combJelly({ body, moves }: Rig) {
  // Glass ribs from the tail to the mouth, a row of combs along the crest of each. Of its eight rows the far three are
  // never seen, and left out.
  const egg = body.joint(14, 8)
  for (let i = -3; i <= 3; i++) {
    const a = i * PI / 4 + .2
    egg.oval(p.hunt, 0, 7 * sin(a), 7 * cos(a), 30, 15.5, 15.5, 0, 0, p.opal)
  }
  egg.oval(p.core, 28, 0, 0, 4.5, 7, 7)
  const beat = [0, 1, 2, 3].map(() => egg.joint())
  for (let i = -2; i <= 2; i++) {
    const a = i * PI / 4 + .2
    comb(egg, u => {
      const th = .42 + 2.3 * u, r = 7 + 16.4 * sin(th)
      return [-30 * cos(th), r * sin(a), r * cos(a)]
    }, 9, 1.4, beat)
  }
  egg.tube(p.foam, [[-15, 12, 16.5, .1], [-4, 14, 18, 1.6], [9, 13.4, 17, .1]], 1)
  // Two fishing lines, fringed along one side, paid out behind it.
  const lines = [-1, 1].map(s => {
    const line = body.joint(6 + s * 10, -4 - s * 5, s * 8)
    const curve = line.tube(p.pearl, [[0, 0, 0, 2.1], [-14, -10, 0, 1.8], [-31, -13, s, 1.5],
      [-47, -5, s * 2, 1.2], [-60, -9, s * 2, .2]], 0, p.lure)
    for (let i = 3; i < 12; i++) {
      const v = curve.getPoint(i / 12), len = 14 - .55 * i
      line.tube(p.pink, [[v.x, v.y, v.z, 1], [v.x - 3, v.y - len * .6, v.z + 1, .7], [v.x - 1, v.y - len, v.z + 1, .1]], 0, undefined, 2)
    }
    return line
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    beat.forEach((b, k) => { b.scale.setScalar(.88 + .14 * (1 - sink) * max(0, cos(t * 3.4 - k * PI / 2))) })
    egg.rotation.z = .95 + .05 * breath + .3 * coil - .6 * strike
    egg.scale.set(1 + .05 * breath - .12 * coil + .2 * strike - .3 * sink, 1 - .05 * breath + .12 * coil - .16 * strike, 1 - .1 * strike)
    lines.forEach((line, i) => {
      const s = i * 2 - 1
      line.rotation.z = .07 * sin(t * 1.6 + i * 2) + s * .13 + (3.7 - i * 1.05) * strike - .35 * coil + .4 * sink
      line.position.x = 6 + s * 10 * (1 - strike) + 12 * strike
      line.scale.setScalar(1 - .5 * coil - .68 * recoil + .35 * strike - .8 * leave)
    })
    body.position.y += 34 * leave
  })
}

function immortalJelly({ body, moves }: Rig) {
  const bell = body.joint(0, 6)
  turned(bell, p.drift, [[0, -7], [13, -7], [16, -14], [19.5, -14], [21.5, -7], [22, 3], [21, 14], [18, 24], [13, 30.5], [6.5, 34], [0, 35]], p.pearl)
  hoop(bell, p.foam, -12.5, 20.5, 2.3)
  // The red stomach, seen through the bell.
  const heart = bell.joint(0, 10, 17)
  heart.oval(p.boss, 0, 0, 1, 14, 15.5, 5)
  heart.tube(p.red, [[0, 8, 3, 8, 3], [0, 4, 3, 11, 5], [0, -1, 3, 10, 5], [0, -7, 3, 5.6, 4], [0, -12, 3, 1, 1]], 0, p.red, 7)
  for (const s of [-1, 1]) heart.oval(p.red, 5.2 * s, 5.8, 3, 6.6, 7.6, 5.3, -.3 * s)
  bell.tube(p.foam, [[-16.5, 4, 14.5, .1], [-16, 15, 13, 1.5], [-11, 25, 10.5, .1]], 1)
  const fringe = Array.from({ length: 7 }, (_, k) => {
    const joint = bell.joint(0, -13)
    for (let i = 0; i < 4; i++) {
      const a = (k + i / 4) * 2 * PI / 7, x = sin(a), z = cos(a), h = 30 + 7 * sin(a * 5) + 5 * sin(i * 3)
      joint.tube(i % 2 ? p.pearl : p.pink, [[19.5 * x, 0, 19.5 * z, 1.2], [25 * x, -h * .35, 24 * z, .95],
        [26 * x - 3, -h * .72, 25 * z, .75], [33 * x - 2, -h, 27 * z, .1]])
      if (z > -.2) joint.oval(p.red, 21.3 * x, 0, 21.3 * z, 1.6)
    }
    return joint
  })
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    // Hurt or old, it turns back into a child: the bell shrinks to a bud round the heart.
    const pulse = sin(t * 2.3), small = max(sink, leave)
    body.rotation.z += -.3 - .35 * coil + 2.05 * strike
    bell.scale.set((1 + .07 * pulse - .22 * coil + .16 * strike + .2 * recoil) * (1 - .45 * small),
      (1 - .07 * pulse + .2 * coil - .12 * strike - .34 * recoil) * (1 - .5 * small), 1 - .4 * small)
    heart.scale.setScalar(1 + .05 * breath + .1 * recoil + .4 * small)
    fringe.forEach((f, k) => {
      f.rotation.z = .08 * sin(t * 2.3 - 1 + k * .5)
      f.scale.set(1 - .12 * pulse + .4 * strike - .3 * recoil, (1 + .1 * pulse + .4 * strike - .35 * coil - .45 * recoil) * (1 - .85 * small), 1)
    })
    body.position.y += 40 * leave
  })
}

function bloodyBelly({ body, moves }: Rig) {
  // One bell round the x axis, its mouth at the right, slit up each flank: above the slit one broad lobe, below it the
  // other. The red belly hangs in the slit.
  const whole = body.joint(), wide = 1.12
  whole.oval(p.boss, -7, 0, -4, 18, 22, 15, 0, 0, p.pink)
  whole.oval(p.boss, -14, 0, 0, 12.4, 15, 14)
  const belly = whole.joint(0, 0, 8)
  belly.rotation.z = PI / 2
  turned(belly, p.red, [[0, -23], [7, -22], [12.5, -17.5], [15.6, -10], [15.6, -2], [13, 5], [9.4, 10.5], [6.4, 15], [4, 18.5], [0, 20.5]], p.cloak)
  const beat: Joint[][] = []
  const lobes = [-1, 1].map(s => {
    const lobe = whole.joint()
    const at = (u: number, a: number): V => {
      const v = a / wide, k = max(0, (u - .4) / .6), th = PI / 2 * Math.min(1, u / .4)
      const r = k ? 25 + 13 * k * k - 22 * k ** 4 : 25 * sin(th)
      return [k ? 44 * k * (1 - .46 * v * v) : -27 * cos(th), s * r * cos(a), r * .93 * sin(a)]
    }
    for (const near of [0, -1]) sheet(lobe, p.boss, p.rose, (u, v) => at(u, wide * (near + (s < 0 ? v : 1 - v))), 8, 4, p.pink)
    lobe.tube(p.pearl, Array.from({ length: 17 }, (_, i): Knot => [...at(1, wide * (i / 8 - 1)), 1.8]), 0, p.pink, 2)
    const lit = [0, 1, 2].map(() => lobe.joint())
    for (const a of [.36, 1.02]) comb(lobe, u => at(.1 + .84 * u, a), 12, 1.5, lit, true)
    beat.push(lit)
    return lobe
  })
  // What it swallowed glows, and the red hides it until it is hit.
  const lamp = whole.joint()
  for (const [x, y, z, q] of [[5, 1, 23.8, 4.2], [-4, 5, 20.6, 2.6], [13, 6, 22, 2.7], [12, -6, 22, 3], [-1, -7, 21.6, 2.7]] as const) {
    lamp.oval(p.heat, x, y, z, q, q, 1.2, 0, 1)
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    whole.rotation.set(-.2, -.12, -1.12 + .05 * breath - .2 * coil + 1.2 * strike)
    whole.scale.set(1 - .03 * breath + .1 * strike - .12 * coil, 1 + .03 * breath, 1)
    lobes.forEach((lobe, i) => {
      const s = i * 2 - 1
      lobe.rotation.z = s * (.2 + .06 * sin(t * 1.5) - .2 * coil + .3 * strike - .25 * recoil)
      lobe.scale.set(1 + .12 * strike, 1 + .25 * strike, 1 + .1 * strike)
    })
    // The light steps from plate to plate. A lobe is too thin to hide an unlit plate in.
    for (const lit of beat) lit.forEach((b, k) => { b.visible = sink < .5 && cos(t * 3.4 - k * 2 * PI / 3) >= .5 })
    belly.scale.setScalar(1 + .03 * breath + .06 * recoil)
    lamp.scale.set(max(.01, recoil, leave), max(.01, recoil, leave), 1)
    body.position.y += 34 * leave
  })
}

function salp({ body, moves }: Rig) {
  // The water it throws behind it: a jet that swells to a cloud and breaks into drops.
  const puff = body.joint()
  for (const [x, y, q] of [[2, 0, 3], [-6, 1, 5], [-15, -2, 7], [-26, 4, 9], [-27, -8, 7.5], [-38, -1, 6.4], [-48, 7, 3.4], [-50, -6, 2.6], [-59, 1, 2]] as const) {
    puff.oval(p.foam, x, y, y / 3, q * 1.1, q, q, 0, 0, p.hunt)
  }
  const chain = [[24, 9, 1, -1.05], [-10, 3, .8, -1.5], [-35, -9, .64, -2]] as const
  const buds = chain.map(([x, y, k, turn], n) => {
    const bud = body.joint(x, y, -4 * n)
    turned(bud, p.hunt, [[0, -21], [5, -21], [10, -18], [14, -9], [15, 0], [14, 10], [11, 17], [9.5, 20], [8, 20], [7, 17], [0, 17]], p.glass)
    bud.oval(p.deep, 0, 18, 0, 7.4, 1, 7.4)
    for (let i = 0; i < 5; i++) {
      const y = -13 + 6.6 * i
      hoop(bud, p.foam, y, 15.4 - .021 * y * y, 1.35)
    }
    bud.oval(p.heat, 5, -14, 8, 5.4, 5.4, 6, 0, 0, p.iris)
    return { bud, x, y, k, turn, n }
  })
  moves.push(({ t, strike, coil, recoil, sink, leave }) => {
    for (const { bud, x, y, k, turn, n } of buds) {
      const squeeze = max(0, sin(t * 2.6 - n * 1.1)) * .1 + .24 * coil
      bud.position.set(x + strike * (6 + 2 * n) - 4 * coil * (1 - n) - n * 9 * recoil, y - strike * (y - 4 + 4 * n) + recoil * (n === 1 ? 22 : -8) - sink * n * 6, -4 * n)
      bud.rotation.z = turn + .07 * sin(t * 1.5 - n) - strike * (turn + PI / 2) + recoil * (n - 1) * 1.3 + sink * n * .5
      bud.scale.set(k * (1 - squeeze + .36 * strike), k * (1 + squeeze * .5 + .16 * strike), k * (1 - squeeze + .36 * strike))
    }
    puff.visible = strike > .02
    puff.scale.setScalar(strike)
    puff.position.set(-34 - 12 * strike, -4, -8)
    body.position.y += 30 * leave
  })
}

function larvacean({ body, moves }: Rig) {
  // The house: one balloon of mucus with the animal hung in it. We look into its far half, and its near half is the net.
  const house = body.joint()
  const wall = (turn: number, open: number): V => {
    const x = cos(turn) * sin(open * PI / 2)
    return [46 * x, 38 * sin(turn) * sin(open * PI / 2) * (1 - .14 * x), -22 * cos(open * PI / 2)]
  }
  sheet(house, p.drift, undefined, (u, v) => wall(-2 * PI * u, v), 20, 5)
  const net = (x: number): Knot[] => [-1, -.66, -.3, 0, .3, .66, 1].map(v => {
    const y = sin(v * PI / 2), across = cos(v * PI / 2)
    return [46 * x * across * (1 - .1 * Math.abs(x)), 38 * y, 22 * across * (1 - x * x) ** .5, 1.1]
  })
  for (const x of [-.72, -.25, .25, .72]) house.tube(p.lure, net(x), 1)
  house.tube(p.pearl, Array.from({ length: 34 }, (_, i): Knot => [...wall(i * PI / 16, 1), 2.6]), 0, p.opal, 2)
  // The water comes in by a funnel at its crown and one at its foot, where the net is gathered.
  const funnels = [-1, 1].map(s => {
    const funnel = house.joint(0, 36 * s)
    funnel.tube(p.pearl, [[1, -3 * s, 0, 8], [0, 1 * s, 0, 5.4], [-2, 6 * s, 0, 5.2], [-5, 11 * s, 0, 8], [-7, 13.5 * s, 0, 10.6], [-7.4, 14.2 * s, 0, 9]], 0, p.opal)
    funnel.oval(p.rose, -7.2, 13.7 * s, 0, 9.2, 1.8, 9.2, .4 * s)
    return funnel
  })
  const self = body.joint(20, 1, 2)
  self.oval(p.wine, 4, 0, 0, 13, 11, 10, 0, 0, p.cloak)
  self.oval(p.heat, -2, -1, 8, 4.8, 4.6, 3.5)
  const tail: Joint[] = []
  let from = self
  for (const [x, a, mid, b] of [[-3, 5, 7, 7.4], [-11, 7.4, 7.4, 7.2], [-11, 7.2, 6.8, 6.2], [-11, 6.2, 5.6, 4.6], [-11, 4.6, 3.2, .3]] as const) {
    const part = from.joint(x)
    part.tube(p.wine, [[1, 0, 0, a, 3], [-5, 0, 0, mid, 3], [-12, 0, 0, b, 2.4]], 0, p.cloak)
    part.oval(p.wine, 0, 0, 0, a, a, 3, 0, 0, p.cloak)
    part.tube(p.lure, [[1, 0, 3, 1.8], [-5, 0, 3, 1.7], [-12, 0, 2.6, b < 1 ? .2 : 1.6]])
    tail.push(part)
    from = part
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const gone = max(sink, leave)
    tail.forEach((part, i) => {
      part.rotation.z = (i ? .72 : .5) * sin(t * 4.4 - i * 1.35 + .3) * (1 - sink) - .25 * recoil
    })
    funnels.forEach((funnel, i) => { funnel.rotation.z = (i * 2 - 1) * (.1 * sin(t * 2.2) - .3 * strike) })
    self.position.set(20 - 30 * strike + 8 * recoil + 20 * leave, 1 + 34 * leave + 8 * recoil, 2)
    self.rotation.z = .12 * breath + .5 * leave
    house.position.set(44 * strike - 12 * leave, -26 * leave, 0)
    house.rotation.z = -.1 * coil + .2 * strike
    house.scale.set(1 + .035 * breath - .1 * coil - .42 * strike - .24 * recoil - .3 * gone, 1 - .03 * breath + .34 * strike - .3 * recoil - .5 * gone, 1)
  })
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

function herringBall({ body, moves }: Rig) {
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

export const jellies = {
  comb_jelly: { home: 'blue', make: combJelly },
  giant_larvacean: { home: 'sparks', make: larvacean },
  salp: { home: 'blue', make: salp },
  immortal_jelly: { home: 'blue', make: immortalJelly },
  bloody_belly: { home: 'sparks', make: bloodyBelly },
  herring_ball: { home: 'blue', make: herringBall },
} satisfies Record<string, Made>
