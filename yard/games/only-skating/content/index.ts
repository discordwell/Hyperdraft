// The probe pack (stage T4, round 1; docs/yard/only-skating/mechanic/synthesis.md sections 8, 10 and 13.5, as the T4
// architect's plan builds it): the 31 card kinds of section 8 and a junk card of its own, the twelve board parts, the
// three acts of the story's page with the T3 simulation's foes, the zine's page each act is travelled on, and the two
// modules, `line` (defining) and `debt` (risk). It replaces the scaffold's stand-in. A3 writes the game's pool past
// these kinds and parts, A1 the run and its stops, A4 the acts. Every number of a card, a foe or a rule is a draft's.
//
// It imports the engine by path, not by package name: the game's folder is not a workspace package.

import type { ActDef, CardDef, Content, Economy, Game, IntroData, JunkCardDef, Mechanic, StatusTable, Words } from "../../../packages/core/src/index.ts";
import { cardId, indexById } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { DUES, DUES_STATUS, SIGN_HERE_DEF } from "../mechanics/debt/fight.ts";
import { debt } from "../mechanics/debt/index.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { CARD_DEFS } from "../mechanics/line/cards.ts";
import { STRONGBOX, STRONGBOX_STATUS } from "../mechanics/line/foes.ts";
import { line } from "../mechanics/line/index.ts";
import { LINE_TUNING } from "../mechanics/line/tuning.ts";
import type { SkateGameTuning } from "../mechanics/types.ts";
import { act1 } from "./act1.ts";
import { act2 } from "./act2.ts";
import { act3 } from "./act3.ts";
import { STARTER, STATUS, card, part } from "./keys.ts";
import { MAP, PEOPLE, SEAM_HEAL, SEAM_SCENES } from "./map.ts";
import { RELICS } from "./parts.ts";
import { story } from "../bible/story.ts";

/** The content's name. */
export const PACK_NAME = "only-skating-probe";

/**
 * The hard setting's junk (core `hardJunk`), added to the starter on Hard: the skater's oldest enemy, a stone under
 * the wheels. It does nothing and never leaves.
 */
export const PEBBLE: JunkCardDef = {
  type: "junk",
  id: cardId("pebble"),
  name: "Pebble",
  rarity: "special",
  leaves: "never",
  says: "A stone under your wheels. It does nothing, and it takes a place in your hand.",
};

/** The 31 kinds, the Oathless's Sign Here (dealt in their fight alone, at rarity "special", so no reward or shop deals it; the debt's), and the junk. */
const CARDS: readonly CardDef[] = [...CARD_DEFS, SIGN_HERE_DEF, PEBBLE];

/** The three acts of the probe: each act's foes, fights, leads and act (content/act1.ts to act3.ts). */
const ACTS = [act1(), act2(), act3()] as const;

/** An act with the cutscenes the story's seams play at its ends (content/map.ts `SEAM_SCENES`; B5.14-seam-shown). */
const withSeams = (a: ActDef): ActDef => ({ ...a, ...SEAM_SCENES[a.act] });

const economy: Economy = {
  // The simulation's (`sim7.py` RULES): 70 health, three energy, a hand of ten at most.
  maxHp: 70,
  startGold: 99,
  energy: 3,
  handCap: 10,
  playsPerTurn: { limit: 30, shownFrom: 20 },
  // Health carries from fight to fight: a Rest heals three tenths (the simulation's), and between acts what the story's
  // seams ask, full on Regular and nine tenths of what is missing on Hard (T5 fixer: the simulation's three quarters
  // left the starter dead in Act 2 on every run, finding 1; A6 sets the game's).
  healAfterCase: { regular: 0, hard: 0 },
  bossHealMissing: SEAM_HEAL,
  restHeal: 3000,
  // The simulation's purse: a plain fight 15 coin, a hard fight 30, a boss 60.
  gold: { normal: 15, elite: 30, boss: 60 },
  cardPrice: { common: 50, uncommon: 75, rare: 150 },
  relicPrice: { common: 150, uncommon: 250, rare: 300 },
  // The simulation's Shop took a card off her hands for 75.
  removal: { base: 75, step: 25 },
  // Story 6.2: Wheels's cart sells tricks and parts, and takes a trick off her hands.
  fence: { cards: 5, relics: 2, halfPrice: 0 },
  // The simulation's draws (`RARITY_W`: commons 60, uncommons 30, rares 10; a hard fight's and a boss's rares 20 more).
  offerOdds: { normal: { common: 6000, uncommon: 3000, rare: 1000 }, elite: { common: 4500, uncommon: 3000, rare: 2500 } },
  rarePity: { start: 0, perCommon: 0 },
  upgradedOfferByAct: [0, 0, 0],
  offerSize: 3,
  // LN325: a hard fight's part is one of two shown.
  eliteRelicOffer: 2,
  // The lead board's numbers: a run on the map reads none of them (core run/map.ts).
  daysPerAct: 6,
  offDutyPerAct: 2,
  offDutyWhen: "afterLead",
  leadsOnDay2: 3,
  leadCap: 4,
  // Section 6: the Rest's other half fixes one card a tier up.
  studyUpgrades: 1,
  hard: { leadLifespan: 0, eliteBossHp: 10000, elites: 1, firstEliteBy: 6, largestStepExtra: 0, waveEarlier: 0 },
};

