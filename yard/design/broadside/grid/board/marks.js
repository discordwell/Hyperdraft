// marks.js: what stands on the chart for each kind of stop. Dark on the white of the ice; those who come against her in the color of their trade. A part, a small ship and a page of the Works are their own pictures (faces.js), in a porthole.
const svg = (w, h, inner) => `<svg class="mark" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`
const port = (pic) => `<span class="port" data-pic="${pic}"></span>`
/** A ship from the side, bow to the left: they come toward her. */
const boat = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="hull" d="M-16 0L-10 7H12L15 -1H4L2 -8H-3L-5 -1Z"/><path class="deck" d="M-12 1.5H13"/></g>`
const DRAW = {
  fight: ({ trade = 0 }) => svg(64, 64, `<g class="foe t${trade}">${boat(35, 17, 1.1)}${boat(21, 35, 1.1)}${boat(43, 50, 1.1)}</g>`),
  hard: ({ pic }) => `${svg(88, 64, '<g class="foe big"><path class="hull" d="M3 36L16 55H73L84 32H65V19H52V32H36V23H25V33Z"/><path class="deck" d="M11 39H79M16 47H76"/></g>')}${pic ? port(pic) : ''}`,
  hail: ({ pic }) => port(pic),
  works: ({ pic }) => `${svg(64, 64, '<g class="gear"><circle cx="32" cy="32" r="21"/><path d="M32 3v10M32 51v10M3 32h10M51 32h10M11.5 11.5l7 7M45.5 45.5l7 7M11.5 52.5l7-7M45.5 18.5l7-7"/></g>')}${pic ? port(pic) : ''}`,
  wreck: () => svg(64, 64, '<g transform="rotate(-24 32 36)"><path class="hull dead" d="M6 33L15 49H51L60 29H46V16H40V29H27L24 33Z"/><path class="deck" d="M22 35V48M30 33V48M38 33V48M46 32V47"/></g><path class="floe" d="M2 54L18 47L30 54L45 48L62 55V62H2Z"/>'),
  quiet: () => svg(64, 64, '<g class="pool"><ellipse cx="32" cy="36" rx="30" ry="16"/><path d="M14 33q9-5 18 0t18 0M20 41q6-3.5 12 0t12 0"/></g>'),
}
/** q: a stop of the chart, with `pic` for what it carries. The quay, the chain and the wall are there themselves (chart.js) and need no mark. */
export const mark = (q) => DRAW[q.kind]?.(q) ?? ''
