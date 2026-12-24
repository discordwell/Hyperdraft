// plan.js: where the wares stand, in the page's own pixels. The shops' eyes look straight on, so a shelf of the page and
// the shelf of the set are one: the page lays its cards out by this, and shops.js builds the shelf round them.

/** The page's box, and how many of its pixels one unit of a shop is, as far away as the shelf. */
export const BOX = { desk: { w: 1440, h: 900, p: 50 }, phone: { w: 844, h: 390, p: 28 } }
/** The rack of the gas station: rows of `cols` cards, each row on a board whose edge is `lip` high and holds the prices. */
export const RACK = {
  desk: { x: 698, w: 706, pad: 12, card: 160, gap: 14, cols: 4, rows: [98, 372], lip: 36, top: 82, foot: 640 },
  phone: { x: 10, w: 824, pad: 9, card: 104, gap: 12, cols: 7, rows: [54], lip: 21, top: 48, foot: 318 },
}
/** Where a row's board begins: a card stands on it. */
export const boardOf = (rack, i) => rack.rows[i] + Math.round(rack.card * 1.4)
/** Sal's board of jobs. */
export const JOBS = { desk: { x: 752, y: 88, w: 654, h: 652, head: 68 }, phone: { x: 420, y: 52, w: 418, h: 282, head: 0 } }
