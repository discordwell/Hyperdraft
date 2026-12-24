import type { CardId } from '../../../packages/core/src/index.ts'
import { game } from '../content/index.ts'
import { cardOf, faceAt } from '../mechanics/fall/data.ts'
import type { Colour } from '../mechanics/types.ts'
import { stamp } from './marks.ts'
import { hers, p, sequence, type Act } from './palette.ts'
import { animalOf } from './roster.ts'
import { floor, gradient, oval, path, sea } from './sea.ts'
import type { Animal } from './figures.ts'
import { eyeOf, portrait, profile } from './profile.ts'
import { sceneOf } from './scenes/index.ts'
import { shots } from './shots/index.ts'

const depth: Record<Colour,Act> = { glow: 'blue', drift: 'sparks', heat: 'bottom' }
const move = (x: number, y: number, k: number, drawing: string, angle = 0) =>
  `<g transform="translate(${x} ${y}) scale(${k}) rotate(${angle})">${drawing}</g>`

function plume(x: number, y: number, scale: number, high = false) {
  let a = oval(0,-192,523,483,'url(#flare)')
  a += path('M-460 296L-310 209L-171 4Q-2 -82 161 8L244 198L435 296Z',p.dusk,p.plum,18)
  a += path('M-301 252L-165 68L-62 49L-104 256ZM-32 221L50 69L122 74L155 171Z',p.lilac)
  a += oval(0,4,170,35,p.heat)
  for (let i=0;i<(high ? 7 : 4);i++) {
    const w = 69+i*(high ? 31 : 14)
    a += oval(Math.sin(i*3.7)*w*.71,-57-i*68,w,w*.79,i%2 ? p.heat : p.paper,.61)
  }
  return move(x,y,scale,a)
}

function ripples() {
  let a = '<defs><path id="ripple" d="M0 0q280 -79 572 0t531 4t600 -22v93q-303 -73 -599 -11t-552 12t-552 -5Z"/></defs>'
  for (let i=0;i<9;i++) {
    const y = 431+i*45
    a += `<use href="#ripple" y="${y}" fill="${i%2 ? p.core+'62' : p.dusk+'66'}"/>`
  }
  return a
}

// Scraps drift on trails of different lengths. Silt rolls in a low continuous bank.
function fall(n: number, left = 0, right = 1600) {
  const r = sequence(18+n)
  let s = '<defs><g id="scrap"><ellipse rx="139" ry="100"/>' + oval(-32,-30,35,23,p.foam) + '</g></defs>'
  for (let i=0; i<n; i++) {
    const x = Math.round(left+(right-left)*r()), y = Math.round(73+632*r()), k = Math.round(9+26*r())
    s += path(`M${x} ${y}l31 -${k*4}l-15 ${k*4}Z`,p.paper+'84')
    s += `<use href="#scrap" fill="${i%2 ? p.pink : p.cream}" transform="translate(${x} ${y}) scale(${k/100})"/>`
  }
  return s
}

function silt() {
  let a = gradient('mud',[p.cream,p.lilac,p.dusk+'22'],true)
  for (let i=0;i<14;i++) {
    const y = Math.round(403+142*Math.sin(i*1.18))
    a += oval(127*i,y,303,184,'url(#mud)',.86)
  }
  return a + ripples()
}

function flash(x: number, y: number, radius: number) {
  let light = oval(x,y,radius*1.8,radius*1.65,'url(#halo)')
  for (let i=0;i<12;i++) {
    const a = Math.PI*i/6, u = Math.cos(a), v = Math.sin(a)
    const dx = Math.round(u*radius), dy = Math.round(v*radius)
    light += oval(x+dx,y+dy,24,24,p.core)
    light += path(`M${x} ${y}l${dx} ${dy}`,'none',p.core+'96',19)
  }
  return light + oval(x,y,radius*.54,radius*.54,p.foam)
}

function ink(x: number, y: number, scale: number) {
  let cloud = gradient('smoke',['#734477','#482b5a',p.pupil],true)
  const r = sequence(206)
  for (let i=0;i<22;i++) {
    const x = i*38, y = Math.round((r()-.53)*i*25)
    const k = 33+12*i
    cloud += oval(x,y,k*1.12,k,'url(#smoke)',.93)
    cloud += oval(x-24,y-k*1.17,15,15,p.plum)
  }
  return move(x,y,scale,cloud)
}

