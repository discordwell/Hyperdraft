// The leaf of each event: where on it the picture lies, in what pieces, and what room that leaves its words. An old book
// never puts a picture in the same place twice. What a picture IS says where it goes: a claw comes down from the upper
// margin, a bed lies across the foot, two old lords stand in the first letter. Pieces of a picture are cut out by
// tools/plates.mjs (tools/pieces.json); what draws all this is where.tsx.
//
// Measured in pixels of a window of 1728 by 934, on a phone in its own: from the gutter (`x`) or from the fore-edge (`r`),
// from the head of the leaf (`y`) or from its foot (`f`). Less than nought is off the leaf, and is cut off there. The leaf
// is 1581 wide and 902 high; a window of another shape has a higher one, so what stands at the foot is reckoned from there.

import type { Great } from "../book/Great.tsx";
import type { Shape } from "../book/Panel.tsx";

type Spot = ({ readonly x: number } | { readonly r: number }) & ({ readonly y: number } | { readonly f: number });
/** `piece`: a picture (`event/<it>`), `h` high. `turned`: the other way round. `upto`: how much of it is seen, from its head. `over`: it reaches over the edge of the book. */
export type Piece = Spot & { readonly piece: string; readonly h: number; readonly turned?: true; readonly upto?: number; readonly over?: true };
/** A ground of the act's colour. */
export type Ground = Spot & { readonly ground: Shape; readonly w: number; readonly h: number };
/** The first letter of the event's name, great. */
export type Letter = Spot & { readonly letter: Great; readonly w: number; readonly h: number };
/** The bar that grows along a leaf and that things stand on, `w` long. */
export type Bar = Spot & { readonly bar: true; readonly w: number };
export type Part = Piece | Ground | Letter | Bar;

/**
 * The room of the words: where they begin and how wide they are. `tale`: how wide the lines under the name are, where
 * something hangs beside them. `under`: what is left free between the name and those lines, for a picture as wide as the
 * words. `low`: how far down the name stands. `begun`: the picture is the name's first letter. `apart`: the choices stand
 * beside the tale, across the picture, from so far on and so wide. `leave`: on a phone, the way out stands under the choices.
 * `columns`: how wide the sentence of a choice and what it takes are there; what it gives has the rest.
 */
export type Words = { readonly x: number; readonly w: number; readonly tale?: number; readonly under?: number; readonly low?: number; readonly begun?: true; readonly apart?: { readonly x: number; readonly w: number; readonly y?: number }; readonly leave?: "under"; readonly columns?: readonly [says: number, pays: number] };
export type Lay = { readonly words: Words; /** What lies on the leaf, the furthest back first. */ readonly parts: readonly Part[]; /** What is set down from the left goes with the right edge where a phone's leaf is wider than it was drawn for. */ readonly goes?: true; /** On a window lower than this the words need the whole leaf, and have it. */ readonly alone?: number };

/** The same things set down elsewhere, `k` times as large: `x` and `f` are where the corner of the desk's leaf comes to lie. */
const set = (parts: readonly (Piece & { readonly x: number; readonly f: number })[], k: number, x: number, f: number): readonly Piece[] => parts.map((p) => ({ ...p, x: x + k * p.x, f: f + k * p.f, h: k * p.h }));

const COLUMN: Words = { x: 72, w: 896 };
const PHONE: Words = { x: 16, w: 566 }, PHONE_IN: Words = { x: 156, w: 566 };
/** On a leaf 597 wide up to its tabs. Where the words fill it (`FULL`), there is no picture. */
const small = (x: number, w: number, says = 150, pays = 74): Words => ({ x, w, columns: [says, pays] }), under = (words: Words): Words => ({ ...words, leave: "under" });
export const FULL: Words = small(16, 566, 134, 164);

