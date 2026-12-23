// What a run is paid, what things cost, and what rest gives back.

import type { Economy } from "../../../packages/core/src/index.ts";

/** Money is the buttons of a coat, few enough to count (2026-12-23): what was 70 gold is 7 of them. */
export const MONEY = "buttons";
export const buttons = (n: number): string => `${n} ${n === 1 ? "button" : MONEY}`;
/** What stands under a purse. */
export const SPENT = "Spent between fights.";

export const economy: Economy = {
  maxHp: 64, startGold: 5, energy: 3, handCap: 10, playsPerTurn: { limit: 99, shownFrom: 80 },
  // 1 on Hard (2026-12-23): in a trial a quick player won 5 of 30 with it and 1 without, the strongest as often as before.
  healAfterCase: { regular: 2, hard: 1 }, bossHealMissing: { regular: 10000, hard: 6000 }, restHeal: 3000,
  gold: { normal: { min: 1, max: 2 }, elite: { min: 3, max: 4 }, boss: { min: 5, max: 6 } },
  cardPrice: { common: 5, uncommon: 7, rare: 11 }, relicPrice: { common: 12, uncommon: 15, rare: 18 },
  removal: { base: 6, step: 2 }, fence: { cards: 5, relics: 3, halfPrice: 0, odds: "elite", stays: "open" },
  offerOdds: { normal: { common: 6000, uncommon: 3500, rare: 500 }, elite: { common: 3000, uncommon: 5000, rare: 2000 } },
  rarePity: { start: 0, perCommon: 0 }, upgradedOfferByAct: [0, 1000, 2000], offerSize: 3, eliteRelicOffer: 2,
  daysPerAct: 6, offDutyPerAct: 2, offDutyWhen: "afterLead", leadsOnDay2: 3, leadCap: 4, studyUpgrades: 1,
  hard: { leadLifespan: 0, eliteBossHp: 20000, elites: 1, firstEliteBy: 4, largestStepExtra: 0, waveEarlier: 0 },
};
