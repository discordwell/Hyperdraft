// Shrimps and crabs of the pool. Keys are the cards' keys with an underscore for a hyphen.
import * as T from 'three'
import { p } from '../palette.ts'
import type { Rig } from '../poses.ts'
import { eye, type Joint, type Knot, type V } from '../sculpt.ts'
import type { Made } from './make.ts'

const { sin, cos, abs, min, floor, PI } = Math
const lerp = T.MathUtils.lerp

// A limb with a round root, so that it grows out of the body and does not end in a cut.
function limb(j: Joint, color: string, path: Knot[], belly?: string) {
  const [x, y, z, a, b = a] = path[0]!
  j.oval(color, x, y, z, a, a, b, 0, 0, belly)
  return j.tube(color, path, 0, belly)
}

// A limb with bands of a second colour round it, each from one place along the limb to another (0 to 1).
function banded(j: Joint, color: string, path: Knot[], band: string, bands: [number, number][], belly?: string, fat = 1.13) {
  const line = limb(j, color, path, belly)
  const at = (u: number, wide: number): Knot => {
    const { x, y, z } = line.getPoint(u), q = u * (path.length - 1), k = min(floor(q), path.length - 2)
    const a = path[k]!, b = path[k + 1]!
    return [x, y, z, lerp(a[3], b[3], q - k) * wide, lerp(a[4] ?? a[3], b[4] ?? b[3], q - k) * wide]
  }
  for (const [a, b] of bands) j.tube(band, [at(a, .96), at(lerp(a, b, .2), fat), at(lerp(a, b, .8), fat), at(b, .96)], 0, undefined, 3)
  return line
}

// An eye with a pale iris: as sculpt.ts `eye`, but its pupil stands clear of the iris, so its edge stays whole with few facets.
function orb(j: Joint, x: number, y: number, z: number, r: number, iris: string, bar = false) {
  j.oval(p.pupil, x, y, z, r * 1.12, r * 1.08, r * .64)
  j.oval(iris, x, y, z + .23 * r, r * .95, r * .94, r * .58, 0, 1)
  j.oval(p.pupil, x + .06 * r, y, z + (bar ? .72 : .62) * r, r * (bar ? .76 : .7), r * (bar ? .3 : .73), r * (bar ? .3 : .42), 0, 1)
  j.oval(p.foam, x - .22 * r, y + .24 * r, z + 1.02 * r, r * .2, r * .16, r * .08, .28, 1)
}

// A claw held out along x from its wrist: a palm, a finger that stays, and a thumb over it that opens and shuts.
function pincer(arm: Joint, [x, y, z]: V, turn: number, size: number, palm: string, tip: string, fat = 1) {
  const hand = arm.joint(x, y, z)
  hand.rotation.z = turn
  hand.scale.setScalar(size)
  hand.oval(palm, 0, 0, 0, 3.6)
  hand.tube(palm, [[-2, 0, 0, 2], [4, 0, 0, 4.4 * fat], [12, 0, 0, 5 * fat], [18, -1, 0, 3.4 * fat], [21, -2, 0, .4]])
  hand.tube(tip, [[14, -2 * fat, 0, 2.7 * fat], [23, -4 * fat, 0, 2.2 * fat], [34, -1, 0, .15]])
  const thumb = hand.joint(14, 1.6 * fat)
  limb(thumb, tip, [[-1, 0, 0, 2.6 * fat], [9, 2.6 * fat, 0, 2.1 * fat], [20, -1.5, 0, .15]])
  return { hand, thumb }
}

