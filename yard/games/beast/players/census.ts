// The route decks the dud census reads a route's cards in (LN79: a card is a dud only when it lowers every deck it is
// meant for; harness unit HY-b, gap 4; packages/discover/bin/census.ts reads `censusRoutes` here). Each is a route of
// the pool's six (A3 r1 synthesis 8.1; types.ts `ROUTES`) as a deck that drafts it adds its cards to the starter over Act
// 1: its makers and its readers from its Act 2 deck (synthesis 8.3), one copy each (A3 r1, the fixer's F8). T5 r9
// (looker-rules finding 4): with no route stated, the census read the Show's floorless readers and Double Dare in the
// bare starter and in its table drafter's deck, which takes no Hype reader, so a Hype maker met no card that spends it
// and a reader met no Hype.
//
// Double Dare is the Show's: its Hype is a maker's, and Crowd Pleaser turns every dare into Hype (8.4). A dare is no
// route of its own (8.3); Last to Leave is the Giveaway's, which counts it used up.

import type { CensusRoute } from "../../../packages/discover/src/census-read.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import { PREFIX } from "../mechanics/cage/kind.ts";
import type { Route } from "../mechanics/types.ts";
import type { CARDS } from "../content/pool/skeleton.ts";

/** A card of the decided pool by its key (content/pool/skeleton.ts): a route's deck names its cards before every part has written them. */
export type PoolKey = keyof typeof CARDS;

const deck = (keys: readonly PoolKey[]): string[] => keys.map((k) => cardId(`${PREFIX}${k}`) as string);

/**
 * The Show (8.1): Hype's makers, then its readers; Thumbnail Face, whose thing gives Hype, and Star Power with them (F8). A3 r2
 * (judge-buildable 3.2): Like and Subscribe, the other maker of that mark, was in no deck the census reads.
 */
export const SHOW_DECK: readonly PoolKey[] = ["turn_it_up", "hype_man", "wait_for_it", "double_dare", "unboxing", "crowd_barrier", "big_reveal", "cool_down", "thumbnail", "like_sub", "megaphone"];

/**
 * The Volume (8.1): the big loud cards and Louder!, then the readers of the turn's Loud and Make Some Noise!; Stampede for
 * what a full cage pushes. Going Live, the Show's card that reads the turn's Loud as Hype, is read here too: no other
 * deck the census holds makes much of it, so it went unread (A3 r1 integrator, census 4.1).
 */
export const VOLUME_DECK: readonly PoolKey[] = ["encore", "jump_scare", "lights_out", "louder", "air_horn", "wall_of_sound", "make_noise", "stampede", "going_live"];

/** The Dread (8.1): Creeped Out's makers once and spread, every turn, its multiplier and its cash-ins (F8). */
export const DREAD_DECK: readonly PoolKey[] = ["under_bed", "cold_spot", "overnight", "night_terrors", "boo", "flicker"];

/** The Crowd (8.1): the chain, the spread to half the nerve, Special Guest, and the heads readers (F8; LN256). */
export const CROWD_DECK: readonly PoolKey[] = ["pile_in", "bump", "plus_one", "last_one", "squeeze_in", "head_count", "tug_of_war"];

/** The Build (8.1): the keepers, the bars, and the bars' readers (F8; LN256). */
export const BUILD_DECK: readonly PoolKey[] = ["scaffolding", "foot_in_the_door", "double_up", "rattle", "measure", "check_locks"];

/** The Giveaway (8.1): the give-aways, the used-up cards, and the reader of the count (F8). */
export const GIVEAWAY_DECK: readonly PoolKey[] = ["give_away", "gift_card", "prize", "bargain_bin", "bars_house", "free_samples", "last_to_leave"];

/**
 * The bridges (A3 r2; judge-buildable 3.6, judge-bold B18 and B20): a card that turns one route's count into another's is
 * meant for a deck that holds both halves, which no route's deck does, so it read as a dud in each. Going Live: the
 * Volume's big cards, then Going Live, Superfan and the Show's Hype readers. The Crowd Goes Wild: the Crowd's
 * run-in chain and Special Guest, then the Show's Hype readers. (Group Photo gave Hype by the head until 2026-12-24.)
 */
export const BRIDGE_DECKS: Readonly<Record<string, readonly PoolKey[]>> = {
  "volume-show": ["encore", "jump_scare", "lights_out", "going_live", "superfan", "unboxing", "crowd_barrier", "premiere"],
  "crowd-show": ["pile_in", "bump", "plus_one", "crowd_wild", "unboxing", "crowd_barrier"],
};

/** Each route's deck, by its route. */
export const ROUTE_DECKS: Readonly<Record<Route, readonly PoolKey[]>> = {
  show: SHOW_DECK,
  volume: VOLUME_DECK,
  dread: DREAD_DECK,
  crowd: CROWD_DECK,
  build: BUILD_DECK,
  giveaway: GIVEAWAY_DECK,
};

export const censusRoutes: readonly CensusRoute[] = [
  ...(Object.keys(ROUTE_DECKS) as Route[]).map((id) => ({ id, cards: deck(ROUTE_DECKS[id]) })),
  ...Object.entries(BRIDGE_DECKS).map(([id, keys]) => ({ id, cards: deck(keys) })),
];
