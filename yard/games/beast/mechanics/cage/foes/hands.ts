// Drain Hands (2026-12-22): the row matters, because whoever stands behind them waits for them.

import type { Foe } from "./foe.ts";

export const hands: Foe = {
  says: () => "It holds the thing behind it, and that one can't run in until this one does.",
  more: [
    "It holds the next loose thing behind it. While that one is held, more Fright on it once its nerve is gone is panic, and it still makes its moves.",
    "As the hands run in, the one they held runs in right behind them if its nerve is gone.",
    "Hands can hold hands, which hold the next.",
    "Hands that get out of the cage hold again.",
  ],
  waits: (x, th) => !x.inside && x.row.slice(x.row.findIndex((t) => t.uid === x.uid) + 1).find((t) => !x.s.inCage.includes(t.uid))?.uid === th.uid,
};
