// A card of hers by its name, for every sentence that says one: with its small + where it is fixed.

import type { CardId, CardUid, EncSim, Game, RunState } from "../../../../packages/core/src/index.ts";
import { cardDef, cardLabel, tierMark } from "../../../../packages/core/src/index.ts";

/** A card at a tier: "Kickflip", and "Kickflip+" once it is fixed. */
export function nameOfCard(game: Game, card: CardId, tier: number): string {
  const def = cardDef(game.content, card);
  return cardLabel({ name: def.name, tierMark: tierMark(game, def, tier) });
}

/**
 * 2026-12-24, the owner, for every game: "cards should show if they have an upgrade or not. Little + next to the card
 * title!" An exact wish: it stays through later changes. So a sentence names a card by this, or by core's `cardLabel`
 * where it has the card's face, and never by its bare `name` (test/card-plus.test.ts, client/test/card-plus.test.tsx).
 * Null for a card the run does not hold.
 */
export function nameInDeck(game: Game, run: Pick<RunState, "deck">, uid: number): string | null {
  const inst = run.deck[uid as CardUid];
  return inst === undefined ? null : nameOfCard(game, inst.card, inst.tier);
}

/** The same in a fight: "Kickflip+", or "a card" for one the run does not hold. */
export const cardName = (es: EncSim, uid: number): string => nameInDeck(es.game, es.run, uid) ?? "a card";
