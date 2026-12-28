// How wide the page's letters are, for the rule that says how a hand is written (lay.ts). A word is measured as bold as the
// book's hand gets: its numbers and the rules' words are, and which of them are is not known here. A space is the other way
// about, the bold one the narrower: "Gain 4 Shell. If" fitted by a third of a pixel in the count and not on the page, and the
// card's last line lay over its picture (a player, 2026-12-27).

import { MANNER } from "../book/manner.ts";
import type { Measure } from "./lay.ts";

const { display, body } = MANNER.book;
/** With no canvas to measure on (Node). */
const EM = { pen: 0.54, book: 0.46 } as const;
const AT = 100;

const SPACES = /[ \u00a0]/g;

let on: CanvasRenderingContext2D | null | undefined;
const seen = new Map<string, number>();

export const measure: Measure = (text, px, hand) => {
  on ??= typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
  if (on === null) return text.length * px * EM[hand];
  const key = `${hand} ${text}`;
  let w = seen.get(key);
  if (w === undefined) {
    const canvas = on, wide = (of: string, weight: 500 | 700): number => { canvas.font = `${weight} ${AT}px "${hand === "pen" ? display : body}"`; return canvas.measureText(of).width / AT; };
    w = wide(text, 700) + (hand === "pen" ? 0 : (text.match(SPACES)?.length ?? 0) * Math.max(0, wide(" ", 500) - wide(" ", 700)));
    seen.set(key, w);
  }
  return w * px;
};
/** What was measured before a font was there is measured again. */
export const forget = (): void => seen.clear();
