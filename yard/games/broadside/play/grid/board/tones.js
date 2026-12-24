// tones.js: what the page draws on the board, in the colors of ../pieces/palette.js. RED IS ONLY WHAT COSTS HER: filled, with this End turn; a rim, not before the turn after. Hers is pale and cold, his is plum iron. (24 December 2026, after the owner: "visually it can be kinda hard to see what's coming up")
import { INK } from '../pieces/palette.js'

export const EDGE = INK.herEdge /* where a swing would put her, and her armor */, HERS = INK.does /* what hers do, and where they can go */
export const HERWAY = '#dcebff' /* where hers go */, THEIRS = '#e6d0d9' /* where his go */, PLATE = INK.himEdge /* his armor */
export const HARM = INK.harm /* what costs her hull or a ship */, RIM_IN = '#1b0812' /* inside of what is hollow */, LATE = '#ff9ca8' /* its number */
export const PALE = '#ffffff', DRY = '#ffd84d' /* fuel */, DARK = '#04070d' /* under every line and plate */
export const css = { '--way': EDGE, '--mine': HERS, '--his': PLATE, '--plate': PLATE, '--harm': HARM, '--late': LATE, '--rim-in': RIM_IN, '--dry': DRY, '--herway': HERWAY, '--hisway': THEIRS }
