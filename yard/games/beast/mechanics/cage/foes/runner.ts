// The Thing from the Bottom (2026-12-22): it fills the cage, so it needs a turn and a door of its own.

import type { Foe } from "./foe.ts";
import { IS_OUT } from "./words.ts";

export const runner: Foe = {
  says: () => "Nothing else fits in the cage with it: as it runs in, the others are squeezed out.",
  more: [
    "While it is in the cage everything else waits, whatever its Fright, and more Fright on one at its nerve is panic. Once a door shuts on it, the next card you play runs them in.",
    IS_OUT,
    "It squeezes out one that is worn out too, and being squeezed out wears nothing out.",
  ],
  waits: (x, th) => x.inside && th.uid !== x.uid,
  at: {
    ran: (x, p) => {
      if (p.mine) for (const uid of [...x.s.inCage]) if (uid !== x.uid) x.kit.getOut(uid, { foe: x.uid, kind: "squeezed" });
    },
  },
};
