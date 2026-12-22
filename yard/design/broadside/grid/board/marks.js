// marks.js: what stands on the chart for each kind of stop. Drawn in lines and plates, cold for those who come against her and warm for what is hers; a part, a small ship and a page of the Works are their own pictures (faces.js), in a porthole.
const svg = (w, h, inner) => `<svg class="mark" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`
const port = (pic) => `<span class="port" data-pic="${pic}"></span>`
/** A ship from the side, bow to the left: they come toward her. */
const boat = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="hull" d="M-15 0L-9 6H11L14 -1H3L1 -7H-3L-4 -1Z"/><path class="glow" d="M-12 1H11"/><circle class="lit" cx="-1" cy="-4" r="1.4"/></g>`
const DRAW = {
  desk: () => svg(64, 64, '<path class="stone" d="M4 54V34h10V24h9v10h7V16h8v18h8V27h9v27z"/><g class="warm"><path d="M9 40h3v4H9zM18 30h2v4h-2zM18 40h3v4h-3zM33 22h2v4h-2zM33 32h3v4h-3zM42 40h3v4h-3zM49 33h3v4h-3zM27 44h3v4h-3z"/></g><path class="edge" d="M2 54H62"/>'),
  fight: ({ trade = 0 }) => svg(64, 64, `<g class="cold t${trade}">${boat(34, 19, 1.05)}${boat(22, 35, 1.05)}${boat(43, 48, 1.05)}</g>`),
  hard: ({ pic }) => `${svg(84, 64, '<g class="cold big"><path class="hull" d="M4 36L16 54H70L80 32H62V20H50V32H34V24H24V34Z"/><path class="glow" d="M10 38H76M14 45H73"/><g class="lit"><circle cx="29" cy="29" r="2"/><circle cx="56" cy="26" r="2"/></g></g>')}${pic ? port(pic) : ''}`,
  hail: ({ pic }) => port(pic),
  works: ({ pic }) => `${svg(64, 64, '<g class="gear"><circle cx="32" cy="32" r="20"/><path d="M32 4v9M32 51v9M4 32h9M51 32h9M12.2 12.2l6.4 6.4M45.4 45.4l6.4 6.4M12.2 51.8l6.4-6.4M45.4 18.6l6.4-6.4"/></g>')}${pic ? port(pic) : ''}`,
  wreck: () => svg(64, 64, '<g transform="rotate(-24 32 36)"><path class="dead" d="M8 34L16 48H50L58 30H45V18H40V30H27L24 34Z"/><path class="rib" d="M22 36V47M30 34V47M38 34V47M46 33V46"/></g><path class="floe" d="M4 52L18 47L30 53L45 48L60 54"/>'),
  quiet: () => svg(64, 64, '<g class="still"><ellipse cx="32" cy="40" rx="26" ry="10"/><ellipse cx="32" cy="40" rx="17" ry="6"/><ellipse cx="32" cy="40" rx="8" ry="2.6"/></g><path class="lampost" d="M32 40V20"/><circle class="light" cx="32" cy="16" r="5"/>'),
  chain: () => svg(84, 64, '<g class="chain"><ellipse cx="10" cy="40" rx="10" ry="5"/><ellipse cx="27" cy="41" rx="10" ry="5"/><ellipse cx="57" cy="41" rx="10" ry="5"/><ellipse cx="74" cy="40" rx="10" ry="5"/></g><path class="stone" d="M31 40V24l11-9 11 9v16z"/><g class="warm"><path d="M36 28h4v5h-4zM44 28h4v5h-4z"/></g><path class="smoke" d="M48 17q4-5 0-9t2-7"/>'),
  lamp: () => svg(64, 64, '<circle class="sun" cx="32" cy="32" r="27"/><path class="slag" d="M12 24q10 6 18-2t22 6M9 38q14-6 22 3t24-2M22 54q4-9 14-6"/>'),
  her: () => svg(120, 44, '<path class="gold" d="M3 24Q4 34 14 37H92Q108 34 117 25Q104 20 92 19H12Q5 19 3 24Z"/><path class="pipes" d="M12 19V9M17 19V6M22 19V5M27 19V7M32 19V11M40 19V8M45 19V5M50 19V7M55 19V12M63 19V9M68 19V7M73 19V10M81 19V12M86 19V13"/><path class="crook" d="M104 22V10q0-6 6-6t6 6"/><circle class="light" cx="116" cy="12" r="2.6"/><path class="rows" d="M10 27H106M12 32H98"/>'),
}
/** q: a stop of the chart, with `pic` for what it carries. */
export const mark = (q) => (DRAW[q.kind] ?? DRAW.fight)(q)
