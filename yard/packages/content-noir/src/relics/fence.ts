// Bible part 4 section 8.4: the six relics sold only at the Fence, at the
// common price.

import type { RelicDef } from "@yard/core";
import { relicId } from "@yard/core";

export const fenceRelics: readonly RelicDef[] = [
  {
    id: relicId("loaded_dice"), name: "Loaded Dice", rarity: "fence",
    passives: { triggers: [], statics: [{ mod: "floorRule", minSpent: 1, fits: true }] },
  },
  {
    id: relicId("pawnbrokers_loupe"), name: "Pawnbroker's Loupe", rarity: "fence",
    passives: { triggers: [], statics: [{ mod: "economy", field: "offerSize", delta: 1 }] },
  },
  {
    id: relicId("forged_library_card"), name: "Forged Library Card", rarity: "fence",
    passives: { triggers: [], statics: [{ mod: "economy", field: "studyUpgrades", delta: 1 }] },
  },
  {
    id: relicId("wanted_poster"), name: "Wanted Poster", rarity: "fence",
    passives: { triggers: [], statics: [{ mod: "economy", field: "leadLifespan", delta: 1 }] },
  },
  {
    id: relicId("shoeshine_kit"), name: "Shoeshine Kit", rarity: "fence",
    passives: { triggers: [{ on: "caseClosed", when: null, effect: [{ op: "heal", amount: 3 }] }], statics: [] },
  },
  {
    // The doubled pool (2026-12-19): a fifth day off an act, the one Late Hours takes away.
    id: relicId("pullman_ticket"), name: "Pullman Ticket", rarity: "fence",
    passives: { triggers: [], statics: [{ mod: "economy", field: "offDutyPerAct", delta: 1 }] },
  },
];
