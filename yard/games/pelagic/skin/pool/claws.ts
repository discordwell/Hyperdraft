// Shrimps and crabs of the pool. Keys are the cards' keys with an underscore for a hyphen.
import * as T from 'three'
import { p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import { eye, type Joint, type Knot, type V } from '../sculpt.ts'
import type { Made } from './make.ts'

const { sin, cos, abs, min, floor, PI } = Math
const lerp = T.MathUtils.lerp

// A limb with bands of a second colour round it, each from one place along the limb to another (0 to 1).
function banded(j: Joint, color: string, path: Knot[], band: string, bands: [number, number][], belly?: string) {
  const line = j.tube(color, path, 0, belly)
  const at = (u: number, fat: number): Knot => {
    const { x, y, z } = line.getPoint(u), q = u * (path.length - 1), k = min(floor(q), path.length - 2)
    return [x, y, z, lerp(path[k]![3], path[k + 1]![3], q - k) * fat]
  }
  for (const [a, b] of bands) j.tube(band, [at(a, .96), at(lerp(a, b, .2), 1.13), at(lerp(a, b, .8), 1.13), at(b, .96)], 0, undefined, 3)
  return line
}

// A claw held out along x from its wrist: a palm, a finger that stays, and a thumb over it that opens and shuts.
function pincer(arm: Joint, [x, y, z]: V, turn: number, size: number, palm: string, tip: string, fat = 1) {
  const hand = arm.joint(x, y, z)
  hand.rotation.z = turn
  hand.scale.setScalar(size)
  hand.tube(palm, [[-2, 0, 0, 2], [4, 0, 0, 4.4 * fat], [12, 0, 0, 5 * fat], [18, -1, 0, 3.4 * fat], [21, -2, 0, .4]])
  hand.tube(tip, [[14, -2 * fat, 0, 2.7 * fat], [23, -4 * fat, 0, 2.2 * fat], [34, -1, 0, .15]])
  const thumb = hand.joint(14, 1.6 * fat)
  thumb.tube(tip, [[-1, 0, 0, 2.6 * fat], [9, 2.6 * fat, 0, 2.1 * fat], [20, -1.5, 0, .15]])
  return { hand, thumb }
}

// Red and white rings, dainty claws held out, and a fountain of long white feelers.
function cleanerShrimp({ body: j, moves }: Rig) {
  const white = p.paper, red = p.red
  const tail = j.joint(-9, 5)
  for (let i = 5; i >= 0; i--) {
    const a = .25 + i * .44
    tail.oval(i % 2 ? white : red, -21 * sin(a), 21 * cos(a) - 20, 0, 6.6 - i * .42, 9.4 - i * .85, 8.4 - i * .8, a)
  }
  for (const s of [-1, 0, 1]) tail.oval(s ? red : white, -13 + s * 5, -37 + abs(s) * 2, s * 3, 3.4, 8, 1.8, s * .5 - .18)
  // Three lengths, so that the flat drawing sets the red one between the white ones as well.
  j.tube(white, [[-15, 4, 0, 6], [-10, 5.5, 0, 9], [-4, 6, 0, 10]], 0, p.pink)
  j.tube(white, [[4, 5, 0, 10.6], [9, 5, 0, 10], [15, 5, 0, 8], [22, 8, 0, 3], [30, 13, 0, .1]], 0, p.pink)
  j.tube(red, [[-8, 6, 0, 9.4], [-5, 6, 0, 11], [4, 5, 0, 11.7], [7, 5, 0, 10]], 0, undefined, 3)
  eye(j, 17, 9, 6.4, 3.8, p.iris)
  for (let i = 0; i < 4; i++) {
    const near = i % 2 ? -1 : 1, x = -6 + i * 4.6
    const leg = j.joint(x, -1, near * 5)
    leg.tube(white, [[0, 0, 0, 2.2], [x * .7 - 1, -9, near * 5, 1.7], [x * 1.5 - 3, -18, near * 5, 1.3], [x * 1.7 - 1, -26, near * 4, .3]])
    moves.push(({ t, strike, recoil, sink }) => {
      leg.rotation.z = .09 * sin(t * 2.2 + i * 1.9) - .3 * strike + .7 * recoil + sink * (.5 + i * .16)
    })
  }
  for (const s of [-1, 1]) {
    const arm = j.joint(12, -1, s * 7)
    const far = s < 0, wrist: V = far ? [28, 4, -5] : [28, -12, 8], turn = far ? .5 : .06
    banded(arm, white, [[0, 0, 0, 2.2], [8, far ? -7 : -14, s * 5, 2.6], [20, far ? -5 : -17, s * 8, 2.7], [...wrist, 2.2]], red, [[.16, .4], [.62, .86]])
    const { hand, thumb } = pincer(arm, wrist, turn, .74, white, red, .8)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      const snip = abs(sin(strike * PI * 2.5 + (s < 0 ? 1.2 : 0)))
      arm.rotation.z = .08 * sin(t * 1.9 + s) + .5 * coil - strike * (far ? .3 : -.2) - recoil * .5 - sink * .9
      arm.scale.x = 1 - .28 * coil + .3 * strike
      hand.rotation.z = turn + .25 * coil - turn * .6 * strike
      thumb.rotation.z = .2 + .08 * sin(t * 2.7 + s * 2) + .5 * coil + .45 * snip * min(1, strike * 3) * (1 - .6 * strike)
    })
  }
  const feelers: Knot[][] = [
    [[0, 0, 0, 1.6], [-3, 13, 4, 1.45], [-20, 24, 8, 1.25], [-44, 25, 10, 1.05], [-62, 15, 10, .5]],
    [[0, 0, 0, 1.6], [2, 17, -3, 1.45], [-9, 34, -6, 1.25], [-32, 41, -8, 1.05], [-51, 36, -8, .5]],
    [[0, 0, 0, 1.6], [11, 12, 2, 1.45], [27, 22, 4, 1.25], [43, 23, 6, 1.05], [55, 17, 6, .5]],
    [[0, 0, 0, 1.6], [7, 19, -3, 1.45], [17, 34, -5, 1.25], [30, 41, -6, 1.05], [43, 39, -6, .5]],
  ]
  feelers.forEach((path, i) => {
    const feeler = j.joint(19, 8, i % 2 ? -2 : 3)
    feeler.tube(p.foam, path, 1, undefined, 6)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      const back = i < 2
      feeler.rotation.z = .09 * sin(t * 1.6 + i * 1.7) + .22 * coil - strike * (back ? .62 : .3) - recoil * (back ? 1.1 : .45) + sink * (back ? .8 : -.9)
      feeler.scale.x = 1 + .05 * sin(t * 1.3 + i) + .12 * strike
    })
  })
  // It rocks from side to side, as the real one does to be seen by the fish it cleans.
  moves.push(({ t, breath, strike, recoil, sink }) => {
    j.rotation.z += .1 + .06 * sin(t * 2.1) * (1 - sink)
    j.rotation.y += .1 * sin(t * 1.05)
    j.position.x += 2.4 * sin(t * 1.05) + 6 * strike - 10 * recoil
    tail.rotation.z = .09 * breath - .3 * strike + 1.05 * recoil + .5 * sink
  })
}

