// How large Pip's boat is (boat.tsx), for all that must leave it room.

import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { pressOf } from "./table.tsx";

/** Its size, where its rows are, and how large what lies in it is drawn. */
export type Berth = { readonly x: number; readonly w: number; readonly h: number; readonly row: number; readonly rows: number; readonly bow: number; readonly picture: number; readonly words: number };

/** The boat of a page between fights, and of a fight (`rows` of two things each). */
export function berthOf(box: DesignBox, fight: boolean): Berth {
  if (box.form === "phone") { const row = pressOf(box), bow = 12; return { x: 0, w: 2 * row + 8, h: 2 * row + bow + (fight ? 10 : 2), row, rows: 2, bow, picture: row * 0.66, words: 15 }; }
  const row = fight ? 58 : 74, rows = fight ? 3 : 2, bow = fight ? 26 : 34;
  return { x: 2, w: fight ? 122 : 164, h: rows * row + bow + 6, row, rows, bow, picture: fight ? 38 : 50, words: fight ? 19 : 23 };
}
