// The Foreman (2026-12-22): he calls a number of cards as her turn starts, and strikes once, and once more for each card
// she lays over or under it.

import type { Foe } from "./foe.ts";

/** What he calls on each move. */
const CALLS: Readonly<Record<string, number>> = { Drive: 3, Sweep: 2, Bellow: 4 };
/** The most blows he strikes. */
export const MOST_BLOWS = 3;

export const foreman: Foe = {
  says: () => "He calls a number. Each card you lay over or under it is one more blow.",
  more: [
    `He calls ${CALLS["Drive"]}, then ${CALLS["Sweep"]}, then ${CALLS["Bellow"]}, over and over. He strikes once, and once more for each card laid over or under his number, ${MOST_BLOWS} times at most.`,
    "A wide card is one card. A card laid over a thing that stands counts, and a card fired from the hand does not.",
    "He never calls more than the blocks that were free as the turn began, and never less than one.",
  ],
  readies: (x) => {
    delete x.me.own;
    const called = CALLS[x.move ?? ""];
    if (called === undefined) delete x.me.n;
    else x.me.n = Math.max(1, Math.min(called, x.open().length));
  },
  counted: (x, done) => {
    if (x.me.n !== undefined) x.me.own = { blows: Math.min(MOST_BLOWS, 1 + Math.abs(done.laid.length - x.me.n)) };
  },
  blow: (x, as) => (x.me.own === undefined ? null : { amount: as.amount, times: Number(x.me.own["blows"]) }),
};
