import { gradient } from '../sea.ts'
import { p } from '../palette.ts'
import { body, cord, flat, glint, ridge, ring, spot, trim, type Treasures } from './kit.ts'

const light = '#e9f569'
const halo = (x: number, y: number, r: number) => gradient('halo',[light+'cc',light+'55',light+'00'],true) + spot(x,y,r,'url(#halo)')

function blot() {
  const arms = [[-30,-30,7],[2,-39,5],[33,-25,8],[40,6,4],[25,30,7],[-6,39,5],[-33,24,8],[-42,-4,4]] as const
  const d = arms.map(([x,y]) => `M0 0L${x} ${y}`).join('')
  const ends = arms.map(([x,y,r]) => ring(x,y,r)).join('') + ring(-1,-1,26,24)
  return ridge(d,p.drift,13) + ridge(ends,p.drift,6) + ridge(d,'#734477',7) + spot(0,0,0,p.wine) + flatInk(ends) + ridge('M-17 -8Q-13 -18 -2 -18',p.foam,5) + glint(6,-17,3)
}
const flatInk = (d: string) => `<path d="${d}" fill="#734477"/>`

const squirt = ridge('M-9 -24Q-12 -42 -28 -41M-7 -24Q-6 -44 4 -45M27 -14Q36 -30 44 -22',p.lure,5) + spot(-36,-35,4,p.lure) + spot(13,-41,4,p.lure) + spot(45,-11,3,p.lure) +
  trim('M-38 44Q-34 31 -18 33H22Q36 32 38 44Z') +
  body('M-23 38C-38 20 -32 -2 -19 -10L-20 -25H2L2 -9Q8 -8 12 -11L18 -23L36 -13L28 0C36 16 32 32 21 38Q0 42 -23 38Z') +
  flat(ring(-9,-25,12,5),p.wine) + `<g transform="rotate(30 27 -18)">${flat(ring(27,-18,11,5),p.wine)}</g>` +
  ridge('M-19 4Q-25 18 -17 30',p.foam,5) + ridge('M-6 -14V26M6 -2V28M18 0V26',p.rose)

const rod = halo(24,6,24) + cord('M-32 44C-40 -8 -22 -42 6 -40C24 -38 28 -24 25 -8','url(#nacre)',7) + ridge('M-32 34C-36 -4 -20 -34 2 -36',p.pink,2) +
  trim('M-43 37L-36 31L-31 35L-25 31L-20 39L-25 46H-38Z') + flat(ring(24,6,14),light) + spot(22,3,8,p.foam) + cord('M15 17L9 26M24 20V31M33 17L39 26',p.rose,2)

const scrap = halo(0,0,46) + flat('M18 38C-8 44 -34 26 -30 -2C-28 -26 -4 -40 14 -34L6 -27L22 -26L14 -18L30 -12C8 -18 -4 -8 -2 4C0 16 18 16 22 6C34 20 32 34 18 38Z',light) +
  ridge('M-18 -2C-18 14 -4 28 14 26',p.foam,7) + spot(34,-28,4,light) + spot(38,-2,3,light) + spot(-37,24,3,light)

export const living: Treasures = {
  blot: { tint: p.wine, art: blot() },
  squirt: { tint: p.pink, trim: p.grouper, art: squirt },
  glims_rod: { tint: p.rose, trim: p.pink, art: rod },
  scrap_of_glims_light: { tint: p.heat, art: scrap },
}
