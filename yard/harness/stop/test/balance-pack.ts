// The balance read's blind scratch game (balance.test.ts): the scaffold's pack, drawn by the client template, with a
// Blindfold in its starter, a card that stays in play and hides every foe's move; nothing in the game shows one again.
// The client template plays the pack's export `game`.

import type { CardDef, Game, HabitCardDef } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import { game as scaffold } from "../../scaffold/content/index.ts";

const BLINDFOLD = cardId("scaffold_blindfold");
const face = { cost: 0, keywords: [], effect: [], passives: { triggers: [], statics: [{ mod: "hideIntents" as const }] } };
const blindfold: HabitCardDef = { id: BLINDFOLD, name: "Scaffold Blindfold", rarity: "starter", archetype: "starter", type: "habit", symbols: [], base: face, upgraded: face };

export const game: Game = {
  ...scaffold,
  content: {
    ...scaffold.content,
    cards: { ...scaffold.content.cards, [BLINDFOLD]: blindfold as CardDef },
    starterDeck: [BLINDFOLD, ...scaffold.content.starterDeck],
  },
};
