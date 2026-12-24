// Forget-Me-Not (2026-12-22, a man since 2026-12-24): he forgets overnight, so the question is which of them he can finish today.

import type { Foe } from "./foe.ts";

export const labRat: Foe = {
  says: () => "If he's still loose as your turn ends, he takes his shot and forgets all his Fright.",
  more: [
    "He forgets once every card of your turn has landed. One in your cage forgets nothing.",
    "One who bursts out keeps the half he has until the end of your next turn.",
    "What you have put on him stays: Chills, Jumpy, Starstruck and the others.",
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
