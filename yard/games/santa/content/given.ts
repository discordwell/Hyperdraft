// Cards nobody chooses from three: pushed into his hand by what stands in the way.

import type { CardDef } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";

export const LETTER = cardId("letter");
export const GIVEN: readonly CardDef[] = [
  { type: "skill", id: LETTER, name: "Your Sleigh's Warranty", rarity: "special", archetype: "neutral", symbols: [], base: { cost: 1, keywords: ["exhaust"], effect: [] }, upgraded: { cost: 1, keywords: ["exhaust"], effect: [] } },
];
