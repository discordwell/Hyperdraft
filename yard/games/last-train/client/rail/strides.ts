// A figure that runs in four painted drawings of one stride: gathered in the air, pushing off, stretched in the air, and
// landing (cut and laid on one ground by art/strides.py). A figure with a row in strides.json runs this way. Its head and
// its back keep their place, and each drawing's legs bend back under it with the ground, so that a foot set down stands. Its
// ride (ride.ts) is read before the title, so what draws it is beside it (strides-drawn.ts): the drawing library loads later.

import { CRUISE } from "./parts.ts";
import ROWS from "./strides.json" with { type: "json" };

/** A cut: where the drawing is in the sheet, where its rim is beside it, both one size, and where they lie in the idle painting, `px` of whose px go to one of theirs. */
export type Cut = readonly [x: number, y: number, rim: number, w: number, h: number, left: number, top: number];
/**
 * `loop`: the rope one swings over his head, a drawing of its own, and `hand` where it leaves his hand. `throw`: him as he has
 * thrown it, laid in his attack painting, and `fist` where it leaves his hand there.
 */
export type Stride = {
  readonly of: readonly [number, number];
  readonly wide: number;
  readonly tall: number;
  readonly px: number;
  readonly cuts: readonly Cut[];
  readonly loop?: Cut;
  readonly hand?: readonly [number, number];
  readonly throw?: Cut;
  readonly fist?: readonly [number, number];
};
export const strideOf = (id: string): Stride | undefined => (ROWS as unknown as Readonly<Record<string, Stride>>)[id];

/** How a loop over the head is held: turned about the hand, and how wide and how high it is of what is painted. */
export type Loop = { readonly turn: number; readonly wide: number; readonly high: number };

/** One stride, in ms of `Travel.stride`. */
export const STRIDE_MS = 420;
/** Which drawing is seen, and until when in the stride: pushing off, stretched, landing, gathered. */
const SHOWN = [[1, 0.3], [2, 0.5], [3, 0.8], [0, 1]] as const;
export const STRETCHED = 2;
export const LANDING = 3;
/** How fast the ground under a foe passes at the cruise, in px of the page for each ms: nearer to us than the rails are. */
export const PASSES = CRUISE * 1.33;
/** The furthest a foot swings to either side of where it is painted, as a share of how wide the figure is. */
const SWINGS = 0.08;
/** The legs bend from here down, as a share of the figure's height from its top. */
const BENDS = 0.6;
/** The points of the net a drawing is bent by. */
export const NET = { cols: 1, rows: 14 } as const;
const TURN = Math.PI * 2;

const frac = (u: number): number => u - Math.floor(u);

/** At `u` of a stride: the drawing, by its place on the sheet. */
export function drawingAt(u: number): number {
  const at = frac(u);
  return SHOWN.find(([, until]) => at < until)![0];
}

/**
 * How far behind where it is painted (ahead, to the left: less than 0) a foot is at `u` of a stride, in px of the page, of a
 * figure `wide` px wide there. A drawing's foot stands still in it, so while one is on the ground it goes back with the
 * ground, and in the air it comes forward again.
 */
export function swingAt(u: number, wide: number): number {
  const at = frac(u);
  const [from, to, back] = at < 0.3 ? [0, 0.3, true] : at < 0.5 ? [0.3, 0.5, false] : at < 0.8 ? [0.5, 0.8, true] : [0.8, 1, false];
  const far = Math.min(SWINGS * wide, (PASSES * 0.3 * STRIDE_MS) / 2);
  const v = ((at - from) / (to - from)) * 2 - 1;
  return back ? far * v : -far * v;
}

/** How much of its foot's swing a point `down` of the figure's height goes with: none of it above the legs. */
export const bentAt = (down: number): number => Math.min(1, Math.max(0, (down - BENDS) / (1 - BENDS))) ** 2;

/** Where in its stride a figure is, in strides: each has its own step. */
export const strideAt = (stride: number, salt: number): number => stride / (STRIDE_MS * (0.97 + 0.06 * frac(salt * 7.31))) + frac(salt * 0.73);

/** Where in a stride a foot slips: a fore one as it lands, a hind one as it pushes off; and where it has them all gathered under it. */
const SLIPS = { fore: 0.52, hind: 0.02, gathered: 0.82 } as const;
export type Foot = keyof typeof SLIPS;
/** How many ms of the stride further on that is. */
export function toSlip(stride: number, salt: number, foot: Foot): number {
  const u = SLIPS[foot] - frac(strideAt(stride, salt));
  return (u < 0 ? u + 1 : u) * STRIDE_MS * (0.97 + 0.06 * frac(salt * 7.31));
}

/** How far down a point goes as the legs before it (`trips`; behind it: less than 0) go from under a drawing `tall` high, in the same px: its body goes down as one, the legs under it fold, and the other end stands. `along`: 0 at its head to 1 at its tail; `up`: from the ground, as a share of `tall`. */
export const foldsAt = (trips: number, tall: number, along: number, up: number): number =>
  Math.abs(trips) * tall * (trips > 0 ? 1 - along : along) * Math.min(1, Math.max(0, up / (1 - BENDS)));

/** The loop as it goes round over the head, once in two strides: its far end rises and falls, and it opens and closes. */
export function whirl(u: number): Loop {
  const a = (u / 2) * TURN;
  return { turn: 0.075 * Math.sin(a), wide: 1 + 0.05 * Math.cos(a), high: 1.1 + 0.4 * Math.cos(a) };
}
