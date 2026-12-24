// The Fire Body (Pyrostremma spinosum, the giant pyrosome), Act 2's glowing tube as long as a bus: thousands that are one
// animal, open in front and shut behind, and their light runs along them from ring to ring. One looks into it as into an eye,
// and it looks back. The hit that takes it below half breaks it (`turn`): the front stays what it was, and the back goes on
// by itself with the torn end for a mouth (`fire_half`).
import * as T from 'three'
import type { Rig } from '../poses.ts'
import type { Joint, Knot, V } from '../sculpt.ts'
import { blend, limber, type Told } from './hunters_blue.ts'
import type { Made } from './make.ts'

const { sin, cos, max, min, abs, PI, exp } = Math
const { lerp, clamp, smoothstep: ease } = T.MathUtils
const SKIN = '#c93f6e', UNDER = '#7a2468', KNOB = '#ff8f63', WARM = '#ffc46b', LIT = '#fff2a6', FIRE = '#ff9f3f', WINE = '#6a1c50', TAIL = '#7d2f94', NIGHT = '#2a0d36'

/** All of it, from its mouth to its tail, and where it breaks. */
const LONG = 392, BREAK = 207.5
const girth = new T.CatmullRomCurve3(([[0, 50], [18, 45], [70, 44], [140, 44], [220, 41], [290, 35], [346, 26], [376, 17], [LONG, 9]] as const).map(([s, r]) => new T.Vector3(s, r, 0)))
const wide = (() => { const table = girth.getPoints(200); return (s: number) => { let i = 1; while (i < 200 && table[i]!.x < s) i++; const a = table[i - 1]!, b = table[i]!; return lerp(a.y, b.y, clamp((s - a.x) / (b.x - a.x || 1), 0, 1)) } })()

/** It lies in many, and none is seen from behind: only the front of each is made. */
function bead(j: Joint, color: string, [x, y, z]: V, k: number, finish = 0, under?: string) {
  if ('parts' in j) return j.oval(color, x, y, z, k, k, k, 0, finish, under)
  const out = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(0, y, z).normalize())
  j.paint(new T.SphereGeometry(k, 14, finish ? 3 : 5, 0, 2 * PI, 0, PI * (finish ? .46 : .6)).applyQuaternion(out).translate(x, y, z), color, finish, under)
}

/** The round of an end one looks into: a tunnel of light, whose middle is where it looks. `torn`: broken open. */
function round(j: Joint, r: number, torn: boolean, flat = 90) {
  // Drawn as it is seen from before it, and turned the way it opens.
  const face = j.joint()
  face.rotation.y = PI / 2
  face.detail = false
  face.smooth = true
  face.userData['flat'] = flat
  const N = torn ? 13 : 16
  for (let i = 0; i < N; i++) {
    const a = i * 2 * PI / N, [c, d] = [cos(a), sin(a)], color = i % 2 ? KNOB : WARM, k = torn ? 7.5 + 2 * sin(i * 1.7) : 8.2, up = 8 + 6 * abs(sin(i * 2.3))
    // Ragged where it is torn, and the rags stand out before it.
    if (torn) face.tube(color, [[r * .96 * c, r * .96 * d, -7, k], [r * 1.06 * c, r * 1.06 * d, 3, k * .86], [r * 1.24 * c, r * 1.24 * d, 5 + up, .3]], 0, UNDER, 3)
    else face.oval(color, r * .99 * c, r * .99 * d, 0, k, k, 7, 0, 0, UNDER)
  }
  const layers = ([[.97, WINE], [.84, FIRE], [.7, '#8d2456'], [.56, '#ffd35f'], [.42, '#571748'], [.27, NIGHT]] as const).map(([k, color], i) => {
    const disc = face.joint(0, 0, -1 + i * 1.3)
    disc.detail = true
    disc.userData['flat'] = flat + 1 + i
    disc.oval(color, 0, 0, 0, r * k, r * k, .9, 0, 1)
    return { disc, i }
  })
  // The light at the bottom of it.
  const spark = face.joint(0, 0, 8)
  spark.userData['flat'] = flat + 8
  spark.oval(LIT, -r * .05, r * .07, 0, r * .1, r * .1, .9, 0, 1)
  return (t: number, open: number, lit: number, x: number, y: number) => {
    // What burns in it goes with its light.
    const burns = lit > .5 || lit > .1 && sin(t * 53) > 0
    for (const { disc, i } of layers) {
      const deep = i / 5, k = lerp(1, open, deep) * (i % 2 ? 1 + .07 * sin(t * 3.1 - i * 1.4) * lit : 1)
      disc.position.set(r * deep * x, r * deep * y, -1 + i * 1.3)
      disc.visible = i % 2 === 0 || burns
      disc.scale.set(disc.visible ? k : .01, disc.visible ? k : .01, 1)
    }
    spark.position.set(r * x, r * y, 8)
    spark.scale.setScalar(max(.01, lit * (1 + .2 * sin(t * 5))))
  }
}

