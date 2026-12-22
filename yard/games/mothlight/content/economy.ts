// What a run is paid, what things cost, and what rest gives back.

import type { Economy } from "../../../packages/core/src/index.ts";

export const economy: Economy = {
  maxHp: 64, startGold: 75, energy: 3, handCap: 10, playsPerTurn: { limit: 30, shownFrom: 20 },
  healAfterCase: { regular: 7, hard: 3 }, bossHealMissing: { regular: 10000, hard: 7000 }, restHeal: 3000,
  gold: { normal: { min: 12, max: 22 }, elite: { min: 30, max: 44 }, boss: { min: 60, max: 76 } },
  cardPrice: { common: 45, uncommon: 70, rare: 110 }, relicPrice: { common: 120, uncommon: 150, rare: 180 },
  removal: { base: 60, step: 25 }, fence: { cards: 5, relics: 3, halfPrice: 0, odds: "elite", stays: "open" },
  offerOdds: { normal: { common: 6000, uncommon: 3500, rare: 500 }, elite: { common: 3000, uncommon: 5000, rare: 2000 } },
  rarePity: { start: 0, perCommon: 0 }, upgradedOfferByAct: [0, 1000, 2000], offerSize: 3, eliteRelicOffer: 2,
  daysPerAct: 6, offDutyPerAct: 2, offDutyWhen: "afterLead", leadsOnDay2: 3, leadCap: 4, studyUpgrades: 2,
  hard: { leadLifespan: 0, eliteBossHp: 19000, elites: 1, firstEliteBy: 4, largestStepExtra: 0, waveEarlier: 0 },
};
