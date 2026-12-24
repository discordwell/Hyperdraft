// SCP-1175 (2026-12-24): bars first and scares after, because it can't bear anything that goes up beside a thing in the
// cage. The rule is Hammer Down's of 2026-12-22. Until later that day he stepped in front of whoever was aimed at: he was taken
// first with that rule or without it, so it asked nothing.

import type { Foe } from "./foe.ts";

/** Every bar a card puts up beside something in the cage is down again, whoever of its kind does it. */
export const smashesNew: Pick<Foe, "at" | "done"> = {
  at: {
    barsPut: (x, { n, later }) => (later === true || x.s.inCage.length === 0 ? n : 0),
  },
  // Said once a card, by the front one alone: it has smashed them all before the next one sees them.
  done: (x, { unbuilt }) => {
    const n = unbuilt?.[x.uid] ?? 0;
    if (n > 0) x.sign("noBars", { bars: n }, n);
  },
};

export const goat: Foe = {
  about: "Metal statues that wake up at night. They can't bear anything newly built, and you've just built a cage.",
  says: () => "Once anything is in the cage, it smashes every bar you add.",
  more: [
    "Put your bars up first: those that stood before, it leaves alone. Whatever else a card of yours does, it still does.",
    "Bars a card sets up for your next turn still come, and so do bars that no card puts up.",
    "It does it while it's loose and while it's in the cage itself. Once it's shut in, it's done.",
    "Once a door has shut and the cage is empty, your bars go up again.",
  ],
  ...smashesNew,
};
