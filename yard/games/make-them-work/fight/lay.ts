// Where everything of the fight stands on the page, in the page's points. Pure: the board, what flies over it and the hand's places
// all read it here, so a card is let go where somebody is seen. The people are as large as the page lets them be (main, 2026-12-27:
// "They are the game"); a row spreads over all its width, and closes up as more of them come.

import type { Rect } from "../../../packages/shell/src/game.ts";

export type Lay = {
  readonly phone: boolean;
  /** The two rows: theirs above, his below. What lies on a side's table stands left of where its people begin. */
  readonly theirs: Rect; readonly his: Rect; readonly x0: number;
  /** The widest somebody's place is. */
  readonly cell: number;
  /** From a row's top: the number, the figure, and what stands under it. */
  readonly number: number; readonly figure: number; readonly foot: number;
  /** The sizes of the words on them. */
  readonly text: { readonly number: number; readonly foot: number; readonly tag: number; readonly tray: number };
  readonly building: Rect;
  readonly hand: Rect; readonly card: { readonly h: number; readonly w: number; readonly whole: number; readonly gap?: number };
  /** The clock of a night, and the hours beside it. */
  readonly clock: Rect;
  readonly buttons: Rect; readonly side: Rect;
};

export function layOf(w: number, h: number, bar: number, phone: boolean): Lay {
  if (phone) {
    const x0 = 44, hand = 114, row = Math.floor((h - bar - hand - 6) / 2), number = 17, foot = 25;
    const theirs = { x: 0, y: bar, w, h: row }, his = { x: 0, y: bar + row + 2, w, h: row }, wide = 236;
    return {
      phone, theirs, his, x0, cell: 118, number, foot, figure: row - number - foot - 4,
      text: { number: 18, foot: 12, tag: 11, tray: 13 },
      building: { x: w - wide - 4, y: theirs.y + 3, w: wide, h: row - 6 },
      hand: { x: 125, y: h - hand - 1, w: w - 125 - 131, h: hand }, card: { h: hand, w: 118, whole: 104, gap: 4 },
      clock: { x: w / 2 - 120, y: h - hand - 1, w: 108, h: 108 },
      buttons: { x: w - 128, y: h - hand - 2, w: 122, h: hand }, side: { x: 6, y: h - hand - 2, w: 116, h: hand },
    };
  }
  const k = Math.min(w / 1500, h / 811), x0 = 78 * k, hand = 176 * k, row = Math.floor((h - bar - hand - 34 * k) / 2), number = 44 * k, foot = 46 * k, wide = Math.min(w * 0.3, 440 * k);
  const theirs = { x: 0, y: bar, w, h: row }, his = { x: 0, y: bar + row + 2, w, h: row };
  return {
    phone, theirs, his, x0, cell: 232 * k, number, foot, figure: (row - number - foot - 8 * k) * 0.96,
    text: { number: 40 * k, foot: 17 * k, tag: 15 * k, tray: 22 * k },
    building: { x: w - wide - 14 * k, y: theirs.y + 10 * k, w: wide, h: row - 20 * k },
    hand: { x: 240 * k, y: h - hand - 8 * k, w: w - (240 + 254) * k, h: hand }, card: { h: hand, w: 156 * k, whole: 112 * k },
    clock: { x: w * 0.4 - 200 * k, y: h - hand - 8 * k, w: hand, h: hand },
    buttons: { x: w - 236 * k, y: h - hand - 8 * k, w: 218 * k, h: hand }, side: { x: 20 * k, y: h - hand - 8 * k, w: 210 * k, h: hand },
  };
}

/** The place of somebody: the ith of `n` in a row. */
export function cellOf(l: Lay, side: 0 | 1, i: number, n: number): Rect {
  const row = side === 1 ? l.theirs : l.his, room = (side === 1 ? l.building.x : l.his.w) - l.x0 - (l.phone ? 4 : 12), w = Math.min(l.cell, room / Math.max(1, n));
  // One more than are counted has no place of their own: they stand at the row's end, over whoever is last, and nobody goes aside.
  return { x: l.x0 + Math.min(i * w, room - w * (i < n ? 1 : 0.75)), y: row.y, w, h: row.h };
}
/** Somebody has so little room that what stands beside them goes. */
export const isTight = (l: Lay, r: Rect): boolean => r.w < l.cell * 0.72;
/** The middle of somebody's figure in their place, for what flies to them. */
export const heart = (l: Lay, r: Rect): readonly [number, number] => [r.x + r.w / 2, r.y + l.number + l.figure * 0.45];
