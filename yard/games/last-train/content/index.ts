// The game: the cards and the Cinder, the foes and fights of three acts, the fittings, and the two modules, `train`
// (defining) and `ash` (risk), the run travelled on the chart of the line (content/map.ts). The Slag Run, a fight opened
// alone, starts from content/starts.ts.
//
// It imports the engine by path, not by package name: the game's folder is not a workspace package.

// The text game's forecast of an end of the turn (`play:session forecast`; T5 r1 finding 6).
export { forecastWork } from "../mechanics/train/forecast.ts";
// The rules' examples (A1; bible/rules.json): the text game plays one by `pnpm play --game last-train --example <id>`.
export { examples } from "../examples/index.ts";
// The fights the game opens by themselves: the Slag Run (`pnpm play --game last-train --start slag`).
export { starts } from "./starts.ts";
// Hard's junk card, by its old path (the pack's words are content/words.ts).
export { EAR_TAG } from "./words.ts";

import type { CardDef, Content, Economy, Game, Mechanic } from "../../../packages/core/src/index.ts";
import { indexById } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { CARD_DEFS } from "../mechanics/train/cards.ts";
import { train } from "../mechanics/train/index.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { ash } from "../mechanics/ash/index.ts";
import { ASH_TUNING } from "../mechanics/ash/tuning.ts";
import type { TrainGameTuning } from "../mechanics/types.ts";
import { ACTS, CASES, LEADS } from "./fights.ts";
import { CHART } from "./map.ts";
import { DECK_KINDS } from "./deck-kinds.ts";
import { FLAGS } from "./flags.ts";
import { EAR_TAG, words } from "./words.ts";
import { RELICS } from "./relics.ts";
import { PEOPLE } from "./seams.ts";
import { ENEMIES, STATUSES } from "./foes.ts";
import { STARTER, card } from "./keys.ts";
import { firstOffer } from "./first-offer.ts";
import { offerWeight } from "./lean.ts";
import { trainTunings } from "../variants/index.ts";

const CARDS: readonly CardDef[] = [...CARD_DEFS, EAR_TAG];

const economy: Economy = {
  // The architect's: Daisy's 80 health (section 9), three energy, the hand's ten.
  maxHp: 80,
  // Small sums, to be counted in the head. The owner, 2026-12-23: no count or price is here because other games have it.
  startGold: 20,
  energy: 3,
  handCap: 10,
  // No top (2026-12-28): counted over 32 runs the longest turn was 14 cards, and a turn without end needs a deck of ten.
  playsPerTurn: { limit: Number.MAX_SAFE_INTEGER, shownFrom: Number.MAX_SAFE_INTEGER },
  // Health carries from fight to fight; a station heals (section 11). Between acts the heal is full on Regular (the story's
  // seams). On Hard it is six tenths of what was lost: at nine every run began its next act all but whole, so what the fights
  // of Acts 1 and 2 cost it never counted (2026-12-25).
  healAfterCase: { regular: 6, hard: 3 },
  bossHealMissing: { regular: 10000, hard: 6000 },
  // Section 11: a station heals a third, or takes one card a tier.
  restHeal: 3333,
  // The middle of what each tier pays. A plain fight's is what a rider brings a train at its cap in place of a carriage (LN286).
  gold: { normal: 3, elite: 6, boss: 20 },
  // 2026-12-20, LN540 (the owner: "we should be like spire and be a bit random"): a fight pays 2 to 4, a hard fight 5 to 7
  // and a boss 19 to 21; how far each tier strays each way (core `goldRange`).
  goldSpread: { normal: 1, elite: 1, boss: 1 },
  // The shop's prices, by rarity; what the Devil and the Cash Cow pay for a card of yours is read off them (mechanics/road/ask.ts).
  cardPrice: { common: 10, uncommon: 15, rare: 30 },
  relicPrice: { common: 30, uncommon: 44, rare: 56 },
  removal: { base: 15, step: 5 },
  // Section 11: the shop sells cards, fittings and a removal.
  // The shop stays open until the player leaves it. Regression (two players' looks, 2026-12-21): it shut by itself once
  // nothing on it could be paid for.
  // One of the five hits. Regression (a player's run, 2026-12-22): the first two shops sold ten cards and none did.
  // One of the three fittings is a common one for 20. The lead, 2026-12-24: in Act 1 most shops held none the purse could pay.
  fence: { cards: 5, relics: 3, cheapRelic: 20, halfPrice: 0, stays: "open", attacks: 1 },
  offerOdds: { normal: { common: 6000, uncommon: 3500, rare: 500 }, elite: { common: 4000, uncommon: 4500, rare: 1500 } },
  rarePity: { start: 0, perCommon: 0 },
  upgradedOfferByAct: [0, 2500, 5000],
  offerSize: 3,
  // A hard fight pays a fitting, a choice of two (section 11: "a hard fight paying a fitting").
  eliteRelicOffer: 2,
  // The lead board's numbers: a run on the chart reads none of them (core run/map.ts). Its day is its row, from 1.
  daysPerAct: 12,
  offDutyPerAct: 0,
  offDutyWhen: "afterLead",
  leadsOnDay2: 3,
  leadCap: 4,
  studyUpgrades: 1,
  // Every foe's Hard numbers are its own (foes.ts `HARD`), a boss's among them: nothing is put on top.
  hard: { leadLifespan: 0, eliteBossHp: 10000, elites: 1, firstEliteBy: 4, largestStepExtra: 0, waveEarlier: 0 },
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
  // Rattled takes a quarter off a foe's hits, as its words say; the chassis's own takes a third.
  shakenBps: 7500,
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
  // The crew who speak at the seams between acts and in the chart's row scenes (seams.ts).
  people: indexById(PEOPLE),
  // A scene's narration is the story's narrator's lines alone (seams.ts marks each); Daisy's own words are drawn under
  // her name. Regression (A1 unit chart): The First Switch printed a line of hers as narration.
  narration: "marked",
  leads: indexById(LEADS),
  flags: indexById(FLAGS),
  acts: ACTS,
  starterDeck: STARTER.map(card),
  hardJunk: EAR_TAG.id,
  // A day with one way on and nothing else goes straight on to its fight, as a boss's day does (core content.ts
  // `oneWay`; `content.board-ways`, row B5.21-one-way-board).
  oneWay: "on",
  // The chart the run travels (content/map.ts).
  map: CHART,
};

/** A module typed on its own state, as the engine holds every module: its state is JSON to the engine (core mechanic.ts). */
const held = (m: unknown): Mechanic => m as Mechanic;

/** The train, how this pack's offers lean (lean.ts), and what the first of them leaves out (first-offer.ts). */
const defining = held({ ...train, offerWeight: firstOffer(offerWeight) });

/**
 * The game, as the manifest's `pack.export` names it: the pack, the chassis's goals and operations, the train and the ash,
 * and its variants (variants/: as decided, and each fork T5 kept open). `anyBuild`: a run an earlier build saved goes on in
 * this one (client/engine.tsx `goesOn`).
 */
export const game: Game = { content, anyBuild: true, rules: { ...rules, mechanics: { defining, risk: held(ash) } }, tunings: trainTunings(content), statuses: STATUSES, words, deckKinds: DECK_KINDS };