// Red and white rings, dainty claws held out, and a fountain of long white feelers.
function cleanerShrimp({ body: j, moves }: Rig) {
  const white = p.paper, red = p.red
  // The tail is a chain of links: it hangs curled, straightens as the shrimp darts, and folds under it at a hit.
  const links: Joint[] = []
  for (let i = 0; i < 6; i++) {
    const link = i ? links[i - 1]!.joint(-9.2 + i * .3) : j.joint(-11, 5)
    link.oval(i % 2 ? white : red, -3, 0, 0, 6.6 - i * .42, 9.4 - i * .85, 8.4 - i * .8)
    links.push(link)
  }
  const fan = links[5]!.joint(-6)
  for (const s of [-1, 0, 1]) fan.oval(s ? red : white, -6 + abs(s), s * 4.6, s * 3, 8, 3.4, 1.8, -s * .5)
  // Three lengths, so that the flat drawing sets the red one between the white ones as well.
  j.tube(white, [[-15, 4, 0, 6], [-10, 5.5, 0, 9], [-4, 6, 0, 10]], 0, p.pink)
  j.tube(white, [[4, 5, 0, 10.6], [9, 5, 0, 10], [15, 5, 0, 8], [22, 8, 0, 3], [30, 13, 0, .1]], 0, p.pink)
  j.tube(red, [[-8, 6, 0, 9.4], [-5, 6, 0, 11], [4, 5, 0, 11.7], [7, 5, 0, 10]], 0, undefined, 3)
  eye(j, 17, 9, 6.4, 3.8, p.iris)
  for (let i = 0; i < 4; i++) {
    const near = i % 2 ? -1 : 1, x = -6 + i * 4.6
    const leg = j.joint(x, -1, near * 5)
    limb(leg, white, [[0, 0, 0, 2.2], [x * .7 - 1, -9, near * 5, 1.7], [x * 1.5 - 3, -18, near * 5, 1.3], [x * 1.7 - 1, -26, near * 4, .3]])
    moves.push(({ t, strike, recoil, sink }) => {
      leg.rotation.z = .09 * sin(t * 2.2 + i * 1.9) - .85 * strike + .7 * recoil + sink * (.5 + i * .16)
    })
  }
  for (const s of [-1, 1]) {
    const arm = j.joint(12, -1, s * 7)
    const far = s < 0, wrist: V = far ? [28, 4, -5] : [28, -12, 8], turn = far ? .5 : .06
    banded(arm, white, [[0, 0, 0, 2.2], [8, far ? -7 : -14, s * 5, 2.6], [20, far ? -5 : -17, s * 8, 2.7], [...wrist, 2.2]], red, [[.16, .4], [.62, .86]])
    const { hand, thumb } = pincer(arm, wrist, turn, .74, white, red, .8)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      // The near claw shoots out and plucks; the far one is up and open for the next bite.
      arm.rotation.z = .08 * sin(t * 1.9 + s) + .5 * coil + strike * (far ? .42 : .3) - recoil * .5 - sink * .9
      arm.scale.x = 1 - .28 * coil + strike * (far ? .12 : .5)
      hand.rotation.z = turn + .25 * coil - strike * (far ? -.12 : .3)
      thumb.rotation.z = .2 + .08 * sin(t * 2.7 + s * 2) + .5 * coil + strike * (far ? .55 : -.16)
    })
  }
  const feelers: Knot[][] = [
    [[0, 0, 0, 1.6], [-3, 13, 4, 1.45], [-20, 24, 8, 1.25], [-44, 25, 10, 1.05], [-62, 15, 10, .2]],
    [[0, 0, 0, 1.6], [2, 17, -3, 1.45], [-9, 34, -6, 1.25], [-32, 41, -8, 1.05], [-51, 36, -8, .2]],
    [[0, 0, 0, 1.6], [11, 12, 2, 1.45], [27, 22, 4, 1.25], [43, 23, 6, 1.05], [55, 17, 6, .2]],
    [[0, 0, 0, 1.6], [7, 19, -3, 1.45], [17, 34, -5, 1.25], [30, 41, -6, 1.05], [43, 39, -6, .2]],
  ]
  feelers.forEach((path, i) => {
    const feeler = j.joint(19, 8, i % 2 ? -2 : 3)
    feeler.tube(p.foam, path, 1, undefined, 6)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      // The dart sweeps them all back over it.
      const back = i < 2
      feeler.rotation.z = .09 * sin(t * 1.6 + i * 1.7) + .22 * coil + strike * (back ? .12 : 1.75 - .25 * i) - recoil * (back ? 1.1 : .45) + sink * (back ? .8 : -.9)
      feeler.scale.x = 1 + .05 * sin(t * 1.3 + i) + .12 * strike
    })
  })
  // It rocks from side to side, as the real one does to be seen by the fish it cleans.
  moves.push(({ t, breath, coil, strike, recoil, sink }) => {
    j.rotation.z += .1 + .06 * sin(t * 2.1) * (1 - sink) + .14 * strike
    j.rotation.y += .1 * sin(t * 1.05)
    j.position.x += 2.4 * sin(t * 1.05) + 14 * strike - 10 * recoil
    j.position.y += 5 * strike
    links.forEach((link, i) => {
      link.rotation.z = (i ? .42 : .2) * (1 - .92 * strike + .25 * coil) + .03 * breath + (i ? .3 : .5) * recoil + .12 * sink
    })
    fan.rotation.z = .3 * (1 - strike) + .06 * sin(t * 2.1)
    fan.scale.y = 1 + .5 * strike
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
  for (const [x, y, h] of [[0, 19, 15], [-11, 17, 13], [11, 17, 13], [-19, 12, 12], [22, 12, 11]] as const) spike(back, [x, y, 1], [x * .4, h, 0], 3)
  for (const [x, y, z] of [[-9, 13, 14], [9, 13, 14], [-20, 7, 15], [20, 7, 15], [25, 3, 9]] as const) spike(back, [x, y, z], [x * .2, 5, 6], 2.2)
  const face = j.joint(0, 1, 17)
  face.rotation.y = -.45
  for (const s of [-1, 1]) {
    face.tube(shell, [[s * 5, 1, -6, 2.4], [s * 6.4, 2.6, 4, 2.2]])
    orb(face, s * 6.6, 3.4, 6, 4, p.cream)
  }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    // The front pair stands close, the hind pair wide and high, so that every leg is seen.
    const leg = j.joint(s * 19, -2, (s > 0 ? 13 : 5) - i * 8)
    const knee = 15 + i * 7, out = 17 + i * 9, foot = 14 + i * 15
    const line = limb(leg, shell, [[0, 0, 0, 5], [s * out * .55, knee * .7, 2, 5.4], [s * out, knee, 2, 5],
      [s * (out + 7), knee - 17, 3, 4.4], [s * (foot + 6), -21 + i * 4, 4, 3], [s * foot, -40 + i * (s > 0 ? 1 : 5), 5, .3]], under)
    for (const u of s > 0 ? [.34, .5] : [.34, .5, .64]) {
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
    const s = big ? 1 : -1, arm = big ? j.joint(15, -3, 14) : j.joint(-13, -2, 14)
    const wrist: V = big ? [27, 1, 13] : [3, -14, 13]
    limb(arm, shell, [[0, 0, 0, big ? 6 : 4.6], [wrist[0] * .6, -9, 10, big ? 5.6 : 3.6], [...wrist, big ? 5 : 2.6]], under)
    const { hand, thumb } = pincer(arm, wrist, big ? .75 : -.1, big ? 1.4 : .7, shell, spine, big ? 1.9 : 1.1)
    if (big) for (const [x, y] of [[2, 7], [9, 9.5], [8, -9.5]] as const) spike(hand, [x, y * .8, 2], [-2, y * .55, 1], 1.7)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      arm.rotation.z = big ? .04 * sin(t * 1.1) + .42 * coil - .5 * strike + .25 * recoil - .8 * sink : .12 * sin(t * 2.3) - .3 * recoil
      arm.scale.x = big ? 1 + .3 * strike : 1
      hand.rotation.z = big ? .75 + .2 * coil - .3 * strike : -.1 + .2 * sin(t * 2.3 + 1)
      thumb.rotation.z = big ? .2 + .06 * sin(t * 1.1 + 1) + .6 * coil - .36 * strike : .25 + .2 * sin(t * 2.3)
    })
  }
  // Too heavy to hop: it leans into a blow and squats under one.
  moves.push(({ breath, coil, strike, recoil, sink }) => {
    j.rotation.set(.24 + .1 * coil, .5 + .16 * strike - .1 * coil, .02 * breath + .07 * coil - .12 * strike + .13 * recoil - .16 * sink)
    // The big claw swings far back from us: all of it comes forward, before the ink behind it (sculpt.ts `outlineHull`).
    j.position.set(12 * strike - 5 * coil - 4 * recoil, .5 * breath + 3 * coil - 2 * strike - 7 * recoil - 24 * sink, 34)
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
    limb(paddle, p.pearl, [[0, 0, 0, 2.2], [-3, -8, 1, 1.8], [-8, -13, 1, .2]])
    moves.push(({ t }) => { paddle.rotation.z = .42 * sin(t * 6 - i * 1.1) })
  }
  for (const s of [-1, 1]) {
    const arm = one.joint(6, -5 + s * 2, s * 7)
    const up = s < 0
    const wrist: V = up ? [33, 13, 0] : [31, -8, 4]
    limb(arm, p.pearl, [[0, 0, 0, 2.6], [16, up ? 1 : -12, 2, 2.8], [...wrist, 2.4]], p.pink)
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

// White and blind, in long golden sleeves: the hair on both arms, waved over the seep to feed what grows there.
function yetiCrab({ body: j, moves }: Rig) {
  const coat = p.pearl, under = p.opal
  j.tube(coat, [[-40, -7, 0, 3], [-33, -3, 0, 9, 11], [-20, 0, 0, 13, 17], [-4, 0, 0, 13, 17], [7, -1, 0, 9, 13], [14, -1, 0, 4, 7], [21, 1, 0, .2]], 0, under)
  for (let i = 0; i < 3; i++) j.oval(i % 2 ? under : coat, -40 - i * 3, -9 - i * 5, 0, 6 - i, 5, 11 - i * 2, .5 + i * .35)
  // Blank stubs where eyes would be, and two short feelers to find its way by.
  for (const s of [-1, 1]) {
    j.oval(p.dusk, 11, 8, s * 6, 3.4, 3, 3, .3)
    j.tube(coat, [[15, 3, s * 4, 1.7], [24, 9, s * 6, 1.4], [32, 7, s * 8, .1]])
  }
  const hair = [p.heat, '#d8b54a', p.cream]
  for (let i = 0; i < 5; i++) {
    const near = i < 3, x = near ? -26 + i * 11 : -20 + (i - 3) * 14
    const leg = j.joint(x, -5, near ? 12 : -10)
    const lean = near ? (i - 1.4) * 6 : (i - 3.5) * 9
    limb(leg, coat, [[0, 0, 0, 3.6], [lean - 3, 2, near ? 8 : -4, 3.6], [lean * 1.6 - 5, -13, near ? 10 : -5, 2.8], [lean * 1.7 - 2, -29, near ? 9 : -5, .3]], under)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      leg.rotation.z = .06 * sin(t * 1.4 + i * 2) - .3 * strike + .12 * coil + .3 * recoil + .6 * sink
    })
  }
  for (const s of [-1, 1]) {
    const far = s < 0, arm = j.joint(far ? 3 : 9, far ? 5 : -8, s * 10)
    const wrist: V = far ? [44, 32, -2] : [45, -1, 8]
    const line = limb(arm, coat, [[0, 0, 0, 4], [14, far ? 15 : 4, s * 3, 5], [30, far ? 28 : 5, s * 5, 5], [...wrist, 4]], under)
    const turn = far ? .3 : -.12
    const { hand, thumb } = pincer(arm, wrist, turn, 1, coat, p.paper, 1.15)
    // The hair falls from the arm in tresses, each on a pivot of its own, so that a wave runs down the sleeve.
    const tresses = [0, 1, 2, 3, 4, 5].map(k => {
      const at = line.getPoint(.12 + k * .19), tress = k < 5 ? arm.joint(at.x, at.y, at.z) : hand.joint(8, 0, 0)
      const locks = j.detail ? 10 : 5
      for (let i = 0; i < locks; i++) {
        // From the top of the arm, over its near side, and down: longest at the shoulder.
        const x = ((i + .5) / locks - .5) * 11, long = (k < 5 ? 23 - k : 15) + 4.5 * sin(k * 2.9 + i * 2.3), curl = 2.6 * sin(i * 2.1 + k)
        const fat = j.detail ? 1.35 : 2.1, out = 6 + i % 3
        tress.tube(hair[(i + k) % 3]!, [[x + 1, 4.8, 1, fat * .7], [x, 1.4, out, fat], [x - 1.4 + curl, -long * .5, out + 1, fat * 1.08], [x - 3 - curl * .6, -long, out - 1, .15]], 0, undefined, 3)
      }
      return tress
    })
    moves.push(({ t, coil, strike, recoil, sink }) => {
      // Both arms go up; then the near one is flung out straight ahead while the far one stays high, claw open.
      const wave = t * 1.5 + (far ? 1.9 : 0)
      const lift = .15 * sin(wave) + (far ? .4 : .7) * coil + (far ? .74 : .2) * strike - (far ? 1.35 : .3) * recoil - (far ? 1.5 : .7) * sink
      arm.rotation.z = lift
      arm.scale.x = 1 - (far ? .1 : .3) * coil + (far ? 0 : .34) * strike - .34 * recoil
      hand.rotation.z = turn + .16 * sin(wave - .7) + (far ? .2 : 0) * strike + .6 * recoil
      thumb.rotation.z = .24 + .1 * sin(wave - 1) + .4 * coil + (far ? .4 : -.3) * strike
      // It hangs straight whatever the arm does, and trails behind it.
      tresses.forEach((tress, k) => {
        tress.rotation.z = -.85 * lift - (k === 5 ? hand.rotation.z : 0) - .2 * cos(wave - k * .7) - (far ? -.25 : .75) * strike + .5 * recoil
      })
    })
  }
  moves.push(({ t, breath, coil, strike, recoil, sink }) => {
    j.rotation.set(.16 + .05 * breath, -.3 + .1 * sin(t * .75), .03 * sin(t * 1.5) + .12 * coil + .1 * strike + .2 * recoil - .3 * sink)
    j.position.y += -4 * recoil + 6 * sink
  })
}

