// The enemy fleet in the ink dress, ship by ship as it is painted (asked for so by the owner, 2026-12-26). One row a kind, by its id in the rules, in the form of ships.ts, which asks here
// first. The models they are painted from, and the scripts that cut the paintings into these pictures and say their numbers, lie in comic3d/fleet.
import { BITES, CHOPS, CUTS, DRIVEN_IN, FLAYS, GOES_OFF, HAMMERS, HOOKS, KNOCKS, LETS_GO, LOOMS, POSTS, RAKES, RAMS, RUBS, RUNS_OUT, SKIPS, SPEARS, STABS, STAYS, STOOPS, SWALLOWS, SWINGS, UNFOLDS } from './moves.ts';
import type { Way } from '../client/fight/blows.ts';
import type { Cut, Gang, P, Ship } from './ships.ts';

/** Both halves as they were torn, cut out of the painting. */
type Box = readonly [number, number, number, number];
const torn = (name: string, x: number, [bx, by, bw, bh]: Box, [sx, sy, sw, sh]: Box, kept = 1): Ship['left'] => ({ x, hulls: [], kept, painted: { bow: [`${name}-bow`, bx, by, bw, bh] as Cut, stern: [`${name}-stern`, sx, sy, sw, sh] as Cut } });

const BITAXI = { turn: -0.15, flame: 'fire-blue' } as const;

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
  // Fuse: an old tanker, swollen, every seam open, and nobody aboard.
  fireship: { made: { t: 'whole', rest: 'fuse-ink', strikes: null }, way: GOES_OFF, w: 1200, high: 566, mid: [560, 290], bow: [8, 330], fires: [[1150, 180, 104]], thick: 420, tanks: [[260, 320], [420, 330], [590, 320], [760, 300], [930, 270]], long: { far: 3.6, held: 4.6 }, left: torn('fuse-ink', 600, [6, 13, 620, 547], [573, 6, 621, 517]) },
  // Infernal Course, Talok's: long, lean and low, its blade folded under it like the fore-arm of a mantis.
  talok: { made: { t: 'knife', rest: 'infernal-ink', blade: 'infernal-ink-blade', lies: [75, 134], hinge: [145, 274], tip: [1187, 235], page: 'infernal-ink-page' }, way: UNFOLDS, turn: -0.14, w: 1400, high: 335, mid: [700, 150], bow: [24, 320], fires: [[1330, 41, 62], [1366, 55, 66], [1345, 100, 64]], thick: 170, left: torn('infernal-ink', 760, [6, 42, 779, 287], [738, 6, 656, 162]), long: { far: 6.4, held: 6.6 } },
  // Maul, Vokh's: a block of armour cut out of the bow of a beaten ship, and engines.
  ram: { made: { t: 'whole', rest: 'maul-ink', strikes: null }, way: HAMMERS, w: 1200, high: 741, mid: [600, 330], bow: [300, 720], fires: [[1160, 170, 104], [1152, 250, 108]], thick: 420, long: { far: 3.5, held: 4.2 }, left: torn('maul-ink', 660, [6, 6, 679, 729], [638, 119, 556, 322]) },
  // Looter, Chy'ss's: its mouth is its hold.
  lighter: { made: { t: 'mouth', rest: 'looter-ink', near: 'looter-ink-near', jaw: 'looter-ink-jaw', lies: [41, 2], hinge: [859, 353], shuts: 0.36, page: 'looter-ink-page' }, way: SWALLOWS, hangs: { at: [500, 405], size: 0.86, along: 1 }, w: 1200, high: 624, mid: [600, 320], bow: [60, 330], fires: [[1085, 258, 88], [1152, 297, 92], [1105, 400, 90]], thick: 300, long: { far: 3.8, held: 4.6 }, left: torn('looter-ink', 640, [6, 295, 660, 323], [613, 196, 581, 394]) },
  // The Forty: a wall of twenty bows, and patched with the plates of twenty others. Every other bow is driven out as it strikes.
  usualChannels: { made: { t: 'whole', rest: 'forty-ink', strikes: 'forty-ink-strikes' }, way: RAKES, w: 1500, high: 866, mid: [430, 520], bow: [85, 600], fires: [[1404, 325, 100], [1456, 332, 100], [1398, 396, 98], [1450, 404, 98]], thick: 760, left: { bow: 'forty-ink-bow', bowAt: [79, 6], size: [399, 854], kept: 0.4, hull: 'forty-ink-hull', hullAt: [429, 21] }, great: { turn: -0.1, dark: 0, tine: 'forty-ink-tine', root: [240, 560], gate: [760, 240], plates: [[324, 272], [324, 420]] }, long: { far: 6.8, held: 6.8 } },
  // The Winch: a drum full of chain in a frame, and before it a press of two halves that stand the wider open the more of its chain is in.
  capstan: { made: { t: 'press', rest: 'winch-ink', upper: 'winch-ink-up', lower: 'winch-ink-low', hinge: [492, 355], shuts: 0.34, page: 'winch-ink-page' }, hauls: [[120, 368], [470, 368]], way: { ...BITES, ends: 1.2 }, turn: -0.16, w: 1400, high: 728, mid: [700, 330], bow: [40, 400], fires: [[1254, 195, 120], [1345, 237, 124], [1242, 345, 118], [1332, 391, 122]], thick: 560, left: torn('winch-ink', 473, [6, 45, 501, 677], [454, 6, 940, 658], 0.7), long: { far: 5, held: 5 } },
  // Ambush: nothing to be seen of it but plates; its blades come out from under them.
  seenAndNotHeard: { made: { t: 'claws', rest: 'ambush-ink', blade: 'ambush-ink-blade', root: [214, 13], at: [[300, 440, 0.1], [440, 470, 0], [580, 480, -0.08], [720, 460, -0.16], [860, 420, -0.24]] }, way: LOOMS, turn: -0.12, w: 1200, high: 702, mid: [560, 350], bow: [230, 860], fires: [], thick: 520, left: torn('ambush-ink', 600, [6, 6, 620, 690], [573, 26, 621, 655], 0.8), long: { far: 4.6, held: 5 } },
  // Mocker: a jaw, a cup with a shot in it and a heavy pad on one wheel: whatever is done to it, it has the tool for it.
  ifEveryoneDidThat: { made: { t: 'wheel', rest: 'mocker-ink', blade: 'mocker-ink-tools', at: [642, 517], swings: 0.92, page: 'mocker-ink-page' }, way: KNOCKS, turn: -0.1, w: 1200, high: 1001, mid: [560, 480], bow: [20, 560], fires: [[1112, 388, 62], [1162, 410, 63], [1131, 479, 62]], thick: 300, left: torn('mocker-ink', 690, [6, 6, 709, 989], [677, 341, 517, 479], 0.8), long: { far: 3.25, held: 3.7 } },
  // Flayer: saws all round, and no smooth place on it to take hold of.
  handsToYourself: { made: { t: 'whole', rest: 'flayer-ink', strikes: 'flayer-ink-strikes', flickers: true }, way: FLAYS, turn: -0.12, w: 1200, high: 983, mid: [580, 460], bow: [330, 920], fires: [[1147, 398, 103], [1137, 523, 101]], thick: 380, left: torn('flayer-ink', 640, [6, 59, 660, 918], [613, 6, 580, 869], 0.8), long: { far: 3.3, held: 3.6 } },
  // The Bitaxi: pale, long, bent and alive; each flies in another way, and all of them with one small blue flame. Swift: a thin new moon with a body hung in it.
  greaser: { made: { t: 'whole', rest: 'swift-ink', strikes: null }, way: SKIPS, w: 900, high: 1096, mid: [330, 562], bow: [86, 582], fires: [[734, 556, 80]], ...BITAXI, joint: [690, 60], glass: [260, 580], thick: 240, left: torn('swift-ink', 260, [7, 6, 887, 1083], [223, 460, 530, 235], 0.8), long: { far: 2.3, held: 2.6 } },
  // Peregrine: one long lance, its wands laid back.
  kettle: { made: { t: 'lance', rest: 'peregrine-ink', strikes: 'peregrine-ink-strikes', before: 100, point: 300 }, pulls: true, way: STOOPS, w: 1200, high: 284, mid: [640, 158], bow: [7, 204], fires: [[935, 144, 56]], ...BITAXI, joint: [890, 40], glass: [720, 160], spar: [150, 600], thick: 100, left: torn('peregrine-ink', 640, [6, 118, 656, 87], [617, 6, 577, 272]), long: { far: 6, held: 6.2 } },
  // Shrike: two bone blades about a joint, and a nest behind it.
  cutter: { made: { t: 'shears', rest: 'shrike-ink', strikes: 'shrike-ink-strikes', hinge: [627, 187], round: 52, shuts: 0.161 }, way: STABS, w: 1200, high: 388, mid: [600, 194], bow: [295, 200], fires: [[865, 170, 60]], ...BITAXI, joint: [820, 44], glass: [750, 175], thick: 150, left: torn('shrike-ink', 704, [6, 11, 711, 371], [691, 6, 503, 326]), long: { far: 4.7, held: 5.1 } },
  // Magpie, who carries the pay: a round nest full of it on two long legs, and one long tail. It strikes nobody.
  bosun: { made: { t: 'whole', rest: 'magpie-ink', strikes: null }, way: STAYS, w: 1200, high: 692, mid: [420, 290], bow: [9, 210], fires: [[497, 209, 66]], ...BITAXI, turn: -0.05, joint: [470, 40], glass: [329, 223], thick: 250, left: torn('magpie-ink', 480, [6, 16, 489, 670], [461, 6, 733, 234]), long: { far: 3.6, held: 4.2 } },
  // Eider: a thousand loose blades like a ruff before it, and those that are gone already drift about it.
  leastSaid: { made: { t: 'whole', rest: 'eider-ink', strikes: null }, way: RUBS, feeds: 'rubs', w: 1200, high: 812, mid: [560, 400], bow: [330, 600], fires: [[1080, 387, 70]], ...BITAXI, joint: [1030, 50], glass: [760, 390], thick: 420, left: torn('eider-ink', 640, [6, 6, 656, 800], [617, 176, 577, 426], 0.8), long: { far: 4.3, held: 4.6 } },
  // Lapwing: one bent edge, and a crest.
  porter: { made: { t: 'whole', rest: 'lapwing-ink', strikes: null }, way: CHOPS, w: 1200, high: 947, mid: [430, 600], bow: [11, 615], fires: [], ...BITAXI, joint: [260, 60], glass: [420, 620], thick: 260, left: torn('lapwing-ink', 240, [3, 273, 340, 670], [204, 4, 992, 815]), long: { far: 2.2, held: 2.4 } },
  // The Heron, Poy Ty Ruy's own, with the forest in its nest: it stands far off, and its neck is its lance.
  properDistance: { made: { t: 'spears', rest: 'heron-ink', strikes: 'heron-ink-strikes', spar: 'heron-ink-neck', high: 26.6, hides: 492, roots: [[478, 396], [478, 396], [478, 396]], neck: { crest: 'heron-ink-crest', at: [528, -84] } }, tied: [566, 686], way: SPEARS, w: 1200, high: 1014, mid: [600, 360], bow: [9, 228], fires: [], ...BITAXI, turn: 0, glass: [650, 440], thick: 260, left: { x: 480, hulls: [], painted: { bow: ['heron-ink-bow', 6, 6, 856, 425], stern: ['heron-ink-strikes', 0, 0, 1200, 1014] } }, long: { far: 4.1, held: 4.4 } },
  // Absolute: the wall is drawn by the board (client/ink/gates.ts); here is all of it for a page, and one of its lids by itself.
  everythingInItsPlace: { made: { t: 'whole', rest: 'absolute-ink-page', strikes: null }, far: 'absolute-ink-page', way: { ...POSTS, ends: 4.3 }, stiff: true, turn: 0, w: 1200, mid: [600, 116], bow: [600, 170], fires: [], thick: 200, left: 'absolute-ink-lid', long: { far: 3.9, held: 3.9 } },
  station: { made: { t: 'whole', rest: 'absolute-ink-lid', strikes: null }, way: POSTS, stiff: true, turn: 0, w: 336, high: 441, mid: [168, 220], bow: [168, 380], fires: [], thick: 280, left: 'absolute-ink-lid', long: { far: 1.75, held: 1.75 } },
  // Appeal: the house is drawn by the board (client/ink/niches.ts); here is its head with the shut door, and all of it for a page.
  appeal: { made: { t: 'whole', rest: 'appeal-ink-head', strikes: null, page: 'appeal-ink-page' }, way: { ...STAYS, ends: 5 }, stiff: true, turn: 0, w: 600, mid: [300, 330], bow: [300, 500], fires: [], thick: 300, left: 'appeal-ink-head', long: { far: 300 / 144, held: 300 / 144 } },
};

