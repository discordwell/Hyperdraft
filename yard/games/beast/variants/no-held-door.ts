// No held door: fork door-price (bible/forks.json), kept open by T5 r8 as a named variant. A short cage always bursts at
// the turn's end: the door cannot be held for health.
//
// Why it is open: read again on the reference the gate trusts (40 dev seeds, the starter over an act of Act 1's size,
// health carried), the careless player clears 2 acts with a held door at 2 health a bar, 20 at 1 a bar and 0 with none;
// the reference player clears 28, 40 and 40. The held door as decided lowers the reference by 12 acts, past the
// measure's noise of five, yet with no held door the same player never leaves a cage short (0 bursts a fight): it takes
// a hold it does not need and pays 3.9 health a fight for it. A measure read by a player who misses a play is not
// trusted until the play is mended (LN90; ask T5-held-door-search).
//
// What settles it (forks.json `settled.settles`): the same act read again once the reference player's held doors are
// read over the act. This variant wins if the as-decided arm still lowers the reference's acts past the five-act noise.

import type { VariantFile } from "../../../packages/core/src/index.ts";

export const NO_HELD_DOOR_FILE: VariantFile = {
  title: "No Holding the Door",
  about: "A short cage always bursts at the end of the turn: you cannot hold the door for health.",
  sets: { "tuning.mech.cage.door": "none" },
};