/** How far apart its rings of animals stand. The flat drawing has half as many, each larger. */
const STEP = 16.6
/** A length of it from `from` to `to` along the whole: its skin, and on it the animals, ring behind ring, each with its light. */
function length(body: Joint, from: number, to: number) {
  const flat = 'parts' in body, step = flat ? STEP * 1.5 : STEP, long = to - from, root = body.joint(), trunk = root.joint(), lie = limber(trunk, long, 30)
  trunk.userData['flat'] = -90
  trunk.detail = true
  trunk.tube(UNDER, Array.from({ length: 27 }, (_, i): Knot => { const s = long * i / 26, r = wide(from + s) * .95; return [-s, 0, 0, r, r] }), 0, NIGHT, 1)
  if (to === LONG) trunk.oval(blend(SKIN, TAIL, .8), -long, 0, 0, 10, 11, 11, 0, 0, UNDER)
  const first = Math.ceil((from + 6) / step), last = Math.floor((to - 6) / step)
  const rings = Array.from({ length: last - first + 1 }, (_, i) => {
    const all = first + i, s = all * step - from, r = wide(from + s), j = root.joint(), n = max(flat ? 3 : 4, Math.round(r / (flat ? 6.8 : 4.7))), glow = j.joint()
    const k = min(flat ? 14 : 10.4, 1.75 * r / n + 1.6)
    for (let q = 0; q <= n; q++) {
      const a = (q - n / 2 + (all % 2 ? .25 : -.25)) * PI * 1.12 / n, y = r * sin(a), z = r * cos(a), tint = .5 + .5 * sin(all * 2.4 + q * 1.9), far = (from + s) / LONG
      bead(j, blend(blend(KNOB, SKIN, ease(far, 0, .55)), TAIL, ease(far, .45, 1) * .85 + .15 * tint), [0, y, z], k * 1.05, 0, UNDER)
      bead(glow, blend(FIRE, LIT, .35 + .65 * tint), [0, y, z], k * .82, 1)
    }
    return { j, glow, s, r, k }
  })
  const x = new T.Vector3(), y = new T.Vector3(), z = new T.Vector3(), m = new T.Matrix4()
  const put = (j: Joint, s: number) => {
    const [ax, ay, az] = lie.at(s), [bx, by, bz] = lie.at(s, 1), [cx, cy, cz] = lie.at(s, 0, 1)
    y.set(bx - ax, by - ay, bz - az).normalize()
    z.set(cx - ax, cy - ay, cz - az).normalize()
    j.position.set(ax, ay, az)
    j.quaternion.setFromRotationMatrix(m.makeBasis(x.crossVectors(y, z), y, z))
  }
  return { root, trunk, lie, put,
    /** `light`: how much each ring burns, by how far it is along the whole: its lights come up out of the animals. `swell`: its girth there. */
    follow(light: (s: number) => number, swell: (u: number) => number) {
      for (const { j, glow, s, r, k } of rings) {
        put(j, s)
        const g = swell(s / long), l = clamp(light(from + s), 0, 1), out = 1 + k / r * lerp(.06, .58, l)
        j.scale.set(1, g, g)
        glow.visible = l > (flat ? .4 : .03)
        glow.scale.set(glow.visible ? 1 : .01, glow.visible ? out : .01, glow.visible ? out : .01)
      }
    },
    hide(gone: boolean) { root.visible = !gone; root.scale.setScalar(gone ? .01 : 1) } }
}

/** The light that runs along it, and what a blow does to it. */
const burning = ({ t, strike, coil, recoil, sink }: Told) => (s: number) => {
  const run = (t * 130 - s) % 230, wave = exp(-(((run + (run < 0 ? 230 : 0)) / 40 - 1.6) ** 2)), at = s / LONG
  return (wave * (1 - coil) + coil * exp(-((at * 3.4) ** 2)) * 1.2 + strike * (1.1 - .3 * sin(t * 40 + s))) * (1 - recoil * (.72 + .28 * sin(t * 47 + s * .2))) * (1 - ease(sink, .1, .7))
}

