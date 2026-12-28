// lift.js: the hand is the edge of her deck. (The lead, 2026-12-23, letter 32.) Along the whole lower edge of the picture lies her deck, seen a little from above; a card is a lift that has come up through its hatch, and what it is one sees by its outline:
// a ship is a wide platform with the ship on it, what is launched stands nose up in a tube, a gun stands on a square mount, an order is a plate of her bridge with its sign painted on it. The words stand on the wall of the lift. All that can be laid stand at one height, and what cannot stands lower, and in the shadow. (The lead, 2026-12-23, letter 35: "every lift that can be played stands at ONE height, every one that cannot stands low"; a stranger looked for a meaning in the heights and found none.)
import { brief } from './card.js'
import { dots } from './dots.js'
import { foot } from './foot.js'
import { named } from './named.js'
import { tokens } from '../pieces/palette.js'
import CSS from './lift.css?inline'

export const LIFTS = tokens().replace(':root', ':is(.tb-hand,.tb-deck,.tb-lip,.tb-lift,.tb-ghost,.tb-below)') + CSS
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

/** The four outlines, and how large the picture of the thing on it is, in points: across, down, and what of it one sees (../pieces/cards.js `stand`). An order has nothing standing on it, only its sign. */
export const FORMS = {
  ship: { size: [240, 92], how: { up: 32, foot: 0.62, wide: 0.86 } },
  tube: { size: [110, 92], how: { up: 32, tube: true, wide: 0.6 } },
  mount: { size: [186, 88], how: { up: 32, foot: 0.7, wide: 0.92, turns: true } },
  plate: null,
}
/** The sign of an order, painted flat on its plate, 64 by 64: she and hers look to the right, as on the board. (The lead, 2026-12-23: "Full Burn the flame at the stern, Grapple the line and hook.") */
const DART = (x, y, k = 1) => `<path d="M${x} ${y - 9 * k}L${x + 22 * k} ${y}L${x} ${y + 9 * k}L${x + 5 * k} ${y}Z"/>`, ROCKET = (x, y) => `<path d="M${x} ${y - 5}H${x + 17}L${x + 26} ${y}L${x + 17} ${y + 5}H${x}L${x - 5} ${y + 10}V${y - 10}Z"/>`
/** A card with a flight on it, held in the hand: x: its left edge, lean: how far it leans, about the wrist below. */
const HELD = (x, lean) => `<path fill-rule="evenodd" transform="rotate(${lean} ${x < 32 ? 18 : 46} 64)" d="M${x} 22h27v42h-27ZM${x + 2.5} 33L${x + 24.5} 42L${x + 2.5} 51L${x + 7.5} 42Z"/>`
const SIGNS = {
  ahead: '<path d="M62 32L50 18H36V46H50Z"/><path d="M32 18V27L6 22.5ZM32 29V35L0 32ZM32 37V46L6 41.5Z"/>',
  grapple: '<path d="M0 29H26V35H0Z"/><path d="M26 25H34V28C44 27 50 21 50 12L62 18C61 32 50 40 40 40C50 41 58 47 60 58L48 58C46 47 42 40 34 37V39H26Z"/>',
  scramble: `${HELD(3, -8)}${HELD(34, 8)}<path d="M26 0H38V8H47L32 21L17 8H26Z"/>`, // two flights come into the hand, as cards (the lead, 2026-12-24: they left an open hatch, and the card brings them from the deck)
  aboard: '<path d="M60 4H52V60H60ZM52 4H40V11H52ZM52 53H40V60H52Z"/><path d="M4 21L38 32L4 43L12 32Z"/>',
  again: `${DART(4, 32, 1.35)}${DART(31, 32, 1.35)}`,
  rerun: `${ROCKET(10, 18)}${ROCKET(32, 44)}`,
  over: '<path d="M6 60C6 34 18 20 38 19V6L62 26L38 46V33C26 33 19 42 18 60Z"/>',
  seal: '<path d="M4 6H60V15H4ZM8 19H56V27H8ZM8 31H56V39H8ZM8 43H56V51H8ZM4 55H60V61H4Z"/>',
  roll: `<path d="M17 28H27V22H37V28H47L42 39H22Z"/>${[0, 180].map((d) => `<path transform="rotate(${d} 32 32)" d="M4 24A29 29 0 0 1 51 10L56 4L60 25L39 24L44 18A19 19 0 0 0 14 27Z"/>`).join('')}`, // she from ahead, and round she goes
  jettison: '<path d="M22 4H60V22H22L30 13Z"/><path transform="rotate(24 40 38)" d="M24 30H56V34H52V42H56V46H24V42H28V34H24ZM34 34V42H46V34Z" fill-rule="evenodd"/><path transform="rotate(-20 14 48)" d="M2 42L18 40L26 48L16 58L4 54Z"/>', // out of her stern: a cradle, and a plate
  loose: '<path d="M16 21H31V26H56V24H63V40H56V38H31V43H16ZM11 23H14V41H11Z"/><path d="M18 9H34V17H18L13 20V6ZM18 47H34V55H18L13 58V44Z"/><path d="M10 8L0 13L10 18ZM10 46L0 51L10 56Z"/>', // one gun, torn off behind, and an engine at each side
  call: '<path d="M32 44L42 62H22Z"/><path fill-rule="evenodd" d="M25 6H39V38H25ZM28 9V35H36V9Z"/><path fill-rule="evenodd" transform="rotate(-48 32 60)" d="M25 6H39V38H25ZM28 9V35H36V9Z"/><path transform="rotate(48 32 60)" d="M21 2H43V40H21Z"/>', // the three ways he can go, and the one that was named
  hitrun: '<path d="M44 4L48 15L60 12L53 22L63 29L51 31L52 43L44 34L35 41L37 30L26 26L37 21L35 10Z"/><path d="M2 24L30 34L24 38C30 46 40 50 60 48V57C38 60 24 55 16 43L9 46Z"/>', // the blow, and the way that goes on from it
  wait: `<path d="M0 4H11V60H0ZM53 4H64V60H53Z"/><path d="M46 14L16 32L46 50L39 32Z"/>`, // one of his, and it goes neither on nor back: as it is marked on the board (still.js)
  scuttle: '<path d="M2 38H40L52 46L40 54H2Z"/><path d="M26 2L30 14L42 8L37 20L50 22L39 28L44 34H8L14 27L2 22L15 20L11 8L22 14Z"/>', // a hull, and it goes up
  seam: '<path d="M3 8H29L22 24L33 35L25 56H3Z"/><path d="M38 8H61V56H33L42 35L31 24Z"/>', // a side of him, torn from top to bottom
  side: `${[8, 20, 32, 44].map((x) => `<path d="M${x} 14L${x + 4} 1L${x + 8} 14Z"/>`).join('')}<path d="M4 17H50L62 25L50 33H4Z"/><path d="M22 37H42V47H53L32 63L11 47H22Z"/>`, // her far edge burns, and all of her goes to the side
  hold: '<path d="M2 20H18L24 26H42V38H24L18 44H2Z"/><path d="M48 6H56V58H48Z"/>',
  jammed: '<path d="M12 4L32 24L52 4L60 12L40 32L60 52L52 60L32 40L12 60L4 52L24 32L4 12Z"/>',
}
const sign = (id) => (SIGNS[id] ? `<svg class="sign" viewBox="0 0 64 64" preserveAspectRatio="none" aria-hidden="true">${SIGNS[id]}</svg>` : '')
/** One place in the hand with its hatch: `card` is the html of its lift, or nothing: then the hatch is shut. */
export const slot = (form, card = '') => `<div class="slot ${form}${card ? '' : ' shut'}"><i class="hatch"><b></b><b></b></i>${card}</div>`
/** w: its words, as card.js has them. uid: which card. key: its number. why: what a grey one says of itself, once it is looked at. */
export const lift = (id, w, form, { cls = '', uid, key, why = '' }) => slot(form, `<div class="card lift ${form}${cls}" data-uid="${esc(uid)}" data-thing="${esc(w.pic ?? id)}"><i class="pad"></i><i class="thing">${form === 'plate' ? sign(w.pic ?? id) : ''}</i><i class="rim"></i><div class="wall"><header><span>${named(w.name)}</span>${dots(w.cost)}</header><p class="brief">${esc(brief(w) || w.text)}</p><p class="all">${esc(w.text)}</p>${why ? `<strong>${esc(why)}</strong>` : ''}<footer>${foot(w)}<kbd>${key}</kbd></footer></div></div>`)

