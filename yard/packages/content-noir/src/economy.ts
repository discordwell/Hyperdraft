// Bible part 1 section 3.1. Unit: noir content (U6).

import type { Economy } from "@yard/core";

export const economy: Economy = {
  maxHp: 70,
  startGold: 99,
  energy: 3,
  draw: 5,
  handCap: 10,
  spendLimit: 2,
  drunkFree: 2,
  drunkCap: 4,
  hunchWilds: { four: 1, five: 2 },
  floor: { minSpent: 2, wilds: 1 },
  heatGrit: 1,
  healAfterCase: { regular: 5, hard: 3 },
  bossHealMissing: { regular: 7500, hard: 5000 },
  restHeal: 3000,
  gold: { normal: 15, elite: 30, boss: 100 },
  cardPrice: { common: 50, uncommon: 75, rare: 150 },
  relicPrice: { common: 150, uncommon: 250, rare: 300 },
  removal: { base: 75, step: 25 },
  fence: { cards: 6, relics: 3, halfPrice: 1 },
  offerOdds: {
    normal: { common: 6000, uncommon: 3700, rare: 300 },
    elite: { common: 5000, uncommon: 4000, rare: 1000 },
  },
  rarePity: { start: -500, perCommon: 100 },
  upgradedOfferByAct: [0, 2500, 5000],
  offerSize: 3,
  daysPerAct: 12,
  offDutyPerAct: 4,
  leadsOnDay2: 3,
  leadCap: 4,
  studyUpgrades: 2,
  hard: { leadLifespan: 1, heatTurn: 1, eliteBossHp: 11000, elites: 3, firstEliteBy: 10, largestStepExtra: 1 },
};
