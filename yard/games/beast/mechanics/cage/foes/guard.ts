// The Night Guard (2026-12-22): bars first or scares first, because he cuts some for each thing that runs in.

import type { Foe } from "./foe.ts";

/** The bars he cuts as something runs in. */
const CUT = { regular: 2, hard: 3 } as const;
const cut = (hard: boolean): number => (hard ? CUT.hard : CUT.regular);

export const guard: Foe = {
  says: (hard) => `While he's loose, he cuts ${cut(hard)} of your bars each time something runs into the cage.`,
  more: [
    "He cuts at once, for each thing that runs in, and it uses up no move of his. A prize doesn't stop it.",
    "He cuts no more bars than are up, and none while your bars can't be cut.",
    "He doesn't cut as he runs in himself, and in the cage he cuts nothing.",
    "Two guards cut one after the other.",
  ],
  at: {
    ran: (x, p) => {
      if (p.mine || x.inside) return;
      const n = x.kit.cutBars(cut(x.hard));
      if (n > 0) x.sign("cutsBars", { bars: n }, n);
    },
  },
};
