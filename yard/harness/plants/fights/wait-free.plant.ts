// A safe place to wait (row LN180; the third game's held door: "I can take my time"): the starting deck takes a card,
// Hide, that gives 99 Block, so a player who waits loses nothing for it. `fights.safe-wait` must fail it.

import type { ActionCardDef, Game } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";

/** Hide: 1 energy, 99 Block. */
export const HIDE: ActionCardDef = {
  id: cardId("scaffold_hide"),
  name: "Hide",
  rarity: "common",
  archetype: "neutral",
  type: "skill",
  symbols: [],
  base: { cost: 1, keywords: [], effect: [{ op: "block", amount: 99 }] },
  upgraded: { cost: 1, keywords: [], effect: [{ op: "block", amount: 99 }] },
};

export function withHide(game: Game): Game {
  const deck = [...game.content.starterDeck];
  for (let i = 0; i < 4; i++) deck.push(HIDE.id);
  return { ...game, content: { ...game.content, cards: { ...game.content.cards, [HIDE.id]: HIDE }, starterDeck: deck } };
}

const plant: Plant = {
  id: "fights.wait-free",
  rows: ["LN180"],
  what: "four copies of Hide (99 Block) in the starting deck, so a waiter loses nothing while it waits",
  async make(game, ctx) {
    return { game: withHide(game), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
