// The first cards a run is offered, for its first fight: none of them does little for want of what the deck has none of. She
// holds Headbutts, Braces and the card Buck brought, so one that hits for each cow, or only makes Heat that nothing uses,
// would lie dead in her hand until its partner came. From the second page on the cards come as they fall, and a sign on each says
// what it works with (mechanics/train/needs.ts).
//
// It is a fight's page alone: no stop's cards and no shop come before the first fight.

import type { Mechanic, RunState } from "../../../packages/core/src/index.ts";
import { deckCards } from "../../../packages/core/src/index.ts";
import { holdsOf, lacksSome } from "../mechanics/train/needs.ts";
import { trainRunOf } from "../mechanics/road/state.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";

/** Whether the page being laid is the run's first: its first fight is won, and she stands where she won it. */
export const isFirstOffer = (run: RunState): boolean => run.closed.length === 1 && run.map?.taken.length === 1;

/** A game's weights (core `Mechanic.offerWeight`) with nothing that needs a partner on the first page: 0 there, else as `weigh` says. */
export const firstOffer = (weigh: NonNullable<Mechanic["offerWeight"]>): NonNullable<Mechanic["offerWeight"]> => (game, run, card, at) =>
  isFirstOffer(run) && lacksSome({ card, tier: 0 }, holdsOf(deckCards(run), run.relics, trainRunOf(run)?.riders ?? [], trainTuning(game).ridersCarriages)) ? 0 : weigh(game, run, card, at);
