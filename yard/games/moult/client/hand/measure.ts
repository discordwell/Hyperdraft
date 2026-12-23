// How wide the page's letters are, for the rule that says how a hand is written (lay.ts). A word is measured as bold as the
// book's hand gets: its numbers and the rules' words are, and which of them are is not known here.

import { MANNER } from "../book/manner.ts";
import type { Measure } from "./lay.ts";

const { display, body } = MANNER.book;
/** With no canvas to measure on (Node). */
const EM = { pen: 0.54, book: 0.46 } as const;
const AT = 100;

let on: CanvasRenderingContext2D | null | undefined;
const seen = new Map<string, number>();

export const measure: Measure = (text, px, hand) => {
  on ??= typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
  if (on === null) return text.length * px * EM[hand];
  const key = `${hand} ${text}`;
  let w = seen.get(key);
  if (w === undefined) {
    on.font = `700 ${AT}px "${hand === "pen" ? display : body}"`;
    w = on.measureText(text).width / AT;
    seen.set(key, w);
  }
  return w * px;
};
/** What was measured before a font was there is measured again. */
export const forget = (): void => seen.clear();