/** She on her heap, and how it runs out into single shells. */
const HEAP: readonly (Piece & { readonly x: number; readonly f: number })[] = [
  { piece: "heap-ridge", x: 800, f: -10, h: 420, turned: true }, { piece: "heap-ridge", x: 560, f: -120, h: 420, turned: true }, { piece: "heap-ridge", x: 780, f: -200, h: 440, turned: true },
  { piece: "heap", x: 1048, f: -40, h: 960 },
  { piece: "heap-ridge", x: 330, f: -250, h: 420, turned: true }, { piece: "heap-ridge", x: 610, f: -290, h: 440, turned: true }, { piece: "heap-ridge", x: 940, f: -350, h: 420, turned: true },
  { piece: "heap-plate", x: 628, f: 100, h: 66 }, { piece: "heap-half", x: 922, f: 196, h: 84 }, { piece: "heap-wing", x: 420, f: 34, h: 54, turned: true }, { piece: "heap-half", x: 690, f: 38, h: 78, turned: true }, { piece: "heap-plate", x: 850, f: 128, h: 62, turned: true },
  { piece: "heap-curl", x: 292, f: 6, h: 66 }, { piece: "heap-wing", x: 176, f: 10, h: 44 }, { piece: "heap-shell", x: 72, f: 8, h: 72, turned: true },
];

