import * as T from 'three'
import { p } from './palette.ts'
import { eye, type Joint, type Knot } from './sculpt.ts'
import type { Rig } from './poses.ts'

/** An arm of Maren's: its skin, its pale side and the cups along it. */
export function suckers(j: Joint, path: Knot[], spacing: number, side: number) {
  const curve = j.tube(p.marenBack, path, 3, p.marenLight, 6)
  const count = Math.floor(curve.getLength() / spacing)
  for (let i = 1; i < count; i++) {
    const t = (i + .1) / count, u = curve.getUtoTmapping(t, 0)
    const at = curve.getPoint(u), dir = curve.getTangent(u)
    const q = u * (path.length - 1), k = Math.floor(q)
    const r = T.MathUtils.lerp(path[k]![3], path[k + 1]![3], q - k)
    if (r < .6) continue
    const across = new T.Vector3(dir.y, -dir.x, 0).normalize()
    const tilt = Math.atan2(dir.y, dir.x), size = Math.min(spacing * .32, r * .24)
    for (const row of [.38, .82]) {
      const cup = at.clone().addScaledVector(across, r * row * side)
      cup.z += r * (.6 + row * .12)
      const detail = j.detail
      j.detail = false
      j.oval(p.marenCup, cup.x, cup.y, cup.z, size, size * .72, size * .34, tilt)
      j.oval(p.marenWell, cup.x, cup.y, cup.z + size * .31, size * .47, size * .31, size * .1, tilt)
      j.detail = detail
    }
  }
}
export function bottle(j: Joint, glass?: T.Material) {
  const section = [[0, -7], [3, -7], [4, -6], [4, 2], [3.6, 3], [1.8, 4], [1.8, 6], [2.4, 6], [2.4, 7], [1.6, 7], [1.6, 5], [0, 5]]
  const vessel = new T.LatheGeometry(section.map(([x, y]) => new T.Vector2(x, y)), glass ? 72 : 12)
  if (glass) {
    j.add(new T.Mesh(vessel, glass))
    for (const [y, r] of [[6.86, 2.1], [6.11, 2.13], [-6.78, 3.1]] as const) {
      j.paint(new T.TorusGeometry(r, .19, 9, 48).rotateX(1.57).translate(0, y, 0), p.glow)
    }
    for (let i = 0; i < 10; i++) j.oval(p.leaf, 2 * Math.sin(i * 4), -4 + i * .77, Math.cos(i * 3), .08 + .05 * (i % 3))
  } else j.paint(vessel, p.glass)
  j.paint(new T.CylinderGeometry(1.63, 1.36, 2.62, j.detail ? 21 : 10).translate(0, 7.4, 0), '#9b927d', 5)
  j.oval(p.leaf, 0, -2, glass ? 0 : 3, 2, 2, 1.45, 0, 1)
  if (glass) j.oval(p.foam, 0, -2, .85, 1.36, 1.36, 1.21, 0, 1)
  j.tube(p.foam, [[-2, -4, 3.46, .36], [-2, 2, 3.5, .42], [-1, 3.7, 2.53, 0]], 1)
  j.tube(p.ink, [[-2, 5, 0, .45], [0, 4.6, 2, .52], [2, 5, 0, .45]])
}

/** Some of Maren's arms laid otherwise than she holds them at rest, by their place in `arms` below. */
export type Arms = Readonly<Partial<Record<number, Knot[]>>>