// The hunched one: a white flea as big as a loaf, plate over plate, that curls up tight and springs.
function trenchAmphipod({ body: j, moves }: Rig) {
  const count = 11, mid = 5.4, gap = 6.6
  const plates: { plate: Joint, i: number }[] = []
  for (let i = 0; i < count; i++) {
    // The plates are tallest in the middle of the back, and the tail runs out narrow.
    const plate = j.joint(), tall = 15 - .28 * (i - 6) ** 2 * (i < 6 ? 1 : 1.5)
    plates.push({ plate, i })
    plate.oval('#a9b6c4', -2.6, -.2, 0, 5, tall, tall * .74, -.06)
    plate.oval(p.paper, 0, 0, 0, 5.6, tall, tall * .74, -.06, 0, p.opal)
    if (i > 2 && i < 10) plate.oval(p.pearl, 1, -tall * .72, tall * .52, 4.6, 8, 2.6, .12, 0, p.opal)
  }
  const at = (i: number) => plates[i]!.plate
  const head = at(10).joint(7, -2)
  head.oval(p.paper, 0, 0, 0, 7.6, 9, 7.6, -.2, 0, p.opal)
  orb(head, 1.8, 1.4, 6.2, 3.7, p.dusk)
  for (const [x, y, z] of [[5, 25, 3], [15, 21, 5]] as const) {
    // The head hangs down, so forward from it is up here.
    head.tube(p.pearl, [[3, 4, z * .4, 2.1], [x * .5 + 4, y * .5 + 2, z, 1.8], [x, y, z, 1.3], [x - 6, y + 8, z, .1]])
  }
  for (const s of [-1, 1]) head.tube(p.opal, [[2, -7, s * 3, 2], [6, -12, s * 4, 1.5], [3, -15, s * 4, .1]])
  // The forked tail it kicks with.
  const prongs = at(0).joint(-4, -1)
  for (const [y, z] of [[5, 2], [-1, 5], [-6, 0]] as const) prongs.tube(p.pearl, [[2, 0, z * .4, 2.4], [-7, y * .5, z, 1.9], [-19, y * 1.5, z, .15]], 0, p.opal)
  // Three long legs stand out behind, as an amphipod's do, and three short ones hang before them, a hook on each to grab with.
  for (let i = 0; i < 6; i++) {
    const hind = i < 3, plate = at(hind ? 3 + i : 4 + i), leg = plate.joint(0, -14, 7)
    if (hind) limb(leg, p.pearl, [[0, 2, 0, 2.8], [-9, -4, 3, 2.6], [-15 - i, -14, 4, 1.8], [-22, -20, 4, .2]], p.opal)
    else {
      limb(leg, p.pearl, [[0, 2, 0, 2.6], [4, -6, 2, 2.2], [2, -12, 3, 2]], p.opal)
      leg.oval(p.pearl, 2, -14, 3, 3, 4.4, 2.6, .1, 0, p.opal)
      leg.tube(p.dusk, [[.6, -17, 3, 1.4], [4, -21, 3, 1.2], [8, -19, 3, .1]])
    }
    moves.push(({ t, coil, strike, recoil, sink }) => {
      leg.rotation.z = .16 * sin(t * 3.1 + i * 1.3) * (1 - sink) + (hind ? .5 * coil - .7 * strike : -.4 * coil + (.02 + .24 * i) * strike) + (hind ? .4 : -.5) * recoil + (hind ? .5 : -.4) * sink
      if (!hind) leg.scale.setScalar(1 + .45 * strike)
    })
  }
  moves.push(({ t, breath, coil, strike, recoil, sink }) => {
    // Now and then it hops where it is.
    const hop = Math.max(0, sin(t * 1.15)) ** 12
    const bend = .245 + .012 * breath + .1 * coil + .12 * recoil + .1 * sink - .05 * hop
    // It kicks its hind half straight and comes down on its prey with the front half still hooked.
    const fore = bend - .04 * strike, aft = bend - .23 * strike
    let x = 0, y = 0, turn = 0
    const spots = plates.map(() => [0, 0, 0] as V)
    for (const way of [1, -1]) {
      const arch = way > 0 ? fore : aft
      x = -way * gap / 2; y = 0
      for (let i = way > 0 ? 6 : 5; i >= 0 && i < count; i += way) {
        turn = -(i - mid) * arch
        const half = turn + way * arch / 2
        x += way * gap * cos(half); y += way * gap * sin(half)
        spots[i] = [x, y, turn]
      }
    }
    const low = min(...spots.map(([, v]) => v)), rise = -low / 2
    plates.forEach(({ plate, i }) => {
      const [u, v, a] = spots[i]!
      plate.position.set(u, v + rise, 0)
      plate.rotation.z = a
    })
    prongs.rotation.z = -.35 + .1 * sin(t * 3.1) - .5 * coil + .5 * strike
    head.rotation.z = .6 * strike
    j.rotation.z += -.1 + .1 * coil + .62 * strike + .5 * recoil - .3 * sink
    j.position.x += 14 * strike - 5 * coil
    j.position.y += 13 * hop - 5 * coil + 30 * strike * (1 - strike)
  })
}