function jet(act: Act, far: boolean) {
  const trail = far
    ? path('M-81 716Q735 499 1241 309Q810 664 -21 786Z',p.plum) +
      path('M76 764Q806 628 1220 299Q701 595 0 661Z',p.pearl)
    : path('M0 126Q168 378 797 443Q193 517 0 357Z',p.foam) +
      path('M0 517Q218 434 762 458Q199 536 0 648Z',p.heat)
  if (far) return trail + portrait('firefly_squid',act,1187,262,772,376,true,-27) + fall(9,16,588)
  return trail + portrait('pack_squid',act,970,388,1268,572,true,-9)
}

function arm(d: string, id = 'reach') {
  return `<defs><path id="${id}" d="${d}" fill="none"/></defs>` +
    `<use href="#${id}" stroke="${hers.deep}" stroke-width="116"/>` +
    `<use href="#${id}" stroke="${hers.back}" stroke-width="92"/>` +
    `<use href="#${id}" stroke="${hers.ring}" stroke-width="48" stroke-linecap="round" stroke-dasharray="1 66"/>`
}

function curl() {
  let a = oval(800,504,404,236,hers.deep) + oval(806,375,342,316,hers.back)
  a += oval(931,293,75,72,hers.deep) + oval(927,292,62,57,hers.gold) + oval(924,289,56,11,p.pupil)
  a += oval(718,176,98,32,hers.pale,.43)
  a += '<defs><g id="curl">' + arm('M186 110C-68 352 -266 -85 -46 -145C139 -194 174 63 41 47Q-37 35 11 -31') +
    '</g></defs>'
  for (let i=0; i<3; i++) {
    a += move(495+298*i,491+i%2*48,1,'<use href="#curl"/>',i*18)
  }
  return a
}

function surprise(act: Act, grab: boolean) {
  if (grab) {
    return arm('M-41 674Q617 673 788 232T1155 359','far') +
      portrait('pack_squid',act,1004,375,1094,553,true,-18) +
      arm('M-28 732Q1434 765 887 294Q784 222 847 124')
  }
  return portrait('firefly_squid',act,321,546,756,341,false,-23) +
    portrait('blue_shark',act,1452,405,1467,610,true,12) + flash(766,362,316)
}

function floorMeal(act: Act, double: boolean) {
  if (double) {
    return portrait('brittle_star',act,371,528,702,521) +
      portrait('sea_lily',act,1224,431,655,675) + fall(53)
  }
  return fall(16,319,1506) + portrait('sea_cucumber',act,632,522,1016,448,false,-7)
}

function nibble(act: Act) {
  const tail = path('M1750 282Q1258 600 836 126Q865 346 1046 449L821 731Q1234 513 1641 694',
    p.whale,p.ink,14)
  return tail + portrait('fry',act,442,462,997,475,false,-13) +
    path('M844 122L925 236L886 74ZM964 370L1127 234L1057 373ZM969 416L1135 445L1063 504Z',p.cream)
}

function change(act: Act) {
  const animal = portrait('maren',act,800,409,1227,742)
  return `<g id="skin">${animal}</g>` +
    '<mask id="shift" style="mask-type:alpha"><use href="#skin"/></mask>' +
    `<path d="M124 0H1000L536 800H124Z" mask="url(#shift)" opacity=".61" fill="${p.glass}"/>` +
    stamp('glow',222,525,175) + stamp('drift',374,208,175) + stamp('heat',1309,369,175)
}

/**
 * What stands for a trick nobody has drawn (scenes/index.ts has the drawn ones): a general picture, by the first of its verbs
 * there is one for (mechanics/fall/verbs/index.ts names them).
 */
