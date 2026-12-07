// The 100 reward cards of bible part 4 sections 1 to 7, by group.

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
