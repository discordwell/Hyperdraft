// The finds that are painted in her hand, hand and thing in one picture, and the hands she grows, each a whole one of its own (`arm-`). A find that has none yet is held as it was, between the two layers of a hand (`holds.ts`).
import type { Spot } from '../client/fight/arms-types.ts';
import type { Painted } from '../client/hold-hand.ts';
import { has, url } from './art.ts';
import { BESIDE, ITSELF } from './beside.ts';
import { HELD } from './body/ink-held.ts';
import { EMPTY, INKED } from './holds.ts';
import { inkOf } from './ink-hands.ts';

/** A hand of hers, or of a station, with a part in it. */
export type Handed = Painted & { /** So wide is this hand over its four knuckles, in dots of its picture. */ readonly knuckles: number; readonly like: number; readonly heel: number; readonly works: Spot & { readonly way: number }; readonly edge: 'below' | 'left' | 'right' | 'above'; readonly angle: number };
/** The height of a picture whose hand is so wide over its knuckles. */
export const LIKE = { high: 620, knuckles: 145 } as const;

/** Which picture each part has, by what it does (asked for so, 2026-12-23). Some are named here before they are painted. */
const PICTURE: Readonly<Record<string, string>> = {
  coatHooks: 'hook', readingLamp: 'magnet', frontDoor: 'ram-plate', sorryGun: 'rib-hammer', jackInTheBox: 'ring', goodBoots: 'engine',
  coldHands: 'jaw', tinOpener: 'shears', letterbox: 'shutter', looseOne: 'second-lance', bootScraper: 'ram-head', bigLoudOne: 'stoop',
  doorstop: 'keeper', wrongWayUp: 'wound-plug', hatStand: 'perch', longNose: 'long-lance', bagOfBolts: 'net', dogLead: 'keel-line', bilgePump: 'garden-heart', paperweight: 'hull-iron', politeCough: 'quick-spur', fishSlice: 'breakers-saw', kettleLid: 'interdict',
  niceGun: 'wreck-lance', stillTicking: 'slow-fuse', somebodysAnchor: 'chain-flail', churchOrgan: 'full-volley', halfABridge: 'pair-line', dinnerGong: 'reprisal',
  teaUrn: 'sap-press', sundayBest: 'rebuttal', oneWithButtons: 'command', captainsChair: 'override', goodSilver: 'flaying-edge', thickSkin: 'arm-bone-plate',
  everybodyPull: 'arm-shared-tendon', raw: 'arm-pain-reflex', itchyPalm: 'arm-training-fibre', whip: 'arm-lash', goodRiddance: 'arm-relay-muscle', cork: 'arm-clot',
  hug: 'arm-stall-grip', holdStill: 'arm-nerve-block', pinkie: 'arm-slender-hand', pouch: 'arm-pouch', mother: 'arm-feeder-artery', handMeDown: 'arm-handover',
  greenThumb: 'arm-growth-gland', nip: 'arm-bleeding-bud', takeThis: 'arm-wound-lifter', secondBreakfast: 'arm-feeding-palm', giveAHand: 'arm-shed-limb', idleHands: 'arm-storing-tendon',
  boa: 'arm-constrictor', lastGasp: 'arm-final-cramp', milkTeeth: 'arm-budding-palm', heaveHo: 'arm-linked-shoulder', fatLip: 'arm-callus', midwife: 'arm-scar-bud',
  badBlood: 'arm-shared-vein', phantomLimb: 'arm-phantom-limb', tantrum: 'arm-spasm', ticklishBit: 'arm-startle-reflex', hush: 'arm-submission-hold', welcomeAboard: 'arm-graft-bed',
  growingPains: 'arm-mimic-bud', wisdomTooth: 'arm-late-bud', seam: 'arm-suture', sling: 'arm-sling', afterYou: 'arm-offering-hand', greatArm: 'arm-great-arm',
  fingerLadder: 'arm-finger-ladder', graspReflex: 'arm-grasp-reflex', armInArm: 'arm-in-arm', crackTheWhip: 'arm-whip', tugOfWar: 'winch', trapeze: 'trapeze',
  lap: 'arm-cradle', finger: 'arm-finger', neverLetGo: 'arm-locking-tendon', newborn: 'arm-new-hand', itStuck: 'arm-settling-copy',
};
/**
 * New ones: the picture each is to have, and the one that stands there until it does. When it comes, its row under `PAINTED` is all it needs
 * (asked for so, 2026-12-24). `fight-` and `grip-` go by the same names.
 */
