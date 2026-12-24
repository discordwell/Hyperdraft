// SCP-682, the Hard-to-Destroy Reptile (2026-12-22): it comes back from anything, and while it does, it doesn't bite.
// Before, it mended 5 with every move and bit as well, and its bites were half of a room that cost 21 health.

import type { Foe } from "./foe.ts";

/** The move it makes in its bite's place, the Fright in one turn that brings it, and what it grows back. */
export const GROWS = { move: "Grow It Back", at: 40, back: 15 } as const;

export const scp682: Foe = {
  says: () => `If it takes ${GROWS.at} Fright in one turn, it grows back ${GROWS.back} of it in place of its bite.`,
  more: [
    "Its move changes on its sign as you reach it, so you see it before your turn ends.",
    "All Fright on it that turn counts, whatever gives it.",
    "Take its move and it neither bites nor grows back.",
  ],
  brink: (x, th) => (x.inside || th.move == null || th.move === GROWS.move ? null : GROWS.at - (x.me.own?.["took"] ?? 0)),
  puts: { move: GROWS.move, when: (x) => x.move !== null && (x.me.own?.["took"] ?? 0) >= GROWS.at },
  starts: (x) => void delete x.me.own,
  at: {
    frightened: (x, { mine, n }) => {
      if (!mine || x.inside) return;
      const took = (x.me.own?.["took"] ?? 0) + n;
      x.me.own = { took };
      if (took >= GROWS.at && x.move !== null && x.move !== GROWS.move) x.show(GROWS.move);
    },
  },
  after: (x) => void delete x.me.own,
};
