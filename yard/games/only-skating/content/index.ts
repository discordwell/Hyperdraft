// The probe pack (stage T4, round 4; docs/yard/only-skating/mechanic/synthesis.md 2.11, 6.3, 8 and 11, as the T4
// architect's plan builds it): section 6.3's 58 cards and 14 board parts, the Oathless's Sign Here and a junk card of
// its own, the story's four acts with their foes (the fourth a Rest and the Last Park), the four gods' Bailiffs, the
// zine's page the first three acts are travelled on, the run around the fights of 2.11, and the two modules, `line` (defining) and `debt` (risk). Every number of a card, a foe or a rule is a
// draft's; T5 levels each act on the reference player.
//
// It imports the engine by path, not by package name: the game's folder is not a workspace package.

import type { ActDef, CardDef, Content, Economy, Game, JunkCardDef, Mechanic, NamedTuning, StatusTable, Words } from "../../../packages/core/src/index.ts";
import { cardId, indexById, withDeals } from "../../../packages/core/src/index.ts";
import { chassis } from "../../../packages/mechanics/src/chassis.ts";
import { boards } from "../deals/index.ts";
import { DUES_STATUS, SIGN_HERE_DEF } from "../mechanics/debt/fight.ts";
import { debt } from "../mechanics/debt/index.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { CARD_DEFS } from "../mechanics/line/cards.ts";
import { FOE_STATUSES } from "../mechanics/line/foes.ts";
import { line } from "../mechanics/line/index.ts";
import { LINE_TUNING } from "../mechanics/line/tuning.ts";
import type { SkateGameTuning } from "../mechanics/types.ts";
import { act1 } from "./act1.ts";
import { act2 } from "./act2.ts";
import { act3 } from "./act3.ts";
import { DECK_KINDS } from "./deck-kinds.ts";
import { bailiffDefs } from "./gods.ts";
import { INTRO } from "./intro.ts";
import type { CardKey } from "./keys.ts";
import { STARTER, card } from "./keys.ts";
import { MAP, PEOPLE, SEAM_HEAL, SEAM_SCENES, healsInto } from "./map.ts";
import { act4 } from "./park.ts";
import { RELICS, RUN_PARTS } from "./parts.ts";

/** The content's name. */
export const PACK_NAME = "only-skating-probe";

/** The hard setting's junk (core `hardJunk`), added to the starter on Hard: a stone under the wheels. It does nothing and never leaves. */
export const PEBBLE: JunkCardDef = {
  type: "junk",
  id: cardId("pebble"),
  name: "Pebble",
  rarity: "special",
  leaves: "never",
  says: "It only takes a place in your hand.",
};

/**
 * The cards sold only at the shop (LN538; core `CardDef.shopOnly`): a fight's reward never offers them, and each shop
 * draws two of them. They are the readers of the gods' road and of the mix, two decks she goes out of her way for, so the
 * shop sells what a fight does not.
 */
export const SHOP_ONLY: readonly CardKey[] = ["owe_it", "pay_them_back", "lean_on_it"];

/** The 58 cards (the shop's own marked), Sign Here (dealt in the Oathless's fight alone, at rarity "special", so no reward or shop deals it; the debt's), and the junk. */
const CARDS: readonly CardDef[] = [...CARD_DEFS.map((d) => (SHOP_ONLY.map(card).includes(d.id) ? { ...d, shopOnly: true as const } : d)), SIGN_HERE_DEF, PEBBLE];

/** The run's four acts (content/act1.ts to act3.ts, and park.ts): each act's foes, fights, leads and act. */
const ACTS = [act1(), act2(), act3(), act4()] as const;

/** An act with the cutscenes the story's seams play at its ends (content/map.ts `SEAM_SCENES`; B5.14-seam-shown). */
const withSeams = (a: ActDef): ActDef => ({ ...a, ...SEAM_SCENES[a.act], ...healsInto(a.act) });

const NO_TOP = Number.MAX_SAFE_INTEGER;

/** The board parts the run's first selection draws three of (LN545): the ones that change a run (content/parts.ts). */
// With fewer than three of those, any part but a boss's and a shop's.
export const FIRST_PARTS = RUN_PARTS.length >= 3 ? RUN_PARTS : RELICS.filter((r) => r.rarity !== "boss" && r.rarity !== "fence" && (r.place === undefined || r.place.at === "prize")).map((r) => r.id);

/**
 * The run around the fights (synthesis 2.11; LN541: Slay the Spire's economy in proportion, for now). A fight's coin is
 * drawn from a range by tier (LN540, the owner 2026-12-19: "Giving a flat 15 gold per fight and 30 for an elite fight is
 * kinda meh; we should be like spire and be a bit random"); the shop sells more cards than a fight offers, two of them
 * sold only there (LN538, the owner 2026-12-19); its removal shows the deck when clicked and backs out (LN539, the
 * shell's).
 */
