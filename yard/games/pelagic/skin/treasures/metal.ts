import { p } from '../palette.ts'
import { path } from '../sea.ts'
import { at, body, cord, flat, food, glint, ridge, ring, rope, spot, trim, type Treasures } from './kit.ts'

const shipsBell = cord('M-7 -28Q-9 -42 0 -42Q9 -42 7 -28',p.iris,5) + rope('M0 26V43',p.cream,6) +
  flat(ring(0,29,8),p.cloak) +
  body('M-13 -26Q0 -33 13 -26Q23 -20 24 0Q26 16 40 23Q42 28 38 30Q0 38 -38 30Q-42 28 -40 23Q-26 16 -24 0Q-23 -20 -13 -26Z') +
  ridge('M-24 3Q0 10 24 3M-31 17Q0 25 31 17',p.moss) + ridge('M-13 -16Q-17 -8 -16 -2',p.foam,5)

// Eaten through, and a bite out of its rim, but it still rings.
const rustyBell = cord('M4 24L8 35',p.dusk,4) + flat(ring(8,37,8),p.pink) + trim('M-7 -47H7Q10 -36 5 -25H-5Q-10 -36 -7 -47Z') +
  body('M-12 -23Q0 -31 12 -23Q20 -15 22 0Q24 13 39 21Q43 27 38 31L25 34L20 23L11 25L6 37Q-20 38 -38 31Q-43 27 -39 21Q-24 13 -22 0Q-20 -15 -12 -23Z') +
  ridge('M-32 24Q-14 30 1 29M31 26L35 25',p.pink,4) + ridge('M-22 3Q0 11 22 3',p.plum) + spot(8,-7,6,p.ink,5) + spot(-10,16,5,p.ink,4) + spot(-3,-14,3,p.ink) + ridge('M-13 -13Q-16 -7 -16 -2',p.foam,4)

function weights() {
  const block = trim('M-9 -16H9L14 16Q0 20 -14 16Z') + ridge('M-6 -8L-8 9',p.foam,4) + ridge('M4 -8L5 9',p.dusk)
  return cord('M-41 -30C-34 20 34 20 41 -30',p.rose,11) + flat('M-48 -40H-32V-27H-48Z',p.iris) + flat('M-43 -36H-37V-31H-43Z',p.plum,1) +
    at(-30,3,block,32) + at(30,3,block,-32) + at(0,17,block,0,1.12)
}

// Cut like a coat, out of plates, and whoever stands fast in it grows: the arrow is the game's own for that (marks.ts `grow`).
const coat = body('M-14 -42L-32 -34L-47 8L-33 14L-26 -4L-32 42Q0 48 32 42L26 -4L33 14L47 8L32 -34L14 -42Q0 -30 -14 -42Z') +
  ridge('M-26 -10L-32 42M26 -10L32 42M-42 -4L-29 1M42 -4L29 1M-30 25Q0 31 30 25',p.ink,3) + trim('M-14 -42Q0 -30 14 -42L20 -26L0 -16L-20 -26Z') +
  flat('M0 -12L19 8H9V30H-9V8H-19Z',p.leaf) + [[-22,-14],[22,-14],[-23,18],[23,18],[-24,35],[24,35],[-9,38],[9,38],[-37,-2],[37,-2]].map(([x,y]) => flat(ring(x!,y!,2.6),p.foam,1.5)).join('') + ridge('M-32 -24L-41 -8',p.foam,4)

const pulley = cord('M0 -28Q-11 -31 -9 -39Q0 -47 9 -39',p.lilac,5) + rope('M-28 42V-2A28 28 0 0 1 20 -20L43 14',p.cream,7) +
  body(ring(0,0,25)) +
  [45,135,225,315].map(a => at(0,0,spot(14,0,5,p.ink),a)).join('') + trim('M-7 -31H7L6 3Q0 10 -6 3Z') + flat(ring(0,0,4),p.foam,2)

// Out of a ship's galley: a rail round its top, so that nothing slides off, and in its fire lies the food it burns.
const stove = cord('M20 -18V-31Q20 -39 28 -39H37',p.dusk,10) + cord('M37 -45V-33',p.dusk,4) + cord('M-34 -20V-30H4V-20M-15 -30V-20',p.lilac,3) +
  body('M-31 27L-37 42H-25L-20 27Z') + body('M31 27L37 42H25L20 27Z') + body('M-34 -12H34V31H-34Z') + body('M-41 -21H41V-11H-41Z') +
  flat('M-26 -4H16V22H-26Z',p.wine) + path('M-24 20Q-27 7 -18 1Q-17 7 -13 8Q-13 -1 -5 -3Q-4 5 2 6Q4 2 8 0Q16 8 14 20Z','#e0713f') + path('M-18 20Q-19 13 -14 11Q-11 14 -8 13Q-7 7 -3 6Q0 11 4 11Q9 13 8 20Z',p.heat) +
  food(-5,15,6.5) + body('M16 -6L42 -1V31L16 24Z') + ridge('M22 3L36 6M22 11L36 14',p.dusk) + spot(36,20,3,p.foam) + ridge('M-36 -16H-12',p.foam,4)

