// SCP-096 (2026-12-22): nobody may see its face. Until he aims a card at it, it only sobs; then it runs at him every turn.
// Before, each card aimed at it made its hits 2 harder, so one look cost little, and it hit for 12 whether he looked or not.

import type { Foe } from "./foe.ts";

/** What it sobs for, and the move it makes in the sob's place once he has aimed a card at it. */
export const SOBS = 4;
export const RUNS = { move: "Run at You", hit: 12 } as const;

export const scp096: Foe = {
  says: () => `It sobs for ${SOBS}. Once you aim a card at it, it runs at you for ${RUNS.hit} every turn.`,
  spent: `You aimed a card at it, so it runs at you for ${RUNS.hit} every turn.`,
  more: [
    "Its sign changes as the card lands, and it runs at you that same turn.",
    "On turn one it hits nobody, unless you aim at it.",
    "A card's Loud alone is not a look, so noise can frighten it all the way into the cage.",
  ],
  puts: { move: RUNS.move, when: (x) => x.me.spent === true },
  at: {
    aim: (x, { mine }) => {
      if (!mine || x.me.spent === true) return;
      x.me.spent = true;
      x.show(RUNS.move);
      x.port.emit("faced", 0, x.uid);
    },
  },
};
