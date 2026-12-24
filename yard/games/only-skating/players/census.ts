// The decks the dud census reads a route's cards in (harness unit HY-b; packages/discover/bin/census.ts reads
// `censusRoutes`): each kind's engines and each other route, as its deck adds cards to the starter. The census reads a card a route
// holds in that route's deck beside the bare starter, so a reader is read where what it counts is fed (Carve among
// spins, Hold Tight among Hands she holds Grip for, Count Your Blessings where blessings are held), and is a dud only where it fails
// in both. Every reader of the pack is in some route (test/probes-t5-r4.test.ts).

import type { CensusRoute } from "../../../packages/discover/src/census-read.ts";
import type { CardKey } from "../content/keys.ts";
import { card } from "../content/keys.ts";
import { ENGINES } from "./engines.ts";

const { starter: _, ...KINDS } = ENGINES;

/** Each route's cards, as its deck adds them to the starter, all of them cards a run offers: two engines a kind, then the decks that feed the other cards that read a count. */
export const ROUTE_CARDS: Readonly<Record<string, readonly CardKey[]>> = {
  ...KINDS,
  // Spin makers of every cost, Carve reading the other spins, Windmill, a join with flip.
  carve: ["three_sixty", "three_sixty", "frontside_180", "carve", "carve", "windmill", "five_forty", "body_varial"],
  // Grinds that give Block, Dig In and Darkslide reading the other grinds.
  dig: ["handrail", "handrail", "rail_ride", "long_rail", "dig_in", "dig_in", "darkslide", "darkslide"],
  // Hands that give Grip, Hold Tight and Late Grab reading Hands held with Grip.
  catch: ["long_game", "high_five", "hang_on", "hang_on", "hold_tight", "hold_tight", "late_grab", "late_grab", "handplant"],
  // Flips, Showboat reading the other flips.
  show: ["kickflip", "pop_shove_it", "double_flip", "showboat", "showboat", "triple_flip"],
  // The long ride: Any Second Now reading the closing-in hit it lets grow, with Grip and Block to live through it.
  ride: ["any_second_now", "any_second_now", "long_game", "hang_on", "handrail", "handrail", "not_a_scratch"],
  // Block into points: Lean On It beside cards that give Block.
  block: ["lean_on_it", "lean_on_it", "handrail", "not_a_scratch", "long_rail", "powerslide"],
  // The gods' road: Count Your Blessings reading blessings held, Pay Them Back reading debts let go, beside spins for Act 1's feat.
  gods: ["owe_it", "owe_it", "pay_them_back", "pay_them_back", "three_sixty", "three_sixty", "frontside_180", "windmill"],
  // The joins: two-kind tricks.
  mix: ["smith", "smith", "body_armour", "nosebone", "body_varial", "kitchen_sink"],
};

export const censusRoutes: readonly CensusRoute[] = Object.entries(ROUTE_CARDS).map(([id, cards]) => ({ id, cards: cards.map((k) => card(k) as string) }));
