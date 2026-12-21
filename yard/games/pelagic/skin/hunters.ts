import { p, sequence } from './palette.ts'
import type { Rig } from './poses.ts'
import { eye } from './sculpt.ts'

export function broadbill({ body, moves }: Rig, fighting = false) {
  const steel = '#687989', fin = '#536679', silver = '#e5e7e9'
  const tail = fighting ? body.joint(-42,0,-20) : body.joint(-52)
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
  body.joint(126, 6, 0).name = 'tip'
  // The flattened upper jaw continues for the last third of his length.
  body.tube('#a0b0b9', [[44, 4, 0, 6], [59, 4, 0, 3.3, 5],
    [89, 5, 0, 2.2, 3.5], [118, 6, 0, 1, 2], [126, 6, 0, .01]], 0, silver)
  body.tube(silver, [[27, -6, 0, 8], [41, -5, 0, 5], [57, .2, 0, .3]])
  body.tube(fin, [[30, -6, 13, 0], [43, -3, 10, 1], [58, 1, 1, .1]])
  body.tube('#bacbd1', [[-54, 0, 4, .1], [-18, 2, 11, .73], [4, 2, 15, .8], [23, 2, 16, .1]])
  body.tube(fin, [[23, 12, 12, .1], [17, 1, 16.1, 1], [22, -11, 13, .2]])
  eye(body, 34, 6, 13, 7.1, '#d9dcd2')
  if (fighting) {
    // The bill points out of the picture and the long dorsal folds toward the back.
    body.deform((x,y,z) => [x-.38*Math.max(0,x-54)+.37*Math.max(0,-26-x),
      y-.45*Math.max(0,y-18),z+.79*Math.max(0,x-54)-.79*Math.max(0,-26-x)])
  }
  const wing = body.joint(16, -5, 14)
  wing.fin(steel, [[0, 1], [-13, -3], [-38, -22], [-18, -16], [-5, -9]], 0, 2)
  moves.push(({ t, strike, recoil, leave }) => {
    tail.rotation.y = .38 * Math.sin(t * 3) - strike * .48
    tail.rotation.z = .31 * recoil + leave * .65
    wing.rotation.z = -.41 * strike + .51 * recoil
    body.rotation.y = -.13 + .08 * Math.sin(t) + .07 * strike - .55 * recoil
    body.rotation.z += .22 * strike + .28 * leave
    if (fighting) {
      // Turn into the light, folding the tail away from the front row.
      body.rotation.y = -.12 + .035*Math.sin(t)
      body.rotation.z += .56 - .31*strike
      body.scale.y *= 1.46
      wing.rotation.z -= .19
      tail.rotation.y = -.61 + .12*Math.sin(t*3)
      tail.rotation.z -= .775
    }
    body.position.x -= 39 * leave
  })
}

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
  // A vaulted gape, with two combs of long inward-curving teeth.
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
  eye(body, 24, 25, 29, 3.05, p.cream)
  const rod = body.joint(9, 35, 7)
  rod.tube(shadow, [[-4, 0, 0, 4], [9, 18, 3, 2.3], [34, 25, 5, 1.7],
    [54, 19, 7, 1.4], [60, 9, 8, 1.2], [61, -4, 8, 1.6]], 0, lip, 8)
  const lure = rod.joint(61, -7, 8)
  lure.name = 'lure'
  lure.oval('#e9f569', 0, 0, 0, 7, 8, 7, 0, 1)
  lure.oval('#fffed9', 1, 0, 4, 5, 6, 4, 0, 1)
  moves.push(({ breath, strike, recoil, leave }) => {
    if (fighting) {
      tail.rotation.y = .95
      body.rotation.z += .19
    }
    body.rotation.y = .08 + .04 * breath + .14 * strike
    body.rotation.z += .14 * strike - .67 * leave
    rod.rotation.z = .065 * breath - .2 * strike + .35 * recoil + .18 * leave
    chin.rotation.z = -.04 * breath - .34 * strike + .32 * recoil + .37 * leave
    throat.scale.y = 1 + .32 * strike - .31 * recoil - .35 * leave
    throat.position.y = -8 * strike + 8 * recoil + 9 * leave
    fin.rotation.z = breath * .21 - strike * .68
    tail.rotation.z = -.14 * breath + .44 * strike + .57 * leave
    lure.scale.setScalar(1 + .08 * breath - .69 * leave)
    body.position.y -= leave * 49
  })
}
