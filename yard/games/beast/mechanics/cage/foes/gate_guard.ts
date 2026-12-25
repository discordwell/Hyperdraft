// Hammer Down (2026-12-22): bars first and scares after, because he knocks down what goes up beside a thing in the cage.
//
// Until later the same day he stepped in front of whoever was aimed at. He was taken first with that rule or without it,
// so it asked nothing: not reading it cost 0 to 4 health, and a bigger push only made him dearer.

import type { Foe } from "./foe.ts";

export const gateGuard: Foe = {
  says: () => "Put your bars up first: once anything is in the cage, he knocks down every bar you add.",
  more: [
    "Whatever else a card of yours does, it still does.",
    "Bars a card sets up for your next turn still come, and so do bars that no card puts up.",
    "He does it while he's loose and while he's in the cage himself. Once he's shut in, he's done.",
    "Once a door has shut and the cage is empty, your bars go up again.",
  ],
  at: {
    barsPut: (x, { n, later }) => (later === true || x.s.inCage.length === 0 ? n : 0),
  },
  // Said once a card, by the front one alone: he has knocked them all down before the next one sees them.
  done: (x, { unbuilt }) => {
    const n = unbuilt?.[x.uid] ?? 0;
    if (n > 0) x.sign("noBars", { bars: n }, n);
  },
};
