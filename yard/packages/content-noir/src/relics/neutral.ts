// Bible part 4 section 8.3: the 17 case and neutral relics (13, and four the
// doubled pool added), in the section's table order. Press Card is part 1 section 6.3's sample.

import type { RelicDef } from "@yard/core";
import { relicId } from "@yard/core";
import { allEnemies, apply, block, damage, draw, fill, gainEnergy } from "../dsl.ts";

export const neutralRelics: readonly RelicDef[] = [
  {
    // tune-fights (2026-12-06): 10 gold a case was worth nothing in a fight and -1.3 HP over Act 1 (the Fence is one
    // day an act). Pawned for ready money: energy on each fight's first turn.
    id: relicId("pawn_ticket"), name: "Pawn Ticket", rarity: "common",
    passives: { triggers: [{ on: "turnStart", when: { cond: "turnIs", turn: 1 }, effect: [gainEnergy(1)] }], statics: [] },
  },
  {
    id: relicId("rabbits_foot"), name: "Rabbit's Foot", rarity: "common",
    passives: { triggers: [{ on: "symbolLost", when: null, effect: [block(2)] }], statics: [] },
  },
  {
    id: relicId("umbrella"), name: "Umbrella", rarity: "common",
    // Nobody hits you on turn 1 (Tuning.firstInWait), so Block you start with was gone before anybody could.
    passives: { triggers: [{ on: "firstHit", when: null, effect: [block(8)] }], statics: [] },
  },
  {
    // Uncommon: it burns a card a turn, and a common may be handed over unasked (refusable.test.ts).
    id: relicId("ashtray"), name: "Ashtray", rarity: "uncommon",
    passives: { triggers: [{ on: "turnStart", when: { cond: "compare", of: { count: "exhausted" }, atLeast: 3 }, effect: [gainEnergy(1)] }], statics: [{ mod: "endOfTurnExhaust" }] },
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
    // worth nothing (0.6 a bench fight, 0.9 HP over Act 1). The ward boss's name makes the room nervous. On turn 2, when
    // they first swing (Tuning.firstInWait): a Shaken put on them as they walk in is spent by then.
    id: relicId("ward_bosss_card"), name: "Ward Boss's Card", rarity: "uncommon",
    passives: { triggers: [{ on: "turnStart", when: { cond: "turnIs", turn: 2 }, effect: [apply("shaken", 2, allEnemies)] }], statics: [] },
  },
  {
    id: relicId("dime_novel"), name: "Dime Novel", rarity: "uncommon",
    passives: { triggers: [{ on: "playerStepFilled", optional: true, when: null, effect: [{ op: "heal", amount: 6 }] }, { on: "caseClosed", when: null, effect: [{ op: "heal", amount: 2 }] }], statics: [] },
  },
  {
    id: relicId("rubber_stamp"), name: "Rubber Stamp", rarity: "uncommon",
    passives: { triggers: [], statics: [{ mod: "floorRule", wilds: 2 }] },
  },
  {
    id: relicId("getaway_car"), name: "Getaway Car", rarity: "uncommon",
    passives: { triggers: [{ on: "turnStart", when: { cond: "turnIs", turn: 3 }, effect: [apply("shaken", 3, allEnemies)] }, { on: "playerStepFilled", optional: false, when: null, effect: [apply("shaken", 1, allEnemies)] }], statics: [] },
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
  // The doubled pool (2026-12-19).
  {
    id: relicId("gossip_column"), name: "Gossip Column", rarity: "common",
    passives: { triggers: [{ on: "floor", when: null, effect: [apply("shaken", 2, allEnemies)] }], statics: [] },
  },
  {
    id: relicId("gold_tooth"), name: "Gold Tooth", rarity: "rare",
    passives: { triggers: [{ on: "enemyDefeated", when: null, effect: [fill(1)] }], statics: [] },
  },
  {
    // Form F3 of the doubled pool: your Block, the number on screen, in a compare.
    id: relicId("sap_gloves"), name: "Sap Gloves", rarity: "uncommon",
    passives: { triggers: [{ on: "turnEnd", when: { cond: "compare", of: { count: "block" }, atLeast: 5 }, effect: [damage(5, { target: allEnemies })] }], statics: [] },
  },
  {
    // 4 cards, not 5 (2026-12-19): the reference player plays 2.7 cards a turn.
    id: relicId("roll_of_nickels"), name: "Roll of Nickels", rarity: "common",
    passives: { triggers: [{ on: "turnEnd", when: { cond: "compare", of: { count: "playedThisTurn" }, atLeast: 4 }, effect: [apply("exposed", 2, allEnemies)] }], statics: [] },
  },
  {
    id: relicId("late_city_final"), name: "Late City Final", rarity: "uncommon",
    passives: { triggers: [], statics: [{ mod: "newestInHand" }] },
  },
  {
    id: relicId("torn_photograph"), name: "Torn Photograph", rarity: "rare",
    passives: { triggers: [], statics: [{ mod: "misfitsMatch" }] },
  },
  {
    id: relicId("novocain"), name: "Novocain", rarity: "rare",
    passives: { triggers: [], statics: [{ mod: "blowsLate" }] },
  },
];
