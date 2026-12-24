// tones.js: what the page draws on the board, in the colors of ../pieces/palette.js. One color for each side: hers is pale and cold, his and every foe's is red (the lead, 2026-12-23: "where will I be and where will he be are what one looks at most, and must be told apart without reading").
import { INK } from '../pieces/palette.js'

export const EDGE = INK.herEdge /* her way, and her armor */, THEN = INK.hersToo /* the turn after */, HERS = INK.does /* what hers do, and where they can go */
export const THEIRS = INK.foe /* his way, his ships, the small foes */, PLATE = INK.himEdge /* the edge of his way, and his armor */
export const HERPANE = INK.herPane, HISPANE = INK.himPane /* what fills the two ways */
export const HARM = INK.harm /* what hits her */, GOLD = INK.told, PALE = '#ffffff', IDLE = INK.hersSide /* what is his and does nothing to her: no red (the lead, 2026-12-24) */
export const css = { '--way': EDGE, '--then': THEN, '--mine': HERS, '--his': THEIRS, '--plate': PLATE, '--harm': HARM }