const economy: Economy = {
  // 2.11's start (LN77): 70 health, three energy, a hand of ten at most, 99 coin.
  maxHp: 70,
  startGold: 99,
  energy: 3,
  handCap: 10,
  // No Brakes goes round for as long as she likes, and a landing ends it: no turn is stopped for being long.
  playsPerTurn: { limit: NO_TOP, shownFrom: NO_TOP },
  // Health carries from fight to fight: a Rest heals three tenths, and between acts what the story's seams ask, a share
  // for each act and setting (content/map.ts `SEAM_HEAL`, `healsInto`).
  healAfterCase: { regular: 0, hard: 0 },
  bossHealMissing: SEAM_HEAL,
  restHeal: 3000,
  // LN540 (2026-12-19): a fight's coin is drawn from 10 to 20, a hard fight's from 25 to 35 and a boss's from 95 to 105
  // (2.11): each tier's middle and how far it strays each way (core `goldRange`).
  gold: { normal: 15, elite: 30, boss: 100 },
  goldSpread: { normal: 5, elite: 5, boss: 5 },
  // Passing a card pays nothing, so no `passPays` (the owner, 2026-12-22, BRIEF 5.101: "Skip is already a meaningful choice
  // in a normal deck builder because adding a card that's kind of mid is a cost.").
  cardPrice: { common: 50, uncommon: 75, rare: 150 },
  // A part is dear: she finds about eight a run, and a run saves for the one its deck wants.
  relicPrice: { common: 200, uncommon: 300, rare: 400 },
  // How often a part turns up, by how rare it is: nothing else keeps a strong one back (content/parts.ts).
  relicOdds: { common: 6, uncommon: 4, rare: 2 },
  // About one run in five meets one before its first boss, which has one hard fight or two on its way. A shop has none: nobody in Act 1 has the coin a shop would ask for it.
  finds: { odds: 12 },
  // 75, and 25 more each time (2.11).
  removal: { base: 75, step: 25 },
  deck: "changes",
  // LN538 (2026-12-19): the cart holds more than a fight's three, and other things: ten cards at a hard fight's odds, five
  // a fight could offer, three that Wheels has fixed already and two sold only here (`SHOP_ONLY`), one of the ten at half
  // price, and three parts. It stays open until she leaves it.
  fence: { cards: 10, relics: 3, ownRelics: 1, halfPrice: 1, shopOnly: 2, fixed: 3, fixedMarkup: 5000, odds: "elite", stays: "open", removal: "one" },
  // 2.11: a fight's three cards at common 60, uncommon 37 and rare 3 in a hundred; a hard fight's at 50, 40 and 10.
  offerOdds: { normal: { common: 6000, uncommon: 3700, rare: 300 }, elite: { common: 5000, uncommon: 4000, rare: 1000 } },
  rarePity: { start: 0, perCommon: 0 },
  // The owner, 2026-12-18, of another of our games: "it's rarely worth taking upgradeable cards later on because they all
  // start at tier 1 ... maybe make half of them the current tier". So half the cards offered in Act 2 come fixed, and from
  // Act 3 on all of them; a rare never does (core run/rewards.ts `offerTier`), and the shop's shelves are as they were.
  upgradedOfferByAct: [0, 5000, 10000],
  offerSize: 3,
  // A hard fight's part is one of three shown, its own among them.
  eliteRelicOffer: 3,
  // The lead board's numbers: a run on the map reads none of them (core run/map.ts).
  daysPerAct: 6,
  offDutyPerAct: 2,
  offDutyWhen: "afterLead",
  leadsOnDay2: 3,
  leadCap: 4,
  // The Rest's other half fixes one card a tier up (2.11).
  studyUpgrades: 1,
  hard: { leadLifespan: 0, eliteBossHp: 10000, elites: 1, firstEliteBy: 6, largestStepExtra: 0, waveEarlier: 0 },
};

/**
 * The chassis's fields at their off values (no spend limit, so no screen shows one); five cards a turn; a card's two
 * faces are tiers 0 and 1 (a fix), the starter at 0; each module's numbers and switches under `mech.<id>`, every key
 * stated so an override or a fork's arm reaches it by path (`tuning.mech.debt.offer`, bible/forks.json). `runWorth` is
 * left at 1: no person's run has been recorded to size it against.
 */
const tuning: SkateGameTuning = {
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
  // A cleared room brings in who comes next, so a test player counts them as foes there already.
  roomWaves: true,
  topTier: 1,
  starterTier: 0,
  // A Disarmed foe deals half (line/foes.ts `YANKED`, the only status that makes a hit smaller).
  shakenBps: 5000,
  mech: { line: LINE_TUNING, debt: DEBT_TUNING },
};

