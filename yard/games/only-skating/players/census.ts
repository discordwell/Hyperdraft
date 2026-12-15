// The decks the dud census reads a route's cards in (harness unit HY-b; ask T5-census-partners, closed with the game's
// half left to this file): each route of players/decks.ts, its scaler twice and its partners, as its deck adds them to
// the starter. The census reads a card a route holds in that route's deck beside the bare starter, so a card whose pay
// lives behind the 720 (Ask Them, Borrowed Air: a debt a 720 lets go; Wind Up: spin to wind) is read where it is meant
// to pay, and is a dud only where it fails in both.

import type { CensusRoute } from "../../../packages/discover/src/census-read.ts";
import { card } from "../content/keys.ts";
import { ROUTES, ROUTE_DECKS } from "./decks.ts";

export const censusRoutes: readonly CensusRoute[] = ROUTES.map((id) => {
  const r = ROUTE_DECKS[id];
  return { id, cards: [r.scaler, r.scaler, ...r.partners].map((k) => card(k) as string) };
});
