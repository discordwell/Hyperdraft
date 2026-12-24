import { p } from '../palette.ts'
import { path } from '../sea.ts'
import { at, body, cord, flat, pierced, ridge, ring, spot, stretch, trim, type Treasures } from './kit.ts'

// Meat all round a bone, and cut across, so that it is meat and no sweet in its paper (a stranger, 2026-12-24).
const knob = (x: number, y: number, angle: number) => at(x,y,body('M-6 0V-16Q-20 -16 -17 -28Q-12 -38 0 -31Q12 -38 17 -28Q20 -16 6 -16V0Z'),angle)
const meaty = knob(-19,15,-128) + trim('M-27 22C-40 6 -30 -22 -6 -34C8 -41 20 -38 28 -28L36 -8C40 6 30 22 12 30C-4 37 -18 34 -27 22Z') +
  at(24,-14,flat(ring(0,0,13,23),p.pink) + ridge(ring(0,0,9,18),p.foam,2.5),-36) + knob(24,-14,54) +
  ridge('M-25 2Q-20 -16 -4 -25',p.foam,5) + ridge('M-14 22Q-4 26 8 20M-10 10Q-4 12 4 8',p.wine,4)

function jaws() {
  let a = pierced('M-13 -42Q0 -47 13 -42C30 -36 37 -22 35 -8L46 2L39 15C32 31 17 45 0 45C-17 45 -32 31 -39 15L-46 2L-35 -8C-37 -22 -30 -36 -13 -42Z' + ring(0,3,26,31))
  for (const [x,y,t] of [[-22,-13,-48],[-13,-24,-24],[0,-29,0],[13,-24,24],[22,-13,48]] as const) a += at(x,y,flat('M-7 -3H7L0 15Z',p.foam,2),t)
  for (const [x,y,t] of [[-20,22,228],[-8,32,195],[8,32,165],[20,22,132]] as const) a += at(x,y,flat('M-6 -3H6L0 13Z',p.foam,2),t)
  return a + ridge('M-28 -20Q-23 -31 -12 -36',p.foam,4)
}

// It has stood in the ink, and stands in a puddle of it. The ink is nearly black, for purple is poison (a stranger, 2026-12-24),
// and its edge is lighter than it is, as on the blot (living.ts).
const black = '#2b1f4a', sheen = '#7a68a8', wet = (d: string) => path(d,black,p.drift,3.5)
const inky = wet('M-42 32Q-44 22 -30 22Q-22 14 -8 18Q10 12 22 19Q40 18 43 28Q47 38 30 40Q18 47 0 43Q-16 47 -26 41Q-42 42 -42 32Z') +
  at(2,-8,body('M-9 -26Q-28 -24 -24 -39Q-16 -51 0 -41Q16 -51 24 -39Q28 -24 9 -26V26Q28 24 24 39Q16 51 0 41Q-16 51 -24 39Q-28 24 -9 26Z') + ridge('M-15 -35Q-8 -40 -2 -34',p.foam,4) +
    wet('M-9 -4Q-4 -10 0 -3Q5 6 9 -5V26Q28 24 24 39Q16 51 0 41Q-16 51 -24 39Q-28 24 -9 26Z') + ridge('M-3 8V24',sheen,4),24,.82) + ridge('M-34 27Q-22 21 -12 24',sheen) + wet(ring(36,8,4))

const tooth = body('M-24 34C-27 6 -20 -26 11 -45C15 -20 33 6 27 32Q24 43 2 44Q-20 44 -24 34Z') + flat(ring(1,35,20,7),p.plum) +
  // A whale's tail, scratched in by somebody.
  flat('M-2 26Q0 12 -3 4Q-16 6 -20 -8Q-6 -12 1 -3Q8 -14 21 -11Q18 3 6 4Q3 12 5 26Z',p.wine,1) + ridge('M-14 -9Q-9 -21 0 -30',p.foam,4)

// The worms that eat bones have flowered on it.
const flower = (x: number, y: number, angle: number) => at(x,y,cord('M0 4Q-1 -8 -10 -12M0 4V-15M0 4Q1 -8 10 -12',p.lure,4),angle)
const rib = flower(-37,0,-84) + flower(-28,-24,-48) + flower(-27,25,-122) +
  body('M37 -44Q46 -40 43 -32Q46 -24 35 -23C2 -27 -16 -14 -18 5C-19 20 -4 31 19 33Q24 39 16 44C-20 44 -39 27 -37 1C-35 -29 -5 -47 25 -41Q31 -46 37 -44Z') +
  ridge('M-29 0C-27 -20 -10 -33 14 -34',p.foam,4) + ridge('M-15 28L-8 31M26 -34L35 -33',p.dusk)