export function maren({ body: j, moves }: Rig, healed: boolean, reach: boolean | Arms) {
  const dome = j.joint(-4, 9, -4)
  dome.oval(p.marenBack, -6, 10, -1, 21, 24, 20, .52, 3, p.marenLight)
  moves.push(({ breath: b, strike: a, recoil: h, sink: s }) => {
    j.rotation.y = .25 + .07 * b + .11 * h - .23 * a
    dome.scale.set(1 - .04 * b + .26 * a - .22 * h, 1 + .035 * b - .23 * a - .18 * s, 1 + .035 * b)
    dome.rotation.z = .05 * b + .75 * a - .25 * h - .08 * s
  })
  j.oval(p.marenBack, 4, 5, 4, 19, 15, 16, -.1, 3, p.marenLight)
  j.oval(p.marenBack, 3, -3, 3, 19.4, 12.5, 15, 0, 3, p.marenLight)
  // The far eye turns out away from us, with just its gold edge visible.
  for (const side of [-1, 1]) {
    const near = side < 0
    const bump = j.joint(near ? 1 : 19, near ? 14 : 15, near ? 16 : -1)
    bump.scale.setScalar(.67)
    bump.rotation.y = near ? -.08 : .63
    bump.oval(p.marenBack, 0, 0, 0, 8.5, 9.5, 8, 0, 3, p.marenLight)
    bump.oval(p.marenDark, 0, 1, 5, 7.3, 6.4, 4)
    bump.oval(p.marenGold, .35, 1, 6.9, 6.8, 5.7, 3.4)
    const pupil = new T.SphereGeometry(1, j.detail ? 24 : 14, j.detail ? 8 : 5).scale(6.46, 1.08, .12)
    const v = pupil.attributes['position']!
    for (let i = 0; i < v.count; i++) {
      const z = Math.sqrt(1 - (v.getX(i) / 6.8) ** 2 - (v.getY(i) / 5.7) ** 2)
      v.setZ(i, v.getZ(i) + 7.06 + 3.4 * z)
    }
    bump.paint(pupil.translate(.8, 1, 0), p.pupil, 1)
    bump.oval(p.foam, -2, 2.65, 10, .67, .52, .4, 0, 1)
    const lid = bump.joint(0, 0, 0)
    lid.oval(p.marenLight, 0, 5.15, 8.55, 6.2, 1.35, .7, 0, 3, p.marenLight)
    moves.push(({ strike: a, recoil: h, coil: c, sink: s }) => {
      const shut = Math.min(1, .08 * c + .18 * h + .9 * s)
      lid.scale.y = shut
      lid.position.y = 5.15 - shut * 2.3
      bump.rotation.z = (near ? -.03 : .03) + .05 * a - .08 * h
    })
  }
  const arms: Knot[][] = [
    [[-8, 0, -5, 6], [-25, -2, -9, 5], [-37, 8, -6, 3], [-44, 7, -3, 2], [-47, 4, -2, 1.4], [-47, 0, -1, 1], [-45, -2, 0, .6], [-42, -1, 0, .2], [-43, 1, 0, .1]],
    [[-6, -5, 1, 8], [-24, -14, 3, 6], [-39, -11, 4, 4], [-46, -15, 6, 2.5], [-49, -19, 7, 1.7], [-48, -24, 8, 1.1], [-44, -25, 8, .6], [-41, -22, 8, .2], [-42, -19, 8, .1]],
    [[-3, -4, -8, 6], [-7, -19, -6, 5.6], [-20, -34, 0, 3], [-27, -39, 1, 2], [-29, -37, 1, 1], [-28, -33, 2, .5], [-24, -31, 2, .2], [-22, -33, 2, .1]],
    [[10, -3, -7, 7], [16, -20, -7, 5], [24, -37, -1, 3.3], [31, -37, 0, 2], [36, -35, 0, 1], [35, -31, 1, .5], [32, -29, 1, .2], [30, -31, 1, .1]],
    [[14, -1, -1, 6], [27, -5, -3, 4.7], [38, 2, -1, 3.7], [42, 10, 1, 2.6], [47, 15, 2, 1.9], [48, 16, 3, 1], [47, 12, 3, .6], [44, 9, 4, .2], [42, 10, 4, .1]],
    [[11, -4, 6, 7], [24, -14, 7, 5.4], [37, -15, 8, 3.6], [45, -9, 7, 2.4], [51, -10, 6, 1.7], [51, -14, 6, 1], [48, -17, 6, .6], [45, -18, 6, .2], [44, -16, 6, .1]],
    [[9, -3, 11, 7], [9, -18, 14, 5.7], [18, -29, 17, 4], [20, -37, 19, 2.5], [20, -41, 20, 1.6], [17, -42.5, 20, 1], [13, -40, 21, .5], [12, -37, 21, .2], [14, -37, 21, .1]],
    [[0, -3, 11, 8], [-9, -12, 19, 6.5], [-12, -23, 21, 4.5], [-5, -26, 28, 3.1], [0, -25, 29, 2], [1, -22, 29, 1], [-1, -19, 29, .5], [-4, -18, 29, .2], [-5, -20, 29, .1]],
  ]
  if (healed) arms[4] = [[14, -1, -1, 6], [24, -2, 2, 5.1], [30, 1, 5, 4.5], [33, 5, 6, 4.3]]
  if (reach === true) arms[4] = [[14, 0, -1, 6], [34, 1, 1, 4.7], [54, -4, 2, 3.6], [73, -14, 3, 2.8], [87, -35, 5, 1.5], [88, -45, 7, 0]]
  else if (reach) Object.assign(arms, reach)
  arms.forEach((knots, i) => {
    const [x, y, z] = knots[0]!, arm = j.joint(x, y, z)
    const path = knots.map(([a, b, c, r]): Knot => [a - x, b - y, c - z, r])
    suckers(arm, path, j.detail ? 6.8 : 7.2, i < 4 ? -1 : 1)
    // Where another's arm goes round this one, and which way it runs there (client/board/holdfast.ts).
    for (const [name, k] of [['elbow', 1], ['wrist', 2]] as const) if (path[k]) arm.joint(path[k]![0], path[k]![1], path[k]![2]).name = name + i
    if (healed && i === 4) {
      arm.oval(p.pink, 19, 6, 7, 4.3, 3.1, 4.4, -.56)
      arm.oval('#b98ca4', 20, 7.6, 7.6, 3.5, 1.7, 3.5, -.56)
    }
    if (i === 7) {
      const glass = arm.joint(-5, -19, 12); glass.rotation.z = -.32
      bottle(glass)
    }
    moves.push(({ t, strike: a, recoil: h, coil: c }) => {
      const lead = i === 4 || i === 5
      arm.rotation.z = .061 * Math.sin(2 * t + i * 2.13) + (lead ? (i === 4 ? .32 : .04) : i === 6 ? .89 : -.31) * a + (i < 4 ? .56 : -.68) * h + (lead ? .35 : 0) * c
      arm.scale.x = 1 + (lead ? .58 : .13) * a - .25 * h
      arm.scale.y = 1 - (lead ? .18 : .03) * a
    })
  })
}

