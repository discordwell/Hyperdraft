// Bible part 4 section 8.3: the 13 case and neutral relics, in the section's
// table order. Press Card is part 1 section 6.3's sample.

import type { RelicDef } from "@yard/core";
import { relicId } from "@yard/core";
import { allEnemies, apply, block, draw, gainEnergy } from "../dsl.ts";

export const neutralRelics: readonly RelicDef[] = [
  {
    // tune-fights (2026-12-06): 10 gold a case was worth nothing in a fight and -1.3 HP over Act 1 (the Fence is one
    // day an act). Pawned for ready money: energy on each fight's first turn.
    id: relicId("pawn_ticket"), name: "Pawn Ticket", rarity: "common",
    passives: { triggers: [{ on: "turnStart", when: { cond: "turnIs", turn: 1 }, effect: [gainEnergy(1)] }], statics: [] },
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
    id: relicId("press_card"), name: "Press Card", rarity: "uncommon",
    passives: { triggers: [{ on: "encounterStart", when: null, effect: [{ op: "fill", n: 1 }] }], statics: [] },
  },
  {
    id: relicId("telephone_slug"), name: "Telephone Slug", rarity: "uncommon",
    passives: { triggers: [{ on: "playerStepFilled", optional: false, when: null, effect: [{ op: "delay", effect: [gainEnergy(1)] }] }], statics: [] },
  },
  {
    // tune-fights (2026-12-06): two boxes off a rival's meter on turn 3 did something in two cases of the act and was
    // worth nothing (0.6 a bench fight, 0.9 HP over Act 1). The ward boss's name makes the room nervous.
    id: relicId("ward_bosss_card"), name: "Ward Boss's Card", rarity: "uncommon",
    passives: { triggers: [{ on: "encounterStart", when: null, effect: [apply("shaken", 2, allEnemies)] }], statics: [] },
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
    // 2026-12-06, BRIEF 5.10 (no cap kept only for safety): 10, the printed top a meter needs (rules 18, 81), not 3. Banked
    // energy dies with the fight, and banking is skipping plays while the room hits you.
    passives: { triggers: [], statics: [{ mod: "energyCarry", cap: 10 }] },
  },
  {
    id: relicId("typewriter"), name: "Typewriter", rarity: "rare",
    passives: { triggers: [], statics: [{ mod: "spendLimitAlways", delta: 1, when: { cond: "compare", of: { count: "playedThisTurn" }, atMost: 1 } }] },
  },
];
