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


// The ventral pleats turn towards the viewer on the way down. The
// flukes and pectorals hang under their own weight, without a tail beat.
export function whale({ body: j, moves }: Rig, falling: boolean) {
  const trunk = j.joint()
  trunk.rotation.x = falling ? -2.08 : -.19
  const base = falling ? '#a7b4bc' : '#929ea3'
  trunk.tube(p.whale, [[-58, 1, 0, 3], [-47, 1, 0, 4.7], [-33, 1, 0, 8], [-15, 1, 0, 14], [4, 1, 0, 17], [22, 1, 0, 18], [38, 2, 0, 16], [49, 3, 0, 13], [54, 4, 0, 8], [55, 4, 0, 0]], 7, base)
  trunk.fin(p.whale, [[-28, 6], [-21, 13], [-23, 17], [-20, 18], [-9, 12]], 0, 2)
  const tail = j.joint(-53, 1)
  tail.rotation.x = falling ? -.54 : .76
  tail.rotation.z = falling ? .54 : 0
  for (const s of [-1, 1]) {
    tail.fin(p.whale, [[0, 1], [-4, 9 * s], [-11, 18 * s], [-20, 21 * s], [-16, 13 * s], [-13, 3 * s], [-10, 0]], 0, 2)
  }
  for (let i = -4; i <= 4; i++) {
    const a = i * .151
    trunk.tube('#87939f', [[-10, -12, 6 * a, .03], [6, 1 - 17.1 * Math.cos(a), 17.1 * Math.sin(a), .21], [23, 1 - 18.2 * Math.cos(a), 18.2 * Math.sin(a), .29], [39, 2 - 16.25 * Math.cos(a), 16.25 * Math.sin(a), .24], [50, 3 - 12 * Math.cos(a), 12 * Math.sin(a), .02]], 7)
  }
  for (const s of [-1, 1]) {
    const fin = j.joint(12 + 5 * s, falling ? -3 : -4, s * 13)
    fin.fin(p.whale, [[6, 0], [-7, -3], [-22, -16], [-25, -21], [-20, -22], [-10, -19], [3, -9]], 0, 2.4)
    fin.rotation.z = falling ? (s < 0 ? .29 : 1.04) : 0
    fin.rotation.x = -s * (falling ? .25 : .54)
  }
  const rand = sequence(1691)
  for (let i = 0; i < 73; i++) {
    const x = 29 + 22 * rand(), y = -3 - rand() * 7
    const radius = x < 38 ? 17.3 : 17 - (x - 38) * .34
    const z = Math.sqrt(Math.max(.1, radius ** 2 - (y - 2) ** 2))
    j.oval(i % 3 ? '#849099' : '#515f69', x, y, z, .14 + rand() * .48, .21 + rand() * .28, .36, 0, 7)
  }
  const jaw = j.joint(22, -8, 6)
  jaw.rotation.z = falling ? -.39 : .11
  jaw.tube('#8897a3', [[-4, -1, 0, .2], [5, -4, 0, 5.6, 8], [17, -5, 0, 4.6, 6], [27, -5, 0, 2.8, 4], [32, -2, 0, .1]], 7)
  jaw.tube('#505868', [[0, -2, 3, .1], [9, -1, 2, 1, 6], [23, -2, 1, 1.17, 4], [31, -2, 0, 0]])
  if (falling) j.tube('#48515e', [[21, -8, 14, .1], [35, -13, 7, .9], [48, -10, 4, .71], [54, -2, 2, .12]], 7)
  else j.tube('#414b57', [[24, -7, 14, .1], [37, -8, 12, .86], [50, -6, 8, .68], [54, -2, 2, .12]])
  j.tube('#414b57', [[24, -5, 17, .1], [27, -5.6, 17.6, .5], [30, -5, 16.5, .08]])
  moves.push(() => { j.rotation.set(0, -.11, 0) })
}
