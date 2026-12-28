import { p } from './palette.ts'

const fill = (d: string, ink = 'currentColor') =>
  `<path fill="${ink}" fill-rule="evenodd" d="${d}"/>`
const line = (d: string, weight = 2.8, ink = 'currentColor') =>
  `<path fill="none" stroke="${ink}" stroke-width="${weight}" ` +
  `stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`

function bead(x: number, y: number, r: number) {
  return `M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 -${2*r} 0Z`
}

/**
 * Her mana is pearls: a whole one of its colour is one mana, so two side by side are two, and two colours are both. A
 * stranger (2026-12-24) read two signs on one dark tile as "either", and Drift's twice as once. A rim of ink keeps the
 * three apart from the water and from paper, and each has its sign in ink, for who does not see colours.
 */
const SKIN = { glow: p.leaf, drift: p.drift, heat: p.heat } as const
const SIGN = {
  glow: line(bead(12, 12, 5.7), 2.5, p.ink) + fill(bead(12, 12, 2.1), p.ink),
  drift: line('M9.6 5L7.8 8.6M17.4 6L15.2 10.4M12.2 14.2L10.4 17.8', 1.9, p.ink) + fill(bead(7.7, 9.6, 2.4) + bead(15, 11.8, 3.2) + bead(10.2, 18.3, 1.9), p.ink),
  heat: fill('M4.8 19.4Q8.4 16.6 9 13.4H15Q15.6 16.6 19.2 19.4Q12 23.6 4.8 19.4Z', p.ink) + line('M7 6.8Q9.4 5.2 12 6.8T17 6.8M8.2 10.4Q10 9.2 12 10.4T15.8 10.4', 1.9, p.ink),
} as const
type Shade = keyof typeof SKIN
const rim = fill(bead(12, 12, 12), p.ink), glint = line('M3.9 9.6Q5.2 5.6 8.8 4', 1.7, p.foam)
const coloured = (c: Shade) => rim + fill(bead(12, 12, 10.8), SKIN[c]) + SIGN[c] + glint
/** One pearl parted between its colours, each with a part and its sign there: it pays for one of them, never for both. */
function parted(...all: readonly Shade[]) {
  const r = 10.8, each = 360 / all.length, from = all.length === 2 ? 135 : -90
  const on = (deg: number, far: number) => [12 + far * Math.cos(deg * Math.PI / 180), 12 + far * Math.sin(deg * Math.PI / 180)].map(v => Math.round(v * 100) / 100)
  const [far, k] = all.length === 2 ? [5, .56] : [5.9, .44]
  return rim + all.map((c, i) => {
    const a = from + i * each, [mx, my] = on(a + each / 2, far)
    return fill(`M12 12L${on(a, r).join(' ')}A${r} ${r} 0 0 1 ${on(a + each, r).join(' ')}Z`, SKIN[c]) +
      `<g transform="translate(${mx! - 12 * k} ${my! - 12 * k}) scale(${k})">${SIGN[c]}</g>`
  }).join('') + line(all.map((_, i) => `M12 12L${on(from + i * each, r).join(' ')}`).join(''), 1.7, p.ink)
}

const pearl = fill(bead(12, 12, 9.5) + 'M6 12Q6 6 13 6Q8 9 9 12Z')
const claw = fill('M1 21Q5 5 22 2Q13 9 10 21L7 16ZM13 22Q16 13 23 10L20 21Z')
const guard = fill('M12 1L22 6Q22 18 12 23Q2 18 2 6ZM12 5L6 8Q6 15 12 19Z')
const cloud = fill('M1 19Q6 19 6 14A5 5 0 0 1 8 5A6 6 0 0 1 19 8C26 10 22 20 16 18Q13 21 10 18Q6 22 1 19')
const fish = fill('M2 6L8 10Q16 2 23 12Q16 22 8 14L2 18Z' + bead(17, 11, 1.5))
// Tapped, for a creature of either side: its light low, never a turned card or an arrow, which are Magic's tap symbol
// (docs/yard/pelagic/style/packet-lime-mat.md, owned-11). The figure on the stage leans over.
const low = fill('M2 13Q12 20 22 13Q20 22 12 22Q4 22 2 13Z' + bead(12, 10, 3))
const fight = fill('M1 8Q12 8 11 16Q2 18 1 8ZM23 8Q12 8 13 16Q22 18 23 8Z' +
  bead(7, 13, 1.5) + bead(17, 13, 1.5))
