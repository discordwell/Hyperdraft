import { p } from '../palette.ts'
import { at, body, cord, flat, glint, ridge, ring, spot, stretch, trim, type Treasures } from './kit.ts'

// It gapes, and shows the meat between its halves.
function mussel() {
  const half = body('M-43 3C-36 -14 -8 -37 22 -35C40 -33 48 -18 39 -9C22 -2 -14 -3 -43 3Z') + ridge('M-26 -9C-10 -23 8 -29 25 -26M-14 -7C0 -15 14 -18 30 -17',p.drift)
  return flat('M-40 2C-10 -14 24 -14 38 -7Q33 0 38 8C24 15 -8 17 -40 5Z',p.cream) + ridge('M-20 2Q8 -7 28 -3M-16 5Q8 3 27 6',p.heat,4) +
    at(0,-2,half,-9) + at(0,8,stretch(half,1,-.9),9) +
    cord('M-42 5L-46 14M-41 6L-41 17M-39 7L-35 18',p.iris,2)
}

function turret() {
  let a = ''
  for (let i=0; i<5; i++) a += `<g transform="rotate(-13 0 ${i*15-36})">${body(ring(0,i*15-36,6+i*3.6,9+i*1.2))}</g>`
  return a + flat(ring(-4,29,10,9),p.wine) + ridge('M-13 25Q-9 18 0 20',p.pink,4) + ridge('M-7 -8L6 -11M-11 7L9 3',p.rose,4)
}

function murex() {
  const spike = (x: number, y: number, angle: number, k = 1) => at(x,y,flat('M-9 5L1 -28L10 5Z',p.pink),angle,k)
  let a = ''
  for (const s of [-1,1]) a += spike(s*18,-13,s*48) + spike(s*21,0,s*82) + spike(s*17,13,s*112,.9) + spike(s*8,27,s*118,.7) + spike(s*10,-25,s*38,.8)
  a += body('M-21 4Q-14 20 -5 28L-3 47H4L6 28Q16 20 21 4Z') + body(ring(0,-38,6,8)) + body(ring(0,-27,14,9)) + body(ring(0,-5,24,17))
  return a + flat('M2 -11Q16 -13 16 2Q14 14 4 27Q-8 12 -6 0Q-5 -9 2 -11Z',p.wine) + ridge('M-1 2Q0 -6 6 -5',p.pink,4) + ridge('M-17 -8Q-14 -15 -7 -17M-8 -30L-3 -32',p.foam,4)
}

function clam() {
  let lid = body('M-14 10Q-46 -2 -40 -20Q-34 -28 -27 -26Q-22 -40 -10 -36Q0 -46 10 -36Q22 -40 27 -26Q34 -28 40 -20Q46 -2 14 10Z')
  lid += ridge('M-9 4L-28 -17M-4 2L-10 -27M4 2L10 -27M9 4L28 -17',p.dusk,4)
  const bowl = trim('M-43 9Q-34 17 -27 11Q-18 20 -10 13Q0 22 10 13Q18 20 27 11Q34 17 43 9Q38 40 0 41Q-38 40 -43 9Z')
  return lid + flat(ring(0,4,15),p.foam) + ridge('M-3 14Q9 12 10 1',p.pink,4) + glint(-5,-1,4) + bowl +
    ridge('M-24 21L-15 33M0 24V34M24 21L15 33',p.dusk)
}

// The snail glues sand and eggs into a ruff. Here it still sits on it.
function collar() {
  let hem = 'M-24 12Q-28 26 -45 32'
  for (let i=0; i<5; i++) hem += `q9 ${[15,8,13,8,12][i]} 18 ${[6,1,0,-1,-6][i]}`
  const horns = cord('M-34 -8L-42 -20M-28 -9L-28 -22',p.pink,3)
  return horns + flat('M-40 -2Q-40 -13 -28 -12Q-20 -10 -16 -2L28 0Q38 4 34 14Q0 22 -28 14Q-40 10 -40 -2Z',p.pink) +
    trim('M-18 4C-26 -20 -10 -44 12 -42C36 -40 42 -14 30 5Q6 12 -18 4Z') +
    ridge('M29 2C12 8 -8 0 -8 -16C-7 -32 20 -34 21 -18C20 -8 6 -8 6 -17',p.wine,5) + glint(-6,-28,4) +
    body(hem + 'Q28 26 24 12Q0 22 -24 12Z') + ridge('M-20 21Q-22 28 -29 34M-7 24L-10 36M7 24L10 36M20 21Q22 28 29 34',p.rose)
}

function barnacle(feathers: boolean) {
  const cone = body('M-24 22L-12 -14H12L24 22Q0 30 -24 22Z') + ridge('M-8 -5L-13 19M1 -4L2 21M9 -5L16 17',p.dusk)
  const mouth = flat(ring(0,-14,14,7),p.foam) + spot(0,-14,10,p.wine,4)
  const plume = 'M-1 -13Q-4 -30 -21 -31M0 -13Q-2 -36 -8 -42M2 -13Q4 -34 10 -42M3 -13Q8 -28 23 -29'
  return cone + mouth + (feathers ? cord(plume,p.lure,3) : '')
}

function argonaut() {
  let a = body('M35 -25C14 -49 -44 -42 -43 5C-42 31 -17 40 -3 28C8 18 21 21 29 33C43 14 43 -5 35 -25Z')
  a += ridge('M-13 9L-37 -2M-12 5L-30 -22M-8 2L-14 -34M-3 2L7 -33M1 5L24 -22M-14 14L-32 22',p.dusk)
  a += flat(ring(29,3,11,27),p.plum)
  for (const [x,y] of [[24,-11],[36,-7],[27,3],[39,5],[26,17],[37,18]] as const) a += flat(ring(x,y,7),p.heat,2) + glint(x-2,y-2,2)
  return a + ridge('M-14 19Q-24 14 -19 6Q-10 1 -6 10',p.rose,4)
}

// A skate's egg, with a horn at each corner. The pup inside is nearly ready.
function purse() {
  const horns = 'M-19 -20C-22 -34 -16 -42 -5 -42M19 -20C22 -34 16 -42 5 -42M-19 22C-20 38 -30 45 -37 38Q-40 31 -33 30M19 22C20 38 30 45 37 38Q40 31 33 30'
  return cord(horns,p.iris,5) + body('M-23 -25Q0 -19 23 -25Q28 0 23 27Q0 21 -23 27Q-28 0 -23 -25Z') +
    spot(0,1,16,p.core,14) + flat('M0 -11L13 0L3 6L2 15H-2L-3 6L-13 0Z',p.plum,1) + glint(-3,-3,2) + glint(3,-3,2)
}

export const shells: Treasures = {
  mussel_shell: { tint: p.dusk, angle: -12, art: mussel() },
  twin_shells: { tint: p.cream, art: at(-21,1,turret(),-14) + at(21,1,turret(),14,1,true) },
  spiny_shell: { tint: p.cream, angle: 12, art: murex() },
  pearl_shell: { tint: p.drift, trim: p.lilac, art: clam() },
  moon_snail_collar: { tint: p.cream, trim: p.lilac, art: collar() },
  barnacles: { tint: p.pearl, art: at(-14,8,barnacle(true),-6,1.06) + at(24,8,barnacle(false),16,.76) + at(12,30,barnacle(false),4,.6) },
  egg_case: { tint: p.pearl, art: argonaut() },
  mermaids_purse: { tint: p.iris, shade: p.moss, angle: 14, art: at(0,0,purse(),0,.92) },
}
