// How a hand lies in its row. Asked for so by the owner, 2026-12-23, of every game: all lie evenly. While the cards stand
// side by side their words are whole. Where there are too many for that they lie one over the other, every one covered by
// the same width, and what is in sight of each is the same: its cost, its name and its picture, and no words at all
// (NarrowFace.tsx); the raised card says them. And a raised card has its room: the row leaves free what the others need to
// go aside for it (row.ts `goAside`).

import type { Rect } from "../../game.ts";
import { LARGER, TIGHT } from "./row.ts";

/** A card's place in the row, from the row's top left. */
export type HandSpot = Rect & {
  /** It shows no words: its rules are left to the raised card (NarrowFace.tsx). */
  readonly narrow: boolean;
  /** How much of its width, from its left edge, the next card leaves in sight. */
  readonly inSight: number;
  /** How wide its card is, where the row's end has it stand narrower for now (row.ts `stays`). */
  readonly full?: number;
  /** The narrowest it is drawn with its words (`HandLay.whole`), where it shows them: as others come, whole cards may stand as narrow as that beside the one a pointer rests on (row.ts `stays`). */
  readonly whole?: number;
  /** How many degrees it leans in the row, for cards that stand in something (sand). It stands straight while it is pointed at, read, up or on its way. */
  readonly lean?: number;
  /** How large this card is raised, where that is its own (a game whose cards are raised each as large as its words need). Absent: as large as every card of the hand. */
  readonly lifted?: { readonly w: number; readonly h: number };
  /** Its width is what its card needs (a tab with the card's name on it), in a row where none covers another. */
  readonly fits?: true;
};

/**
 * The places for cards that lie in another order than the one these were laid for (order.ts): `was` has for each, from left
 * to right, the number of the place its card had. What is a card's own goes along with it: how it leans, how large it is
 * raised, and its width where its place `fits` it. All else is the row's.
 */
export function laidFor(spots: readonly HandSpot[], was: readonly number[]): readonly HandSpot[] {
  if (was.every((from, i) => from === i)) return spots;
  let x = spots[0]?.x ?? 0;
  return spots.map((spot, i) => {
    const { lean: _, lifted: __, ...place } = spot, own = spots[was[i] ?? i] ?? spot, next = spots[i + 1];
    const { w, inSight } = own.fits === true ? own : place;
    const laid = { ...place, x, w, inSight, ...(own.lean === undefined ? {} : { lean: own.lean }), ...(own.lifted === undefined ? {} : { lifted: own.lifted }) };
    if (next !== undefined) x += inSight + next.x - place.x - place.inSight;
    return laid;
  });
}

export type HandLay = {
  /** A card's height in the row, and the widest it is drawn. */
  readonly h: number;
  readonly w: number;
  /** The narrowest card that is drawn whole: the narrowest every card of the game reads at with its words at 14 px. */
  readonly whole: number;
  readonly gap?: number;
  /** The widest a card is drawn where the next one covers a part of it, `w` where absent: narrower, and more of each is left in sight (asked by a game's lead, 2026-12-23, whose cards are far wider whole). */
  readonly covered?: number;
  /** How wide a raised card is, `RAISED.w` where absent. 0 where it is shown over the row and nobody goes aside (a phone). */
  readonly raised?: number;
};

/** A raised card's size where a game names none. */
export const RAISED = { w: 224, h: 306 } as const;
/** The narrowest a card is drawn: its name still reads at 14 px. */
export const NARROW_LEAST = 72;
/** The least in sight of a covered card, its cost and its name, for which the cards themselves are drawn narrower. */
export const SIGHT = 60;

/** What a row takes of the page with its cards in it: the row, and what of a card stands out of it, the corners of one that leans among it. */
export function reachOf(row: Rect, spots: readonly HandSpot[]): Rect {
  let [left, top, right, foot] = [row.x, row.y, row.x + row.w, row.y + row.h];
  for (const s of spots) {
    const turn = (Math.abs(s.lean ?? 0) * Math.PI) / 180;
    const [w, h] = [s.w * Math.cos(turn) + s.h * Math.sin(turn), s.w * Math.sin(turn) + s.h * Math.cos(turn)];
    const [x, y] = [row.x + s.x + s.w / 2, row.y + s.y + s.h / 2];
    [left, top, right, foot] = [Math.min(left, x - w / 2), Math.min(top, y - h / 2), Math.max(right, x + w / 2), Math.max(foot, y + h / 2)];
  }
  return { x: left, y: top, w: right - left, h: foot - top };
}

/** The places of `n` cards in a row `room` wide, centred. */
export function layHand(n: number, room: number, lay: HandLay): readonly HandSpot[] {
  if (n <= 0) return [];
  const row = (w: number, step: number, narrow: boolean): readonly HandSpot[] => {
    const x0 = Math.floor((room - (step * (n - 1) + w)) / 2);
    return Array.from({ length: n }, (_, i) => ({ x: x0 + i * step, y: 0, w, h: lay.h, narrow, inSight: i < n - 1 ? Math.min(step, w) : w, ...(narrow ? {} : { whole: lay.whole }) }));
  };
  const gap = lay.gap ?? 10;
  const raised = Math.max(0, lay.raised ?? RAISED.w);
  // Side by side, one of them can be larger than the rest and all the others stay whole beside it.
  const beside = raised === 0 ? Number.POSITIVE_INFINITY : Math.floor((room - TIGHT * (n - 1)) / (n - 1 + LARGER));
  const eased = Math.min(lay.w, Math.floor((room - gap * (n - 1)) / n), beside);
  if (eased >= lay.whole || n === 1) return row(Math.max(NARROW_LEAST, eased), eased + gap, eased < lay.whole);
  // The last card is whole and the raised one is, and each of the others keeps its strip beside them.
  const strips = raised === 0 ? n - 1 : Math.max(1, n - 2);
  const free = room - raised;
  const w = Math.max(NARROW_LEAST, Math.min(lay.covered ?? lay.w, free - strips * SIGHT));
  const step = Math.floor((free - w) / strips);
  // Too many even for that: their names come first, and they give a little of themselves while one of them is raised.
  return row(w, Math.max(1, Math.min(w, step), Math.min(SIGHT, Math.floor((room - w) / (n - 1)))), true);
}
