// Count up: fork hundred-days (bible/forks.json), kept open by T5 r1 as a named variant. The owner picks it at stop 1
// (LN7, L75): the fork's own direction says no count settles it. No lock: every ten days on the door are a bar the
// rattle cannot take.
//
// What the owner is shown (forks.json `settled.settles`): the share of the days deck's fights where the tally changes
// the line, beside fights won, bosses won and health lost in a won fight, at each act's size. T5 r1, 20 dev seeds:
// as given 1%, 12%, 6% at Acts 1, 2 and 3; count-up 18%, 38%, 29%; fights and bosses won level.

import type { VariantFile } from "../../../packages/core/src/index.ts";

export const COUNT_UP_FILE: VariantFile = {
  title: "Count up",
  about: "No hundred-day lock: every ten days chalked on the door are a bar the rattle cannot take.",
  sets: { "tuning.mech.pen.hundredDays": "count-up" },
};
