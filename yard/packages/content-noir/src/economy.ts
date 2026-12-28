// Bible part 1 section 3.1. Unit: noir content (U6).

import type { Economy, Tuning } from "@yard/core";
import { cardId } from "@yard/core";
import { HARD } from "./level.ts";

const NO_TOP = Number.MAX_SAFE_INTEGER;

export const economy: Economy = {
  maxHp: 70,
  startGold: 99,
  energy: 3,
  handCap: 10,
  // As many as he can pay for. A turn stopped at 30 cards from 3 to 28 December 2026: the longest of 128 runs had 19, and the search for
  // turns without end (packages/sim/src/loops.ts) finds none.
  playsPerTurn: { limit: NO_TOP, shownFrom: NO_TOP },
  // 2026-12-06, the owner (BRIEF 5.11), asked why the economy step had cut healing: "heal after a case was strong
  // because the rest power was kind of weak in comparison." The cuts are withdrawn to what the owner played (5 and 75%,
  // Hard 3 and 50%); healing is then set on Hard, and if Rest is too weak beside it, Rest is what grows.
  // Since 2026-12-25 these are Act 1's: from Act 2 on a closed case heals nothing (act2/act.ts, act3/act.ts).
  healAfterCase: { regular: 5, hard: 3 },
  // 2026-12-06, BRIEF 5.14 (the owner: "instead of going from a force battle to a force battle, you heal and you should
  // just heal fully or near-fully in between acts"): all of it on Regular, 90% on Hard, so HP carried into the next act is
  // no lever and an act's boss can take a built deck close to the edge. Hard's 10% is near-full; Act 2 decides it.
  bossHealMissing: { regular: 10000, hard: 9000 },
  // 45 of 100 on both settings since 2026-12-25: nothing else heals from Act 2 on. How it goes back to 30 on Regular: level.md, Between the fights.
  restHeal: 4500,
  // A range, so no two cases pay alike; Act 1's, and an act that pays its own says so (ActDef.gold).
  gold: { normal: { min: 12, max: 20 }, elite: { min: 28, max: 40 }, boss: { min: 90, max: 110 } },
  cardPrice: { common: 50, uncommon: 75, rare: 150 },
  relicPrice: { common: 150, uncommon: 250, rare: 300 },
  // Nothing waits for an act, so how rare it is says how seldom it comes (the owner, 2026-12-27: "It's completely different in a
  // run if you find a great item early vs. late"). A find is one of the bosses' own; how often either comes: pairs.md.
  relicOdds: { common: 6, uncommon: 4, rare: 2 },
  finds: { odds: 6 },
  removal: { base: 75, step: 25 },
  // The boss relic under the counter is about an act's pay less one other thing (the lead, 2026-12-22, of a run that ended with
  // 600 gold and no shop seen: "two dear things an act are bought and five wanted").
  fence: { cards: 6, relics: 3, halfPrice: 1, counter: 350 },
  offerOdds: {
    normal: { common: 6000, uncommon: 3700, rare: 300 },
    elite: { common: 5000, uncommon: 4000, rare: 1000 },
  },
  rarePity: { start: -500, perCommon: 100 },
  upgradedOfferByAct: [0, 2500, 5000],
  offerSize: 3,
  // Passing a card pays nothing, so no `passPays` (the owner, 2026-12-22, BRIEF 5.101: "Skip is already a meaningful choice
  // in a normal deck builder because adding a card that's kind of mid is a cost.").
  // The decks' powers, each deck's Demon Form (the maintainer's ruling, 2026-12-07, teeth-check: the elite's take always
  // offers one of them first; act1/cases.ts eliteTake's tier is "power").
  powers: [cardId("bad_temper"), cardId("the_long_con"), cardId("dead_to_rights"), cardId("on_the_payroll"), cardId("airtight_case"), cardId("short_fuse"), cardId("casing_the_joint"), cardId("word_gets_around"), cardId("connections"), cardId("the_big_picture")],
  // The maintainer's ruling 23, 2026-12-04: "An elite's relic is a choice of two (the boss's is a choice of three), not one at random."
  eliteRelicOffer: 2,
  // There are 27 rares and 12 boss relics, and a run is shown most of either: what you left comes round again last.
  leftLast: true,
  raresLeftLast: true,
  daysPerAct: 12,
  offDutyPerAct: 4,
  // The maintainer's ruling 22, 2026-12-04: "Days off are earned, not taken up front." Chosen by measurement over one off
  // duty earned by every two cases closed, which leaves no room for a 4th day off in Act 1 (tune-rules notes).
  offDutyWhen: "afterLead",
  leadsOnDay2: 3,
  leadCap: 4,
  // 2026-12-06, the owner (BRIEF 5.11): "Yes, 2 cards upgraded is powerful. Fence sometimes beats Study if you have a lot
  // of cash ... Rest is something that you do when you have to." Study upgrades 2, the usual pick; the days off are fine
  // unequal.
  studyUpgrades: 2,
  hard: HARD,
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
  // Rule 182's growth (Her Mark 5, Act 3; the owner on a fight nobody can finish: what repeats costs more each time it
  // repeats). A last wave that comes again with no step filled since it last came brings 2 more Grit and half again the
  // health each time; a fill puts it back as it first came. The fixed reference meets it nowhere (the house and the
  // Mirrors +0.0 HP on their boards); a player who farms the returns meets it within a few.
  lastWaveGrows: { grit: 2, healthBps: 15000 },
  // Rule 70's re-aim. 2026-12-18, the owner (LN447, every game): "Things that promise firing twice should, if the first
  // fire would mine the ore out, fire after that as well". A repeat's later hits, and a later damage part of the same
  // card, land on the leftmost enemy standing once the chosen one is down.
  repeatHitsRetarget: true,
  // Rule 5's clause (form F5 of the doubled pool): a Habit is in play from the moment you play it, so what its text does
  // as you play it can set off its own "Whenever" (Hothead's own 2 Grit deals its 6).
  habitInPlayFirst: true,
  // The first people in the room come in as arrivals do: nobody swings on turn 1 (fights.md section 2, rule 1).
  firstInWait: true,
};
