// What a run is paid, what things cost, and what rest gives back.

import type { Economy } from "../../../packages/core/src/index.ts";

/** Money is the buttons of a coat, few enough to count (2026-12-23): what was 70 gold is 7 of them. */
export const MONEY = "buttons";
export const buttons = (n: number): string => `${n} ${n === 1 ? "button" : MONEY}`;
/** What stands under a purse. */
export const SPENT = "Spent between fights.";

const NO_TOP = Number.MAX_SAFE_INTEGER;

export const economy: Economy = {
  maxHp: 64, startGold: 5, energy: 3, handCap: 10, playsPerTurn: { limit: NO_TOP, shownFrom: NO_TOP },
  // A won fight heals nothing of itself: the sign says "Win on 1: Flame. If not: heal", and every win healed 2 besides, so two
  // strangers could not tell what they were healed for (2026-12-23). What it gave a run is in the rests: 30% of the health before.
  healAfterCase: { regular: 0, hard: 0 }, bossHealMissing: { regular: 10000, hard: 6000 }, restHeal: 3600,
  gold: { normal: { min: 1, max: 2 }, elite: { min: 3, max: 4 }, boss: { min: 5, max: 6 } },
  cardPrice: { common: 5, uncommon: 7, rare: 11 }, relicPrice: { common: 12, uncommon: 15, rare: 18 },
  // What a strong find costs is how rare it is, and never how far on it may be met (the owner, 2026-12-27).
  relicOdds: { common: 3, uncommon: 3, rare: 2 }, finds: { odds: 4, price: 18 },
  removal: { base: 6, step: 2 }, fence: { cards: 5, relics: 3, halfPrice: 0, odds: "elite", stays: "open" },
  offerOdds: { normal: { common: 6000, uncommon: 3500, rare: 500 }, elite: { common: 3000, uncommon: 5000, rare: 2000 } },
  rarePity: { start: 0, perCommon: 0 }, upgradedOfferByAct: [0, 1000, 2000], offerSize: 3, eliteRelicOffer: 2,
  daysPerAct: 6, offDutyPerAct: 2, offDutyWhen: "afterLead", leadsOnDay2: 3, leadCap: 4, studyUpgrades: 1,
  hard: { leadLifespan: 0, eliteBossHp: 20000, elites: 1, firstEliteBy: 4, largestStepExtra: 0, waveEarlier: 0 },
};
