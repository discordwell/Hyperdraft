// Bible part 4 section 8.5: the boss relics. Gin Mill and Desk Sergeant's
// Ledger, the other two, are part 1 samples and live in ../relics.ts.

import type { RelicDef } from "@yard/core";
import { relicId } from "@yard/core";
import { allEnemies, apply, fill } from "../dsl.ts";

export const bossRelics: readonly RelicDef[] = [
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
