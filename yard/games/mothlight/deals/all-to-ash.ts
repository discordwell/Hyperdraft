// A deck is spent in the fight it wins. Its rules, that what you play burns and what a turn draws, are mechanics/deals.ts.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
import { cardKey } from "../content/cards.ts";
import { MORE, PICKS } from "../mechanics/deals.ts";

export const ALL_TO_ASH: DealFile = {
  name: "All to Ash",
  face: `Every card you play burns, except Powers. You draw ${MORE} more cards each turn, and each win gives you ${PICKS} cards.`,
  sets: {},
  // The Power that says the same, and a relic with no card left to bring back.
  leaves: [cardKey("boats"), relicId("moth_cork")],
};
