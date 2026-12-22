import { p } from '../palette.ts'
import { at, body, cord, flat, glint, ridge, ring, spot, trim, type Treasures } from './kit.ts'

// The two halves of a mussel still hold at the tip: one shows its back, the other its pearly inside.
function mussel() {
  const half = 'M-2 38C-34 6 -22 -48 8 -42C32 -36 26 10 -2 38Z'
  const inside = trim(half) + ridge('M4 -31C20 -26 17 4 2 24',p.opal,4) + spot(1,-24,6,p.rose,8)
  const back = body(half) + ridge('M-2 29C-22 4 -14 -30 6 -33M1 23C-9 4 -4 -14 9 -20',p.drift)
  return at(3,6,inside,38) + at(-1,4,back,-20) + cord('M2 38Q-6 40 -8 46M4 38Q8 42 7 46',p.iris,1)
}

function turret() {
  let a = ''
  for (let i=0; i<6; i++) a += `<g transform="rotate(-13 0 ${i*12-36})">${body(ring(0,i*12-36,4+i*2.6,7+i*.9))}</g>`
  return a + flat(ring(-3,31,8,7),p.wine) + ridge('M-6 -13L5 -15M-9 0L6 -3M-11 12L8 9',p.rose)
}

function murex() {
  let a = ''
  for (let i=0; i<9; i++) a += at(0,-8,body('M-6 -12L1 -38L7 -12Z'),i*34-136)
  a += body('M-9 8L-2 45H4L10 8Z') + body('M-7 24L-20 30L-5 32ZM8 22L21 27L6 31Z')
  return a + body(ring(0,-8,21,20)) + ridge('M-15 -8Q-13 -23 2 -22Q14 -19 12 -8',p.rose) +
    flat('M-4 -9Q9 -16 11 0Q9 12 1 30Q-10 6 -4 -9Z',p.wine) + glint(-9,-16,3)
}

function clam() {
  let lid = body('M-14 10Q-46 -2 -40 -20Q-34 -28 -27 -26Q-22 -40 -10 -36Q0 -46 10 -36Q22 -40 27 -26Q34 -28 40 -20Q46 -2 14 10Z')
  lid += ridge('M-9 4L-28 -17M-4 2L-10 -27M4 2L10 -27M9 4L28 -17',p.dusk,4)
  const bowl = trim('M-43 9Q-34 17 -27 11Q-18 20 -10 13Q0 22 10 13Q18 20 27 11Q34 17 43 9Q38 40 0 41Q-38 40 -43 9Z')
  return lid + flat(ring(0,4,15),p.foam) + ridge('M-3 14Q9 12 10 1',p.pink,4) + glint(-5,-1,4) + bowl +
    ridge('M-24 21L-15 33M0 24V34M24 21L15 33',p.dusk)
}

// The snail left its eggs behind as a ruff of sand, and here it wears it.
function collar() {
  let hem = 'M-15 -2Q-22 14 -44 21'
  for (let i=0; i<5; i++) hem += `q9 ${i%2 ? 1 : 17} 18 ${i%2 ? -7 : 7}`
  return body(hem + 'Q24 14 15 -2Z') + ridge('M-14 6Q-18 18 -28 24M-3 8L-7 30M8 7Q12 18 20 26',p.rose) +
    trim(ring(0,-18,24,22)) + ridge('M19 -10Q4 5 -11 -8Q-20 -24 -4 -30Q12 -30 10 -17Q4 -8 -3 -16',p.wine,4) +
    glint(-11,-28,4)
}

function barnacle(feathers: boolean) {
  const cone = body('M-23 22L-10 -14H10L23 22Q0 30 -23 22Z') + ridge('M-7 -8L-12 20M2 -8L3 22M8 -8L16 18',p.dusk)
  const plume = 'M-1 -13Q-4 -30 -19 -31M0 -13Q-2 -36 -7 -42M2 -13Q4 -34 9 -42M3 -13Q8 -28 21 -29'
  return cone + flat(ring(0,-14,12,6),p.ink,4) + (feathers ? cord(plume,p.lure,2) : ridge('M-6 -14L0 -11L6 -14',p.paper))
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
  const horns = 'M-18 -18Q-23 -32 -12 -42M18 -18Q23 -32 12 -42M-18 20Q-24 32 -33 30Q-41 26 -35 20M18 20Q24 32 33 30Q41 26 35 20'
  return cord(horns,p.iris,4) + body('M-23 -23Q0 -14 23 -23Q30 0 23 25Q0 17 -23 25Q-30 0 -23 -23Z') +
    spot(0,1,16,p.core,14) + flat('M0 -11L13 0L3 6L2 15H-2L-3 6L-13 0Z',p.plum,1) + glint(-3,-3,2) + glint(3,-3,2)
}

export const shells: Treasures = {
  mussel_shell: { tint: p.dusk, trim: p.drift, art: mussel() },
  twin_shells: { tint: p.cream, art: at(-20,2,turret(),-14) + at(20,2,turret(),14,1,true) },
  spiny_shell: { tint: p.pink, angle: 18, art: murex() },
  pearl_shell: { tint: p.drift, trim: p.lilac, art: clam() },
  moon_snail_collar: { tint: p.cream, trim: p.pink, art: collar() },
  barnacles: { tint: p.pearl, art: at(-14,8,barnacle(true),-6,1.06) + at(24,8,barnacle(false),16,.76) + at(12,30,barnacle(false),4,.6) },
  egg_case: { tint: p.pearl, art: argonaut() },
  mermaids_purse: { tint: p.iris, shade: p.moss, angle: 14, art: purse() },
}
