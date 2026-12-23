import { p } from '../palette.ts'
import { path } from '../sea.ts'
import { at, body, branch, cord, flat, pierced, ridge, ring, rope, spot, trim, type Treasures } from './kit.ts'

const smallNet = cord('M12 -8L41 35',p.grouper,8) + ridge('M16 -4L36 26',p.lilac,2) +
  flat('M-38 -18C-42 14 -34 38 -20 42C-6 40 8 20 11 -12Z',p.paper+'66') +
  ridge('M-36 2Q-18 12 6 6M-33 20Q-20 27 -4 22M-26 -8Q-28 20 -21 40M-9 -4Q-9 22 -18 39',p.paper,3) + cord(ring(-14,-20,27,15),'url(#nacre)',6)

function catchOf(x: number, y: number, c: string, angle: number, k = 1) {
  return at(x,y,flat('M-19 0Q-6 -14 9 -3L19 -11Q16 0 19 11L9 3Q-6 14 -19 0Z',c,2) + spot(-10,-1,2.5,p.plum) + ridge('M-3 -5Q1 0 -3 5',p.plum,2),angle,k)
}
const fullNet = rope('M0 -26V-45',p.cream,6) + flat('M-6 -28C-26 -20 -42 0 -41 19C-39 38 -20 43 0 43C20 43 39 38 41 19C42 0 26 -20 6 -28Z',p.deep) +
  catchOf(-29,-3,p.pink,-60) + catchOf(27,-4,p.glass,250) + catchOf(0,-6,p.drift,78,.95) + catchOf(-19,20,p.heat,12,1.1) + catchOf(20,22,p.lilac,170,1.15) + catchOf(-1,34,p.pink,-4,.9) +
  ridge('M-4 -27C-24 0 -20 28 -8 42M4 -27C24 0 20 28 8 42M-37 4Q0 22 37 4M-26 -14Q0 -2 26 -14M-38 26Q0 40 38 26',p.cream,2.5) +
  ridge('M-6 -28C-26 -20 -42 0 -41 19C-39 38 -20 43 0 43C20 43 39 38 41 19C42 0 26 -20 6 -28',p.cream,4) + flat('M-9 -31H9V-23H-9Z',p.rose,2)

// Still made fast to its bollard.
const mooring = trim('M-17 -26H17L15 34H-15Z') + trim('M-28 36Q-26 28 -14 28H14Q26 28 28 36V43H-28Z') + trim('M-27 -26Q-29 -43 0 -43Q29 -43 27 -26Q0 -18 -27 -26Z') + ridge('M-16 -32Q-11 -37 -2 -37',p.foam,4) +
  rope('M21 13C42 18 43 38 30 40Q19 39 23 28',p.cream,9) + rope('M-21 15Q0 24 21 14',p.cream,10) + rope('M-21 3Q0 12 21 2',p.cream,10) + rope('M-21 -9Q0 0 21 -10',p.cream,10)

const eyes = spot(-5,0,4,p.heat,5) + spot(6,0,4,p.heat,5) + spot(-4,1,1.5,p.plum,3) + spot(7,1,1.5,p.plum,3)
const trunk = flat('M-36 -12H36V12H-36Z',p.plum) + at(-6,1,eyes) + body('M-40 7H40L37 40H-37Z') +
  at(0,-9,body('M-42 0Q-44 -31 -24 -31H24Q44 -31 42 0Q0 5 -42 0Z') + trim('M-28 -31H-17V2L-28 1ZM17 -31H28V1L17 2Z') + ridge('M-11 -24H8',p.foam,4),-5) +
  trim('M-28 7H-17V40H-27ZM17 7H28L27 40H17Z') + trim('M-7 7H7V20Q0 25 -7 20Z') + spot(0,14,2.5,p.ink,4)

const log = body('M2 -13L8 -39L21 -42L22 -13Z') + body('M-30 -20H34Q45 -14 43 4Q46 18 36 24H-30Z') + ridge('M-13 -10H18M-10 15H8M22 14H34M28 -11H36',p.scale) +
  spot(-2,3,6,p.ink) + spot(16,1,5,p.ink,4) + spot(31,3,4,p.ink) + spot(7,9,3,p.ink) +
  trim(ring(-30,2,13,22)) + ridge(ring(-30,2,7,14),p.rose) + ridge('M-30 0V5',p.rose,4) +
  flat('M-24 -22Q-16 -28 0 -26L30 -26Q42 -22 42 -12Q38 -2 34 -11Q30 -16 27 -8Q22 4 19 -9Q13 -16 9 -9Q5 -2 0 -11Q-6 -16 -10 -10Q-17 -6 -24 -22Z',p.light,2)