// All claw: it cocks the great thumb, and the water itself goes off.
function snappingShrimp({ body: j, moves }: Rig) {
  const coat = p.cream, band = p.wine
  const tail = j.joint(-13, 2)
  for (let i = 5; i >= 0; i--) {
    const a = .12 + i * .2
    tail.oval(p.heat, -34 * sin(a) - 1.8, 34 * cos(a) - 34, 0, 5.4 - i * .3, 9.4 - i * .8, 8.4 - i * .8, a)
    tail.oval(coat, -34 * sin(a), 34 * cos(a) - 34, 0, 5.4 - i * .3, 9.8 - i * .8, 8.8 - i * .8, a, 0, p.pink)
  }
  for (const s of [-1, 0, 1]) tail.oval(s ? band : p.heat, -35 - abs(s), -21 + s * 5, s * 2, 7.5, 3, 1.8, .5 - s * .42)
  j.tube(coat, [[-18, 2, 0, 7], [-13, 3, 0, 9], [-9, 3, 0, 10]], 0, p.pink)
  j.tube(band, [[-11, 3, 0, 9.2], [-9, 3, 0, 10.8], [-5, 3, 0, 11.4], [-2, 3, 0, 10.4]], 0, undefined, 3)
  j.tube(coat, [[-4, 3, 0, 10.7], [3, 3, 0, 10.6], [9, 3, 0, 9.4], [14, 4.6, 0, 6.6], [18, 6.6, 0, 3.2], [24, 9.6, 0, .1]], 0, p.pink)
  orb(j, 9, 9, 6.6, 4.6, p.heat)
  for (const [x, y, z] of [[-13, 21, 5], [-7, 32, -4]] as const) {
    const feeler = j.joint(12, 9, z * .5)
    feeler.tube(p.heat, [[0, 0, 0, 1.4], [x * .1, y * .6, z, 1.2], [x, y, z, .9], [x * 2.6 - 6, y - 3, z, .1]], 0, undefined, 5)
    moves.push(({ t, coil, strike, recoil }) => { feeler.rotation.z = .1 * sin(t * 1.9 + z) + .2 * coil + .5 * strike - .5 * recoil })
  }
  for (let i = 0; i < 4; i++) {
    const near = i % 2 ? -1 : 1, x = -9 + i * 5, leg = j.joint(x, -4, near * 6)
    limb(leg, i % 2 ? p.pink : coat, [[0, 0, 0, 2.3], [x * .5 - 3, -8, near * 5, 1.9], [x * .9 - 3, -17, near * 5, 1.4], [x - 1, -24, near * 4, .2]])
    moves.push(({ t, strike, recoil, sink }) => { leg.rotation.z = .08 * sin(t * 2 + i * 1.8) - .35 * strike + .5 * recoil + .7 * sink })
  }
  // The small claw, tucked behind the great one.
  const lesser = j.joint(9, -4, 7)
  limb(lesser, coat, [[0, 0, 0, 2.2], [6, -10, 3, 2.4], [15, -12, 4, 2]])
  pincer(lesser, [15, -12, 4], .1, .5, coat, band)
  const arm = j.joint(10, 0, 4)
  limb(arm, coat, [[0, 0, 0, 3.4], [7, -5, 3, 4.2], [15, -2, 4, 4.4]], p.pink)
  const fist = arm.joint(15, -2, 4)
  fist.scale.setScalar(1.14)
  fist.tube(coat, [[-3, 0, 0, 3], [3, 0, 0, 9, 7], [8, .4, 0, 12, 9]], 0, p.pink)
  fist.tube(band, [[5, 0, 0, 10, 8], [8, .4, 0, 13, 10], [14, 1, 0, 15, 11.6], [17, 1, 0, 14.4, 11]], 0, undefined, 3)
  fist.tube(coat, [[15, 1, 0, 14.4, 11], [27, 0, 0, 13, 10], [34, -3, 0, 8, 7], [38, -5, 0, .5]], 0, p.pink)
  // The lower finger grows out of the palm; only the hammer above it moves.
  fist.tube(p.heat, [[17, -3, 0, 5], [27, -5.6, 0, 6.8], [38, -8, 0, 5], [49, -3, 0, .3]], 0, p.lemon)
  const hammer = fist.joint(25, 8)
  hammer.tube(p.heat, [[-5, 0, 0, 4], [2, 4, 0, 6.8, 6], [13, 4, 0, 6.2, 5.4], [23, -1, 0, 3.6], [27, -6, 0, .3]], 0, p.lemon)
  hammer.oval(band, 7, -3, 0, 4, 3.4, 3.4)
  // The shot: a bubble that bursts white, and the ring of the blow going out before it.
  const shot = fist.joint(50, 0)
  for (let i = 0; i < 9; i++) shot.oval(i % 3 ? p.foam : p.heat, 5 + i * 3.4, (i % 2 ? 1 : -1) * (i * .9 + 1), (i % 3) * 2, 4.4 - i * .35, 4.4 - i * .35, 3, 0, 1)
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * .42
    shot.tube(i % 2 ? p.core : p.foam, [[9 * cos(a), 9 * sin(a), 0, .4], [19 * cos(a), 19 * sin(a), 0, 1.7], [(i % 2 ? 29 : 37) * cos(a), (i % 2 ? 29 : 37) * sin(a), 0, .1]], 1)
  }
  moves.push(({ t, breath, coil, strike, recoil, sink }) => {
    const shut = T.MathUtils.smoothstep(strike, .3, .75), pop = T.MathUtils.smoothstep(strike, .74, .97)
    hammer.rotation.z = (.34 + .06 * sin(t * 1.7) + .75 * coil) * (1 - shut) - .1 * shut
    arm.rotation.z = .24 + .05 * sin(t * 1.3) + .26 * coil - .3 * strike - .75 * recoil - .8 * sink
    arm.scale.x = 1 - .22 * coil + .24 * strike
    fist.rotation.z = -.08 - .1 * coil + .1 * strike - .2 * recoil
    lesser.rotation.z = .1 * sin(t * 2.6) - .4 * recoil
    shot.visible = pop > 0
    shot.scale.setScalar(pop * (.95 + .08 * sin(t * 40)))
    // The kick of it throws the shrimp back.
    j.position.x -= 16 * pop + 4 * recoil
    j.rotation.z += .05 + .1 * pop
    tail.rotation.z = .08 * breath - .2 * coil + .3 * pop + .95 * recoil + .5 * sink
  })
}

