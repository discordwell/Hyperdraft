import * as T from 'three'
import { Joint, skin } from './sculpt.ts'

export type Pose = 'idle' | 'attack' | 'hit' | 'recover' | 'defeat' | 'leave'
export const moment = { idle: 0, attack: .54, hit: .32, recover: .52, defeat: 1, leave: .81 }
/**
 * `n`: what a hunter's own rule counts, as its body shows it (strikes left, food eaten, places taken), or 1 for the turn its
 * rule speaks of and 0 for any other; it may stand between two whole numbers. `then`: what that comes to by the plan. `held`:
 * how many it is drawn with inside it: 0 where the page draws who they are itself. `turn`: how far past its turning point a
 * boss is, 0 to 1. Only a fight's page gives them. `shut`: how far Maren's lids are down, 0 to 1. `look`: where she looks from
 * straight ahead, across and up, each -1 to 1.
 * `eight`: how far each of Maren's arms is curled up under her, how much of it is pale from its end inward, and how pale the
 * rest of it is; the first to go first, and last her body (cephalopods.ts `spent`). `inks`: how far one of them is up with her ink, where the page
 * draws it. `given`: how many of the eight are off her and fight for themselves (It Grows Back), between two whole numbers while one
 * goes or comes home; `waves`: how far up the next to go is, waving, 0 to 1.
 */
export type Spent = readonly (readonly [curled: number, tip: number, wan: number])[]
export type Motion = { t: number, breath: number, strike: number, coil: number, recoil: number, sink: number, leave: number, n?: number, then?: number, held?: number, turn?: number, away?: boolean, shut?: number, look?: readonly [across: number, up: number], given?: number, waves?: number, eight?: Spent, inks?: number }
export type Move = (m: Motion) => void
const ease = T.MathUtils.smoothstep
// t is seconds for idle, normalized beat progress otherwise.
export function sample(pose: Pose, t: number, from: 'attack' | 'hit' = 'attack'): Motion {
  // The settling motion continues the previous beat's residual displacement.
  const settling = pose === 'recover' ? 1 - ease(t, 0, 1) : 0
  const coil = pose === 'attack' ? ease(t, 0, .25) * (1 - ease(t, .25, .49)) : 0
  const strike = pose === 'attack' ? ease(t, .25, moment.attack) * (1 - .76 * ease(t, .54, 1)) : from === 'attack' ? .24 * settling : 0
  const recoil = pose === 'hit' ? ease(t, 0, moment.hit) * (1 - .82 * ease(t, .32, 1)) : from === 'hit' ? .18 * settling : 0
  const sink = pose === 'defeat' ? ease(t, 0, 1) : 0
  const phase = pose === 'recover' ? 1 - ease(t, 0, 1) : t
  return { t: phase, breath: Math.sin(phase * 1.74) * (1 - sink), coil, strike, recoil, sink, leave: pose === 'leave' ? ease(t, 0, 1) : 0 }
}

export function rig(detail: boolean, body = new Joint(detail)) {
  const root = new T.Group(), material = skin(false, detail)
  root.add(body)
  const moves: Move[] = []
  function pose(name: Pose, t = moment[name], from: 'attack' | 'hit' = 'attack') {
    apply(sample(name, t, from))
  }
  function animate(time: number, attack: number, hit: number) {
    // Cinema supplies intensities, not elapsed fractions of the attack beat.
    apply({ ...sample('idle', time), strike: attack, recoil: hit })
  }
  function apply(m: Motion) {
    const { breath: b, strike: a, recoil: h, coil: c, sink: s } = m
    body.position.set(15 * a - 7 * c - 9 * h, 1.5 * b + 3 * a + 6 * h - 33 * s, 0)
    body.rotation.set(.10 + .04 * b, -.29 + .06 * b + .21 * a - .26 * h, .042 * b - .19 * a + .28 * c + .49 * h - .95 * s)
    body.scale.set(1 + .095 * a - .13 * h, 1 + .02 * b - .07 * a + .07 * h, 1 - .03 * b)
    material.uniforms['time']!.value = m.t
    material.uniforms['dim']!.value = s
    moves.forEach(move => move(m))
  }
  return { root, body, material, moves, pose, animate, hold: apply }
}
export type Rig = ReturnType<typeof rig>
