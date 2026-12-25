// SCP-1175 (2026-12-24): it can't bear anything new, and whoever runs in is new in the cage. So it is a question of who goes in first:
// with the statue in there before them, nobody is butted. Until 2026-12-25 it smashed every bar that went up beside something in
// the cage (Hammer Down's rule), and a player met five things in the yard that all asked about his bars.

import type { Foe } from "./foe.ts";

/** How much harder whoever it butts pushes from then on: Fright past its nerve, as any more of it in the cage is. */
export const BUTT = { regular: 3, hard: 4 } as const;
const butt = (hard: boolean): number => (hard ? BUTT.hard : BUTT.regular);

export const goat: Foe = {
  about: "Metal statues that wake up at night. They can't bear anything new.",
  says: (hard) => `While it's loose, it butts whoever runs into your cage, and that one pushes ${butt(hard)} harder.`,
  more: [
    "Run it in first and it butts nobody: in the cage it only stands there.",
    "It butts each of them once, as they run in, whatever brought them. Two statues butt twice.",
    "It's extra push like any other, so a card that calms the cage takes it off, and whoever gets out has lost it.",
  ],
  at: {
    ran: (x, { mine, th }) => {
      if (mine || x.inside) return;
      x.sign("butts", { thing: th.uid }, butt(x.hard));
      x.kit.frighten(th.uid, butt(x.hard));
    },
  },
};