// A jet curling into successively larger billows. Shared with the ink trick.
export function inkCloud(j: Joint) {
  j.tube('#503855', [[0, 0, 0, .1], [10, 5, 0, 2], [22, -4, 0, 4], [38, 0, 1, 9], [54, 10, 0, 16]], 6)
  for (const s of [-1, 1]) {
    j.tube('#593c5e', [[23, -3, 1, .3], [35, 8*s, 1, 1], [26, 17*s, 5, 1.9], [34, 22*s, 6, 2.3], [59, 6, 4, 6]], 6)
    j.tube('#674975', [[39, 2, -9, 4.5], [59, 19*s, -1, 4.6], [77, 16*s, 7, 3], [87, 21*s, 12, .7], [83, 29*s, 17, 0]], 6)
  }
  for (let i = 0; i < 25; i++) {
    const a = i * 2.4, r = 2.8 + i * .51
    j.oval(i % 3 ? '#493654' : '#584062', 22 + 2.1 * i, .43 * i + r * Math.sin(a), 9 * Math.cos(a), r * 1.21, r, r, a, 6)
    if (i % 2) j.oval('#634561', 31 + 2 * i, i * .5 + Math.sin(a) * (r + 14), 0, .8 + (i % 4))
  }
}

/** Whom an arm is after: how far it is from the arm's root, in the figure's own frame, and how much of the way there the arm has gone. */
export type Aim = (x: number, y: number, way: number) => void
/** The most arms he has: his two, and one for each of the six squid he may have eaten. */
export const ARMS = 8

/**
 * Carmine's long arms in a fight, each reaching for one creature: at rest his two hang out before him. The stage tells each
 * that has somebody to reach for where that one is (client/board/cast.ts), by the joint's `aim`; the others stay in.
 */
