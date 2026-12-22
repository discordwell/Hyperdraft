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
  { id: "sid", name: "Sid Pomeroy", by: "bust/sid_pomeroy", says: "I kept the books on a fellow who fought like you. Here's how he did it.", sells: { suits: "card" }, price: "shop" },
  { id: "stevedore", name: "The Stevedore", by: "bust/stevedore", says: "It fell off the boat, mister. I may have leaned on it.", sells: { suits: "relic" }, price: "shop", asks: 7500 },
  { id: "zofia", name: "Madame Zofia", by: "bust/madame_zofia", says: "Pick one, dear. They already know you.", shows: { pic: "card/palm_a_card" }, sells: { cards: "rare", better: true }, price: 240 },
  { id: "kid", name: "Kid Donnelly", by: "bust/kid_donnelly", says: "You drop your left, Augie. Give me one night and I'll fix it.", shows: { pic: "card/jab", sign: "upgrade" }, sells: { betters: [cardId("jab"), cardId("duck")] }, price: 180 },
  { id: "night_man", name: "The Night Man", by: "bust/night_man", says: "I'm up all night anyhow, pal. Leave one with me and go to bed.", shows: { pic: "card/midnight_oil", sign: "upgrade" }, sells: { work: "upgrade" }, price: 90 },
  { id: "super", name: "The Super", by: "bust/super", says: "The furnace is lit, Mr. Sloane. Anything you want gone?", shows: { pic: "card/up_in_smoke", sign: "remove" }, sells: { work: "remove" }, price: "shop" },
  { id: "ostrow", name: "Emil Ostrow", by: "bust/ostrow", says: "One for you and one for the drawer. Even I can't tell them apart.", shows: { pic: "card/double_entry", sign: "plus" }, acts: [1, 3], sells: { work: "copy" }, price: 100 },
  { id: "local_12", name: "Local 12", by: "bust/striker", says: "There's twenty of us, and no supper. Whatever you're walking into, we'll stand in front of it.", shows: { pic: "lead/picket", sign: "owed" }, sells: { favors: [LOCAL_12] }, price: 100 },
  { id: "landlady", name: "The Landlady", by: "bust/landlady", says: "A month of suppers, paid ahead. Look at you. I've hung heavier coats.", shows: { pic: "card/hot_toddy", sign: "heart" }, sells: { maxHp: 10 }, price: 90 },
  { id: "doc", name: "Doc", by: "bust/doc", says: "Sit on the stairs, Augie. It's cheaper than my table, and you'll bleed on it less.", shows: { pic: "card/knuckle_up", sign: "heal" }, sells: { heal: "all" }, price: 100 },
  { id: "opal", name: "Opal Finch", by: "bust/opal_finch", says: "I can leave a call off the hook till tomorrow, hon. I can leave all of them.", shows: { pic: "card/connections", sign: "clock" }, sells: { waits: 1 }, price: 60 },
];

export const door: Door = { asks: 15000, kinds: DECK_KINDS.map((k) => k.cards), list: sellers };
