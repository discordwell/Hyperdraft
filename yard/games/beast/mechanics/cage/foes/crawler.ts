// The Shutter Crawler (2026-12-22): it comes out through any gap, so a wall much higher than the push does not hold it.

import type { Foe } from "./foe.ts";
import { IS_OUT, WORN_OUT } from "./words.ts";

/** The most bars to spare a door may have and still hold it. */
const MOST = { regular: 6, hard: 4 } as const;
const most = (hard: boolean): number => (hard ? MOST.hard : MOST.regular);

export const crawler: Foe = {
  says: (hard) => `If a door shuts with more than ${most(hard)} bars to spare, it slips out between them.`,
  more: [
    "Bars to spare are the bars up less the whole push in the cage, its own push too.",
    "A door you hold has none to spare, so it stays in. A Hundred Days holds it whatever the bars.",
    IS_OUT,
    WORN_OUT,
    "The door uses up the bars even if nobody stays in.",
  ],
  bars: (hard) => ({ spare: most(hard) }),
  slips: (x, door) => (!door.held && door.bars - door.push > most(x.hard) ? "slips" : null),
};