function reaching(j: Joint, looks: Joint, r: number, moves: Rig['moves']) {
  const LONG = 100
  const arms = Array.from({ length: ARMS }, (_, i) => {
    const side = i % 2 ? 1 : -1, k = Math.floor(i / 2)
    const lead = j.joint(13 - k * 1.5, side * (8 - k * 2.2), 9 + k * 2)
    lead.name = 'arm' + i
    const stalk = lead.joint(), club = lead.joint(LONG, 0, 0)
    stalk.tube(p.pearl, [[-4,0,0,5.4],[18,2*side,1,4.2],[45,3.4*side,2,3.3],[76,1.4*side,1,3],[LONG+1,0,0,3]], 0, p.opal, 6)
    club.tube(p.pearl, [[-3,0,0,2.9],[7,-.6*side,0,5.4,4.4],[18,-1.6*side,0,6.2,4.6],[28,-4.4*side,0,3.6,3],[35,-8*side,0,.1]], 0, p.opal, 6)
    for (let q = 0; q < 9; q++) club.oval(q % 4 === 1 ? p.red : '#d998b1', 4 + q * 2.8, (q % 2 ? 1.9 : -1.9) - side * q * .3, 4.6, 1.5, 1.4, 1, 0, 2)
    return { lead, stalk, club, side }
  })
  moves.push(({ t, strike: a, recoil: h, coil: c }) => {
    looks.position.set(3 + .3 * r, 0, looks.position.z)
    arms.forEach(({ lead, stalk, club, side }, i) => {
      lead.visible = i < 2
      const long = 46 + 22 * a - 18 * c - 16 * h
      lead.rotation.z = side * (.34 + .3 * c + .2 * h - .16 * a) + .04 * Math.sin(t * 2 + i)
      stalk.scale.x = long / LONG
      club.position.x = long
      club.rotation.z = -side * .5
      const aim: Aim = (x, y, way) => {
        const far = Math.hypot(x, y)
        const reach = Math.max(24, way * (far - 22))
        lead.visible = true
        lead.rotation.z = Math.atan2(y, x) + .02 * Math.sin(t * 2.3 + i * 1.7)
        stalk.scale.x = reach / LONG
        club.position.x = reach
        club.rotation.z = .14 * Math.sin(t * 1.9 + i)
        // His eye is on the first of them.
        if (i === 0) looks.position.set(3 + .32 * r * x / (far || 1), .32 * r * y / (far || 1), looks.position.z)
      }
      lead.userData['aim'] = aim
    })
  })
}

type Squid = 'pack_squid' | 'firefly_squid' | 'carmine' | 'biggest' | 'kit_deserter' | 'kit_deserter_late'

