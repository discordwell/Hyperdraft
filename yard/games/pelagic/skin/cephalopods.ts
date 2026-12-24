import * as T from 'three'
import { hers, p } from './palette.ts'
import { CUPS, eye, type Cup, type Joint, type Knot, type V } from './sculpt.ts'
import type { Rig, Spent } from './poses.ts'
import { blunt, drawnOut, straight, strikesWith, studs } from './reach.ts'

/** An arm of Maren's: its skin, its pale side and the two rows of cups along that. */
export function suckers(j: Joint, path: Knot[], spacing: number, side: 1 | -1) {
  const curve = j.tube(hers.back, path, 3, hers.pale, 4, side), length = curve.getLength(), n = path.length-1
  const cups: Cup[] = []
  // `u` runs along the line's own points, as its thickness does.
  const thick = (u: number) => { const q = Math.min(u*n, n-1e-6), k = Math.floor(q); return T.MathUtils.lerp(path[k]![3], path[k+1]![3], q-k) }
  for (const row of [-1, 1]) {
    for (let d = length*(row < 0 ? .13 : .16); d < length*.97;) {
      const u = curve.getUtoTmapping(d/length, 0), r = thick(u), way = curve.getTangent(u)
      const size = Math.min(r*.37, spacing*.35)*T.MathUtils.smoothstep(d/length, .06, .34)
      d += Math.max(1.4, size*2.75)
      if (size < .8) continue
      const turn = Math.atan2(CUPS.front, CUPS.side)+(row < 0 ? -.22 : .6)
      const out = new T.Vector3(way.y, -way.x, 0).normalize().multiplyScalar(side*Math.cos(turn)).setZ(Math.sin(turn))
      const at = curve.getPoint(u).addScaledVector(out, r*(row < 0 ? .91 : .93))
      cups.push({ x: at.x, y: at.y, z: at.z, r: size, face: out, way })
    }
  }
  j.cups(cups, hers.ring, hers.well)
}
/** An arm's line with its end rolled up: so long, so many times round, against the clock or with it. */
export function rolled(line: readonly Knot[], long: number, turns: number): Knot[] {
  const [a, b] = line.slice(-2) as [Knot, Knot], from = Math.atan2(b[1]-a[1], b[0]-a[0]), N = 7
  const all = [...line]
  let [x, y, z] = b
  for (let i = 1; i <= N; i++) {
    const v = i/N, angle = from+turns*2*Math.PI*(.5*v+.5*v**2)
    x += Math.cos(angle)*long/N; y += Math.sin(angle)*long/N; z += .25
    all.push([x, y, z, b[3]*(1-v)**.8+.12])
  }
  return all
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

/** Her health is her arms (the owner, 2026-12-23): for each eighth of it that is gone one is curled up, in this order. The one she holds her ink up with is the last, and before it those she strikes with; on the Bottom, where her fifth is a stump, that is the first. Those that do something in a picture (`busy`) go after the others. */
const ORDER = [2, 0, 1, 6, 7, 5, 4, 3] as const, INKS = 3
function ranks(stump: boolean, busy: readonly number[]): readonly number[] {
  const late = (i: number) => stump && i === 4 ? -1 : busy.includes(i) ? 1 : 0
  const order: number[] = [...ORDER].sort((a, b) => late(a)-late(b))
  return ORDER.map((_, i) => order.indexOf(i))
}
/**
 * The order in which she gives them away (It Grows Back): one that is seen well and that she does nothing with goes first.
 * What an arm that is off her was worth is the first of what she has lost, so none of the others is curled up for it.
 */
const GIVES = [1, 0, 2, 6, 7, 5, 4, 3] as const
const without = (rank: readonly number[], given: number): readonly number[] => {
  const gone = GIVES.slice(0, Math.ceil(given)) as readonly number[], left = rank.map((_, i) => i).filter(i => !gone.includes(i)).sort((a, b) => rank[a]! - rank[b]!)
  return rank.map((_, i) => gone.includes(i) ? -1 : gone.length + left.indexOf(i))
}
/**
 * How she looks with so much of them `lost`, and by END TURN `then` of them: each arm, the first to go first, pale from its
 * end inward by what is gone of it, and curled up once all of it is; and after them her body. With two left she is white, and
 * what colour she has is in the two she holds on by.
 */
export function spent(lost: number, then = lost): Spent {
  const share = (all: number, n: number) => Math.max(0, Math.min(1, all-n)), white = lost >= 6-1e-6 ? 1 : then >= 8-1e-6 ? .75 : 0
  return [...Array.from({ length: 8 }, (_, n) => [share(lost,n) > 1-1e-6 ? 1 : 0, Math.max(share(lost,n), share(then,n)), .3*white] as const), [0, 0, WHITE*white]]
}
const WHITE = .74
/** The line of one curled up small under her, with as many knots as it has at rest: `x` where under her, from her middle. */
function curled(path: readonly Knot[], root: Knot, x: number, way: 1 | -1): Knot[] {
  const [cx, cy, cz] = [x-root[0], -18.5-root[1]+.012*x*x, 9-root[2]], n = path.length-2
  return path.map(([, , , r], i) => {
    if (!i) return [0, 0, 0, .7*r]
    const v = (i-1)/n, angle = Math.PI/2-way*2*Math.PI*1.3*v, R = 4.5*(1-.72*v)
    return [cx+R*Math.cos(angle), cy+R*Math.sin(angle), cz+1.5*v, 2.7*(1-.76*v)]
  })
}
const UNDER = [-21, -12.5, -4, 27, 22, 20.5, 12.5, 4.5] as const

export function maren({ body: j, moves }: Rig, healed: boolean, reach: boolean | Arms) {
  j.smooth = true
  const { back, pale } = hers
  const dome = j.joint(-4, 9, -4)
  dome.oval(back, -6, 10, -1, 21, 24, 20, .52, 3, pale)
  moves.push(({ breath: b, strike: a, recoil: h }) => {
    j.rotation.y = .25 + .07 * b + .11 * h - .23 * a
    dome.scale.set(1 - .04 * b + .26 * a - .22 * h, 1 + .035 * b - .23 * a, 1 + .035 * b)
    dome.rotation.z = .05 * b + .75 * a - .25 * h
  })
  // In a flat drawing her head lies over the roots of her arms, which come out of it in a round one.
  const head = j.joint()
  if (j.flat) {
    head.userData['flat'] = 27
    head.oval(back, 3.7, 3.4, 4, 19.4, 16.4, 16, -.05, 3, pale)
  } else {
    head.oval(back, 4, 5, 4, 19, 15, 16, -.1, 3, pale)
    head.oval(back, 3, -3, 3, 19.4, 10, 15, 0, 3, pale)
  }
  const skin = [dome, head]
  moves.push(({ eight }) => { const wan = eight?.[8]?.[2] ?? 0; for (const part of skin) part.lies(0, 0, wan) })
  // The far eye turns out away from us, past the edge of her head.
  for (const near of [true, false]) {
    const brow = near ? j.joint(7, 12, 14) : j.joint(19.5, 13.5, 1), R = near ? 6.8 : 6
    brow.rotation.y = near ? .1 : .72
    brow.oval(back, 0, 0, 0, R * 1.3, R * 1.3, R * 1.1, 0, 3, pale)
    const ball = brow.joint(0, 0, R * .5)
    // The gold lies in the ball as deep as the amber round it, so that one ends where the other begins.
    const on = (x: number, y = 0) => j.flat ? R * .5 : R * (.3 + .6 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / .66)))
    ball.oval(p.pupil, 0, 0, 0, R * 1.1, R * 1.08, R * .5)
    ball.oval(hers.amber, 0, 0, 0, R * .96, R * .94, R * .84, 0, 1)
    ball.oval(hers.gold, 0, -.03 * R, R * .3, R * .81, R * .79, R * .6, 0, 1)
    // A bar with round ends, that stays level however she turns.
    ball.tube(p.pupil, [[-.66, .04, .01], [-.58, .03, .12], [-.36, 0, .19], [0, -.02, .22], [.36, 0, .19], [.58, .03, .12], [.66, .04, .01]].map(([x, y, r]): Knot => [x! * R, y! * R, on(x!), r! * R, .2]), 1)
    ball.oval(p.foam, -.3 * R, .38 * R, on(.3, .38), .19 * R, .16 * R, .1 * R, .3, 1)
    ball.oval(p.foam, .4 * R, -.36 * R, on(.4, .36), .08 * R, .07 * R, .05 * R, 0, 1)
    const lid = brow.joint(0, 0, R * .5)
    for (const [i, part] of [brow, ball, lid].entries()) part.userData['flat'] = (near ? 28 : 10)+i
    lid.lid(back, R * 1.1, 3, pale, p.pupil)
    skin.push(brow, lid)
    moves.push(({ t, breath: b, strike: a, recoil: h, coil: c, sink: s, shut = 0, look = [0, 0] }) => {
      // Only a fight's clock runs past one round of her limbs (alive.ts): a drawing's lids are its own.
      const blink = t > 6.4 && t % 7.1 > 6.86 ? Math.sin((t % 7.1 - 6.86) / .24 * Math.PI) : 0
      const down = Math.min(1, Math.max(shut, blink, h, .4 * c * (1 - a)))
      ball.visible = down < .95
      // Up, it lies in her brow with its lash: a dark line over an open eye is a frown.
      lid.visible = j.flat ? !ball.visible : down > .02
      lid.rotation.x = -2.5 * (1 - down) ** 1.9
      ball.rotation.set(-.3 * look[1], .3 * look[0] + .1 * a - (near ? 0 : .34), .7 * (.19 * a - .28 * c - .49 * h + .95 * s) - .04 * b)
      lid.rotation.z = (near ? -.3 : .3) * h
    })
  }
  const arms: Knot[][] = [
    rolled([[-8, 0, -5, 6], [-25, -2, -9, 5], [-37, 8, -6, 3.4], [-43, 13, -4, 2.4]], 21, 1.15),
    rolled([[-6, -5, 1, 8], [-24, -14, 3, 6], [-39, -11, 4, 4], [-46, -14, 5, 2.8]], 22, 1.05),
    rolled([[-3, -4, -8, 6], [-7, -19, -6, 5.6], [-23, -36, -1, 3.4]], 20, -1.1),
    rolled([[10, -3, -7, 7], [16, -20, -7, 5], [24, -35, -1, 3.3]], 20, 1.1),
    rolled([[14, -1, -1, 6], [27, -5, -3, 4.7], [38, 2, -1, 3.7], [41, 11, 1, 2.8]], 21, 1.15),
    rolled([[11, -4, 6, 7], [24, -14, 7, 5.4], [37, -15, 8, 3.6], [44, -10, 7, 2.6]], 20, -1.05),
    rolled([[9, -3, 11, 7], [9, -18, 14, 5.7], [18, -29, 17, 4], [19.5, -38, 19, 2.8]], 19, -1.05),
    [[0, -3, 11, 8], [-9, -12, 19, 6.5], [-12, -23, 21, 4.5], [-5, -26, 28, 3.1], [1, -22, 29, 2], [-1, -18, 29, .2]],
  ]
  if (healed) arms[4] = [[14, -1, -1, 6], [24, -2, 2, 5.1], [30, 1, 5, 4.5], [33, 5, 6, 4.3]]
  if (reach === true) arms[4] = [[14, 0, -1, 6], [34, 1, 1, 4.7], [54, -4, 2, 3.6], [73, -14, 3, 2.8], [87, -35, 5, 1.5], [88, -45, 7, 0]]
  else if (reach) Object.assign(arms, reach)
  const rank = ranks(healed, typeof reach === 'object' ? Object.keys(reach).map(Number) : [])
  // Asked once for each number of them that are off her.
  const ranked: (readonly number[])[] = []
  arms.forEach((knots, i) => {
    const [x, y, z] = knots[0]!, arm = j.joint(x, y, z)
    const path = knots.map(([a, b, c, r]): Knot => [a - x, b - y, c - z, r])
    suckers(arm, path, j.detail ? 3.4 : 5.5, i < 4 ? -1 : 1)
    arm.bends(path, curled(path, knots[0]!, UNDER[i]!, i === 0 || i === 1 || i === 2 ? -1 : 1))
    // Where another's arm goes round this one, and which way it runs there (client/board/holdfast.ts).
    for (const [name, k] of [['elbow', 1], ['wrist', 2]] as const) if (path[k]) arm.joint(path[k]![0], path[k]![1], path[k]![2]).name = name + i
    if (healed && i === 4) {
      arm.oval(pale, 19, 6, 7, 4.3, 3.1, 4.4, -.56)
      arm.oval(hers.scar, 20, 7.6, 7.6, 3.5, 1.7, 3.5, -.56)
    }
    if (i === 7) {
      const glass = arm.joint(-5, -19, 12); glass.rotation.z = -.32
      bottle(glass)
    }
    // Swimming she goes head first, and all of them come after her, close together (`leave`).
    const [tx, ty] = path[path.length - 1]!, after = -Math.PI / 2 + (i - 3.5) * .09 - Math.atan2(ty, tx), trails = Math.atan2(Math.sin(after), Math.cos(after))
    moves.push(({ t, strike, recoil, coil, leave, eight, inks = 0, given = 0, waves = 0 }) => {
      const at = (ranked[Math.ceil(given)] ??= without(rank, given))[i]!
      const lead = i === 4 || i === 5, [over, tip, wan] = eight?.[at] ?? [0, 0, 0], able = 1-over, a = strike*able, h = recoil*able, c = coil*able
      arm.lies(over, tip, wan)
      arm.rotation.z = .061 * able * Math.sin(2 * t + i * 2.13) + (lead ? (i === 4 ? .32 : .04) : i === 6 ? .89 : -.31) * a + (i < 4 ? .56 : -.68) * h + (lead ? .35 : 0) * c + leave * able * (trails + .1 * Math.sin(11 * t + i))
      arm.scale.set(1 + (lead ? .58 : .13) * a - .25 * h, 1 - (lead ? .18 : .03) * a, 1)
      // In a fight it is up over her head (client/board/ink/), and not here too.
      if (i === INKS) arm.visible = inks < .98, arm.scale.multiplyScalar(Math.max(.02, 1 - inks))
      const turn = (GIVES as readonly number[]).indexOf(i), off = T.MathUtils.clamp(given - turn, 0, 1)
      if (off > 0) arm.visible = off < .98, arm.scale.multiplyScalar(Math.max(.02, 1 - off))
      // The next to go says goodbye.
      else if (waves > 0 && turn === Math.ceil(given)) arm.rotation.z -= waves * (1.05 + .3 * Math.sin(9 * t)), arm.lies(over * (1 - waves), tip * (1 - waves), wan * (1 - waves))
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
  // Each is one skin: a stalk that thins as it is drawn out, and a club that keeps its shape, with its cups in two rows.
  const LONG = 100, CLUB = 52, ALL = LONG + 38, pad = Array.from({ length: 10 }, (_, i) => ALL - 8 - i * 4)
  const drawn = { long: ALL, root: 26, end: CLUB, beads: pad }
  const girth = (u: number) => {
    const s = u * ALL + 4, q = (s - (ALL - CLUB)) / CLUB, soft = T.MathUtils.smoothstep
    return T.MathUtils.lerp(5.6, 2.8, soft(s, 0, ALL - CLUB)) * (1 - soft(q, .3, .8)) + 5.7 * soft(q, 0, .5) * (1 - soft(q, .5, 1) ** 1.6 * .96)
  }
  const draw = (skin: Joint, beads: Joint, rows = 30) => {
    skin.tube(p.pearl, straight(ALL, girth, rows, u => girth(u) * .84), 0, p.opal, 1)
    studs(beads, pad, s => girth(s / ALL), '#d998b1', p.rose)
  }
  const arms = Array.from({ length: ARMS }, (_, i) => {
    const side = i % 2 ? 1 : -1, k = Math.floor(i / 2)
    const lead = j.joint(13 - k * 1.5, side * (8 - k * 2.2), 9 + k * 2)
    lead.name = 'arm' + i
    const skin = lead.joint(), beads = lead.joint()
    draw(skin, beads, 20)
    const lay = drawnOut(skin, beads, drawn), end = lead.joint()
    const line: T.Vector3[] = Array.from({ length: 25 }, () => new T.Vector3())
    /** So long, and its club turned so far from its stalk, softly. */
    const lie = (long: number, turn: number) => {
      const all = long + 34, step = all / 24
      let x = 0, y = 0
      for (let n = 0; n < line.length; n++) {
        const s = n * step, a = .07 * side * Math.sin(Math.PI * Math.min(1, s / long)) + turn * T.MathUtils.smoothstep(s, long - 30, long + 30)
        if (n) { x += step * Math.cos(a); y += step * Math.sin(a) }
        line[n]!.set(x, y, 0)
      }
      lay(line, 1, 1)
      end.position.copy(line[23]!)
    }
    return { lead, lie, line, side }
  })
  // The one he strikes Maren with is the lower of his two.
  strikesWith(j, { ...drawn, rest: arms[0]!.lead, broad: 1.6, line: () => arms[0]!.line.map(({ x, y, z }): V => [x, y, z]), draw })
  moves.push(({ t, strike: a, recoil: h, coil: c }) => {
    looks.position.set(3 + .3 * r, 0, looks.position.z)
    arms.forEach(({ lead, lie, side }, i) => {
      lead.visible = i < 2
      lead.rotation.z = side * (.34 + .3 * c + .2 * h - .16 * a) + .04 * Math.sin(t * 2 + i)
      if (i < 2) lie(46 + 22 * a - 18 * c - 16 * h, -side * (.7 + .1 * Math.sin(t * 1.7 + i * 2)))
      const aim: Aim = (x, y, way) => {
        const far = Math.hypot(x, y)
        lead.visible = true
        lead.rotation.z = Math.atan2(y, x) + .02 * Math.sin(t * 2.3 + i * 1.7)
        lie(Math.max(24, way * (far - 22)), .2 * Math.sin(t * 1.9 + i))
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
    // Whoever has no long arms strikes with the one that is nearest to us; the frozen one has hooks on it.
    if (!chief && i === 0) {
      const long = 78, thick = heavy ? 3.7 : 2.3, cups = Array.from({ length: 13 }, (_, k) => 13 + k * 4.8), girth = (u: number) => thick * (1 - .72 * u) * blunt(u)
      strikesWith(j, {
        rest: arm, long, root: 18, end: 14, broad: heavy ? 1.5 : 1.8, beads: cups,
        line: () => [[0, 0, 0], [9, 0, 6], [len * .4, -1, 7.4], [len * .77, -3, 8], [len, -5, 8], [len + 3, -4, 7]],
        draw(skin, beads) {
          skin.tube(p.opal, straight(long, girth), 0, p.pink, 1)
          if (!frozen) studs(beads, cups, s => girth(s / long), p.rose, p.plum)
          else for (const s of cups) {
            const q = girth(s / long)
            beads.tube('#4a4468', [[-s + 1, -q * .5, q * .7, q * .4], [-s - 1, -q * 1.25, q * .8, q * .34], [-s - 3.4, -q * 1.5, q * .8, .05]], 0, undefined, 2)
          }
        },
      })
    }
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
