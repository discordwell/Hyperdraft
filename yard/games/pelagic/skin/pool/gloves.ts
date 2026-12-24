// Gloves, who holds the foot of the Blue as Broadbill does, and the Silkies that go about with him: an oceanic whitetip
// (Carcharhinus longimanus) and silky sharks (C. falciformis). He is slow and polite and keeps his mouth shut; what he is
// shows in his two long white-ended fins. Once his own blood is too much for his pack he holds them to his chest, bitten,
// and that is how he stays (`n`: 0 before, 1 after; the way between is played).
import * as T from 'three'
import { p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import { eye, type Joint, type Knot, type XY } from '../sculpt.ts'
import { blend, flesh, limber, maw, plump, soft, tooth, type Told } from './hunters_blue.ts'
import { gapes } from '../jaws.ts'
import type { Made } from './make.ts'

const { sin, cos, max, min } = Math
const { lerp, clamp, smoothstep: ease } = T.MathUtils
const WHITE = p.foam, STAIN = '#d9546c', GASH = '#8f1f3a'

/** The part of an outline that lies past `from` on the way to `to`, its near edge a little ragged. */
function beyond(points: XY[], from: XY, to: XY): XY[] {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]], far = Math.hypot(dx, dy)
  const past = ([x, y]: XY) => ((x - from[0]) * dx + (y - from[1]) * dy) / far
  const out: XY[] = [], cuts: number[] = []
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length]!, u = past(a), v = past(b)
    if (u >= 0) out.push(a)
    if (u >= 0 !== v >= 0) {
      const k = u / (u - v)
      out.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k)])
      cuts.push(out.length - 1)
    }
  })
  if (cuts.length !== 2) return out
  // From where it leaves to where it comes back in.
  const [a, b] = [out[cuts[0]!]!, out[cuts[1]!]!], ends = cuts[1]! === cuts[0]! + 1
  const [s, e] = ends ? [a, b] : [b, a]
  const steps = Math.max(4, 2 * Math.round(Math.hypot(e[0] - s[0], e[1] - s[1]) / 10))
  const ragged = Array.from({ length: steps }, (_, i): XY => { const k = (i + 1) / (steps + 1), o = (i % 2 ? -1 : 1) * min(3.2, far * .12); return [lerp(s[0], e[0], k) + dx / far * o, lerp(s[1], e[1], k) + dy / far * o] })
  if (ends) out.splice(cuts[1]!, 0, ...ragged)
  else out.push(...ragged)
  return out
}
/** A fin dipped in white from `from` on. */
function dipped(j: Joint, coat: string, points: XY[], z: number, depth: number, from: XY, to: XY, tip: string) {
  const all = soft(points)
  j.fin(coat, all, z, depth)
  j.fin(tip, beyond(all, from, to), z, depth * 1.22)
}

