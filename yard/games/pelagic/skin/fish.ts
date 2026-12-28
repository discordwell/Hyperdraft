import { p, sequence } from './palette.ts'
import { eye, type XY } from './sculpt.ts'
import type { Rig } from './poses.ts'

export function reefFish({ body: j, moves }: Rig, small: boolean, torn: boolean) {
  const skin = small ? p.cream : p.grouper, fin = small ? p.lemon : p.scale
  const tail = j.joint(-30)
  const notch: XY[] = torn ? [[-20, 9], [-2, 1], [-20, -9]] : [[-19, 4], [-19, -3]]
  tail.fin(fin, small ? [[4, 4], [-19, 17], [-13, 6], [-6, 0], [-13, -6], [-19, -17], [4, -4]] :
    [[5, 5], [-10, 14], [-13, 14], [-16, 13], [-18, 10], ...notch, [-18, -10], [-16, -13], [-13, -14], [-10, -14], [5, -5]], 0, 2, 5)
  for (let i = -5; i <= 5; i++) {
    if (small || (torn && Math.abs(i) < 5)) continue
    tail.tube(small ? p.cream : p.grouper, [[0, 0, 1.99, .65], [-16, i * 2.56, 2.01, .1]])
  }
  j.fin(fin, small ? [[18, 7], [6, 17], [6, 9], [-7, 9], [-15, 16], [-11, 8], [-21, 4]] :
    [[17, 12], [10, 23], [8, 21], [4, 26], [2, 22], [-3, 26], [-5, 21], [-10, 24], [-13, 19], [-21, 21], [-26, 18], [-27, 11], [-25, 3]], 0, 2, 5)
  j.fin(fin, [[-6, -5], [-18, small ? -14 : -21], [-26, small ? -12 : -19], [-22, 0]], 0, 1.5)
  if (small) {
    j.tube(p.cream, [[-35, 0, 0, 2], [-20, 0, 0, 7], [-4, 0, 0, 10], [13, 0, 0, 10], [25, -1, 0, 7], [35, -4, 0, 1]], 0, p.foam)
    j.tube(p.lemon, [[-35, 0, 3, .2], [-21, 0, 7, 1.7], [-3, 0, 9.8, 2.4], [17, 0, 9, 1.95], [28, 0, 5.1, .1]], 1)
    j.oval(p.cream, 21, -.6, 0, 11, 7, 8, -.32)
    eye(j, 22, 2, 7, 4.4, p.lemon)
    j.tube(p.scale, [[25, -4, 5, 0], [32, -5, 3, .7], [35, -5, 0, .2]])
    for (let s of [-1, 1]) {
      j.tube(p.cream, [[32, -6, s * 2, 1.1], [30, -14, s * 5, .86], [20 + s * 5, -22, s * 8, .58], [12 + s * 6, -24 + s * 3, s * 9, .08]])
    }
  } else {
    j.tube(skin, [[-36, 0, 0, 4], [-26, 0, 0, 9], [-11, 0, 0, 18, 14], [5, 0, 0, 21, 17], [20, 1, 0, 18, 16], [33, 0, 0, 10], [37, -1, 0, .1]], 4, p.belly)
    j.oval(skin, 19, .4, 6, 15, 17, 11, 0, 4, p.belly)
    j.tube(p.scale, [[15, 12, 15, 0], [11, 2, 17, 1], [14, -8, 16, 1.6], [23, -13, 13, .1]])
    j.oval(p.pupil, 30, -3, 3, 11, 4, 10, .31)
    j.oval(skin, 29, 4, 2, 10, 6.6, 11, -.13, 4)
    j.tube(p.grouper, [[20, -6, 14, .1], [30, -1, 13, 1.85], [38, 1, 6, 1.9], [39, 1, 0, 1]])
    const jaw = j.joint(20, -7, 3)
    jaw.oval('#a7b0a3', 10, -.6, 0, 14, 6.6, 12, .27, 0, p.belly)
    jaw.tube(p.belly, [[1, 0, 11, .1], [11, 3, 10, 1.3], [21, 8, 6, 2.1], [23, 8, 0, 1.5]])
    moves.push(({ breath: b, strike: a }) => { jaw.rotation.z = -.05 - .065 * b - .65 * a })
    eye(j, 24, 7, 13.8, 5.1, '#ced87f')
  }
  const flipper = j.joint(small ? 10 : 8, small ? -1 : -3, small ? 10 : 16)
  flipper.fin(fin, [[2, 2], [-11, 1], [-21, -5], [-19, -11], [-13, -14], [-5, -11], [2, 0]], 0, 1.8)
  for (let i = 1; i <= 4; i++) flipper.tube(skin, [[0, 0, 1.85, .86], [-20 + i * 1.6, -2 - i * 2.6, 1.87, .08]])
  moves.push(({ t, strike: a, recoil: h }) => {
    tail.rotation.y = .32 * Math.sin(t * 3) + a * .6
    flipper.rotation.x = -.48 + .35 * Math.sin(t * 2) + h
    flipper.rotation.z = -.08 + a * .6
    flipper.scale.setScalar(small ? .59 : 1)
    j.rotation.z += small ? .14 : -.08
  })
}

