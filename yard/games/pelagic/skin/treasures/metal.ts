import { p } from '../palette.ts'
import { at, body, cord, flat, glint, ridge, ring, rope, spot, trim, type Treasures } from './kit.ts'

const shipsBell = cord('M-7 -28Q-9 -42 0 -42Q9 -42 7 -28',p.iris,5) + rope('M0 26V43',p.cream,6) +
  flat(ring(0,29,8),p.cloak) +
  body('M-13 -26Q0 -33 13 -26Q23 -20 24 0Q26 16 40 23Q42 28 38 30Q0 38 -38 30Q-42 28 -40 23Q-26 16 -24 0Q-23 -20 -13 -26Z') +
  ridge('M-24 3Q0 10 24 3M-31 17Q0 25 31 17',p.moss) + ridge('M-13 -16Q-17 -8 -16 -2',p.foam,5)

// It lies where it fell, eaten through, with its tongue hanging out.
const rustyBell = cord('M-33 -7Q-45 -9 -44 2Q-43 11 -33 9',p.rose,5) +
  body('M-34 -12Q-29 -21 -14 -20Q2 -21 16 -39L27 38Q8 22 -10 22Q-28 23 -34 14Z') +
  flat('M16 -39Q29 -41 34 -20L27 -10L38 -3Q41 38 27 38Q15 37 11 2Q10 -36 16 -39Z',p.plum) +
  ridge('M17 -36Q11 -26 15 4Q18 31 26 35',p.pink,4) + cord('M20 -2L31 15',p.dusk,4) + flat(ring(33,19,8),p.pink) +
  spot(-14,-6,6,p.ink,5) + spot(-3,9,4,p.ink) + spot(-23,8,3,p.ink) + ridge('M-26 -11L-20 -14',p.foam,4)

function weights() {
  const block = trim('M-9 -16H9L14 16Q0 20 -14 16Z') + ridge('M-6 -8L-8 9',p.foam,4) + ridge('M4 -8L5 9',p.dusk)
  return cord('M-41 -30C-34 20 34 20 41 -30',p.rose,11) + flat('M-48 -40H-32V-27H-48Z',p.iris) + flat('M-43 -36H-37V-31H-43Z',p.plum,1) +
    at(-30,3,block,32) + at(30,3,block,-32) + at(0,17,block,0,1.12)
}

// A magnet that lay in a wreck, and the iron it has gathered.
function magnet() {
  let a = ''
  for (const x of [-24,24]) for (let i=0; i<9; i++) {
    const t = (i-4)*.43-Math.PI/2, r = i%2 ? 24 : 19
    a += `M${x} -14L${Math.round(x+r*Math.cos(t))} ${Math.round(-16+r*Math.sin(t))}`
  }
  return cord(a,p.lilac,3) + body('M-35 -14H-13V8Q-12 20 0 20Q12 20 13 8V-14H35V8Q34 41 0 41Q-34 41 -35 8Z') +
    flat('M-35 -16H-13V-2H-35ZM13 -16H35V-2H13Z',p.foam) + ridge('M-28 8Q-26 30 -8 34',p.pink,4) + ridge(a.replaceAll('L','l0 0L'),p.lilac,2)
}

const pulley = cord('M0 -28Q-11 -31 -9 -39Q0 -47 9 -39',p.lilac,5) + rope('M-27 42V-2A27 27 0 0 1 27 -2V25',p.cream,6) +
  body(ring(0,0,25)) + ridge(ring(0,0,18),p.moss,2) +
  [45,135,225,315].map(a => at(0,0,spot(12,0,4,p.ink),a)).join('') + trim('M-7 -31H7L6 3Q0 10 -6 3Z') + flat(ring(0,0,4),p.foam,2)

const kettle = cord('M-23 -12C-24 -46 24 -46 23 -12',p.plum,6) + ridge('M-14 -32Q0 -41 14 -32',p.dusk) +
  body('M22 8Q36 4 34 -14L46 -17Q48 14 25 26Z') + body('M-24 -9Q-42 12 -31 32Q0 41 31 32Q42 12 24 -9Z') +
  body('M-21 -9Q0 -26 21 -9Q0 -2 -21 -9Z') + flat(ring(0,-21,5),p.iris) + ridge('M-25 24Q0 33 25 24',p.heat,5) +
  ridge('M-24 4Q-29 11 -27 17',p.foam,5) + ridge('M38 -25Q34 -31 40 -36T40 -45',p.cream,4)

