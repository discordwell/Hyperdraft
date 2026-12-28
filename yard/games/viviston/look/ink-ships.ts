// The enemy fleet in the ink dress, ship by ship as it is painted (asked for so by the owner, 2026-12-26). One row a kind, by its id in the rules, in the form of ships.ts, which asks here
// first. The models they are painted from, and the scripts that cut the paintings into these pictures and say their numbers, lie in comic3d/fleet.
import { BITES, CHOPS, CUTS, DRILLS, DRIVEN_IN, FLAYS, GOES_OFF, HAMMERS, HOOKS, KNOCKS, LETS_GO, LOOMS, POSTS, RAKES, RAMS, RUBS, RUNS_OUT, SAWS, SKIPS, SPEARS, STABS, STAMPS, STAYS, STOOPS, SWALLOWS, SWINGS, UNFOLDS } from './moves.ts';
import type { Way } from '../client/fight/blows.ts';
import type { Cut, Gang, P, Pane, Ship } from './ships.ts';
import type { Stone } from './stone.ts';

/** Both halves as they were torn, cut out of the painting. */
type Box = readonly [number, number, number, number];
const torn = (name: string, x: number, [bx, by, bw, bh]: Box, [sx, sy, sw, sh]: Box, kept = 1): Ship['left'] => ({ x, hulls: [], kept, painted: { bow: [`${name}-bow`, bx, by, bw, bh] as Cut, stern: [`${name}-stern`, sx, sy, sw, sh] as Cut } });

const BITAXI = { turn: -0.15, flame: 'fire-blue' } as const;

/** One of the Court: its body, and in a second picture of the same size what moves on it. `body` is where her hands lie on it, and `mid` the middle of that: her grip is counted in the ring round there. */
const court = (name: string, [w, h]: P, made: Omit<Stone, 't' | 'rest' | 'over' | 'dark' | 'at' | 'lights' | 'door'>, long: number, [x, front, back]: readonly [number, Box, Box], more: Pick<Ship, 'way'> & Partial<Ship>): Ship => ({
  made: { t: 'stone', rest: `${name}-ink`, over: made.pieces.length === 0 ? null : `${name}-ink-over`, dark: null, at: [0, 0], lights: [], door: null, page: `${name}-ink-page`, ...made }, stiff: true, level: true, turn: 0, w, mid: [w / 2, h / 2], bow: [w / 2, h - 3], fires: [], thick: h - 5, long: { far: long, held: long }, left: torn(`${name}-ink`, x, front, back, 0.9), ...more,
});
/** One of a family, that stand in a row. */
const family = (name: string, w: number, high: number, mid: P, bow: P, fires: Ship['fires'], [front, back]: readonly [Box, Box], x: number, long: number): Ship => ({ made: { t: 'whole', rest: name, strikes: null }, way: RAMS, turn: -0.1, w, high, mid, bow, fires, thick: 0.7 * high, left: torn(name, x, front, back, 0.8), long: { far: long, held: 1.12 * long } });
/** Where each of its shields lies, row by row from the bow on. */
const SHIELDS: readonly Pane[] = [[32, 6, 322, 330], [271, 33, 326, 368], [586, 72, 354, 377], [7, 310, 295, 345], [284, 357, 300, 330], [575, 398, 355, 342], [10, 601, 326, 336], [276, 651, 295, 345], [534, 695, 361, 346]];

