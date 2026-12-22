// The Rat Swarm (2026-12-22): it grows with every card played while it is in the cage, so it comes in last.

import type { Foe } from "./foe.ts";

/** The push it gathers for each card played while it is in the cage. */
const GROW = { regular: 1, hard: 2 } as const;
const grow = (hard: boolean): number => (hard ? GROW.hard : GROW.regular);

export const rats: Foe = {
  says: (hard) => `Once it's in the cage, every card you play makes it push ${grow(hard)} harder.`,
  more: ["The card that runs it in doesn't count.", "If it gets out of the cage it is back to its own push."],
  done: (x, card) => {
    if (!x.inside || !card.in.includes(x.uid)) return;
    x.me.gathered = (x.me.gathered ?? 0) + grow(x.hard);
    x.sign("swells", { thing: x.uid }, grow(x.hard));
  },
};