function whole({ body, moves }: Rig) {
  const front = length(body, 0, BREAK), back = length(body, BREAK, LONG), mouth = body.joint(), look = round(mouth, 46, false), torn = body.joint(), tear = round(torn, 41, true, -99)
  tear(0, 1, 0, 0, 0)
  moves.push((m: Told) => {
    // As it lies down (goes.ts `sleeps`) it is not told to sink all the way, and all of it goes dark.
    const { t, breath, strike, coil, recoil, leave, turn = 0 } = m, sink = min(1, m.sink * 2.4), live = 1 - sink, slow = t * .95, light = burning({ ...m, sink }), off = clamp(turn, 0, 1), gone = off > .97
    // It swims by drawing itself together, ring behind ring.
    const pump = (s: number) => .035 * sin(t * 2.2 - s * .028) * live
    const swell = (s: number) => 1 + pump(s) + coil * (.16 - .1 * s / LONG) - .1 * strike * (1 - s / LONG) + .05 * breath - recoil * .12 * sin(s * .05 + 1) ** 2 - .1 * sink
    const way = (s: number) => { const u = s / LONG; return .06 + lerp(.3, -.46, ease(u, 0, .7)) + .5 * ease(u, .66, 1) + (.1 + .16 * u) * sin(slow - u * 4.2) * live * (1 - .7 * strike) + .16 * strike * (1 - 2 * u) - .5 * recoil * sin(u * 5 + .4) + sink * (.5 - .9 * u) }
    const yaw = (s: number) => { const u = s / LONG; return .78 * (1 - ease(u, 0, .42)) + .16 * sin(slow * .8 - u * 3) * u * live - .14 * strike * (1 - u) }
    const taut = 1 - .3 * coil + .16 * strike - .12 * recoil + .02 * sin(t * 2.2) * live
    front.lie.turn(130, 0, u => way(u * BREAK), { taut, yaw: u => yaw(u * BREAK), swell: u => swell(u * BREAK) })
    front.follow(light, u => swell(u * BREAK))
    const at = front.lie.at(BREAK), long = LONG - BREAK
    back.hide(gone)
    if (!gone) {
      back.root.position.set(at[0] - 90 * off, at[1] - 14 * off, at[2])
      back.lie.turn(0, 0, u => way(BREAK + u * long) + .5 * off, { taut, yaw: u => yaw(BREAK + u * long), swell: u => swell(BREAK + u * long) })
      back.follow(light, u => swell(BREAK + u * long))
    }
    front.put(mouth, 0)
    mouth.scale.set(1, swell(0) * (1 + .1 * strike), swell(0) * (1 + .1 * strike))
    look(t, 1 - .34 * coil + .5 * strike - .5 * recoil - .3 * sink, clamp(1 - .7 * recoil - 1.4 * sink, 0, 1), .13 + .07 * sin(t * .46) - .06 * strike, -.06 + .08 * sin(t * .37 + 1) + .08 * coil)
    front.put(torn, BREAK)
    torn.visible = off > .02
    torn.scale.setScalar(torn.visible ? min(1, off * 4) : .01)
    body.position.set(40 * strike - 20 * coil - 22 * recoil - 60 * leave + 34 * off, 3 * breath * live + 5 * sin(slow * .8) * live - 26 * sink, 0)
    body.rotation.z = .02 * sin(slow * .7) * live + .1 * recoil - .16 * sink
  })
}

function half({ body, moves }: Rig) {
  const back = length(body, BREAK, LONG), end = body.joint(), look = round(end, 40, true), long = LONG - BREAK
  moves.push((m: Told) => {
    const { t, breath, strike, coil, recoil, sink, leave } = m, live = 1 - sink, slow = t * 1.25, light = burning({ ...m, t: t * 1.2 + 3 })
    const swell = (u: number) => 1 + .05 * sin(t * 2.9 - u * 4) * live + .16 * coil * (1 - u) - .08 * strike + .04 * breath - .1 * recoil * sin(u * 7) ** 2 - .1 * sink
    back.lie.turn(80, -4, u => -.1 + lerp(.3, -.5, u) + (.12 + .3 * u) * sin(slow - u * 3.4) * live * (1 - .7 * strike) - .6 * recoil * sin(u * 4 + .3) + sink * (.4 - .8 * u) + .14 * coil,
      { taut: 1 - .3 * coil + .2 * strike - .12 * recoil, yaw: u => .8 * (1 - u) ** 1.6 + .2 * sin(slow * .8 - u * 3) * u * live, swell })
    back.follow(light, swell)
    back.put(end, 0)
    end.scale.set(1, swell(0), swell(0))
    look(t * 1.3, 1 - .4 * coil + .56 * strike - .5 * recoil - .3 * sink, clamp(1 - .7 * recoil - 1.4 * sink, 0, 1), .12 + .09 * sin(t * .7) - .06 * strike, -.04 + .1 * sin(t * .61 + 1))
    body.position.set(38 * strike - 18 * coil - 22 * recoil - 60 * leave, 3 * breath * live + 6 * sin(slow * .8) * live - 24 * sink, 0)
    body.rotation.z = .12 * recoil - .14 * sink
  })
}

export const fireBody = {
  fire_body: { home: 'sparks', make: whole },
  fire_half: { home: 'sparks', make: half },
} satisfies Record<string, Made>