const SOON: Readonly<Record<string, readonly [its: string, until: string]>> = {
  breastbone: ['arm-breastbone', 'arm-settling-copy'],
  cargoVise: ['cargo-vise', 'jaw'],
  inTow: ['in-tow', 'pair-line'], keelhaul: ['keelhaul', 'chain-flail'],
  deadAhead: ['arm-dead-ahead', 'arm-locking-tendon'], falseRib: ['arm-false-rib', 'arm-training-fibre'],
  softSpot: ['arm-thin-skin', 'arm-callus'], gullet: ['arm-gullet', 'arm-feeding-palm'],
  pileUp: ['pile-up', 'wound-plug'], convoyLine: ['convoy-line', 'pair-line'], burningGlass: ['burning-glass', 'reprisal'],
};
/**
 * Those that are painted, in dots of the picture; every one of them lies in its file with its forearm coming from below, and all their hands are of one size (asked for so, 2026-12-23):
 * `like`, reckoned from `knuckles`, is the height by which the page reckons that size, however high the picture is (`highOf` in `client/hold-hand.ts`).
 * `knuckles`: so wide the hand is over its four knuckles, seen straight on them, or 4 times its index finger where it is turned: by this one number all hands are of one size on a page, with a tool or without (`bench/knuckles.py` measures it over all rows).
 * `wrist`: where the forearm goes over into the arm, and `half` as wide as it is there; `heel`: down to here it is her hand, and below it only forearm; `pinch`: the middle of the thing.
 * `works`: where the thing does what it does, and which way it does it. `edge`: over which edge of its picture the arm goes on as it was painted, and `angle`: turned by so much it stands as it was painted.
 * Both ways in radians, 0 up in the file, as a clock goes: turned by `angle` it works towards `works.way + angle`, and the arm goes on from the wrist towards `angle + Math.PI`.
 */
