// Her picture and its numbers, and nowhere else: another picture (another flank, folds in place of ribs) gets its own numbers here, and no other line of code changes.
// All in dots of the picture, whose bow is on the right.
import { type Bays, stacked } from './bays.ts';

export type Flank = {
  /** the picture, a file of `art/`: the openings in it are cut clean through */ picture: string; w: number; h: number;
  /** the five lanes, from the bow on: where a blow lands and her wound opens */ lanes: readonly (readonly [number, number])[];
  /** the line of her back, from the stern on: arms grow out of it between the first of these places and the last */ back: readonly (readonly [number, number])[];
  /** where her containers lie, seen through the openings: the far edge by the stern, the floor, how many beside and above one another, and how large each is */ hold: { x: number; floor: number; across: number; up: number; w: number; h: number };
  /** the middle of each opening at the height of a face, from the stern on, and that height; and how wide an opening is */ openings: { readonly x: readonly number[]; readonly y: number; readonly wide: number };
  /** the line between her lips, from its corner to the tip of her bow: what is under it is her lower jaw. Left out, her mouth stays shut */ mouth?: readonly (readonly [number, number])[];
  /** the skin an arm grows out of */ skin: readonly [number, number, number];
  /** her hold is open, and her containers stand in five bays, one at each rib. Left out, they lie behind her ribs as `hold` says */ bays?: Bays;
};
/** Cut out of the picture of her whole body, her arms taken away. */
export const CUT: Flank = {
  picture: 'whale', w: 1490, h: 434,
  lanes: [[958, 292], [788, 304], [612, 304], [436, 300], [274, 280]],
  back: [[180, 78], [233, 40], [270, 30], [376, 30], [480, 24], [536, 8], [592, 12], [640, 32], [736, 32], [806, 36], [936, 34], [1070, 38], [1200, 40], [1271, 46]],
  hold: { x: 190, floor: 268, across: 5, up: 4, w: 186, h: 51 },
  openings: { x: [274, 436, 612, 788, 958], y: 130, wide: 60 },
  skin: [0.80, 0.64, 0.62],
};
/** Painted bare. Ten openings, and every other rib between them is a lane. */
export const BARE: Flank = {
  picture: 'whale-2', w: 1490, h: 388,
  lanes: [[1016, 258], [823, 270], [633, 272], [452, 266], [283, 254]],
  back: [[150, 50], [190, 41], [220, 33], [280, 19], [340, 11], [400, 6], [460, 3], [520, 1], [940, 0], [1060, 2], [1120, 5], [1180, 10], [1240, 16]],
  hold: { x: 194, floor: 253, across: 6, up: 3, w: 154, h: 66 },
  openings: { x: [235, 322, 404, 489, 580, 674, 769, 865, 962, 1056], y: 126, wide: 65 },
  mouth: [[1047, 277], [1090, 267], [1147, 255], [1197, 241], [1263, 219], [1313, 205], [1380, 191], [1430, 184], [1490, 183]],
  skin: [0.80, 0.64, 0.62],
};
/** Her hold open to the sky and to us: the painted body until its own picture is there. */
const BOX = { wide: 142, high: 62, inside: 3, all: 6 };
export const OPEN: Flank = {
  ...BARE, picture: 'bays-front',
  lanes: [[1005, 258], [814, 270], [625, 272], [447, 266], [277, 254]],
  hold: { x: 205, floor: 204, across: 5, up: 3, w: BOX.wide, h: BOX.high },
  bays: { behind: 'bays-back', at: [stacked({ x: 1005, floor: 203, ...BOX }), stacked({ x: 814, floor: 205, ...BOX }), stacked({ x: 625, floor: 205, ...BOX }), stacked({ x: 447, floor: 203, ...BOX }), stacked({ x: 277, floor: 197, ...BOX })] },
};
/** THE ONE LINE TO CHANGE for another flank. */
export const FLANK: Flank = OPEN;
/** Which opening each of so many people looks out of: from the bow on, with an empty one between two of them while there are enough (asked for so, 2026-12-23). */
export function looksOut(many: number): readonly number[] { const last = FLANK.openings.x.length - 1, step = many * 2 <= last ? 2 : 1; return Array.from({ length: Math.min(many, last + 1) }, (_, i) => last - (step === 2 ? 1 : 0) - i * step); }
/** How far the middle of her stands from the middle of the room a page gives her, for her length: lower, for her arms rise over her back, and a little to the right, for what the turn costs is written on the left. */
export const SITS = { x: 0.036, y: (0.40 - FLANK.h / FLANK.w) / 2 + 0.034 };
/** Whether a place so far from the middle of a container, in dots, is on it: below 1 it is, at any place of it that is seen and not only near its middle. */
export const onBox = (x: number, y: number): number => Math.max(Math.abs(x) / (FLANK.hold.w / 2), Math.abs(y) / (FLANK.hold.h / 2));