export function squid({ body: j, moves }: Rig, kind: Squid, fighting = false) {
  const chief = kind === 'carmine', heavy = kind === 'biggest'
  const cold = kind === 'kit_deserter', frozen = kind === 'kit_deserter_late'
  const r = chief ? 14 : heavy ? 8.2 : 5.2
  const mantle = j.joint()
  mantle.fin(p.opal, [[-19, 0], [-52, 20], [-59, 21], [-75, 0], [-59, -21], [-52, -20]], 0, 2.5)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      mantle.tube(p.pearl, [[-53 + i * 3, 0, 2.4, .89], [-58 + i * 4.5, (19 - i * 2.3) * s, 2.56, .03]])
    }
  }
  mantle.scale.set(chief ? 1.17 : .87, chief ? 1.49 : heavy ? 1.12 : frozen ? .38 : .59, 1)
  const h = chief ? (fighting ? 18.5 : 17) : heavy ? 14 : cold ? 7 : 8.4
  const coat = frozen ? '#a6b3c1' : cold ? p.lilac : p.pearl
  j.tube(coat, [[chief ? -88 : -65, 0, 0, 0], [-54, 0, 0, h * .55], [-36, 0, 0, h * .84],
    [-16, 0, 0, h], [-6, 0, 0, h * .91], [1, 0, 0, 0]], 0, '#cfb7d0')
  j.oval(p.pearl, 2, 0, 0, h * .94, h * .95, h * .89, 0, 0, p.opal)
  const z = h * .83
  j.oval(p.opal, 3, 0, z, r * 1.3, r * 1.29, r * .47)
  if (chief) j.oval(p.red, 3, 0, z + 1.4, r * 1.22, r * 1.21, 6, 0, 2)
  eye(j, 3, 0, z + r * .35, r, chief ? '#f7d4ce' : '#c3ce95')
  // In a fight Carmine is seen to look at whom he will eat.
  const looks = chief && fighting ? j.joint(3, 0, z + r * .95) : null
  if (looks !== null) {
    j.oval('#f7d4ce', 3.4, 0, z + r * .62, r * .93, r * .92, r * .36, 0, 1)
    looks.oval(p.pupil, 0, 0, 0, r * .56, r * .6, r * .16, 0, 1)
    looks.oval(p.foam, -r * .2, r * .24, r * .13, r * .16, r * .15, r * .06, 0, 1)
  }
  if (chief) {
    for (let i = 0; i < 5; i++) {
      const x = -14 - i * 9, rad = h * (1 - .072 * i - .006 * i * i)
      j.tube(p.red, [[x - 5, rad * .95, 0, .18], [x - 1, rad * .73, rad * .7, 2], [x, 1, rad, 1.86], [x - 3, -rad * .64, rad * .83, .23]], 2)
      j.oval(p.red, x - 4, -rad * .45, rad * .91, 1.47, 1.36, 1.19, 0, 2)
    }
  } else if (heavy) {
    for (const x of [-21,-26,-32]) {
      j.tube(p.dusk, [[x-7,8,9,0],[x,4,14,1.3],[x+3,-2,15,.65],[x+8,-7,12,0]])
      j.tube(p.cream, [[x-7,9,10,0],[x+1,4,15,.68],[x+5,-3,15,.1]])
    }
  } else if (kind === 'firefly_squid') {
    for (let i = 0; i < 9; i++) {
      const x = -8 - i * 4.6, y = -4.2 + Math.sin(i * .75)
      j.oval(p.dusk, x, y, 8, 1.9)
      j.oval(p.core, x, y, 9, 1.65, 1.5, 1.4, 0, 1)
    }
  } else {
    for (let i = 0; i < 3; i++) j.oval(p.rose, -10 - i * 3, 2, 8, .92, 1, 1, 0, 2)
  }
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4, y = Math.sin(angle), z = Math.cos(angle)
    const arm = j.joint(chief ? 12 : 7, y * h * .49, z * h * .43)
    const len = 19 + (i * 7 % 12) + (heavy ? 9 : 0)
    if (chief && fighting) arm.scale.y = 1.56
    arm.tube(i % 2 ? p.pearl : p.opal, [
      [0, 0, 0, chief || heavy ? 4.5 : 2.4], [9, y * 4, z * 6, chief || heavy ? 3.4 : 1.7],
      [len * .77, y * (9 + i % 3) - 3, z * 8, 1.36], [len, y * 8 - 5, z * 8, .76],
      [len + 3, y * 6 - 4, z * 7, 0]
    ], 0, p.pink)
    moves.push(({ t, strike: a, recoil: h, leave }) => {
      arm.rotation.z = .09 * Math.sin(i + t * 2.2) - (a + leave) * y * .27 + y * h * .57
      if (cold) arm.rotation.z -= .53 + .18*y
      if (frozen) arm.rotation.z -= 1.07 + .32*y
      arm.scale.x = 1 + a * .43 - h * .22 + .28 * leave
    })
  }
  if (chief && fighting) reaching(j, looks!, r, moves)
  else if (chief) for (const s of [-1, 1]) {
    const lead = j.joint(13, s * 8, 7)
    const tentacle: Knot[] = [[0,0,0,4.1],[19,12*s,3,2.35],[44,14*s,4,1.87],[64,11*s,7,2.3],
      [75,12*s,9,4.5],[87,7*s,9,0]]
    lead.tube(p.pearl,tentacle,0,p.opal,6)
    for (let i=0;i<7;i++) lead.oval(i===1 ? p.red : '#d998b1',68 + i*2.14,(10.1-.16*i)*s,11.7,1.12,1,1,0,2)
    moves.push(({ t, strike: a, recoil: h, coil: c, leave }) => {
      lead.rotation.z = .036 * Math.sin(t * 2 + s) + s * (.41 * h - .072 * a + .19 * c - .09 * leave)
      lead.scale.set(1 + .31 * a - .31 * h - .18 * c, 1 - .27 * a + .27 * h, 1)
    })
  }
  const ink = j.joint()
  inkCloud(ink)
  moves.push(({ strike: a, recoil: h, breath: b, leave, n = 0 }) => {
    // Once he has eaten his pack he is red all over, and stays so (skin/cast.ts).
    if (chief) j.userData['flush'] = Math.min(1, n)
    j.rotation.z += -.08 + .01 * b + .28 * a + .18 * h - leave * .28
    if (chief && fighting) {
      j.rotation.y = -.19 + .03*b
      j.rotation.z -= .129
      j.scale.y *= 1.36
    }
    if (cold) j.rotation.z += .32
    if (frozen) j.rotation.z -= .39
    j.rotation.x = .13 + .12 * a - .51 * h
    j.position.x -= 64 * leave
    j.position.y += 21 * leave
    ink.visible = leave > 0
    ink.position.set(13 + 39 * leave, -3, -4)
    ink.scale.setScalar(leave * (chief ? 1.25 : .88))
  })
}