export function hollis({ body: j, moves }: Rig) {
  j.tube(p.shark, [[-62, 0, 0, 4], [-46, -1, 0, 9], [-26, -1, 0, 15], [-6, 0, 0, 20], [18, 0, 0, 21], [33, 0, 0, 19], [46, -1, 0, 16], [53, -2, 0, 12], [56, -2, 0, 7], [57, -2, 0, .2]], 0, '#b0b5ad')
  j.fin(p.shark, [[-20, 14], [-22, 21], [-20, 22], [-16, 21], [-9, 16]], 0, 2)
  j.fin(p.shark, [[-46, 7], [-48, 12], [-45, 13], [-36, 9]], 0, 2)
  const tail = j.joint(-59)
  tail.fin(p.shark, [[0, 4], [-8, 10], [-18, 15], [-26, 15], [-13, 4], [-9, 0], [-14, -9], [-7, -7], [1, -3]], 0, 2)
  j.fin('#778684', [[22, -9], [7, -16], [4, -22], [10, -22], [17, -18], [23, -12]], 16, 2)
  for (let i = 0; i < 5; i++) j.tube(p.scale, [[22 + i * 2.1, 5, 20 - i*.37, .1], [21 + i * 2.1, -1, 20.9 - i*.34, .65], [23 + i * 2.1, -7, 19 - i*.32, .08]])
  for (let i = 0; i < 3; i++) {
    const x = 7 - i * 4
    j.tube('#bcc5ba', [[x, 13-i*2, 16+i, 0], [x-4, 6-i*2, 20, .58], [x-5, 2-i*2, 20.6-i*.3, .51], [x-11, -4-i*2, 19-i*.65, 0]])
  }
  j.tube(p.pupil, [[35, -9, 17, .06], [42, -9, 15.8, .55], [49, -9, 13.6, .58],
    [53, -9, 10.5, .55], [55.6, -9, 6.3, .22]], 1)
  j.oval(p.scale, 42, 1, 16, 3.3, 2.95, 2.6)
  j.oval('#ccd5cd', 42, 1, 17, 2.75, 2.58, 2.28, 0, 1)
  j.oval('#a8b7b6', 42.4, .8, 18.7, 1.65, 1.6, .9)
  j.oval('#dbe4db', 41.8, 1.6, 19.4, .6)
  // Pitch in profile so the seam of the jaw projects as a straight line.
  moves.push(({ t }) => {
    tail.rotation.y = Math.sin(t * .78) * .37
    j.rotation.set(0, -.11, j.rotation.z, 'ZYX')
  })
}


// Regression (a stranger at the end of a won run, 2026-12-28): the whale Carmine is beaten beside was a blunt-headed one, and on every other
// page she is the one of story/whale.ts.
/** The dead whale as she lies, throat up: a long head that comes to a point, pleats from her chin to her belly, and flippers a fifth as long as she is. */
export function whale({ body: j, moves }: Rig) {
  j.tube(p.whale, [[-58, 0, 0, 3], [-46, 0, 0, 5], [-32, 0, 0, 8.6], [-14, 0, 0, 13], [4, 0, 0, 15.6], [20, 0, 0, 15.7], [34, 0, 0, 13.4], [46, 0, 0, 9.5], [55, 0, 0, 5.3], [60.5, 0, 0, 2], [61.5, 0, 0, 0]], 7, '#c3cdc3')
  j.fin(p.whale, [[-31, 6], [-26, 11], [-28, 14], [-24, 14], [-15, 10]], 0, 2)
  const tail = j.joint(-53)
  tail.rotation.x = .76
  for (const s of [-1, 1]) {
    tail.fin(p.whale, [[0, 1], [-4, 9 * s], [-11, 18 * s], [-20, 21 * s], [-16, 13 * s], [-13, 3 * s], [-10, 0]], 0, 2)
    const flipper = j.joint(16 + 3 * s, -8, s * 11)
    flipper.fin(p.whale, [[5, 0], [2, -8], [-6, -18], [-16, -27], [-25, -31], [-26, -27], [-21, -19], [-15, -10], [-9, -3], [-2, 0]], 0, 2.2)
    flipper.rotation.set(-s * .5, 0, -.38)
    j.tube('#414b57', [[25, -3.4, s * 15, .1], [36, -3, s * 12.7, .8], [48, -1.6, s * 8.6, .7], [60, 0, s * 2.2, .1]])
    j.tube('#414b57', [[21, -1.4, s * 15.9, .1], [24, -2.2, s * 15.4, .55], [27, -1.5, s * 15, .08]])
  }
  for (let i = -5; i <= 5; i++) {
    const [y, z] = [-Math.cos(i * .19), Math.sin(i * .19)]
    j.tube('#87939f', [[-12, 13.3 * y, 13.3 * z, .03], [4, 15.7 * y, 15.7 * z, .21], [20, 15.8 * y, 15.8 * z, .3], [34, 13.5 * y, 13.5 * z, .26], [46, 9.6 * y, 9.6 * z, .16], [55, 5.4 * y, 5.4 * z, .02]], 7)
  }
  moves.push(() => { j.rotation.set(Math.PI, -.11, 0) })
}
