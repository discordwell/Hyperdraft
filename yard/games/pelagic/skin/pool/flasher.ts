// The Flasher (Taningia danae, the Dana octopus squid), Act 2's thief of a colour: a red cloak of fins, eight arms with hooks
// and no tentacles, and at the ends of two of them the largest lamps any animal has, each behind lids of its own. She holds
// them up before her as a boxer holds his fists. One burns in the colour she is blinding (`n`: 0 white, 1 Glow, 2 Drift,
// 3 Heat; the second lamp's times 4, once it is open too); her blow is the flash.
import * as T from 'three'
import { p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import { round, straight, strikesWith } from '../reach.ts'
import type { Joint, Knot, XY } from '../sculpt.ts'
import { flesh, limber, plump, tooth, type Told } from './hunters_blue.ts'
import type { Made } from './make.ts'

const { sin, cos, max, min, abs, PI, round, floor } = Math
const { lerp, clamp, smoothstep: ease } = T.MathUtils
const COAT = '#b42a3c', BACK = '#7c1b3a', DEEP = '#4c1230', FLUSH = '#ee7a5c', CLAW = '#ffe3a8', LID = '#3a0f2c'
/** What a lamp burns in: white, Glow, Drift, Heat; and out. */
const BURNS = [['#fff7bd', '#ffffff'], ['#a6ec57', '#f0ffd0'], ['#a98cff', '#ece2ff'], ['#ffa52b', '#ffeeb0'], ['#8b7a78', '#a99a92']] as const
const OUT = 4

const show = (j: T.Object3D, k: number) => { j.visible = k > .02; j.scale.setScalar(max(.01, k)) }
/** A star of so many points. */
const star = (n: number, far: number, near: number): XY[] => Array.from({ length: 2 * n }, (_, i) => {
  const a = i * PI / n, r = i % 2 ? near : far * (.78 + .22 * cos(i * 2.6))
  return [r * cos(a), r * sin(a)]
})

/** A lamp as big as a fist, its face along x, and the two lids that shut on it. */
function lamp(j: Joint, r: number) {
  const turned = j.joint(), flat = 'parts' in j
  turned.detail = j.detail = false
  turned.smooth = j.smooth = true
  turned.oval(DEEP, -5, 0, 0, r * 1.02, r * .98, r * .98, 0, 0, BACK)
  const bulbs = BURNS.map(([color, core]) => {
    const bulb = turned.joint()
    bulb.oval(color, 0, 0, 0, r * .95, r * .95, r * .95, 0, 1)
    bulb.oval(core, r * .4, 0, r * .1, r * .62, r * .6, r * .66, 0, 1)
    return bulb
  })
  const lids = [1, -1].map(s => {
    const lid = turned.joint()
    if (!flat) lid.paint(new T.SphereGeometry(r * 1.06, 26, 9, 0, 2 * PI, 0, PI / 2).rotateX(s > 0 ? 0 : PI), LID, 0, s > 0 ? undefined : BACK)
    // Its edge, thick as a lip.
    lid.tube('#8d2747', Array.from({ length: 13 }, (_, i): Knot => { const a = -PI / 2 + i * PI / 12; return [r * 1.05 * cos(a), s * 1.2, r * 1.05 * sin(a), 1.9] }), 0, undefined, 2)
    return { lid, s }
  })
  // The strokes its light goes out in while it burns.
  const rays = BURNS.slice(0, OUT).map(([color]) => {
    const ray = j.joint()
    for (let i = 0; i < 9; i++) {
      const a = i * 2 * PI / 9 + .2, from = r * 1.42, to = r * (i % 2 ? 1.74 : 1.96), [c, d] = [cos(a), sin(a)]
      ray.tube(color, [[from * c, from * d, 0, .6], [(from + to) / 2 * c, (from + to) / 2 * d, 0, 2.4], [to * c, to * d, 0, .6]], 1, undefined, 2)
    }
    return ray
  })
  const burst = j.joint(), wide = burst.joint(0, 0, -r * 1.5), tight = burst.joint(0, 0, -r * 1.2)
  const stars = BURNS.slice(0, OUT).map(([color, core]) => {
    const a = wide.joint(), b = tight.joint()
    a.fin(color, star(11, r * 4.6, r * 2), 0, 1, 1)
    b.fin(core, star(9, r * 3, r * 1.5), 0, 1, 1)
    return [a, b] as const
  })
  return { turned, burst,
    /** `open` 0 to 1, `flash` how far its light is out of it, in which of `BURNS`. */
    burn(shows: number, flash: number, of: number, t: number) {
      // Drawn once and still, they stand further open: she is known by them.
      const open = flat && of < OUT ? lerp(.5, 1, shows) : shows
      rays.forEach((ray, i) => { ray.rotation.z = -t * .3; show(ray, i === of && flash < .05 && !(flat && of === 0) ? ease(open, .3, .5) * (1 + .05 * sin(t * 5)) : 0) })
      bulbs.forEach((b, i) => { b.visible = i === of; b.scale.setScalar(i === of ? 1 : .01); if (flat && i === of) b.scale.y = max(.12, open) })
      for (const { lid, s } of lids) lid.rotation.z = s * lerp(.05, 1.5, open)
      stars.forEach(([a, b], i) => { show(a, i === of ? flash * (1 + .07 * sin(t * 43)) : 0); show(b, i === of ? flash * (1 + .1 * sin(t * 57 + 1)) : 0) })
      wide.rotation.z = t * .5
      tight.rotation.z = -t * .7
    } }
}

function flash({ body, moves }: Rig) {
  const long = 188, trunk = body.joint(), lie = limber(trunk, long, 36)
  trunk.detail = true
  flesh(trunk, COAT, [[10, 0, 0, 33, 32], [2, 0, 0, 41, 39], [-22, 0, 0, 47, 43], [-58, 1, 0, 48, 43], [-98, 1, 0, 41, 36], [-136, 0, 0, 27, 24], [-168, 0, 0, 12, 12], [-186, 0, 0, 3.4, 4], [-189, 0, 0, .1]], FLUSH, 26, 4)
  // The edge of the cloak, where her head comes out of it.
  trunk.tube(BACK, Array.from({ length: 21 }, (_, i): Knot => { const a = i * PI / 10; return [4 + 6 * cos(a), 41 * sin(a), 38 * cos(a), 4.4] }), 0, undefined, 1)

  // Fins as long as she is, like a cloak held open.
  const span = 116, chord = [[0, 78, 0], [.14, 86, 1], [.36, 84, 3], [.6, 70, 6], [.8, 48, 10], [.93, 24, 13], [1, .1, 14]] as const
  const across = (u: number) => {
    let i = 0
    while (i < chord.length - 2 && chord[i + 1]![0] < u) i++
    const [a, w, c] = chord[i]!, [b, v, d] = chord[i + 1]!, k = (u - a) / (b - a)
    return { wide: lerp(w, v, k), mid: lerp(c, d, k) }
  }
  const fins = [1, -1].map(s => {
    // `s` 1: the near one, that hangs; its back edge is up its own line.
    const j = body.joint(), hold = limber(j, span, 20), color = s > 0 ? '#c93a45' : '#8f2040'
    j.detail = true
    j.tube(color, Array.from({ length: 19 }, (_, i): Knot => { const u = 1 - (1 - i / 18) ** 1.4, { wide, mid } = across(u); return [-u * span, s * mid, 0, max(.1, wide), max(.1, lerp(9, 2.2, ease(u, 0, .7)))] }), 0, s > 0 ? FLUSH : COAT, 1)
    for (let i = 0; i < 6; i++) {
      const k = (i - 2.5) / 2.5
      const on = (u: number, wide: number): Knot => { const { wide: w, mid } = across(u); return [-u * span, s * mid + k * .84 * w, lerp(8, 2.4, ease(u, 0, .7)) * Math.sqrt(1 - (k * .84) ** 2) + .4, wide, .8] }
      j.tube(s > 0 ? '#98263f' : BACK, [on(.2, .3), on(.42, 1.7), on(.64, 1.4), on(.84, .2)], 0, undefined, 2)
    }
    return { j, hold, s }
  })

  const head = body.joint()
  head.detail = true
  flesh(head, COAT, [[-30, 0, 0, 30, 28], [-12, 1, 0, 34, 32], [8, 0, 0, 33, 31], [24, -2, 0, 26, 25], [34, -3, 0, 16, 16], [37, -3, 0, .1]], FLUSH, 14)
  // What the arms close round.
  const gullet = head.joint(33, -4)
  gullet.oval(DEEP, 0, 0, 0, 15, 17, 17)
  const beak = [1, -1].map(s => { const j = gullet.joint(8, 0, 2); j.fin('#2b1a33', [[-6, 0], [2, s * 11], [17, s * 5], [20, -s * 2], [8, 0]], 0, 9); return { j, s } })

  // Six arms, and a row of hooks down each.
  const arms = ([[.75, -14, .74, 112, 1.0], [-.1, -14, .1, 96, 0], [-.95, -10, -.86, 104, 0], [.2, 15, .3, 108, 0], [-.35, 17, -.32, 118, 0], [-1.15, 13, -1.12, 124, 0]] as const).map(([a, z, lean, far], i) => {
    const j = head.joint(), hold = limber(j, far, 24), near = z > 0, r = near ? 11.5 : 10
    j.detail = false
    j.smooth = near
    j.tube(near ? i % 2 ? COAT : '#c4353f' : BACK, plump([[6, 0, 0, r], [-far * .1, 0, 0, r], [-far * .4, 0, 0, r * .74], [-far * .75, 0, 0, r * .42], [-far, 0, 0, .4]], 12), 0, near ? undefined : DEEP, 1)
    for (let k = 0; k < 7; k++) {
      const q = far * (.2 + .105 * k), w = lerp(r * .9, r * .36, k / 7)
      tooth(j, [-q, w * .7, w * .5], [-q - 4 + k * .3, w * .8 + 8.6 - .7 * k, w * .5 + 1], 2.5 - .2 * k, CLAW, 2)
    }
    // It is one of the hooked ones that goes out after Maren, never a lamp.
    if (i === 4) {
      const long = far + 30, rows = Array.from({ length: 11 }, (_, k) => long * (.16 + .072 * k)), girth = (u: number) => r * (1 - .74 * u) * round(u)
      strikesWith(body, {
        rest: j, long, root: 26, end: 20, broad: 1.35, beads: rows,
        line: () => Array.from({ length: 12 }, (_, k) => hold.at(far * k / 11)),
        draw(skin, beads) {
          skin.tube('#c4353f', straight(long, girth, 46), 0, DEEP, 1)
          for (const [k, q] of rows.entries()) { const w = girth(q / long); tooth(beads, [-q, -w * .6, w * .5], [-q - 5, -w * .8 - 9 + .5 * k, w * .5 + 1], 2.7 - .14 * k, CLAW, 2) }
        },
      })
    }
    return { j, hold, root: [24, 17 * sin(a) - 4, z] as const, lean, i, near }
  })

  // The two that carry the lamps.
  const fists = [1, -1].map((s, i) => {
    const j = head.joint(), far = s > 0 ? 128 : 134, hold = limber(j, far, 28)
    j.detail = true
    j.tube(s > 0 ? COAT : BACK, plump([[8, 0, 0, 14], [-10, 0, 0, 14], [-far * .4, 0, 0, 11.4], [-far * .75, 0, 0, 8.4], [-far * .97, 0, 0, 7.6], [-far, 0, 0, .3]], 16), 0, s > 0 ? FLUSH : COAT, 1)
    for (let k = 0; k < 5; k++) {
      const q = far * (.22 + .12 * k), w = lerp(12, 8, k / 5)
      tooth(j, [-q, w * .7, w * .5], [-q - 4, w * .8 + 8, w * .5 + 1], 2.5, CLAW, 2)
    }
    const end = head.joint()
    end.name = 'lamp' + i
    return { j, hold, far, end, s, light: lamp(end, s > 0 ? 23 : 21) }
  })

  const looks = [1, -1].map(s => {
    const j = head.joint(4, 6, s * 26), ball = j.joint(), lid = j.joint(), brow = j.joint()
    j.detail = ball.detail = lid.detail = s > 0
    j.rotation.y = s > 0 ? .16 : PI - .16
    j.oval(DEEP, 0, 0, 0, 19.4, 18.6, 9)
    j.oval('#fbf3dc', 0, 0, 1.6, 17.4, 16.6, 9.4, 0, 1)
    ball.oval('#2fb59a', 0, 0, 0, 12, 12.4, 2, 0, 1)
    ball.oval('#8ff0c8', 0, -2, .6, 9.4, 8.4, 2, 0, 1)
    ball.oval(p.pupil, 0, 0, 1.4, 8, 8.8, 1.8, 0, 1)
    ball.oval(p.foam, -3.4, 4, 3.2, 3, 2.6, .7, .2, 1)
    lid.oval(COAT, 0, 0, 1.6, 20, 12, 11.4, 0, 0, BACK)
    lid.tube(DEEP, plump([[-18, -5, 6, .5], [-10, -10, 11, 1.8], [0, -12, 13, 2.2], [10, -10, 11, 1.8], [18, -5, 6, .5]], 10), 0, undefined, 1)
    brow.tube(BACK, plump([[-19, 0, 2, 2], [-8, 4, 6, 5], [6, 4, 7, 5.4], [20, -1, 3, 1]], 8), 0, undefined, 1)
    return { ball, lid, brow, s }
  })

  moves.push(({ t, breath, strike, coil, recoil, sink, leave, n = 0 }: Told) => {
    const live = 1 - sink, slow = t * 1.1, calm = 1 - max(strike, coil, recoil, sink), of = sink > .6 ? OUT : clamp(round(n) % 4, 0, 3), second = sink > .6 ? OUT : clamp(floor(round(n) / 4), 0, 3)
    lie.turn(-8, 6, u => .34 * -1 + .1 * u + .05 * sin(slow - u * 2.4) * live - .16 * coil * u + .2 * strike * (1 - u) - .3 * recoil * u + sink * (.5 - .3 * u),
      { yaw: u => .1 * sin(slow * .8 - u * 2) * u * live, swell: u => 1 + (.035 * breath + .1 * coil - .07 * strike) * ease(u, .05, .4) * (1 - ease(u, .6, 1)) })
    const [hx, hy] = lie.at(0)
    head.position.set(hx + 26 + 6 * strike - 5 * coil, hy - 7, 6)
    head.rotation.z = -.06 + .05 * breath - .1 * coil + .16 * strike + .3 * recoil - .4 * sink
    for (const { j, hold, s } of fins) {
      const at = 102, lead = lie.ahead(at), own = t * 2.1 + (s > 0 ? 0 : .5)
      j.position.set(...lie.at(at, 0, s * 8))
      // Outward from her side; a wave runs out along it, and a blow throws it back.
      const out = (u: number) => lead + s * (PI / 2 + .1 - .34 * u - (.1 + .12 * u) * sin(own - u * 1.8) * live + (.5 * strike - .36 * coil + .6 * recoil) * (.4 + u) + .5 * sink * u)
      hold.turn(0, 0, out, { yaw: u => -s * (.5 - .5 * u) - (.2 + .46 * u) * sin(own - .9 - u * 2.2) * live * (1 - .6 * strike) - s * .5 * coil * u })
    }
    for (const { j, hold, root, lean, i, near } of arms) {
      const own = slow * 1.2 + i * 1.3, side = lean > 0 ? 1 : -1
      j.position.set(...root)
      const way = (u: number) => PI + lean * (1 - .7 * coil + .5 * strike) * (1 - .3 * u) + (.1 + .22 * u) * sin(own - u * 2.6) * live - (near ? .9 : .6) * u * side * (1 - 1.3 * strike) - side * 1.1 * coil * u * u + .9 * recoil * u * side - .3 * sink * (1 - u)
      hold.turn(0, 0, way, { yaw: u => (near ? -1 : 1) * (.36 - .4 * u) })
    }
    fists.forEach(({ j, hold, far, end, s, light }, i) => {
      const own = slow * 1.3 + i * 2.4, up = s > 0
      j.position.set(20, up ? 12 : 4, up ? 17 : -15)
      const bob = .07 * sin(own) * live
      const rest = (u: number) => up ? .3 + bob + lerp(-.1, 1, ease(u, .12, .62)) - .5 * ease(u, .7, 1) : -.38 - bob + lerp(-.1, .8, ease(u, .2, .75))
      const guard = (u: number) => up ? .7 + lerp(0, 1.1, ease(u, .1, .6)) : -.5 + lerp(0, 1.7, ease(u, .1, .7))
      const thrown = (u: number) => up ? .72 - .5 * u : -.1 - .1 * u
      const way = (u: number) => {
        let a = lerp(rest(u), guard(u), coil)
        a = lerp(a, thrown(u), strike)
        a = lerp(a, (up ? 1.6 : -1.1) + (up ? 1 : -.8) * u, recoil)
        return PI + lerp(a, .1 - .9 * u + .5 * i, sink)
      }
      hold.turn(0, 0, way, { yaw: u => up ? -.3 + .3 * u : .26 - .3 * u })
      const [x, y, z] = hold.at(far + (up ? 15 : 13))
      end.position.set(x, y, z + (up ? 6 : 3)).add(j.position)
      light.turned.rotation.set(0, -.86 + .16 * sin(own * .7) * calm, lerp(up ? .1 : .16, hold.ahead(far) + (hold.ahead(far) < 0 ? PI : -PI), .4) + .2 * coil)
      light.burst.rotation.z = -head.rotation.z
      // The one that has a colour lets it be seen; the other only winks.
      const wink = ease(sin(t * .9 + i * 2.6), .9, .98) * calm
      const burns = up ? of : second, seen = burns > 0 && burns < OUT ? .62 + .05 * sin(t * 3) : .16 + .4 * wink
      const open = clamp(lerp(seen, burns > 0 ? .3 : 0, coil) * (1 - recoil) + strike + (sink > .6 ? .28 : 0), 0, 1) * (of === OUT ? 1 : 1 - ease(sink, .02, .2) * (.5 + .5 * sin(t * 37 + i)))
      light.burn(open, ease(strike, .25, .8), burns, t)
    })
    for (const { j, s } of beak) j.rotation.z = s * (.08 + .1 * coil + .5 * strike + .3 * recoil)
    const open = clamp(.52 + .22 * coil + .4 * strike - 1.4 * recoil - .9 * sink - 1.2 * ease(sin(t * .71), .985, 1) * calm, -.1, 1)
    for (const { ball, lid, brow, s } of looks) {
      ball.position.set(s * (3.6 + sin(t * .37) * calm), -1.4, 9.8)
      ball.visible = open > .05
      ball.scale.setScalar(ball.visible ? 1 - .2 * strike : .01)
      lid.position.y = lerp(4, 25, open)
      lid.scale.set(1, lerp(1.5, .8, ease(open, -.1, .8)), 1)
      lid.rotation.z = s * -.26
      brow.position.set(0, lerp(16, 20, open), 6)
      brow.rotation.z = s * (-.26 - .16 * max(coil, strike))
    }
    body.rotation.set(.05 * sin(slow * .6) * live, -.08, .03 * breath + .06 * sin(slow * .5) * live + .22 * recoil - .5 * sink)
    body.position.set(34 * strike - 22 * coil - 18 * recoil - 60 * leave, 2.4 * breath * live + 2.6 * sin(slow * .9) * live - 4 * strike - 24 * sink, 0)
  })
}

export const flasher = {
  flasher: { home: 'sparks', make: flash },
} satisfies Record<string, Made>
