import { p, sequence } from './palette.ts'
import type { Motion, Rig } from './poses.ts'
import { eye, type Joint } from './sculpt.ts'

// The owner, 2026-12-21: "I want to make the mechanic something that a human will infer, without text, simply from how the
// visual elements work". What each boss's rule comes to is worn by its figure (poses.ts `Motion.n`): Broadbill's sword is
// whole or gone, Glim's lamp burns lower with each hit till it is out, Carmine has eaten his pack.

/** The colours of Broadbill's sword, which one of hers can come to carry (client/board/skin-boss.ts). */
export const SWORD = { steel: '#a0b0b9', shine: '#e5e7e9', bone: '#efe6cf' } as const

/** `n`: 0 while he has his sword, 1 once it has broken off; `then`: the same by the plan. */
export function broadbill({ body, moves }: Rig, fighting = false) {
  const steel = '#687989', fin = '#536679', silver = '#e5e7e9'
  const tail = fighting ? body.joint(-48,0,-12) : body.joint(-52)
  tail.fin(fin, [[6, 3], [-3, 8], [-12, 21], [-24, 31], [-26, 31],
    [-17, 16], [-13, 6], [-13, -5], [-17, -15], [-25, -29], [-20, -27],
    [-9, -17], [0, -5], [6, -3]], 0, 1.8)
  for (const side of [-1, 1]) {
    tail.tube(steel, [[4, 0, 0, 3], [-8, 13 * side, 0, 2], [-26, 31 * side, 0, 0]])
    body.fin(fin, [[-29, side * 8], [-43, 14 * side], [-39, 6 * side]], 0, 1.1)
  }
  body.fin(fin, [[-19, 12], [-13, 20], [-11, 28], [-13, 37], [-20, 51],
    [-14, 49], [-5, 43], [5, 33], [15, 15]], 0, 2.2)
  body.tube(steel, [[-20, 51, 0, 0], [-6, 41, 0, 1.9], [14, 15, 0, 3]])
  body.tube(steel, [[-60, 0, 0, .1], [-53, 0, 0, 3.6], [-37, 0, 0, 6],
    [-17, .5, 0, 14, 11], [4, 1, 0, 19, 15], [21, 1, 0, 19, 16],
    [37, 2, 0, 14, 13], [51, 3, 0, 7], [57, 3, 0, 3]], 0, silver, 7)
  // The flattened upper jaw goes on for the last third of his length, and in a fight for more than that: it is the longest
  // thing in the water. What breaks off is the blade; the root of it stays on him, short and pale, in splinters.
  const [cut, end] = fighting ? [78, 192] : [84, 126]
  body.tube(SWORD.steel, [[44, 4, 0, 6], [59, 4, 0, 3.9, 5.4], [70, 4.4, 0, 3.4, 4.6], [cut + 2, 5, 0, 3, 4]], 0, silver)
  const blade = body.joint(cut, 5, 0)
  blade.tube(SWORD.steel, [[-1, 0, 0, 3, 4], [(end - cut) * .4, .5, 0, 2.5, 3.4], [(end - cut) * .8, 1.2, 0, 1.6, 2.4], [end - cut, 1.6, 0, .01]], 0, silver)
  blade.joint(end - cut, 1.6, 0).name = 'tip'
  const stump = body.joint(cut, 5, 0)
  for (const [y, long, z] of [[3, 11, 1], [1, 5, 3], [-.8, 17, .5], [-3, 8, 2]] as const) {
    stump.tube(SWORD.bone, [[-6, y * .75, z, 2.2], [long * .4, y, z, 1.6], [long, y * 1.3, z * .6, .05]], 0, '#fff8e6')
  }
  stump.oval(SWORD.bone, -.5, 0, 0, 2, 4.4, 5)
  // A crack goes round it where the plan has it break.
  const crack = body.joint(cut, 5, 0)
  crack.tube('#fffbe8', [[-5, 8, 1, .3], [-1, 3.4, 5, 1.7], [-4.4, .6, 6, 1.4], [1.6, -2.4, 5, 1.7], [-3, -8, 1, .3]], 1)
  body.tube(silver, [[27, -6, 0, 8], [41, -5, 0, 5], [57, .2, 0, .3]])
  body.tube(fin, [[30, -6, 13, 0], [43, -3, 10, 1], [58, 1, 1, .1]])
  body.tube('#bacbd1', [[-54, 0, 4, .1], [-18, 2, 11, .73], [4, 2, 15, .8], [23, 2, 16, .1]])
  body.tube(fin, [[23, 12, 12, .1], [17, 1, 16.1, 1], [22, -11, 13, .2]])
  eye(body, 34, 6, 13, 7.1, '#d9dcd2')
  // In a fight the long dorsal folds toward the back.
  if (fighting) body.deform((x,y,z) => [x, y-.45*Math.max(0,y-18), z])
  const wing = body.joint(16, -5, 14)
  wing.fin(steel, [[0, 1], [-13, -3], [-38, -22], [-18, -16], [-5, -9]], 0, 2)
  moves.push(({ t, strike, recoil, leave, n = 0, then = n }) => {
    const gone = Math.min(1, Math.max(0, n))
    blade.visible = gone < .5
    stump.visible = !blade.visible
    crack.visible = blade.visible && then > n + .3
    tail.rotation.y = .38 * Math.sin(t * 3) - strike * .48
    tail.rotation.z = .31 * recoil + leave * .65
    wing.rotation.z = -.41 * strike + .51 * recoil
    body.rotation.y = -.13 + .08 * Math.sin(t) + .07 * strike - .55 * recoil
    body.rotation.z += .22 * strike + .28 * leave
    if (fighting) {
      // While he has it he glides, level, behind the point of it; without it he thrashes, and cannot keep still.
      const wild = gone * (1 - leave)
      body.rotation.x = 0
      body.rotation.y = .1 + .035*Math.sin(t) - .3*recoil + wild * .2 * Math.sin(t * 7.3)
      body.rotation.z = .02 * Math.sin(t * 1.1) + .05 * strike + .4 * recoil + .28 * leave + wild * (.11 * Math.sin(t * 9.1) + .06 * Math.sin(t * 14.7))
      body.position.y += wild * 2.6 * Math.sin(t * 11.3)
      body.scale.y *= 1.34
      wing.rotation.z -= .19 - wild * .5 * Math.sin(t * 12)
      tail.rotation.y = -.42 + (.16 + .5 * wild) * Math.sin(t * (3 + 11 * Math.round(gone)))
    }
    body.position.x -= 39 * leave
  })
}

