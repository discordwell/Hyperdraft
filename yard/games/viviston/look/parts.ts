// The finds that are painted in her hand, hand and thing in one picture. A find that has none yet is held as it was, between the two layers of a hand (`holds.ts`).
import type { Painted } from '../client/hold-hand.ts';
import { url } from './art.ts';

/** Which picture each find has, by what it does (asked for so, 2026-12-23). Some are named here before they are painted. */
const PICTURE: Readonly<Record<string, string>> = {
  coatHooks: 'hook', readingLamp: 'magnet', frontDoor: 'ram-plate', sorryGun: 'rib-hammer', jackInTheBox: 'ring', goodBoots: 'engine',
  coldHands: 'jaw', tinOpener: 'shears', letterbox: 'shutter', looseOne: 'lance', bootScraper: 'ram-head', bigLoudOne: 'stoop',
  doorstop: 'keeper', hatStand: 'perch', longNose: 'long-lance', bagOfBolts: 'net', niceGun: 'wreck-lance', stillTicking: 'slow-fuse',
  teaUrn: 'sap-press', sundayBest: 'rebuttal', oneWithButtons: 'command', captainsChair: 'override', goodSilver: 'flaying-edge',
};
/** Those that are painted, in dots of the picture. `wrist`: where its forearm goes over into the arm, and `half` as wide as it is there; `pinch`: the middle of the thing. */
const PAINTED: Readonly<Record<string, Painted>> = {
  'perch': { w: 369, h: 620, wrist: { x: 197, y: 577 }, half: 82, pinch: { x: 150, y: 83 } },
  'override': { w: 331, h: 620, wrist: { x: 203, y: 577 }, half: 77, pinch: { x: 165, y: 171 } },
  'flaying-edge': { w: 360, h: 620, wrist: { x: 157, y: 577 }, half: 71, pinch: { x: 125, y: 143 } },
  'hook': { w: 249, h: 620, wrist: { x: 172, y: 577 }, half: 53, pinch: { x: 131, y: 146 } },
  'magnet': { w: 333, h: 620, wrist: { x: 219, y: 577 }, half: 83, pinch: { x: 152, y: 160 } },
  'ram-plate': { w: 366, h: 620, wrist: { x: 221, y: 577 }, half: 70, pinch: { x: 181, y: 206 } },
  'rib-hammer': { w: 292, h: 620, wrist: { x: 200, y: 577 }, half: 76, pinch: { x: 133, y: 156 } },
  'ring': { w: 369, h: 620, wrist: { x: 188, y: 577 }, half: 70, pinch: { x: 196, y: 142 } },
  'engine': { w: 331, h: 620, wrist: { x: 231, y: 577 }, half: 73, pinch: { x: 167, y: 172 } },
  'jaw': { w: 295, h: 620, wrist: { x: 177, y: 577 }, half: 69, pinch: { x: 129, y: 176 } },
  'shears': { w: 258, h: 620, wrist: { x: 186, y: 577 }, half: 60, pinch: { x: 127, y: 199 } },
  'shutter': { w: 379, h: 620, wrist: { x: 207, y: 577 }, half: 71, pinch: { x: 201, y: 146 } },
  'ram-head': { w: 285, h: 620, wrist: { x: 179, y: 577 }, half: 75, pinch: { x: 130, y: 141 } },
  'stoop': { w: 338, h: 620, wrist: { x: 133, y: 577 }, half: 55, pinch: { x: 97, y: 289 } },
  'keeper': { w: 311, h: 620, wrist: { x: 208, y: 577 }, half: 76, pinch: { x: 152, y: 128 } },
  'long-lance': { w: 309, h: 620, wrist: { x: 123, y: 577 }, half: 59, pinch: { x: 140, y: 257 } },
  'slow-fuse': { w: 327, h: 620, wrist: { x: 206, y: 577 }, half: 81, pinch: { x: 154, y: 159 } },
  'sap-press': { w: 295, h: 620, wrist: { x: 200, y: 577 }, half: 78, pinch: { x: 118, y: 195 } },
  'rebuttal': { w: 324, h: 620, wrist: { x: 209, y: 577 }, half: 83, pinch: { x: 145, y: 165 } },
  'command': { w: 332, h: 620, wrist: { x: 199, y: 577 }, half: 78, pinch: { x: 151, y: 140 } },
};
/** The name of its picture, painted or not. */
export const partOf = (find: string): string | null => PICTURE[find] ?? null;
/** The hand that has this find, and its picture; null: it has none of its own yet. */
export function partIn(find: string): { readonly hand: Painted; readonly src: string } | null { const name = PICTURE[find] ?? '', hand = PAINTED[name]; return hand === undefined ? null : { hand, src: url(`part-${name}`) }; }
