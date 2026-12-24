// Who comes up to the office door of a morning with one thing to sell (core run/door.ts; docs/yard/four-dollars/fights.md
// 9). Each has a different sort of thing, so there is something to want on most days and gold for about two of them an
// act. Half as much again as the shop's prices, for bringing it up the stairs; but what fell off a boat goes for three
// quarters of them (12-22: at the full price he was within reach on one morning in 55, the landlady at 120 on 6 of 68 and
// Ostrow at 130 on 2 of 35, so nobody ever saw what they do).

import type { Door, DoorDef } from "@yard/core";
import { cardId } from "@yard/core";
import { DECK_KINDS } from "./deck-kinds.ts";
import { LOCAL_12 } from "./favors.ts";

const sellers: readonly DoorDef[] = [
  { id: "sid", name: "Sid Pomeroy, Bookkeeper", by: "bust/sid_pomeroy", sells: { suits: "card" }, price: "shop" },
  { id: "stevedore", name: "The Stevedore", by: "bust/stevedore", says: "It fell off a boat, mister.", sells: { suits: "relic" }, price: "shop", asks: 7500 },
  { id: "zofia", name: "Madame Zofia, Fortunes Told", by: "bust/madame_zofia", shows: { pic: "card/palm_a_card" }, sells: { cards: "rare", better: true }, price: 240 },
  { id: "kid", name: "Kid Donnelly, Prizefighter", by: "bust/kid_donnelly", says: "You drop your left, Augie. I can fix that.", shows: { pic: "card/jab", sign: "upgrade" }, sells: { betters: [cardId("jab"), cardId("duck")] }, price: 180 },
  { id: "night_man", name: "The Hotel Night Man", by: "bust/night_man", shows: { pic: "card/midnight_oil", sign: "upgrade" }, sells: { work: "upgrade" }, price: 90 },
  { id: "super", name: "The Super", by: "bust/super", says: "The furnace is lit, Mr. Sloane. Anything you want gone?", shows: { pic: "card/up_in_smoke", sign: "remove" }, sells: { work: "remove" }, price: "shop" },
  { id: "ostrow", name: "Emil Ostrow, Photographer", by: "bust/ostrow", shows: { pic: "card/double_entry", sign: "copy" }, acts: [1, 3], sells: { work: "copy" }, price: 100 },
  { id: "local_12", name: "Local 12", by: "bust/striker", says: "There's twenty of us, and no supper.", shows: { pic: "lead/picket", sign: "owed" }, sells: { favors: [LOCAL_12] }, price: 100 },
  { id: "landlady", name: "The Landlady", by: "bust/landlady", says: "A month of suppers, paid ahead.", shows: { pic: "card/hot_toddy", sign: "heart" }, sells: { maxHp: 10 }, price: 90 },
  { id: "doc", name: "Doc Hennessy", by: "bust/doc", shows: { pic: "card/knuckle_up", sign: "heal" }, sells: { heal: "all" }, price: 100 },
  { id: "opal", name: "Opal Finch, Telephone Operator", by: "bust/opal_finch", says: "I can hold all your calls till tomorrow, hon.", shows: { pic: "card/connections", sign: "clock" }, sells: { waits: 1 }, price: 60 },
];

export const door: Door = { asks: 15000, kinds: DECK_KINDS.map((k) => k.cards), list: sellers };