const spyglass = body('M-45 -8H-20V8H-45Z') + body('M-23 -11H6V11H-23Z') + trim('M3 -15H38V15H3Z') +
  body('M34 -18H42V18H34Z') + body('M-1 -17H7V17H-1Z') + body('M-27 -13H-20V13H-27Z') + flat(ring(43,0,6,17),p.glass) +
  ridge('M42 -9Q40 -3 41 3',p.foam) + ridge('M12 -8H28',p.pink) + ridge('M-16 -5H-6M-40 -3H-32',p.foam)

// Three fish still lie in it, and the lid is rolled up on its key.
function tin() {
  const fish = flat('M-24 0Q-12 -9 8 -5L17 -8V8L8 5Q-12 9 -24 0Z',p.drift,2) + spot(-16,-1,2,p.plum) + ridge('M-7 -2H5',p.foam)
  return body('M-44 -14Q-44 -26 -32 -26H26V30H-32Q-44 30 -44 18Z') + flat('M-37 -12Q-37 -19 -30 -19H24V23H-30Q-37 23 -37 16Z',p.plum,2) +
    at(-8,-11,fish) + at(-10,2,fish) + at(-8,15,fish) + body('M22 -27Q29 -32 37 -27V34Q29 39 22 34Z') + ridge('M27 -20V26',p.foam,4) +
    cord('M29 -30V-34',p.iris,4) + cord(ring(29,-37,8,5),p.iris,3)
}

const musicBox = flat('M-33 9L-38 -17Q0 -27 38 -17L33 9Z',p.rose) + ridge('M-31 -12Q0 -20 31 -12',p.pink) + cord('M35 26H43V13',p.iris,4) + flat(ring(43,10,4),p.iris) +
  body('M-37 8H37L33 41H-33Z') + flat('M-27 15H27V28H-27Z',p.plum,2) + ridge('M-20 18V25M-10 18V25M10 18V25M20 18V25M-15 18V20M0 18V21M15 23V25',p.heat,4) + ridge('M-25 35H25',p.dusk) +
  cord('M-9 -6V-36L13 -42V-12',p.heat,4) + cord('M-9 -30L13 -36',p.heat,4) + flat(ring(-14,-5,8,6),p.heat) + flat(ring(8,-11,8,6),p.heat)

// There is a little left, and one of hers is at it: without somebody who eats, the food was read as pearls to pay with (a stranger, 2026-12-24).
const crumb = (x: number, y: number, r: number, c: string = p.cream) => flat(`M${x-r} ${y}L${x-r*.4} ${y-r}L${x+r*.7} ${y-r*.7}L${x+r} ${y+r*.4}L${x} ${y+r}Z`,c,2)
const eater = flat('M-24 0L-40 -13Q-34 0 -40 13Z','#b0444a') + flat('M-28 0C-18 -19 6 -21 20 -12L25 -4L16 1L24 7Q8 20 -10 14Q-22 10 -28 0Z','#e0713f') +
  flat(ring(9,-6,5.4),p.iris,2) + spot(10,-6,2.8,p.pupil) + ridge('M-14 -9Q-4 -14 1 -13',p.foam)
const dish = body('M-46 12Q-38 40 -14 41H14Q38 40 46 12Z') + body(ring(0,12,46,13)) + flat(ring(0,13,37,8.5),p.plum,2) + ridge('M-36 23Q-31 33 -20 36',p.foam,4) +
  food(-20,2,12) + at(16,-14,eater,128,.92) + crumb(-2,14,5) + crumb(-32,12,4) + crumb(31,13,4.5,p.pink) + crumb(14,16,4,p.pink)

const float = cord('M0 -20V-43M0 20V32',p.iris,5) + ridge('M0 33C1 48 -22 47 -20 34',p.cream) +
  body(ring(0,0,26)) + trim('M-26 0A26 26 0 0 1 26 0Q0 11 -26 0Z') + ridge('M-25 1Q0 12 25 1',p.ink,4) + glint(-10,-13,6)

export const metal: Treasures = {
  ships_bell: { tint: p.iris, shade: p.grouper, angle: -6, art: shipsBell },
  rusty_bell: { tint: p.rose, shade: p.cloak, trim: p.cream, angle: 24, art: at(0,1,rustyBell,0,.96) },
  divers_weight: { tint: p.lilac, trim: p.lilac, art: at(0,4,weights(),0,.88) },
  iron_filings: { tint: '#a9b4bd', shade: '#5d6772', trim: p.dusk, art: coat },
  brass_pulley: { tint: p.iris, shade: p.grouper, trim: p.lilac, art: pulley },
  kettle: { tint: p.pink, shade: p.rose, art: at(0,1,stove) },
  spyglass: { tint: p.iris, shade: p.grouper, trim: p.cloak, angle: -38, art: spyglass },
  lunch_tin: { tint: p.lilac, angle: -10, art: at(0,2,tin(),0,.95) },
  music_box: { tint: p.grouper, art: musicBox },
  ash_tray: { tint: p.glass, art: dish },
  fishing_float: { tint: p.paper, shade: p.lilac, trim: p.lure, angle: 16, art: float },
}