function whitetip({ body, moves }: Rig) {
  const coat = '#a3917a', back = '#7f6e5e', belly = '#f0ead8', fin = '#8f7e69', long = 176, reach = 142
  const trunk = body.joint(), lie = limber(trunk, long, 34)
  flesh(trunk, coat, [[24, 1, 0, 25, 22], [6, 3, 0, 31, 25], [-20, 5, 0, 35.5, 27], [-52, 4, 0, 32, 24], [-88, 2, 0, 22.4, 16], [-122, 0, 0, 13, 9], [-152, 0, 0, 7.6, 5.4], [-177, 0, 0, 5.6, 3.4]], belly, 26)
  for (let i = 0; i < 5; i++) trunk.tube(back, [[10 - i * 5.4, 13, 22.4, .3], [8 - i * 5.4, 2, 25, 1.7], [10 - i * 5.4, -12, 21.6, .3]], 0, undefined, 2)
  // Tall and round, where another shark's is a blade.
  dipped(trunk, fin, [[-14, 33], [-23, 54], [-35, 74], [-49, 87], [-62, 87], [-69, 76], [-68, 58], [-69, 44], [-78, 28]], 0, 4, [-44, 64], [-56, 92], WHITE)
  dipped(trunk, fin, [[-112, 13], [-120, 24], [-129, 27], [-133, 21], [-134, 8]], 0, 2, [-122, 20], [-130, 30], WHITE)
  dipped(trunk, fin, [[-108, -13], [-119, -26], [-130, -30], [-133, -23], [-128, -9]], 0, 2, [-119, -22], [-130, -34], WHITE)
  dipped(trunk, fin, [[-74, -21], [-86, -36], [-100, -40], [-103, -32], [-94, -17]], 7, 2.4, [-90, -31], [-102, -42], WHITE)
  dipped(trunk, fin, [[-166, 5], [-181, 20], [-199, 45], [-216, 68], [-227, 73], [-230, 63], [-220, 45], [-217, 40], [-203, 17], [-194, 0]], 0, 3, [-206, 47], [-224, 76], WHITE)
  dipped(trunk, fin, [[-164, -4], [-178, -17], [-192, -36], [-203, -42], [-208, -34], [-201, -18], [-194, 2]], 0, 3, [-191, -28], [-204, -46], WHITE)

  // The two that he is named for: as long as the rest of him is high, broad to their very ends, and white from the wrist.
  const table = [[0, 1, 14], [.2, -1, 17], [.45, -2, 19.6], [.7, 0, 22.4], [.86, 3, 22.6], [1, 5, 22]] as const
  const across = (u: number) => {
    let i = 0
    while (i < table.length - 2 && table[i + 1]![0] < u) i++
    const [a, c, w] = table[i]!, [b, d, v] = table[i + 1]!, k = ease(u, a, b)
    return { mid: lerp(c, d, k), wide: lerp(w, v, k) * Math.sqrt(max(0, 1 - max(0, (u - .84) / .16) ** 2)) }
  }
  const gloves = [1, -1].map(s => {
    const j = body.joint(), hold = limber(j, reach, 40), sleeve = s > 0 ? coat : back
    const cloth = (to: Joint, color: string, from: number, till: number, over: number) => to.tube(color, Array.from({ length: 25 }, (_, i): Knot => {
      const u = lerp(from, till, 1 - (1 - i / 24) ** 1.6), { mid, wide } = across(u)
      return [-u * reach, mid, 0, max(.1, wide + over * .4), max(.1, 3.8 - 1.2 * u + over)]
    }), 0, undefined, 1)
    // No clean edge to what they are dipped in: it runs up toward the arm in points and spots.
    const ragged = (to: Joint, color: string, u: number, deep: number, thick: number) => {
      const { mid, wide } = across(u)
      for (let i = 0; i < 7; i++) {
        const y = mid + wide * (-.8 + i * .267), h = wide * .13, x = -u * reach
        to.fin(color, [[x - 3, y - h], [x - 3, y + h], [x + deep * [.7, 1.2, .6, 1.5, .9, 1.3, .6][i]!, y + (i % 2 ? 1 : -1)]], 0, thick)
      }
    }
    cloth(j, sleeve, -.07, .7, 0)
    cloth(j, WHITE, .57, 1, .8)
    ragged(j, WHITE, .57, 6, 3.9)
    for (const [x, y, r] of [[-67, -13, 2.6], [-66, 9, 3], [-58, -3, 2.1], [-70, 17, 1.8], [-52, 11, 1.4]] as const) j.oval(WHITE, x, y, 0, r * 1.3, r, 4.6)
    for (const [x, y, r] of [[-92, -13, 1.9], [-91, 13, 2.2], [-99, 4, 1.4]] as const) j.oval(sleeve, x, y, 0, r * 1.3, r, 4.6)
    // The three seams on the back of the hand.
    for (const k of [-1, 0, 1]) j.tube('#b4bdbb', [[-104, 1 + k * 8, 3.4, .3], [-114, 1 + k * 8.6, 3.8, 1], [-124, 2 + k * 7.6, 3.2, .3]], 0, undefined, 2)
    // Where they have been at him the ends of them are no longer white.
    const stain = body.joint(), smear = limber(stain, reach, 40)
    cloth(stain, STAIN, .84, 1, 1.6)
    ragged(stain, STAIN, .84, 6, 4)
    for (const [x, y, r] of [[-107, 12, 2.6], [-105, -10, 2.2], [-110, 2, 1.8]] as const) stain.oval(STAIN, x, y, 0, r * 1.5, r, 5)
    return { j, hold, stain, smear, s }
  })

  // What his pack has taken out of him.
  const bites = ([[52, 13, 25, 1], [92, 2, 17.4, .78], [30, -6, 27, .7]] as const).map(([s, up, near, size]) => {
    const j = body.joint()
    // Two rows of teeth, facing.
    for (const way of [1, -1]) {
      const arc = (r: number, n: number, jag: number) => Array.from({ length: n }, (_, i): XY => { const a = lerp(-1.15, 1.15, i / (n - 1)), q = r + (i % 2 ? jag : 0); return [way * (3 + q * cos(a)), q * 1.15 * sin(a)] })
      j.fin(GASH, [...arc(9, 11, 2.8), ...arc(6, 7, 0).reverse()], 0, 1.8)
    }
    return { j, s, up, near, size }
  })
  // What is in the water about him comes out of here (client/board/gloves.ts).
  const open = body.joint()
  open.name = 'tip'

  const head = body.joint(), upper = head.joint(), jaw = head.joint(2, -11)
  upper.fin(p.wine, [[-4, -3], [0, 3], [28, 4], [34, 1], [16, -3]], 0, 9)
  jaw.fin(p.wine, [[-4, 0], [12, -1], [22, -1.4], [20, -5], [0, -6]], 0, 8)
  // A short snout, as blunt as a thumb, well out over the mouth.
  flesh(upper, coat, [[-26, 10, 0, 14, 15], [-8, 8, 0, 23.4, 22.6], [14, 9, 0, 21.4, 23], [32, 9.6, 0, 16.4, 21], [46, 8.6, 0, 12, 16.6], [54, 7.2, 0, 7.4, 10.6], [57.6, 6.4, 0, .1]], belly, 20)
  flesh(jaw, coat, [[-20, 2, 0, 12.4, 19], [-4, -2.6, 0, 10, 19.6], [13, -4, 0, 7.4, 17.4], [26, -2.6, 0, 4.8, 12], [32, -1.2, 0, 2, 6], [33.4, -.8, 0, .1]], belly, 14)
  const above = upper.joint(0, -5), below = jaw.joint(0, 1)
  for (let i = 0; i < 6; i++) {
    const x = 37 - i * 6, z = [7, 13, 16.4, 18, 18.6, 18.4][i]!
    above.fin(WHITE, [[x - 3.6, 1.5], [x + 3.4, 1.5], [x - 1.4, -9.4 + .7 * i]], z, 1.5)
    if (i < 5) tooth(below, [x - 9, -1, z - 1.6], [x - 10.4, 7.4 - .5 * i, z - 1.6], 1.5)
  }
  // The line of his mouth goes up at the corner, and stays so.
  upper.tube(blend(back, p.wine, .5), plump([[36, -4.6, 14.6, .4], [27, -7.6, 18.4, 1.2], [12, -9.4, 21, 1.5], [0, -7, 22.4, 1.5], [-6, -2, 22.8, .4]], 10), 0, undefined, 1)
  upper.tube(back, [[45, 3.4, 13.6, .3], [42, .6, 15.6, 1.7], [38, 2, 17, .3]], 0, undefined, 2)
  eye(upper, 19, 12, 19.2, 8, '#efd98a')
  const lid = upper.joint(19, 12, 19.6)
  lid.oval(back, 0, -.8, 0, 10.6, 6.2, 8.6, .1)
  lid.oval(coat, 0, .5, 0, 11, 6.4, 9, .1)
  upper.tube(back, [[10, 3, 22.4, .3], [18, 1, 23, 1.1], [27, 3, 21, .3]], 0, undefined, 2)
  const throat = maw(head, -6, -6, 30, 14, p.wine, '#3c2242')

  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = 0, then }: Told) => {
    const live = 1 - sink, mad = clamp(n, 0, 1), dread = clamp((then ?? n) - n, 0, 1) * live
    const slow = t * .9, calm = 1 - max(strike, coil, recoil, sink), shiver = mad * live * sin(t * 11)
    lie.turn(26, 0, u => .06 * u + .42 * coil * u - .3 * strike * u + 1.1 * recoil * (u - .3) + .5 * sink * u + .42 * mad * live * (u - .2) + .16 * dread * u,
      { yaw: u => (.5 * sin(slow - u * 1.8) * (1 + .5 * mad) + .6 * leave * sin(leave * 16 - u * 3)) * live * u + .3 * recoil * u })
    const [hx, hy] = lie.at(-6, 2)
    head.position.set(hx + 16 * strike, hy + 3 * strike, 0)
    head.scale.setScalar(1.06 + .22 * strike)
    head.rotation.set(0, .16 * mad * live * sin(t * .8), lie.ahead(0) + .02 * breath + .2 * strike - .16 * coil + .2 * recoil - .1 * mad * live)
    const gape = .012 * breath * live + .16 * coil + .78 * strike + .24 * recoil + .16 * sink + .12 * mad * live
    upper.rotation.z = gape * .5
    jaw.rotation.z = -gape * .92
    throat(gape * .5, -gape * .92)
    above.scale.y = below.scale.y = clamp(gape * 2.6 - .1, .02, 1)
    // He looks at everything from under his lids, until he is afraid.
    const awake = clamp(.3 + .3 * coil + .7 * strike + .5 * dread + .8 * mad - 1.4 * recoil - sink, -.35, 1) - .5 * ease(sin(t * .37), .985, 1) * calm
    lid.position.y = 12 + lerp(1.8, 11.4, awake)
    lid.scale.y = lerp(1.3, .5, max(0, awake))
    for (const { hold, j, stain, smear, s } of gloves) {
      const far = s < 0 ? 1 : 0, own = slow * .9 + far * .8
      const rest = (u: number) => (far ? 1.62 : 1.08) - .42 * u + (.12 * sin(own) + .13 * sin(own - 1 - u * 1.5) * u)
      const wideOut = (u: number) => (far ? 2.5 : .5) + (far ? .4 : -.4) * u
      const swept = (u: number) => (far ? .75 : .42) - .3 * u
      const guard = (u: number) => (far ? 1.9 : 1.6) + 1.9 * ease(u, .05, .95)
      // Held to the chest: down to the elbow, and then back up under his chin.
      const held = (u: number) => (far ? 1.4 : .95) + (far ? 2.3 : 3) * ease(u, .02, .95) + .03 * shiver * u
      const limp = (u: number) => -.6 - .7 * u + far * .4
      const way = (u: number) => {
        let a = lerp(rest(u), held(u), max(mad, .22 * dread))
        a = lerp(a, wideOut(u), coil * (1 - .75 * mad))
        a = lerp(a, swept(u), strike * (1 - .55 * mad))
        a = lerp(a, guard(u), recoil)
        return lerp(a, limp(u), sink) - .5 * leave * (1 - u)
      }
      const tuck = max(mad, recoil) * live
      const yaw = (u: number) => s * lerp(-.42 + .12 * sin(own) - .25 * coil, .1 + .35 * ease(u, .3, .8), tuck)
      for (const [part, it] of [[j, hold], [stain, smear]] as const) {
        part.position.set(...lie.at(10 + far * -6, -16, s * lerp(19, 23, tuck)))
        it.turn(0, 0, way, { yaw })
      }
      stain.visible = mad > .3
      j.scale.setScalar(1 - .12 * tuck)
      stain.scale.copy(j.scale)
    }
    for (const { j, s, up, near, size } of bites) {
      j.visible = mad > .02
      j.position.set(...lie.at(s, up, near))
      j.rotation.z = lie.ahead(s)
      j.scale.setScalar(max(.01, size * ease(mad, 0, .7)))
    }
    open.position.set(...lie.at(52, 8, 26))
    const up = ease(leave, .2, 1)
    body.rotation.set(.08 + .03 * sin(slow * .7) * live, -.3 + .05 * sin(slow * .5) * live + .14 * strike, .015 * breath - .26 * coil + .1 * strike + .26 * recoil - .3 * sink + .5 * up)
    body.position.set(24 * strike - 12 * coil - 12 * recoil + 60 * up + .5 * shiver, 2 * breath + 5 * coil - 20 * sink + 90 * up, 0)
    body.scale.set(1, 1, 1)
  })
}

