import { p, type Act } from './palette.ts'
import { floor, gradient, oval, path, sea } from './sea.ts'
import { portrait } from './profile.ts'

const stroke = (d: string, color = p.ink, width = 10) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
const dot = (x: number, y: number, r: number, color: string, opacity = 1) => oval(x, y, r, r, color, opacity)
const sceneBase = (act: Act, edge = 492) => sea(act, true) + floor(act, edge)
const bubble = (x: number, y: number, r: number, color = p.foam, opacity = .7) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${color}" stroke-width="${Math.max(3, r / 8)}" opacity="${opacity}"/>`

function fallingFish(x: number, y: number, scale: number, color: string, flip = false) {
  const fish = `<path d="M-74 0Q-42 -39 12 -25Q44 -17 63 0Q44 17 12 25Q-42 39 -74 0L-108 -35L-94 0L-108 35Z" fill="${color}" stroke="${p.ink}" stroke-width="10"/>` +
    dot(26, -7, 5, p.paper) + dot(27, -7, 2, p.pupil)
  return `<g transform="translate(${x} ${y}) scale(${flip ? -scale : scale}) rotate(18)">${fish}</g>`
}

function fallingStone(x: number, y: number, scale: number, color: string) {
  return `<path d="M${x - 36 * scale} ${y - 28 * scale}Q${x - 7 * scale} ${y - 53 * scale} ${x + 35 * scale} ${y - 18 * scale}Q${x + 50 * scale} ${y + 16 * scale} ${x + 10 * scale} ${y + 39 * scale}Q${x - 26 * scale} ${y + 42 * scale} ${x - 36 * scale} ${y - 28 * scale}Z" fill="${color}" stroke="${p.ink}" stroke-width="${10 * scale}"/>`
}

function cannonball(act: Act) {
  let s = sceneBase(act, 520)
  s += portrait('broadbill', act, 1195, 392, 620, 360, true, -14)
  s += portrait('rockfish', act, 710, 355, 390, 250, false, 42)
  s += stroke('M170 602Q421 526 579 420Q662 367 702 288', p.wine, 88)
  s += stroke('M170 602Q421 526 579 420Q662 367 702 288', p.rose, 57)
  s += dot(742, 262, 22, p.heat) + dot(742, 262, 9, p.foam)
  s += path('M730 270L675 186L751 235L817 154L782 267L890 242L799 292L863 368L774 318L690 369L735 301L632 308Z', p.heat, p.ink, 8)
  s += oval(1203, 508, 215, 48, p.heat, .48) + oval(1203, 508, 106, 21, p.foam, .7)
  return s + bubble(1011, 186, 18, p.heat) + bubble(1060, 154, 9, p.foam)
}

function bonesRise(act: Act) {
  let s = sceneBase(act, 530)
  s += oval(800, 644, 620, 45, p.plum, .52)
  // A whole whale skeleton, broad enough to read when the card is tiny.
  s += path('M430 480Q488 302 701 271Q921 239 1166 363Q1261 410 1215 507Q1090 551 899 515Q672 560 430 480Z', p.paper, p.ink, 11)
  s += path('M1110 359Q1227 315 1313 373L1263 436L1179 433Z', p.paper, p.ink, 11)
  s += oval(1264, 382, 12, 12, p.pupil) + path('M1267 419Q1290 440 1315 418', 'none', p.ink, 9)
  for (let i = 0; i < 7; i++) {
    const x = 532 + i * 88
    s += stroke(`M${x} 338Q${x - 18} 464 ${x + 47} 518`, i % 2 ? p.drift : p.lilac, 13)
    s += stroke(`M${x + 15} 343Q${x + 8} 459 ${x + 73} 515`, p.paper, 7)
  }
  s += stroke('M474 430Q765 594 1104 456', p.drift, 17)
  s += path('M475 445L389 503L470 489L421 559L526 484Z', p.paper, p.ink, 10)
  s += stroke('M291 550Q454 490 546 430', p.wine, 54) + stroke('M291 550Q454 490 546 430', p.pink, 28)
  return s + bubble(1121, 186, 14, p.drift) + bubble(1184, 150, 7, p.paper)
}