// Up on its plates with both clubs folded under its chin, and eyes on stalks that look two ways at once.
function mantisShrimp({ body: j, moves }: Rig) {
  const coat = p.glass, edge = p.heat, under = p.lemon
  const rear = j.joint(-6, -6)
  for (let i = 6; i >= 0; i--) {
    const x = -4 - i * 7.4, y = -2.6 * sin(i * .5), tall = 11.6 - i * .25
    rear.oval(edge, x - 2.6, y, 0, 5, tall, 14 - i * .4, .05)
    rear.oval(i % 2 ? '#5fae95' : coat, x, y, 0, 5.8, tall + .5, 14.4 - i * .4, .05, 0, under)
    if (i > 0 && i < 6) rear.tube(p.pink, [[x, y - 8, 9, 2.2], [x - 3, y - 15, 11, 2.6, 1.4], [x - 6, y - 20, 11, .2]])
  }
  const fan = rear.joint(-52, -1)
  fan.oval(coat, -3, 0, 0, 9, 9, 11, 0, 0, under)
  for (let i = 0; i < 5; i++) {
    const a = PI + (i - 2) * .5, long = 25 - abs(i - 2) * 2
    fan.tube(i % 2 ? edge : p.lure, [[2 * cos(a), 5 * sin(a), 0, 3], [long * .6 * cos(a), long * .6 * sin(a), (i - 2) * 2, 4.4, 1.8], [long * cos(a), long * sin(a), (i - 2) * 3, .2]])
  }
  // The front third rears up.
  const chest = j.joint(-4, -4)
  banded(chest, coat, [[-16, -7, 0, .5], [-9, -4, 0, 10, 12], [0, 2, 0, 12, 14], [9, 12, 0, 12, 13], [16, 23, 0, 9, 10], [19, 30, 0, 4, 5], [20, 33, 0, .3]], edge, [[.25, .32], [.42, .49]], under, 1.12)
  for (const s of [-1, 1]) {
    const stalk = chest.joint(18, 27, s * 5)
    const x = s > 0 ? -5 : 13, y = s > 0 ? 17 : 14
    limb(stalk, coat, [[0, 0, 0, 2.8], [x * .3, y * .5, s * 3, 2.3], [x, y - 4, s * 5, 2.4]])
    orb(stalk, x, y, s * 6 + 1, 6.6, p.lure, true)
    chest.tube(p.lure, [[18, 25, s * 4, 1.6], [29, 25, s * 7, 1.3], [35, 17, s * 9, .1]])
    moves.push(({ t, coil, recoil }) => {
      stalk.rotation.z = .2 * sin(t * 1.4 + s * 1.3) - .2 * coil + (s > 0 ? .7 : .4) * recoil
    })
  }
  for (let i = 0; i < 3; i++) {
    const leg = chest.joint(-4 + i * 5, -3 + i * 4, 9)
    limb(leg, p.pink, [[0, 0, 0, 2.4], [4 + i * 2, -10, 3, 2], [2 + i * 3, -20 - i * 2, 3, .2]])
    moves.push(({ t, strike, sink }) => { leg.rotation.z = .12 * sin(t * 2.4 + i * 1.6) + .3 * strike - .5 * sink })
  }
  for (const s of [-1, 1]) {
    const arm = chest.joint(12, 7, s * 9)
    limb(arm, coat, [[0, 0, 0, 5], [12, -11, s * 2, 5], [27, -14, s * 3, 4.4]], under)
    // A boxer's glove on a thin forearm, held up in front of the chest.
    const club = arm.joint(27, -14, s * 3)
    club.oval(edge, 0, -.6, 0, 4.8, 4.6, 4.8, 0, 0, under)
    club.tube(edge, [[0, -1, 0, 3.8], [1, 8, 0, 2.8], [0, 18, 0, 3.4]], 0, under)
    club.oval(p.red, 0, 22, 0, 8, 9.4, 8, 0, 0, '#8f2338')
    club.oval(p.heat, 5.4, 24, 2.6, 3.2, 4.4, 4.4)
    // What the blow leaves in the water behind it.
    const flash = arm.joint(27, -14, s * 3)
    // It stops short of the club, which is what must be seen.
    for (let k = 0; k < (s > 0 ? 2 : 1); k++) {
      const path: Knot[] = [], r = 32 - k * 9
      for (let q = 0; q <= 6; q++) path.push([r * cos(1.22 - q * .125), r * sin(1.22 - q * .125), 0, .1 + 1.9 * sin(PI * (q / 6) ** 1.4)])
      flash.tube(k ? p.heat : p.foam, path, 1)
    }
    for (let k = 0; k < 6; k++) flash.oval(p.foam, 48 + 5 * cos(k * 2.4), -2 + 10 * sin(k * 2.4), 2, 2.8 - k * .25, 2.8 - k * .25, 2, 0, 1)
    moves.push(({ t, coil, strike, recoil, sink }) => {
      // The near club lands first and the far one after it.
      const hit = T.MathUtils.smoothstep(strike, s > 0 ? .1 : .45, s > 0 ? .55 : .95)
      const pop = Math.max(0, T.MathUtils.smoothstep(strike, s > 0 ? .74 : .82, s > 0 ? .9 : 1))
      arm.rotation.z = (s > 0 ? -.12 : .22) + .05 * sin(t * 2.1 + s) - .3 * coil * (1 - hit) + (s > 0 ? .5 : .3) * hit + .3 * recoil - .5 * sink
      arm.scale.x = 1 - .15 * coil + .25 * hit
      club.rotation.z = (s > 0 ? .12 : -.1) + .06 * sin(t * 2.1 + s + 1) + .3 * coil * (1 - hit) - (s > 0 ? 1.7 : 1.5) * hit + .25 * recoil - .8 * sink
      club.scale.setScalar(1 + .28 * hit)
      flash.visible = pop > 0
      flash.scale.setScalar(pop)
      flash.rotation.z = -.1
    })
  }
  moves.push(({ t, breath, coil, strike, recoil, sink }) => {
    chest.rotation.z = .05 * breath + .2 * coil - .1 * strike + .22 * recoil - .5 * sink
    rear.rotation.z = .03 * breath + .14 * coil - .1 * recoil + .3 * sink
    fan.rotation.z = .1 * sin(t * 1.6) + .3 * coil - .3 * strike + .7 * recoil
    fan.scale.y = 1 + .06 * sin(t * 1.6) + .25 * coil
    j.rotation.z += .04 - .1 * recoil
    // Its tail lies far back from us: the whole of it comes forward, before the ink behind it (sculpt.ts `outlineHull`).
    j.position.z = 14
  })
}

export const claws = {
  cleaner_shrimp: { home: 'blue', make: cleanerShrimp },
  king_crab: { home: 'bottom', make: kingCrab },
  barrel_shrimp: { home: 'sparks', make: barrelShrimp },
  yeti_crab: { home: 'bottom', make: yetiCrab },
  trench_amphipod: { home: 'bottom', make: trenchAmphipod },
  snapping_shrimp: { home: 'blue', make: snappingShrimp },
  deep_mantis_shrimp: { home: 'sparks', make: mantisShrimp },
} satisfies Record<string, Made>