/** A vaulted gape, with two combs of long inward-curving teeth. */
function vault(body: Joint, hide: string, lip: string, rand: () => number) {
  const jaw = body.joint(10, -15, 27)
  const throat = jaw.joint()
  throat.fin('#49364c', [[-2, 2], [7, 16], [22, 26], [37, 29],
    [43, 24], [43, 12], [44, -7], [44, -11], [31, -17], [10, -14]], 8, 3)
  const chin = jaw.joint()
  chin.tube(hide, [[-6, 2, 6, 4], [4, -12, 4, 10], [19, -21, 2, 12, 17],
    [38, -21, -1, 10, 17], [55, -11, 1, 6, 14], [59, -5, 2, .2]], 0, '#ae8990')
  chin.tube(lip, [[-5, 2, 10, 2], [9, -10, 14, 3], [31, -16, 14, 3],
    [49, -11, 12, 2.6], [58, -5, 9, 1]])
  jaw.tube(hide, [[-5, 1, 7, 4], [5, 18, 7, 6], [22, 29, 3, 8],
    [38, 30, 0, 7], [45, 23, 4, .6]])
  jaw.tube(lip, [[-5, 0, 11, 2], [6, 15, 12, 2.5], [22, 25, 11, 2.3],
    [36, 27, 9, 2], [45, 23, 4, .6]])
  for (let i = 0; i < 12; i++) {
    const u = i / 11, arch = Math.sin(u * Math.PI)
    const x = 6 + u * 47, y = -9 - arch * 6
    const length = 6 + 10 * u + rand() * 8
    chin.tube(p.cream, [[x, y, 13, 1.27], [x - 1, y + length * .56, 13, .64],
      [x - 4, y + length, 12, 0]])
    const a = 5 + u * 37, b = 13 + u * 11 + 6 * arch
    jaw.tube(p.pearl, [[a, b, 12, 1.13], [a, b - length * .49, 12, .67],
      [a - 3, b - length, 12, 0]])
  }
  return ({ breath, strike, recoil, leave }: Motion) => {
    chin.rotation.z = -.04 * breath - .34 * strike + .32 * recoil + .37 * leave
    throat.scale.y = 1 + .32 * strike - .31 * recoil - .35 * leave
    throat.position.y = -8 * strike + 8 * recoil + 9 * leave
  }
}