// Eight ribs carry the web. When frightened she inverts the whole bell,
// lifting its ragged hem past the ear fins.
// Both hems follow the arm curves. The inside shows when Agnes inverts the bell.
function cloakFold(web: Joint, left: T.Curve<T.Vector3>, right: T.Curve<T.Vector3>, color: string) {
  const points: number[] = [], indices: number[] = []
  const rows = web.detail ? 48 : 18
  const cols = web.detail ? 12 : 6
  for (let row = 0; row <= rows; row++) {
    const t = row / rows, a = left.getPoint(.76 * t), b = right.getPoint(.76 * t)
    for (let col = 0; col <= cols; col++) {
      const u = col / cols, fold = Math.sin(u * Math.PI)
      const v = a.clone().lerp(b, u), gather = 1 + .034 * fold
      points.push(v.x * gather, v.y + 3 * fold * t ** 3, v.z * gather)
      const n = points.length / 3 - 1
      const prev = n - cols - 1
      if (col && row) indices.push(prev-1, prev, n, prev-1, n, n-1)
    }
  }
  for (const inside of [false, true]) {
    const membrane = new T.BufferGeometry()
    membrane.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    membrane.setIndex(inside ? indices.toReversed() : indices)
    membrane.computeVertexNormals()
    web.paint(membrane, inside ? '#602f4b' : color, 0, '#b56983')
  }
}

export function agnes({ body, moves }: Rig) {
  const wine = p.cloak, edge = '#ba7488'
  body.oval(wine, -2, 18, 0, 20, 29, 20, .15, 0, edge)
  for (const side of [-1, 1]) {
    const fin = body.joint(-4 + side * 13, 29, side * 5)
    fin.tube(wine, [[-side * 6, -3, 0, .1], [0, -2, 0, 6, 3.5], [side * 7, 1, 0, 8, 3.2],
      [side * 12, 5, 1, 7, 2.5], [side * 15, 8, 2, 5, 1.5],
      [side * 17, 10, 2, 3.1, 1], [side * 18, 11, 2, .1]], 0, edge, 8)
    moves.push(({ breath, recoil }) => {
      fin.rotation.z = side * (.22 * breath + .58 * recoil)
      fin.rotation.y = .37 * side
    })
  }
  body.oval(wine, 4, 3, 1, 21, 15, 21)
  eye(body, 12, 8, 17, 10.5, '#eedfd7')
  const web = body.joint(4, 0, 1)
  const arms: T.Curve<T.Vector3>[] = []
  for (let i = 0; i < 8; i++) {
    const a = Math.PI * i / 4, x = Math.cos(a), z = Math.sin(a)
    const length = 44 + 2 * Math.sin(i * 4.6)
    const arm: Knot[] = [[14 * x, 3, 14 * z, 5], [20 * x, -12, 21 * z, 2.7],
      [28 * x, -27, 26 * z, 1.8], [30 * x, -length, 26 * z, 1.15],
      [29 * x, -length - 3, 25 * z, .14]]
    arms.push(web.tube(i % 2 ? wine : '#944960', arm, 0, edge, 12))
  }
  arms.forEach((arm, i) => {
    cloakFold(web, arm, arms[(i + 1) % arms.length]!, i % 2 ? wine : '#73324f')
  })
  // The bitten corner cuts across the last rib as well as both adjoining folds.
  web.deform((x, y, z) => {
    const near = T.MathUtils.smoothstep(x, 7, 23)
    const scallop = (center: number, radius: number) =>
      Math.sqrt(Math.max(0, radius ** 2 - (y - center) ** 2))
    const lost = Math.max(scallop(-26, 6), scallop(-37, 8), scallop(-45, 6))
    const edge = T.MathUtils.smoothstep(-y, 19, 39)
    return [x - near * (lost + edge * 9), y + near * edge * 4, z]
  })
  moves.push(({ breath, strike, coil, recoil }) => {
    body.rotation.y = .2 + .06 * breath
    const hover = 1.15 + .046 * breath
    body.rotation.z += hover * (1 - recoil) + strike * .2 - recoil * .58
    web.rotation.x = -.13 - recoil * 2.69
    web.rotation.z = .04 * breath + .31 * strike
    web.scale.set(1 + .065 * breath + .3 * coil - .28 * strike, 1 + .42 * strike + .18 * recoil, 1)
  })
}
