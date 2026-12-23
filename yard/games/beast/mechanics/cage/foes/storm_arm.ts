// The Storm Drain Arm (2026-12-22): as his turn ends, each loose one takes back whoever ran in last.

import type { Foe } from "./foe.ts";
import { IS_OUT, WORN_OUT } from "./words.ts";

export const stormArm: Foe = {
  says: () => "As your turn ends, each loose arm pulls whoever ran in last back out.",
  more: [
    "Two loose arms pull the last two, and an arm in the cage can be pulled out by a loose one.",
    "They pull before the bars are counted. A door shut by a card in the middle of your turn comes too soon for them.",
    IS_OUT,
    `${WORN_OUT} An arm that has hold of it pulls in vain.`,
  ],
  pulls: (x, { inCage, nth }) => {
    const who = inCage.at(-1 - nth);
    if (who !== undefined) x.kit.getOut(who, { foe: x.uid, kind: "pulled" });
  },
};
