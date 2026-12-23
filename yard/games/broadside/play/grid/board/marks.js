// marks.js: what stands on the chart for each kind of stop. Dark on the white of the ice, all seen from above as on the board; those who come against her in the color of their trade. Nothing here is at sea (names.md). A part is its own picture (faces.js), in a porthole.
const svg = (w, h, inner) => `<svg class="mark" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`
const port = (pic) => `<span class="port" data-pic="${pic}"></span>`
/** A ship from above, bow to the left: they come toward her. */
const boat = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="hull" d="M-17 0L-5 -5H4L8 -8H14V8H8L4 5H-5Z"/><path class="deck" d="M-10 0H11"/></g>`
const DRAW = {
  fight: ({ trade = 0 }) => svg(64, 64, `<g class="foe t${trade}">${boat(35, 17, 1.1)}${boat(21, 35, 1.1)}${boat(43, 50, 1.1)}</g>`),
  captain: ({ pic }) => `${svg(100, 64, '<g class="foe big"><path class="hull" d="M1 32L22 17H34V10H44V17H54V10H64V17H74V10H84V17H97V47H84V54H74V47H64V54H54V47H44V54H34V47H22Z"/><path class="deck" d="M12 32H92M30 25H92M30 39H92"/></g>')}${pic ? port(pic) : ''}`, // a ship like hers, three bays a side
  signal: () => svg(64, 64, '<g class="lamp"><path d="M19 19a18 18 0 0 0 0 26M45 19a18 18 0 0 1 0 26M10 10a31 31 0 0 0 0 44M54 10a31 31 0 0 1 0 44"/><circle cx="32" cy="32" r="8"/></g>'),
  yard: () => svg(64, 64, '<g class="gear"><path d="M5 8H59V24H43V56H21V24H5Z"/><path class="hot" d="M27 30H37V50H27Z"/></g>'),
  wreck: () => svg(64, 64, '<g class="dead"><g transform="rotate(-20 20 38)"><path class="hull dead" d="M0 38L14 29H27L23 35L30 39L25 47H14Z"/><path class="deck" d="M8 38H22"/></g><g transform="rotate(16 46 26)"><path class="hull dead" d="M34 20L40 15H58V35H41L45 29L36 26Z"/><path class="deck" d="M44 25H56"/></g><path class="hull dead" d="M30 9l6 2-3 5zM40 50l7-2-1 7zM10 14l5 1-3 5z"/></g>'),
  quiet: () => svg(64, 64, '<g class="cover"><path d="M4 50L8 24L24 8L46 6L60 20L58 34L46 24L32 24L22 34L20 54Z"/><path class="in" d="M12 46L15 27L27 16L45 14"/></g>'),
}
/** Who ends each act: a carrier with its hangar open down the middle, a fort in the ice, and one as large as she is. */
const LAST = [
  '<g class="foe big"><path class="hull" d="M3 22L14 10H100L112 18V46L100 54H14L3 42L24 37V27Z"/><path class="deck" d="M24 32H108M36 16V48M56 16V48M76 16V48"/></g>',
  '<g class="foe big"><path class="hull" d="M42 4H74L88 18H104V46H88L74 60H42L28 46H12V18H28Z"/><path class="deck" d="M46 14H70L80 24V40L70 50H46L36 40V24ZM18 32H30M86 32H98"/></g>',
  '<g class="foe big"><path class="hull" d="M1 32L30 14H42V6H54V14H64V6H76V14H86V6H98V14H114V50H98V58H86V50H76V58H64V50H54V58H42V50H30Z"/><path class="deck" d="M16 32H108M36 22H108M36 42H108"/></g>',
]
DRAW.end = ({ act = 0 }) => svg(116, 64, LAST[act])
/** q: a stop of the chart, with `pic` for the part it carries. */
export const mark = (q) => DRAW[q.kind]?.(q) ?? ''