const TRICKS: readonly (readonly [verbs: RegExp, picture: (act: Act, line: string) => string])[] = [
  [/\b(?:down|sink|marrow|fuse)\(/, act => fall(14,527,1087) + portrait('fry',act,825,414,872,382,true,219)],
  [/\b(?:hit|strike|fight)\(/, (act,line) => act === 'bottom' ? jet(act,true) : /\b(?:hit|strike)\([a-z]+,\d/.test(line) ? nibble(act)
    : portrait('maren',act,394,383,797,651,false,-24) + ink(566,420,1.09)],
  [/\b(?:fry|hatch|ghostcopy)\((?:1)?\)/, act => oval(815,392,362,367,p.foam,.32) + oval(614,157,72,46,p.paper) +
    portrait('fry',act,842,409,684,513,false,-31)],
  [/\b(?:fry|again_joins|alltricks)\(/, act => '<g id="young">' + portrait('fry',act,496,553,685,302,false,-21) +
    '</g><use href="#young" transform="translate(475 -408) scale(1.19)"/>'],
  [/\bvent_each\(/, act => plume(807,548,1.22,true) + portrait('vent_keeper',act,436,514,776,494,false,-22)],
  [/\b(?:vent|boil)\(/, act => plume(463,435,1.17) + portrait('vent_shrimp',act,1042,352,1030,534,true,16)],
  [/\b(?:lift|lift_many)\(/, act => path('M1560 61Q1341 359 588 369Q1534 652 1627 514Z',p.foam) +
    path('M1616 573Q1250 410 766 439Q1406 613 1532 762Z',p.glow) + portrait('maren',act,561,360,1016,681,false,-40)],
  [/\b(?:raiseup|raise_sunk|regain)\(/, act => floorMeal(act,true)],
  [/\b(?:drop|tally)\(/, act => floorMeal(act,false)],
  [/\b(?:gulp|feast)\(/, act => portrait('gulper',act,476,437,1652,682,false,-4) + fall(13,1052,1503)],
  [/\b(?:pumpall|strike_all)\(/, act => portrait('flashlight_fish',act,712,379,1312,659) + flash(1126,446,198)],
  [/\b(?:growall|wake_all)\(/, () => curl()],
  [/\b(?:sting|numb)\(/, act => surprise(act,true)],
  [/\bdazzle\(/, act => surprise(act,false)],
  [/\bmana\(/, act => change(act)],
  [/\b(?:draw|spend|again)\(/, act => portrait('maren',act,412,407,791,641) +
    arm('M660 518C987 722 914 173 1302 358Q1487 455 1320 598Q1242 654 1163 538')],
]

function trick(rule: readonly string[], act: Act) {
  const lines = rule.join(' ')
  const found = TRICKS.find(([verbs]) => verbs.test(lines))
  return found === undefined ? portrait('maren',act,800,400,990,660) : found[1](act,lines)
}

/** The middle of the drawing that the tallest frame shows (a card of the reward page is 222 by 172): this far to each side of 800. */
const SHOWN = 516

/** Where a follower lies in its picture. One too long for the tallest frame keeps its head there and lets its tail run out. */
function laid(animal: Animal, act: Act) {
  const art = profile(animal,act), width = Math.min(1240,661*art.w/art.h), out = width/2-SHOWN
  const head = eyeOf(animal)?.x ?? .5
  if (out <= 0) return { x: 800, width }
  return Math.abs(head) < .2 ? { x: 800, width: 2*SHOWN } : { x: 800-Math.sign(head)*out, width }
}

export function windowArt(id: string, colours: readonly Colour[]) {
  const drawn = sceneOf(id,colours) ?? shots[id]?.()
  if (drawn !== undefined) return drawn
  const act = depth[colours[0] ?? 'glow']
  const data = cardOf(game,id as CardId)
  const a = sea(act,true) + floor(act,532)
  if (!data) return a + silt()
  if (data.kind === 'follower') {
    const animal = animalOf('follower',id), { x, width } = laid(animal,act)
    return a + oval(x+27,679,440,37,p.plum,.23) + portrait(animal,act,x,380,width,661)
  }
  if (data.kind === 'source') {
    return a + colours.map((c,i) => stamp(c,800-(i-(colours.length-1)/2)*330,395,300)).join('')
  }
  return a + trick(faceAt(data,0).rule,act)
}