function undertow(act: Act) {
  let s = sceneBase(act, 470)
  s += gradient('undertowGlow', [p.glow + '00', p.glow + '95', p.foam + '00'], true)
  s += oval(772, 339, 470, 340, 'url(#undertowGlow)', .65)
  s += portrait('vent_octopus', act, 720, 408, 520, 430, false, -8)
  s += portrait('grenadier', act, 1130, 305, 415, 245, true, 19)
  s += stroke('M250 225Q511 184 707 324T1089 512', p.drift, 52)
  s += stroke('M250 225Q511 184 707 324T1089 512', p.paper, 18)
  s += stroke('M145 365Q438 322 626 470T1062 630', p.drift, 32)
  s += stroke('M145 365Q438 322 626 470T1062 630', p.glow, 10)
  s += stroke('M117 640Q432 540 608 601T1024 750', p.drift, 26)
  s += dot(1160, 302, 18, p.glow) + dot(1160, 302, 7, p.foam)
  return s + bubble(401, 153, 12, p.drift) + bubble(472, 120, 7, p.foam)
}

function falseBottom(act: Act) {
  let s = sceneBase(act, 540)
  s += path('M0 550Q273 508 520 553T1011 548T1600 537V800H0Z', p.deep)
  s += stroke('M0 551Q273 508 520 553T1011 548T1600 537', p.glow, 18)
  const fish = '<path id="falseFish" d="M-44 0Q-17 -25 18 -15Q37 -9 50 0Q37 9 18 15Q-17 25 -44 0L-67 -24L-60 0L-67 24Z" fill="' + p.glow + '" stroke="' + p.ink + '" stroke-width="7"/>'
  s += `<defs>${fish}</defs>`
  for (const [x, y, k, r] of [[175, 534, .85, -8], [330, 552, .66, 7], [494, 531, .92, -5], [668, 555, .72, 8], [843, 530, .86, -7], [1034, 552, .7, 9], [1217, 528, .92, -5], [1400, 550, .75, 5]] as const) {
    s += `<use href="#falseFish" transform="translate(${x} ${y}) scale(${k}) rotate(${r})"/>`
  }
  s += portrait('lanternfish', act, 801, 314, 310, 230, false, -13)
  s += path('M799 0L690 496H905Z', p.glow + '32', p.glow + '66', 4)
  s += path('M801 55L753 496H847Z', p.paper + '3d')
  s += portrait('blue_shark', act, 1126, 249, 680, 340, true, -11)
  return s + bubble(306, 273, 10, p.glow) + bubble(382, 230, 5, p.paper)
}

function downTheyGo(act: Act) {
  let s = sceneBase(act, 445)
  s += oval(836, 695, 575, 64, p.wine, .5)
  s += portrait('vent_octopus', act, 787, 258, 470, 340, false, 10)
  s += stroke('M576 352Q696 440 663 584', p.wine, 39) + stroke('M576 352Q696 440 663 584', p.pink, 19)
  s += stroke('M997 350Q903 462 991 607', p.wine, 39) + stroke('M997 350Q903 462 991 607', p.pink, 19)
  s += fallingFish(460, 385, .65, p.drift, true) + fallingFish(688, 570, .52, p.cream) + fallingFish(1092, 445, .7, p.leaf, true)
  s += fallingStone(548, 669, .7, p.heat) + fallingStone(823, 730, .58, p.lemon) + fallingStone(1106, 675, .65, p.heat)
  s += `<g transform="translate(365 235) rotate(-16)"><rect x="-42" y="-59" width="84" height="118" rx="12" fill="${p.paper}" stroke="${p.ink}" stroke-width="9"/><path d="M-22 -31H22M-22 -16H22" stroke="${p.drift}" stroke-width="7" stroke-linecap="round"/><circle cy="21" r="15" fill="${p.glow}" stroke="${p.ink}" stroke-width="6"/></g>`
  s += `<g transform="translate(1245 263) rotate(15)"><rect x="-42" y="-59" width="84" height="118" rx="12" fill="${p.paper}" stroke="${p.ink}" stroke-width="9"/><path d="M-22 -31H22M-22 -16H22" stroke="${p.drift}" stroke-width="7" stroke-linecap="round"/><circle cy="21" r="15" fill="${p.glow}" stroke="${p.ink}" stroke-width="6"/></g>`
  s += path('M440 762Q472 654 526 646Q575 654 589 762Z', p.wine, p.ink, 9)
  s += path('M1020 762Q1054 649 1111 643Q1165 654 1185 762Z', p.wine, p.ink, 9)
  s += dot(512, 675, 13, p.heat) + dot(1082, 674, 13, p.heat)
  return s + bubble(345, 194, 12, p.heat) + bubble(1266, 182, 8, p.foam)
}

