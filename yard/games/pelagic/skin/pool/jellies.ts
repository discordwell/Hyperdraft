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

// A row of comb plates splits white light: each plate is one colour of it.
const prism = [p.lure, p.heat, p.light, p.drift]
/** A comb row along `at` (0 to 1), and its lit plates on the joints of the beat they flash in. */
function comb(j: Joint, at: (u: number) => V, plates: number, r: number, finish: number, beat?: readonly Joint[]) {
  for (let i = 0; i < plates; i++) {
    const [a, b, c, d] = [.06, .34, .66, .94].map(u => at((i + u) / plates)) as [V, V, V, V]
    j.tube(prism[i % 4]!, [[...a, r * .8], [...b, r], [...d, r * .8]], finish, undefined, 2)
    beat?.[i % beat.length]!.tube(p.foam, [[...a, r * .6], [...b, r * 1.45], [...c, r * 1.45], [...d, r * .6]], 1, undefined, 2)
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
    }, 9, 1.4, 1, beat)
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
    egg.rotation.z = .95 + .05 * breath + .3 * coil - .3 * strike
    egg.scale.set(1 + .05 * breath - .12 * coil + .13 * strike - .3 * sink, 1 - .05 * breath + .12 * coil - .1 * strike, 1)
    lines.forEach((line, i) => {
      const s = i * 2 - 1
      line.rotation.z = .07 * sin(t * 1.6 + i * 2) + s * .13 + (3.25 - i * .4) * strike - .35 * coil + .4 * sink
      line.scale.setScalar(1 - .5 * coil - .68 * recoil + .2 * strike - .8 * leave)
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
  // Facing right along x, so that the shimmer of finish 2 runs down the comb rows.
  const whole = body.joint(-8, 0)
  whole.oval(p.boss, -7, 0, 0, 29, 25, 21, 0, 0, p.pink)
  const row = (j: Joint, [x, y, z]: V, [a, b, c]: V, turn: number, n: number) => comb(j, u => {
    const th = .35 + 2.3 * u
    return [x - a * cos(th), y + b * sin(th) * sin(turn), z + c * sin(th) * cos(turn)]
  }, n, 1.5, 2)
  const lobes = [-1, 1].map(s => {
    const lobe = whole.joint(4, 9 * s)
    lobe.oval(p.boss, 18, 6 * s, 0, 25, 16, 18, .14 * s, 0, p.pink)
    lobe.oval(p.red, 11, 3.5 * s, 8, 21, 10.5, 13, .14 * s, 0, p.cloak)
    const frill: Knot[] = []
    for (let i = 0; i <= 10; i++) {
      const a = -1.15 + i * .26, r = 1 + (i % 2 ? .05 : -.07)
      const x = 25.5 * cos(a) * r, y = 16 * sin(a) * r
      frill.push([18 + x * cos(.14) - y * sin(.14), s * (6 + x * sin(.14) + y * cos(.14)), 4 * cos(i * PI), i % 10 ? 3 : 1])
    }
    lobe.tube(p.pearl, frill, 0, p.pink, 7)
    row(lobe, [11, 3.5 * s, 8], [21, 10.5, 13.4], .5 * s, 6)
    return lobe
  })
  const belly = whole.joint(-6, 0, 7)
  belly.oval(p.red, 0, 0, 0, 22, 20, 17.5, 0, 0, p.cloak)
  for (const a of [-1, -.33, .33, 1]) row(belly, [0, 0, 0], [22.4, 20.4, 17.9], a, 7)
  // What it swallowed glows, and the red hides it until it is hit.
  const lamp = belly.joint()
  for (const [x, y, q] of [[1, 1, 4.2], [-8, 6, 2.6], [9, 7, 2.7], [8, -7, 3], [-5, -8, 2.7]] as const) {
    lamp.oval(p.heat, x, y, 20.5 - .02 * (x * x + y * y), q, q, 1.2, 0, 1)
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    whole.rotation.z = .24 + .05 * breath + .2 * coil
    whole.scale.set(1 - .03 * breath + .14 * strike - .12 * coil, 1 + .03 * breath, 1)
    lobes.forEach((lobe, i) => {
      const s = i * 2 - 1
      lobe.rotation.z = s * (.02 + .08 * sin(t * 1.5) + .6 * coil - .3 * strike + .5 * recoil - .15 * sink)
    })
    belly.scale.setScalar(1 + .04 * breath + .06 * recoil)
    lamp.scale.set(max(.01, recoil, leave), max(.01, recoil, leave), 1)
    body.position.y += 34 * leave
  })
}

