// How large Pip's boat is (boat.tsx), for all that must leave it room.

import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { pressOf } from "./table.tsx";

/** Its size, where its rows are, and how large what lies in it is drawn. */
export type Berth = { readonly x: number; readonly w: number; readonly h: number; readonly row: number; readonly rows: number; readonly bow: number; readonly picture: number; readonly words: number };

/** The boat of a page between fights, one row of things, and of a fight: on a desk the piles have a row of their own under the purse. */
export function berthOf(box: DesignBox, fight: boolean): Berth {
  if (box.form === "phone") { const row = pressOf(box), bow = 20; return { x: 0, w: 2 * row + 8, h: row + bow + (fight ? 10 : 2), row, rows: 1, bow, picture: row * 0.66, words: 15 }; }
  const row = fight ? 58 : 74, bow = fight ? 30 : 42, rows = fight ? 2 : 1;
  return { x: 2, w: 164, h: rows * row + bow + (fight ? 2 : 6), row, rows, bow, picture: fight ? 40 : 50, words: fight ? 20 : 23 };
}
