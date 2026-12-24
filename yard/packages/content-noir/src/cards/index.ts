// The 100 reward cards of bible part 4 sections 1 to 7, by group.
// 2026-12-24, the owner's rule for every game: name and picture point at what the thing does, for somebody who knows
// nothing of its world. So a name may differ from its id: the ids stay, and old saves load.

import type { CardDef } from "@yard/core";
import { bruiserCards } from "./bruiser.ts";
import { legworkCards } from "./legwork.ts";
import { grifterCards } from "./grifter.ts";
import { fixerCards } from "./fixer.ts";
import { scholarCards } from "./scholar.ts";
import { bridgeCards } from "./bridges.ts";
import { neutralCards } from "./neutral.ts";

export { bruiserCards, legworkCards, grifterCards, fixerCards, scholarCards, bridgeCards, neutralCards };

export const rewardCards: readonly CardDef[] = [
  ...bruiserCards, ...legworkCards, ...grifterCards, ...fixerCards, ...scholarCards, ...bridgeCards, ...neutralCards,
];
