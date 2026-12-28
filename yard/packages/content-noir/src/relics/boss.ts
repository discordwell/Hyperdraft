// Bible part 4 section 8.5: the 12 boss relics (10, and two the doubled pool
// added), in the section's table order.
// Gin Mill and Desk Sergeant's Ledger are part 1 section 6.3's samples; Gin
// Mill's Drunk 5 is part 4's.
// The five marked `found` want a deck built round them, so one of them may lie on the road before its boss (the owner,
// 2026-12-27: "if you find a combo enabler early you can build your run around it"). The others make any deck stronger as
// they come, for a price, and stay with a boss.

import type { RelicDef } from "@yard/core";
import { relicId } from "@yard/core";
import { allEnemies, apply, fill } from "../dsl.ts";

export const bossRelics: readonly RelicDef[] = [
  {
    id: relicId("gin_mill"), name: "Gin Mill", rarity: "boss", found: true,
    passives: {
      // 2026-12-04, drinking's third design: 5, read as turn 1 starts (40% miss, 20% dead symbols), then 4 and 3, so every
      // deck pays three turns and the drinker more; at 4 it cost a turn of 20/20 and one of 20/0.
      triggers: [{ on: "encounterStart", when: null, effect: [{ op: "setDrunk", n: 5 }] }],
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
    // Its price is in the keeping: Junk stays too, and a hand stops at 10.
    id: relicId("desk_drawer"), name: "Desk Drawer", rarity: "boss", found: true,
    passives: { triggers: [], statics: [{ mod: "endOfTurnKeep", which: "all", to: "hand" }] },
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
    id: relicId("lamp_pin"), name: "Lamp Pin", rarity: "boss", found: true, apart: "no Hunch",
    passives: { triggers: [], statics: [{ mod: "drawPerTurn", delta: 2 }, { mod: "spendLimitAlways", delta: -1 }, { mod: "hunchThreshold", n: 6 }] },
  },
  {
    // The owner, 2026-12-08 (BRIEF 5.17): no name or id keeps the old hook. Story v3: The Float, effect as built.
    id: relicId("float"), name: "Head Start", rarity: "boss",
    passives: {
      triggers: [{ on: "encounterStart", when: null, effect: [fill(2)] }],
      // From Act 2 on, where nothing heals after a case anyway, his price is a smaller Rest: 30 of 100 (level.md, Between the fights).
      statics: [{ mod: "economy", field: "healAfterCase", set: 0 }, { mod: "economy", field: "restHeal", delta: -1500 }],
    },
  },
  // The doubled pool (2026-12-19).
  {
    id: relicId("old_badge"), name: "Old Badge", rarity: "boss", found: true,
    passives: { triggers: [], statics: [{ mod: "energyPerTurn", delta: 1 }, { mod: "scryBonus", n: 2 }, { mod: "drawPerTurn", delta: -1 }] },
  },
  {
    id: relicId("revolver"), name: "Revolver", rarity: "boss", found: true, apart: "no Hunch",
    passives: { triggers: [], statics: [{ mod: "symbolIsWild", symbol: "boot" }, { mod: "hunchThreshold", n: 6 }] },
  },
];
