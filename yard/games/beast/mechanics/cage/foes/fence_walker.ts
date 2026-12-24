// The Fence Walker (2026-12-22): it is as tall as a fence, so only a tall wall holds it, however little it pushes.

import type { Foe } from "./foe.ts";
import { IS_OUT, WORN_OUT } from "./words.ts";

/**
 * The fewest bars a wall may have and hold it. Until later the same day it was 16 and 20: a deck of the act puts up about 7
 * bars a turn, so holding one took three turns of them, and what a thing asks is to be answered from a hand and a half.
 */
const TALL = { regular: 12, hard: 14 } as const;
const tall = (hard: boolean): number => (hard ? TALL.hard : TALL.regular);

export const fenceWalker: Foe = {
  says: (hard) => `It steps over any wall under ${tall(hard)} bars, however little it pushes.`,
  more: [
    "The bars are counted as the door shuts, before the cell takes any. A door you hold is as tall as its bars.",
    "A Hundred Days holds it whatever the bars.",
    IS_OUT,
    WORN_OUT,
    "The door uses up the bars even if nobody stays in.",
  ],
  bars: (hard) => ({ wall: tall(hard) }),
  slips: (x, door) => (door.bars < tall(x.hard) ? "stepsOver" : null),
};
