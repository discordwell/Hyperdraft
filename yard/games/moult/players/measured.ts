// What things have been measured to be worth, in health a fight, to the players that know the game. Nobody a page is
// drawn for reads this. `node games/moult/players/worths.ts` measures it again.

import type { Way } from "../content/cards/index.ts";
import { leans } from "../content/cards/index.ts";

export type { Way } from "../content/cards/index.ts";
const STARTERS = ["cut", "plate", "crusher", "eyes"];
/** How much a card is of each way: whole where it serves one, less where it serves two. */
export const WAYS: Readonly<Record<Way, Readonly<Record<string, number>>>> = Object.fromEntries(
  (["long", "quick", "butter", "short", "suits"] as const).map((way) => [way, Object.fromEntries(Object.entries(leans).flatMap(([card, ways]) => (ways.includes(way) && !STARTERS.includes(card) ? [[card, ways.length === 1 ? 1 : 0.7]] : [])))]),
) as Record<Way, Record<string, number>>;

/** A card in a deck of no plan, and upgraded. */
export const CARDS: Readonly<Record<string, readonly [number, number?]>> = {};
export const RELICS: Readonly<Record<string, number>> = {};