// A Silky. As lean as he is heavy, smooth as its name, and it goes in small quick rounds with its teeth showing.
function silky({ body, moves }: Rig) {
  const coat = '#5f6f7a', dark = '#46545f', belly = '#dfe5dc', long = 118
  const trunk = body.joint(), lie = limber(trunk, long, 26)
  flesh(trunk, coat, [[14, 0, 0, 13.4, 12], [2, 0, 0, 16.6, 14], [-18, 0, 0, 18, 14.4], [-44, 0, 0, 15, 11.4], [-74, 0, 0, 9, 6.4], [-98, 0, 0, 5.2, 3.6], [-119, 0, 0, 4, 2.4]], belly, 18)
  for (let i = 0; i < 4; i++) trunk.tube(dark, [[3 - i * 4, 6, 12.8, .3], [1.6 - i * 4, 0, 14.4, 1.2], [3 - i * 4, -7, 12.6, .3]], 0, undefined, 2)
  trunk.fin(coat, soft([[-30, 14], [-42, 31], [-53, 40], [-58, 38], [-55, 25], [-58, 11]]), 0, 2.4)
  trunk.fin(dark, soft([[-82, 6], [-91, 12], [-100, 12], [-94, 4]]), 0, 1.4)
  trunk.fin(dark, soft([[-78, -7], [-89, -15], [-98, -16], [-92, -4]]), 0, 1.4)
  trunk.fin(coat, soft([[-110, 3], [-122, 14], [-136, 32], [-149, 48], [-154, 45], [-146, 28], [-134, 8], [-131, 0], [-135, -13], [-143, -26], [-138, -28], [-124, -14], [-110, -3]]), 0, 2)
  const fins = [1, -1].map(s => {
    const j = body.joint()
    j.fin(s > 0 ? coat : dark, soft([[11, 3], [-8, 2], [-28, -12], [-50, -34], [-62, -50], [-57, -53], [-36, -42], [-14, -24], [4, -9]]), 0, 2.2)
    return { j, s }
  })
  const head = body.joint(), jaw = head.joint(1, -6)
  jaw.fin(p.wine, [[-3, 0], [6, .4], [15, 0], [13, -2], [0, -3]], 0, 5)
  flesh(jaw, coat, [[-11, 1, 0, 7, 9.6], [0, -2.4, 0, 5.8, 10], [12, -2.8, 0, 4.2, 8], [21, -1.4, 0, 2.6, 4.6], [24, -.6, 0, .1]], belly, 10)
  flesh(head, coat, [[-15, 0, 0, 13.6, 12], [-3, 2, 0, 14, 12.8], [11, 3, 0, 12, 12], [25, 2.4, 0, 8.6, 9.4], [37, .6, 0, 5.2, 6.4], [45, -.6, 0, 2.4, 3], [47, -1, 0, .1]], belly, 16)
  for (let i = 0; i < 5; i++) {
    const x = 26 - i * 5, z = [5.6, 8.4, 10, 10.8, 11][i]!
    head.fin(WHITE, [[x - 2.4, -4.4], [x + 2.4, -4.4], [x - 1.2, -10.4 + .5 * i]], z, 1.1)
    if (i < 4) jaw.fin(WHITE, [[x - 6, -.4], [x - 1.6, -.4], [x - 4.6, 5]], z - 1.2, 1.1)
  }
  eye(head, 13, 6.4, 10, 6.2, '#c9e58a')
  head.tube(dark, [[34, .6, 6, .3], [32, -1, 7.2, 1.1], [29, -.4, 8, .3]], 0, undefined, 2)
  const throat = maw(head, -4, -4, 19, 9, p.wine, '#3c2242')
  moves.push(({ t, breath, strike, coil, recoil, sink, leave }: Told) => {
    const live = 1 - sink, swim = t * 2.5
    // It bites and shakes what it has.
    const shake = strike * sin(t * 24) * .3
    // Before it goes in it does what they do: back bent, chin up, fins down.
    lie.turn(18, 0, u => .05 * u + .6 * coil * (u - .1) - .16 * strike * u + 1.2 * recoil * (u - .35) + .5 * sink * u, { yaw: u => (.52 * sin(swim - u * 2.8) * (1 - .4 * coil) + shake) * live * u })
    const [hx, hy] = lie.at(-4, 1)
    head.position.set(hx + 7 * strike, hy, 0)
    head.scale.setScalar(1.1 + .22 * strike)
    head.rotation.set(0, -.12 * sin(swim) * live + shake, lie.ahead(0) + .24 * coil + .34 * strike + .2 * recoil)
    const gape = gapes(strike, .1 + .02 * breath, 1.05) + .18 * coil + .3 * recoil + .2 * sink
    jaw.rotation.z = -gape
    throat(-.04, -gape)
    for (const { j, s } of fins) {
      j.position.set(...lie.at(10, -9, s * 10))
      j.rotation.set(0, s * .34, .04 + .07 * sin(t * 1.6 + s) * live + .34 * coil - .4 * strike + .6 * recoil + (s < 0 ? .3 : 0) - .8 * sink)
    }
    body.rotation.set(.06, -.24 + .06 * sin(swim * .5) * live, .015 * breath + .04 * strike + .26 * recoil - .3 * sink + .6 * leave)
    body.position.set(18 * strike - 7 * coil - 9 * recoil + 60 * leave, 1.3 * breath + 3 * coil - 18 * sink + 60 * leave, 0)
    body.scale.set(1, 1, 1)
  })
}

export const gloves = {
  gloves: { home: 'blue', make: whitetip },
  silky: { home: 'blue', make: silky },
} satisfies Record<string, Made>
