// The run's first card offer, after its first fight. A newcomer has seen nothing yet but what that fight held: cards that put
// kinds and points on the line, give Block, draw a card or give energy. So this offer has cards that do no more than that,
// read off the data a card's words are written from (glance.ts `more`), never off a list of names; a card that counts the
// bar, spends, waits for a ride or stays in play comes from the second offer on. Which rarity a place holds is rolled as
// ever, and every later offer is as it was.

import type { CardId, Game, OfferPlace, RunState } from "../../../../packages/core/src/index.ts";
import { glanceOf } from "./glance.ts";

/** Whether the offer being made is the run's first: one fight won, and no stop since. */
const first = (run: RunState, at: OfferPlace): boolean => at.tier === "normal" && run.closed.length === 1 && (run.map?.taken.length ?? 0) <= 1;

/** Whether a card does only what the first fight has shown, so that it may stand in the first offer. */
export const plainAtFirst = (game: Game, card: CardId): boolean => !glanceOf(game, game.content.cards[card]!, 0).more;

/** What a card weighs in a card reward (core `offerWeight`): all alike, and none in the first offer that does what no icon says. */
export const lineOfferWeight = (game: Game, run: RunState, card: CardId, at: OfferPlace): number => (first(run, at) && !plainAtFirst(game, card) ? 0 : 1);
