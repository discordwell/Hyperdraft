// The same fight made bad on purpose: she answers the wheel at once and her sides are always loaded, so every shot can be left and
// answered in the same turn, though they hit three times as hard. HIDE should win it, and the table has to say so.
import { K, make } from './rules.mjs';
export const { GRID, LINEUPS, NAMES, start, legal, step, over, see, guess, now } = make({ ...K, delay: 0, load: 0, crew: 3, hits: 3 });
