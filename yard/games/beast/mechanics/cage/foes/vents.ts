// The One from the Vents (2026-12-22): it grows with every card that frightens it, so it is best scared in few.

import type { Foe } from "./foe.ts";

/** The push it gathers for each card that frightens it. */
const SWELL = { regular: 2, hard: 3 } as const;
const swell = (hard: boolean): number => (hard ? SWELL.hard : SWELL.regular);

export const vents: Foe = {
  says: (hard) => `Every card that frightens it makes it swell: in the cage it pushes ${swell(hard)} harder for each.`,
  more: [
    "A card counts once, however often it hits, and a card whose noise alone reaches it counts too.",
    "It swells while it is loose and in the cage, and the card that runs it in counts.",
    "Creeped Out does not make it swell.",
    "If the cage bursts it is back to its own push.",
  ],
  done: (x, card) => {
    if ((card.given[x.uid] ?? 0) <= 0) return;
    x.me.gathered = (x.me.gathered ?? 0) + swell(x.hard);
    x.sign("swells", { thing: x.uid }, swell(x.hard));
  },
};
