// How wide the game's letters stand, in one place: read out of the font files themselves (fonts/widths.ts, which fonts/cut.py
// writes as it cuts them), for every page that is laid out before its words are drawn. Pure: no React, no DOM.

import { WIDTHS } from "./fonts/widths.ts";

/** The loud face (names, numbers, buttons: always in capitals), the plain one, and the plain one's bold (faces.ts). */
export type Cut = keyof typeof WIDTHS;

/** The loud face as a page and a painted sign name it (faces.ts). */
export const LOUD = '"Beast Loud", "Beast Loud Stand-in", sans-serif';

/** How much further apart than its own files set them the loud face's letters stand, in ems (skin.tsx `sheet`). */
export const TRACK = 0.02;

/**
 * The steps of the shell's `--fs-*` for a line that stands alone in the loud face, which is narrower than the one before it:
 * each is about as wide as it was (as asked, 2026-12-24: END TURN, "ALL 7 FREE TO PLAY", REC and the act's name, the buttons).
 */
export const LOUD_FS = { sm: 20, md: 22, lg: 28, xl: 36, title: 78 } as const;

/** How wide `text` stands at `px`, `track` ems more between its letters. A sign the files have not counts as their widest. */
export function widthOf(text: string, px: number, cut: Cut = "plain", track = cut === "loud" ? TRACK : 0): number {
  const each: Readonly<Record<string, number>> = WIDTHS[cut];
  return [...(cut === "loud" ? text.toUpperCase() : text)].reduce((w, c) => w + (each[c] ?? 1000) / 1000 + track, 0) * px;
}

/** What a page that is laid out before its words are drawn keeps over the files' own widths: a browser rounds, and a machine's own face stands there until the files are in. */
export const SPARE = 1.1;
/** A letter's width as a share of its size where only their number is known: the mean over words as the game has them. */
const MEAN_OF = "Hello, Everybody! Put up 6 bars, +3 for each calm thing in the cage. Overnight Challenge";
export const meanOf = (cut: Cut): number => widthOf(MEAN_OF, 1, cut) / MEAN_OF.length;
