// How large an entry of the book is written and how high it then stands, reckoned from its letters, so that a page can lay
// out as many as it has before one of them is drawn.

import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { INITIAL, LINE, TITLE, nameOf } from "./entry.tsx";

/** How entries are written, px: how wide a column, how large the words, how wide a miniature (0 for none); and how large the names, in the size of the words. */
export type Written = { readonly colW: number; readonly e: number; readonly mini: number; readonly title: number };
/** How wide a letter of the words is, and one of a name, in their own size; how high the line of a name is, in that of the words, and one that goes on two lines. */
const LETTER = 0.51, NAMED = 0.58, NAME = 1.85, NAME_2 = 3.1;
/** How wide what is written stands in its column, px. */
const wideOf = ({ colW, e, mini }: Omit<Written, "title">): number => colW - (INITIAL + 0.62) * e - (mini > 0 ? mini + 0.62 * e : 0);
/** The names so large that the longest of them goes on one line, if it is none the smaller than so. */
const LEAST = 1.12;
export function titled<W extends Omit<Written, "title">>(faces: readonly CardFace[], w: W): W & Written {
  const goes = wideOf(w) / (Math.max(...faces.map((f) => nameOf(f).length)) * NAMED * w.e);
  return { ...w, title: goes < LEAST ? TITLE : Math.min(TITLE, goes) };
}
/** How high an entry stands so written, px. */
export function highOf(face: CardFace, w: Written): number {
  const { e, mini } = w, wide = wideOf(w), named = (nameOf(face).length * NAMED * w.title * e) / wide;
  return Math.max((named > 1.001 ? NAME_2 : NAME) * e + Math.ceil((face.text.length * LETTER * e) / wide) * LINE * e, (INITIAL + 1.6) * e, mini / 1.5);
}

/** What the sheet of an entry goes by (entry.tsx). */
export const sizes = (w: Written & { readonly apart: number }): Record<string, string> => ({ "--e": `${w.e}px`, "--mini": `${w.mini}px`, "--apart": `${w.apart}px`, "--name": `${NAME}`, "--title": `${w.title}` });