/**
 * The game's statuses on foes (synthesis 11.4), each a hit made harder: Dues, a Bailiff's doubling hit, the debt's
 * (content/keys.ts `STATUS`); and the line's for the foes whose words raise a hit, the
 * Lantern Men's, the Oathless's and the Crushers' cue (line/foes.ts `FOE_STATUSES`). Her own marks (sand, the mark,
 * grabbed, whistled, roped) and closing in are the line's state, not statuses. No status counts down (promise 38): each
 * is on until the module that set it takes it off.
 */
export const STATUSES: StatusTable = [DUES_STATUS, ...FOE_STATUSES];

const content: Content = {
  name: PACK_NAME,
  // The run's introduction: the story's opening scene as pictured screens (content/intro.ts; T7, LN282).
  intro: INTRO,
  economy,
  tuning,
  cards: indexById(CARDS),
  relics: indexById(RELICS),
  enemies: indexById([...ACTS.flatMap((a) => a.foes), ...bailiffDefs()]),
  cases: indexById(ACTS.flatMap((a) => a.fights)),
  // Those who speak in the map's scenes (content/map.ts).
  people: indexById(PEOPLE),
  leads: indexById(ACTS.flatMap((a) => a.leads)),
  flags: {},
  acts: [withSeams(ACTS[0].act), ...ACTS.slice(1).map((a) => withSeams(a.act))],
  starterDeck: STARTER.map(card),
  hardJunk: PEBBLE.id,
  // The zine's page (content/map.ts).
  map: MAP,
  // The run's first selection (LN545, 2026-12-19, built as given: "the first selection should have 3 random artifacts,
  // pick 1"; LN551): at the stash under the rail, after the first fight, three board parts drawn by the run's seed, one
  // taken or all left. The gods' first offer of two stands beside it (the debt's `hub` at Act 1's stash).
  firstChoice: { at: "firstFight", relics: FIRST_PARTS, drawRelics: 3 },
  // A part passed by is gone for the act, and no run opens on the last one's three.
  offersRelics: "fresh",
  // A day with one way on and nothing else goes straight on (core content.ts `oneWay`; `content.board-ways`).
  oneWay: "on",
  // Only a line marked as the zine's note is narration; Scuff's own words are drawn under her name.
  narration: "marked",
};

/**
 * The chassis's sentences in the game's words: Scuff, health, a lone foe with no number, coin and board parts. A fight
 * is won by clearing it, and a foe is landed on: a landing is how she deals anything. The Rest's two halves are a rest
 * and a fix; the Shop is Wheels's cart. Each status says what it adds to a hit.
 */
const words: Partial<Words> = {
  hero: "Scuff",
  health: "health",
  heroHealth: "health",
  foeNumbers: "twins",
  notesOnIntent: true,
  statusEnds: "ends",
  hits: "reached",
  ruleNumbers: false,
  goal: "one",
  beat: "land on",
  pass: "win",
  passed: "won",
  fightPassed: "Fight won",
  dayOffName: { rest: "Rest", study: "Fix", fence: "Shop" },
  dayOffAction: { rest: "rest", study: "fix a card", fence: "shop" },
  upgrade: { act: "fix", done: "fixed" },
  finishUpgrades: "done fixing",
  leaveShop: "leave the shop",
  money: "coin",
  relic: "part",
  exhaust: "Snap",
  junkRefused: "nothing plays it",
  hardJunk: "Hard puts it in your deck, and nothing takes it out.",
  statusCounts: Object.fromEntries(STATUSES.map((d) => [d.id, "adds" as const])),
  // T5 r3 (looker-screen S6): the stash said "Take one:" over the chassis's "Take a part, or leave them:", two headings.
  opening: "The stash under the rail.",
  // T5 r2 (looker-screen S9): a fight's closing line is Scuff's, and the log names her.
  toldBy: "hero",
  // T5 r2 (looker-screen S8): a seam's pictures are said by their lines, never by their art's key.
  pictureKeys: "unsaid",
  // T5 r7 finding 14: the forecast is a ride's (it counts the closing-in hit); "Incoming: 10, 8 after Block if you ride on".
  plainEnd: "if you ride on",
};

/** A module typed on its own state, as the engine holds every module: its state is JSON to the engine (core mechanic.ts). */
const held = (m: unknown): Mechanic => m as Mechanic;

/** The game on her own board: every other tuning of it is a board Wheels lends out (`deals/`). */
const AS_IT_IS: NamedTuning = { name: "as-it-is", title: "Your own board", about: "The run on your own board.", sets: {} };

/**
 * The game, as the manifest's `pack.export` names it: the pack, the chassis's goals and operations, the line and the debt.
 * It changes several times a day while somebody is in the middle of a run, so a run saved by any earlier build goes on
 * where this one can still show it (`anyBuild`; client/engine.tsx `migrateSave`).
 */
export const game: Game = { content, tunings: withDeals({ base: content, list: [AS_IT_IS] }, boards(content)), anyBuild: true, rules: { ...chassis, mechanics: { defining: held(line), risk: held(debt) } }, statuses: STATUSES, words, deckKinds: DECK_KINDS };