function followTheLight(act: Act) {
  let s = sceneBase(act, 500)
  s += gradient('followGlow', [p.glow, p.light + '88', p.light + '00'], true)
  s += oval(811, 304, 340, 280, 'url(#followGlow)', .85)
  s += portrait('flashlight_fish', act, 805, 322, 560, 320, false, -7)
  const tiny = '<path id="tinyFollower" d="M-22 0Q-7 -12 10 -7L24 0L10 7Q-7 12 -22 0L-34 -13L-29 0L-34 13Z" fill="' + p.paper + '" stroke="' + p.ink + '" stroke-width="5"/>'
  s += `<defs>${tiny}</defs>`
  const school = [[149, 705, .7, 19], [257, 661, .56, 14], [335, 742, .43, 24], [442, 626, .72, 11], [513, 705, .45, 15], [1008, 696, .55, -16], [1102, 620, .72, -18], [1220, 721, .45, -22], [1340, 653, .68, -14], [1460, 736, .42, -20], [205, 219, .42, 35], [349, 161, .6, 28], [1288, 182, .57, -29], [1430, 255, .43, -26]] as const
  for (const [x, y, k, r] of school) s += `<use href="#tinyFollower" transform="translate(${x} ${y}) scale(${k}) rotate(${r})" opacity=".86"/>`
  s += stroke('M102 735Q387 450 590 389', p.glow, 13) + stroke('M1502 730Q1191 450 1033 389', p.glow, 13)
  return s + bubble(600, 153, 12, p.glow) + bubble(1027, 154, 9, p.paper)
}

function scraps(act: Act) {
  let s = sceneBase(act, 500)
  s += portrait('gulper', act, 812, 584, 850, 410, false, 3)
  s += portrait('sea_cucumber', act, 1250, 610, 390, 230, true, -12)
  s += path('M0 0L160 0L445 520L370 520Z', p.paper + '20')
  s += path('M505 0L613 0L703 457L643 457Z', p.paper + '2c')
  s += path('M1122 0L1226 0L1114 452L1064 452Z', p.paper + '27')
  s += fallingStone(514, 324, .65, p.cream) + fallingStone(775, 207, .46, p.pearl) + fallingStone(1078, 350, .72, p.cream)
  s += dot(511, 308, 6, p.foam) + dot(1074, 331, 7, p.foam)
  s += stroke('M656 737Q813 671 970 733', p.dusk, 15)
  return s + bubble(298, 227, 9, p.paper) + bubble(1336, 194, 13, p.cream)
}

export const scenes: Record<string, (act: Act) => string> = {
  cannonball,
  the_bones_rise: bonesRise,
  undertow,
  false_bottom: falseBottom,
  down_they_go: downTheyGo,
  follow_the_light: followTheLight,
  scraps,
}

const relicNacre = (tint: string) => gradient('thingNacre', [p.foam, tint, p.dusk, p.plum], true)
const thingBody = (d: string, tint: string, width = 3) => path(d, 'url(#thingNacre)', p.ink, width)
const thingRidge = (d: string, color = p.paper, width = 2.5) => stroke(d, color, width)
const rust = p.dusk
const crust = (x: number, y: number, r: number, color = p.deep) => oval(x, y, r, r * .72, color, .82)

function shipsBell() {
  let s = relicNacre(p.cream)
  s += thingBody('M-22 -20H22L18 15Q15 32 0 35Q-15 32 -18 15Z', p.cream)
  s += path('M-22 -20Q0 -29 22 -20L18 -12Q0 -18 -18 -12Z', rust, p.ink, 3)
  s += thingBody('M-8 -28Q-7 -40 0 -42Q7 -40 8 -28Z', p.cream, 3)
  s += oval(0, 20, 20, 7, p.ink) + oval(0, 18, 13, 4, p.heat)
  s += thingRidge('M-10 -6Q0 0 10 -6M-13 7Q0 13 13 7', rust, 3)
  s += crust(-17, -4, 4) + crust(16, 2, 3) + crust(10, 17, 3)
  return s + dot(-4, -31, 2, p.foam)
}

function kettle() {
  let s = relicNacre(p.heat)
  s += thingBody('M-27 -14Q-32 10 -20 25Q0 38 20 25Q32 9 27 -14Q0 -29 -27 -14Z', p.heat)
  s += thingBody('M-18 -13Q-16 -34 1 -34Q17 -33 18 -13Q0 -21 -18 -13Z', p.heat)
  s += thingBody('M-5 -34V-42H8V-34Z', p.heat)
  s += thingBody('M25 -5Q45 -11 48 1Q43 9 26 9Z', p.heat, 3)
  s += thingRidge('M-21 4Q0 14 20 4M-12 21Q0 27 12 21', p.cream, 3)
  s += crust(-23, 2, 4) + crust(21, 17, 3) + crust(33, -2, 3)
  return s + bubble(40, -23, 5, p.foam, .8)
}

