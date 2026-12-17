// The route decks the dud census reads each road's cards in (LN79; A3 r2, the critics B7 and R7; harness unit HY-b,
// packages/discover/src/census-read.ts `CensusRoute`): a card meant for a road pays in that road's deck, not in the bare
// starter, where its count is nothing (Light the Room's `content.census-route-unread`). Each road's cards are its best
// deck's (players/decks.ts `BEST_DECKS`) as the deck adds them to the starter, copy by copy: the best deck less the
// starter's own copies, each a card the pack holds, by its id.

import type { DelveArchetype } from "../mechanics/types.ts";
import { KINDS, STARTER, kindId } from "../mechanics/course/kinds.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { BEST_DECKS } from "./decks.ts";

/** A road's best deck less the starter's copies, kind by kind, in the best deck's order. */
export function addedToStarter(cards: readonly string[]): KindKey[] {
  const left = new Map<string, number>();
  for (const k of STARTER) left.set(k, (left.get(k) ?? 0) + 1);
  const out: KindKey[] = [];
  for (const k of cards) {
    if (!(k in KINDS)) continue;
    const n = left.get(k) ?? 0;
    if (n > 0) left.set(k, n - 1);
    else out.push(k as KindKey);
  }
  return out;
}

export const censusRoutes = (Object.keys(BEST_DECKS) as DelveArchetype[]).map((road) => ({
  id: road,
  cards: addedToStarter(BEST_DECKS[road].cards).map((k) => kindId(k) as string),
}));
