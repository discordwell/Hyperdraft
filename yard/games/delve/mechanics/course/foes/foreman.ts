// The Foreman (2026-12-22): he calls a number of cards as her turn starts, and strikes once, and once more for each card
// she lays over or under it. Cards that dig are counted last, up to his number and never past it.

import type { Foe } from "./foe.ts";

/** What he calls on each move. */
const CALLS: Readonly<Record<string, number>> = { Drive: 3, Sweep: 2, Bellow: 4 };
/** The most blows he strikes. */
export const MOST_BLOWS = 3;

export const foreman: Foe = {
  // 2026-12-22 (a first player): the tip said "a number" while the one he called stood only on his board. 2026-12-23
  // (another): it said each card is a blow more and never where that ends, and six cards on a call of three were three blows.
  says: (_hard, n) => `${n === undefined ? "He calls a number." : `He calls ${n} card${n === 1 ? "" : "s"} this turn.`} He strikes once, and again for each card off it, ${MOST_BLOWS} at most. Digging never takes you over.`,
  brief: (_hard, n) => `He ${n === undefined ? "calls a number" : `calls ${n} card${n === 1 ? "" : "s"} this turn`}: he strikes once, and again for each card off it, ${MOST_BLOWS} at most.`,
  more: [
    `He calls ${CALLS["Drive"]}, then ${CALLS["Sweep"]}, then ${CALLS["Bellow"]}, over and over. He strikes once, and once more for each card laid over or under his number, ${MOST_BLOWS} times at most.`,
    "A card that digs ore is counted last. It can make up his number and never go over it.",
    "A wide card is one card. A card laid over a thing that stands counts, and a card activated from the hand does not.",
    "He never calls more than the blocks that were free as the turn began, and never less than one.",
  ],
  readies: (x) => {
    delete x.me.own;
    const called = CALLS[x.move ?? ""];
    if (called === undefined) delete x.me.n;
    else x.me.n = Math.max(1, Math.min(called, x.open().length));
  },
  counted: (x, done) => {
    const n = x.me.n;
    if (n === undefined) return;
    const rest = done.laid.filter((l) => !l.dug).length;
    const count = Math.max(rest, Math.min(n, done.laid.length));
    x.me.own = { blows: Math.min(MOST_BLOWS, 1 + Math.abs(count - n)) };
  },
  blow: (x, as) => (x.me.own === undefined ? null : { amount: as.amount, times: Number(x.me.own["blows"]) }),
};
