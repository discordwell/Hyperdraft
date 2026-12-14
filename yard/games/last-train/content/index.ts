// The probe pack (stage T4, round 1; docs/yard/last-train/mechanic/synthesis.md 12.5 and 12.7, as the T4 architect's
// plan builds it): the 30 card kinds of section 4 and the Cinder at draft numbers, the sixteen foes and fourteen fights
// of three acts on the lead board, the fifteen fittings of 8.3, and the two modules, `train` (defining) and `ash`
// (risk). It replaces the scaffold's stand-in. A3 writes the game's pool past these kinds and fittings, A1 the chart the
// run travels and its stops, A4 the acts' foes and fights. Every number of a card, a foe or a rule here is a draft's.
//
// It imports the engine by path, not by package name: the game's folder is not a workspace package.

// The text game's forecast of an end of the turn (`play:session forecast`; T5 r1 finding 6).
export { forecastWork } from "../mechanics/train/forecast.ts";

import type { CardDef, Content, Economy, Game, JunkCardDef, Mechanic, Words } from "../../../packages/core/src/index.ts";
import { cardId, indexById } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { CARD_DEFS } from "../mechanics/train/cards.ts";
import { train } from "../mechanics/train/index.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { ash } from "../mechanics/ash/index.ts";
import { ASH_TUNING } from "../mechanics/ash/tuning.ts";
import type { TrainGameTuning } from "../mechanics/types.ts";
import { ACTS, CASES, LEADS } from "./fights.ts";
import { RELICS } from "./fittings.ts";
import { PEOPLE } from "./seams.ts";
import { ENEMIES, STATUSES, STRENGTH } from "./foes.ts";
import { STARTER, card } from "./keys.ts";
import { trainTunings } from "../variants/index.ts";

/**
 * The hard setting's junk (core `hardJunk`), added to the starter on Hard: Daisy's ear tag from the yards, her lot
 * number in the Devil's tally book (the story's "Lot Nine Hundred and Four"). It does nothing and never leaves.
 */
export const EAR_TAG: JunkCardDef = {
  type: "junk",
  id: cardId("ear_tag"),
  name: "Ear Tag",
  rarity: "special",
  leaves: "never",
  says: "Your lot number from the yards.",
};

const CARDS: readonly CardDef[] = [...CARD_DEFS, EAR_TAG];

const economy: Economy = {
  // The architect's: Daisy's 80 health (section 9), three energy, the hand's ten.
  maxHp: 80,
  startGold: 99,
  energy: 3,
  handCap: 10,
  playsPerTurn: { limit: 30, shownFrom: 20 },
  // Health carries from fight to fight; Water heals (section 11). Between acts the heal is full on Regular and near-full
  // on Hard (the story's seams).
  healAfterCase: { regular: 6, hard: 3 },
  bossHealMissing: { regular: 10000, hard: 9000 },
  // Section 11: Water heals a third, or takes one card a tier.
  restHeal: 3333,
  // LN286: a plain fight pays 15 scrip, what a Pick-up's riders pay a train at its cap.
  gold: { normal: 15, elite: 30, boss: 100 },
  // LN286: The Offer pays the shop's price for the card's rarity (runstate.ts `offerPrice`).
  cardPrice: { common: 50, uncommon: 75, rare: 150 },
  relicPrice: { common: 150, uncommon: 250, rare: 300 },
  removal: { base: 75, step: 25 },
  // Section 11: the shop sells cards, fittings and a removal.
  fence: { cards: 5, relics: 2, halfPrice: 0 },
  offerOdds: { normal: { common: 6000, uncommon: 3500, rare: 500 }, elite: { common: 4000, uncommon: 4500, rare: 1500 } },
  rarePity: { start: 0, perCommon: 0 },
  upgradedOfferByAct: [0, 2500, 5000],
  offerSize: 3,
  // A hard fight pays a fitting, a choice of two (section 11: "a hard fight paying a fitting").
  eliteRelicOffer: 2,
  // The lead board (fights.ts): six days an act, two days off, the midpoint on day 4.
  daysPerAct: 6,
  offDutyPerAct: 2,
  offDutyWhen: "afterLead",
  leadsOnDay2: 3,
  leadCap: 4,
  studyUpgrades: 1,
  hard: { leadLifespan: 0, eliteBossHp: 11000, elites: 1, firstEliteBy: 4, largestStepExtra: 0, waveEarlier: 0 },
};

