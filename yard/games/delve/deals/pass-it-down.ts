// Written from delve-turned 1 and the critic's reading of the ten deals (2026-12-22). The swap of the two words, and the
// bound that a card which says either fires once a Work, are mechanics/course/deals.ts (`passedDown`, `saysEither`): the
// number to turn is that bound.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { kindId } from "../mechanics/course/kinds.ts";

export const PASS_IT_DOWN: DealFile = {
  name: "Pass It Down",
  // The first two sentences are the deal as asked for, word for word (2026-12-22). The cards in the hand already say their
  // new words, and a player who changed them about once more in his head would read every one of them wrong: the third.
  face: "\"The next card\" means every card to its right. \"Cards to its right\" means the next card alone. Your cards already say it so. One that says either activates only once.",
  sets: {
    "firstChoice.cards": (["swing", "hone", "cast", "heaped"] as const).map(kindId),
  },
  // What points to its right in words of its own, which the swap would leave with nothing to say.
  leaves: (["grain", "counting", "digin", "counterweight"] as const).map(kindId),
};
