// The enemy fleet in the ink dress, ship by ship as it is painted (asked for so by the owner, 2026-12-26). One row a kind, by its id in the rules, in the form of ships.ts, which asks here
// first. The models they are painted from, and the scripts that cut the paintings into these pictures and say their numbers, lie in comic3d/fleet.
import { CUTS, HOOKS, LETS_GO, POSTS, RAMS, STAYS, SWINGS } from './moves.ts';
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
  // Lurker: a fat missile, and the ship is the stick that flies it.
  tagalong: { made: { t: 'tool', hull: 'lurker-ink', tool: 'lurker-ink-missile', line: null, strands: [], rest: [8, 194], eye: [6, 192], bite: [6, 192], flies: 672, page: 'lurker-ink-page' }, way: LETS_GO, w: 1200, high: 338, mid: [560, 172], bow: [8, 194], fires: [[1160, 77, 70], [1155, 131, 70]], thick: 200, long: { far: 4.4, held: 5.6 }, left: torn('lurker-ink', 830, [461, 22, 389, 297], [808, 34, 386, 144]) },
  // Catcher: two booms wide open and a net between them.
  bumboat: { made: { t: 'whole', rest: 'catcher-ink', strikes: null }, way: STAYS, hangs: { at: [470, 430], size: 0.8, along: 1 }, w: 1200, high: 847, mid: [600, 430], bow: [330, 430], fires: [[1100, 357, 92], [1156, 383, 96]], thick: 260, long: { far: 3.7, held: 4.6 }, left: torn('catcher-ink', 640, [6, 6, 659, 835], [627, 276, 567, 236]) },
  // Scavenger: a crane that flies, and the ball of wrecks on its chain.
  wrecker: { made: { t: 'tool', hull: 'scavenger-ink', tool: 'scavenger-ink-lump', line: 'links-ink', strands: [[[372, 112], [291, 26]]], rest: [293, 251], eye: [291, 26], bite: [127, 409], grows: true, page: 'scavenger-ink-page' }, way: SWINGS, w: 1200, high: 695, mid: [620, 340], bow: [129, 634], fires: [[1070, 361, 116], [1140, 404, 120]], thick: 330, long: { far: 4.2, held: 5 }, left: torn('scavenger-ink', 860, [357, 6, 528, 548], [833, 107, 361, 421]) },
  // Boarder: a pipe with a crown of teeth round its open end.
  limpet: { made: { t: 'whole', rest: 'boarder-ink', strikes: null }, way: CUTS, w: 1200, high: 675, mid: [600, 340], bow: [90, 520], fires: [[905, 201, 170], [1086, 247, 180]], thick: 560, long: { far: 2.9, held: 3.6 }, left: torn('boarder-ink', 560, [6, 27, 580, 642], [533, 6, 661, 585]) },
  // Absolute: the wall is drawn by the board (client/ink/gates.ts); here is all of it for a page, and one of its lids by itself.
  everythingInItsPlace: { made: { t: 'whole', rest: 'absolute-ink-page', strikes: null }, far: 'absolute-ink-page', way: { ...POSTS, ends: 4.3 }, stiff: true, turn: 0, w: 1200, mid: [600, 116], bow: [600, 170], fires: [], thick: 200, left: 'absolute-ink-lid', long: { far: 3.9, held: 3.9 } },
  station: { made: { t: 'whole', rest: 'absolute-ink-lid', strikes: null }, way: POSTS, stiff: true, turn: 0, w: 336, high: 441, mid: [168, 220], bow: [168, 380], fires: [], thick: 280, left: 'absolute-ink-lid', long: { far: 1.75, held: 1.75 } },
};