function cage() {
  let a = cord('M0 -41V42',p.lilac,9) + spot(0,5,27,p.leaf+'55') + spot(0,5,16,p.leaf) + spot(0,3,9,p.foam)
  const ribs = [[-27,20],[-13,31],[2,35],[17,30]] as const
  for (const [y,w] of ribs) a += cord(`M-4 ${y-5}C${-w} ${y-13} ${-w-8} ${y+13} ${-10} ${y+17}M4 ${y-5}C${w} ${y-13} ${w+8} ${y+13} ${10} ${y+17}`,'url(#nacre)',5)
  return a + body('M-7 -35H7L5 -12H-5Z')
}

const spine = flat('M-9 36Q-9 -14 -2 -53H2Q9 -14 9 36Z',p.cream) + ridge('M5 32Q4 -10 1 -38',p.opal,4) + ridge('M-5 19H5M-5 -8H5M-3 -30H3',p.wine,7) + flat('M-12 33H12V42Q0 48 -12 42Z',p.pink)
const crossed = at(0,5,spine,-44) + at(0,5,spine,44) + cord('M-11 -5L11 11M11 -5L-11 11M-14 3H14',p.lure,5)

// The sting of a ray, torn out with some of the ray. It still drips.
function sting() {
  let left = '', right = ''
  for (let i=0; i<4; i++) {
    const y = 24-i*16, w = 13-i*2
    left += `L${-w-7} ${y+6}L${-w+2} ${y-9}`
    right = `L${w-2} ${y-9}L${w+7} ${y+6}` + right
  }
  return trim('M-17 26Q-26 36 -16 42L-8 38L-2 47L6 39L16 44Q26 34 16 25Z') + flat(`M-12 31${left}L-1 -48L1 -48${right}L12 31Z`,p.cream) + ridge('M0 24V-24',p.wine,5)
}

const chip = body('M0 -49Q14 -30 15 -4L17 39L8 32L3 43L-5 31L-11 39L-17 33L-15 -4Q-14 -30 0 -49Z') + path('M0 -45Q11 -28 13 -4L15 34L8 28L4 36L0 32Z',p.whale) +
  ridge('M-8 -18Q-10 -8 -10 14',p.foam,4) + ridge('M-6 32L2 20L-3 12L4 2',p.ink,3) + flat('M15 -2L8 3L15 9ZM16 16L9 20L16 25Z',p.ink,1)

// The pen a squid carries inside it, cut to a nib.
const pen = ridge('M-3 41Q-25 48 -27 33T-42 28',p.lure,4) + body('M-6 14C-28 2 -23 -32 1 -47C24 -32 28 0 6 14L4 32L0 43L-4 32Z') +
  ridge('M0 -34V26',p.wine,3) + ridge('M-4 2L-15 -6M-4 -12L-14 -20M4 2L15 -6M4 -12L14 -20',p.rose,3) + path('M-21 -10L-11 -8L-21 -4ZM22 -14L12 -10L22 -8Z',p.ink) + flat('M-4 27L0 43L4 27Z',p.wine,2)

const claw = body('M-13 33Q-1 28 11 33L8 46H-10Z') + body('M22 12C42 4 48 -22 26 -45C27 -30 20 -20 14 -17L17 -9L8 -6L7 6Z') +
  body('M-2 38C-26 36 -40 16 -35 -6C-36 -26 -26 -40 -2 -45C-12 -34 -14 -26 -11 -19L-3 -17L-8 -9L1 -5L-2 3L10 4L25 8C29 26 18 39 -2 38Z') +
  ridge('M-27 6Q-29 -12 -21 -25',p.foam,5) + ridge('M33 -8Q36 -18 33 -26',p.foam,4) + spot(-8,17,3,p.wine) + spot(3,25,3,p.wine) + spot(10,16,3,p.wine)

export const bones: Treasures = {
  picked_bones: { tint: p.cream, trim: '#d8574a', art: at(-2,2,meaty,0,.88) },
  jawbone: { tint: p.cream, art: jaws() },
  cuttlebone: { tint: p.cream, art: inky },
  whale_tooth: { tint: p.cream, angle: 14, art: tooth },
  whale_rib: { tint: p.pearl, art: at(5,0,rib,0,.92) },
  rib_cage: { tint: p.drift, trim: p.lilac, art: cage() },
  crossed_spines: { tint: p.cream, trim: p.pearl, art: crossed },
  loose_spine: { tint: p.cream, trim: p.lure, art: at(5,-4,stretch(sting(),1.25),220,.9) + flat('M-29 28Q-20 39 -24 44Q-30 48 -35 43Q-38 38 -29 28Z',p.leaf,2) },
  bill_chip: { tint: p.hunt, shade: p.glass, angle: 34, art: stretch(chip,1.12) },
  squid_pen: { tint: p.pink, angle: 30, art: pen },
  crab_claw: { tint: p.pink, shade: p.rose, angle: 8, art: claw },
}
