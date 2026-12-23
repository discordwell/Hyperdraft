// A hand built over several turns. Its rules, that the hand stays and what a turn draws, are mechanics/deals.ts.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
import { cardKey } from "../content/cards.ts";
import { FEWER } from "../mechanics/deals.ts";

export const NOTHING_OVERBOARD: DealFile = {
  name: "Nothing Overboard",
  face: `Your hand stays when your turn ends. After the first turn of a fight you draw ${FEWER} fewer cards.`,
  sets: {},
  // What only keeps cards in hand, and what lives on those that do not stay.
  leaves: [cardKey("still"), relicId("moth_hook"), relicId("moth_coat"), relicId("moth_grate")],
};
