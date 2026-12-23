// The finds that are painted in her hand, hand and thing in one picture, and the hands she grows, each a whole one of its own (`arm-`). A find that has none yet is held as it was, between the two layers of a hand (`holds.ts`).
import type { Spot } from '../client/fight/arms-types.ts';
import type { Painted } from '../client/hold-hand.ts';
import { has, url } from './art.ts';
import { EMPTY } from './holds.ts';

/** A hand of hers, or of a station, with a part in it. */
export type Handed = Painted & { readonly like: number; readonly heel: number; readonly works: Spot & { readonly way: number }; readonly edge: 'below' | 'left' | 'right' | 'above'; readonly angle: number };
const LIKE = 620;

/** Which picture each part has, by what it does (asked for so, 2026-12-23). Some are named here before they are painted. */
const PICTURE: Readonly<Record<string, string>> = {
  coatHooks: 'hook', readingLamp: 'magnet', frontDoor: 'ram-plate', sorryGun: 'rib-hammer', jackInTheBox: 'ring', goodBoots: 'engine',
  coldHands: 'jaw', tinOpener: 'shears', letterbox: 'shutter', looseOne: 'second-lance', bootScraper: 'ram-head', bigLoudOne: 'stoop',
  doorstop: 'keeper', hatStand: 'perch', longNose: 'long-lance', bagOfBolts: 'net', dogLead: 'keel-line', bilgePump: 'garden-heart', paperweight: 'hull-iron', politeCough: 'quick-spur', fishSlice: 'breakers-saw', kettleLid: 'interdict',
  niceGun: 'wreck-lance', stillTicking: 'slow-fuse',
  teaUrn: 'sap-press', sundayBest: 'rebuttal', oneWithButtons: 'command', captainsChair: 'override', goodSilver: 'flaying-edge', thickSkin: 'arm-bone-plate',
  everybodyPull: 'arm-shared-tendon', raw: 'arm-pain-reflex', itchyPalm: 'arm-training-fibre', whip: 'arm-lash', goodRiddance: 'arm-relay-muscle', cork: 'arm-clot',
  hug: 'arm-stall-grip', holdStill: 'arm-nerve-block', pinkie: 'arm-slender-hand', pouch: 'arm-pouch', mother: 'arm-feeder-artery', handMeDown: 'arm-handover-reflex',
  greenThumb: 'arm-growth-gland', nip: 'arm-bleeding-bud', takeThis: 'arm-wound-lifter', secondBreakfast: 'arm-feeding-palm', giveAHand: 'arm-shed-limb', idleHands: 'arm-storing-tendon',
  boa: 'arm-constrictor', lastGasp: 'arm-final-cramp', milkTeeth: 'arm-budding-palm', heaveHo: 'arm-linked-shoulder', fatLip: 'arm-callus', midwife: 'arm-scar-bud',
  badBlood: 'arm-shared-vein', phantomLimb: 'arm-phantom-limb', tantrum: 'arm-spasm', ticklishBit: 'arm-startle-reflex', hush: 'arm-submission-hold', welcomeAboard: 'arm-graft-bed',
  growingPains: 'arm-mimic-bud', seam: 'arm-suture', sling: 'arm-sling', greatArm: 'arm-great-arm',
};
/**
 * Those that are painted, in dots of the picture; every one of them lies in its file with its forearm coming from below, and all their hands are of one size (asked for so, 2026-12-23):
 * `like` is the height by which the page reckons that size, however high the picture is (`highOf` in `client/hold-hand.ts`).
 * `wrist`: where the forearm goes over into the arm, and `half` as wide as it is there; `heel`: down to here it is her hand, and below it only forearm; `pinch`: the middle of the thing.
 * `works`: where the thing does what it does, and which way it does it. `edge`: over which edge of its picture the arm goes on as it was painted, and `angle`: turned by so much it stands as it was painted.
 * Both ways in radians, 0 up in the file, as a clock goes: turned by `angle` it works towards `works.way + angle`, and the arm goes on from the wrist towards `angle + Math.PI`.
 */
