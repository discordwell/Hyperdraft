// What a card reward leans to. The first of a run pulls three ways; after it one place of three leans a little to what the
// deck already does, and the others are any card.

import type { CardId, Game, Mechanic, RunState } from "../../../../packages/core/src/index.ts";
import { leans } from "./index.ts";
import type { Way } from "./index.ts";

/** A thick shell; Soft, or a moult whenever she can; the limbs and the cast spent. */
const PULLS: readonly (readonly Way[])[] = [["long"], ["butter", "quick"], ["short", "suits"]];
const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] as const;
/** Cards that do next to nothing until another card is there. */
const LATER: ReadonlySet<string> = new Set(["topple", "makedo", "holding", "milk", "one", "inside", "stretch", "lot"]);
const MOST = 5;

/** The cards she has taken so far. */
const taken = (game: Game, run: RunState): CardId[] => Object.values(run.deck).map((c) => c.card).filter((id) => { const def = game.content.cards[id]; return def !== undefined && def.type !== "junk" && def.rarity !== "starter"; });

export const offerWeight: NonNullable<Mechanic["offerWeight"]> = (game, run, card, { place, of, roll }) => {
  const ways = leans[card] ?? [];
  const has = taken(game, run);
  if (has.length === 0) {
    const pull = PULLS[ORDERS[roll(0, ORDERS.length)]![place % PULLS.length]!]!;
    return !LATER.has(card) && ways.length > 0 && ways.every((w) => pull.includes(w)) ? 1 : 0;
  }
  if (place !== roll(0, of)) return 1;
  return Math.min(MOST, 1 + Math.max(0, ...ways.map((w) => has.filter((c) => leans[c]?.includes(w)).length)));
};