/**
 * In a fight she keeps her mouth shut on whoever is in it, and the teeth are bars: long, leaning inward, and far enough
 * apart to see between. `maw` is the middle of the room behind them; what is named `front` goes over whoever is there.
 */
function cage(body: Joint, hide: string, lip: string) {
  const jaw = body.joint(0, -10, 27)
  jaw.scale.set(1.24, 1.2, 1)
  const throat = jaw.joint()
  throat.fin('#3a2340', [[-4, 0], [2, 18], [18, 31], [42, 36], [64, 28], [71, 12], [73, -8], [68, -24], [44, -34], [18, -31], [2, -16]], 4, 3)
  throat.fin('#54354f', [[2, 0], [8, 15], [21, 24], [40, 26], [52, 12], [52, -8], [40, -22], [21, -22], [8, -13]], 6, 2)
  const maw = jaw.joint(37, -1, 9)
  maw.name = 'maw'
  const upper = jaw.joint(), chin = jaw.joint()
  const up = upper.joint(), low = chin.joint()
  for (const j of [upper, chin]) j.userData['part'] = 'front'
  for (const j of [up, low]) j.userData['part'] = 'teeth'
  upper.tube(hide, [[-7, 0, 5, 4], [2, 23, 4, 8], [20, 37, 1, 10], [44, 42, -1, 9], [64, 33, 1, 7], [75, 17, 4, .8]])
  upper.tube(lip, [[-6, -1, 10, 2], [3, 18, 11, 3], [20, 32, 11, 3.2], [43, 36, 10, 3], [63, 28, 8, 2.6], [75, 15, 5, .8]])
  chin.tube(hide, [[-7, 0, 5, 4], [2, -21, 2, 11, 9], [22, -38, 0, 13, 13], [47, -42, -1, 12, 13], [69, -30, 1, 8, 9], [81, -12, 3, .4]], 0, '#ae8990')
  chin.tube(lip, [[-6, 0, 11, 2], [4, -17, 14, 3.4], [23, -30, 14, 3.8], [46, -33, 13, 3.6], [67, -23, 10, 2.8], [80, -9, 5, .8]])
  // Six from above and five from below, each in the gap between two of the others.
  for (let i = 0; i < 6; i++) {
    const u = i / 5, x = 9 + 60 * u, y = 25 + 11 * Math.sin(u * 2.6 + .2) - 9 * u, long = 21 + 7 * Math.sin(u * Math.PI)
    up.tube(p.pearl, [[x, y, 13, 2.3], [x - 1.4, y - long * .5, 14, 1.5], [x - 7, y - long, 11, 0]])
  }
  for (let i = 0; i < 5; i++) {
    const u = i / 4, x = 16 + 55 * u, y = -25 - 9 * Math.sin(u * 2.7 + .3) + 9 * u, long = 20 + 7 * Math.sin(u * Math.PI)
    low.tube(p.cream, [[x, y, 13, 2.3], [x - 1.4, y + long * .5, 14, 1.5], [x - 7, y + long, 11, 0]])
  }
  return ({ breath, strike, recoil, leave }: Motion) => {
    const open = Math.max(strike, .7 * leave)
    chin.rotation.z = -.025 * breath - .46 * open + .06 * recoil
    upper.rotation.z = .02 * breath + .13 * open - .05 * recoil
    throat.scale.y = 1 + .3 * open
    throat.position.y = -9 * open
    maw.position.y = -1 - 7 * open
  }
}

