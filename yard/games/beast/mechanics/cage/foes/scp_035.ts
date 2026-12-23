// SCP-035, the Possessive Mask (2026-12-22): it does nothing without somebody to wear it. Before, it asked nothing: on turn
// three it and the two guards it had called hit for 32, and it ended 10 of the 34 runs that met it.

import type { Foe } from "./foe.ts";

export const scp035: Foe = {
  says: () => "It falls off anyone who runs in, and loses its next move.",
  more: [
    "Its sign is crossed out as they run in, so you see it before your turn ends.",
    "It loses one move for the turn, however many run in.",
    "While nobody runs in, it makes every move on its sign.",
  ],
  starts: (x) => void delete x.me.lostBy,
  at: {
    ran: (x, { mine }) => {
      if (mine || x.inside || x.move === null || !x.port.hesitate(x.uid)) return;
      x.me.lostBy = "fell";
      x.port.emit("fell", 0, x.uid);
    },
  },
};
