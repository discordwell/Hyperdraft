// The Woken Bear (2026-12-22): it strikes once, and once more for every noise the Work makes.

import type { Foe } from "./foe.ts";

/** The most blows it strikes: all of them on turn 1 leave a full-health Wren standing (test/hard.test.ts). */
const MOST = 4;

export const bear: Foe = {
  says: () => "It strikes once, and once more for every noise your Work makes.",
  more: [
    `It hears what the rim shows as this Work's noise: each ore dug and each ring, less what a card takes off. Noise from the turns before does not count. ${MOST} blows at most.`,
    "It strikes nobody on the turn it roars, so that is the turn to dig.",
  ],
  readies: ({ me }) => void delete me.own,
  counted: ({ me }, { noise }) => void (me.own = { blows: Math.min(MOST, 1 + Math.floor(noise)) }),
  blow: ({ me }, as) => (me.own === undefined ? null : { amount: as.amount, times: Number(me.own["blows"]) }),
};
