// The enemy fleet in the ink dress, ship by ship as it is painted (asked for so by the owner, 2026-12-26). One row a kind, by its id in the rules, in the form of ships.ts, which asks here
// first. The models they are painted from, and the scripts that cut the paintings into these pictures and say their numbers, lie in comic3d/fleet.
import { CUTS, HOOKS, POSTS, RAMS } from './moves.ts';
import type { Cut, Ship } from './ships.ts';

/** Both halves as they were torn, cut out of the painting. */
const torn = (name: string, x: number, [bx, by, bw, bh]: readonly [number, number, number, number], [sx, sy, sw, sh]: readonly [number, number, number, number], kept = 1): Ship['left'] => ({ x, hulls: [], kept, painted: { bow: [`${name}-bow`, bx, by, bw, bh] as Cut, stern: [`${name}-stern`, sx, sy, sw, sh] as Cut } });

export const INK: Readonly<Record<string, Ship>> = {
  // Raider: a fork of two prongs and four engines.
  picket: { made: { t: 'whole', rest: 'raider-ink', strikes: null }, way: RAMS, w: 1200, high: 467, mid: [600, 247], bow: [10, 346], fires: [[1048, 74, 104], [1132, 166, 124], [1122, 352, 128]], thick: 300, long: { far: 4.5, held: 5.7 }, left: torn('raider-ink', 640, [6, 106, 660, 325], [613, 6, 581, 455]) },
  // Grinder: one saw wheel standing upright; it turns as it grinds.
  grinder: { made: { t: 'wheel', rest: 'grinder-ink', blade: 'grinder-ink-blade', at: [326, 326], page: 'grinder-ink-page' }, way: CUTS, w: 1200, high: 642, mid: [560, 310], bow: [250, 634], fires: [[1170, 138, 104], [1172, 294, 104]], thick: 190, long: { far: 4, held: 4.9 }, left: torn('grinder-ink', 640, [6, 6, 659, 630], [634, 53, 560, 320]) },
  // Snatcher: a drum full of chain, and the hook that hangs out on it.
  bailiff: { made: { t: 'tool', hull: 'snatcher-ink', tool: 'snatcher-ink-hook', line: 'links-ink', strands: [[[425, 240], [172, 25]]], rest: [226, 432], eye: [172, 25], bite: [27, 207], page: 'snatcher-ink-page' }, way: HOOKS, hangs: { at: [120, 236], size: 0.7, along: 0.5 }, turn: -0.12, w: 1200, high: 803, mid: [690, 330], bow: [81, 614], fires: [[1122, 116, 110], [1150, 352, 110]], thick: 430, long: { far: 3.9, held: 4.8 }, left: torn('snatcher-ink', 800, [405, 47, 420, 471], [777, 6, 417, 474]) },
  // Absolute: the wall is drawn by the board (client/ink/gates.ts); here is all of it for a page, and one of its lids by itself.
  everythingInItsPlace: { made: { t: 'whole', rest: 'absolute-ink-page', strikes: null }, far: 'absolute-ink-page', way: { ...POSTS, ends: 4.3 }, stiff: true, turn: 0, w: 1200, mid: [600, 116], bow: [600, 170], fires: [], thick: 200, left: 'absolute-ink-lid', long: { far: 3.9, held: 3.9 } },
  station: { made: { t: 'whole', rest: 'absolute-ink-lid', strikes: null }, way: POSTS, stiff: true, turn: 0, w: 336, high: 441, mid: [168, 220], bow: [168, 380], fires: [], thick: 280, left: 'absolute-ink-lid', long: { far: 1.75, held: 1.75 } },
};
