import { p } from '../palette.ts'
import { body, branch, flat, glint, ridge, spot, type Treasures } from './kit.ts'

// What the Man o' War leaves: one of its strings, rolled up as it let go, with its stings on it like beads; and the sail
// itself, its ribs still in it, on a bit of the float.

const roll = 'M-38 40C-46 14 -38 -22 -8 -30C24 -38 42 -12 32 10C24 28 -4 28 -10 10C-14 -4 2 -14 12 -4'
const beads: readonly (readonly [number, number])[] = [[-41,20],[-36,-6],[-20,-25],[4,-32],[26,-21],[35,-1],[27,17],[9,24],[-8,14],[-7,-3]]
const string = branch('url(#nacre)',[roll,9]) + beads.map(([x,y]) => flat(`M${x-5} ${y}a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z`,'url(#trim)',2.4) + spot(x-1.4,y-1.6,1.5,p.foam)).join('')

const sail = body('M-42 22C-46 -4 -36 -18 -32 -32Q-24 -42 -18 -33Q-10 -46 -2 -36Q8 -46 14 -34Q24 -40 28 -27Q38 -28 38 -14Q46 -6 43 22Z') +
  ['M-31 20Q-33 -8 -25 -30','M-16 20Q-17 -10 -10 -34','M-1 20Q0 -10 6 -34','M14 20Q17 -8 21 -28','M28 20Q32 0 33 -16'].map((d) => ridge(d,p.rose,3.4)).join('') +
  flat('M-46 26Q-44 14 -28 17Q0 22 30 16Q46 13 47 24Q44 40 8 41Q-38 42 -46 26Z','url(#trim)') + ridge('M-34 25Q-10 30 18 26',p.foam,3) + glint(34,24,3)

export const ofTheManOWar: Treasures = {
  blue_string: { tint: '#7fb2ff', trim: '#f58fc0', shade: '#3a4fb0', art: string },
  pink_sail: { tint: '#ffa6cf', trim: '#a9c4ff', shade: '#d2478f', angle: -8, art: sail },
}