/**
 * The chassis's fields at their off values (no spend, so no screen shows one); a card's two faces are tiers 0 and 1,
 * and the starter starts at 0; each module's numbers and switches under `mech.<id>`, every key stated so an override or
 * a fork's arm reaches it by path (`tuning.mech.train.carHit`). `runWorth` is left at 1: under the built arms nothing a
 * fight builds is carried into the run (promise 17), so the train's value prices nothing past the fight (value.ts).
 */
const tuning: TrainGameTuning = {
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
  mech: { train: TRAIN_TUNING, ash: ASH_TUNING },
};

const content: Content = {
  name: "last-train-probe",
  economy,
  tuning,
  cards: indexById(CARDS),
  relics: indexById(RELICS),
  enemies: indexById(ENEMIES),
  cases: indexById(CASES),
  // The crew who speak at the seams between acts (seams.ts).
  people: indexById(PEOPLE),
  leads: indexById(LEADS),
  flags: {},
  acts: ACTS,
  starterDeck: STARTER.map(card),
  hardJunk: EAR_TAG.id,
  // A day with one way on and nothing else goes straight on to its fight, as a boss's day does (core content.ts
  // `oneWay`; `content.board-ways`, row B5.21-one-way-board).
  oneWay: "on",
};

/**
 * The chassis's sentences in the game's words: Daisy, health, a lone foe with no number, the scrip she pays and the
 * fittings she bolts on, and a fight as trouble on the line, won by clearing it. The lead board's days off are the
 * line's stops (section 11): Water heals, the engine shed takes a card a tier, the Cash Cow's shop sells. Strength says
 * what it adds.
 */
const words: Partial<Words> = {
  hero: "Daisy",
  fightBegins: "Trouble on the line",
  fightWon: "The line is clear",
  fightPassed: "The line is clear",
  // Clearing the room is the one way a fight is won: the train has no second way (`secondWay` false).
  goal: "one",
  ruleNumbers: false,
  dayOff: "stop",
  daysOff: "stops",
  dayOffName: { rest: "Water tower", study: "Engine shed", fence: "Shop" },
  dayOffAction: { rest: "take on water", study: "work on a card", fence: "shop" },
  finishUpgrades: "leave the engine shed",
  leaveShop: "leave the shop",
  passDay: "roll on",
  eliteLead: "hard fight",
  health: "health",
  foeNumbers: "twins",
  notesOnIntent: true,
  statusEnds: "ends",
  hits: "reached",
  money: "scrip",
  relic: "fitting",
  junkRefused: "it can't be played",
  // Early slice, verifier r1 finding 9: "Hard puts it in your deck, and nothing takes it out" read as the workshop's
  // words, and the card's five lines stood at the face's least size.
  // Early slice, verifier r2 finding 7: the face goes on to say it can't be played and what its lay costs (the train's
  // words.ts `hardJunkWords`, at the train's lay floor).
  hardJunk: "Hard's price: it never leaves your deck.",
  toldBy: "hero",
  statusCounts: { [STRENGTH]: "adds" },
  // T5 r1 finding 9 (ask T5-car-took-words, this lane's): a car hit's share is the car's, after Block, and "taken before
  // Block" read as damage to Daisy.
  takenAfterBlock: "taken by your car",
  // T5 r1 finding 13: "Incoming: 30, 22 after Block" stood at Block 0, where the 8 was a car's.
  incomingAfter: "after your Block and cars",
};

/** A module typed on its own state, as the engine holds every module: its state is JSON to the engine (core mechanic.ts). */
const held = (m: unknown): Mechanic => m as Mechanic;

/** The game, as the manifest's `pack.export` names it: the pack, the chassis's goals and operations, the train and the ash, and its variants (variants/: as decided, and each fork T5 kept open). */
export const game: Game = { content, rules: { ...rules, mechanics: { defining: held(train), risk: held(ash) } }, tunings: trainTunings(content), statuses: STATUSES, words };
