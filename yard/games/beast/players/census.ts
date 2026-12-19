// The route decks the dud census reads a route's cards in (LN79: a card is a dud only when it lowers every deck it is
// meant for; harness unit HY-b, gap 4; packages/discover/bin/census.ts reads `censusRoutes` here). Each is a route of
// synthesis 8.1 and 8.2 as a deck that drafts it adds its cards to the starter over Act 1: its makers and its readers,
// one copy each. T5 r9 (looker-rules finding 4): with no route stated, the census read the Show's floorless readers and
// Double Dare in the bare starter and in its table drafter's deck, which takes no Hype reader, so a Hype maker met no
// card that spends it and a reader met no Hype.
//
// Double Dare is the Show's: its Hype is a maker's, and Crowd Pleaser turns every dare into Hype (8.4). A dare is no
// route of its own (8.3).

import type { CensusRoute } from "../../../packages/discover/src/census-read.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";

const deck = (keys: readonly KindKey[]): string[] => keys.map((k) => kindId(k) as string);

/** The Show (8.1): Hype's makers, then its readers. */
export const SHOW_DECK: readonly KindKey[] = ["turn_it_up", "hype_man", "wait_for_it", "double_dare", "unboxing", "crowd_barrier", "big_reveal", "cool_down"];

/** The Volume (8.2): the big loud cards and Louder!, then the readers of the big noise and Make Some Noise!. */
export const VOLUME_DECK: readonly KindKey[] = ["encore", "jump_scare", "lights_out", "louder", "air_horn", "wall_of_sound", "make_noise"];

export const censusRoutes: readonly CensusRoute[] = [
  { id: "show", cards: deck(SHOW_DECK) },
  { id: "volume", cards: deck(VOLUME_DECK) },
];
