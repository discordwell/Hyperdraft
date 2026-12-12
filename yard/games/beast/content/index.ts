// The probe pack (stage T4; docs/yard/beast/mechanic/synthesis.md 19.1, item 4): the 32 card kinds of section 3 at round
// 3's numbers and one junk card, the simulation's eight things, Act 1's pieces on the Site's plan (10.6), the ten
// trophies, and the two modules, `pen` (defining) and `dare` (risk). It replaces the scaffold's stand-in; A3 writes the
// game's pool and A4 its acts. Every number of a card, a thing or a rule here is a draft's.
//
// It imports the engine by path, not by package name: the game's folder is not a workspace package.

import type { ActDef, CardDef, CaseId, Content, Economy, Game, JunkCardDef, LeadDef, LeadKind, Words } from "../../../packages/core/src/index.ts";
import { cardId, indexById, leadId } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { dare } from "../mechanics/dare/index.ts";
import { DARE_TUNING } from "../mechanics/dare/tuning.ts";
import { KINDS, STARTER, cardDefOf, kindId } from "../mechanics/pen/cards.ts";
import type { KindKey } from "../mechanics/pen/cards.ts";
import { pen } from "../mechanics/pen/index.ts";
import { PEN_TUNING } from "../mechanics/pen/tuning.ts";
import type { BeastTuning } from "../mechanics/types.ts";
import { CASES, FLAGS, HARD, casesOf } from "./fights.ts";
import { PREFIX, fightId } from "./keys.ts";
import { PEOPLE, PLAN } from "./map.ts";
import { RELICS } from "./relics.ts";
import { STATUSES } from "./statuses.ts";
import { ENEMIES } from "./things.ts";
import { beastTunings } from "../variants/index.ts";

export { PREFIX };

/** Rule 135's junk, added to the starter on Hard: a card that does nothing, the host's worst moment. */
const DEAD_AIR: JunkCardDef = { type: "junk", id: cardId(`${PREFIX}dead_air`), name: "Dead Air", rarity: "special", leaves: "never" };

const CARDS: readonly CardDef[] = [...(Object.keys(KINDS) as KindKey[]).map(cardDefOf), DEAD_AIR];

/** The Beast's health (synthesis 10.5: 70 in every act). */
const MAX_HP = 70;
/** Above any hand the probe's decks draw: half a deck of every kind is 16, and its cards that draw add 8 at most (2.2). */
const HAND_CAP = 40;

const economy: Economy = {
  maxHp: MAX_HP,
  // Prize money is what a cell, a dare and a story's pockets pay (10.2), a few a fight: the chassis's prices and its
  // purse at a fifth, so a card costs about what three fights pay, as on the chassis.
  startGold: 20,
  // A card's price is its Loud number (promise 2): no energy.
  energy: 0,
  // He draws half his deck (2.2): a hand cap and a cap on plays a turn that no deck of the probe reaches.
  handCap: HAND_CAP,
  playsPerTurn: { limit: 60, shownFrom: 50 },
  // Health carries from fight to fight (story 6.5): the plan's Rest rooms heal (10.6). The heal between acts is full on
  // Regular and near-full on Hard (story section 8, the seams; A6 sets the share); the probe has one act.
  healAfterCase: { regular: 0, hard: 0 },
  bossHealMissing: { regular: 10000, hard: 7500 },
  // A Rest room heals three tenths, as the simulation's rest before the boss (14.1).
  restHeal: 3000,
  // A fight's tier pays nothing: a cell pays prize money by the square of its head count, and nothing else (promise 19).
  gold: { normal: 0, elite: 0, boss: 0 },
  cardPrice: { common: 10, uncommon: 15, rare: 30 },
  relicPrice: { common: 30, uncommon: 50, rare: 60 },
  removal: { base: 15, step: 5 },
  // Nan's hatch sells cards and trophies and takes one off his hands: the block's prize money "which Nan turns into cards
  // and trophies" (synthesis 6, 10.2). Two trophies a visit (T5 r2, looker-rules finding 5: with none, prize money bought
  // too little, 45 to 121 of it left unspent a run, and a card whose pay is money read as a dud; LN81).
  fence: { cards: 5, relics: 2, halfPrice: 0 },
  offerOdds: { normal: { common: 6000, uncommon: 3500, rare: 500 }, elite: { common: 4000, uncommon: 4500, rare: 1500 } },
  rarePity: { start: 0, perCommon: 0 },
  upgradedOfferByAct: [0, 0, 0],
  offerSize: 3,
  // A Hard fight pays a trophy among its reward (10.6): a choice of two, as the chassis's elite.
  eliteRelicOffer: 2,
  // The lead board's numbers: a run on the plan reads none of them (core run/map.ts).
  daysPerAct: 12,
  offDutyPerAct: 0,
  offDutyWhen: "afterLead",
  leadsOnDay2: 3,
  leadCap: 4,
  // Ruth reads one card its page at a Read room (story 6.4).
  studyUpgrades: 1,
  hard: { leadLifespan: 0, eliteBossHp: 11000, elites: 1, firstEliteBy: 6, largestStepExtra: 0, waveEarlier: 0 },
};

/**
 * The chassis's fields at their off values (no spend limit, so no screen shows one); a card's better face is tier 1
 * and the starter starts at 0; a played card stays out of a shuffle until the turn ends (2.2); Shaken hits a quarter
 * softer (2.1); each module's numbers and switches under `mech.<id>`, every key stated so an override or a fork's arm
 * reaches it by path (`tuning.mech.pen.hand`).
 */
