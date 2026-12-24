// What a card reward leans to. The first of a run pulls three ways; after it one place of three leans a little to what the
// deck already does, and the others are any card.

import type { CardId, Game, Mechanic, RunState } from "../../../../packages/core/src/index.ts";
import { leans } from "./index.ts";
import type { Way } from "./index.ts";

/** A thick shell; Soft, or a moult whenever she can; the limbs and the cast spent. */
const PULLS: readonly (readonly Way[])[] = [["long"], ["butter", "quick"], ["short", "suits"]];
const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] as const;
/** Cards that do next to nothing until another card is there. */
const LATER: ReadonlySet<string> = new Set(["newone", "plenty", "holding", "one", "inside", "stretch", "lot"]);
const MOST = 5;
/** The limbs and the cast have half as many cards as a thick shell. Each way is shown about as often as another, so that a run that would go by them meets them in Act 1. */
const SIZES = new Map<Way, number>();
for (const ways of Object.values(leans)) for (const w of ways) SIZES.set(w, (SIZES.get(w) ?? 0) + 1);
/** In whole quarters: a card of no way, and one of the biggest, weighs 4. */
const few = (ways: readonly Way[]): number => Math.max(4, ...ways.map((w) => Math.round((4 * Math.max(...SIZES.values())) / SIZES.get(w)!)));

/** The cards she has taken so far. */
const taken = (game: Game, run: RunState): CardId[] => Object.values(run.deck).map((c) => c.card).filter((id) => { const def = game.content.cards[id]; return def !== undefined && def.type !== "junk" && def.rarity !== "starter"; });

export const offerWeight: NonNullable<Mechanic["offerWeight"]> = (game, run, card, { place, of, roll }) => {
  const ways = leans[card] ?? [];
  const has = taken(game, run);
  if (has.length === 0) {
    const pull = PULLS[ORDERS[roll(0, ORDERS.length)]![place % PULLS.length]!]!;
    return !LATER.has(card) && ways.length > 0 && ways.every((w) => pull.includes(w)) ? 1 : 0;
  }
  if (place !== roll(0, of)) return few(ways);
  return few(ways) * Math.min(MOST, 1 + Math.max(0, ...ways.map((w) => has.filter((c) => leans[c]?.includes(w)).length)));
};
