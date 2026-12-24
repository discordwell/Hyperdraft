import { p } from '../palette.ts'
import { body, cord, flat, glint, ridge, spot, trim, type Treasures } from './kit.ts'

// What the Bull Sea Lion leaves: the longest of his whiskers, with the bit of lip it grew in; and one of the fish he had
// off everybody, with his bite in it.

const whisker = cord('M-22 27C-30 -8 -14 -40 14 -43C36 -45 45 -28 36 -17C30 -10 20 -14 23 -22',p.cream,7) + ridge('M-22 20C-27 -8 -12 -36 14 -40',p.foam,3) +
  trim('M-45 30Q-38 17 -22 19Q-3 17 4 30Q8 44 -8 47Q-22 50 -36 46Q-48 42 -45 30Z') + ridge('M-37 29Q-24 22 -8 26',p.drift,3) +
  spot(-33,37,2.6,p.pupil) + spot(-12,38,2.6,p.pupil) + spot(-22,41,2.6,p.pupil) + spot(-22,29,4.4,p.pupil,2.8)

/** The bite in the fish's back, from its head to its tail: one long scallop for each of his teeth. */
const bite = 'Q-22 -9 -17 -3Q-13 -8 -8 -2Q-3 -7 2 -3Q6 -9 12 -7Q12 -13 17 -14'
const fish = trim('M30 3L48 -20Q42 0 48 23Q38 16 30 7Z') + flat('M-8 19L3 33L12 17Z',p.opal) +
  body(`M-47 3Q-40 -13 -24 -18${bite}Q28 -9 35 4Q18 22 -8 22Q-34 21 -47 3Z`) + ridge(`M-24 -16${bite}`,p.red,4) +
  ridge('M-25 -9Q-18 3 -26 14',p.dusk,3) + ridge('M-12 8H24M-8 14H12',p.dusk,2.5) + spot(-36,0,4.4,p.foam) + spot(-36,0,2.4,p.pupil) + glint(24,-3,2.6)

export const ofTheSeaLion: Treasures = {
  long_whisker: { tint: p.cream, trim: '#7a5a44', shade: p.dusk, art: whisker },
  stolen_catch: { tint: p.pearl, trim: p.opal, shade: p.shark, angle: -12, art: fish },
}
