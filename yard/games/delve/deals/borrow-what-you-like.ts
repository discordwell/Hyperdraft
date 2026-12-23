// Written from delve-deals 2 and its critic's change (2026-12-22): what a lent card pays and when it goes back is
// mechanics/course/deals.ts.

import type { DealFile } from "../../../packages/core/src/index.ts";
import type { Kind, KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, STARTER, kindId } from "../mechanics/course/kinds.ts";

const RARES = (Object.keys(KINDS) as KindKey[]).filter((k) => (KINDS[k] as Kind).rarity === "rare");
/** The rares he is not lent, the number to turn: Tansy alone sells the two of these. Too strong, hold back Temper, then Double Shift, then Guide Stone. */
const HELD_BACK: readonly KindKey[] = RARES.filter((k) => (KINDS[k] as Kind).fenceOnly === true);

export const BORROW_WHAT_YOU_LIKE: DealFile = {
  name: "Borrow What You Like",
  face: "The King lends you one of every rare card. Lay one, and it goes back when the fight is won, but the card laid after it gains a level for good. You'll find no others.",
  // The sixteen are the first morning, so nothing else is laid out on it.
  sets: { starterDeck: [...STARTER, ...RARES.filter((k) => !HELD_BACK.includes(k))].map(kindId), "firstChoice.cards": [] },
  leaves: RARES.map(kindId),
};
