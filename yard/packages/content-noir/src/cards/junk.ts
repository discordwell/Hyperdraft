// Bible part 1 section 5's Junk cards, as part 4 section 9 lists them.

import type { CardDef } from "@yard/core";
import { cardId } from "@yard/core";

export const HANGOVER = cardId("hangover");
export const BRUISE = cardId("bruise");
export const CHALKED_PALM = cardId("chalked_palm");

export const junkCards: readonly CardDef[] = [
  { type: "junk", id: BRUISE, name: "Bruise", rarity: "special", leaves: "encounter" },
  { type: "junk", id: HANGOVER, name: "Hangover", rarity: "special", leaves: "never" },
  { type: "junk", id: CHALKED_PALM, name: "Chalked Palm", rarity: "special", leaves: "act" },
];
