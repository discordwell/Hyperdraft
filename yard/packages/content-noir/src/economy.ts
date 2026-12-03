// Bible part 1 section 3.1. Unit: noir content (U6).

import type { Economy, Tuning } from "@yard/core";

export const economy: Economy = {
  maxHp: 70,
  startGold: 99,
  energy: 3,
  handCap: 10,
  // 2026-12-03 maintainer's ruling on loops: "You can play at most 30 cards in one turn", shown on screen only from the 20th play.
  playsPerTurn: { limit: 30, shownFrom: 20 },
  // Retired: the engine reads tuning.drunkCap; this mirror stays for packages/client until it reads the tuning's (2026-12-03).
  drunkCap: 4,
  heatGrit: 1,
  // 2026-12-03 maintainer's ruling on fights that cannot end: Stalling every enemy turn from the 6th Heat turn,
  // or, if more than 1 encounter in 200 reaches it under T2, the smallest Heat turn that stays under that.
  // Measured (1,000 T2 dev runs, 10,898 encounters): 433 reach a 6th Heat turn, 75 an 11th, 50 a 12th (1 in 218).
  stallingEveryTurnFrom: 12,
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

/** Section 9's fork numbers at their defaults (section 3.1). The playtest bots vary them with withTuning. */
export const tuning: Tuning = {
  spendLimit: 2,
  draw: 5,
  hunch: { threshold: 4, wilds: 1, allFive: 2 },
  floor: { minSpent: 2, wilds: 1 },
  // 2026-12-03, the owner's drinking direction as the maintainer ruled it: "play now, pay later". Drunk above the
  // free line, read as your next turn starts, gives each drawn card 20% Blur and you 25% Reeling per point
  // (rules 165-172). Starting values for measurement (Fork 3).
  drunkFree: 2,
  drunkCap: 4,
  blurPerPoint: 2000,
  reelPerPoint: 2500,
  blurSpendable: false,
  // Rule 170 as written: the first Attack card played while Reeling misses. Stated so an override can name it (Fork 3).
  reelMisses: "first",
  heatTurnOffset: 0,
  // Fork alternatives, stated at their defaults so `pnpm sim:forks` can override them.
  margin: null,
  substitution: null,
  pairs: true,
};
