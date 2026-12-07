// Bible part 1 section 3.1. Unit: noir content (U6).

import type { Economy, Tuning } from "@yard/core";

export const economy: Economy = {
  maxHp: 70,
  startGold: 99,
  energy: 3,
  handCap: 10,
  // 2026-12-03 maintainer's ruling on loops: "You can play at most 30 cards in one turn", shown on screen only from the 20th play.
  playsPerTurn: { limit: 30, shownFrom: 20 },
  // tune-economy (2026-12-06; act1-rulings item 4, "health lost in a bad fight is still mostly missing at the next one,
  // and Rest has a job", the rulings' 2 or 3 against a mean cost near 5): 5 and 3 healed what the expert's ordinary case
  // cost (mean 4.4), so its health never fell and Rest had no job. 3, not 2: with Study at 1 the expert still Rests on
  // about one day off in five, and mid survives 7.0 [1.1, 12.9] points more (dev). Provisional: final with Acts 2 and 3.
  healAfterCase: { regular: 3, hard: 2 },
  // tune-economy (2026-12-06; act1-rulings item 4, "some of a good act carries into Act 2"): at 75% a quarter of the
  // gap between the expert and mid after the boss fight survived (21 HP -> 5); at 50% half of it does. Provisional.
  bossHealMissing: { regular: 5000, hard: 2500 },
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
  // The maintainer's ruling 23, 2026-12-04: "An elite's relic is a choice of two (the boss's is a choice of three), not one at random."
  eliteRelicOffer: 2,
  daysPerAct: 12,
  offDutyPerAct: 4,
  // The maintainer's ruling 22, 2026-12-04: "Days off are earned, not taken up front." Chosen by measurement over one off
  // duty earned by every two cases closed, which leaves no room for a 4th day off in Act 1 (tune-rules notes).
  offDutyWhen: "afterLead",
  leadsOnDay2: 3,
  leadCap: 4,
  // tune-economy (2026-12-06): the owner's own words for the off-duty action (BRIEF 1.4, 2026-12-02): "Upgrade a card,
  // regain health, or shop." Study had upgraded 2, which no ruling asked for: measured at heal 2, two upgrades a day off
  // beat Rest at every health the expert held and beat an elite's relic, so the expert never needed Rest and the risky
  // route left no better build. At 1 the expert Rests on a quarter of its days off, and every elite leaves a better build
  // (+5.0 [1.7, 8.4] a bench fight) for 4.3 points of survival. Provisional: final with Acts 2 and 3.
  studyUpgrades: 1,
  hard: { leadLifespan: 1, eliteBossHp: 11000, elites: 3, firstEliteBy: 10, largestStepExtra: 1, waveEarlier: 1 },
};

/** Section 9's fork numbers at their defaults (section 3.1). The playtest bots vary them with withTuning. */
export const tuning: Tuning = {
  spendLimit: 2,
  draw: 5,
  hunch: { threshold: 4, wilds: 1, allFive: 2 },
  floor: { minSpent: 2, wilds: 1 },
  // 2026-12-04, the owner (BRIEF 5.3): "You refuse to drink any more once you've hit ten."
  drunkCap: 10,
  // 2026-12-04, the owner (BRIEF 5.3): "a percentage chance for any attack to miss and for symbols to be dead ... At 3
  // drinks it's just a 20% chance to miss. At 4 drinks it's a 20% chance to miss and a 20% chance to miss a symbol. At 5
  // drinks it's a 40/20, etc." Up to 2 nothing happens; from 3 the two rise 20 points in turn, the miss first, to 80/80
  // at 10 (rule 165). Indexed by the Drunk read as the turn starts, 0 to 10.
  missByDrunk: [0, 0, 0, 2000, 2000, 4000, 4000, 6000, 6000, 8000, 8000],
  deadByDrunk: [0, 0, 0, 0, 2000, 2000, 4000, 4000, 6000, 6000, 8000],
  // Fork alternatives, stated at their defaults so `pnpm sim:forks` can override them.
  margin: null,
  substitution: null,
  pairs: true,
  waveOffset: 0,
};
