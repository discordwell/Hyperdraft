import { stamp } from '../marks.ts'
import { p } from '../palette.ts'
import { path } from '../sea.ts'
import { at, body, cord, flat, glint, ridge, ring, spot, trim, type Treasures } from './kit.ts'

function vessel(crack: boolean) {
  const glass = crack
    ? 'M-25 -29H25V-19Q36 -9 33 22Q32 38 0 38T-33 22Q-36 -9 -25 -19Z'
    : 'M-9 -36H9V-20Q29 -13 27 3V30Q27 41 15 41H-15Q-27 41 -27 30V3Q-29 -13 -9 -20Z'
  const y = crack ? -28 : -36
  let a = body(glass)
  a += path('M-23 6Q-8 -2 0 3T23 4V24Q22 33 0 34T-23 24Z',p.deep)
  a += spot(0,5,23,p.glass,4)
  if (!crack) a += body('M-7 -30L-10 -45H10L7 -30Z') + stamp('glow',0,19,24)
  else a += ridge('M19 -24L9 -9L17 -3L5 14L13 21L-5 38',p.ink,4)
  a += spot(0,y,crack ? 29 : 15,p.ink,6) + spot(0,y,crack ? 26 : 13,p.paper,3)
  return a + ridge('M-18 18V-3L-7 -14') + glint(14,-4)
}

const message = trim('M34 -6L45 -8V8L34 6Z') + body('M-44 -12Q-44 -19 -37 -19H2Q14 -18 21 -8H35Q38 0 35 8H21Q14 18 2 19H-37Q-44 19 -44 12Z') +
  path('M-38 -10Q-38 -14 -34 -14H1Q10 -13 16 -5V5Q10 13 1 14H-34Q-38 14 -38 10Z',p.deep) +
  flat('M-33 -8L6 -9Q10 0 6 9L-33 8Q-36 0 -33 -8Z',p.cream,2) + ridge('M-26 -2H-19M-5 -2H2M-26 3H-19M-5 3H2',p.dusk,2) + ridge('M-12 -9V9',p.lure,6) +
  ridge('M-34 -15H-4',p.foam,3)

const stings = body('M-19 -22H19Q32 -14 31 6V27Q31 42 17 42H-17Q-31 42 -31 27V6Q-32 -14 -19 -22Z') +
  path('M-15 -15H15Q25 -9 24 6V25Q24 35 15 35H-15Q-24 35 -24 25V6Q-25 -9 -15 -15Z',p.deep) +
  ridge('M-10 8Q-15 17 -9 23T-11 32M-2 8Q-6 18 0 23T-2 33M7 8Q3 17 9 23T7 32',p.lure,3) +
  path('M-17 9Q-18 -10 0 -11Q18 -10 17 9Q11 4 6 9Q0 4 -5 9Q-11 4 -17 9Z',p.lure) + ridge('M-10 0Q-8 -6 -2 -7',p.foam) +
  trim('M-25 -22Q-20 -42 0 -42Q20 -42 25 -22L31 -10L21 -15L14 -9L5 -15L-4 -9L-13 -15L-22 -9L-30 -11Z') + ridge('M-23 -23Q0 -16 23 -23',p.wine,5)

// Its ink takes all three colours.
const drop = (x: number, y: number, c: string) => at(x,y,flat('M0 -13Q11 0 9 6Q6 12 0 12Q-6 12 -9 6Q-11 0 0 -13Z',c) + spot(-3,4,2,p.foam))
const well = body('M-31 40L-44 20L-27 -1H27L44 20L31 40Z') + path('M-27 34L-36 20L-23 8H23L36 20L27 34Z',p.wine) +
  ridge('M-13 9L-19 34M13 9L19 34',p.dusk) + body('M-16 0L-18 -11H18L16 0Z') + flat(ring(0,-11,19,5),p.plum) +
  drop(-26,-23,p.leaf) + drop(0,-32,p.drift) + drop(26,-23,p.heat) + ridge('M-30 24L-24 14',p.foam,4)

function cork() {
  let a = body('M-22 -33Q0 -44 22 -33Q30 -24 24 -13Q15 -6 16 2Q22 20 20 34Q0 43 -20 34Q-22 20 -16 2Q-15 -6 -24 -13Q-30 -24 -22 -33Z')
  for (const [x,y] of [[-8,-24],[9,-28],[13,-17],[-14,-15],[2,-9],[-7,10],[8,15],[-10,26],[4,30]] as const) a += spot(x,y,3,p.rose,2)
  return a + ridge('M-17 -3Q0 4 17 -3',p.iris,4) + ridge('M-20 -27Q-10 -34 0 -34',p.foam,4)
}
const bubble = (x: number, y: number, r: number) => ridge(ring(x,y,r),p.glass) + glint(x-r/3,y-r/3,2)

// Buried with someone: a jar with a fish's bones painted on it, and four teeth on a string.
function amphora() {
  let a = cord('M-11 -33C-38 -36 -38 -10 -25 -3M11 -33C38 -36 38 -10 25 -3',p.rose,6)
  a += body('M-10 -38H10L9 -22Q32 -12 29 10Q25 30 7 38L9 45H-9L-7 38Q-25 30 -29 10Q-32 -12 -9 -22Z') + body('M-16 -44H16V-36H-16Z')
  a += path('M-28 3Q0 10 28 3Q29 14 23 23Q0 30 -23 23Q-29 14 -28 3Z',p.cream) + ridge('M-14 15H11M11 15L17 10M11 15L17 20M-6 11V19M0 10V20M6 11V19',p.wine) + spot(-14,15,4,p.wine)
  for (const [x,y,t] of [[-13,-13,24],[-5,-9,8],[5,-9,-8],[13,-13,-24]] as const) a += at(x,y,flat('M-4 -3H4L0 10Z',p.foam,2),t)
  return a + ridge('M-16 -18Q0 -8 16 -18',p.heat,2)
}

export const vessels: Treasures = {
  glass_bottle: { tint: p.glass, angle: -14, art: vessel(false) },
  cracked_jar: { tint: p.drift, angle: -14, art: vessel(true) },
  message_in_a_bottle: { tint: p.drift, trim: p.cream, angle: -32, art: message },
  jar_of_stings: { tint: p.pearl, trim: p.cream, art: stings },
  inkwell: { tint: p.lilac, art: well },
  cork: { tint: p.cream, shade: p.rose, angle: 0, art: at(-6,5,cork(),24,.92) + bubble(33,-24,7) + bubble(38,-4,5) + bubble(28,12,4) + bubble(-32,-28,5) },
  grave_goods: { tint: p.pink, shade: p.rose, angle: 6, art: amphora() },
}
