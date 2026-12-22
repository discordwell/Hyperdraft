// What a run is paid, what things cost, and what rest gives back.

import type { Economy } from "../../../packages/core/src/index.ts";

export const economy: Economy = {
  maxHp: 64, startGold: 75, energy: 3, handCap: 10, playsPerTurn: { limit: 99, shownFrom: 80 },
  healAfterCase: { regular: 7, hard: 3 }, bossHealMissing: { regular: 10000, hard: 7000 }, restHeal: 3000,
  gold: { normal: 18, elite: 35, boss: 65 }, cardPrice: { common: 40, uncommon: 60, rare: 90 }, relicPrice: { common: 90, uncommon: 125, rare: 150 },
  removal: { base: 50, step: 20 }, fence: { cards: 3, relics: 0, halfPrice: 0 },
  offerOdds: { normal: { common: 6000, uncommon: 3500, rare: 500 }, elite: { common: 3000, uncommon: 5000, rare: 2000 } },
  rarePity: { start: 0, perCommon: 0 }, upgradedOfferByAct: [0, 1000, 2000], offerSize: 3, eliteRelicOffer: 2,
  daysPerAct: 6, offDutyPerAct: 2, offDutyWhen: "afterLead", leadsOnDay2: 3, leadCap: 4, studyUpgrades: 2,
  hard: { leadLifespan: 0, eliteBossHp: 19000, elites: 1, firstEliteBy: 4, largestStepExtra: 0, waveEarlier: 0 },
};
