// Bible part 1 section 5's Junk cards. Unit: noir content (U6).

import type { CardDef } from "@yard/core";
import { cardId } from "@yard/core";

export const HANGOVER = cardId("hangover");
export const BRUISE = cardId("bruise");

export const junkCards: readonly CardDef[] = [
  { type: "junk", id: BRUISE, name: "Bruise", rarity: "special", leaves: "encounter" },
  { type: "junk", id: HANGOVER, name: "Hangover", rarity: "special", leaves: "never" },
  { type: "junk", id: cardId("chalked_palm"), name: "Chalked Palm", rarity: "special", leaves: "act" },
];