// High knees, a crown of spines, and one claw as big as its shell.
function kingCrab({ body: j, moves }: Rig) {
  const shell = '#a92f47', under = p.pink, spine = '#f0dc93'
  const spike = (on: Joint, at: V, out: V, r = 1.9) => on.tube(spine, [[...at, r], [at[0] + out[0], at[1] + out[1], at[2] + out[2], .12]], 0, undefined, 2)
  const back = j.joint()
  back.oval(shell, 0, 2, 0, 29, 17, 22, 0, 0, under)
  back.oval(shell, 0, 11, 2, 15, 10, 13)
  for (const s of [-1, 1]) back.oval(shell, s * 15, 7, 4, 12, 10, 14, -s * .3)
  // The crown.
  for (const [x, y, h] of [[0, 19, 15], [-11, 17, 13], [11, 17, 13], [-22, 12, 11], [22, 12, 11]] as const) spike(back, [x, y, 1], [x * .4, h, 0], 3)
  for (const [x, y, z] of [[-9, 13, 14], [9, 13, 14], [-20, 7, 15], [20, 7, 15], [-28, 3, 6], [28, 3, 6]] as const) spike(back, [x, y, z], [x * .2, 5, 6], 2.2)
  const face = j.joint(0, 1, 17)
  face.rotation.y = -.45
  for (const s of [-1, 1]) {
    face.tube(shell, [[s * 5, -3, 0, 2.4], [s * 6.4, 2, 5, 2.2]])
    eye(face, s * 6.6, 3.4, 6, 4, p.cream)
  }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    // The front pair stands close, the hind pair wide and high, so that every leg is seen.
    const leg = j.joint(s * 19, -2, (s > 0 ? 13 : 5) - i * 8)
    const knee = 15 + i * 7, out = 17 + i * 9, foot = 14 + i * 15
    const line = leg.tube(shell, [[0, 0, 0, 5], [s * out * .55, knee * .7, 2, 5.4], [s * out, knee, 2, 5],
      [s * (out + 7), knee - 17, 3, 4.4], [s * (foot + 6), -21 + i * 4, 4, 3], [s * foot, -40 + i * (s > 0 ? 1 : 5), 5, .3]], 0, under)
    for (const u of s > 0 ? [.34, .5] : [.2, .34, .5, .64]) {
      const v = line.getPoint(u), d = line.getTangent(u)
      spike(leg, [v.x - d.y * s * 3, v.y + d.x * s * 3, v.z + 1], [-d.y * s * 6, d.x * s * 6, 1], 1.7)
    }
    moves.push(({ t, coil, strike, recoil, sink }) => {
      // It shifts its weight a leg at a time.
      const step = Math.max(0, sin(t * 1.3 + i * 2.1 + (s > 0 ? 1 : 0))) ** 4
      leg.rotation.z = s * (.1 * step - .1 * coil + .08 * strike + .2 * recoil - .75 * sink)
      leg.scale.y = 1 - .07 * coil - .28 * recoil - .3 * sink
    })
  }
  // The crusher, and the small claw it feeds itself with.
  for (const big of [false, true]) {
    const s = big ? 1 : -1, arm = j.joint(s * 13, -5, 17)
    const wrist: V = big ? [27, 1, 13] : [3, -14, 13]
    arm.tube(shell, [[0, 0, 0, big ? 5 : 3.4], [wrist[0] * .6, big ? -9 : -9, 10, big ? 5.6 : 3.6], [...wrist, big ? 5 : 3]], 0, under)
    const { hand, thumb } = pincer(arm, wrist, big ? .75 : -.1, big ? 1.4 : .7, shell, spine, big ? 1.9 : 1.1)
    if (big) for (const [x, y] of [[2, 7], [9, 9.5], [-1, -7]] as const) spike(hand, [x, y * .8, 2], [-2, y * .55, 1], 1.7)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      arm.rotation.z = big ? .04 * sin(t * 1.1) + .42 * coil - .5 * strike + .25 * recoil - .8 * sink : .12 * sin(t * 2.3) - .3 * recoil
      arm.scale.x = big ? 1 + .3 * strike : 1
      hand.rotation.z = big ? .75 + .2 * coil - .3 * strike : -.1 + .2 * sin(t * 2.3 + 1)
      thumb.rotation.z = big ? .2 + .06 * sin(t * 1.1 + 1) + .6 * coil - .42 * strike : .25 + .2 * sin(t * 2.3)
    })
  }
  // Too heavy to hop: it leans into a blow and squats under one.
  moves.push(({ breath, coil, strike, recoil, sink }) => {
    j.rotation.set(.24 + .1 * coil, .5 + .16 * strike - .1 * coil, .02 * breath + .07 * coil - .12 * strike + .13 * recoil - .16 * sink)
    j.position.set(12 * strike - 5 * coil - 4 * recoil, .5 * breath + 3 * coil - 2 * strike - 7 * recoil - 24 * sink, 0)
    back.position.y = breath * .7 - 2 * recoil
  })
}

