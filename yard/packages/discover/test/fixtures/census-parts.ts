// The census's parts, as a game states them (src/census.ts CensusParts), for the scaffold whose draw card was made never
// playable (test/census.test.ts): "silent" gives the card its face back, so the part reads as the card's whole worth.

import type { CardDef, Game } from "@yard/core";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";
import type { CensusParts } from "../../src/census.ts";

export const censusParts: CensusParts = {
  silent: (game: Game, card: string): Game => ({ ...game, content: { ...game.content, cards: { ...game.content.cards, [card]: (scaffold.content.cards as Readonly<Record<string, CardDef>>)[card]! } as Game["content"]["cards"] } }),
};
