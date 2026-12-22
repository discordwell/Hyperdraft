import { p } from '../palette.ts'
import { at, body, cord, flat, glint, ridge, ring, spot, trim, type Treasures } from './kit.ts'

// It gapes, and shows the meat between its halves.
function mussel() {
  const half = 'M-43 3C-36 -14 -8 -37 22 -35C40 -33 48 -18 39 -9C22 -2 -14 -3 -43 3Z'
  const lines = 'M-26 -9C-10 -23 8 -29 25 -26M-14 -7C0 -15 14 -18 30 -17'
  return flat('M-40 2C-10 -14 24 -14 38 -7Q33 0 38 8C24 15 -8 17 -40 5Z',p.cream) + ridge('M-20 2Q8 -7 28 -3M-16 5Q8 3 27 6',p.heat,4) +
    at(0,-2,body(half) + ridge(lines,p.drift),-9) + at(0,8,at(0,0,body(half.replaceAll('-37','-31')) + ridge(lines,p.drift),0,1),0,1).replace('scale(1 1)','scale(1 -1) rotate(-9)') +
    cord('M-42 5L-46 14M-41 6L-41 17M-39 7L-35 18',p.iris,2)
}

function turret() {
  let a = ''
  for (let i=0; i<5; i++) a += `<g transform="rotate(-13 0 ${i*15-36})">${body(ring(0,i*15-36,6+i*3.6,9+i*1.2))}</g>`
  return a + flat(ring(-4,29,10,9),p.wine) + ridge('M-13 25Q-9 18 0 20',p.pink,4) + ridge('M-7 -8L6 -11M-11 7L9 3',p.rose,4)
}

function murex() {
  let a = ''
  for (let i=0; i<7; i++) a += at(0,-6,flat('M-10 -13L1 -41L11 -13Z',p.pink),i*42-126)
  a += body('M-11 6L-3 46H5L12 6Z') + body('M-8 20L-23 27L-5 31ZM9 18L24 25L6 30Z')
  return a + body(ring(0,-6,23,22)) + ridge('M-16 -6Q-14 -22 2 -22Q15 -19 13 -8',p.rose,4) +
    flat('M-5 -8Q9 -16 12 1Q10 13 2 32Q-11 7 -5 -8Z',p.wine) + glint(-10,-15,4)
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
  spiny_shell: { tint: p.pink, angle: 18, art: murex() },
  pearl_shell: { tint: p.drift, trim: p.lilac, art: clam() },
  moon_snail_collar: { tint: p.cream, trim: p.lilac, art: collar() },
  barnacles: { tint: p.pearl, art: at(-14,8,barnacle(true),-6,1.06) + at(24,8,barnacle(false),16,.76) + at(12,30,barnacle(false),4,.6) },
  egg_case: { tint: p.pearl, art: argonaut() },
  mermaids_purse: { tint: p.iris, shade: p.moss, angle: 14, art: at(0,0,purse(),0,.92) },
}
