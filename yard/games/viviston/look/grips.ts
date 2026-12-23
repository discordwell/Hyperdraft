// Her hands with the parts they keep, in the fight: the picture one was handed at a dock, turned so that its arm comes from the left. Written by a tool from the painted ones.
import { partOf } from './parts.ts';

type At = readonly [number, number];
/** In dots of the picture. `wrist` and `whole`: where its forearm comes in and where it is wholly there, with the middle and half the breadth of it; `heel`: the heel of the hand, on which its number stands; `tip`: the working end of the part.
 * `lean`: how far the part leans from the way of the hand, in radians; `long`: how long that is; `s`: how large a dot is, in halves of a palm; `how` it works on a hull: its face lies flat against it, its point goes in, it goes round it, or it lies over it; `into`: how far in. */
export type Held = { readonly wrist: readonly [number, number, number]; readonly whole: readonly [number, number, number]; readonly heel: At; readonly tip: At; readonly lean: number; readonly long: number; readonly s: number; readonly how: 'flat' | 'point' | 'round' | 'over'; readonly into: number };
export const GRIPS: Readonly<Record<string, Held>> = {
  'ram-head': { wrist: [68.1, 122.6, 50.7], whole: [93.7, 117.5, 49.7], heel: [134.8, 117.5], tip: [422.8, 163.6], lean: 0.24, long: 289, s: 0.01073, how: 'flat', into: 4 },
  'ram-plate': { wrist: [68.1, 152.1, 47.6], whole: [93.7, 146.7, 46.3], heel: [134.8, 146.7], tip: [424.8, 233.9], lean: 0.17, long: 274, s: 0.01131, how: 'flat', into: 4 },
  'rib-hammer': { wrist: [68.1, 138, 52], whole: [93.7, 133.4, 51.6], heel: [134.8, 133.4], tip: [422.6, 136.8], lean: 0.1, long: 265, s: 0.01170, how: 'flat', into: 4 },
  'wreck-lance': { wrist: [68.1, 119.6, 52.8], whole: [93.7, 113.9, 52.2], heel: [134.8, 113.9], tip: [425.9, 103.5], lean: 0.1, long: 284, s: 0.01092, how: 'flat', into: 18 },
  'command': { wrist: [68.1, 138, 52.3], whole: [93.7, 134.4, 49.9], heel: [134.8, 134.4], tip: [439.7, 122.3], lean: 0.0, long: 217, s: 0.01265, how: 'flat', into: 3 },
  'keeper': { wrist: [68.1, 144, 51.4], whole: [93.7, 140.3, 48.6], heel: [134.8, 140.3], tip: [440, 120.6], lean: 0.0, long: 210, s: 0.01298, how: 'flat', into: 3 },
  'override': { wrist: [68.1, 140, 52.4], whole: [93.7, 136.4, 50.6], heel: [134.8, 136.4], tip: [423.3, 201.8], lean: 0.1, long: 257, s: 0.01206, how: 'flat', into: 3 },
  'rebuttal': { wrist: [68.1, 144, 56.4], whole: [93.7, 139.7, 55.2], heel: [134.8, 139.7], tip: [416.2, 109.4], lean: -0.14, long: 240, s: 0.01143, how: 'flat', into: 3 },
  'engine': { wrist: [68.1, 161.6, 50.7], whole: [93.7, 159, 50.4], heel: [134.8, 159], tip: [417.9, 158.7], lean: 0.14, long: 274, s: 0.01131, how: 'flat', into: 3 },
  'slow-fuse': { wrist: [68.1, 141.8, 55.1], whole: [93.7, 137.1, 54.1], heel: [134.8, 137.1], tip: [422.9, 154.3], lean: 0.1, long: 263, s: 0.01166, how: 'flat', into: 3 },
  'sap-press': { wrist: [68.1, 138.1, 52.6], whole: [93.7, 133.5, 51.6], heel: [134.8, 133.5], tip: [425.7, 153.6], lean: 0.17, long: 261, s: 0.01188, how: 'flat', into: 3 },
  'shutter': { wrist: [68.1, 146.7, 47.6], whole: [93.7, 146.2, 45.3], heel: [134.8, 146.2], tip: [422.2, 191.5], lean: 0.07, long: 214, s: 0.01393, how: 'flat', into: 10 },
  'magnet': { wrist: [68.1, 153.9, 55.5], whole: [93.7, 152, 51.3], heel: [134.8, 152], tip: [422.4, 132.8], lean: 0.14, long: 264, s: 0.01174, how: 'flat', into: 43 },
  'ring': { wrist: [68.1, 131.8, 47], whole: [93.7, 130.9, 45.1], heel: [134.8, 130.9], tip: [439.7, 145.2], lean: 0.0, long: 206, s: 0.01399, how: 'flat', into: 43 },
  'perch': { wrist: [68.1, 135.9, 55.2], whole: [93.7, 131.6, 53.8], heel: [134.8, 131.6], tip: [439.7, 158.8], lean: 0.0, long: 256, s: 0.01173, how: 'flat', into: 21 },
  'jaw': { wrist: [68.1, 122.7, 47.1], whole: [93.7, 118.7, 46.2], heel: [134.8, 118.7], tip: [437.9, 101.3], lean: 0.03, long: 225, s: 0.01366, how: 'point', into: 50 },
  'shears': { wrist: [68.1, 130.1, 42], whole: [93.7, 125.4, 44.6], heel: [134.8, 125.4], tip: [431.4, 151], lean: 0.16, long: 306, s: 0.01132, how: 'point', into: 85 },
  'long-lance': { wrist: [68.1, 83.2, 41], whole: [93.7, 77.3, 45.4], heel: [134.8, 77.3], tip: [438.4, 217.4], lean: 0.58, long: 362, s: 0.01112, how: 'point', into: 43 },
  'stoop': { wrist: [68.1, 91.1, 36.7], whole: [93.7, 87, 35.9], heel: [134.8, 87], tip: [438.9, 237.3], lean: 0.7, long: 350, s: 0.01406, how: 'point', into: 43 },
  'flaying-edge': { wrist: [68.1, 107, 48.1], whole: [93.7, 102.5, 47.7], heel: [134.8, 102.5], tip: [430.7, 251.5], lean: 0.84, long: 328, s: 0.01058, how: 'point', into: 28 },
  'hook': { wrist: [68.1, 117.6, 35.2], whole: [93.7, 113.3, 33], heel: [134.8, 113.3], tip: [397.4, 55.4], lean: 0.0, long: 260, s: 0.01530, how: 'round', into: 0 },
  'net': { wrist: [68.1, 173.7, 42.4], whole: [93.7, 167.8, 44.4], heel: [134.8, 167.8], tip: [423.7, 197.9], lean: 0.0, long: 370, s: 0.01137, how: 'over', into: 28 },
};
/** The name of the picture of the hand that keeps this part; null: it has none, and the hand is empty. */
export const gripOf = (part: string | undefined): string | null => { const name = part === undefined ? null : partOf(part); return name !== null && GRIPS[name] !== undefined ? name : null; };
/** A hand that holds is so much larger than one at rest. */
export const HOLDS = 1.12;
/** How far the working end is from the heel of the hand when it works on a hull, in halves of a palm, and whether it goes round the hull or over it and ends beyond. */
export function toolOf(part: string): { readonly long: number; readonly past: boolean } | null { const g = GRIPS[gripOf(part) ?? '']; return g === undefined ? null : { long: HOLDS * g.s * (Math.hypot(g.tip[0] - g.heel[0], g.tip[1] - g.heel[1]) + (g.how === 'over' || g.how === 'round' ? g.into : -g.into)), past: g.how === 'over' || g.how === 'round' }; }
