// The 100 reward cards of bible part 4 sections 1 to 7, by group.
// 2026-12-24, the owner's rule on names: one changes only when it points the wrong way, or when hardly anybody knows the word
// and the picture does not show it either; the street's own words of 1931 stay. The id stays, so a name may differ from it.

import type { CardDef } from "@yard/core";
import { bruiserCards } from "./bruiser.ts";
import { legworkCards } from "./legwork.ts";
import { grifterCards } from "./grifter.ts";
import { fixerCards } from "./fixer.ts";
import { scholarCards } from "./scholar.ts";
import { bridgeCards } from "./bridges.ts";
import { neutralCards } from "./neutral.ts";
import { laidAsideCards } from "./laid-aside.ts";

export { bruiserCards, legworkCards, grifterCards, fixerCards, scholarCards, bridgeCards, neutralCards, laidAsideCards };

export const rewardCards: readonly CardDef[] = [
  ...bruiserCards, ...legworkCards, ...grifterCards, ...fixerCards, ...scholarCards, ...bridgeCards, ...neutralCards,
];