// The barrel's wall: clear in the middle, bright where it turns away from us, with the hoops of the animal it was.
const glass = () => new T.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { tint: { value: new T.Color(p.hunt).convertLinearToSRGB() }, crest: { value: new T.Color(p.foam).convertLinearToSRGB() }, shade: { value: 1 }, veil: { value: 1 } },
  vertexShader: `
    varying vec3 N, at;
    void main() {
      N = normalMatrix * normal;
      at = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }`,
  fragmentShader: `
    uniform vec3 tint, crest;
    uniform float shade, veil;
    varying vec3 N, at;
    void main() {
      vec3 n = normalize(N);
      float rim = pow(1. - abs(n.z), 1.6);
      float hoop = smoothstep(.72, .95, cos(at.x * .449));
      float light = pow(max(0., dot(n, normalize(vec3(-.2, .72, .62)))), 40.);
      float a = .13 + .55 * rim + .2 * hoop + .6 * light;
      gl_FragColor = vec4(mix(tint, crest, clamp(rim * .5 + hoop * .3 + light, 0., 1.)) * shade, min(.92, a) * veil);
    }`
})

// A pale shrimp with a great helmet of eyes, at home in a clear barrel it drives through the water.
function barrelShrimp({ body: j, moves, material }: Rig) {
  const barrel = j.joint(-6, 0, 0)
  const wide = (x: number) => 24 - (x / 32) ** 2 * 5
  const ring = (x: number, r: number, fat: number) => {
    const path: Knot[] = []
    for (let i = 0; i <= 12; i++) path.push([x, r * cos(i * PI / 6), r * sin(i * PI / 6), fat])
    barrel.tube(p.hunt, path, 0, undefined, 5)
  }
  ring(32, wide(32), 2)
  ring(-32, wide(32), 1.7)
  for (const s of [-1, 1]) barrel.tube(p.hunt, [-32, -16, 0, 16, 32].map((x): Knot => [x, s * wide(x), 0, 1.3]))
  barrel.tube(p.foam, [[-20, 15, 17, .2], [-6, 17, 18, 1.2], [8, 16.6, 18, .2]], 1)
  // Its young, along the floor behind it.
  for (const [x, y, a] of [[-24, -9, .3], [-16, -15, 0], [-7, -17.5, -.1]] as const) {
    barrel.tube(p.pink, [[x - 4 * cos(a), y - 3 - 4 * sin(a), 5, .2], [x - 2, y, 5, 1.6], [x + 1, y + .6, 5, 2.2], [x + 3.4, y, 5, .8]])
    barrel.oval(p.pupil, x + 1.4, y + .9, 7, 1, 1.1, .6, 0, 1)
  }
  const one = j.joint()
  one.tube(p.pearl, [[-34, -2, 0, 3], [-24, 1, 0, 6], [-11, 2, 0, 8.6], [1, 2, 0, 8], [7, 2, 0, 6]], 0, p.pink)
  for (let i = 0; i < 4; i++) one.tube(p.pink, [[-25 + i * 7, 7, 5, .3], [-24 + i * 7, 2, 8.8, 1.1], [-25 + i * 7, -5, 6, .3]])
  // The head is nearly all eyes.
  one.oval(p.pearl, 9, 3, 0, 11, 15, 12, -.12, 0, p.pink)
  eye(one, 11, 7, 8.6, 9, p.lure)
  const tail = one.joint(-34, -2)
  tail.tube(p.pearl, [[1, 0, 0, 3.4], [-9, 2, 0, 3], [-17, -3, 0, 2], [-24, -11, 0, .3]], 0, p.pink)
  tail.tube(p.pearl, [[-13, 0, 2, 1.8], [-22, -2, 3, 1.4], [-31, -4, 4, .2]])
  for (let i = 0; i < 3; i++) {
    const paddle = one.joint(-28 + i * 7, -4, 5)
    paddle.tube(p.pearl, [[0, 0, 0, 2.2], [-3, -8, 1, 1.8], [-8, -13, 1, .2]])
    moves.push(({ t }) => { paddle.rotation.z = .42 * sin(t * 6 - i * 1.1) })
  }
  for (const s of [-1, 1]) {
    const arm = one.joint(6, -5 + s * 2, s * 7)
    const up = s < 0
    const wrist: V = up ? [33, 13, 0] : [31, -8, 4]
    arm.tube(p.pearl, [[0, 0, 0, 2.6], [16, up ? 1 : -12, 2, 2.8], [...wrist, 2.4]], 0, p.pink)
    const { hand, thumb } = pincer(arm, wrist, up ? .5 : .1, .84, p.pearl, p.rose, 1.1)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      arm.rotation.z = -s * (.07 * sin(t * 1.8) + .34 * coil - .06 * strike) + recoil * s * .4 - .5 * sink
      arm.scale.x = 1 - .72 * recoil - .2 * coil + .1 * strike
      hand.rotation.z = (up ? .5 : .1) - s * (.3 * coil - .3 * strike)
      thumb.rotation.z = .3 + .1 * sin(t * 2.4 + s) + .5 * coil - .45 * strike
    })
  }
  // The wall is no part of the figure's one opaque skin, so it is hung in the barrel once that is made.
  const wall = glass()
  let hung = false
  moves.push(({ t, breath, coil, strike, recoil, sink }) => {
    if (!hung) {
      hung = true
      const side = [-32, -24, -14, 0, 14, 24, 32].map(x => new T.Vector2(wide(x), x))
      barrel.add(new T.Mesh(new T.LatheGeometry(side, j.detail ? 64 : 26).rotateZ(-PI / 2), wall))
    }
    const u = material.uniforms, light = u['light']?.value as T.Color | undefined
    wall.uniforms['shade']!.value = (light?.r ?? 1) * (1 - .5 * u['dim']!.value)
    one.position.set(24 * strike - 8 * coil - 22 * recoil + 14 * sink, -6 * sink, 0)
    one.rotation.z = .05 * breath - .5 * sink
    tail.rotation.z = .12 * sin(t * 3) + .4 * coil - .3 * strike + .9 * recoil
    barrel.position.x = -6 - 9 * strike + 3 * coil
    j.rotation.z += .16 + .05 * sin(t * .9) + .5 * recoil
    j.rotation.y -= .12
  })
}

export const claws = {
  cleaner_shrimp: { home: 'blue', make: cleanerShrimp },
  king_crab: { home: 'bottom', make: kingCrab },
  barrel_shrimp: { home: 'sparks', make: barrelShrimp },
} satisfies Record<string, Made>
