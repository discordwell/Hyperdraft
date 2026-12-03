// @yard/content-noir: the noir game as data, and the Game that runs it.

import type { Content, Game } from "@yard/core";
import { indexById } from "@yard/core";
import { rules } from "@yard/mechanics";
import { economy } from "./economy.ts";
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
export { SEWER_RAT } from "./enemies.ts";