const PAINTED: Readonly<Record<string, Omit<Handed, 'like'>>> = {
  'magnet': { w: 493, h: 513, knuckles: 150, wrist: { x: 240, y: 470 }, half: 56, heel: 400, pinch: { x: 247, y: 225 }, works: { x: 247, y: 225, way: -0.05 }, edge: 'below', angle: 0 },
  'ram-plate': { w: 421, h: 630, knuckles: 185, wrist: { x: 207, y: 588 }, half: 55, heel: 500, pinch: { x: 212, y: 246 }, works: { x: 200, y: 58, way: -0.06 }, edge: 'below', angle: 0 },
  'rib-hammer': { w: 292, h: 620, knuckles: 180, wrist: { x: 200, y: 577 }, half: 76, heel: 430, pinch: { x: 133, y: 156 }, works: { x: 170, y: 30, way: 0.2 }, edge: 'below', angle: 0 },
  'ring': { w: 369, h: 620, knuckles: 180, wrist: { x: 188, y: 577 }, half: 70, heel: 430, pinch: { x: 196, y: 142 }, works: { x: 198, y: 172, way: 0 }, edge: 'below', angle: 0 },
  'engine': { w: 285, h: 462, knuckles: 155, wrist: { x: 142, y: 420 }, half: 80, set: true, heel: 400, pinch: { x: 136, y: 147 }, works: { x: 131, y: 11, way: -0.03 }, edge: 'below', angle: 0 },
  'shears': { w: 512, h: 395, knuckles: 150, wrist: { x: 436, y: 353 }, half: 56, heel: 250, pinch: { x: 172, y: 69 }, works: { x: 92, y: 78, way: -1.56 }, edge: 'below', angle: 0 },
  'shutter': { w: 609, h: 609, knuckles: 157, wrist: { x: 274, y: 567 }, half: 55, heel: 432, pinch: { x: 298, y: 197 }, works: { x: 298, y: 197, way: 0.04 }, edge: 'below', angle: 0 },
  'ram-head': { w: 500, h: 567, knuckles: 180, wrist: { x: 247, y: 524 }, half: 64, heel: 505, pinch: { x: 248, y: 189 }, works: { x: 246, y: 15, way: -0.01 }, edge: 'below', angle: 0 },
  'stoop': { w: 399, h: 877, knuckles: 120, wrist: { x: 108, y: 834 }, half: 44, heel: 790, pinch: { x: 139, y: 351 }, works: { x: 396, y: 33, way: 0.74 }, edge: 'below', angle: 0 },
  'keeper': { w: 468, h: 393, knuckles: 130, wrist: { x: 414, y: 350 }, half: 45, heel: 215, pinch: { x: 89, y: 117 }, works: { x: 89, y: 117, way: -1.62 }, edge: 'below', angle: 0 },
  'perch': { w: 404, h: 577, knuckles: 132, wrist: { x: 212, y: 534 }, half: 48, heel: 440, pinch: { x: 212, y: 194 }, works: { x: 210, y: 61, way: -0.01 }, edge: 'below', angle: 0 },
  'long-lance': { w: 804, h: 589, knuckles: 70, wrist: { x: 751, y: 547 }, half: 20, heel: 490, pinch: { x: 397, y: 221 }, works: { x: 6, y: 4, way: -1.01 }, edge: 'below', angle: 0.228 },
  'net': { w: 423, h: 620, knuckles: 180, wrist: { x: 233, y: 577 }, half: 78, heel: 565, pinch: { x: 172, y: 214 }, works: { x: 198, y: 490, way: 3.14 }, edge: 'below', angle: 0 },
  'wreck-lance': { w: 152, h: 651, knuckles: 108, wrist: { x: 88, y: 609 }, half: 37, heel: 490, pinch: { x: 75, y: 426 }, works: { x: 83, y: 3, way: 0.08 }, edge: 'left', angle: 1.493 },
  'slow-fuse': { w: 383, h: 501, knuckles: 138, wrist: { x: 98, y: 458 }, half: 50, heel: 320, pinch: { x: 188, y: 125 }, works: { x: 188, y: 125, way: 0.02 }, edge: 'below', angle: 0 },
  'sap-press': { w: 607, h: 584, knuckles: 140, wrist: { x: 295, y: 542 }, half: 45, heel: 470, pinch: { x: 294, y: 142 }, works: { x: 294, y: 142, way: 0.02 }, edge: 'below', angle: 0 },
  'rebuttal': { w: 344, h: 612, knuckles: 145, wrist: { x: 159, y: 570 }, half: 51, heel: 435, pinch: { x: 160, y: 162 }, works: { x: 160, y: 162, way: 0.02 }, edge: 'below', angle: 0 },
  'command': { w: 538, h: 580, knuckles: 145, wrist: { x: 265, y: 538 }, half: 53, heel: 400, pinch: { x: 265, y: 284 }, works: { x: 265, y: 0, way: 0 }, edge: 'below', angle: 0 },
  'override': { w: 257, h: 456, knuckles: 155, wrist: { x: 128, y: 413 }, half: 66, heel: 325, pinch: { x: 121, y: 143 }, works: { x: 5, y: 4, way: -0.57 }, edge: 'below', angle: 0 },
  'flaying-edge': { w: 419, h: 520, knuckles: 150, wrist: { x: 280, y: 477 }, half: 57, heel: 385, pinch: { x: 131, y: 273 }, works: { x: 5, y: 386, way: -1.55 }, edge: 'below', angle: 0 },
  'arm-shared-tendon': { w: 623, h: 620, knuckles: 160, wrist: { x: 359, y: 590 }, half: 246, heel: 430, pinch: { x: 294, y: 286 }, works: { x: 294, y: 120, way: 0 }, edge: 'below', angle: 0 },
  'arm-relay-muscle': { w: 667, h: 620, knuckles: 160, wrist: { x: 58, y: 577 }, half: 53, heel: 300, pinch: { x: 240, y: 240 }, works: { x: 500, y: 240, way: 1.57 }, edge: 'below', angle: 0 },
  'arm-growth-gland': { w: 469, h: 417, knuckles: 125, wrist: { x: 42, y: 374 }, half: 43, heel: 250, pinch: { x: 276, y: 91 }, works: { x: 345, y: 13, way: -0.09 }, edge: 'below', angle: 0.089 },
  'interdict': { w: 592, h: 760, knuckles: 105, wrist: { x: 443, y: 719 }, half: 37, heel: 655, pinch: { x: 323, y: 320 }, works: { x: 135, y: 155, way: -0.85 }, edge: 'above', angle: -2.289 },
  'hook': { w: 409, h: 734, knuckles: 155, wrist: { x: 320, y: 687 }, half: 73, heel: 734, pinch: { x: 107, y: 544 }, works: { x: 57, y: 534, way: 0.46 }, edge: 'below', angle: 0 },
  'jaw': { w: 592, h: 500, knuckles: 155, wrist: { x: 319, y: 458 }, half: 54, heel: 405, pinch: { x: 282, y: 260 }, works: { x: 287, y: 260, way: -0.02 }, edge: 'below', angle: 0 },
  'breakers-saw': { w: 286, h: 540, knuckles: 155, wrist: { x: 153, y: 497 }, half: 89, heel: 440, pinch: { x: 142, y: 145 }, works: { x: 118, y: 130, way: -1.75 }, edge: 'right', angle: -0.969 },
  'quick-spur': { w: 412, h: 483, knuckles: 175, wrist: { x: 246, y: 441 }, half: 75, heel: 430, pinch: { x: 302, y: 182 }, works: { x: 92, y: 5, way: -1.16 }, edge: 'right', angle: -0.947 },
  'second-lance': { w: 250, h: 774, knuckles: 155, wrist: { x: 120, y: 732 }, half: 62, heel: 650, pinch: { x: 147, y: 247 }, works: { x: 137, y: 0, way: -0.03 }, edge: 'right', angle: -1.545 },
  'garden-heart': { w: 353, h: 474, knuckles: 195, wrist: { x: 161, y: 432 }, half: 70, heel: 430, pinch: { x: 163, y: 222 }, works: { x: 162, y: 217, way: -0.96 }, edge: 'left', angle: 0.958 },
  'hull-iron': { w: 407, h: 587, knuckles: 185, wrist: { x: 181, y: 545 }, half: 64, heel: 455, pinch: { x: 194, y: 224 }, works: { x: 173, y: 186, way: -0.98 }, edge: 'right', angle: -1.86 },
  'keel-line': { w: 504, h: 578, knuckles: 180, wrist: { x: 279, y: 536 }, half: 54, heel: 490, pinch: { x: 231, y: 216 }, works: { x: 110, y: 38, way: -0.41 }, edge: 'above', angle: -2.731 },
  'wound-plug': { w: 397, h: 682, knuckles: 150, wrist: { x: 177, y: 636 }, half: 45, heel: 568, pinch: { x: 200, y: 291 }, works: { x: 200, y: 145, way: 0 }, edge: 'right', angle: -1.571 },
  'chain-flail': { w: 546, h: 390, knuckles: 150, wrist: { x: 473, y: 352 }, half: 44, heel: 304, pinch: { x: 285, y: 150 }, works: { x: 41, y: 41, way: -1.0 }, edge: 'left', angle: 2.147 },
  'full-volley': { w: 616, h: 377, knuckles: 150, wrist: { x: 280, y: 362 }, half: 48, set: true, heel: 333, pinch: { x: 290, y: 203 }, works: { x: 290, y: 109, way: -0.314 }, edge: 'below', angle: -0.314 },
  'pair-line': { w: 631, h: 497, knuckles: 130, wrist: { x: 242, y: 455 }, half: 42, heel: 422, pinch: { x: 244, y: 228 }, works: { x: 244, y: 162, way: 0 }, edge: 'above', angle: 3.142 },
  'reprisal': { w: 634, h: 488, knuckles: 140, wrist: { x: 360, y: 463 }, half: 47, set: true, heel: 406, pinch: { x: 208, y: 203 }, works: { x: 208, y: 169, way: 0 }, edge: 'right', angle: -0.75 },
  'arm-sling': { w: 565, h: 535, knuckles: 120, wrist: { x: 147, y: 493 }, half: 50, heel: 300, pinch: { x: 457, y: 56 }, works: { x: 457, y: 6, way: 0.02 }, edge: 'below', angle: 0 },
  'arm-clot': { w: 485, h: 502, knuckles: 145, wrist: { x: 227, y: 459 }, half: 46, set: true, heel: 335, pinch: { x: 243, y: 196 }, works: { x: 243, y: 196, way: 0.00 }, edge: 'below', angle: 0 },
  'arm-offering-hand': { w: 712, h: 336, knuckles: 118, wrist: { x: 485, y: 294 }, half: 42, heel: 165, pinch: { x: 445, y: 51 }, works: { x: 2, y: 90, way: -1.64 }, edge: 'below', angle: 0.073 },
  'arm-callus': { w: 227, h: 415, knuckles: 145, wrist: { x: 97, y: 373 }, half: 64, heel: 300, pinch: { x: 103, y: 197 }, works: { x: 103, y: 197, way: 0.03 }, edge: 'below', angle: 0 },
  'arm-nerve-block': { w: 487, h: 423, knuckles: 135, wrist: { x: 128, y: 380 }, half: 42, heel: 240, pinch: { x: 245, y: 178 }, works: { x: 243, y: 205, way: -3.05 }, edge: 'below', angle: -0.096 },
  'arm-slender-hand': { w: 204, h: 783, knuckles: 75, wrist: { x: 92, y: 405 }, half: 16, heel: 190, pinch: { x: 96, y: 91 }, works: { x: 48, y: 70, way: -0.29 }, edge: 'below', angle: 0 },
  'arm-stall-grip': { w: 468, h: 480, knuckles: 155, wrist: { x: 207, y: 438 }, half: 53, heel: 390, pinch: { x: 233, y: 173 }, works: { x: 234, y: 157, way: 0.02 }, edge: 'below', angle: 0 },
  'arm-suture': { w: 444, h: 466, knuckles: 140, wrist: { x: 154, y: 424 }, half: 46, heel: 366, pinch: { x: 217, y: 126 }, works: { x: 217, y: 126, way: -0.01 }, edge: 'below', angle: 0 },
  'arm-final-cramp': { w: 273, h: 398, knuckles: 165, wrist: { x: 129, y: 355 }, half: 19, heel: 265, pinch: { x: 137, y: 87 }, works: { x: 137, y: 45, way: 0.00 }, edge: 'below', angle: 0 },
  'arm-bleeding-bud': { w: 455, h: 501, knuckles: 135, wrist: { x: 140, y: 458 }, half: 51, heel: 300, pinch: { x: 207, y: 132 }, works: { x: 205, y: 13, way: -0.01 }, edge: 'below', angle: 0 },
  'arm-late-bud': { w: 376, h: 532, knuckles: 170, wrist: { x: 186, y: 490 }, half: 32, heel: 300, pinch: { x: 188, y: 126 }, works: { x: 188, y: 126, way: -0.02 }, edge: 'below', angle: 0 },
  'arm-linked-shoulder': { w: 339, h: 513, knuckles: 112, wrist: { x: 157, y: 471 }, half: 59, heel: 430, pinch: { x: 169, y: 264 }, works: { x: 168, y: 99, way: -0.01 }, edge: 'below', angle: 0 },
  'arm-shed-limb': { w: 374, h: 455, knuckles: 130, wrist: { x: 179, y: 412 }, half: 70, heel: 300, pinch: { x: 187, y: 119 }, works: { x: 50, y: 54, way: -1.36 }, edge: 'below', angle: 0 },
  'arm-budding-palm': { w: 401, h: 500, knuckles: 150, wrist: { x: 53, y: 453 }, half: 52, heel: 280, pinch: { x: 205, y: 137 }, works: { x: 322, y: 384, way: 3.14 }, edge: 'below', angle: 0 },
  'arm-pouch': { w: 257, h: 491, knuckles: 130, wrist: { x: 104, y: 448 }, half: 65, heel: 370, pinch: { x: 138, y: 175 }, works: { x: 138, y: 175, way: 0.00 }, edge: 'below', angle: 0 },
  'arm-bone-plate': { w: 510, h: 308, knuckles: 95, wrist: { x: 440, y: 266 }, half: 45, heel: 175, pinch: { x: 290, y: 54 }, works: { x: 290, y: 21, way: -0.01 }, edge: 'below', angle: 0 },
  'arm-constrictor': { w: 554, h: 381, knuckles: 115, wrist: { x: 248, y: 339 }, half: 40, heel: 185, pinch: { x: 279, y: 98 }, works: { x: 279, y: 98, way: -0.03 }, edge: 'below', angle: 0 },
  'arm-feeder-artery': { w: 271, h: 506, knuckles: 132, wrist: { x: 71, y: 464 }, half: 49, heel: 440, pinch: { x: 103, y: 247 }, works: { x: 188, y: 56, way: 0.35 }, edge: 'below', angle: 0 },
  'arm-feeding-palm': { w: 209, h: 483, knuckles: 145, wrist: { x: 103, y: 440 }, half: 68, heel: 240, pinch: { x: 106, y: 85 }, works: { x: 106, y: 85, way: -0.01 }, edge: 'below', angle: 0 },
  'arm-pain-reflex': { w: 340, h: 450, knuckles: 142, wrist: { x: 266, y: 408 }, half: 52, heel: 370, pinch: { x: 123, y: 160 }, works: { x: 2, y: 127, way: -1.84 }, edge: 'below', angle: 0.273 },
  'arm-storing-tendon': { w: 260, h: 493, knuckles: 116, wrist: { x: 56, y: 451 }, half: 50, heel: 355, pinch: { x: 55, y: 248 }, works: { x: 214, y: 173, way: 2.84 }, edge: 'below', angle: 0 },
  'arm-wound-lifter': { w: 364, h: 517, knuckles: 135, wrist: { x: 296, y: 474 }, half: 51, heel: 395, pinch: { x: 182, y: 152 }, works: { x: 200, y: 261, way: -0.16 }, edge: 'below', angle: 0.16 },
  'arm-handover': { w: 293, h: 570, knuckles: 105, wrist: { x: 92, y: 529 }, half: 45, heel: 450, pinch: { x: 118, y: 231 }, works: { x: 118, y: 231, way: -0.02 }, edge: 'below', angle: 0 },
  'arm-lash': { w: 630, h: 423, knuckles: 95, wrist: { x: 495, y: 381 }, half: 43, heel: 300, pinch: { x: 298, y: 139 }, works: { x: 7, y: 241, way: -2.42 }, edge: 'below', angle: 0.288 },
  'arm-training-fibre': { w: 465, h: 421, knuckles: 118, wrist: { x: 266, y: 379 }, half: 57, heel: 270, pinch: { x: 232, y: 68 }, works: { x: 325, y: 80, way: 0.01 }, edge: 'below', angle: 0 },
  'arm-cradle': { w: 428, h: 567, knuckles: 125, wrist: { x: 159, y: 525 }, half: 44, heel: 320, pinch: { x: 211, y: 142 }, works: { x: 210, y: 24, way: -0.01 }, edge: 'below', angle: 0 },
  'arm-graft-bed': { w: 311, h: 500, knuckles: 140, wrist: { x: 153, y: 457 }, half: 43, heel: 320, pinch: { x: 128, y: 170 }, works: { x: 128, y: 170, way: -0.15 }, edge: 'below', angle: 0.146 },
  'arm-locking-tendon': { w: 225, h: 440, knuckles: 150, wrist: { x: 98, y: 399 }, half: 40, heel: 275, pinch: { x: 95, y: 89 }, works: { x: 96, y: 4, way: 0.00 }, edge: 'below', angle: 0 },
  'arm-mimic-bud': { w: 537, h: 550, knuckles: 112, wrist: { x: 262, y: 508 }, half: 45, heel: 310, pinch: { x: 268, y: 138 }, works: { x: 268, y: 138, way: 0.00 }, edge: 'below', angle: 0 },
  'arm-shared-vein': { w: 516, h: 487, knuckles: 130, wrist: { x: 235, y: 445 }, half: 41, heel: 320, pinch: { x: 255, y: 168 }, works: { x: 271, y: 28, way: 0.07 }, edge: 'below', angle: 0 },
  'arm-submission-hold': { w: 319, h: 476, knuckles: 170, wrist: { x: 149, y: 433 }, half: 42, heel: 320, pinch: { x: 160, y: 105 }, works: { x: 160, y: 7, way: 0.00 }, edge: 'below', angle: 0 },
  'arm-finger': { w: 480, h: 523, knuckles: 150, wrist: { x: 74, y: 481 }, half: 42, heel: 270, pinch: { x: 322, y: 291 }, works: { x: 316, y: 119, way: 3.14 }, edge: 'below', angle: 0 },
  'arm-great-arm': { w: 379, h: 607, knuckles: 140, wrist: { x: 175, y: 565 }, half: 46, heel: 260, pinch: { x: 190, y: 101 }, works: { x: 190, y: 29, way: 0.00 }, edge: 'below', angle: 0 },
  'arm-new-hand': { w: 349, h: 619, knuckles: 140, wrist: { x: 142, y: 577 }, half: 43, heel: 420, pinch: { x: 136, y: 240 }, works: { x: 166, y: 1, way: 0.00 }, edge: 'below', angle: 0 },
  'arm-scar-bud': { w: 324, h: 508, knuckles: 150, wrist: { x: 167, y: 466 }, half: 46, heel: 330, pinch: { x: 168, y: 160 }, works: { x: 168, y: 160, way: 0.00 }, edge: 'below', angle: 0 },
  'arm-spasm': { w: 503, h: 590, knuckles: 120, wrist: { x: 46, y: 548 }, half: 42, heel: 350, pinch: { x: 172, y: 212 }, works: { x: 277, y: 186, way: 1.58 }, edge: 'below', angle: 0 },
  'arm-startle-reflex': { w: 453, h: 596, knuckles: 135, wrist: { x: 217, y: 553 }, half: 37, heel: 400, pinch: { x: 225, y: 217 }, works: { x: 225, y: 217, way: -0.00 }, edge: 'below', angle: 0 },
  'arm-phantom-limb': { w: 308, h: 590, knuckles: 150, wrist: { x: 118, y: 548 }, half: 36, heel: 380, pinch: { x: 157, y: 206 }, works: { x: 157, y: 206, way: -0.01 }, edge: 'below', angle: 0 },
  'arm-settling-copy': { w: 245, h: 533, knuckles: 145, wrist: { x: 96, y: 491 }, half: 43, heel: 340, pinch: { x: 87, y: 238 }, works: { x: 87, y: 238, way: -0.01 }, edge: 'below', angle: 0 },
  'arm-breastbone': { w: 478, h: 569, knuckles: 145, wrist: { x: 211, y: 527 }, half: 49, heel: 410, pinch: { x: 232, y: 223 }, works: { x: 232, y: 199, way: -0.01 }, edge: 'below', angle: 0 },
  'arm-false-rib': { w: 445, h: 600, knuckles: 150, wrist: { x: 217, y: 558 }, half: 58, heel: 440, pinch: { x: 254, y: 177 }, works: { x: 254, y: 177, way: -0.00 }, edge: 'below', angle: 0 },
  'arm-gullet': { w: 528, h: 582, knuckles: 150, wrist: { x: 250, y: 566 }, half: 54, heel: 515, pinch: { x: 260, y: 145 }, works: { x: 260, y: 145, way: 0.01 }, edge: 'below', angle: 0 },
  'burning-glass': { w: 892, h: 584, knuckles: 160, wrist: { x: 367, y: 542 }, half: 60, heel: 470, pinch: { x: 354, y: 143 }, works: { x: 767, y: 307, way: 1.96 }, edge: 'below', angle: 0.398 },
  'cargo-vise': { w: 602, h: 356, knuckles: 165, wrist: { x: 256, y: 314 }, half: 68, heel: 256, pinch: { x: 257, y: 145 }, works: { x: 257, y: 145, way: 0.00 }, edge: 'below', angle: 0 },
  'convoy-line': { w: 300, h: 589, knuckles: 120, wrist: { x: 217, y: 547 }, half: 69, heel: 440, pinch: { x: 114, y: 143 }, works: { x: 221, y: 239, way: -0.46 }, edge: 'left', angle: 1.69 },
  'in-tow': { w: 593, h: 903, knuckles: 135, wrist: { x: 513, y: 861 }, half: 57, heel: 808, pinch: { x: 238, y: 476 }, works: { x: 420, y: 529, way: -1.61 }, edge: 'right', angle: -1.535 },
  'pile-up': { w: 603, h: 470, knuckles: 160, wrist: { x: 349, y: 428 }, half: 74, heel: 366, pinch: { x: 297, y: 119 }, works: { x: 297, y: 119, way: 0.00 }, edge: 'below', angle: 0 },
  'arm-dead-ahead': { w: 715, h: 425, knuckles: 150, wrist: { x: 351, y: 383 }, half: 47, heel: 330, pinch: { x: 276, y: 143 }, works: { x: 112, y: 138, way: -1.57 }, edge: 'below', angle: 0 },
  'arm-thin-skin': { w: 441, h: 436, knuckles: 145, wrist: { x: 218, y: 394 }, half: 48, heel: 340, pinch: { x: 222, y: 240 }, works: { x: 222, y: 240, way: -0.00 }, edge: 'below', angle: 0 },
  'keelhaul': { w: 473, h: 820, knuckles: 205, wrist: { x: 153, y: 778 }, half: 69, heel: 697, pinch: { x: 251, y: 288 }, works: { x: 302, y: 145, way: 0.42 }, edge: 'right', angle: -1.571 },
};
/** In ink every page shows the very hand that hangs on her arm in a fight, with its fingers up where its arm comes from below (asked for so, 2026-12-26). Null: this part has none. */
const HANDS_UP: Readonly<Record<string, { readonly pinch: readonly number[]; readonly left: readonly number[]; readonly right: readonly number[]; readonly top: number }>> = HELD;
function inkIn(find: string): { readonly hand: Handed; readonly src: string } | null {
  const name = inkOf(find), at = name === null ? undefined : HANDS_UP[name]; if (at === undefined) return null;
  const [x, y] = at.pinch as [number, number]; return { hand: { ...INKED, pinch: { x, y }, works: { x, y: at.top, way: 0 }, edge: 'below', angle: 0 }, src: url(`part-ink-${name}`) };
}
/** The name of its picture, painted or not. */
export const partOf = (find: string): string | null => { const soon = SOON[find]; return soon === undefined ? (PICTURE[find] ?? null) : PAINTED[soon[0]] === undefined ? soon[1] : soon[0]; };
/** Its own picture is still to come: the one of another part stands there. */
export const standsIn = (find: string): boolean => SOON[find] !== undefined && partOf(find) !== SOON[find][0];
/** The name of the picture it has in a fight. There a hand is empty and small: one whose own picture holds a caught ship, and that is not painted empty yet (`fight-`, `grip-`), is there still by the one that stood in for it (asked for so, 2026-12-24). */
export function inFight(find: string): string | null { const name = partOf(find), soon = SOON[find]; return name === null || soon === undefined || has(name.startsWith('arm-') ? name.replace('arm-', 'fight-') : `grip-${name}`) ? name : soon[1]; }
/** The hand on this picture. */
export function handOf(name: string): Handed | null { const hand = PAINTED[name]; return hand === undefined ? null : { ...hand, like: (LIKE.high * hand.knuckles) / LIKE.knuckles }; }
/** The hand that has this find, and its picture; null: it has none of its own yet. */
export function partIn(find: string): { readonly hand: Handed; readonly src: string } | null { const ink = inkIn(find); if (ink !== null) return ink; const name = partOf(find) ?? '', hand = handOf(name); return hand === null ? null : { hand, src: url(name.startsWith('arm-') ? name : `part-${name}`) }; }
/** Every part that has a painted hand of its own. */
export const inHands = (): readonly string[] => [...Object.keys(PICTURE), ...Object.keys(SOON)].filter((id) => partIn(id) !== null);
/** How far its picture goes out to both sides of the wrist (`beside.ts`). */
export const outlineOf = (find: string): (typeof BESIDE)[string] | null => { const at = inkIn(find) === null ? undefined : HANDS_UP[inkOf(find)!]; return at === undefined ? (BESIDE[partOf(find) ?? ''] ?? null) : [at.left, at.right]; };
/** How far its hand goes by itself to the left and to the right of its wrist, and how far up from there. */
export const itselfOf = (find: string): (typeof ITSELF)[string] | null => { const at = inkIn(find) === null ? undefined : HANDS_UP[inkOf(find)!]; return at === undefined ? (ITSELF[partOf(find) ?? ''] ?? null) : [Math.max(...at.left), Math.max(...at.right), INKED.h - at.top]; };
/** Her hand with this very part, or that is this part, wherever one is shown, at a dock and in the wiki alike: a hand of her own that is not painted yet is a plain one. Null: it was taken and has no picture in a hand yet (asked for so, 2026-12-23). */
export const shownOf = (find: string, family: 'start' | 'grown' | 'taken'): { readonly hand: Painted; readonly src: string } | null => partIn(find) ?? (family === 'taken' ? null : EMPTY);
/** The piece of it that stands on her strip; null: it has none yet. */
export function pieceIn(find: string): string | null { const name = `seat-${find}`; return has(name) ? url(name) : null; }
/** The same find without the hand it is painted in, as it drifts in a wreck field (`loose-`); null: there it is seen in that hand (asked for so, 2026-12-23). */
export function looseOf(find: string): string | null { const name = `loose-${partOf(find) ?? ''}`; return has(name) ? url(name) : null; }
