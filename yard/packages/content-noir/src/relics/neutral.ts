// Bible part 4 section 8.3: the case and neutral relics. Press Card, the
// thirteenth, is a part 1 sample and lives in ../relics.ts.

import type { RelicDef } from "@yard/core";
import { relicId } from "@yard/core";
import { allEnemies, apply, block, draw, gainEnergy } from "../dsl.ts";

export const neutralRelics: readonly RelicDef[] = [
  {
    id: relicId("pawn_ticket"), name: "Pawn Ticket", rarity: "common",
    passives: { triggers: [{ on: "caseClosed", when: null, effect: [{ op: "reward", grant: { grant: "gold", amount: 10 } }] }], statics: [] },
  },
  {
    id: relicId("rabbits_foot"), name: "Rabbit's Foot", rarity: "common",
    passives: { triggers: [{ on: "floor", when: null, effect: [block(5)] }], statics: [] },
  },
  {
    id: relicId("umbrella"), name: "Umbrella", rarity: "common",
    passives: { triggers: [{ on: "encounterStart", when: null, effect: [block(8)] }], statics: [] },
  },
  {
    id: relicId("ashtray"), name: "Ashtray", rarity: "common",
    passives: { triggers: [{ on: "turnStart", when: { cond: "compare", of: { count: "exhausted" }, atLeast: 3 }, effect: [gainEnergy(1)] }], statics: [] },
  },
  {
    id: relicId("telephone_slug"), name: "Telephone Slug", rarity: "uncommon",
    passives: { triggers: [{ on: "playerStepFilled", optional: false, when: null, effect: [{ op: "delay", effect: [gainEnergy(1)] }] }], statics: [] },
  },
  {
    id: relicId("ward_bosss_card"), name: "Ward Boss's Card", rarity: "uncommon",
    passives: { triggers: [{ on: "turnStart", when: { cond: "turnIs", turn: 3 }, effect: [{ op: "meter", n: 2 }] }], statics: [] },
  },
  {
    id: relicId("dime_novel"), name: "Dime Novel", rarity: "uncommon",
    passives: { triggers: [{ on: "playerStepFilled", optional: true, when: null, effect: [{ op: "heal", amount: 6 }] }], statics: [] },
  },
  {
    id: relicId("rubber_stamp"), name: "Rubber Stamp", rarity: "uncommon",
    passives: { triggers: [], statics: [{ mod: "floorRule", wilds: 2 }] },
  },
  {
    id: relicId("getaway_car"), name: "Getaway Car", rarity: "uncommon",
    passives: { triggers: [{ on: "playerStepFilled", optional: false, when: null, effect: [apply("shaken", 1, allEnemies)] }], statics: [] },
  },
  {
    id: relicId("union_card"), name: "Union Card", rarity: "uncommon",
    passives: { triggers: [{ on: "turnStart", when: { cond: "compare", of: { count: "enemies" }, atLeast: 3 }, effect: [draw(1)] }], statics: [] },
  },
  {
    id: relicId("thermos"), name: "Thermos", rarity: "rare",
    passives: { triggers: [], statics: [{ mod: "energyCarry", cap: 3 }] },
  },
  {
    id: relicId("typewriter"), name: "Typewriter", rarity: "rare",
    passives: { triggers: [], statics: [{ mod: "spendLimitAlways", delta: 1, when: { cond: "compare", of: { count: "playedThisTurn" }, atMost: 1 } }] },
  },
];