const tuning: BeastTuning = {
  spendLimit: 0,
  draw: 5,
  hunch: { threshold: 99, wilds: 0, allFive: 0 },
  floor: null,
  drunkCap: 10,
  missByDrunk: Array.from({ length: 11 }, () => 0),
  deadByDrunk: Array.from({ length: 11 }, () => 0),
  margin: null,
  substitution: null,
  pairs: false,
  waveOffset: 0,
  topTier: 1,
  starterTier: 0,
  playedStaysOut: true,
  shakenBps: 7500,
  mech: { pen: PEN_TUNING, dare: DARE_TUNING },
};

// ---- the act -------------------------------------------------------------------------------------------------------

/** Act 1's cold opens (story 7.1: *Hall Moths*, *Two Guards*, *The Drain*); the plan's first row deals one of them. */
const COLD_OPENS = [fightId("moths"), fightId("guards"), fightId("drain")] as const;

/**
 * The lead board's three leads an act must name (core `ActDef`: its midpoint, its elite, its street lead). A run on the
 * plan reads none of them (ask T4-map-act-leads); each points at the plan's own piece of its kind, so none names a case
 * the act does not hold.
 */
function boardLead(key: string, kind: LeadKind, target: CaseId): LeadDef {
  return { id: leadId(`${PREFIX}lead_${key}`), act: 1, kind, title: key, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: target }, reads: [] };
}

const LEADS: readonly LeadDef[] = [
  boardLead("middle", "midpoint", casesOf("middle")[0]!),
  boardLead("hard", "elite", HARD[0]!),
  boardLead("street", "street", COLD_OPENS[0]),
];

const ACT: ActDef = {
  act: 1,
  name: "The Deep Cells",
  coldOpens: COLD_OPENS,
  boss: { variants: [], fallback: fightId("boss") },
  midpoint: LEADS[0]!.id,
  elites: [LEADS[1]!.id],
  pool: [],
  street: [LEADS[2]!.id],
};

const content: Content = {
  name: "beast-probe",
  economy,
  tuning,
  cards: indexById(CARDS),
  relics: indexById(RELICS),
  enemies: indexById(ENEMIES),
  cases: indexById(CASES),
  // Those who speak in the plan's scenes and are never in a fight: Ruth, Nan, the Director, Gus.
  people: indexById(PEOPLE),
  leads: indexById(LEADS),
  flags: indexById(FLAGS),
  acts: [ACT],
  starterDeck: STARTER.map(kindId),
  hardJunk: DEAD_AIR.id,
  map: PLAN,
};

/**
 * The chassis's sentences in the game's words (synthesis 11; story 6.4): a thing's health is the nerve it has left, a
 * fight is won by caging the last thing standing, a caught thing is shut in, and a held thing loses its next move. A
 * lone thing is named without a number. The plan's Rest, Read and Shop rooms name the chassis's three acts between
 * fights. The Beast's own is health (Words.heroHealth, ask T4-hero-health): his run line read "Nerve 70/70".
 *
 * A thing's row says "nerve left 0/14" beside the pen's "Fright 15 of nerve 14, 1 past it" (T5 r2, S6 and L6: as
 * "nerve 0/14" the row counted the other way from the pen's line, and the Shaken note read against it).
 */
const words: Partial<Words> = {
  hero: "the Beast",
  pass: "win",
  passed: "won",
  // Clearing the room is the one way a fight is won (2.7): no second way to name apart from it.
  fightPassed: "Fight won",
  ruleNumbers: false,
  health: "nerve left",
  heroHealth: "health",
  caged: "is shut in",
  beat: "cage",
  hesitates: "loses its next move",
  foeNumbers: "twins",
  // Riled lasts only the things' turn, so it is never on the board when he reads the screen: its note is shown from the
  // intent that counts it (T5 r2, S5 and L12: 1,113 lines named Riled, and no note ever said what it was).
  notesOnIntent: true,
  junkRefused: "nothing plays it",
  dayOffName: { rest: "Rest", study: "Read", fence: "Shop" },
  dayOffAction: { rest: "rest", study: "read", fence: "shop" },
  // Said as what SKIP does on the Read page (the looker-screen, T7 r6, 2026-12-12: its tooltip said "Close the book").
  finishUpgrades: "leave without making a card better",
  // The map and the heading say Shop, and no screen shows a hatch (T5 r2, S13 and L18).
  leaveShop: "leave the shop",
  // 2026-12-12, beast LN124 (maintainer): "The game's words state money 'prize money', relic 'trophy', outFirst 'it is
  // shut in first', hits 'reached' and statusEnds 'ends'", as the asks T4-money-words, T7-harder-pay-words,
  // T4-cage-words and T5-hit-forms asked: the run bar, the dares and the plan say prize money and a trophy, a thing is
  // caged and never killed, and one form says what reached his health.
  money: "prize money",
  relic: "trophy",
  outFirst: "it is shut in first",
  hits: "reached",
  statusEnds: "ends",
};

/**
 * The game, as the manifest's `pack.export` names it: the pack, the chassis's goals and operations, the pen and the
 * dare, and the variant of the fork T5 r1 kept open (variants/: as decided, count-up).
 */
export const game: Game = { content, rules: { ...rules, mechanics: { defining: pen, risk: dare } }, tunings: beastTunings(content), statuses: STATUSES, words };
