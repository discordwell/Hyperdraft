// The Bull Sea Lion (Eumetopias jubatus), Act 1's thief: half a tonne of neck, a gold tooth, and a cheerful eye for what is
// yours. He hangs before Maren with his chest up and holds what he has taken in his teeth, fanned as she holds her hand
// (`n`: how many; the page draws them at `held0` to `held5`). Once he has dropped it all he is nothing but mouth (`turn`).
import * as T from 'three'
import { p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import type { Joint, Knot, XY } from '../sculpt.ts'
import { flesh, limber, maw, plump, soft, tooth, type Told } from './hunters_blue.ts'
import type { Made } from './make.ts'

const { sin, cos, max, min, PI } = Math
const { lerp, clamp, smoothstep: ease } = T.MathUtils
const COAT = '#7b4a35', DARK = '#4c2c2b', HAIR = '#b0713c', CHEST = '#d49a56', PALE = '#efcf95', PAD = '#d9a56a'
/** The tooth that is not his own, and his whiskers: all that is seen in the black of him at the foot of the map (skin/foot.ts). */
export const GOLD = '#ffc93c', WHISKER = '#f2d6a0'
/** The most he can hold. */
const MOST = 6

/** A lock of his mane on a skin that lies along x: `s` how far back its root is, `a` how far round from the near side, `out` how far its end stands off. */
const lock = (j: Joint, s: number, a: number, r: (s: number) => number, long: number, thick: number, out: number) => {
  const on = (k: number, off: number, wide: number): Knot => { const q = s + long * k, d = r(q) + off; return [-q, d * sin(a), d * cos(a) * .93, wide, wide * .8] }
  j.tube(HAIR, [on(-.2, -thick * .7, thick * .6), on(.12, -thick * .35, thick), on(.6, -thick * .15, thick * .72), on(1, out, .1)], 0, CHEST, 3)
}

function bull({ body, moves }: Rig) {
  const long = 214, trunk = body.joint(), lie = limber(trunk, long, 44)
  trunk.detail = true
  flesh(trunk, COAT, [[12, 0, 0, 30, 30], [-8, 0, 0, 38, 36], [-36, -2, 0, 50, 45], [-68, -4, 0, 58, 50], [-100, -3, 0, 53, 45], [-134, 0, 0, 38, 33], [-168, 1, 0, 21, 19], [-196, 0, 0, 11, 12], [-215, 0, 0, 6, 8]], CHEST, 30)
  // His mane, over his shoulders like a cape.
  const girth = new T.CatmullRomCurve3([33, 41, 53, 60.5, 56.5].map((r, i) => new T.Vector3(i * 26 - 12, r))), round = (s: number) => girth.getPoint(clamp((s + 12) / 104, 0, 1)).y
  trunk.tube(HAIR, Array.from({ length: 13 }, (_, i): Knot => { const q = -12 + i * 5.4, d = round(q); return [-q, -2.6 * ease(q, 0, 40), 0, d, d * .93] }), 0, CHEST, 1)
  for (let i = 0; i < 9; i++) lock(trunk, 44 + 6 * sin(i * 2.7), -1.7 + i * 3.4 / 8, round, 52 + 9 * sin(i * 4.1), 19, 5 + 3 * sin(i * 1.9))

  // Two that trail, each with its toes.
  const oars = [1, -1].map(s => {
    const j = body.joint(), blade = j.joint()
    blade.fin(s > 0 ? DARK : '#3d2327', soft([[10, 5], [-8, 8], [-26, 15], [-44, 20], [-50, 15], [-40, 9], [-52, 5], [-54, -1], [-41, -1], [-49, -9], [-44, -13], [-28, -8], [-8, -6], [10, -5]]), s * 2, 4)
    return { j, blade, s }
  })

  // The wings he flies with: as long as his neck, and broad to the wrist.
  const table = [[0, 0, 17], [.16, -2, 21], [.4, -5, 21], [.68, -3, 16], [.88, 4, 11], [1, 11, 8]] as const
  const across = (u: number) => {
    let i = 0
    while (i < table.length - 2 && table[i + 1]![0] < u) i++
    const [a, c, w] = table[i]!, [b, d, v] = table[i + 1]!, k = ease(u, a, b)
    return { mid: lerp(c, d, k), wide: lerp(w, v, k) * Math.sqrt(max(0, 1 - max(0, (u - .86) / .14) ** 2)) }
  }
  const reach = 122
  const wings = [1, -1].map(s => {
    const j = body.joint(), hold = limber(j, reach, 26), color = s > 0 ? DARK : '#3d2327'
    j.detail = true
    j.tube(color, Array.from({ length: 23 }, (_, i): Knot => {
      const u = lerp(-.08, 1, 1 - (1 - i / 22) ** 1.5), { mid, wide } = across(max(0, u))
      return [-u * reach, mid, 0, max(.1, wide), max(.1, lerp(9, 3, ease(u, 0, .5)))]
    }), 0, '#6d4540', 1)
    // The long bones in them.
    for (const k of [-1, 0, 1]) j.tube('#7d5148', plump([[-44, -5 + k * 7, 5, .3], [-70, -4 + k * 8, 4, 1.5], [-100, 2 + k * 5, 3.2, .3]], 6), 0, undefined, 1)
    return { j, hold, s }
  })

  const head = body.joint(), upper = head.joint(), jaw = head.joint(2, -12)
  upper.detail = jaw.detail = true
  flesh(upper, COAT, [[-34, 0, 0, 24, 25], [-14, 5, 0, 30, 29], [4, 6, 0, 28.4, 27.6], [20, 2, 0, 21, 22], [33, -1, 0, 16, 18], [44, -2, 0, 12, 14], [50, -2, 0, 5, 7], [51.4, -2, 0, .1]], PAD, 18)
  // The high forehead of an old bull, and his hair combed back over it.
  flesh(upper, HAIR, [[-46, 2, 0, 14, 18], [-24, 22, 0, 16, 18], [-7, 28, 0, 15, 17], [8, 23, 0, 11, 13], [18, 14, 0, 4, 6]], undefined, 12)
  for (const [y, z, long, thick] of [[31, 0, 44, 12], [24, 15, 42, 11], [25, -14, 40, 10]] as const) upper.tube(HAIR, [[6, y - 8, z * .7, 3], [-12, y, z, thick], [-14 - long * .55, y - 5, z * 1.3, thick * .8], [-14 - long, y - 3, z * 1.5, .1]], 0, undefined, 4)
  // The two cushions of his lip, and the nose over them.
  for (const s of [1, -1]) upper.oval(PALE, 37, -7, s * 9, 15.4, 11.4, 11.4, -.12, 0, PAD)
  upper.oval(p.pupil, 48, 6.4, 0, 7.4, 5.6, 9, -.3)
  upper.oval('#6d5a75', 48, 9.6, 3, 3.4, 1.3, 3.2, -.3, 1)
  for (const s of [1, -1]) upper.oval(p.plum, 51.6, 4.4, s * 4.4, 2, 1.5, 2)
  // Ears no larger than a thumb.
  for (const s of [1, -1]) {
    upper.tube(DARK, [[-15, 13, s * 23, 4.4], [-23, 11, s * 29, 4], [-31, 5, s * 31, 2.4], [-34, 1, s * 31, .1]], 0, undefined, 3)
  }
  flesh(jaw, COAT, [[-18, 2, 0, 14, 21], [-4, -4, 0, 13, 21], [14, -7, 0, 10, 16], [28, -6, 0, 7.4, 12], [37, -4, 0, 3.4, 6.4], [39, -3.4, 0, .1]], PAD, 14)
  flesh(jaw, '#d9617a', [[-2, 4, 0, 4, 11], [14, 2.4, 0, 4, 10], [28, .4, 0, 2.6, 6.6], [32, 0, 0, .1]], undefined, 6)
  const throat = maw(head, -4, -8, 34, 17, p.wine, '#3c2242')
  // One of the four is gold.
  const above = upper.joint(0, -9), below = jaw.joint(0, 1)
  tooth(above, [37, 0, 9], [36, -17, 10], 4)
  tooth(above, [38, 0, -9], [37, -16, -9], 3.6)
  for (const [x, z, l] of [[27, 13, 8], [19, 15, 7], [11, 17, 6]] as const) tooth(above, [x, 1, z], [x - 1, -l, z], 2.6)
  below.tube(GOLD, [[30, -1, 9, 3.8], [31, 7, 9.6, 2.8], [32, 14, 10, .1]], 0, undefined, 3)
  tooth(below, [31, -1, -8], [32, 12, -8], 3.4)
  for (const [x, z] of [[21, 12], [13, 14]] as const) tooth(below, [x, -1, z], [x, 6, z], 2.4)
  // Whiskers, long and pale, and turned up at their ends: he takes care of them.
  const beard = [1, -1].map(s => {
    const j = upper.joint(36, -5, s * 18)
    for (const [a, x, y, far] of [[.3, -2, 0, 58], [.72, 3, -4, 60], [1.12, 9, -6, 52]] as const) {
      const on = (u: number, off: number, wide: number): Knot => [x - far * u * cos(a) + off * sin(a), y - far * u * sin(a) - off * cos(a), s * 17 * sin(u * 2), wide]
      j.tube(WHISKER, [on(0, 0, 1.7), on(.3, 3, 1.5), on(.62, 4, 1.1), on(.86, 0, .8), on(1, -5, .1)], 1, undefined, 3)
    }
    return { j, s }
  })
  // The end of his grin runs up into his cheek.
  const smirk = upper.joint(8, -10, 27)
  smirk.tube(DARK, plump([[22, -5, -9, .4], [11, -7, -3, 1.8], [-3, -4.6, 0, 2.3], [-13, 3, -1.4, 2.3], [-17, 13, -3, .4]], 10), 0, undefined, 1)
  const cheeks = [1, -1].map(s => {
    const j = upper.joint(4, -5, s * 17)
    j.oval(COAT, 0, 0, 0, 17, 14, 12, 0, 0, PAD)
    return { j, s }
  })

  const looks = [1, -1].map(s => {
    const j = upper.joint(13, 13, s * 20), ball = j.joint(), lid = j.joint(), under = j.joint(), brow = upper.joint(12, 24, s * 21)
    j.detail = ball.detail = lid.detail = under.detail = s > 0
    j.rotation.y = s > 0 ? .12 : PI - .12
    j.oval(p.pupil, 0, 0, .6, 12.6, 12.2, 7)
    j.oval('#fff6de', 0, 0, 1.6, 11.6, 11.2, 7.2, 0, 1)
    ball.oval('#d9822b', 0, 0, 0, 7.8, 7.8, 1.6, 0, 1)
    ball.oval(p.pupil, 0, 0, 1, 5.4, 5.8, 1.5, 0, 1)
    ball.oval(p.foam, -2.4, 2.8, 2.6, 2.2, 1.9, .6, .2, 1)
    lid.oval(COAT, 0, 0, 1.6, 12.9, 8, 8.6)
    lid.tube(p.pupil, plump([[-11.4, -4, 5, .3], [-7, -6.7, 8.4, 1.2], [0, -8.2, 10, 1.5], [7, -6.7, 8.4, 1.2], [11.4, -4, 5, .3]], 10), 0, undefined, 1)
    under.oval(COAT, 0, 0, 2, 12.6, 5, 8.6)
    brow.tube('#96592f', plump([[-14, -4, -4, .6], [-7, 1.6, 1, 3.6], [2, 3, 2.4, 4], [13, -1, -1, .5]], 8), 0, undefined, 1)
    return { j, ball, lid, under, brow, s }
  })

  const bite = head.joint(42, -15, 12)
  bite.name = 'maw'
  // Where each of what he holds stands, fanned about his bite as they are in a hand.
  const held = Array.from({ length: MOST }, (_, i) => {
    const j = bite.joint()
    j.name = 'held' + i
    return j
  })
  const plates = held.map(j => {
    const plate = j.joint()
    plate.fin(p.paper, [[-23, -16], [23, -16], [23, 16], [-23, 16]], 0, 1)
    plate.fin('#e0a24a', [[-19, -12], [19, -12], [19, 12], [-19, 12]], .6, 1)
    return plate
  })

  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = 0, turn = 0, held: shown = 0 }: Told) => {
    const live = 1 - sink, rage = clamp(turn, 0, 1) * live, has = clamp(n, 0, MOST) * (1 - clamp(turn, 0, 1)), full = has / MOST
    const slow = t * 1.05, calm = 1 - max(strike, coil, recoil, sink)
    // Now and then he laughs to himself, with all of his neck.
    const mirth = ease(sin(t * .62), .72, .95) * calm * (1 - rage), shake = mirth * sin(t * 17)
    lie.turn(18, 22, u => lerp(1.16, .06, ease(u, .1, .86)) + .07 * sin(slow - u * 2.6) * live * (.3 + u) + .03 * shake * (1 - u)
      + coil * (.36 - .5 * u) - strike * (.72 - .8 * u) * (1 - u * .4) + recoil * (.42 - .9 * u) + rage * (.1 * sin(t * 2.4) + .06) * (1 - u) - sink * (.9 - .5 * u),
      { hold: .3, yaw: u => -.34 * (1 - u) + (.2 * sin(slow * .9 - u * 2) * u + .3 * recoil * u) * live, swell: u => 1 + (.022 * breath + .05 * rage * sin(t * 4.4) + .07 * rage) * ease(u, 0, .3) * (1 - ease(u, .5, .8)) + .06 * coil * (1 - u) })
    const [hx, hy, hz] = lie.at(-2, 4)
    head.position.set(hx + 16 + 12 * strike, hy + 6, hz + 8)
    head.scale.setScalar(1.5 + .1 * strike + .05 * rage)
    head.rotation.set(0, -.52 + .3 * strike - .1 * sin(slow * .5) * calm, -.1 + .05 * breath + .06 * sin(slow * .8) * live + .035 * shake + .3 * coil + .06 * strike + .5 * recoil + .16 * rage - .7 * sink)
    // With his mouth full he strikes with it full.
    const bites = ease(has, 0, 1), wide = lerp(1, .34, bites)
    const gape = max(.24 + .02 * breath * live, (.3 * bites + .13 * full) + .02 * shake) * (1 - rage) + (.34 * coil + 1.04 * strike) * wide * (1 - .4 * rage) + .24 * recoil + .2 * sink + rage * (1.02 + .1 * sin(t * 6.4))
    upper.rotation.z = gape * .42
    jaw.rotation.z = -gape * .72
    throat(gape * .42, -gape * .72)
    above.scale.y = clamp(gape * 3.4, .3, 1)
    below.scale.y = clamp(gape * 3 - .1, .02, 1)
    smirk.rotation.z = .1 * mirth + .1 * full
    smirk.scale.set(1, 1 - 1.9 * max(rage, .7 * recoil, sink), 1)
    for (const { j, s } of cheeks) j.scale.set(1 + .2 * full, 1 + .34 * full + .06 * mirth, s * s * (.8 + .42 * full))
    for (const { j, s } of beard) j.rotation.set(s * .12 * sin(t * 1.3), 0, .08 * sin(t * 1.7 + s) * live + .3 * strike - .4 * coil - .34 * recoil + .5 * rage + .2 * full)
    // Half shut, for he is pleased; wide open, for he is not.
    const open = clamp(.42 + .1 * full - .22 * mirth + .3 * coil + .4 * strike + .4 * rage - 1.5 * recoil - 1.2 * sink - ease(sin(t * .83), .985, 1) * calm, -.2, 1)
    for (const { ball, lid, under, brow, s } of looks) {
      ball.position.set(s * (3.4 - .8 * coil), -.4 - .8 * full, 7.6)
      ball.visible = open > .04
      ball.scale.setScalar(ball.visible ? 1 - .24 * rage : .01)
      lid.position.y = lerp(1.6, 17, open)
      lid.scale.set(lerp(1.06, 1, ease(open, -.2, .1)), lerp(1.6, .7, ease(open, -.2, .8)), 1)
      lid.rotation.z = s * (-.2 - .3 * rage)
      under.position.y = -12.4 + 4 * (1 - rage) * live + 2.4 * mirth + 5 * recoil
      brow.position.y = 29 + (s > 0 ? 3 : 0) + 3 * sin(slow * .7) * calm * (1 - rage) - 7 * max(rage, .7 * strike)
      brow.rotation.z = .02 - .5 * max(rage, .8 * strike)
    }
    for (const { j, hold, s } of wings) {
      const far = s < 0 ? 1 : 0, own = slow * .9 + far * .7
      const rest = (u: number) => (far ? 1.9 : 1.02) - .5 * u + .14 * sin(own) + .2 * sin(own - 1.1 - u * 1.4) * u
      const back = (u: number) => (far ? .8 : .1) - .5 * u
      // The near one comes round with his neck, flat of the hand first.
      const slap = (u: number) => (far ? 1.3 : 2.5) + .5 * u
      const way = (u: number) => {
        let a = lerp(rest(u), back(u), coil)
        a = lerp(a, slap(u), strike)
        a = lerp(a, (far ? 2.6 : 1.9) + .8 * u, recoil)
        a = lerp(a, (far ? 2.3 : .7) + (.16 + .1 * u) * sin(t * 5 + far), rage * calm)
        return lerp(a, .5 - .8 * u + far * .5, sink)
      }
      j.position.set(...lie.at(66 - 6 * far, -20, s * 34))
      hold.turn(0, 0, way, { yaw: u => s * (-.5 + .3 * u + .2 * strike) })
    }
    for (const { j, blade, s } of oars) {
      j.position.set(...lie.at(long - 6, 0, s * 5))
      j.rotation.z = lie.ahead(long - 8)
      blade.rotation.set(.3, .4 * sin(slow * 1.3 + s * .5) * live, s * (.24 + .1 * sin(slow * 1.1)) + .5 * strike - .3 * coil)
    }
    held.forEach((j, i) => {
      const fan = lerp(.06, -1.5, has < 1.5 ? .4 : clamp((i + .5) / max(1, has), 0, 1))
      j.position.set(31 * cos(fan), 31 * sin(fan), 3 - i * 1.4)
      j.rotation.z = fan
      plates[i]!.visible = shown > i + .5
      plates[i]!.scale.setScalar(shown > i + .5 ? 1 : 0)
    })
    body.rotation.set(.04 * sin(slow * .6) * live, 0, .02 * breath + .1 * recoil - .4 * sink)
    body.position.set(30 * strike - 16 * coil - 14 * recoil - 60 * leave, 3 * breath * live + 4 * sin(slow) * live - 8 * strike - 26 * sink, 0)
    body.scale.set(1, 1, 1)
  })
}

export const seaLion = {
  sea_lion: { home: 'blue', make: bull },
} satisfies Record<string, Made>