const PAINTED: Readonly<Record<string, Omit<Handed, 'like'>>> = {
  'magnet': { w: 333, h: 620, wrist: { x: 219, y: 577 }, half: 83, heel: 430, pinch: { x: 152, y: 160 }, works: { x: 180, y: 138, way: 0 }, edge: 'below', angle: 0 },
  'ram-plate': { w: 421, h: 630, wrist: { x: 207, y: 588 }, half: 55, heel: 500, pinch: { x: 212, y: 246 }, works: { x: 200, y: 58, way: -0.06 }, edge: 'below', angle: 0 },
  'rib-hammer': { w: 292, h: 620, wrist: { x: 200, y: 577 }, half: 76, heel: 430, pinch: { x: 133, y: 156 }, works: { x: 170, y: 30, way: 0.2 }, edge: 'below', angle: 0 },
  'ring': { w: 369, h: 620, wrist: { x: 188, y: 577 }, half: 70, heel: 430, pinch: { x: 196, y: 142 }, works: { x: 198, y: 172, way: 0 }, edge: 'below', angle: 0 },
  'engine': { w: 331, h: 620, wrist: { x: 231, y: 577 }, half: 73, heel: 430, pinch: { x: 167, y: 172 }, works: { x: 165, y: 15, way: 0.1 }, edge: 'below', angle: 0 },
  'shears': { w: 512, h: 395, wrist: { x: 436, y: 353 }, half: 56, heel: 250, pinch: { x: 172, y: 69 }, works: { x: 92, y: 78, way: -1.56 }, edge: 'below', angle: 0 },
  'shutter': { w: 609, h: 609, wrist: { x: 274, y: 567 }, half: 55, heel: 432, pinch: { x: 298, y: 197 }, works: { x: 298, y: 197, way: 0.04 }, edge: 'below', angle: 0 },
  'ram-head': { w: 500, h: 567, wrist: { x: 247, y: 524 }, half: 64, heel: 505, pinch: { x: 248, y: 189 }, works: { x: 246, y: 15, way: -0.01 }, edge: 'below', angle: 0 },
  'stoop': { w: 399, h: 877, wrist: { x: 108, y: 834 }, half: 44, heel: 790, pinch: { x: 139, y: 351 }, works: { x: 396, y: 33, way: 0.74 }, edge: 'below', angle: 0 },
  'keeper': { w: 311, h: 620, wrist: { x: 208, y: 577 }, half: 76, heel: 400, pinch: { x: 152, y: 128 }, works: { x: 150, y: 20, way: 0.1 }, edge: 'below', angle: 0 },
  'perch': { w: 404, h: 577, wrist: { x: 212, y: 534 }, half: 48, heel: 440, pinch: { x: 212, y: 194 }, works: { x: 210, y: 61, way: -0.01 }, edge: 'below', angle: 0 },
  'long-lance': { w: 309, h: 620, wrist: { x: 123, y: 577 }, half: 59, heel: 490, pinch: { x: 140, y: 257 }, works: { x: 305, y: 2, way: 0.5 }, edge: 'below', angle: 0 },
  'net': { w: 423, h: 620, wrist: { x: 233, y: 577 }, half: 78, heel: 565, pinch: { x: 172, y: 214 }, works: { x: 198, y: 490, way: 3.14 }, edge: 'below', angle: 0 },
  'wreck-lance': { w: 152, h: 651, wrist: { x: 88, y: 609 }, half: 37, heel: 490, pinch: { x: 75, y: 426 }, works: { x: 83, y: 3, way: 0.08 }, edge: 'left', angle: 1.493 },
  'slow-fuse': { w: 327, h: 620, wrist: { x: 206, y: 577 }, half: 81, heel: 430, pinch: { x: 154, y: 159 }, works: { x: 172, y: 169, way: 0 }, edge: 'below', angle: 0 },
  'sap-press': { w: 295, h: 620, wrist: { x: 200, y: 577 }, half: 78, heel: 430, pinch: { x: 118, y: 195 }, works: { x: 163, y: 22, way: 0.2 }, edge: 'below', angle: 0 },
  'rebuttal': { w: 344, h: 612, wrist: { x: 159, y: 570 }, half: 51, heel: 435, pinch: { x: 160, y: 162 }, works: { x: 160, y: 162, way: 0.02 }, edge: 'below', angle: 0 },
  'command': { w: 538, h: 580, wrist: { x: 265, y: 538 }, half: 53, heel: 400, pinch: { x: 265, y: 284 }, works: { x: 265, y: 0, way: 0 }, edge: 'below', angle: 0 },
  'override': { w: 331, h: 620, wrist: { x: 203, y: 577 }, half: 77, heel: 415, pinch: { x: 165, y: 171 }, works: { x: 69, y: 229, way: -1.57 }, edge: 'below', angle: 0 },
  'flaying-edge': { w: 360, h: 620, wrist: { x: 157, y: 577 }, half: 71, heel: 440, pinch: { x: 125, y: 143 }, works: { x: 344, y: 100, way: 1.45 }, edge: 'below', angle: 0 },
  'arm-shared-tendon': { w: 623, h: 620, wrist: { x: 359, y: 590 }, half: 246, heel: 430, pinch: { x: 294, y: 286 }, works: { x: 294, y: 120, way: 0 }, edge: 'below', angle: 0 },
  'arm-relay-muscle': { w: 378, h: 620, wrist: { x: 191, y: 577 }, half: 102, heel: 350, pinch: { x: 174, y: 170 }, works: { x: 174, y: 170, way: 0 }, edge: 'below', angle: 0 },
  'arm-growth-gland': { w: 331, h: 620, wrist: { x: 183, y: 577 }, half: 81, heel: 380, pinch: { x: 162, y: 147 }, works: { x: 162, y: 147, way: 0 }, edge: 'below', angle: 0 },
  'interdict': { w: 592, h: 760, wrist: { x: 443, y: 719 }, half: 37, heel: 655, pinch: { x: 323, y: 320 }, works: { x: 135, y: 155, way: -0.85 }, edge: 'above', angle: -2.289 },
  'hook': { w: 409, h: 734, wrist: { x: 320, y: 687 }, half: 73, heel: 734, pinch: { x: 107, y: 544 }, works: { x: 57, y: 534, way: 0.46 }, edge: 'below', angle: 0 },
  'jaw': { w: 592, h: 500, wrist: { x: 319, y: 458 }, half: 54, heel: 405, pinch: { x: 282, y: 260 }, works: { x: 287, y: 260, way: -0.02 }, edge: 'below', angle: 0 },
  'arm-suture': { w: 605, h: 587, wrist: { x: 291, y: 545 }, half: 52, heel: 445, pinch: { x: 299, y: 116 }, works: { x: 325, y: 113, way: -0.01 }, edge: 'below', angle: 0 },
  'breakers-saw': { w: 286, h: 540, wrist: { x: 153, y: 497 }, half: 89, heel: 440, pinch: { x: 142, y: 145 }, works: { x: 118, y: 130, way: -1.75 }, edge: 'right', angle: -0.969 },
  'quick-spur': { w: 412, h: 483, wrist: { x: 246, y: 441 }, half: 75, heel: 430, pinch: { x: 302, y: 182 }, works: { x: 92, y: 5, way: -1.16 }, edge: 'right', angle: -0.947 },
  'second-lance': { w: 250, h: 774, wrist: { x: 120, y: 732 }, half: 62, heel: 650, pinch: { x: 147, y: 247 }, works: { x: 137, y: 0, way: -0.03 }, edge: 'right', angle: -1.545 },
  'garden-heart': { w: 353, h: 474, wrist: { x: 161, y: 432 }, half: 70, heel: 430, pinch: { x: 163, y: 222 }, works: { x: 162, y: 217, way: -0.96 }, edge: 'left', angle: 0.958 },
  'hull-iron': { w: 407, h: 587, wrist: { x: 181, y: 545 }, half: 64, heel: 455, pinch: { x: 194, y: 224 }, works: { x: 173, y: 186, way: -0.98 }, edge: 'right', angle: -1.86 },
  'keel-line': { w: 504, h: 578, wrist: { x: 279, y: 536 }, half: 54, heel: 490, pinch: { x: 231, y: 216 }, works: { x: 110, y: 38, way: -0.41 }, edge: 'above', angle: -2.731 },
  'arm-sling': { w: 565, h: 535, wrist: { x: 147, y: 493 }, half: 50, heel: 300, pinch: { x: 457, y: 56 }, works: { x: 457, y: 6, way: 0.02 }, edge: 'below', angle: 0 },
};
/** The name of its picture, painted or not. */
export const partOf = (find: string): string | null => PICTURE[find] ?? null;
/** The hand that has this find, and its picture; null: it has none of its own yet. */
export function partIn(find: string): { readonly hand: Handed; readonly src: string } | null { const name = PICTURE[find] ?? '', hand = PAINTED[name]; return hand === undefined ? null : { hand: { ...hand, like: LIKE }, src: url(name.startsWith('arm-') ? name : `part-${name}`) }; }
/** Her hand with this very part, or that is this part, wherever one is shown, at a dock and in the wiki alike: a hand of her own that is not painted yet is a plain one. Null: it was taken and has no picture in a hand yet (asked for so, 2026-12-23). */
export const shownOf = (find: string, family: 'start' | 'grown' | 'taken'): { readonly hand: Painted; readonly src: string } | null => partIn(find) ?? (family === 'taken' ? null : EMPTY);
/** The same find without the hand it is painted in, as it drifts in a wreck field (`loose-`); null: there it is seen in that hand (asked for so, 2026-12-23). */
export function looseOf(find: string): string | null { const name = `loose-${PICTURE[find] ?? ''}`; return has(name) ? url(name) : null; }
