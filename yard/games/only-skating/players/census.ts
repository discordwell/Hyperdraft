// The decks the dud census reads a route's cards in (harness unit HY-b; packages/discover/bin/census.ts reads
// `censusRoutes`): each route of synthesis 5.2, as its deck adds cards to the starter. The census reads a card a route
// holds in that route's deck beside the bare starter, so a reader is read where what it counts is fed (Carve among
// spins, Hold Tight among Hands she holds Grip for, Owe It where blessings are held), and is a dud only where it fails
// in both. Every reader of the pack is in some route (test/probes-t5-r4.test.ts).

import type { CensusRoute } from "../../../packages/discover/src/census-read.ts";
import type { CardKey } from "../content/keys.ts";
import { card } from "../content/keys.ts";

/** Each route's cards, as its deck adds them to the starter: the kind's makers and its payers, then a join or two. */
export const ROUTE_CARDS: Readonly<Record<string, readonly CardKey[]>> = {
  // The Carver's: spin makers of every cost, Carve reading the other spins, Wind Up, a join with flip.
  spin: ["three_sixty", "three_sixty", "kick_turn", "frontside_180", "carve", "carve", "wind_up", "five_forty", "body_varial"],
  // The Scab's: grinds that block, Dig In and Grinder's Due reading the other grinds, Scab Over.
  grind: ["fifty_fifty", "boardslide", "nosegrind", "long_rail", "dig_in", "dig_in", "grinders_due", "grinders_due", "scab_over"],
  // The Catch's: Hands that give Grip, Hold Tight and Late Grab reading Hands held with Grip, Death Grip.
  hands: ["tail_grab", "melon", "hang_on", "hang_on", "hold_tight", "hold_tight", "late_grab", "late_grab", "death_grip"],
  // The Kick's: flips, Showboat reading the other flips, a join with Hands.
  flip: ["kickflip", "heelflip", "pressure_flip", "double_flip", "showboat", "showboat", "late_flip", "laser_flip", "casper"],
  // The long ride: Long Way Round reading rides paid for, with Grip, flips and Block to live through them.
  ride: ["long_way_round", "long_way_round", "tail_grab", "hang_on", "pressure_flip", "late_flip", "boardslide", "fifty_fifty"],
  // Block into points: Lean On It beside cards that give Block.
  block: ["lean_on_it", "lean_on_it", "bail_out", "fifty_fifty", "boardslide", "crooked_grind", "pivot", "lockdown"],
  // The gods' road: Owe It reading blessings held, Pay Them Back reading debts let go, beside spins for Act 1's feat.
  gods: ["owe_it", "owe_it", "pay_them_back", "pay_them_back", "three_sixty", "three_sixty", "kick_turn", "frontside_180"],
  // The joins: two-kind tricks of every pair.
  mix: ["smith", "feeble", "caballerial", "lockdown", "japan", "madonna", "nosebone", "varial", "hardflip", "casper"],
};

export const censusRoutes: readonly CensusRoute[] = Object.entries(ROUTE_CARDS).map(([id, cards]) => ({ id, cards: cards.map((k) => card(k) as string) }));