function squidPen() {
  let s = relicNacre(p.plum)
  s += thingBody('M-8 -39L8 -39L7 16Q6 29 0 41Q-7 29 -7 16Z', p.plum)
  s += path('M-6 -30L6 -30L6 13Q2 20 0 27Q-4 18 -5 13Z', p.deep, p.ink, 2)
  s += thingRidge('M-4 -25L4 -17M-4 -12L4 -4M-4 2L4 10', p.rose, 2)
  s += path('M-13 36Q0 27 13 36Q0 50 -13 36Z', p.ink) + oval(0, 37, 5, 3, p.plum)
  s += crust(-10, -21, 3) + crust(8, 15, 3)
  return s + dot(7, -34, 2, p.foam)
}

function musicBox() {
  let s = relicNacre(p.drift)
  s += thingBody('M-31 -8Q-31 -25 -18 -26H24Q32 -24 31 -8V27Q28 34 18 35H-24Q-32 32 -31 27Z', p.drift)
  s += path('M-28 -10Q-17 -31 0 -38Q20 -31 29 -10Q2 -18 -28 -10Z', p.plum, p.ink, 3)
  s += path('M-18 5Q-1 -4 18 5V24Q0 31 -18 24Z', p.deep, p.ink, 2)
  s += thingRidge('M-13 12H13M-13 18H13M-8 7V24M0 6V27M8 7V24', p.glow, 2)
  s += crust(-23, 21, 3) + crust(24, -1, 3)
  return s + dot(16, -21, 2.5, p.foam)
}

function mermaidsPurse() {
  let s = relicNacre(p.rose)
  s += thingBody('M-26 -29Q0 -45 26 -29L31 25Q15 42 0 47Q-15 42 -31 25Z', p.rose)
  s += thingRidge('M-22 -27Q0 -15 22 -27M-26 18Q0 30 26 18M-13 -34L-10 36M13 -34L10 36', p.cream, 3)
  s += path('M-26 -28Q-42 -38 -43 -20Q-39 -11 -29 -12M26 -28Q42 -38 43 -20Q39 -11 29 -12', p.rose, p.ink, 3)
  s += crust(-20, 1, 4) + crust(19, 10, 3) + crust(0, 37, 3)
  return s + dot(-4, -29, 2, p.foam)
}

function messageInBottle() {
  let s = relicNacre(p.glass)
  s += thingBody('M-12 -38H12V-23Q28 -14 27 10V29Q24 39 0 40Q-24 39 -27 29V10Q-28 -14 -12 -23Z', p.glass)
  s += thingBody('M-9 -39L-11 -48H11L9 -39Z', p.glass, 3)
  s += oval(0, -47, 12, 3, p.ink) + oval(0, -47, 9, 2, p.cream)
  s += path('M-16 8Q0 0 16 8V28Q0 35 -16 28Z', p.deep, p.ink, 2)
  s += path('M-8 16Q0 8 9 15L5 25Q-3 30 -10 23Z', p.cream, p.ink, 2)
  s += thingRidge('M-20 2Q0 10 20 2', p.foam, 2)
  s += crust(-22, 15, 3) + crust(22, -2, 3)
  return s + dot(11, -31, 2, p.foam)
}

function manganeseHeart() {
  let s = relicNacre(p.drift)
  s += thingBody('M0 39Q-12 30 -31 9Q-47 -13 -28 -30Q-12 -44 0 -27Q12 -44 28 -30Q47 -13 31 9Q12 30 0 39Z', p.dusk, 4)
  s += path('M0 -22L-8 -8L-18 -3L-10 6L-16 20L0 14L15 21L9 5L19 -3L8 -8Z', p.deep, p.ink, 3)
  s += thingRidge('M-3 -18L-4 31M-22 -20L-11 -12M21 -20L10 -11M-28 3L-16 7M27 4L15 8', p.leaf, 3)
  s += oval(0, -1, 7, 9, p.heat) + dot(0, -3, 3, p.foam)
  s += crust(-27, -12, 4) + crust(27, 16, 3) + crust(-8, 29, 3)
  return s
}

const centered = (draw: () => string) => () => `<g transform="translate(50 50)">${draw()}</g>`

export const things: Record<string, () => string> = {
  ships_bell: centered(shipsBell),
  kettle: centered(kettle),
  squid_pen: centered(squidPen),
  music_box: centered(musicBox),
  mermaids_purse: centered(mermaidsPurse),
  message_in_a_bottle: centered(messageInBottle),
  manganese_heart: centered(manganeseHeart),
}
