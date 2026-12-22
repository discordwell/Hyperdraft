// The Thing up the Flagpole (2026-12-22): one card gives it only so much, and it counts what he draws (`Tally`,
// rules.ts `tallied`), so it wants many cards and makes each one cost.

import { tallySays } from "../tally-words.ts";
import type { Foe } from "./foe.ts";

/** The most Fright one card gives it, taken whole: its act, its hits, what its aim sets off and its noise. */
const MOST = { regular: 6, hard: 5 } as const;
const most = (hard: boolean): number => (hard ? MOST.hard : MOST.regular);

export const pole: Foe = {
  says: (hard) => `Each card frightens it by ${most(hard)} at most, and each extra card you draw shakes the cage.`,
  more: [
    "That is for the whole card, its Loud too, and in the cage as well as loose. Fright that no card gives, as Creeped Out's, comes on top.",
    "A card that says a thing runs in still runs it in.",
    tallySays({ of: "drawn", free: 1 }),
  ],
  at: {
    // Only a card's own Fright says what the card has given so far (`given`).
    room: (x, { mine, room, given }) => (mine && given !== undefined ? Math.min(room, Math.max(0, most(x.hard) - given)) : room),
  },
  done: (x, { given }) => {
    if ((given[x.uid] ?? 0) === most(x.hard)) x.sign("caps", { thing: x.uid }, most(x.hard));
  },
};
