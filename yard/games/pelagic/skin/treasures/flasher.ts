import { p } from '../palette.ts'
import { body, flat, glint, ridge, ring, spot, trim, type Treasures } from './kit.ts'

// What the Flasher leaves: the lids of one of her lamps, all but shut, with the light still behind them; and a lamp itself,
// as large and as yellow as a lemon, in the dark cup it sat in.

const eyelid = trim('M-42 5Q0 -26 42 5Q0 34 -42 5Z') + spot(0,5,13,p.foam,7) +
  body('M-45 6C-40 -40 40 -40 45 6Q0 -13 -45 6Z') + body('M-45 6Q0 24 45 6C36 42 -36 42 -45 6Z') +
  ridge('M-32 -9Q0 -32 32 -9',p.rose,3) + ridge('M-25 24Q0 33 25 24',p.rose,2.6) + glint(-19,-20,3.4)

const cup = 'M-30 -4C-34 24 -16 43 8 42C30 40 42 22 38 0Z'
const lemon = 'M-45 -19C-38 -20 -34 -24 -27 -29C-8 -42 17 -38 28 -21C32 -14 35 -9 43 -4C37 0 35 5 30 11C17 25 -9 23 -23 7C-31 -2 -35 -14 -45 -19Z'
const lamp = trim(cup) + ridge('M-20 20Q-9 35 10 35',p.rose,3) + flat(lemon,'url(#nacre)') +
  spot(1,-9,15,p.foam,11) + `<g opacity=".55">${ridge(ring(1,-9,22,16),p.foam,2.6)}</g>` + glint(-23,-19,3.2)

export const ofTheFlasher: Treasures = {
  black_eyelid: { tint: '#8d4a68', trim: '#ffe14d', shade: '#3a1d33', angle: -7, art: eyelid },
  lemon_lamp: { tint: '#ffe14d', trim: '#8d4a68', shade: '#f09a1a', angle: 6, art: lamp },
}
