// marks.js: what stands on the map for each kind of stop: small bright pieces of steel in the two colors of the game, all seen from above as on the board. What waits for her is his, red; where something is to be had is pale. Two tones to a piece, for the sun stands at the upper left, and what is open is lit warm.
// The colors are classes (road.css), and there they are ../pieces/palette.js. A captain is there himself (chart.js); what is drawn of him here is for the last page. Nothing here is at sea (names.md). A part is its own picture (faces.js), in a porthole.
const svg = (w, h, inner) => `<svg class="mark" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`
const port = (pic) => `<span class="port" data-pic="${pic}"></span>`
/** One of the small ones, bow to the left: they come toward her. */
const small = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="dim" d="M-19 0L6 9L13 5V0Z"/><path class="lit" d="M-19 0L6 -9L13 -5V0Z"/></g>`
/** A great one: long, three bays a side. w: how long. */
const great = (w, more = '') => svg(w, 64, `<g class="foe"><path class="dim" d="M2 32H${w - 4}V46H${w - 16}L${w - 20} 51H40L34 46Z"/><path class="lit" d="M2 32L34 18H${w - 16}L${w - 4} 24V32Z"/><path class="open" d="M44 47h9v4h-9zM60 47h9v4h-9zM76 47h9v4h-9z"/>${more}</g>`)
const DRAW = {
  fight: () => svg(64, 64, `<g class="foe">${small(36, 16, 1.05)}${small(23, 33, 1.05)}${small(44, 49, 1.05)}</g>`),
  captain: ({ pic }) => `${great(100)}${pic ? port(pic) : ''}`,
  she: () => `<svg class="mark" viewBox="0 0 100 64" aria-hidden="true"><path class="dim" d="M2 32H98L66 46L60 51H20L16 46H4V32Z"/><path class="lit" d="M4 32V24L16 18H66L98 32Z"/><path class="open" d="M15 47h9v4h-9zM31 47h9v4h-9zM47 47h9v4h-9z"/></svg>`, // she herself, on the flat map over a fight: her bow to the right
  signal: () => svg(64, 64, '<g class="call"><path d="M19 19a18 18 0 0 0 0 26M45 19a18 18 0 0 1 0 26"/><path d="M10 10a31 31 0 0 0 0 44M54 10a31 31 0 0 1 0 44"/></g><path class="lit" d="M32 21L42 32H22Z"/><path class="dim" d="M32 43L42 32H22Z"/>'),
  yard: () => svg(64, 64, '<path class="lit" d="M6 9H58L54 20H10Z"/><path class="dim" d="M10 20H24V54L10 48ZM54 20H40V54L54 48Z"/><path class="open" d="M26 22H38V46H26Z"/>'),
  wreck: ({ pic }) => `${svg(64, 64, '<g transform="rotate(-20 20 38)"><path class="lit" d="M0 38L14 29H27L23 35L30 39Z"/><path class="dim" d="M0 38L30 39L25 47H14Z"/></g><g transform="rotate(16 46 26)"><path class="lit" d="M34 20L40 15H58V25H37Z"/><path class="dim" d="M37 25H58V35H41L45 29Z"/></g><path class="dim" d="M30 9l6 2-3 5zM40 50l7-2-1 7zM10 14l5 1-3 5z"/>')}${pic ? port(pic) : ''}`,
  quiet: () => svg(64, 64, '<path class="stone" d="M5 40L10 21L26 8L47 9L60 24L55 33L37 25L20 34Z"/><path class="shade" d="M5 40L20 34L37 25L55 33L50 41L35 36L24 45L17 56Z"/>'), // a rock she can lie behind
}
/** Who holds the end of an act, by his id, for an act may have several (the owner, 2026-12-23); one who is not here is a great ship with nothing more: a carrier with its hangar open down the middle, one who sends everything at once, one as large as she is, and one with a claw at each corner and a round mouth. */
const LAST = { carrier: '<path class="open" d="M40 30H92V34H40Z"/>', salvo: '<path class="open" d="M40 23h6v5h-6zM54 23h6v5h-6zM68 23h6v5h-6zM82 23h6v5h-6z"/>', other: '<path class="lit" d="M2 32L22 14L30 20ZM2 32L22 50L30 46Z"/>', fall: '<path class="lit" d="M20 22L4 14L0 24L8 20L18 28ZM20 42L4 50L0 40L8 44L18 36ZM92 20L110 12L114 22L107 18L98 26ZM92 46L110 54L114 44L107 48L98 40Z"/><path class="open" fill-rule="evenodd" d="M24 22A10 10 0 1 1 23.990 22ZM24 27A5 5 0 1 0 24.010 27Z"/>' }
LAST.otherLost = LAST.other // the same ship
LAST.onecable = '<path class="open" d="M58 32a8 8 0 1 0 16 0a8 8 0 1 0-16 0zM74 30H104V34H74z"/>' // the drum, and the cable that runs off it
LAST.coldstart = '<path class="open" d="M36 24h10v4H36zM36 36h10v4H36zM60 24h10v4H60zM60 36h10v4H60zM84 24h10v4H84zM84 36h10v4H84z"/>' // six bays, all of them shut
DRAW.end = ({ id }) => great(116, LAST[id])
/** q: a stop of the map, with `pic` for the part it carries or what lies in it. */
export const mark = (q) => DRAW[q.kind]?.(q) ?? ''
