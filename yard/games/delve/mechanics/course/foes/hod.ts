// The Hod-carrier (2026-12-22): as his turn comes he drops a stone on each block she left empty.

import type { Foe, FoeCtx } from "./foe.ts";

/** A stone on each block she laid nothing on this Work; beside a `hole` on each block left of it too, laid on or not, and none in it. Where something of hers stands none falls. */
export const drops = (x: FoeCtx, hole?: number): void => {
  for (let b = 0; b < x.c.len; b++) if (b !== hole && (b < (hole ?? 0) || x.me.own?.[b] === undefined)) x.stone(b);
};

export const hod: Foe = {
  says: () => "He drops a stone on every block you leave empty.",
  more: [
    "He drops them as his turn comes, on every block where no card was laid this Work and nothing stands, whichever move he makes.",
    "A card that digs breaks a stone and activates. Any other card laid on one breaks it and does not activate.",
    "In The Low Gallery on Hard, while the Great Digger is under, he also drops one on every block left of its hole, whatever you laid there, and none in the hole. Where something of yours stands he drops none.",
  ],
  counted: (x, done) => {
    x.me.own = Object.fromEntries(done.laid.flatMap((l) => Array.from({ length: l.width }, (_, i) => [l.at + i, 1] as const)));
  },
  // Read as his turn comes: a wall a foe before him broke leaves its block empty, and one she laid this Work does not.
  acts: (x) => drops(x),
};
