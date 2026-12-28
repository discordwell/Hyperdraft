// The fight on a phone held sideways, from 712 by 300 to 932 by 430. The landing is the desk's own, drawn smaller as a whole (`k`), so that
// everything on it moves and stands as it does there; what is read on it, a number, a sign, a dot, is drawn larger again (`q`). Under it
// lies the hand, along the page's foot, and between the two the strip of floor that has the scales, the piles and UNDO. Pure.

import type { Rect, Size } from "../../../packages/shell/src/game.ts";

/** How small the landing is drawn, and how much larger than that what is read on it. */
export type Fit = { readonly k: number; readonly q: number };
export const WHOLE: Fit = { k: 1, q: 1 };
/** The least side of what a finger presses, and the height of the bar (the shell's). */
export const TAP = 44, PHONE_BAR = 48;
/** How far down it there is something to read: over the landing it is clear, and somebody's number may come up to there. */
export const BAR_READS = 40;
/** One rung for a finger that drags an end: the rungs themselves stand closer than a thumb can tell apart. */
export const DRAG_RUNG = 17;

const lerp = (a: number, b: number, t: number): number => a + (b - a) * Math.max(0, Math.min(1, t));

export type PhoneFight = {
  readonly fit: Fit;
  /** The landing in its own px, for `layIn` (../fight/moves.ts), and how large its whole page is in them. */
  readonly rect: Rect; readonly page: Size;
  /** Where the piano's front begins, which has the hand; and the hand's row. */
  readonly bed: number; readonly row: Rect;
  /** The black keys that are left to pay with, his over hers, in front of the hand. */
  readonly breath: readonly [Rect, Rect];
  /** A key raised to be read: how large, and where its foot stands. */
  readonly raised: Size; readonly foot: number;
  readonly end: Rect; readonly undo: Rect; readonly piles: readonly [Rect, Rect];
};

/** What the landing takes in its own px: the floor under it (`FOOT`), a rung, and the least it has over the floor for legs, lid, people and rungs. */
const FOOT = 74, RUNG = 16, OVER = 326 + 8 * RUNG;
/** So high stand a piano held at half height, whoever sits on it, and what he says. */
const HIGH = 360;
const EDGE = 8, BREATH_W = 40;

export function phoneFight({ w, h }: Size): PhoneFight {
  const t = (h - 300) / 130;
  const hand = Math.round(lerp(76, 104, t)), strip = Math.round(lerp(47, 54, t)), endW = Math.round(lerp(108, 124, t));
  const bed = h - hand - 9, floor = bed - strip;
  const k = (floor - 36) / HIGH, reads = lerp(15.5, 18, t);
  const raised = Math.min(252, bed - 10);
  return {
    fit: { k, q: Math.max(1, reads / (24 * k)) },
    rect: { x: 16, y: floor / k + FOOT - OVER, w: w / k - 32, h: OVER }, page: { w: w / k, h: h / k },
    bed, row: { x: 2 * EDGE + BREATH_W, y: h - hand, w: w - 4 * EDGE - BREATH_W - endW, h: hand },
    breath: [0, 1].map((i) => ({ x: EDGE, y: bed + 8 + i * ((h - bed - 14 - 4) / 2 + 4), w: BREATH_W, h: (h - bed - 14 - 4) / 2 })) as unknown as readonly [Rect, Rect],
    raised: { w: Math.round(raised * 0.74), h: raised }, foot: bed - 4,
    end: { x: w - EDGE - endW, y: bed + 8, w: endW, h: h - bed - 14 },
    undo: { x: w - EDGE - 56, y: bed - TAP - 2, w: 56, h: TAP },
    piles: [{ x: EDGE, y: bed - TAP - 2, w: 50, h: TAP }, { x: EDGE + 54, y: bed - TAP - 2, w: 50, h: TAP }],
  };
}
/** What of the bar's height has nothing of the bar in it, from left to right: `things`, how many hang in it; at the right five signs, the deck's first. (Counted as four it had the deck's in somebody's number, ivory on ivory, and "47" was eaten away, 12-28.) */
export const freeOfBar = (w: number, things: number): readonly [number, number] => [174 + 42 * things, w - 296];

/** A place of the landing on the page, never less than a finger wide. */
export function onPage(r: Rect, k: number): Rect {
  const w = Math.max(TAP, r.w * k), h = Math.max(TAP, r.h * k);
  return { x: r.x * k + (r.w * k - w) / 2, y: r.y * k + (r.h * k - h) / 2, w, h };
}

/** The rungs an end can be sent to now, laid out one over the other for a thumb: the whole height of the page is theirs. */
export function laidRungs(size: Size, n: number, right: boolean): { readonly x: number; readonly y: number; readonly w: number; readonly each: number } {
  const each = Math.min(58, (size.h - 12) / Math.max(1, n)), w = 152;
  return { x: right ? size.w - w - 8 : 8, y: (size.h - each * n) / 2, w, each };
}

/** The pages that have a keyboard (front.tsx): how high the keys are, in shares of the page, and the board over them, in px, on the lowest page and on the highest. With cards among the keys the board is one line, and what stands stands on it. */
const CUT = { plain: { keys: [0.33, 0.33], board: [80, 102] }, found: { keys: [0.29, 0.31], board: [50, 80] }, end: { keys: [0.3, 0.3], board: [66, 92] }, trades: { keys: [0.5, 0.45], board: [56, 84] }, cards: { keys: [0.62, 0.56], board: [58, 82] } } as const;
export function phoneCut(h: number, page: keyof typeof CUT): { readonly keys: number; readonly board: number } {
  const t = (h - 300) / 130, { keys, board } = CUT[page];
  return { keys: Math.round(h * lerp(keys[0], keys[1], t)), board: Math.round(lerp(board[0], board[1], t)) };
}