// Dark: a light, put out. A question stood for it, and that is the map's unknown stop (2026-12-23).
const dark = line('M8.6 16.4C8.6 13 4.6 12.4 4.6 8A7.4 7.4 0 0 1 19.4 8C19.4 12.4 15.4 13 15.4 16.4Z', 2.3) + line('M9.6 20H14.4M10.8 23H13.2', 2.2) + line('M2 2.6L22 21', 2.6)
// What cannot be known is a question, not a crossed eye: that is one that will die (Pelagic's screen, 2026-12-22: "90 → 90"
// with a small crossed eye read as nothing happens).
const hidden = line('M6 8.5C6 .5 18.5 .5 18.5 8Q18.5 12 12.2 15', 4.2) + fill(bead(12, 21.2, 2.7))
// The hunter's stages are one fin in the water, by what it does: it goes round, it comes straight, it comes from everywhere.
const fin = (x: number, foot: number, k: number) =>
  `M${x-6*k} ${foot}Q${x-2.5*k} ${foot-4*k} ${x-1.5*k} ${foot-11*k}Q${x+6*k} ${foot-9*k} ${x+7*k} ${foot}Z`
const tendril = line('M2 19C20 22 26 4 15 4C7 4 8 13 13 11', 3.6)

const r1 = (n: number) => Math.round(n * 10) / 10
/** A fish that swims to the right, as hers do at a hunter: a small one with its tail at (x, y), and a big one. */
const small = (x: number, y: number, k = 1) => {
  const at = (dx: number, dy: number) => `${r1(x + dx * k)} ${r1(y + dy * k)}`
  return `M${at(0, -3.4)}L${at(2.8, -1)}Q${at(6.4, -4.2)} ${at(10, 0)}Q${at(6.4, 4.2)} ${at(2.8, 1)}L${at(0, 3.4)}Z`
}
const large = 'M1 2.6L6 6.6Q12.6 -.6 20.6 8.6Q12.6 17.6 6 10.6L1 14.6Q3.2 8.6 1 2.6Z' + bead(15.4, 7.2, 1.4)
const faint = (d: string) => `<g opacity=".42">${fill(d)}</g>`

