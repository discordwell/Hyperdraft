import { p } from '../palette.ts'
import { at, body, cord, flat, pierced, ridge, ring, spot, trim, type Treasures } from './kit.ts'

function picked() {
  let a = ''
  for (let i=0; i<5; i++) {
    const y = i*13-29
    a += body(`M-5 ${y}q-28 -12 -33 -24q-1 20 33 32H6q28 -9 26 -31q-5 16 -37 23Z`)
  }
  return a + body('M-6 -38H4L10 38H-3Z')
}

function jaws() {
  let a = pierced('M-14 -39Q0 -44 14 -39C38 -34 47 -8 40 12C35 32 20 43 0 43C-20 43 -35 32 -40 12C-47 -8 -38 -34 -14 -39Z' + ring(0,2,28,27))
  for (const t of [-62,-37,-12,12,37,62]) a += at(0,2,flat('M-7 -29H7L0 -11Z',p.foam,2),t) + at(0,2,flat('M-6 -29H6L0 -14Z',p.foam,2),t+180)
  return a + ridge('M-32 -17Q-26 -29 -13 -33',p.foam,4)
}

const cuttle = body('M-5 38L0 46L5 38Z') + body('M0 -45C27 -36 29 8 15 31Q8 41 0 41Q-8 41 -15 31C-29 8 -27 -36 0 -45Z') +
  flat('M0 -35C17 -27 19 5 10 25Q6 33 0 33Q-6 33 -10 25C-19 5 -17 -27 0 -35Z',p.foam,1) +
  ridge('M-12 5Q0 -13 12 5M-11 14Q0 -3 11 14M-9 23Q0 7 9 23',p.dusk) + ridge('M0 -27V-15',p.opal,4)

const tooth = body('M-24 34C-27 6 -20 -26 11 -45C15 -20 33 6 27 32Q24 43 2 44Q-20 44 -24 34Z') + flat(ring(1,35,20,7),p.plum) +
  // A whale's tail, scratched in by somebody.
  ridge('M1 23Q3 10 1 1M1 1Q-12 0 -15 -11Q-4 -14 1 -4Q6 -14 17 -9Q13 1 1 1',p.wine,4) + ridge('M-16 17Q-18 0 -10 -14',p.foam,4)

// The worms that eat bones have flowered on it.
const flower = (x: number, y: number, angle: number) => at(x,y,cord('M0 0V-7M0 -7L-6 -14M0 -7V-16M0 -7L6 -14',p.lure,3),angle)
const rib = flower(-37,0,-84) + flower(-28,-24,-48) + flower(-27,25,-122) +
  body('M37 -44Q46 -40 43 -32Q46 -24 35 -23C2 -27 -16 -14 -18 5C-19 20 -4 31 19 33Q24 39 16 44C-20 44 -39 27 -37 1C-35 -29 -5 -47 25 -41Q31 -46 37 -44Z') +
  ridge('M-29 0C-27 -20 -10 -33 14 -34',p.foam,4) + ridge('M-15 28L-8 31M26 -34L35 -33',p.dusk)

function cage() {
  let a = cord('M0 -43V44','url(#trim)',9) + spot(0,5,27,p.leaf+'55') + spot(0,5,16,p.leaf) + spot(0,3,9,p.foam)
  const ribs = [[-27,20],[-13,31],[2,35],[17,30]] as const
  for (const [y,w] of ribs) a += cord(`M-4 ${y-5}C${-w} ${y-13} ${-w-8} ${y+13} ${-10} ${y+17}M4 ${y-5}C${w} ${y-13} ${w+8} ${y+13} ${10} ${y+17}`,'url(#nacre)',5)
  return a + body('M-7 -35H7L5 -12H-5Z')
}

const spine = body('M-5 34Q-6 -8 0 -47Q6 -8 5 34Z') + ridge('M-3 -3H3M-4 13H4M-2 -18H2',p.rose,5) + body('M-9 35Q0 28 9 35Q10 44 0 45Q-10 44 -9 35Z')
const crossed = at(0,0,spine,-40) + at(0,0,spine,40) + cord('M-9 -7L9 7M9 -7L-9 7M-11 0H11',p.lure,4)

// The sting of a ray, torn out with some of the ray. It still drips.
function sting() {
  let left = '', right = ''
  for (let i=0; i<5; i++) {
    const y = 28-i*13, w = 10-i*1.3
    left += `L${-w-6} ${y+3}L${-w+2} ${y-8}`
    right = `L${w-2} ${y-8}L${w+6} ${y+3}` + right
  }
  return trim('M-13 28Q-20 36 -12 41L-6 38L-2 45L5 39L13 42Q19 34 12 27Z') + body(`M-9 31${left}L0 -45${right}L9 31Z`) + ridge('M0 24V-24',p.rose,4)
}

const chip = body('M4 -46Q17 -20 19 6L23 20L11 17L9 33L0 23L-10 38L-13 22L-24 23L-18 4Q-13 -22 4 -46Z') +
  ridge('M4 -31Q3 -8 0 12',p.dusk,5) + ridge('M-8 -10Q-12 2 -13 12',p.foam,4) + ridge('M14 -4L8 1M15 7L10 9',p.dusk)

// The pen a squid carries inside it, cut to a nib.
const pen = ridge('M-3 41Q-25 48 -27 33T-42 28',p.lure,4) + body('M-6 12C-25 -4 -16 -33 1 -46C18 -33 25 -4 6 12L3 32L0 42L-3 32Z') +
  ridge('M0 -34V26',p.wine,3) + ridge('M-3 -2L-11 -8M-3 -13L-10 -20M3 -2L11 -8M3 -13L10 -20',p.rose,2.5) + flat('M-4 27L0 43L4 27Z',p.wine,2)

const claw = body('M-13 33Q-1 28 11 33L8 45H-10Z') + body('M23 9C39 3 45 -20 29 -42C27 -28 20 -20 10 -13L7 2Z') +
  body('M-2 38C-32 34 -46 6 -37 -16C-32 -33 -18 -43 2 -44C-7 -35 -10 -27 -8 -20L-1 -17L-4 -8L5 -4L4 3L24 6C28 24 18 38 -2 38Z') +
  ridge('M-30 5Q-32 -14 -21 -27',p.foam,5) + spot(-8,15,3,p.rose) + spot(2,24,3,p.rose) + spot(-17,23,3,p.rose)

export const bones: Treasures = {
  picked_bones: { tint: p.drift, angle: -14, art: picked() },
  jawbone: { tint: p.cream, art: jaws() },
  cuttlebone: { tint: p.pearl, angle: 32, art: cuttle },
  whale_tooth: { tint: p.cream, angle: 14, art: tooth },
  whale_rib: { tint: p.pearl, art: at(3,0,rib,0,.95) },
  rib_cage: { tint: p.drift, trim: p.lilac, art: cage() },
  crossed_spines: { tint: p.pink, art: crossed },
  loose_spine: { tint: p.cream, trim: p.lure, art: at(4,-3,sting(),218,.95) + flat('M-29 28Q-20 39 -24 44Q-30 48 -35 43Q-38 38 -29 28Z',p.leaf,2) },
  bill_chip: { tint: p.hunt, angle: 26, art: chip },
  squid_pen: { tint: p.pink, angle: 30, art: pen },
  crab_claw: { tint: p.pink, shade: p.rose, angle: 8, art: claw },
}
