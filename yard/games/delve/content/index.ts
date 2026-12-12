// Delve's probe pack (stage T4; docs/yard/delve/mechanic/synthesis.md 16.1): the twenty card kinds of section 3 at
// draft numbers, the simulation's seventeen foes and twenty fights in three acts, travelled on the run's map (map.ts),
// and the two modules, `course` (defining) and `noise` (risk). It replaces the scaffold's stand-in; A3 extends or replaces it with
// the game's pool. Every number of a card, a foe or a tier here is a draft's, the simulation's.
//
// It imports the engine by path, not by package name: the game's folder is not a workspace package.

import type { CardDef, Content, Economy, Game, JunkCardDef } from "../../../packages/core/src/index.ts";
import { cardId, indexById } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { course } from "../mechanics/course/index.ts";
// The forecast a text game prints before a row is worked (T5 r3, LN32 (4)): the session reads it from the pack.
export { forecastWork } from "../mechanics/course/forecast.ts";
// The examples (A1): the text game plays one by `--example <id>` (protocol/bin/play.ts reads the pack's `examples`).
export { examples } from "../examples/index.ts";
import { KINDS, STARTER, cardDefOf, kindId } from "../mechanics/course/kinds.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import { noise } from "../mechanics/noise/index.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import type { DelveTuning } from "../mechanics/types.ts";
import { delveTunings } from "../variants/index.ts";
import { ACTS, LEADS } from "./acts.ts";
import { CASES } from "./fights.ts";
import { ENEMIES } from "./foes.ts";
import { KIT_FLAGS } from "./kit.ts";
import { MAP } from "./map.ts";
import { SEEDS } from "./seeds.ts";
import { PEOPLE } from "./told.ts";
import { STATUSES } from "./statuses.ts";
import { words } from "./words.ts";

/** Every key of the pack's content tables starts with this. */
export const PREFIX = "delve_";

/** Rule 135's junk, added to the starter on Hard. It has no course data, so the course never lays it. */
const RUBBLE: JunkCardDef = { type: "junk", id: cardId(`${PREFIX}rubble`), name: "Rubble", rarity: "special", leaves: "never" };

const CARDS: readonly CardDef[] = [...(Object.keys(KINDS) as KindKey[]).map(cardDefOf), RUBBLE];

/** Wren's health: the meadow's in the simulation (sim.ts `PLACES`). */
const MAX_HP = 70;

const economy: Economy = {
  maxHp: MAX_HP,
  startGold: 99,
  // Width is a card's only cost (promise 2): no energy.
  energy: 0,
  handCap: 10,
  playsPerTurn: { limit: 30, shownFrom: 20 },
  // A quarter of Wren's health between fights, rounded as the simulation's acts in order heal (sim.ts `playAct`); each
  // act opens whole.
  healAfterCase: { regular: Math.round(MAX_HP / 4), hard: 12 },
  bossHealMissing: { regular: 10000, hard: 7500 },
  restHeal: 3000,
  gold: { normal: 15, elite: 30, boss: 100 },
  cardPrice: { common: 50, uncommon: 75, rare: 150 },
  relicPrice: { common: 150, uncommon: 250, rare: 300 },
  removal: { base: 75, step: 25 },
  fence: { cards: 3, relics: 0, halfPrice: 0 },
  // The spikes are rare: a fight's offer holds one now and then, an elite's more often, a boss's always.
  offerOdds: { normal: { common: 6000, uncommon: 3500, rare: 500 }, elite: { common: 4000, uncommon: 4500, rare: 1500 } },
  rarePity: { start: 0, perCommon: 0 },
  upgradedOfferByAct: [0, 0, 0],
  offerSize: 3,
  eliteRelicOffer: 0,
  // The lead board's parts, which a run on the map does not read: the map's rows set an act's length (map.ts).
  daysPerAct: 6,
  // No day off: the house's rest, bench and trader are stops of the map (map.ts), and the forge is the only raise (4.2;
  // the course's hub).
  offDutyPerAct: 0,
  offDutyWhen: "afterLead",
  leadsOnDay2: 3,
  leadCap: 4,
  studyUpgrades: 0,
  // Hard's elite is followed by day 4, the day before the midpoint must be (core leads.ts firstEliteBy): on day 5 both were
  // due, and the midpoint was dropped unfought (T5 r1).
  hard: { leadLifespan: 0, eliteBossHp: 11000, elites: 1, firstEliteBy: 4, largestStepExtra: 0, waveEarlier: 0 },
};

/**
 * The chassis's fields at their off values (no spend limit, so no screen shows one: core's `unusedParts`); the top tier
 * is roots-metal (2.7) and the starter is stone (`starterTier`); each module's numbers and switches under `mech.<id>`,
 * every key stated so an override or a variant file reaches it by path (`--tuning mech.course.firstHand=1`).
 */
const tuning: DelveTuning = {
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
  topTier: 4,
  starterTier: 1,
  // LN112 (2026-12-11, the maintainer): "the content sets tuning.runWorth to 3, so every harness player prices ore as the
  // lane's strong player does". Ore is the run's resource the course keeps, and a raise at the forge pays on every later
  // fight, so the players price it at three times the leaf's own price (core Mechanic.value's runWorth).
  runWorth: 3,
  mech: { course: COURSE_TUNING, noise: NOISE_TUNING },
};

const content: Content = {
  name: "delve-probe",
  economy,
  tuning,
  cards: indexById(CARDS),
  relics: {},
  enemies: indexById(ENEMIES),
  cases: indexById(CASES),
  people: indexById(PEOPLE),
  leads: indexById(LEADS),
  flags: indexById(KIT_FLAGS),
  acts: ACTS,
  starterDeck: STARTER.map(kindId),
  hardJunk: RUBBLE.id,
  // The course's rule light.order (LN53; LN67, 2026-12-10; promise 27): the dark hides a foe's next move, never the
  // order of its moves, so the text game lists each foe's moves in order.
  movesShown: true,
  // LN94 (2026-12-11, the maintainer; ask T5-moves-first-turn): a foe whose moves repeat opens on the first of them
  // (light.order), so before it has moved the text game marks that first move as its next, though its intent is unread.
  // Core's member is harness unit HR's: the lane holds it once it takes the trunk at the gate.
  firstMoveShown: true,
  // The run on its map (A1; mechanic synthesis 12.1; LN28, LN46): each act a layer dug down from the house, in place of
  // the lead board.
  map: MAP,
  // LN122 (2026-12-12, the maintainer): "The run opens on the first morning as the chassis's own first choice:
  // content.firstChoice at start names content/seeds.ts's three cards". Promise 31: a Drive Home, Raise the Fold or Temper.
  firstChoice: { at: "start", cards: SEEDS.flatMap((s) => s.cards).map(kindId) },
};

/**
 * The game, as the manifest's `pack.export` names it: the pack, the chassis's goals and operations, delve's two modules,
 * and its variants (variants/: as decided, and each fork T5 kept open).
 */
export const game: Game = { content, rules: { ...rules, mechanics: { defining: course, risk: noise } }, tunings: delveTunings(content), statuses: STATUSES, words };