export const marks = {
  glow: coloured('glow'),
  drift: coloured('drift'),
  heat: coloured('heat'),
  'glow-drift': parted('glow', 'drift'),
  'glow-heat': parted('glow', 'heat'),
  'drift-heat': parted('drift', 'heat'),
  'any-colour': parted('glow', 'drift', 'heat'),
  generic: pearl,
  // A card's rarity is a star, never the cost's pearl (LN2088: one mark a thing; the slice's p1 fixer, 2026-12-20).
  rarity: fill('M12 1L15 9L23 12L15 15L12 23L9 15L1 12L9 9Z'),
  source: line('M3 7Q12 11 21 7L19 19Q12 23 5 19Z') + fill(bead(12, 4, 2.5)),
  // An arm of hers, curled (the owner, 2026-12-23: her health is her arms, and no heart is on her).
  health: line('M4.4 22C2.6 12 4 4.4 12.4 3.9', 6.6) + line('M12.4 3.9C20 3.6 22.2 9.6 19.6 14', 5.2) + line('M19.6 14C17 18 10.8 16.6 11.6 12C12.1 9.4 15.2 9.6 15.4 11.6', 3.3),
  catch: fish,
  keepsake: line('M10 3H16M10 3V9L5 13V21H21V13L16 9V3M10 16H16'),
  depth: line('M2 5Q7 2 12 5T22 5M4 10L12 15L20 10M6 17L12 21L18 17'),
  gang: fill('M7 2H17V19H7ZM10 5V16H14V5ZM5 6L0 9L5 22L9 21H5ZM19 6L24 9L19 22L15 21H19Z'),
  map: line('M3 6L9 3L15 6L21 3V18L15 21L9 18L3 21ZM9 3V18M15 6V21', 2.4),
  strike: claw,
  guard,
  toughness: fill('M2 11Q1 5 6 5Q12 -2 18 5Q23 5 22 11L15 21H9ZM7 9L11 18L10 8ZM17 9L13 18L14 8Z'),
  // The round mouth and food that stand on the bottom where hers eat (client/board/skin-paint.ts `sign`): whoever eats has it.
  eat: fill('M8.8 12L15.2 5.4A9 9 0 1 0 15.2 18.6Z' + bead(15.4, 12, 2) + bead(21.4, 12, 2.3)),
  // What a follower does by itself, at once: a bolt, and the bubbles it stirs. No ring round it: a sign in a disc is Magic's.
  act: fill('M13 1L3.5 13.5H10L7.5 23L18.5 9H12Z' + bead(20, 16.5, 2.4) + bead(16, 21, 1.5)),
  // It goes back to her hand: the card with the fish in it.
  rise: line('M7 2H17Q19 2 19 4V20Q19 22 17 22H7Q5 22 5 20V4Q5 2 7 2Z', 2.4) + fill('M12 5Q16.4 9.5 13.4 14L16 18H8L10.6 14Q7.6 9.5 12 5Z'),
  // A card to come, its face still down.
  draws: line('M7 2H17Q19 2 19 4V20Q19 22 17 22H7Q5 22 5 20V4Q5 2 7 2Z', 2.4) + line('M8.4 9.4Q10.2 7.4 12 9.4T15.6 9.4M8.4 14.8Q10.2 12.8 12 14.8T15.6 14.8', 2),
  // A card made better: the card, and the plus its face carries after.
  /** The whorl on END TURN's shell (ui.ts `endTurnShell`): it ends a round. */
  round: line('M12.3 12.8A2 2 0 0 1 16.3 12.8A4.3 4.3 0 0 1 7.7 12.8A6.6 6.6 0 0 1 20.9 12.8A8.9 8.9 0 0 1 3.1 12.8A10.5 10.5 0 0 1 13.6 2.3', 2.7),
  practise: line('M7 2H17Q19 2 19 4V20Q19 22 17 22H7Q5 22 5 20V4Q5 2 7 2Z', 2.4) + fill('M10.6 7H13.4V10.6H17V13.4H13.4V17H10.6V13.4H7V10.6H10.6Z'),
  // A wait is a closed eye (synthesis 3.1), not the pause bars it was (the slice's p1 fixer, 2026-12-20).
  wait: line('M2 11Q12 20 22 11', 3.2) + line('M6 15L4 19M12 17V21M18 15L20 19', 2.4),
  fall: fill(bead(13, 4, 2) + bead(6, 10, 3) + bead(17, 13, 3.5)) + line('M3 18Q11 23 21 19'),
  ink: cloud,
  // A follower that dies if the turn ends now: it sinks to the floor (the preview, synthesis 3.2 step 5).
  dies: line('M12 2V14M6 9L12 15L18 9M3 20Q7 17 12 20T21 20', 2.8),
  call: fill('M2 2L8 7Q17 6 17 15Q9 17 6 10L1 11L4 7Z' + bead(20,20,3)) +
    line('M14 3L19 7',2.5),
  grow: fill('M1 13L12 1L23 13L16 11V22H8V11Z'),
  // An arrow right through a guard. A bar with an arrow over it was read as "6 to the right" (a stranger, 2026-12-23), and a
  // shield cut in two by it as "three lines and an arrow" (another, 2026-12-24): the shield is whole, and paler than what goes through it.
  through: faint('M10 .6L18 4.2Q18.4 17.6 10 23.4Q1.6 17.6 2 4.2Z') + fill('M0 10.1H14.6V5.4L24 12L14.6 18.6V13.9H0Z'),
  tail: fill('M3 23Q3 7 22 1Q12 8 10 14Q16 15 20 21Q12 17 8 18Z'),
  // Up to the top of the water, and the bubbles it lets go on the way.
  air: line('M2 4.6Q7 1 12 4.6T22 4.6', 2.6) + line('M12 22V11M7 15L12 10L17 15', 3) + fill(bead(19.4, 12.6, 2.1) + bead(4.6, 18, 1.7) + bead(18.6, 20, 1.3)),
  // Alive inside: the round window its belly has where one it swallowed looks out. A round mouth with a fish stood for it, and
  // the round mouth is who eats (a stranger, 2026-12-23).
  swallow: line(bead(12, 12, 10.2), 2.5) + fill(small(5.4, 12, 1.3)),
  beckon: tendril,
  gape: fill('M2 3H22L18 12L15 6L12 10L9 6L6 12ZM2 21H22L18 13L14 18L12 14L9 18L6 13Z'),
  hidden,
  dark,
  new: line('M3 16Q12 26 21 16M12 3V10M3 6L6 10M21 6L18 10'),
  tapped: low,
  grown: line('M2 5L7 9Q15 1 22 12Q15 23 7 15L2 19Z',2.6) +
    fill('M8 12Q13 7 17 12Q13 17 8 12'),
  dazzled: line('M12 2V7M12 17V22M2 12H7M17 12H22M5 5L7 7M19 19L17 17M19 5L17 7M5 19L7 17'),
  // A stinger, hooked, and the drop at its point.
  stung: fill('M11 7C10 1 20 -1 22 6C23.6 12.6 17 18 7.4 15.6C13 14.6 16.6 12 15.6 9.4C14.8 7.4 12.6 7.4 11 7Z') + fill('M4.6 14.5Q8.2 19 6.8 21.4A2.8 2.8 0 0 1 2.2 21.2Q1.2 19 4.6 14.5Z'),
  circles: fill(fin(12, 15, 1)) + line('M7 12.4C1 13.6 0 17 4.5 19.2Q12 22.4 19.5 19.2C24 17 23 13.6 18.6 12.6', 2.4),
  hunts: fill(fin(14, 16, 1.25)) + line('M1 20.5H23M1 14H5M2.5 8.5H7', 2.4),
  // Its face in a rage: two slanted eyes over its teeth. Three fins on a line stood here, and a stranger took them for three
  // small heaps (2026-12-23).
  frenzies: fill('M1.2 1.6L10.8 7.4Q10.6 12.6 6.4 12.4Q1.6 12 1.2 1.6ZM22.8 1.6L13.2 7.4Q13.4 12.6 17.6 12.4Q22.4 12 22.8 1.6Z') + line('M2.4 16.4L6 21.6L9.2 16.8L12 21.6L14.8 16.8L18 21.6L21.6 16.4', 2.8),
  // An open eye, where a wait's is shut.
  wakes: line('M1.6 13Q12 1.6 22.4 13Q12 22.6 1.6 13Z', 2.6) + fill(bead(12, 12.4, 4.2)) + line('M5 6L3 3M12 4V1M19 6L21 3', 2.2),
  // What a hunter's own rule is made of (client/board/signs.ts). Her followers, three of them; and of a big one and a small one
  // the one that is meant, the other pale.
  crowd: fill(small(1, 5.4, 1.22) + small(10.4, 12.2, 1.32) + small(1, 19, 1.22)),
  biggest: fill(large) + faint(small(14.6, 19.4)),
  smallest: faint(large) + fill(small(13.4, 18.6, 1.2)),
  // It turns its tail and is off: its back to hers, and its wake.
  away: fill('M9 5.6L12.6 9.6Q17.6 4.4 23.6 11.4Q17.6 18.4 12.6 13.2L9 17.2Q10.8 11.4 9 5.6Z') + line('M1.2 7.4H5.4M2.6 11.4H6.8M1.2 15.4H5.4', 2.4),
  // A hunter's life, as it stands under it.
  life: line('M4.6 7.4H19.4Q22.6 7.4 22.6 12Q22.6 16.6 19.4 16.6H4.6Q1.4 16.6 1.4 12Q1.4 7.4 4.6 7.4Z', 2.4) + fill('M5 10.2H15V13.8H5Q4 12 5 10.2Z'),
  // Bubbles in a ring.
  ring: fill([0, 1, 2, 3, 4, 5, 6, 7].map((i) => bead(r1(12 + 9 * Math.cos((i * Math.PI) / 4)), r1(12 + 9 * Math.sin((i * Math.PI) / 4)), 2.5)).join('')),
  // Its tail goes under last.
  dive: fill('M12 16.4Q11.4 10.4 2 8.4Q4.4 2.4 10.4 5Q12 5.8 12 8.6Q12 5.8 13.6 5Q19.6 2.4 22 8.4Q12.6 10.4 12 16.4Z') + line('M1.6 20Q6.8 15.6 12 20T22.4 20', 2.6),
  // An arm of Mother Holdfast's round something, twice.
  clasp: line('M3 5Q12 12.5 21 5', 4.4) + line('M3 13Q12 20.5 21 13', 4.4) + line('M20 5.6Q23 9 20 12.6', 2.4),
  // Broadbill's sword, broken off, and the lamp over Auntie Glim's jaws.
  sword: fill('M23 1L8.6 18.6L10.6 21.6L6.8 20.4L5.4 23L4 19.6L1 18.4L3.8 16.8L3 13.2L6 15.4Z'),
  lamp: line('M1.6 21Q2 4 12.4 5.4', 2.6) + fill(bead(15.4, 9.6, 4.8)) + line('M15.4 1.4V3M22.8 9.6H21.6M20.6 4.4L19.8 5.2M20.6 14.8L19.8 14', 2),
  // A mana stone, cut and not strung: it lies on the sea bed and gives the colour she chose.
  stones: line('M2.5 14L7.5 5.5L16.5 4.5L21.5 12.5L17.5 20H6.5Z', 2.6) + line('M7.5 5.5L11 12L21 12.5M11 12L6.5 20', 1.8),
  'stop-fight': fight,
  'stop-hard': fight + line('M4 5Q12 -1 20 5M4 19Q12 25 20 19'),
  'stop-unknown': line('M6 8C6 0 19 1 18 8Q18 11 12 14', 3.4) + fill(bead(12, 20, 2.3)),
  'stop-shop': fill('M2 9Q19 -5 22 10Q23 18 15 19L11 22V15Q19 9 3 14Z' + bead(8, 10, 1.7)) +
    line('M4 10L2 4M12 6L8 2M5 17L3 20', 2.2),
  'stop-rest': fill('M1 19L4 8L12 2L20 8L23 19H18Q12 6 6 19Z' + bead(12, 18, 2.6)),
  // The dead whale's fluke, and the stock of her tail under it.
  'stop-whale': fill('M.6 5.4C4.6 3.2 9.6 4.2 12 8.2C14.4 4.2 19.4 3.2 23.4 5.4C22 10.6 18.4 12.6 14.8 13.6C14.9 17 16.2 19.8 18.6 22H5.4C7.8 19.8 9.1 17 9.2 13.6C5.6 12.6 2 10.6 .6 5.4Z'),
  'stop-treasure': line('M3 13Q12 25 21 13L18 20H6Z') + fill(bead(12, 8, 5)),
  'stop-last': fill('M1 13L7 10L13 3L14 9L18 11L23 6L21 13L23 20L17 16L12 17L11 21L8 16Z'),
  left: line('M20 3V21M14 6L5 12L14 18'),
  waits: line('M3 18V6M21 18V6') + fill(bead(9, 12, 2) + bead(15, 12, 2)),
}
export type Mark = keyof typeof marks
/** The one mark of what gives a mana of any of these: a pearl of its colour, or one pearl parted between them. Whole pearls side by side are what a price asks, every one of them (2026-12-24). */
export function eitherOf(colours: readonly Shade[]): Shade | 'glow-drift' | 'glow-heat' | 'drift-heat' | 'any-colour' | 'generic' {
  const [glow, drift, heat] = [colours.includes('glow'), colours.includes('drift'), colours.includes('heat')]
  if (glow && drift) return heat ? 'any-colour' : 'glow-drift'
  if (heat) return glow ? 'glow-heat' : drift ? 'drift-heat' : 'heat'
  return glow ? 'glow' : drift ? 'drift' : 'generic'
}
export const pearlCount = (rarity: string) =>
  rarity === 'rare' || rarity === 'special' ? 3 : rarity === 'uncommon' ? 2 : 1

export function stamp(id: Mark, x: number, y: number, size: number, ink = p.paper) {
  return `<g color="${ink}" transform="translate(${x-size/2} ${y-size/2}) scale(${Math.round(size/24*1000)/1000})">${marks[id]}</g>`
}
