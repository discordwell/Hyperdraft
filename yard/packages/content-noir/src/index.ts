// @yard/content-noir: the noir game as data, and the Game that runs it.

import type { Content, Game } from "@yard/core";
import { indexById } from "@yard/core";
import { rules } from "@yard/mechanics";
import { economy, tuning } from "./economy.ts";
import { starterCards, starterDeck } from "./cards/starter.ts";
import { rewardCards } from "./cards/rewards.ts";
import { junkCards, HANGOVER } from "./cards/junk.ts";
import { relics } from "./relics.ts";
import { enemies } from "./enemies.ts";
import { cases } from "./cases/index.ts";
import { leads } from "./leads.ts";
import { flags } from "./flags.ts";
import { acts } from "./acts.ts";

export const content: Content = {
  name: "noir",
  economy,
  tuning,
  cards: indexById([...starterCards, ...rewardCards, ...junkCards]),
  relics: indexById(relics),
  enemies: indexById(enemies),
  cases: indexById(cases),
  leads: indexById(leads),
  flags: indexById(flags),
  acts,
  starterDeck,
  hardJunk: HANGOVER,
};

export const noir: Game = { content, rules };

export * from "./cards/starter.ts";
export { WINE_CELLAR, ONE_RAT, TWO_RATS } from "./cases/wine-cellar.ts";
export { NINTH_STREET, TAR_STREET, BIG_SAL_OFFICE, ASHWORTH_STUDY, ANCHOR } from "./cases/act1.ts";
export { FULTON_STREET, JUNGLE, PEACOAT_CASE, CABLE_STREET, RAGMAN_LOFT, STREET_BEAT } from "./cases/provisional.ts";
export { SEWER_RAT, MUGGER, PICKPOCKET, GOON, BIG_SAL, BUTLER, CHORISTER, JUNGLE_BUZZARD, YARD_BULL, PEACOAT, PROFESSOR, RAGMAN, DEBTOR, RAGPICKER } from "./enemies.ts";
export { wineCellarExample } from "./examples/wine-cellar.ts";
export { LETTER_BURNED, LETTER_FOUND, CUFFLINK, FIRE_UNANSWERED, TUESDAY_TAUGHT } from "./flags.ts";
export { A1_1, A1_2, A1_6, A1_7, A1_9, A1_10, A1_11, A1_MIDPOINT, STREET } from "./leads.ts";
