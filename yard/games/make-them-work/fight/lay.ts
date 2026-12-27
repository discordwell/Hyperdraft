// Where everything of the fight stands on the page, in the page's points. Pure: the board, what flies over it and the hand's places
// all read it here, so a card is let go where somebody is seen.

import type { Rect } from "../../../packages/shell/src/game.ts";
import { DESKS, PLACES } from "./rules.ts";

export type Lay = {
  readonly phone: boolean;
  /** One desk's width, and where the first one begins. */
  readonly cw: number; readonly x0: number;
  /** The two rows: theirs above, his below. */
  readonly theirs: Rect; readonly his: Rect;
  /** From a row's top: the number, the figure, the plate, the bar of the week, the name. */
  readonly number: number; readonly figure: number; readonly plate: number; readonly week: number; readonly name: number;
  /** The sizes of the words on them. */
  readonly text: { readonly number: number; readonly plate: number; readonly week: number; readonly name: number; readonly tag: number; readonly tray: number };
  readonly building: Rect;
  readonly hand: Rect; readonly card: { readonly h: number; readonly w: number; readonly whole: number };
  /** The clock of a night, and the hours beside it. */
  readonly clock: Rect;
  readonly buttons: Rect; readonly side: Rect;
};

export function layOf(w: number, h: number, bar: number, phone: boolean): Lay {
  if (phone) {
    const x0 = 52, cw = (w - x0 - 6) / DESKS, hand = 118, room = h - bar - hand - 12, row = Math.floor(room / 2) - 2;
    const theirs = { x: 0, y: bar, w, h: row }, his = { x: 0, y: bar + row + 3, w, h: row };
    const number = 15, plate = 17, week = 13;
    return {
      phone, cw, x0, theirs, his, number, plate, week, name: 0, figure: row - number - plate - week - 5,
      text: { number: 14, plate: 11, week: 10, name: 0, tag: 10, tray: 12 },
      building: { x: x0 + PLACES * cw + 6, y: theirs.y + 2, w: w - x0 - PLACES * cw - 12, h: row - 4 },
      hand: { x: 126, y: h - hand - 2, w: w - 126 - 134, h: hand }, card: { h: hand, w: 100, whole: 92 },
      clock: { x: w / 2 - 120, y: h - hand - 2, w: 106, h: 106 },
      buttons: { x: w - 128, y: h - hand - 2, w: 122, h: hand }, side: { x: 6, y: h - hand - 2, w: 116, h: hand },
    };
  }
  const k = Math.min(w / 1500, h / 811), x0 = 112 * k, cw = (w - x0 - 48 * k) / DESKS, hand = 206 * k, row = Math.floor((h - bar - hand - 78 * k) / 2);
  const theirs = { x: 0, y: bar, w, h: row }, his = { x: 0, y: bar + row + 6, w, h: row };
  const number = 28 * k, plate = 28 * k, week = 20 * k, name = 32 * k;
  return {
    phone, cw, x0, theirs, his, number, plate, week, name, figure: row - number - plate - week - name - 16 * k,
    text: { number: 23 * k, plate: 16.5 * k, week: 13.5 * k, name: 13 * k, tag: 13.5 * k, tray: 20 * k },
    building: { x: x0 + PLACES * cw + 26 * k, y: theirs.y + 10 * k, w: w - x0 - PLACES * cw - 64 * k, h: row - 14 * k },
    hand: { x: 236 * k, y: h - hand - 14 * k, w: w - (236 + 262) * k, h: hand }, card: { h: hand, w: 160 * k, whole: 146 * k },
    clock: { x: w * 0.4 - 210 * k, y: h - hand - 14 * k, w: hand, h: hand },
    buttons: { x: w - 244 * k, y: h - hand - 14 * k, w: 224 * k, h: hand }, side: { x: 20 * k, y: h - hand - 14 * k, w: 206 * k, h: hand },
  };
}

/** The cell of somebody: the ith of a row. */
export const cellOf = (l: Lay, side: 0 | 1, i: number): Rect => ((row) => ({ x: l.x0 + i * l.cw, y: row.y, w: l.cw, h: row.h }))(side === 1 ? l.theirs : l.his);
/** The middle of somebody's figure in their cell, for what flies to them. */
export const heart = (l: Lay, r: Rect): readonly [number, number] => [r.x + r.w / 2, r.y + l.number + l.figure * 0.5];
