// How the slips of a dock lie: four in a row, two rows, and what is left on each for the thing it sells.

import type { Written } from "./fit.ts";
import { letters, lettersSlim } from "./fit.ts";

export const COLS = 4;
export type Slips = { readonly phone: boolean; readonly gap: number; /** Where the first row begins. */ readonly rest: number; readonly w: number; readonly h: number; readonly priceW: number; readonly head: number; readonly pad: number; readonly cardW: number; readonly cardH: number };
/** On a page of `w` by `h`. */
export function slipsOf(w: number, h: number, phone: boolean): Slips {
  const gap = phone ? 6 : 18;
  const tight = phone || w < 1500;
  const slipW = Math.floor((w - (phone ? 20 : tight ? 48 : 96) - gap * (COLS - 1)) / COLS);
  const rest = phone ? 88 : h * 0.285;
  const slipH = Math.floor((h - rest - (phone ? 44 : 116) - gap) / 2);
  // A slip: who wants how much on its first line, and under it the price beside what it buys; on the phone the price stands on the first line too, and what it buys has the whole width.
  const [priceW, head, pad] = phone ? [0, 24, 5] : tight ? [46, 52, 10] : [52, 56, 12];
  return { phone, gap, rest, w: slipW, h: slipH, priceW, head, pad, cardW: slipW - priceW - pad * 2 - (phone ? 3 : 8), cardH: slipH - head - pad * 2 - (phone ? 2 : 6) };
}
/** The letters in which all that is said of somebody stands on their slip: what they do and what they ask for; 0 when it does not fit. */
export const deedLetters = (told: Written, w: number, h: number, slim: boolean): number => (slim ? lettersSlim(told, w, h) : letters(told, w, h - 12, 9));
