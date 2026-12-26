// Field Medic (2026-12-22, a man since 2026-12-24): as the turn ends, each loose one takes back whoever ran in last.
// No room deals him since 2026-12-24 (SCP-1568 has his rule); he is here for the runs saved with him in them.

import { takesBack } from "./crab.ts";
import type { Foe } from "./foe.ts";
import { IS_OUT, WORN_OUT } from "./words.ts";

export const stormArm: Foe = {
  says: () => "If he's loose as your turn ends, he pulls whoever ran in last back out.",
  more: [
    "Two loose Field Medics pull the last two, and one in the cage can be pulled out by a loose one.",
    "They pull before the bars are counted. A door shut by a card in the middle of your turn comes too soon for them.",
    IS_OUT,
    `${WORN_OUT} A Field Medic who has hold of it pulls in vain.`,
  ],
  ...takesBack,
};