/** Her deck, w points wide, seen a little from above: what the lifts stand in, and the edge before them. A pale rail far off, blue plates with their seams running away from the eye, a pale beam at the edge, and her side below it with the windows of whoever lives there. One hard light. (The lead, 2026-12-23, letter 38, a stranger: "the cards do not feel part of her") */
export function deck(w, phone) {
  const k = phone ? 0.6 : 1, back = phone ? 20 : 46, lip = 20 * k, rail = phone ? 4 : 8, seams = []; let x = -60 * k, n = 0
  const long = [212, 148, 268, 96, 184, 236, 124, 300, 168]; while (x < w + 60) { const l = long[n % long.length] * k; seams.push([x, l, n]); x += l; n++ }
  const poly = (pts, fill) => `<path d="M${pts.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="${fill}"/>`
  const away = (x, y) => [w / 2 + (x - w / 2) * (1 - 0.045 * (1 - y / back)), y], flat = (a, b, c, d, fill) => poly([away(a, b), away(c, b), away(c, d), away(a, d)], fill) // what lies on it runs together the farther off it is
  const top = seams.map(([x, l, n]) => { const g = 1.2, floor = ['var(--deck)', 'var(--deck-too)', 'var(--deck)'][n % 3], a = x + g, b = x + l - g, m = rail + (back - rail) * 0.42
    return flat(a, 0, b, 1.6, 'var(--her-edge)') + flat(a, 1.6, b, rail, n % 3 === 1 ? 'var(--hers-side)' : 'var(--her)') + flat(a, rail + 1.5, b, back, floor)
      + (n % 4 === 0 ? flat(a, m, b, m + 1.6, 'var(--her-dark)') : '') // two plates, one behind the other
      + (n % 4 === 2 ? flat(a + l * 0.16, rail + 5 * k, a + l * 0.44, back - 8 * k, 'var(--her-dark)') + flat(a + l * 0.16, back - 8 * k, a + l * 0.44, back - 8 * k + 1.4, 'var(--her-edge)') + [0.2, 0.26, 0.32, 0.38].map((u) => flat(a + l * u, rail + 8 * k, a + l * u + 5 * k, back - 11 * k, 'var(--deck-too)')).join('') : '') }).join('') // a grating
  const face = seams.map(([x, l, n]) => { const c = 5 * k, cut = n % 3 === 1; return poly([[x + 1, 5 * k], [x + l - 1, 5 * k], [x + l - 1, lip], [x + 1, lip]], cut ? 'var(--face-too)' : 'var(--face)') + poly([[x + 1, 0], [x + l - 1, 0], [x + l - 1, 5 * k - 1], [x + 1, 5 * k - 1]], cut ? 'var(--hers-too)' : 'var(--her)') + poly([[x + 1, 5 * k - 1], [x + l - 1, 5 * k - 1], [x + l - 1, 5 * k], [x + 1, 5 * k]], 'var(--her-edge)')
    + (n % 2 ? '' : Array.from({ length: Math.floor((l - 40 * k) / (22 * k)) }, (_, i) => poly([[x + (20 + i * 22) * k, 11 * k], [x + (34 + i * 22) * k, 11 * k], [x + (34 + i * 22) * k, 14.5 * k], [x + (20 + i * 22) * k, 14.5 * k]], 'var(--hers-mark)')).join('')) }).join('')
  const svg = (h, in1) => `<svg width="${w}" height="${h.toFixed(1)}" viewBox="0 0 ${w} ${h.toFixed(1)}" aria-hidden="true"><path d="M0 0H${w}V${h}H0Z" fill="var(--her-dark)"/>${in1}</svg>`
  return { back: svg(back, top), edge: svg(lip, face) }
}
