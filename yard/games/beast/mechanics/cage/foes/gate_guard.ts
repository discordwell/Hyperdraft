// Hammer Down (2026-12-22): bars first and scares after, because he knocks down what goes up beside a thing in the cage. No room deals
// him since 2026-12-24; he is here for the runs saved with him in them.

import type { Foe } from "./foe.ts";

/** Every bar a card puts up beside something in the cage is down again, whoever of his kind does it. */
const smashesNew: Pick<Foe, "at" | "done"> = {
  at: {
    barsPut: (x, { n, later }) => (later === true || x.s.inCage.length === 0 ? n : 0),
  },
  // Said once a card, by the front one alone: he has smashed them all before the next one sees them.
  done: (x, { unbuilt }) => {
    const n = unbuilt?.[x.uid] ?? 0;
    if (n > 0) x.sign("noBars", { bars: n }, n);
  },
};

export const gateGuard: Foe = {
  says: () => "Put your bars up first: once anything is in the cage, he knocks down every bar you add.",
  more: [
    "Whatever else a card of yours does, it still does.",
    "Bars a card sets up for your next turn still come, and so do bars that no card puts up.",
    "He does it while he's loose and while he's in the cage himself. Once he's shut in, he's done.",
    "Once a door has shut and the cage is empty, your bars go up again.",
  ],
  ...smashesNew,
};