/** `n`: how much of her light is left, 5 all of it and 0 out; `then`: the same by the plan. */
export function glim({ body, moves }: Rig, fighting = false) {
  const hide = '#745662', shadow = '#594653', lip = '#9c7280'
  const rand = sequence(209)
  const tail = body.joint(-36)
  tail.tube(hide, [[12, 0, 0, 26], [-9, 2, 0, 14], [-21, 3, 0, 6]])
  tail.fin(shadow, [[-16, 9], [-36, 21], [-40, 17], [-43, 8],
    [-41, -8], [-37, -12], [-16, -3]], 0, 3)
  for (let i = 0; i < 6; i++) {
    tail.tube(hide, [[-15, 3, 4, 1], [-39, 18 - i * 5.6, 3, .15]])
  }
  body.oval(hide, -7, -2, 0, 47, 44, 36, .17, 0, '#91717b')
  body.oval(hide, 14, 16, 1, 35, 25, 29, -.17)
  for (let i = 0; i < 43; i++) {
    const a = rand() * Math.PI * 2, r = .43 + .55 * rand()
    const x = Math.cos(a) * r, y = Math.sin(a) * r
    body.oval(i % 4 ? shadow : lip, -7 + 46 * x, -2 + 43 * y,
      36 * Math.sqrt(1 - r * r), .75 + 1.73 * rand())
  }
  const fin = body.joint(-21, -6, 33)
  fin.fin(shadow, [[5, 1], [-2, 4], [-21, 1], [-28, -5], [-27, -11],
    [-23, -18], [-12, -21], [0, -13]], 0, 2.4)
  for (let i = 0; i < 5; i++) {
    fin.tube(hide, [[1, -3, 3, 2], [-24 + i * 3, -4 - i * 4, 3, .14]])
  }
  const gape = fighting ? cage(body, hide, lip) : vault(body, hide, lip, rand)
  const look = body.joint()
  look.userData['part'] = 'eye'
  eye(look, fighting ? 20 : 24, fighting ? 43 : 25, fighting ? 38 : 29, fighting ? 4.6 : 3.05, p.cream)
  const rod = body.joint(9, 35, 7)
  // In a fight it stands out before her jaws, clear of them, where she and whoever is near it are seen by it.
  if (fighting) rod.tube(shadow, [[-4, 4, 0, 4], [6, 21, 10, 2.5], [30, 30, 26, 2], [62, 29, 33, 1.7],
    [82, 21, 35, 1.5], [88, 10, 35, 1.9]], 0, lip, 8)
  else rod.tube(shadow, [[-4, 0, 0, 4], [9, 18, 3, 2.3], [34, 25, 5, 1.7],
    [54, 19, 7, 1.4], [60, 9, 8, 1.2], [61, -4, 8, 1.6]], 0, lip, 8)
  const lure = fighting ? rod.joint(88, 3, 35) : rod.joint(61, -7, 8)
  const lit = lure.joint(), out = lure.joint(), ember = lure.joint()
  lure.name = 'tip'
  lit.oval('#e9f569', 0, 0, 0, 7, 8, 7, 0, 1)
  lit.oval('#fffed9', 1, 0, 4, 5, 6, 4, 0, 1)
  // Burnt out: a grey bulb, and in it, while any of it is left, less of the light with every hit.
  out.oval('#4c4556', 0, 0, 0, 9.4, 10.6, 9, 0, 0, '#6d6474')
  out.tube('#8d8494', [[-4, 5, 7.6, .3], [-1, 1, 9.2, .8], [2, -5, 7.6, .3]])
  ember.oval('#c9b04a', 0, -1, 6, 3.4, 3.8, 4, 0, 1)
  moves.push((m) => {
    const { t, breath, strike, recoil, leave, n = 5, then = n } = m
    const left = Math.min(1, Math.max(0, n / 5)), will = Math.min(1, Math.max(0, then / 5))
    if (fighting) {
      tail.rotation.y = .95
      body.rotation.z += .19
    }
    body.rotation.y = .08 + .04 * breath + .14 * strike
    body.rotation.z += .14 * strike - .67 * leave
    rod.rotation.z = .065 * breath - .2 * strike + .35 * recoil + .18 * leave
    gape(m)
    fin.rotation.z = breath * .21 - strike * .68
    tail.rotation.z = -.14 * breath + .44 * strike + .57 * leave
    // It burns, less and less of it; where the plan puts it out it is dark already, and only spits now and then.
    const spits = will < .02 && left > .02
    lit.visible = left > .02 && (!spits || Math.sin(t * 17) * Math.sin(t * 5.3) > .62)
    out.visible = fighting && !lit.visible
    ember.visible = !lit.visible && fighting && Math.sin(t * 5) > .3
    lit.scale.setScalar((!fighting ? 1 : spits ? .62 : .55 + 1.25 * left) + .08 * breath - .69 * leave)
    body.position.y -= leave * 49
  })
}
