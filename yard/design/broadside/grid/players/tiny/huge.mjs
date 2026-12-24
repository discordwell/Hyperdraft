// The same rules at the size the real toys want: a ship of 3 by 7 on 26 by 18 squares, whose wheel answers two turns later.
// The hard one of the three: THREE wins about half of it, HIDE a quarter, the other dull players a tenth.
import { K, make } from './rules.mjs';
export const { GRID, LINEUPS, NAMES, start, legal, step, over, see, guess, now } = make({ ...K, size: [26, 18], wide: 3, long: 7, at: [12, 12], hull: 60, delay: 2, load: 3, guns: 4, reach: 8, foes: 3, hits: 1 });
