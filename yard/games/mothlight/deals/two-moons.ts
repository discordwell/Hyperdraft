// Few great plays in place of many small ones. That a card happens twice is mechanics/deals.ts `everyCardTwice`; what it
// costs is set here, on the card itself, so every page prints the cost it has under the deal.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
import { cardKey, cards } from "../content/cards.ts";

/** How much more every card costs: the catch, and the number to turn. */
const DEARER = 1;

export const TWO_MOONS: DealFile = {
  name: "Two Moons",
  face: `Every card you play happens twice, and costs ${DEARER} more.`,
  sets: Object.fromEntries(
    cards.flatMap((c) => (c.type === "junk" ? [] : (["base", "upgraded"] as const).map((side): [string, number] => [`cards.${c.id}.${side}.cost`, c[side].cost + DEARER]))),
  ),
  // What makes a card happen twice does nothing here, a second copy of a rule that only holds brings nothing, and no card costs nothing.
  leaves: [...["twins", "third", "smoulder", "dance"].map(cardKey), relicId("moth_candle")],
};
