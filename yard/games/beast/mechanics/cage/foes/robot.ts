// SCP-1370 (2026-12-24): it introduces itself anew each turn and means it, so whatever he starts on it he has to finish today.

import type { Foe } from "./foe.ts";

/** One still loose as his turn ends forgets all the Fright on it, once every noise of the turn has landed; Forget-Me-Not has the same (lab_rat.ts). */
export const forgetsOvernight: Pick<Foe, "overnight"> = {
  overnight: (x) => {
    const { nerve, left } = x.th;
    const fright = nerve - left + (x.s.panic[x.uid] ?? 0);
    if (fright <= 0) return;
    x.sign("forgets", { thing: x.uid }, fright);
    delete x.s.panic[x.uid];
    x.port.restoreNerve(x.uid, nerve);
  },
};

export const robot: Foe = {
  about: "It has declared war on everybody here, a houseplant too. The houseplant won.",
  says: () => "If it's still loose as your turn ends, it's somebody new, and has forgotten all its Fright.",
  more: [
    "It forgets once every card of your turn has landed. One in your cage forgets nothing.",
    "One that bursts out keeps the half it has until the end of your next turn.",
    "What you have put on it stays: Chills, Jumpy, Starstruck and the others.",
  ],
  ...forgetsOvernight,
};