/** The Muster: twelve of three kinds, a block, a hammer and a beak, that hang on one another by the clamps on back and belly. */
const HUNG: Gang = { picture: 'muster-ink-great', page: 'muster-ink-great', w: 1400, long: 9.2, columns: [1150, 712, 274], rows: [530, 392, 254, 116], fires: [[1395, 110, 100], [1395, 248, 100], [1395, 386, 100], [1395, 524, 100]] };
const dart = (name: string, strikes: string | null, way: Way, bow: P, high: number, fire: number, more: readonly [Box, Box], /** Its picture begins so much further left, for what runs out there. */ out = 0): Ship => ({ made: { t: 'whole', rest: `muster-ink-${name}`, strikes }, way: { ...way, ends: 1.1 }, w: 800 + out, high, mid: [400 + out, 176], bow: [bow[0] + out, bow[1]], fires: [[790 + out, fire, 150]], thick: 260, left: torn(`muster-ink-${name}`, 400 + out, ...more), long: { far: (2.6 * (800 + out)) / 800, held: (3.1 * (800 + out)) / 800 }, gang: HUNG });
export const INK_GANG: readonly Ship[] = [
  dart('ram', null, DRIVEN_IN, [8, 210], 344, 140, [[6, 6, 420, 332], [373, 34, 421, 261]]),
  dart('hammer', 'muster-ink-hammer-strikes', RUNS_OUT, [8, 200], 351, 146, [[80, 6, 420, 339], [447, 28, 421, 272]], 74),
  dart('beak', null, DRIVEN_IN, [10, 230], 339, 140, [[6, 6, 420, 327], [373, 13, 421, 279]]),
];
