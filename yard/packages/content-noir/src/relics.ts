// Bible part 1 section 6.3: ten relics. Unit: noir content (U6).

import type { RelicDef } from "@yard/core";
import { relicId } from "@yard/core";

const none = { triggers: [], statics: [] } as const;

export const relics: readonly RelicDef[] = [
  {
    id: relicId("brass_knuckles"), name: "Brass Knuckles", rarity: "common",
    passives: { triggers: [{ on: "encounterStart", when: null, effect: [{ op: "gainGrit", n: 1 }] }], statics: [] },
  },
  { id: relicId("pocket_loupe"), name: "Pocket Loupe", rarity: "common", passives: { ...none, statics: [{ mod: "scryBonus", n: 1 }] } },
  {
    id: relicId("rap_sheet"), name: "Rap Sheet", rarity: "uncommon",
    passives: {
      triggers: [{
        on: "turnStart",
        when: { cond: "statusesOnEnemies", statuses: ["exposed", "shaken", "bleeding"] },
        effect: [{ op: "gainEnergy", n: 1 }],
      }],
      statics: [],
    },
  },
  {
    id: relicId("matchbook"), name: "Matchbook", rarity: "common",
    passives: { triggers: [{ on: "cardDrawnPaired", when: null, effect: [{ op: "block", amount: 2 }] }], statics: [] },
  },
  { id: relicId("little_black_book"), name: "Little Black Book", rarity: "rare", passives: { ...none, statics: [{ mod: "symbolIsWild", symbol: "book" }] } },
  {
    id: relicId("press_card"), name: "Press Card", rarity: "uncommon",
    passives: { triggers: [{ on: "encounterStart", when: null, effect: [{ op: "fill", n: 1 }] }], statics: [] },
  },
  { id: relicId("hip_flask"), name: "Hip Flask", rarity: "common", passives: { ...none, statics: [{ mod: "firstDrinkFree" }] } },
  { id: relicId("iron_liver"), name: "Iron Liver", rarity: "uncommon", passives: { ...none, statics: [{ mod: "drunkThreshold", threshold: 3 }] } },
  {
    id: relicId("gin_mill"), name: "Gin Mill", rarity: "boss",
    passives: {
      triggers: [{ on: "encounterStart", when: null, effect: [{ op: "setDrunk", n: 3 }] }],
      statics: [{ mod: "energyPerTurn", delta: 1 }],
    },
  },
  {
    id: relicId("desk_sergeants_ledger"), name: "Desk Sergeant's Ledger", rarity: "boss",
    passives: { triggers: [], statics: [{ mod: "spendLimitAlways", delta: 1 }, { mod: "drawPerTurn", delta: -1 }] },
  },
];
