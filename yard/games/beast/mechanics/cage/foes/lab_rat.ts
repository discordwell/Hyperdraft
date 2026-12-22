// The Lab Rat (2026-12-22): it learns overnight, so the question is which of them he can finish today.

import type { Foe } from "./foe.ts";

export const labRat: Foe = {
  says: () => "It learns: as your turn ends, a Lab Rat still loose forgets all its Fright.",
  more: [
    "It forgets just before your door shuts, once anything typed at the end of your turn has landed. One in your cage forgets nothing.",
    "One that bursts out keeps the half it has until the end of your next turn.",
    "What you have put on it stays: Creeped Out, Spooked, Starstruck and the others.",
  ],
  overnight: (x) => {
    const { nerve, left } = x.th;
    const fright = nerve - left + (x.s.panic[x.uid] ?? 0);
    if (fright <= 0) return;
    x.sign("forgets", { thing: x.uid }, fright);
    delete x.s.panic[x.uid];
    x.port.restoreNerve(x.uid, nerve);
  },
};