function salp({ body, moves }: Rig) {
  const puff = body.joint(-40, -14)
  for (const s of [-1, 0, 1]) puff.tube(p.foam, [[0, 3 * s, 0, .3], [-12 - 3 * s, 5 * s, 0, 1.9], [-34 - 6 * s * s, 9 * s, 0, .1]], 1)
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
      bud.position.set(x + 9 * strike * (2 - n) - 4 * coil * (1 - n) - n * 9 * recoil, y - strike * (y + 2) + recoil * (n === 1 ? 22 : -8) - sink * n * 6, -4 * n)
      bud.rotation.z = turn + .07 * sin(t * 1.5 - n) - strike * (turn + PI / 2) + recoil * (n - 1) * 1.3 + sink * n * .5
      bud.scale.set(k * (1 - squeeze - .1 * strike), k * (1 + squeeze * .5 + .16 * strike), k * (1 - squeeze))
    }
    puff.visible = strike > .02
    puff.scale.setScalar(strike)
    puff.position.set(-38 - 12 * strike, -14 + 9 * strike, -8)
    body.position.y += 30 * leave
  })
}

function larvacean({ body, moves }: Rig) {
  // The house: two pleated fans of mucus, joined down the middle, where the animal hangs.
  const house = body.joint(2, 0, -6)
  const reach = (a: number) => 27 + 10 * cos(a - 2.6)
  const fans = [-1, 1].map(s => {
    const fan = house.joint(6, s)
    const net: Knot[][] = [[], []]
    for (let i = 0; i < 6; i++) {
      const a = .74 + i * .4, len = reach(a), x = cos(a) * len, y = sin(a) * len * .74
      const roll = Math.atan2(y, x)
      fan.oval(p.drift, x, y * s, -i % 2, len, 14.5, 9, roll * s, 0, p.opal)
      fan.tube(p.lure, [[x * .3, y * .3 * s, 9, .3], [x, y * s, 10, 1.3], [x * 1.55, y * 1.55 * s, 8, 1.1], [x * 1.86, y * 1.86 * s, 4, .1]])
      net.forEach((line, k) => line.push([x * (1.05 + .48 * k), y * (1.05 + .48 * k) * s, 10 - 2 * k, .95]))
    }
    for (const line of net) fan.tube(p.lure, line, 0, undefined, 2)
    return fan
  })
  const self = body.joint(34, 0, 14)
  self.oval(p.wine, 4, 0, 0, 14, 11.5, 10, 0, 0, p.cloak)
  self.oval(p.heat, -2, -1, 8, 5, 4.8, 3.5)
  self.oval(p.foam, 11, 4, 6, 2, 2, 1.6, 0, 1)
  const tail: Joint[] = []
  let from = self
  for (const [x, a, mid, b] of [[-2, 5, 9.5, 10.5], [-21, 10.5, 10, 8], [-21, 8, 5, .3]] as const) {
    const part = from.joint(x)
    part.tube(p.wine, [[2, 0, 0, a, 3], [-10, 0, 0, mid, 3], [-22, 0, 0, b, 2]], 0, p.cloak)
    part.oval(p.wine, 0, 0, 0, a, a, 3, 0, 0, p.cloak)
    part.tube(p.lure, [[2, 0, 3, 1.9], [-10, 0, 3, 1.9], [-22, 0, 2, 1.5]])
    tail.push(part)
    from = part
  }
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }) => {
    const gone = max(sink, leave)
    tail.forEach((part, i) => {
      part.rotation.z = (i ? .5 : .28) * sin(t * 4.4 - i * 1.2 + .8) * (1 - sink) + .3 * strike - .25 * recoil
    })
    self.position.set(34 - 10 * strike + 8 * recoil + 20 * leave, 34 * leave + 8 * recoil, 14)
    self.rotation.z = .12 * breath + .5 * leave
    fans.forEach((fan, i) => {
      const s = i * 2 - 1
      fan.rotation.z = s * (.06 * sin(t * 2.2) + .35 * coil - .85 * strike + .25 * recoil + .5 * gone)
      fan.scale.set(1 + .035 * breath + .22 * strike - .24 * recoil - .3 * gone, 1 + .05 * sin(t * 2.2) - .3 * recoil - .5 * gone, 1)
    })
    house.position.set(2 + 24 * strike - 12 * leave, -26 * leave, -6)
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
  dark.oval(p.whale, 0, 0, 0, 26, 26, 26, 0, 0, p.scale)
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
    ball.rotation.z = -.3 + .3 * strike
    ball.scale.set(1 + .02 * breath + .42 * strike - .12 * coil, 1 - .02 * breath - .3 * strike - .1 * coil, 1 - .25 * strike)
    dark.scale.setScalar(1 - .97 * burst)
    rings.forEach((ring, i) => {
      ring.rotation.y = t * (.62 + .05 * (i % 3)) + 2.2 * strike
      ring.position.y = (i - 2.5) * (5 * recoil + 6 * sink)
      ring.scale.setScalar(1 + .16 * burst)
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