export const INK: Readonly<Record<string, Ship>> = {
  // Raider: a fork of two prongs and four engines.
  picket: { made: { t: 'whole', rest: 'raider-ink', strikes: null }, way: RAMS, /* steeper, its engines went under the bar (three players, 2026-12-28) */ turn: -0.04, w: 1200, high: 467, mid: [640, 228], bow: [10, 346], fires: [[1048, 74, 104], [1132, 166, 124], [1122, 352, 128]], thick: 300, long: { far: 4.5, held: 5.7 }, left: torn('raider-ink', 640, [6, 106, 660, 325], [613, 6, 581, 455]) },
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
  // The Runner, that comes out of the Forty: one of its bows, torn loose, with an engine too large for it.
  clerk: { made: { t: 'whole', rest: 'runner-ink', strikes: null }, way: RAMS, w: 1200, high: 361, mid: [600, 180], bow: [8, 235], fires: [[1176, 134, 200]], thick: 270, left: torn('runner-ink', 640, [6, 32, 660, 323], [613, 6, 581, 339]), long: { far: 2.7, held: 3.2 } },
  // The Winch: a drum full of chain in a frame, and before it a press of two halves that stand the wider open the more of its chain is in.
  capstan: { made: { t: 'press', rest: 'winch-ink', upper: 'winch-ink-up', lower: 'winch-ink-low', hinge: [492, 355], shuts: 0.34, page: 'winch-ink-page' }, hauls: [[120, 368], [470, 368]], way: { ...BITES, ends: 1.2 }, turn: -0.16, w: 1400, high: 728, mid: [700, 330], bow: [40, 400], fires: [[1254, 195, 120], [1345, 237, 124], [1242, 345, 118], [1332, 391, 122]], thick: 560, left: torn('winch-ink', 473, [6, 45, 501, 677], [454, 6, 940, 658], 0.7), long: { far: 5, held: 5 } },
  // Ambush: nothing to be seen of it but plates; its blades come out from under them.
  seenAndNotHeard: { made: { t: 'claws', rest: 'ambush-ink', blade: 'ambush-ink-blade', root: [214, 13], at: [[300, 440, 0.1], [440, 470, 0], [580, 480, -0.08], [720, 460, -0.16], [860, 420, -0.24]] }, way: LOOMS, turn: -0.12, w: 1200, high: 702, mid: [560, 350], bow: [230, 860], fires: [], thick: 520, left: torn('ambush-ink', 600, [6, 6, 620, 690], [573, 26, 621, 655], 0.8), long: { far: 4.6, held: 5 } },
  // Mocker: a jaw, a cup with a shot in it and a heavy pad on one wheel: whatever is done to it, it has the tool for it.
  ifEveryoneDidThat: { made: { t: 'wheel', rest: 'mocker-ink', blade: 'mocker-ink-tools', at: [642, 517], swings: 0.92, page: 'mocker-ink-page' }, way: KNOCKS, turn: -0.1, w: 1200, high: 1001, mid: [560, 480], bow: [20, 560], fires: [[1112, 388, 62], [1162, 410, 63], [1131, 479, 62]], thick: 300, left: torn('mocker-ink', 690, [6, 6, 709, 989], [677, 341, 517, 479], 0.8), long: { far: 3.25, held: 3.7 } },
  // Flayer: saws all round, and no smooth place on it to take hold of.
  handsToYourself: { made: { t: 'whole', rest: 'flayer-ink', strikes: 'flayer-ink-strikes', flickers: true }, way: FLAYS, turn: -0.12, w: 1200, high: 983, mid: [580, 460], bow: [330, 920], fires: [[1147, 398, 103], [1137, 523, 101]], thick: 380, left: torn('flayer-ink', 640, [6, 59, 660, 918], [613, 6, 580, 869], 0.8), long: { far: 3.3, held: 3.6 } },
  // Sawline: two stubby tugs, and between them one long toothed line that runs over the wheel of each.
  boom: { made: { t: 'whole', rest: 'sawline-ink', strikes: null }, way: SAWS, turn: -0.1, w: 1200, high: 547, mid: [600, 270], bow: [139, 520], line: [139, 520], fires: [[1038, 69, 116], [1136, 96, 120], [1070, 185, 115]], thick: 340, left: torn('sawline-ink', 560, [6, 50, 580, 491], [533, 6, 661, 446]), long: { far: 3, held: 3.6 } },
  // Kennel: a long keel, and its young ones in the clamps under it.
  loft: { made: { t: 'perches', rest: 'kennel-ink', empty: 'kennel-ink-empty', y: 1, at: [0, 361, 498, 633, 763, 890, 1200], sits: 286, lets: 'pigeon' }, way: STAYS, turn: -0.08, w: 1200, high: 338, mid: [600, 160], bow: [15, 213], fires: [[1135, 45, 60], [1172, 64, 62], [1149, 102, 60]], thick: 180, left: torn('kennel-ink', 560, [6, 44, 580, 246], [533, 6, 661, 265]), long: { far: 5, held: 5.6 } },
  // Hound: two jaws and one engine, and it wants to be a Raider.
  pigeon: { made: { t: 'press', rest: 'hound-ink', upper: 'hound-ink-up', lower: 'hound-ink-low', hinge: [423, 154], shuts: 0.045, opens: 5, page: 'hound-ink-page' }, way: BITES, w: 800, high: 292, mid: [400, 146], bow: [10, 160], fires: [[769, 117, 120]], thick: 220, left: torn('hound-ink', 470, [6, 10, 490, 276], [443, 6, 351, 226]), long: { far: 2.3, held: 2.8 } },
  // Anvil: seven plates of seven ships, bolted together, and it stands before the others.
  bouncer: { made: { t: 'whole', rest: 'anvil-ink', strikes: null }, way: RAMS, turn: -0.12, w: 1100, high: 952, mid: [500, 470], bow: [30, 720], fires: [[915, 300, 100], [1030, 332, 104], [904, 480, 100], [1018, 518, 102]], thick: 760, left: torn('anvil-ink', 620, [6, 6, 640, 940], [593, 126, 501, 717], 0.8), long: { far: 2.9, held: 3.3 } },
  // Leech: a hollow needle on a round belly, and the belly fills.
  tick: { made: { t: 'whole', rest: 'leech-ink', strikes: null }, swells: { at: [797, 218], r: [222, 214], by: 0.18 }, feeds: 'drinks', way: DRILLS, turn: -0.2, w: 1200, high: 446, mid: [740, 232], bow: [7, 252], fires: [[1118, 137, 60], [1166, 165, 62], [1133, 235, 60]], thick: 380, left: torn('leech-ink', 560, [6, 152, 579, 147], [547, 6, 647, 434]), long: { far: 4.4, held: 4.8 } },
  // Strongarm: one bent boom with two flat jaws, that takes the strongest hand and strikes her with it.
  pressBoat: { made: { t: 'grab', rest: 'strongarm-ink', beam: 'strongarm-ink-beam', upper: 'strongarm-ink-up', lower: 'strongarm-ink-low', elbow: [712, 94], hinge: [370, 251], grip: [198, 328], shuts: 0.34, hand: 'strongarm-ink-hand', wrist: [90, 68], page: 'strongarm-ink-page' }, way: HAMMERS, turn: -0.1, w: 1300, high: 558, mid: [700, 270], bow: [120, 470], fires: [[1211, 294, 66], [1261, 324, 68]], thick: 300, left: torn('strongarm-ink', 761, [6, 6, 774, 546], [743, 57, 551, 389]), long: { far: 4.2, held: 4.7 } },
  // Old Khan and his four sons: five times the same ship, each a head taller than the last.
  knowYourStation: family('khan-ink', 1000, 985, [420, 400], [40, 620], [[848, 476, 98], [940, 506, 100], [885, 613, 98]], [[6, 6, 489, 973], [443, 360, 551, 391]], 470, 2.2),
  turretD: family('son-ink-d', 900, 585, [380, 290], [30, 380], [[876, 266, 92], [846, 396, 86]], [[6, 7, 440, 572], [393, 166, 501, 345]], 420, 2.7),
  turretC: family('son-ink-c', 900, 536, [380, 265], [30, 350], [[884, 224, 90], [852, 351, 84]], [[6, 6, 440, 524], [393, 110, 501, 349]], 420, 2.4),
  turretB: family('son-ink-b', 900, 580, [380, 290], [30, 380], [[883, 294, 90], [836, 436, 84]], [[6, 6, 440, 568], [393, 198, 501, 333]], 420, 1.95),
  turretA: family('son-ink-a', 900, 597, [380, 300], [30, 390], [[885, 290, 90], [850, 430, 84]], [[6, 6, 440, 585], [393, 190, 501, 336]], 420, 1.55),
  // The Haul: a mile of overhead rail, a load on every hook under it, and the first hook is for her.
  orchard: { made: { t: 'tool', hull: 'haul-ink', tool: 'haul-ink-hook', line: 'links-ink', strands: [[[280, 296], [56, 26]]], rest: [281, 310], eye: [56, 26], bite: [22, 118], page: 'haul-ink-page' }, bears: [[569, 439], [854, 439], [1149, 439]], way: { ...HOOKS, ends: 1.3 }, turn: -0.04, w: 1900, high: 456, mid: [950, 300], bow: [240, 420], fires: [[1800, 78, 74], [1860, 95, 76], [1796, 187, 74], [1855, 206, 76]], thick: 330, left: torn('haul-ink', 1148, [6, 119, 1171, 328], [1130, 6, 764, 426], 0.7), long: { far: 7, held: 7.3 } },
  // The Shieldwall: nine bows of nine beaten ships, side by side. Each breaks by itself, and is welded on again.
  glasshouse: { made: { t: 'panes', rest: 'shieldwall-ink', glass: 'shieldwall-ink-page', gone: 'shieldwall-ink', cracks: 'shieldwall-ink', at: SHIELDS, cut: SHIELDS, hub: SHIELDS.map(([x, y, w, h]) => [x + w / 2, y + h / 2] as const), plates: SHIELDS.map((_, i) => `shieldwall-ink-${i}`) }, way: HAMMERS, turn: -0.05, w: 1100, high: 1047, mid: [470, 340], bow: [20, 800], fires: [[845, 310, 110], [1008, 333, 114], [836, 477, 108], [998, 504, 112]], thick: 860, left: torn('shieldwall-ink', 640, [122, 57, 544, 847], [613, 122, 481, 824], 0.6), long: { far: 2.7, held: 3 } },
  // The Court: white, exact, without a seam or a light. Nothing on them moves but the one thing that does what the ship does. The Auditor: a bar, and a rod slides out of it for each blow more than one that it has coming.
  thankYouForWaiting: court('auditor', [1029, 202], { body: [6, 6, 1017, 156], by: 'state', behind: true, pieces: [[86, 56], [179, 52], [272, 48], [364, 44], [457, 40], [549, 36], [642, 32], [734, 28], [827, 24], [920, 20]].map(([x, y], i) => ({ cut: [x!, y!, 51, 140], goes: [[0, 98]], puts: [i] })) }, 6.2, [451, [6, 29, 473, 133], [451, 6, 572, 135]], { way: STAMPS }),
  // The Eclipse: a sheet that slides on two rails before a frame that is just as large.
  monitor: court('eclipse', [944, 450], { body: [552, 6, 386, 430], by: 'state', always: true, pieces: [{ cut: [82, 56, 340, 356], goes: [[495.7, -29]], puts: [0] }] }, 3.4, [650, [6, 10, 664, 434], [644, 6, 294, 406]], { way: STAMPS, mid: [745, 215] }),
  // The Conclave: a cube of two halves, and it is hollow only while it is open.
  oyster: court('conclave', [524, 613], { body: [12, 201, 498, 406], by: 'state', always: true, pieces: [{ cut: [6, 6, 512, 252], goes: [[3, 117.6]], puts: [0] }] }, 1.9, [236, [12, 205, 239, 402], [222, 201, 288, 389]], { way: STAMPS }),
  // The Pardon: a ring, and threads out of it to all the others.
  hospital: court('pardon', [977, 604], { body: [390, 300, 270, 76], by: 'state', pieces: [] }, 4, [440, [6, 20, 450, 533], [431, 6, 540, 592]], { way: { ...STAYS, still: true }, mid: [518, 194], thick: 376 }),
  // The Barrier: a flat wall, and three hollows in it as wide as a hand.
  blockship: court('barrier', [944, 488], { body: [6, 6, 932, 476], by: 'blow', pieces: [], holds: [[239, 278], [506, 270], [762, 261]] }, 3.1, [425, [6, 16, 435, 466], [410, 6, 528, 457]], { way: { ...STAYS, still: true } }),
  // The Champion: a square plate with a hole in it, and a lance as long as three of it that goes right through.
  duellist: court('champion', [1000, 324], { body: [718, 6, 276, 312], by: 'state', always: true, behind: true, pieces: [{ cut: [6, 134, 825, 80], goes: [[168, -9.8]], puts: [0] }] }, 3.6, [858, [718, 6, 153, 312], [841, 24, 153, 291]], { way: STAMPS, mid: [856, 162] }),
  // The Successor: a block with an exact square hole through it, and nothing in that until another one breaks.
  relief: court('successor', [820, 606], { body: [6, 6, 808, 594], by: 'state', pieces: [] }, 2.6, [370, [6, 14, 379, 586], [354, 6, 460, 567]], { way: { ...STAYS, still: true }, hangs: { at: [440, 365], size: 0.5, along: 1, stands: true } }),
  // The Curfew: a half circle of rail, and two blocks on it: one runs down for each hand that it puts to sleep.
  lightsOutAtNine: court('curfew', [887, 551], { body: [271, 16, 344, 160], by: 'order', pieces: [{ cut: [271, 6, 173, 175], goes: [[-147, 75]], puts: [0], turns: -0.454 }, { cut: [442, 6, 173, 175], goes: [[147, 75]], puts: [1], turns: 0.454 }] }, 3, [398, [6, 40, 406, 505], [391, 36, 490, 470]], { way: { ...STAYS, still: true }, mid: [443, 235] }),
  // Clearance: a line from one edge of the sky to the other, and a small frame that runs along it.
  wipeYourFeet: court('clearance', [1142, 227], { body: [494, 6, 154, 215], by: 'state', always: true, pieces: [{ cut: [494, 6, 154, 215], goes: [[472, -5.6]], puts: [0] }] }, 9, [506, [6, 66, 506, 31], [506, 63, 630, 31]], { way: STAMPS, thick: 120, mid: [571, 112] }),
  // The Edict: three openings one over the other, for what may be done with a hand, and a slab before the one that is forbidden.
  weDontDoThatHere: court('edict', [321, 745], { body: [6, 179, 309, 560], by: 'state', always: true, pieces: [{ cut: [76, 6, 206, 171], goes: [[0, 209], [2, 373], [4, 531]], puts: [0, 1, 2] }] }, 0.98, [147, [6, 179, 154, 560], [134, 179, 181, 546]], { way: STAMPS, mid: [160, 430] }),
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
  properDistance: { made: { t: 'spears', rest: 'heron-ink', strikes: 'heron-ink-strikes', spar: 'heron-ink-neck', high: 26.6, hides: 492, roots: [[478, 396], [478, 396], [478, 396]], neck: { crest: 'heron-ink-crest', at: [528, -84] } }, tied: [566, 686], way: SPEARS, w: 1200, high: 1014, mid: [600, 215], bow: [9, 228], fires: [], ...BITAXI, turn: 0, glass: [650, 440], thick: 260, left: { x: 480, hulls: [], painted: { bow: ['heron-ink-bow', 6, 6, 856, 425], stern: ['heron-ink-strikes', 0, 0, 1200, 1014] } }, long: { far: 3.8, held: 4.2 } },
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