/**
 * The chassis's fields at their off values (no spend limit, so no screen shows one); a card's two faces are tiers 0
 * and 1 (a fix), the starter at 0; Rattled takes half again and Slowed hits a quarter less (13.4); each module's
 * numbers and switches under `mech.<id>`, every key stated so an override or a fork's arm reaches it by path
 * (`tuning.mech.debt.offer`). `runWorth` is left at 1 (no person's run has been recorded to size it against).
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
  topTier: 1,
  starterTier: 0,
  exposedBps: 15000,
  shakenBps: 7500,
  mech: { line: LINE_TUNING, debt: DEBT_TUNING },
};

/**
 * The game's statuses on foes (13.4), each a behaviour from core's list under the game's id (keys.ts `STATUS`):
 * Rattled takes half again from the next landing that reaches it, and the line takes it off there; Slowed hits a
 * quarter less, through the foes' turn; closing in is the line's Ridden on every foe, its hits 2 more for each turn
 * the line has ridden, set and cleared by the line; and the Pay Wagon's strongbox (4.1), its hits 1 more for each 5 of
 * her coin it has taken, the line's (`STRONGBOX_STATUS`); and Dues, a foe's hit sized by what she owes (a Bailiff's
 * size, the Bailiffs' and the Oathless's party acts), the debt's (`DUES_STATUS`). Her own marks (Grabbed, Roped,
 * Whistled, Winded) are the modules'.
 */
export const STATUSES: StatusTable = [
  { id: STATUS.rattled, behaviour: "takesMore", ticks: "never", name: "Rattled", note: "Rattled: the next landing that reaches it deals half again." },
  { id: STATUS.slowed, behaviour: "dealsLess", ticks: "sideEnd", name: "Slowed", note: "Slowed: its hits are a quarter less this turn." },
  { id: STATUS.closing, behaviour: "hitBonus", ticks: "never", name: "Ridden", note: `Ridden: its hits are ${LINE_TUNING.closing} more for each turn your line has ridden.` },
  STRONGBOX_STATUS,
  DUES_STATUS,
];

/**
 * The run's introduction (core `IntroData`): the story's opening scenes, the zine and the call (7.1 `a1-intro`,
 * `a1-call`), said line by line before the first fight. T5 r2 (looker-first-timer 3): the run opened on "Boots on the
 * Stair, turn 1" and a first-timer met the gods' offer with no warning and learned the goal at the Act 2 close.
 */
const INTRO: IntroData = (() => {
  const name = (by: string): string => (by === "player" ? "Scuff" : (story.cast.find((c) => c.id === by)?.name ?? by));
  const lines = ["a1-intro", "a1-call"].flatMap((key) => {
    const s = story.scenes.find((x) => x.key === key);
    if (s === undefined) throw new Error(`content: the bible has no scene ${key}`);
    return (s.lines ?? []).filter((l) => l.text !== "").map((l) => (l.by === "narrator" ? l.text : `${name(l.by)}: “${l.text}”`));
  });
  return { who: "Scuff, a skater in a city at war", doing: "skating to the Deep End, the oldest pool there is, with the army, the brutes and the dark gods in the way", lines };
})();

const content: Content = {
  name: PACK_NAME,
  intro: INTRO,
  economy,
  tuning,
  cards: indexById(CARDS),
  relics: indexById(RELICS),
  enemies: indexById(ACTS.flatMap((a) => a.foes)),
  cases: indexById(ACTS.flatMap((a) => a.fights)),
  // Those who speak in the map's scenes (content/map.ts).
  people: indexById(PEOPLE),
  leads: indexById(ACTS.flatMap((a) => a.leads)),
  flags: {},
  acts: [withSeams(ACTS[0].act), withSeams(ACTS[1].act), withSeams(ACTS[2].act)],
  starterDeck: STARTER.map(card),
  hardJunk: PEBBLE.id,
  // The zine's page (content/map.ts).
  map: MAP,
  // The opening (story 6.4; mechanic synthesis 2.5): at the stash under the rail, after the first fight, two things
  // left by earlier skaters, one taken. The debt's offer stands beside it with the wrapped gift (its `hub`).
  firstChoice: { at: "firstFight", relics: [part("shrine_nose"), part("slate_grip_tape")] },
  // A day with one way on and nothing else goes straight on (core content.ts `oneWay`; `content.board-ways`).
  oneWay: "on",
  // Only a line marked as the zine's note is narration; Scuff's own words are drawn under her name.
  narration: "marked",
};

/**
 * The chassis's sentences in the game's words: Scuff, health, a lone foe with no number, coin and board parts. A fight
 * is won by clearing it, and the foes left standing are landed on: a landing is how she deals anything. The Rest's two
 * halves are a rest and a fix; the Shop is Wheels's cart. Rattled and Slowed are on or off; Ridden says what it adds.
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
  finishUpgrades: "leave without fixing a card",
  leaveShop: "leave the shop",
  money: "coin",
  relic: "part",
  junkRefused: "nothing plays it",
  hardJunk: "Hard puts it in your deck, and nothing takes it out.",
  statusCounts: { [STATUS.rattled]: "none", [STATUS.slowed]: "none", [STATUS.closing]: "adds", [STRONGBOX]: "adds", [DUES]: "adds" },
  // T5 r3 (looker-screen S6): the stash said "Take one:" over the chassis's "Take a part, or leave them:", two headings.
  opening: "The stash under the rail.",
  // T5 r2 (looker-screen S9): a fight's closing line is Scuff's, and the log names her.
  toldBy: "hero",
  // T5 r2 (looker-screen S8): a seam's pictures are said by their lines, never by their art's key.
  pictureKeys: "unsaid",
};

/** A module typed on its own state, as the engine holds every module: its state is JSON to the engine (core mechanic.ts). */
const held = (m: unknown): Mechanic => m as Mechanic;

/** The game, as the manifest's `pack.export` names it: the pack, the chassis's goals and operations, the line and the debt. */
export const game: Game = { content, rules: { ...rules, mechanics: { defining: held(line), risk: held(debt) } }, statuses: STATUSES, words };
