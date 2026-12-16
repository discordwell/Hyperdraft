// The decks the dud census reads a route's cards in (harness unit HY-b; ask T5-census-partners, closed with the game's
// half left to this file): each route of players/decks.ts, its scaler twice and its partners, as its deck adds them to
// the starter. The census reads a card a route holds in that route's deck beside the bare starter, so a card whose pay
// lives behind the 720 (Ask Them, Borrowed Air: a debt a 720 lets go; Wind Up: spin to wind) is read where it is meant
// to pay, and is a dud only where it fails in both.
//
// T5 r4 (band content.dud-census, `content.census-route-unread`): Mixtape reads the kinds of trick in the line (2 for
// each), and no route deck held it, so the census read it only in the bare starter, whose tricks have no kind. Its deck
// is a mixed one: Mixtape twice and a trick of each kind, a flip, a grind, a grab and a spin, two of them grinds and
// grabs that cover as the Long Line's and the Held Line's do.

import type { CensusRoute } from "../../../packages/discover/src/census-read.ts";
import type { CardKey } from "../content/keys.ts";
import { card } from "../content/keys.ts";
import { ROUTES, ROUTE_DECKS } from "./decks.ts";

/** The mixed deck Mixtape is read in: a trick of each of the four kinds beside it. */
const MIXED: readonly CardKey[] = ["mixtape", "mixtape", "kickflip", "fifty_fifty", "tail_grab", "kick_turn", "boardslide", "melon"];

export const censusRoutes: readonly CensusRoute[] = [
  ...ROUTES.map((id) => {
    const r = ROUTE_DECKS[id];
    return { id, cards: [r.scaler, r.scaler, ...r.partners].map((k) => card(k) as string) };
  }),
  { id: "mixed", cards: MIXED.map((k) => card(k) as string) },
];
