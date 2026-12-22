// The Lab Rat (2026-12-22): it learns, so whatever runs into the cage ahead of it takes his work on it away.

import type { Foe } from "./foe.ts";

export const labRat: Foe = {
  says: () => "It learns: the moment anything runs into the cage, all Fright on it is gone.",
  more: [
    "Only a Lab Rat still loose forgets. One whose nerve goes on the same card runs in with the rest and forgets nothing.",
    "What you have put on it stays: Creeped Out, Spooked, Starstruck and the others.",
    "A noise at the end of your turn that runs something in makes it forget too.",
  ],
  ranIn: (x) => {
    if (x.inside) return;
    const { nerve, left } = x.th;
    const fright = nerve - left + (x.s.panic[x.uid] ?? 0);
    if (fright <= 0) return;
    x.sign("forgets", { thing: x.uid }, fright);
    delete x.s.panic[x.uid];
    x.port.restoreNerve(x.uid, nerve);
  },
};
