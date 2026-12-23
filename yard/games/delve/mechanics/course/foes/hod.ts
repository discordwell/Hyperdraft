// The Hod-carrier (2026-12-22): as his turn comes he drops a stone on each block she left empty.

import type { Foe } from "./foe.ts";

export const hod: Foe = {
  says: () => "He drops a stone on every block you leave empty.",
  more: [
    "He drops them as his turn comes, on every block where no card was laid this Work and nothing stands, whichever move he makes.",
    "A card that digs breaks a stone and activates. Any other card laid on one breaks it and does not activate.",
  ],
  counted: (x, done) => {
    x.me.own = Object.fromEntries(done.laid.flatMap((l) => Array.from({ length: l.width }, (_, i) => [l.at + i, 1] as const)));
  },
  // Read as his turn comes: a wall a foe before him broke leaves its block empty, and one she laid this Work does not.
  acts: (x) => {
    for (let b = 0; b < x.c.len; b++) if (x.me.own?.[b] === undefined) x.stone(b);
  },
};
