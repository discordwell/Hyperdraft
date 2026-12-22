import { mechCardText, type CardId } from '../../../packages/core/src/index.ts'
import { game } from '../content/index.ts'
import { cardOf, faceAt } from '../mechanics/fall/data.ts'
import { costOf } from '../mechanics/fall/mana.ts'
import { fallTuning } from '../mechanics/fall/tuning.ts'
import { COLOURS, COLOUR_WORD } from '../mechanics/types.ts'
import { pearlCount, stamp, type Mark } from './marks.ts'
import { p, type Act } from './palette.ts'
import { subjects, type Art, type Subject } from './pictures.ts'

export type Mana = 'Glow' | 'Drift' | 'Heat'
export const colours = { Glow: p.leaf, Drift: p.drift, Heat: p.heat }
export const mana: Mana[] = ['Glow', 'Drift', 'Heat']
export const keepsakes = ['bottle', 'shell', 'stone', 'tooth'] as const
export type Item = typeof keepsakes[number]
export const intents = ['strike', 'guard', 'grow', 'call'] as const
type Intent = typeof intents[number]
export const depths: Record<Act, string> = { blue: 'The Blue', sparks: 'The Sparks', bottom: 'The Bottom' }
export function group(x: number, y: number, a: string, k = 1, rot = 0) {
  return `<g transform="translate(${x} ${y}) scale(${k}) rotate(${rot})">${a}</g>`
}
export function text(s: string, x: number, y: number, size: number, col = p.paper, weight = 600, align = 'middle', space = 0) {
  return `<text x="${x}" y="${y}" font-size="${size}" letter-spacing="${space}" text-anchor="${align}" fill="${col}" font-weight="${weight}">${s}</text>`
}
export function shape(d: string, fill: string, stroke = 'none', width = 1) {
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
}
export function dot(x: number, y: number, r: number, col: string) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`
}
export function box(x: number, y: number, w: number, h: number, r: number, fill: string, stroke = 'none', lw = 1) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${lw}"/>`
}
export function svg(w: number, h: number, content: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 ${w} ${h}" style="position:absolute;inset:0;font-family:system-ui,sans-serif" stroke-linecap="round" stroke-linejoin="round">
    <style>
      .card { cursor: pointer }
      .card .details, .card:is(.open,:active,:focus-visible) .picture { display: none }
      .card:is(.open,:active,:focus-visible) .details { display: inline }
    </style>${content}</svg>`
}
export function mark(id: Mark | Mana, x: number, y: number, col: string, k = 1) {
  return stamp(id.toLowerCase() as Mark,x,y,32*k,col)
}
export function item(id: Item, x = 0, y = 0, k = 1) {
  let a = ''
  if (id === 'bottle') {
    a = shape('M-9 -39H9V-21L23 -11Q27 -7 27 0V30Q27 42 15 42H-15Q-27 42 -27 30V0Q-27 -7 -23 -11L-9 -21Z', p.glass, p.ink, 5)
    a += shape('M-21 4Q-10 -4 0 4T21 4V29Q21 36 14 36H-14Q-21 36 -21 30Z', '#377c5e')
    a += box(-8, -48, 16, 15, 3, p.drift, p.ink, 3) + box(-15, -38, 30, 8, 3, p.paper, p.ink, 3)
    a += mark('Glow', 0, 18, p.leaf, .86) + shape('M-18 13V-4L-5 -15', 'none', p.foam, 4) + dot(10, -4, 3, p.foam)
  }
  if (id === 'shell') {
    a = shape('M0 37L-40 2Q-49 -15 -33 -19Q-30 -35 -14 -32Q0 -47 14 -32Q30 -35 33 -19Q49 -15 40 2Z', p.drift, p.ink, 5)
    for (let i = -2; i <= 2; i++)a += shape(`M-3 32L${i * 14} ${Math.abs(i) * 6 - 29}L3 32Z`, p.foam)
    a += shape('M-17 37L-14 24H14L17 37Z', p.opal, p.ink, 3) + dot(0, 28, 8, p.foam)
  }
  if (id === 'stone') {
    a = shape('M-43 7L-25 -25 15 -34 39 -12 43 6 18 31 -19 33Z', p.dusk, p.ink, 5)
    a += shape('M-39 7L-24 -23 13 -31 35 -11 7 -2 -9 16', p.lilac)
    a += shape('M-33 -2L-19 -20 10 -27 -7 -14', p.paper)
    a += shape('M-16 32Q-7 3 35 -15', 'none', p.light, 5)
  }
  if (id === 'tooth') {
    a = shape('M-36 -18Q-31 -47 -15 -38Q0 -32 19 -39Q37 -40 32 -15Q20 -16 18 -4Q16 30 -19 44Q-9 17 -21 -10Z', p.paper, p.ink, 5)
    a += shape('M-30 -21Q-28 -37 -15 -33Q0 -27 19 -34Q31 -35 27 -21Q-1 -13 -30 -21', p.lilac)
    a += shape('M9 -8Q12 21 -13 36Q0 13 -3 -6Z', p.opal)
  }
  return group(x, y, a, k, id === 'shell' ? 14 : -15)
}

export function intent(id: Intent, n: number, x: number, y: number) {
  const col = id === 'guard' ? p.drift : id === 'strike' ? p.paper : id === 'call' ? p.pink : p.leaf
  return group(x, y, shape('M-32 0Q-32 -17 -15 -17H15Q32 -17 32 0Q32 16 15 16H7L0 23L-7 16H-15Q-32 16 -32 0Z', p.ink, col, 1.6) +
    mark(id, -12, -1, col, .75) + text(String(n), 12, 6, 19, col, 780))
}
export function plate(name: string, health: number, attack: number, claw = false) {
  const len = name.length > 7 ? 85 : 69
  let a = box(-len, -18, 2 * len, 34, 17, p.ink, p.glow, 1.5)
  a += text(name, 11 - len, 4, 14, p.paper, 700, 'start')
  a += mark('health', len - 44, -1, p.pink, .5) + text(String(health), len - 22, 4, 15, p.paper, 760)
  if (attack) {
    a += group(-len - 7, -1, dot(0, 0, 17, p.ink) + mark('strike', -7, 0, p.leaf, .44) +
      text(String(attack), 6, 5, 14, p.paper, 760))
  }
  if (claw) {
    a += group(len, -14, dot(0, 0, 14, p.ink) + dot(0, 0, 12, p.leaf) +
      mark('strike',0,0,p.ink,.6))
  }
  return a
}

export function block(x: number, y: number, endX: number, endY: number) {
  const mx = (x + endX) / 2, my = (y + endY) / 2
  const d = `M${x} ${y} Q${mx} ${my - 34} ${endX} ${endY}`
  return shape(d, 'none', p.ink, 4.5) + shape(d, 'none', p.paper, 2.2) +
    dot(x, y, 3.5, p.paper) + dot(endX, endY, 3.5, p.paper) +
    group(mx, my - 17, dot(0, 0, 15, p.ink) + dot(0, 0, 13, p.paper) + mark('guard', 0, 0, p.ink, .7))
}

/** End turn's whorled shell roundel round (0, 0), radius 57, with no band and no words: the page writes its own. */
export function endTurnShell() {
  let whorl = ''
  for (let i = 0; i <= 100; i++) {
    const a = i * .15, r = 45 * Math.exp((i - 100) * .029)
    whorl += (i ? 'L' : 'M') + r * Math.cos(a) + ' ' + r * Math.sin(a)
  }
  return dot(0, 0, 57, p.ink) + dot(0, 0, 54, p.paper) +
    dot(0, 0, 50, p.ink) + dot(0, 0, 48, p.leaf) +
    shape(whorl, 'none', p.paper, 10) + shape(whorl, 'none', p.ink, 3.5)
}
export function endTurn(x: number, y: number, k = 1) {
  return group(x, y, endTurnShell() + box(-59, 10, 118, 33, 15, p.ink) +
    text('End turn', 0, 33, 19, p.paper, 760), k)
}

export function button(label: string, x: number, y: number, k = 1, bright = true) {
  const col = bright ? p.leaf : p.paper
  return group(x, y, shape('M-86 0Q-74 -29 -44 -29H44Q74 -29 86 0Q74 29 44 29H-44Q-74 29 -86 0', col, p.ink, 3) +
    shape('M-74 0Q-68 -13 -56 -17M74 0Q68 13 56 17', 'none', p.ink, 1.65) + dot(-67, 5, 2, p.ink) + dot(67, -5, 2, p.ink) + text(label, 0, 7, 20, p.ink, 760), k)
}
/** The mana's shell cup round (0, 0), from -76 to 76 across and -54 to 53 down, with no beads and no words. */
export function cup() {
  return shape('M-73 5Q-76 -38 -43 -32Q-25 -53 0 -39Q25 -53 43 -32Q76 -38 73 5Q68 48 0 51Q-68 48 -73 5Z', '#699378', p.ink, 3) +
    shape('M-68 5Q-68 -28 -38 -26Q-25 -42 0 -34Q25 -42 38 -26Q68 -28 68 5Q60 35 0 36Q-60 35 -68 5Z', p.ink, p.glow, 1.5)
}
export function bank(x: number, y: number, k = 1, available: Mana[] = ['Glow', 'Glow', 'Drift', 'Heat']) {
  let a = cup()
  a += text('Mana', -15, -6, 16, p.paper, 650) + text(String(available.length), 26, -4, 30, p.leaf, 800)
  available.forEach((s, i) => {
    const x = (i - (available.length - 1) / 2) * Math.min(28, 116 / available.length)
    const color = colours[s]
    const bead = dot(0,0,13,color+'32') + mark(s,0,0,p.ink,.71)
    a += group(x, 20 - x * x * .003, bead, Math.min(1, 5 / available.length))
  })
  return group(x, y, a + shape('M-57 30 Q0 59 57 30', 'none', p.glow, 2), k)
}
export function sources(x: number, y: number, k = 1) {
  let a = box(-41, -43, 82, 22, 11, p.ink) + text('Sources', 0, -27, 14, p.paper, 660)
  const list: Mana[] = ['Glow', 'Glow', 'Drift', 'Heat', 'Glow']
  list.forEach((s, i) => {
    const x = i * 34 - 68, used = i === 4
    const colour = used ? '#87ab85' : colours[s]
    a += group(x, 0, shape('M0 -18Q15 -15 15 0Q15 14 0 18Q-15 14 -15 0Q-15 -15 0 -18', p.ink, colour, 2) +
      mark(s, 0, used ? 4 : 0, colour, used ? .59 : .79))
  })
  return group(x, y, a, k)
}

function printed(id: Subject, tier: number) {
  const def = game.content.cards[id as CardId]!
  const fc = cardOf(game,def.id)!
  const cost = costOf(fc,tier,fallTuning(game))
  const pips = COLOURS.flatMap(c => Array.from({ length: cost.pips[c] ?? 0 }, () => c))
  const words = mechCardText(game,def,tier) ?? ''
  const rules: string[] = []
  for (const word of words.split(' ')) {
    const last = rules.at(-1)
    if (last && last.length + word.length < 16) rules[rules.length-1] += ' ' + word
    else rules.push(word)
  }
  return { id, tier, name: def.name, pips, generic: cost.generic, rules,
    rare: pearlCount(def.rarity), body: faceAt(game,fc,tier).body }
}

const deck = subjects.map(id => [printed(id,0),printed(id,1)] as const)
export const example = (index: number, practised: boolean) => deck[index]![practised ? 1 : 0]

function pearls(n: number, y: number) {
  return Array.from({ length: n }, (_, i) =>
    stamp('rarity',(i-(n-1)/2)*10,y,i===1 && n===3 ? 12 : 10)).join('')
}

export function card(c: ReturnType<typeof printed>, x: number, y: number, k: number,
  serial: number, artURL: Art, open = false, trim = 0) {
  const col = c.pips.length ? colours[COLOUR_WORD[c.pips[0]!] as Mana] : p.paper
  const clip = 'window' + serial
  let a = shape(`M-76 ${trim-64}q0 -37 40 -39l19 -2q17 -17 34 0l19 2q40 2 40 39` +
    'V87Q76 106 55 106H-55Q-76 106 -76 87Z', p.ink, col, 3)
  a += pearls(c.rare, trim-103)
  const art = `M-67 ${trim-60}q1 -35 40 -35h54q40 0 40 39V7Q67 29 0 29Q-67 29 -67 7Z`
  const url = artURL(c.id)
  a += `<clipPath id="${clip}"><path d="${art}"/></clipPath>`
  a += `<g class="picture"><image x="-67" y="${trim-95}" width="134" height="${124-trim}"
    preserveAspectRatio="xMidYMid slice" href="${url}" clip-path="url(#${clip})"/>` +
    shape(art, 'none', col, 1.65) + '</g>'
  let detail = box(-66,trim-94,132,124-trim,24,p.paper)
  detail += text(c.body ? 'Follower' : 'Trick',10,trim-73,13,p.ink,760)
  const pitch = Math.min(16,(87-trim)/c.rules.length)
  c.rules.forEach((rule,i) => {
    detail += text(rule,10,trim-58+(i+.4)*pitch,Math.min(11,pitch*.88),p.ink,560)
  })
  a += '<g class="details">' + detail + '</g>'
  let cy = trim-68
  if (c.generic) {
    a += box(-79,cy-13,37,26,8,p.ink) + stamp('generic',-69,cy,16) +
      text(String(c.generic),-53,cy+6,16)
    cy += 27
  }
  for (const pip of c.pips) {
    a += stamp(pip,-61,cy,25)
    cy += 26
  }
  a += text(c.name+(c.tier ? ' +' : ''),0,c.body ? 57 : 72,c.name.length > 9 ? 14 : 16,col,760)
  if (c.body) {
    a += box(-53,74,106,26,13,col)
    a += mark('strike',-36,87,p.ink,.55) + text(String(c.body.power),-18,93,17,p.ink,820)
    a += mark('toughness',12,87,p.ink,.55) + text(String(c.body.toughness),33,93,17,p.ink,820)
  }
  return group(x,y,`<g class="card${open ? ' open' : ''}" tabindex="0" role="button">${a}</g>`,k)
}

export function header(w: number, act: Act) {
  const cap = shape('M-300 0H441Q424 57 381 57H-300Z', p.ink)
  const side = group(w, 0, shape('M300 0H-288Q-274 57 -224 57H300Z', p.ink) + text(depths[act], -189, 34, 18, p.paper, 710) +
    shape('M-111 13V40', 'none', '#60856a', 1.4) + text('The Gang', -60, 34, 15, p.leaf, 720))
  return cap + mark('health', 30, 27, p.pink, .83) + text('26', 60, 33, 20, p.paper, 750) +
    text('Catch', 120, 32, 15) + text('42', 168, 33, 19, p.leaf, 770) + text('Keepsakes', 248, 32, 15) + item('bottle', 321, 27, .43) + item('shell', 365, 27, .45) + side
}
export function sheet(artURL: Art) {
  let a = box(0, 0, 1440, 900, 0, '#315946')
  a += text('Pelagic', 62, 73, 45, p.paper, 740, 'start') + text('The Gang', 1375, 68, 23, p.leaf, 630, 'end')
  deck.forEach(([plain,practised], i) => {
    a += card(plain,152+i*227,214,.86,i,artURL)
    a += card(practised,152+i*227,414,.86,i+deck.length,artURL,true)
  })
  mana.forEach((s, i) => {
    a += mark(s, 94 + i * 182, 555, colours[s], 1.6) + text(s, 130 + i * 182, 563, 22, p.paper, 660, 'start')
  })
  intents.forEach((s, i) => { a += intent(s, 3 + i, 701 + i * 193, 538) + text(s, 701 + i * 193, 587, 17) })
  a += shape('M62 600H1378M62 105H1378', 'none', '#80a673', 1.4)
  a += bank(173, 718, 1.52) + sources(441, 645, 1.44) + endTurn(442, 782, 1.36)
  a += group(711, 668, plate('Whisk', 2, 3, true)) + group(912, 668, plate('Bosun', 5, 2))
  a += block(676, 793, 945, 759)
  keepsakes.forEach((id, i) => { a += item(id, 1110 + i % 2 * 158, 649 + Math.floor(i / 2) * 139, 1.17) })
  return a
}
