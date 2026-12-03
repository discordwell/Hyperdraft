// Bible part 4 section 8.5: the 10 boss relics, in the section's table order.
// Gin Mill and Desk Sergeant's Ledger are part 1 section 6.3's samples; Gin
// Mill's Drunk 4 is part 4's.

import type { RelicDef } from "@yard/core";
import { relicId } from "@yard/core";
import { allEnemies, apply, fill } from "../dsl.ts";

export const bossRelics: readonly RelicDef[] = [
  {
    id: relicId("gin_mill"), name: "Gin Mill", rarity: "boss",
    passives: {
      triggers: [{ on: "encounterStart", when: null, effect: [{ op: "setDrunk", n: 4 }] }],
      statics: [{ mod: "energyPerTurn", delta: 1 }],
    },
  },
  {
    id: relicId("desk_sergeants_ledger"), name: "Desk Sergeant's Ledger", rarity: "boss",
    passives: { triggers: [], statics: [{ mod: "spendLimitAlways", delta: 1 }, { mod: "drawPerTurn", delta: -1 }] },
  },
  {
    id: relicId("smoked_glasses"), name: "Smoked Glasses", rarity: "boss",
    passives: { triggers: [], statics: [{ mod: "energyPerTurn", delta: 1 }, { mod: "hideIntents" }] },
  },
  {
    id: relicId("desk_drawer"), name: "Desk Drawer", rarity: "boss",
    passives: { triggers: [], statics: [{ mod: "endOfTurnKeep", which: "all", to: "hand" }, { mod: "drawPerTurn", delta: -1 }] },
  },
  {
    id: relicId("retainer"), name: "Retainer", rarity: "boss",
    passives: { triggers: [], statics: [{ mod: "energyPerTurn", delta: 1 }, { mod: "economy", field: "offerSize", delta: -1 }] },
  },
  {
    id: relicId("late_hours"), name: "Late Hours", rarity: "boss",
    passives: { triggers: [], statics: [{ mod: "energyPerTurn", delta: 1 }, { mod: "economy", field: "offDutyPerAct", delta: -1 }] },
  },
  {
    id: relicId("violin_case"), name: "Violin Case", rarity: "boss",
    passives: { triggers: [], statics: [{ mod: "energyPerTurn", delta: 1 }, { mod: "spendLimitAlways", delta: -1 }] },
  },
  {
    id: relicId("blank_check"), name: "Blank Check", rarity: "boss",
    passives: {
      triggers: [{ on: "encounterStart", when: null, effect: [apply("grit", 1, allEnemies)] }],
      statics: [{ mod: "spendLimitAlways", delta: 1 }],
    },
  },
  {
    id: relicId("lamp_pin"), name: "Lamp Pin", rarity: "boss",
    passives: { triggers: [], statics: [{ mod: "drawPerTurn", delta: 2 }, { mod: "spendLimitAlways", delta: -1 }, { mod: "hunchThreshold", n: 6 }] },
  },
  {
    id: relicId("four_dollars"), name: "Four Dollars", rarity: "boss",
    passives: {
      triggers: [{ on: "encounterStart", when: null, effect: [fill(2)] }],
      statics: [{ mod: "economy", field: "healAfterCase", set: 0 }],
    },
  },
];