const spyglass = body('M-45 -8H-20V8H-45Z') + body('M-23 -11H6V11H-23Z') + trim('M3 -15H38V15H3Z') +
  body('M34 -18H42V18H34Z') + body('M-1 -17H7V17H-1Z') + body('M-27 -13H-20V13H-27Z') + flat(ring(43,0,6,17),p.glass) +
  ridge('M42 -9Q40 -3 41 3',p.foam) + ridge('M12 -8H28',p.pink) + ridge('M-16 -5H-6M-40 -3H-32',p.foam)

// Three fish still lie in it, and the lid is rolled up on its key.
function tin() {
  const fish = flat('M-24 0Q-12 -9 8 -5L17 -8V8L8 5Q-12 9 -24 0Z',p.drift,2) + spot(-16,-1,2,p.plum) + ridge('M-7 -2H5',p.foam)
  return body('M-44 -14Q-44 -26 -32 -26H26V30H-32Q-44 30 -44 18Z') + flat('M-37 -12Q-37 -19 -30 -19H24V23H-30Q-37 23 -37 16Z',p.plum,2) +
    at(-8,-11,fish) + at(-10,2,fish) + at(-8,15,fish) + body('M22 -31Q29 -36 37 -31V34Q29 39 22 34Z') + ridge('M27 -24V26',p.foam,4) +
    cord('M29 -34V-39',p.iris,4) + cord(ring(29,-41,7,4),p.iris,3)
}

const musicBox = flat('M-31 8L-36 -24Q0 -34 36 -24L31 8Z',p.rose) + ridge('M-28 -18Q0 -26 28 -18',p.pink) +
  cord('M32 24H42V12',p.iris,4) + flat(ring(42,9,4),p.iris) +
  cord('M-7 -30L1 -34Q9 -32 6 -23Q-7 -14 0 -4Q8 1 8 -6',p.foam,6) + spot(3,-30,2,p.plum) +
  body('M-34 8H34L31 38H-31Z') + flat('M-24 15H24V24H-24Z',p.plum,2) +
  ridge('M-18 17V22M-6 17V22M6 17V22M18 17V22M-12 17V19M0 17V19M12 17V19',p.heat) + ridge('M-24 31H24',p.dusk)

const ashTray = body('M-44 6Q-40 32 -22 36H22Q40 32 44 6Z') + body(ring(0,7,44,15)) + flat(ring(0,9,33,9),p.plum,2) +
  spot(-6,11,19,p.lilac,5) + spot(-13,10,4,p.heat,3) + spot(-3,12,3,p.heat,2) +
  cord('M8 10L31 -7',p.cream,10) + ridge('M5 12L10 8',p.heat,10) + ridge('M-6 0C-24 -14 10 -20 -6 -34Q-10 -40 -4 -45',p.paper,5) + ridge('M-30 24Q-24 30 -16 31',p.foam,4)

const float = cord('M0 -20V-43M0 20V32',p.iris,5) + ridge('M0 33C1 48 -22 47 -20 34',p.cream) +
  body(ring(0,0,26)) + trim('M-26 0A26 26 0 0 1 26 0Q0 11 -26 0Z') + ridge('M-25 1Q0 12 25 1',p.ink,4) + glint(-10,-13,6)

export const metal: Treasures = {
  ships_bell: { tint: p.iris, shade: p.grouper, angle: -6, art: shipsBell },
  rusty_bell: { tint: p.rose, shade: p.cloak, angle: 14, art: rustyBell },
  divers_weight: { tint: p.lilac, trim: p.lilac, art: weights() },
  iron_filings: { tint: p.rose, shade: p.cloak, angle: 20, art: magnet() },
  brass_pulley: { tint: p.iris, shade: p.grouper, trim: p.lilac, art: pulley },
  kettle: { tint: p.pink, shade: p.rose, art: kettle },
  spyglass: { tint: p.iris, shade: p.grouper, trim: p.cloak, angle: -38, art: spyglass },
  lunch_tin: { tint: p.lilac, angle: -10, art: tin() },
  music_box: { tint: p.grouper, art: musicBox },
  ash_tray: { tint: p.glass, art: ashTray },
  fishing_float: { tint: p.paper, trim: p.lure, angle: 16, art: float },
}