const driftwood = branch(p.cream,['M-42 27C-20 34 0 16 13 2S30 -14 41 -12',12],['M-16 26C-14 6 -30 0 -27 -24',9],['M-25 -6Q-33 -8 -38 -16',6],
  ['M7 8C10 -10 -2 -22 6 -41',9],['M4 -20Q14 -26 20 -36',6],['M4 12Q18 22 22 38',7]) +
  ridge('M-36 30Q-12 34 8 14Q22 -4 38 -9M-24 -4Q-20 6 -14 14M9 -10Q4 -22 8 -34M14 22L21 34',p.lilac,4) + ridge('M-34 26L-22 26M-2 14L4 8',p.rose,2)

const sail = cord('M-24 37L36 34',p.grouper,5) + pierced('M-20 -45C4 -38 18 -26 25 -10L15 -8L32 3L39 24L27 19L22 29L11 20L2 28L-7 20L-20 28ZM-8 -7L5 -3L0 8ZM16 5L23 7L20 14Z') +
  ridge('M-18 -20Q-4 -24 12 -20M-18 16Q-6 11 8 14',p.wine,6) + cord('M-25 -44V44',p.grouper,8) + cord('M-30 -36H-20M-30 21H-20',p.cream,3)

const tide = ridge('M-24 -34L0 -45L24 -34',p.cream) + body('M-30 -32H30V28Q30 42 18 42H-22Q-10 40 -10 30H-30Z') +
  path('M-28 6Q-20 -10 -9 4T10 4T28 -2V28H-28Z',p.glass) + ridge('M-28 6Q-20 -10 -9 4T10 4T28 -2',p.deep,4) + ridge('M-22 17Q-14 9 -7 16T8 16T22 13',p.deep) +
  spot(-17,-17,6,p.heat) + spot(-14,-19,5,p.cream) + spot(0,-17,6,p.heat) + spot(17,-17,6,p.heat) + spot(14,-19,5,p.cream) +
  body('M-10 30H30Q30 42 18 42H-22Q-10 40 -10 30Z') + cord('M-37 -33H37',p.rose,7)

const ledger = trim('M-45 -20L0 -10L45 -20V29L0 38L-45 29Z') + body('M0 -14Q-18 -31 -41 -25V22Q-18 17 0 32Z') + body('M0 -14Q18 -31 41 -25V22Q18 17 0 32Z') +
  ridge('M-33 -15Q-20 -16 -8 -7M-33 -4Q-20 -5 -8 4M-33 7Q-20 6 -8 15',p.dusk) +
  ridge('M21 -11V15M14 -5H28M10 6Q12 15 21 15Q30 15 32 6',p.wine,4) + ridge(ring(21,-15,3),p.wine) + flat('M-4 28H4V46L0 41L-4 46Z',p.lure,2)

const key = cord(ring(0,-10,7),p.iris,5) + cord('M0 -1V22M0 21H8M0 13H6',p.iris,4)
const rent = trim('M-28 -36H18Q26 -36 26 -28V32H-28Z') + flat('M-21 24H26V34H-21Q-27 29 -21 24Z',p.cream) + body('M-30 -38H16Q24 -38 24 -30V24H-22Q-28 24 -28 31Q-32 31 -32 26V-34Z') +
  ridge('M-21 -36V22',p.plum,3) + flat('M-13 -27H15V-10H-13Z',p.cream,2) + ridge('M-7 -19H9',p.dusk,3) + at(2,17,key,24,.95) + at(24,14,key,-22,.95)

const purse = flat(ring(-14,-17,9),p.heat) + flat(ring(5,-21,10),p.lemon) + ridge('M1 -23Q5 -27 9 -24',p.foam) +
  body('M-25 -12Q-47 16 -36 33Q-24 43 0 43Q24 43 36 33Q47 16 25 -12Z') + ridge('M-14 -3Q-26 16 -20 34M14 -3Q26 16 20 34M0 1V38',p.wine) +
  trim('M-31 -9Q-30 -17 -24 -17Q0 -8 24 -17Q30 -17 31 -9Q0 5 -31 -9Z') + trim(ring(-6,-20,6)) + trim(ring(6,-19,6))

export const gear: Treasures = {
  small_net: { tint: p.iris, trim: p.grouper, art: smallNet },
  full_net: { tint: p.cream, art: at(0,2,fullNet,0,.96) },
  mooring_rope: { tint: p.cream, trim: p.dusk, art: mooring },
  leather_trunk: { tint: p.rose, shade: p.cloak, trim: p.iris, art: trunk },
  sunken_log: { tint: p.grouper, shade: p.scale, trim: p.cream, angle: -8, art: log },
  driftwood: { tint: p.cream, shade: p.lilac, art: at(1,0,driftwood,0,.95) },
  torn_sail: { tint: p.paper, trim: p.grouper, angle: 5, art: at(1,1,sail,0,.94) },
  tide_table: { tint: p.cream, trim: p.rose, angle: -5, art: tide },
  sailors_ledger: { tint: p.cream, trim: p.wine, art: ledger },
  rent_book: { tint: p.wine, trim: p.wine, angle: -4, art: rent },
  purse: { tint: p.lure, shade: p.rose, trim: p.iris, art: purse },
}
