import { gradient, path } from '../sea.ts'
import { p } from '../palette.ts'
import { at, body, cord, flat, glint, ridge, ring, spot, trim, type Treasures } from './kit.ts'

const light = '#e9f569'
const halo = (x: number, y: number, r: number) => gradient('halo',[light+'cc',light+'55',light+'00'],true) + spot(x,y,r,'url(#halo)')

// The edge of the ink is lighter than the ink, so that it shows on dark water.
const splash = 'M-12 -24C-10 -34 -20 -42 -11 -45C-1 -46 -4 -32 4 -27C12 -24 20 -38 30 -32C38 -24 22 -18 24 -8C27 1 44 -6 45 3C44 12 28 6 24 14C21 23 31 29 24 35C15 38 14 24 6 24C-1 24 0 34 -2 40C-5 47 -13 46 -13 38C-13 30 -14 24 -21 22C-29 21 -36 30 -41 23C-44 14 -30 14 -29 5C-29 -4 -44 -4 -42 -13C-39 -21 -29 -12 -23 -15Q-14 -18 -12 -24Z'
const blot = [[38,-41,4],[41,29,5],[-34,-33,4]].map(([x,y,r]) => path(ring(x!,y!,r!),'#734477',p.drift,3)).join('') +
  path(splash,'url(#nacre)',p.drift,4) + ridge('M-17 -3Q-14 -14 -3 -15',p.foam,5) + glint(6,-14,3)

const squirt = ridge('M9 -17C10 -34 22 -44 36 -40Q44 -37 44 -26',p.lure,8) + ridge('M12 -20C14 -30 22 -38 33 -36',p.foam) + spot(44,-14,4,p.lure,5) + spot(35,-22,3,p.lure,4) + spot(24,-26,3,p.lure) +
  trim('M-46 45Q-42 32 -24 34H16Q30 32 34 45Z') +
  body('M-29 39C-44 22 -40 2 -29 -6L-37 -20L-19 -30L-10 -14Q-6 -13 -3 -14L-3 -21H19L18 -8C32 12 28 32 16 39Q-6 44 -29 39Z') +
  flat(ring(8,-21,12,5),p.wine) + `<g transform="rotate(-29 -28 -25)">${flat(ring(-28,-25,11,5),p.wine)}</g>` +
  ridge('M-29 8Q-34 20 -26 31',p.foam,5) + ridge('M-13 -2V28M0 0V30M11 2V27',p.rose)

const rod = halo(24,6,24) + cord('M-32 44C-40 -8 -22 -42 6 -40C24 -38 28 -24 25 -8','url(#nacre)',7) + ridge('M-32 34C-36 -4 -20 -34 2 -36',p.pink,2) +
  trim('M-43 37L-36 31L-31 35L-25 31L-20 39L-25 46H-38Z') + flat(ring(24,6,14),light) + spot(22,3,8,p.foam) + cord('M15 17L9 26M24 20V31M33 17L39 26',p.rose,2)

// One arm has it, and holds it well away.
const rag = 'M-22 -14L-14 -27L-4 -21L5 -31L13 -20L27 -22L22 -8L31 2L20 9L22 23L8 19L-1 28L-9 18L-24 19L-19 6L-30 -3Z'
const suckers = [[25,35],[12,36],[-1,35],[-13,30],[-22,22],[-27,11],[-28,1]].map(([x,y],i) => spot(x!,y!,4.4-i*.4,p.cream)).join('')
const scrap = halo(6,-9,38) + at(6,-11,flat(rag,light) + `<g transform="scale(.55)">${path(rag,p.foam)}</g>`) +
  body('M53 33C28 30 0 32 -14 22C-25 13 -26 -4 -18 -15Q-13 -23 -20 -27Q-28 -29 -33 -18C-45 4 -40 26 -22 37C-2 48 24 50 53 53Z') + suckers + spot(-34,-37,3,light) + spot(40,-34,4,light) + spot(41,8,3,light)

export const living: Treasures = {
  blot: { tint: '#8d5695', shade: '#5b3368', art: blot },
  squirt: { tint: p.pink, trim: p.grouper, art: squirt },
  glims_rod: { tint: p.rose, trim: p.pink, art: rod },
  scrap_of_glims_light: { tint: p.pink, shade: p.rose, art: scrap },
}
