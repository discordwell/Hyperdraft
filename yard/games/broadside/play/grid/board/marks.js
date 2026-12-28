// marks.js: what stands on the map for each kind of stop: small bright pieces of steel in the two colors of the game, all seen from above as on the board. What waits for her is his, iron; where something is to be had is pale. Two tones to a piece, for the sun stands at the upper left, and what is open is lit warm.
// The colors are classes (road.css), and there they are ../pieces/palette.js. A captain is there himself (chart.js); what is drawn of him here is for the last page. Nothing here is at sea (names.md). A part is its own picture (faces.js), in a porthole.
import { PLUS } from './named.js'
const svg = (w, h, inner) => `<svg class="mark" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`
const port = (pic, plus) => `<span class="port" data-pic="${pic}">${plus ? PLUS : ''}</span>`
/** One of the small ones, bow to the left: they come toward her. */
const small = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="dim" d="M-19 0L6 9L13 5V0Z"/><path class="lit" d="M-19 0L6 -9L13 -5V0Z"/></g>`
/** A great one: long, three bays a side. w: how long. */
const great = (w, more = '') => svg(w, 64, `<g class="foe"><path class="dim" d="M2 32H${w - 4}V46H${w - 16}L${w - 20} 51H40L34 46Z"/><path class="lit" d="M2 32L34 18H${w - 16}L${w - 4} 24V32Z"/><path class="open" d="M44 47h9v4h-9zM60 47h9v4h-9zM76 47h9v4h-9z"/>${more}</g>`)
const DRAW = {
  fight: () => svg(64, 64, `<g class="foe">${small(36, 16, 1.05)}${small(23, 33, 1.05)}${small(44, 49, 1.05)}</g>`),
  captain: ({ pic }) => `${great(100)}${pic ? port(pic) : ''}`,
  she: () => `<svg class="mark" viewBox="0 0 100 64" aria-hidden="true"><path class="dim" d="M2 32H98L66 46L60 51H20L16 46H4V32Z"/><path class="lit" d="M4 32V24L16 18H66L98 32Z"/><path class="open" d="M15 47h9v4h-9zM31 47h9v4h-9zM47 47h9v4h-9z"/></svg>`, // she herself, on the flat map over a fight: her bow to the right
  signal: () => svg(64, 64, '<g class="call"><path d="M19 19a18 18 0 0 0 0 26M45 19a18 18 0 0 1 0 26"/><path d="M10 10a31 31 0 0 0 0 44M54 10a31 31 0 0 1 0 44"/></g><path class="lit" d="M32 21L42 32H22Z"/><path class="dim" d="M32 43L42 32H22Z"/>'),
  yard: () => svg(64, 64, '<path class="lit" d="M6 9H58L54 20H10Z"/><path class="dim" d="M10 20H24V54L10 48ZM54 20H40V54L54 48Z"/><path class="shade" d="M26 22H38V46H26Z"/><circle class="haul" cx="32" cy="31" r="5.500"/>'), // its lamp is that of the freighters, for here they are built (the lead, 2026-12-24)
  /** One like her, with her blunt bow the way she goes, broken in two: it has kept this way open before her. (The lead, 2026-12-24.) */
  wreck: ({ pic, plus }) => `${svg(64, 64, '<g transform="rotate(-17 14 36)"><path class="lit" d="M0 36V27L4 23H26L22 29L27 36Z"/><path class="dim" d="M0 36H27L23 42L26 49H4L0 45Z"/><path class="shade" d="M9 49v-6h8v6z"/></g><g transform="rotate(13 46 27)"><path class="lit" d="M32 27L29 20L33 14H50L62 24V27Z"/><path class="dim" d="M32 27H62V30L50 40H33L29 34Z"/><path class="shade" d="M36 40v-6h8v6z"/></g><path class="dim" d="M29 6l6 2-3 5zM36 50l7-2-1 7zM10 12l5 1-3 5z"/>')}${pic ? port(pic, plus) : ''}`,
  quiet: () => svg(64, 64, '<path class="stone" d="M5 40L10 21L26 8L47 9L60 24L55 33L37 25L20 34Z"/><path class="shade" d="M5 40L20 34L37 25L55 33L50 41L35 36L24 45L17 56Z"/>'), // a rock she can lie behind
}
/** Who holds the end of an act, by his id, for an act may have several (the owner, 2026-12-23); one who is not here is a great ship with nothing more: a carrier with its hangar open down the middle, one who sends everything at once, one as large as she is, and one with a claw at each corner and a round mouth. */
const LAST = { carrier: '<path class="open" d="M40 30H92V34H40Z"/>', salvo: '<path class="open" d="M40 23h6v5h-6zM54 23h6v5h-6zM68 23h6v5h-6zM82 23h6v5h-6z"/>', other: '<path class="lit" d="M2 32L22 14L30 20ZM2 32L22 50L30 46Z"/>', fall: '<path class="lit" d="M20 22L4 14L0 24L8 20L18 28ZM20 42L4 50L0 40L8 44L18 36ZM92 20L110 12L114 22L107 18L98 26ZM92 46L110 54L114 44L107 48L98 40Z"/><path class="open" fill-rule="evenodd" d="M24 22A10 10 0 1 1 23.990 22ZM24 27A5 5 0 1 0 24.010 27Z"/>' }
LAST.rake = '<path class="lit" d="M36 0H88V4H36ZM36 7H88V9H36ZM36 0H40V17H36ZM60 4H68V18H60ZM36 60H88V64H36ZM36 55H88V57H36ZM36 47H40V64H36ZM60 48H68V60H60Z"/>' // an arm on each side
LAST.halves = '<path class="shade" d="M78 14H83V54H78Z"/><path class="open" d="M72 24H89V28H72ZM72 38H89V42H72Z"/><path class="lit" d="M94 20H112V26H94ZM94 38H112V44H94Z"/>' // the seam across him, two clamps over it, and his engines
LAST.otherLost = LAST.shuts = LAST.other // the same ship
LAST.onecable = '<path class="open" d="M58 32a8 8 0 1 0 16 0a8 8 0 1 0-16 0zM74 30H104V34H74z"/>' // the drum, and the cable that runs off it
LAST.coldstart = '<path class="open" d="M36 24h10v4H36zM36 36h10v4H36zM60 24h10v4H60zM60 36h10v4H60zM84 24h10v4H84zM84 36h10v4H84z"/>' // six bays, all of them shut
DRAW.end = ({ id }) => great(116, LAST[id])
/** A berth nobody lies in: a hull with nothing in it, dashed. */
export const berth = () => svg(116, 64, '<path class="yet" d="M4 32L16 18H82L114 32V46H16L4 40Z"/>')
/** The ships one can set out in, in her colors and going her way: what this one has, and dashed what the captain has and it has not yet. */
const STARTS = { rake: { has: 'M28 60H80V64H28ZM28 55H80V57H28ZM76 47H80V64H76ZM48 48H56V60H48Z', yet: 'M28 0H80V9H28ZM48 9H56V17H48Z' } }
export const starter = (id) => (STARTS[id] ? svg(116, 64, `<g transform="translate(116 0) scale(-1 1)"><path class="dim" d="M2 32H112V46H100L96 51H40L34 46Z"/><path class="lit" d="M2 32L34 18H100L112 24V32Z"/><path class="open" d="M44 47h9v4h-9zM60 47h9v4h-9zM76 47h9v4h-9z"/></g><path class="lit" d="${STARTS[id].has}"/><path class="yet" d="${STARTS[id].yet}"/>`) : DRAW.she())
/** q: a stop of the map, with `pic` for the part it carries or what lies in it, and `plus` where that is a refitted card (named.js). */
export const mark = (q) => DRAW[q.kind]?.(q) ?? ''