export const LEAVES: Readonly<Record<string, { readonly desk: Lay; readonly phone: Lay; /** On a phone whose leaf is narrower than that; where.tsx `between` fits it to the room. */ readonly small: Lay }>> = {
  // ---- Hanger Wood ----
  /** It runs down along the foot of the leaf, and she lies on the top of it. */
  heap: {
    desk: { words: COLUMN, parts: set(HEAP, 1, 0, 0) },
    phone: { words: { ...PHONE, w: 500, leave: "under" }, parts: set(HEAP, 0.396, 120, 0) },
    small: { words: under(small(16, 412, 140, 166)), parts: set(HEAP, 0.33, 100, 0), goes: true },
  },
  /** Too large for the leaf: he leans in at the gutter, and his balance hangs beside what he pays. */
  scales: {
    desk: { words: { x: 640, w: 896 }, parts: [{ piece: "scales", x: -200, y: 16, h: 1380, turned: true }] },
    phone: { words: PHONE_IN, parts: [{ piece: "scales", x: -84, y: 40, h: 420, turned: true }] },
    small: { words: small(152, 436, 140, 66), parts: [{ piece: "scales", x: -84, y: 40, h: 400, turned: true }] },
  },
  stones: {
    desk: { words: COLUMN, parts: [{ ground: "round", r: 40, y: 150, w: 560, h: 560 }, { piece: "stones", r: 62, y: 4, h: 890 }] },
    phone: { words: PHONE, parts: [{ ground: "round", r: 37, y: 62, w: 140, h: 140 }, { piece: "stones", r: 41, y: 12, h: 233 }] },
    small: { words: small(16, 492, 120, 166), parts: [{ ground: "round", r: 7, f: 102, w: 106, h: 106 }, { piece: "stones", r: 2, f: 60, h: 198 }] },
  },
  /** The rope is strung along the head of the leaf, and he works under it. */
  trestle: {
    desk: { words: { ...COLUMN, tale: 660 }, parts: [{ piece: "trestle-rope", x: 830, y: 4, h: 340 }, { piece: "trestle-rope", x: 1204, y: 4, h: 340, turned: true }, { piece: "trestle-man", r: 70, f: -4, h: 560 }] },
    phone: { words: PHONE, parts: [{ piece: "trestle-rope", r: 0, y: -8, h: 150 }, { piece: "trestle-man", r: 10, f: 52, h: 200 }] },
    small: { words: under(small(16, 400)), parts: [{ piece: "trestle-rope", r: 30, y: -8, h: 136 }, { piece: "trestle-man", r: 14, f: 10, h: 226 }] },
  },
  /** An inn stands on the ground it is built on, and its roof is over the frame. */
  crown: {
    desk: { words: COLUMN, parts: [{ ground: "square", r: 44, y: 150, w: 540, h: 620 }, { piece: "crown", r: 60, y: -2, h: 880 }] },
    phone: { words: PHONE, parts: [{ ground: "square", r: 38, y: 74, w: 136, h: 180 }, { piece: "crown", r: 27, y: 20, h: 258 }] },
    small: { words: small(16, 440, 140, 70), parts: [{ ground: "square", r: 8, y: 104, w: 150, h: 184 }, { piece: "crown", r: 5, y: 48, h: 268 }] },
  },
  /** Its poles cross like the letter its name begins with, and it stands where a great one would. */
  foot: {
    desk: { words: { x: 580, w: 896 }, parts: [{ ground: "square", x: 76, y: 40, w: 420, h: 660 }, { piece: "foot", x: 26, y: -14, h: 900 }] },
    phone: { words: PHONE, parts: [{ ground: "square", r: 37, y: 8, w: 122, h: 188 }, { piece: "foot", r: 22, y: -4, h: 268 }] },
    small: { words: FULL, parts: [] },
  },
  /** The bank is the outer margin itself, from the head of the leaf to its foot. */
  lick: {
    desk: { words: COLUMN, parts: [{ piece: "lick", r: -16, y: 0, h: 960 }] },
    phone: { words: { ...PHONE, leave: "under" }, parts: [{ piece: "lick", r: 0, y: 0, h: 416 }] },
    small: { words: { ...under(small(16, 440, 140, 166)), tale: 420 }, parts: [{ piece: "lick", r: 0, y: 0, h: 412 }] },
  },
  /** The bench stands on the bar of the leaf's foot. */
  squires: {
    desk: { words: COLUMN, parts: [{ bar: true, x: 60, f: 12, w: 1460 }, { piece: "squires", x: 880, f: 24, h: 420 }] },
    phone: { words: { ...PHONE, leave: "under" }, parts: [{ ground: "square", x: 128, y: 262, w: 300, h: 106 }, { piece: "squires", x: 136, y: 204, h: 188 }] },
    small: { words: under(PHONE), parts: [{ ground: "square", x: 128, y: 252, w: 300, h: 104 }, { piece: "squires", x: 136, y: 194, h: 188 }] },
  },
  /** The poles stand between the two columns, and the stag hangs down the middle of the leaf. */
  weight: {
    desk: { words: { ...COLUMN, w: 470, apart: { x: 1064, w: 470 } }, parts: [{ piece: "weight", x: 520, y: 0, h: 910 }] },
    phone: { words: { ...PHONE, w: 450, leave: "under" }, parts: [{ piece: "weight", r: 40, y: -2, h: 388 }] },
    small: { words: under(small(16, 360)), parts: [{ piece: "weight", r: 16, y: -2, h: 398 }] },
  },

  // ---- Hasp ----
  /** A door is an opening in the leaf. */
  yard: {
    desk: { words: COLUMN, parts: [{ ground: "open", r: 164, y: 90, w: 262, h: 640 }, { piece: "yard", r: 22, y: 0, h: 906 }] },
    phone: { words: PHONE, parts: [{ ground: "open", r: 60, y: 40, w: 86, h: 210 }, { piece: "yard", r: 10, y: 10, h: 300 }] },
    small: { words: small(16, 470, 156, 60), parts: [{ ground: "open", r: 42, y: 62, w: 66, h: 164 }, { piece: "yard", r: 2, y: 40, h: 232 }], alone: 372 },
  },
  /** The bed lies across the foot. */
  dent: {
    desk: { words: COLUMN, parts: [{ ground: "band", x: 0, f: 0, w: 1581, h: 250 }, { piece: "dent-across", x: 660, f: -12, h: 452 }] },
    phone: { words: { ...PHONE, leave: "under" }, parts: [{ ground: "band", x: 0, f: 0, w: 756, h: 110 }, { piece: "dent-across", x: 330, f: -30, h: 190 }] },
    small: { words: under(PHONE), parts: [{ ground: "band", x: 0, f: 0, w: 623, h: 88 }, { piece: "dent-across", x: 250, f: -34, h: 170 }] },
  },
  butter: {
    desk: { words: COLUMN, parts: [{ ground: { step: [200, 330] }, r: 56, y: 30, w: 520, h: 830 }, { piece: "butter", r: 66, y: -4, h: 880 }] },
    phone: { words: PHONE, parts: [{ ground: { step: [50, 100] }, r: 37, y: 19, w: 132, h: 244 }, { piece: "butter", r: 32, y: 12, h: 257 }] },
    small: { words: FULL, parts: [] },
  },
  /** Two brothers, and the words between them. */
  locks: {
    desk: { words: { x: 366, w: 840 }, parts: [{ bar: true, x: 40, f: 14, w: 1490 }, { piece: "locks-smith", x: 40, f: 34, h: 800 }, { piece: "locks-brother", r: 66, f: 34, h: 770 }] },
    phone: { words: { x: 118, w: 510 }, parts: [{ piece: "locks-smith", x: 6, f: 10, h: 276 }, { piece: "locks-brother", r: 30, f: 62, h: 280 }] },
    small: { words: small(96, 412, 140, 64), parts: [{ piece: "locks-smith", x: 4, f: 8, h: 244 }, { piece: "locks-brother", r: 24, f: 62, h: 244 }] },
  },
  cupboard: {
    desk: { words: { x: 660, w: 860 }, parts: [{ piece: "cupboard", x: -6, y: -96, h: 1020 }] },
    phone: { words: PHONE_IN, parts: [{ piece: "cupboard", x: -92, y: -14, h: 416 }] },
    small: { words: small(156, 430), parts: [{ piece: "cupboard", x: -92, y: -14, h: 420 }] },
  },
  /** His eleven acres go along the whole foot, and the cow comes in at the edge. */
  acres: {
    desk: { words: COLUMN, parts: [
      { piece: "acres-back", x: -60, f: -30, h: 130 }, { piece: "acres-back", x: 370, f: -36, h: 130, turned: true }, { piece: "acres-back", x: 800, f: -30, h: 136 }, { piece: "acres-back", x: 1210, f: -36, h: 136, turned: true },
      { piece: "acres-man", x: 1010, f: 54, h: 790 }, { piece: "acres-cow", r: -70, f: 40, h: 450 },
    ] },
    phone: { words: PHONE, parts: [{ piece: "acres-back", x: -10, f: -12, h: 50 }, { piece: "acres-back", x: 160, f: -14, h: 50, turned: true }, { piece: "acres-man", r: 20, f: 60, h: 310 }, { piece: "acres-cow", x: 260, f: 14, h: 90 }] },
    small: { words: small(16, 440, 140, 166), parts: [{ piece: "acres-back", x: -10, f: -12, h: 44 }, { piece: "acres-back", x: 140, f: -14, h: 44, turned: true }, { piece: "acres-cow", x: 290, f: 12, h: 76 }, { piece: "acres-man", r: 14, f: 58, h: 318 }] },
  },
  /** The arm he has today is too long for the leaf as well. */
  left: {
    desk: { words: COLUMN, parts: [{ ground: "square", r: 56, f: 14, w: 330, h: 600 }, { piece: "left", r: -48, f: -6, h: 720, over: true }] },
    phone: { words: PHONE, parts: [{ ground: "square", r: 40, y: 10, w: 116, h: 280 }, { piece: "left", r: 0, y: 14, h: 290 }] },
    small: { words: under(small(16, 410, 150, 90)), parts: [{ ground: "square", r: 46, f: 16, w: 126, h: 300 }, { piece: "left", r: 0, f: 8, h: 322 }] },
  },
  /** He speaks out of the great letter of her name, and the town stands under it. */
  steps: {
    desk: { words: { x: 670, w: 860, begun: true }, parts: [{ ground: "square", x: 60, y: 40, w: 560, h: 760 }, { letter: "D", x: 100, y: 84, w: 484, h: 672 }, { piece: "steps", x: 158, f: -4, h: 660 }] },
    phone: { words: { ...PHONE_IN, begun: true }, parts: [{ ground: "square", x: 6, y: 8, w: 140, h: 220 }, { letter: "D", x: 15, y: 20, w: 122, h: 194 }, { piece: "steps", x: 28, y: 68, h: 188 }] },
    small: { words: { ...small(166, 424), begun: true }, parts: [{ ground: "square", x: 6, y: 8, w: 140, h: 220 }, { letter: "D", x: 15, y: 20, w: 122, h: 194 }, { piece: "steps", x: 28, y: 68, h: 188 }] },
  },

  // ---- the King ----
  /** His roll is longer than his frame is high, and goes on down the leaf. */
  clerk: {
    desk: { words: COLUMN, parts: [{ ground: "square", r: 86, y: 40, w: 440, h: 600 }, { piece: "clerk", r: 50, y: -8, h: 936, upto: 0.672 }, { piece: "clerk-roll", x: 1093, y: 617, h: 284 }] },
    phone: { words: PHONE, parts: [{ ground: "square", r: 37, y: 10, w: 132, h: 190 }, { piece: "clerk", r: 27, y: 0, h: 300, upto: 0.61 }, { piece: "clerk-roll", x: 606, y: 190, h: 110 }] },
    small: { words: under(small(16, 400, 150, 90)), parts: [{ ground: "square", r: 32, y: 10, w: 132, h: 190 }, { piece: "clerk", r: 22, y: 0, h: 300, upto: 0.61 }, { piece: "clerk-roll", r: 95, y: 190, h: 110 }] },
  },
  rooms: {
    desk: { words: COLUMN, parts: [{ ground: "arch", r: 80, y: 20, w: 440, h: 800 }, { piece: "rooms", r: 48, y: 10, h: 880 }] },
    phone: { words: PHONE, parts: [{ ground: "arch", r: 37, y: 8, w: 132, h: 270 }, { piece: "rooms", r: 21, y: 8, h: 290 }] },
    small: { words: FULL, parts: [] },
  },
  /** The King's flank is the edge of the leaf, and the ladder leans on the words. */
  vinegar: {
    desk: { words: COLUMN, parts: [{ piece: "vinegar", r: -4, y: -10, h: 990 }] },
    phone: { words: { ...PHONE, w: 480, leave: "under" }, parts: [{ piece: "vinegar", r: 0, y: -4, h: 410 }] },
    small: { words: under(small(16, 350)), parts: [{ piece: "vinegar", r: 0, y: -4, h: 390 }] },
  },
  /** His shell is too large for the leaf: it stands in from the gutter, and the chain hangs beside the words. */
  neck: {
    desk: { words: { x: 640, w: 896 }, parts: [{ piece: "neck", x: 0, y: -40, h: 990, turned: true }] },
    phone: { words: PHONE_IN, parts: [{ piece: "neck", x: -80, y: -4, h: 392, turned: true }] },
    small: { words: small(154, 436, 136, 60), parts: [{ piece: "neck", x: -80, y: -4, h: 398, turned: true }] },
  },
  /** The claw comes down from the upper margin. */
  saw: {
    desk: { words: COLUMN, parts: [{ piece: "saw-claw", r: 30, y: -240, h: 1130 }, { piece: "saw-lugg", x: 940, f: 12, h: 330 }] },
    phone: { words: { ...PHONE, w: 500 }, parts: [{ piece: "saw-claw", r: 40, y: -60, h: 390 }, { piece: "saw-lugg", x: 480, f: 6, h: 140 }] },
    small: { words: under(small(16, 350)), parts: [{ piece: "saw-claw", r: 30, y: -60, h: 380 }, { piece: "saw-lugg", x: 350, f: 6, h: 130 }] },
  },
  /** Two old lords stand in the great U; the chair nobody may sit on is outside. */
  notice: {
    desk: { words: { x: 650, w: 670, begun: true }, parts: [{ ground: "square", x: 60, y: 40, w: 540, h: 700 }, { letter: "U", x: 86, y: 104, w: 490, h: 600 }, { piece: "notice-lords", x: 180, y: 60, h: 570 }, { piece: "notice-chair", x: 1060, f: 20, h: 380 }, { piece: "notice-sheet", r: 70, y: -20, h: 420 }] },
    phone: { words: { ...PHONE_IN, begun: true }, parts: [{ ground: "square", x: 6, y: 8, w: 140, h: 214 }, { letter: "U", x: 14, y: 28, w: 124, h: 178 }, { piece: "notice-lords", x: 31, y: 12, h: 172 }, { piece: "notice-chair", x: 400, f: 8, h: 160 }] },
    small: { words: { ...under(small(170, 380)), begun: true }, parts: [{ ground: "square", x: 6, y: 8, w: 140, h: 214 }, { letter: "U", x: 14, y: 28, w: 124, h: 178 }, { piece: "notice-lords", x: 31, y: 12, h: 172 }, { piece: "notice-chair", r: 40, f: 8, h: 150 }] },
  },
  /** He is the bar between the two columns, from the head of the leaf to its foot. */
  four: {
    desk: { words: { ...COLUMN, w: 440, apart: { x: 1080, w: 440 } }, parts: [{ piece: "four", x: 520, y: -32, h: 940 }] },
    phone: { words: { x: 250, w: 470 }, parts: [{ piece: "four", x: 0, y: -10, h: 410 }] },
    small: { words: small(250, 340, 150, 70), parts: [{ piece: "four", x: 0, y: -10, h: 412 }] },
  },
};
