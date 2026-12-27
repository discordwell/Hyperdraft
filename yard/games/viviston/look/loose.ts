// Each tool that is drawn alone too (`loose-`), as it lies in the picture of the hand that has it (`part-`): the middle of it and how long its longer side is, in dots of that picture, and by how much it is turned there. An arm that takes it lifts it out of that hand just where and as large as it was (asked for so, 2026-12-23).
import { has, url } from './art.ts';
import { partIn, partOf } from './parts.ts';

const LIES: Readonly<Record<string, readonly [x: number, y: number, long: number, turn?: number]>> = {
  'command': [262, 281, 201], 'engine': [144, 318, 285], 'flaying-edge': [121, 263, 300], 'garden-heart': [170, 217, 405, -1.2], 'hook': [120, 545, 376], 'hull-iron': [188, 220, 400], 'interdict': [291, 300, 560], 'jaw': [296, 257, 588], 'keel-line': [244, 236, 480],
  'keeper': [83, 104, 175], 'long-lance': [387, 232, 666, -0.19], 'magnet': [251, 226, 480], 'net': [211, 287, 535], 'override': [77, 63, 148], 'perch': [223, 223, 313], 'ram-head': [251, 173, 499], 'ram-plate': [213, 266, 395], 'rebuttal': [168, 165, 333], 'rib-hammer': [142, 186, 375],
  'ring': [219, 145, 302], 'sap-press': [304, 166, 604], 'second-lance': [152, 242, 484, Math.PI / 2], 'shears': [150, 78, 300, -Math.PI / 2], 'shutter': [306, 196, 588], 'slow-fuse': [186, 124, 258], 'stoop': [200, 400, 735], 'wreck-lance': [76, 190, 380, -Math.PI / 2],
};
/** Where that is in the picture of the hand, as shares of its width and height, `long` as a share of its width. Null: the part is all of the hand. */
export function looseIn(find: string): { readonly src: string; readonly x: number; readonly y: number; readonly long: number; readonly turn: number } | null {
  const name = partOf(find) ?? '', at = LIES[name], hand = partIn(find)?.hand; return at === undefined || hand === undefined || !has(`loose-${name}`) ? null : { src: url(`loose-${name}`), x: at[0] / hand.w, y: at[1] / hand.h, long: at[2] / hand.w, turn: at[3] ?? 0 };
}
