// Her picture and its numbers, and nowhere else: another picture (another flank, folds in place of ribs) gets its own numbers here, and no other line of code changes.
// All in dots of the picture, whose bow is on the right.
import { type Bays, baysOf, cutIn, type Painted, type Room } from './bays.ts';
import { BELLY as INKED_BELLY, BODY as INKED } from './body/comic.ts';
import { BODY } from './body/sperm.ts';
import { newBody } from './dress.ts';
import type { Colour, Tones } from './hide.ts';

export type Flank = {
  /** the picture, a file of `art/`: the openings in it are cut clean through */ picture: string; w: number; h: number;
  /** by rib, from the bow on: the strip where a blow lands and her wound opens */ wounds: readonly Room[]; /** and where that is in an open hold: inside the bay itself */ cuts?: readonly Room[];
  /** the line of her back, from the stern on: arms grow out of it between the first of these places and the last */ back: readonly (readonly [number, number])[];
  /** where her containers lie, seen through the openings: the far edge by the stern, the floor, how many beside and above one another, and how large each is */ hold: { x: number; floor: number; across: number; up: number; w: number; h: number };
  /** the line between her lips, from its corner to the tip of her bow: what is under it is her lower jaw. Left out, her mouth stays shut */ mouth?: readonly (readonly [number, number])[];
  /** the middle of her eye. Left out, she has none */ eye?: readonly [number, number];
  /** the skin an arm grows out of */ skin: readonly [number, number, number];
  /** her hide where an arm leaves her, and her skin from its elbow on: each arm goes from the one to the other (asked for so, 2026-12-23). Left out, an arm is as it is painted */ tones?: Tones; /** the strip along her middle, where the pieces of her parts stand */ strip?: Colour;
  /** her hold is open: five bays, one at each rib, and what stands in them. Left out, her containers lie behind her ribs as `hold` says */ bays?: Bays;
  /** the line of her back with the doors of it shut, those doors, and the plates in the cubicles that are not open yet */ armour?: Painted['armour']; doors?: Painted['doors']; closed?: Painted['closed']; /** her body without the posts in the middle of her bays: a machine stands in one of those */ postless?: string; /** what is behind the openings in her: the walls of her holds */ inside?: string; /** her roofs and doors at four moments, shut to open (`rolls.ts`) */ moments?: readonly string[]; /** three of her arms asleep on her */ naps?: string;
  /** what is taken in goes in here */ hatch?: Room; /** the panes she looks out of */ eyes?: Painted['eyes'];
};
/** Painted bare. Ten openings, and every other rib between them is a lane. */
export const BARE: Flank = {
  picture: 'whale-2', w: 1490, h: 388,
  wounds: ([[1016, 258], [823, 270], [633, 272], [452, 266], [283, 254]] as const).map(([x, y]) => ({ x, y, wide: 206, high: 120 })),
  back: [[150, 50], [190, 41], [220, 33], [280, 19], [340, 11], [400, 6], [460, 3], [520, 1], [940, 0], [1060, 2], [1120, 5], [1180, 10], [1240, 16]],
  hold: { x: 194, floor: 253, across: 6, up: 3, w: 154, h: 66 },
  mouth: [[1047, 277], [1090, 267], [1147, 255], [1197, 241], [1263, 219], [1313, 205], [1380, 191], [1430, 184], [1490, 183]],
  eye: [1188, 168],
  skin: [0.80, 0.64, 0.62],
};
/** Her hold open to us and to the sky behind her: five columns of two places, and arms above and below. All its numbers came with its painting (`body/make.py`). */
const opened = (body: Omit<Painted, 'armour' | 'doors' | 'closed' | 'bare'> & Partial<Painted>): Flank => { const bays = baysOf(body), low = body.columns.map((c) => c.low), floor = Math.max(...low.map((r) => r.y + r.high / 2)), top = Math.min(...body.columns.map(({ high }) => high.y - high.high / 2)); return {
  picture: body.picture, w: body.w, h: body.h, back: body.back, wounds: body.columns.map((c) => c.wound), cuts: body.columns.map(cutIn), bays, hatch: body.hatch, eyes: body.eyes, ...(body.armour === undefined ? {} : { armour: body.armour }), ...(body.doors === undefined ? {} : { doors: body.doors }), ...(body.closed === undefined ? {} : { closed: body.closed }), ...(body.bare === undefined ? {} : { postless: body.bare }), ...(body.inside === undefined ? {} : { inside: body.inside }), ...(body.moments === undefined ? {} : { moments: body.moments }), ...(body.naps === undefined ? {} : { naps: body.naps }),
  hold: { x: Math.min(...low.map((r) => r.x - r.wide / 2)), floor, across: 5, up: 4, w: bays.box.wide, h: (floor - top) / 4 },
  skin: [0.32, 0.21, 0.36],
  tones: body.tones, strip: body.tones.strip,
}; };
/** The outline of a sperm whale without fins: a broad level strip from tail to head, dark, with the pieces of all that joined her on it, five ribs over it with an arm on top of each, open above, and her wounds at the feet of her ribs. Her plan stands in for the painting that is being made on the same dots (asked for so, 2026-12-23). */
export const WHALE = opened(BODY);
/** The line of her belly, from the stern on, as far down as her picture is seen there. */
export const BELLY: readonly (readonly [number, number])[] = newBody ? INKED_BELLY : [[0, 49], [120, 61], [160, 100], [200, 136], [240, 177], [280, 224], [320, 273], [360, 315], [400, 347], [440, 367], [480, 379], [520, 385], [600, 392], [720, 396], [840, 399], [1000, 401], [1160, 401], [1280, 399], [1400, 396], [1480, 392], [1520, 389], [1560, 385], [1600, 378], [1640, 368], [1660, 361], [1684, 342], [1696, 325], [1708, 296], [1720, 251], [1736, 172]];
/** THE ONE LINE TO CHANGE for another flank. */
export const FLANK: Flank = newBody ? opened(INKED) : WHALE;
/** Her hide where an arm leaves her, and her skin from its elbow on. */
export const TONES: Tones = FLANK.tones ?? { dark: [0.37, 0.21, 0.33], pale: [0.93, 0.57, 0.62] };
/** How far the middle of her stands from the middle of the room a page gives her, for her length: lower, for her arms rise over her back, and a little to the right, for what the turn costs is written on the left. */
export const SITS = { x: 0.036, y: (0.40 - FLANK.h / FLANK.w) / 2 + 0.034 };
/** Where her picture lies for the middle of her place and her length: its left upper corner, and how large a dot of it is. */
export const lies = (at: { readonly x: number; readonly y: number }, long: number): { readonly x: number; readonly y: number; readonly k: number } => { const k = long / FLANK.w; return { x: at.x + (SITS.x - 0.5) * long, y: at.y + SITS.y * long - (FLANK.h / 2) * k, k }; };
/** How far under the middle of the room a page gives her the line of her back is, at the middle of her, for her length. */
export const BACK = SITS.y - FLANK.h / FLANK.w / 2 + FLANK.back.reduce((a, b) => (Math.abs(b[0] - FLANK.w / 2) < Math.abs(a[0] - FLANK.w / 2) ? b : a))[1] / FLANK.w;
/** Whether a place so far from the middle of a container, in dots, is on it: below 1 it is, at any place of it that is seen and not only near its middle. */
export const onBox = (x: number, y: number): number => Math.max(Math.abs(x) / (FLANK.hold.w / 2), Math.abs(y) / (FLANK.hold.h / 2));
