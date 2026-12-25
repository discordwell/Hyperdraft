// SCP-1568 (2026-12-24): whoever ran in last is out again before the bars are counted, while it is loose. The rule is the
// Field Medic's of 2026-12-22.

import type { Foe } from "./foe.ts";
import { IS_OUT, WORN_OUT } from "./words.ts";

/** Each loose one of a kind that pulls takes back one, the last in first. */
export const takesBack: Pick<Foe, "pulls"> = {
  pulls: (x, { inCage, nth }) => {
    const who = inCage.at(-1 - nth);
    if (who !== undefined) x.kit.getOut(who, { foe: x.uid, kind: "pulled" });
  },
};

export const crab: Foe = {
  about: "A hermit crab in a fishing boat. Whatever's in a net, it takes out again.",
  says: () => "If it's loose as your turn ends, it reaches in and takes back whoever ran in last.",
  more: [
    "It reaches in before the bars are counted. A door a card shuts in the middle of your turn is too quick for it.",
    "In the cage it takes nobody back.",
    IS_OUT,
    `${WORN_OUT} The crab reaches for it in vain.`,
  ],
  ...takesBack,
};
