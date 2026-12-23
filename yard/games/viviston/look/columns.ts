// How wide each of a row of things stands, so that the longest words of all of them take as few lines as they can: who has little to say gives room to who has much.
import { rowsOf } from '../client/fit.ts';

/** How wide this is in one line. */
export const oneRow = (text: string, size: number): number => { let w = size; while (w < 900 && rowsOf(text, w, size) > 1) w += 3; return w; };
/** `says`: the paragraphs under each, and `least`: how wide each has to be at the least. All of them stand in `room`, none wider than `most`. `rows`: how many lines the longest takes then. */
export function columns(says: readonly (readonly string[])[], room: number, size: number, least: readonly number[], most: number): { readonly across: readonly number[]; readonly rows: number } {
  const narrowest = (paragraphs: readonly string[], rows: number, from: number): number => { let w = from; while (w < most && paragraphs.reduce((n, p) => n + rowsOf(p, w - 1, size), 0) > rows) w += 4; return w; };
  for (let rows = 2; rows < 14; rows++) {
    const all = says.map((s, i) => narrowest(s, rows, least[i]!)), left = room - all.reduce((a, b) => a + b, 0);
    if (left >= 0 && says.every((s, i) => s.reduce((n, p) => n + rowsOf(p, all[i]! - 1, size), 0) <= rows)) return { across: all.map((w) => Math.min(most, w + left / all.length)), rows };
  }
  return { across: says.map(() => Math.min(most, room / says.length)), rows: 14 };
}
