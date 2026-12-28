// The pack: the 53 card kinds of the probe (stage T4, round 2; docs/yard/beast/mechanic/synthesis.md 20.1, item 4) and
// the pool A3 wrote past them (LN246), the fifteen trophies and A3's, the simulation's eight things (16.1) and the three
// acts' rooms and things (content/act1, act2 and act3, joined in content/fights.ts and on the Site's plan in
// content/map.ts), and the two modules, `cage` (defining) and `dare` (risk). It replaces round 1's pen pack, which stays
// under the tag beast-v0.5 (LN186). Every number of a card, a thing or a rule here is a draft's; A6 tunes them.
//
// It imports the engine by path, not by package name: the game's folder is not a workspace package.

import { DECK_KINDS } from "./deck-kinds.ts";
import type { CardDef, Content, Economy, Game, JunkCardDef, Words } from "../../../packages/core/src/index.ts";
import { cardId, indexById, withDeals } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KIND_KEYS, STARTER, cardDefOf, kindId } from "../mechanics/cage/cards.ts";
import { cage } from "../mechanics/cage/index.ts";
import { KEPT_WHY } from "../mechanics/cage/kept-words.ts";
import { HAND_CAP } from "../mechanics/cage/kind.ts";
import { CAGE_TUNING } from "../mechanics/cage/tuning.ts";
import { dare } from "../mechanics/dare/index.ts";
import { DARE_TUNING } from "../mechanics/dare/tuning.ts";
import type { BeastTuning } from "../mechanics/types.ts";
import { ACT_DEFS, ACT_ENEMIES, CASES, FLAGS, LEADS } from "./fights.ts";
import { HARD_PUSH } from "./hard.ts";
import { INTRO } from "./intro.ts";
import { BAG, CORNERED, COUNTED, PREFIX, trophyId } from "./keys.ts";
import { PEOPLE, PLAN } from "./map.ts";
import { LOCKER_DRAWS, LOCKER_SURE, LOCKER_TEN, RELICS } from "./relics.ts";
import { STARSTRUCK_BPS, STATUSES } from "./statuses.ts";
import { ENEMIES } from "./things.ts";
import { beastTunings } from "../variants/index.ts";
import { DEALS } from "../deals/index.ts";

export { PREFIX };
// The rules' examples (A1; bible/rules.json): the text game plays one by `--example <id>`, test/rules.test.ts runs each.
export { examples } from "../examples/index.ts";

/**
 * The hard setting's junk (core `hardJunk`), added to the starter on Hard: a card that does nothing, the host's worst
 * moment, his video stuck. Its `says` is what it is for (LN161; ask T7-junk-words), and `words.hardJunk` below says it
 * in place of the chassis's lasting line. Round 1 named it Dead Air, which is an SCP Wiki entry's title (`titles.py
 * check` on docs/yard/beast/research; LN12 (2)).
 */
const BUFFERING: JunkCardDef = {
  type: "junk",
  id: cardId(`${PREFIX}buffering`),
  name: "Buffering",
  rarity: "special",
  leaves: "never",
  says: "Does nothing. Used up. Quiet.",
};

/** The cards that left the pool: nothing offers them, and a saved run that holds one keeps it and plays it. 2026-12-24: Got Your Nose!, Tug of War, Foot in the Door, Stampede, Traffic Jam, Hold It In, Just a Rehearsal and I'll Pay You to Get In came in the places of the first eight, in this order. The last four left as eight others got a rule of their own. */
const GONE: readonly KindKey[] = ["got_you", "lean_in_hard", "steel_bars", "mosh_pit", "packed_house", "quiet_set", "night_shift", "bet_cant", "shout_out", "check_locks", "gift_card", "bet_i_can"];

const CARDS: readonly CardDef[] = [...KIND_KEYS.map(cardDefOf), BUFFERING];

/** No top for a turn's plays. Core reads it as a number; a safe integer is never reached. */
const NO_TOP = Number.MAX_SAFE_INTEGER;

/** The Beast's health (synthesis 12.5: 70 in every act). */
const MAX_HP = 70;
const economy: Economy = {
  maxHp: MAX_HP,
  // Prize money is what a cell, a dare and a story's pockets pay (12.2): the chassis's prices and its purse at a fifth,
  // so a card costs about what three fights pay, as on the chassis (round 1's reading).
  startGold: 20,
  // A card costs nothing to play: its price is its Loud number (promise 2).
  energy: 0,
  // No card is played twice in a turn (`playedStaysOut`) but one a thing hands back (cage/foes/gold.ts), so a turn ends
  // by itself, and nothing counts its plays but a deal that sets how many (deals/enormous-trousers.ts).
  handCap: HAND_CAP,
  playsPerTurn: { limit: NO_TOP, shownFrom: NO_TOP },
  // Health carries from fight to fight (2.8): the plan's Rest rooms heal (12.6). The heal between acts is the bible's
  // seam heal (story section 8, `seams`: full on Regular, nine tenths on Hard; B5.14-seams "the player heals fully or
  // nearly"); A6 sets the share. It heals what is missing after an act's boss, before the next act's opening.
  healAfterCase: { regular: 0, hard: 0 },
  bossHealMissing: { regular: 10000, hard: 9000 },
  // A Rest room heals three tenths, as the simulation's rest before the boss (16.1).
  restHeal: 3000,
  // A plain fight's prize money is its cells' (promise 22: the square of each cell's head count, and no pay that reads
  // the turns or the days). A Hard fight and an act's boss pay their tier's prize money on top, at Spire's elite and
  // boss gold (25 to 35, 95 to 105) at the fifth its prices take here; the last act's boss wins the run and pays none.
  // 2026-12-20, LN540 and LN541 (the owner, every game: "Giving a flat 15 gold per fight and 30 for an elite fight is
  // kinda meh; we should be like spire and be a bit random"; a fight's gold is "more for an elite and more again for a
  // boss"). Before this, a Hard fight paid less than a plain one (greedy, 80 dev runs: Act 1's a median 2 against 4)
  // and a boss about a plain fight's (5). Since A5 each tier's pay is a range (core's `Gold`), each whole number in it as
  // likely, rolled once a fight: 5 to 7 and 19 to 21, Spire's at a fifth. Draft numbers: A6 tunes them.
  gold: { normal: 0, elite: { min: 5, max: 7 }, boss: { min: 19, max: 21 } },
  // Passing a card pays nothing (the owner, 2026-12-22, BRIEF 5.101: "Skip is already a meaningful choice in a normal
  // deck builder because adding a card that's kind of mid is a cost."). It paid for some hours that day; 5.95 is corrected.
  cardPrice: { common: 10, uncommon: 15, rare: 30 },
  relicPrice: { common: 30, uncommon: 50, rare: 60 },
  removal: { base: 15, step: 5 },
  // The machine sells cards and trophies and takes one off his hands (12.2: prize money). Two trophies a
  // visit (T5 r2, looker-rules finding 5: with none, prize money bought too little; LN81); three since A5, as Spire's
  // shop holds three relics (LN541, 2026-12-19).
  // 2026-12-19, LN538 and LN541 (the owner: "Shops should offer more cards in general; a problem with these games is that
  // the shop selection is artifacts (good) ... but the card selection is just the same 3 cards you'd get after a fight
  // but you're also paying money"; "doing everything spirelike when it comes to eco is fine"): beside the five a fight
  // could offer, a shelf of its own, two of the cards only the machine sells (mechanics/cage/pool/nan.ts), at a fifth over a
  // card's price as Spire's colourless shelf costs over its class cards (uncommon 18, rare 36). One of the five at half
  // price, as Spire's shop puts one card on sale (the same notes).
  // 2026-12-22 (the owner, BRIEF 5.103, that our games stop sharing one way of paying and selling; own.md): those
  // lie on trays, two things on each, bought whole or not at all: each trophy, and each of the machine's own two, with one
  // of the five beside it, never two cards of one kind of deck. The good thing comes with a card that takes room in the bag.
  // 2026-12-22 (a first-time player, whom the shop put out on the map with 5 left and his second tray unseen): nothing
  // ends the visit but LEAVE (core `FenceDef.stays`).
  fence: { cards: 5, relics: 3, halfPrice: 1, secondShelf: { cards: 2, price: { markup: 2000 } }, trays: { kinds: Object.fromEntries(DECK_KINDS.flatMap((k) => k.cards.map((c) => [c, k.id]))) }, stays: "open" },
  // A3 r1 (synthesis 12.4, draft-1 10): a fight offers 55, 38 and 7 in a hundred (common, uncommon, rare) and a Hard room
  // 35, 45 and 20, for a pool of 35, 53 and 30 that A3 took past the probe's 49 (LN247; LN364 read the probe's odds of 60,
  // 35 and 5 at 61, 36 and 16 percent of runs showing a given one). A boss offers rares only (B5.14-rarity-boss): core
  // draws a boss's reward from its "rare" slots.
  offerOdds: { normal: { common: 5500, uncommon: 3800, rare: 700 }, elite: { common: 3500, uncommon: 4500, rare: 2000 } },
  // The rare pity (B5.14-rarity-boss, synthesis 12.4): a point more of a rare for each common offered, from the odds as
  // stated, back to them when a rare is offered. The reference starts its pity five points under its odds; this pool's
  // 7 is the synthesis's fight rate, so the pity starts at it.
  rarePity: { start: 0, perCommon: 100 },
  upgradedOfferByAct: [0, 0, 0],
  offerSize: 3,
  // A Hard fight pays a trophy among its reward (12.6): a choice of two, as the chassis's elite.
  eliteRelicOffer: 2,
  // 2026-12-22: a trophy left comes again only when the others are too few.
  leftLast: true,
  // The lead board's numbers: a run on the plan reads none of them (core run/map.ts).
  daysPerAct: 12,
  offDutyPerAct: 0,
  offDutyWhen: "afterLead",
  leadsOnDay2: 3,
  leadCap: 4,
  // Ruth reads three cards their pages at a Rest room (story 6.4; 12.3). T5 r9 (looker-rules finding 5; LN319, LN77): at
  // one, the strongest player read on 4 of 352 days off, for on Hard nothing heals between fights and a rest's three
  // tenths beat one better face at every health; forced to read, it won 32.5 points fewer runs. At three it reads on
  // 40 of 354, when its health can spare it, and wins +2.5 [+0.7, +4.3] points more runs than at one (at two, 24 and
  // +1.0 [-0.2, +2.2]): a choice with two answers.
  studyUpgrades: 3,
  hard: { leadLifespan: 0, eliteBossHp: 11000, elites: 1, firstEliteBy: 6, largestStepExtra: 0, waveEarlier: 0 },
};

/**
 * The chassis's fields at their off values (no spend limit, so no screen shows one); a card's better face is tier 1
 * and the starter starts at 0; a played card stays out of a shuffle until the turn ends (2.2); Starstruck's hit keeps
 * three quarters (8.5, core's deals-less factor); each module's numbers and switches under `mech.<id>`, every key stated
 * so an override or a fork's arm reaches it by path (`tuning.mech.cage.doorPrice`). `runWorth` is left at 1: the cage's
 * run resource is the cells' prize money, and no person's run of the cage has been recorded to size it against (X4
 * contract, "How it is sized").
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
  shakenBps: STARSTRUCK_BPS,
  mech: { cage: { ...CAGE_TUNING, hardPush: HARD_PUSH }, dare: DARE_TUNING },
};

const content: Content = {
  name: "beast-probe",
  economy,
  tuning,
  cards: indexById(CARDS),
  notOffered: GONE.map(kindId),
  relics: indexById(RELICS),
  // The probe's eight (content/things.ts), which Act 1 and the measured fights keep, and each act's own kinds.
  enemies: indexById([...ENEMIES, ...ACT_ENEMIES]),
  // Every room of the three acts (content/fights.ts), each its own act's.
  cases: indexById(CASES),
  // Those the acts show or give a line who are never in a fight: Ruth, Gus, the Director, the Porter and the rest.
  people: indexById(PEOPLE),
  leads: indexById(LEADS),
  flags: indexById(FLAGS),
  // The Deep Cells, the Offices and the Yard (story 7), each with its seams: Act 1's closing, Act 2's opening and
  // closing, Act 3's opening and the game's ending (B5.14-seams).
  acts: ACT_DEFS,
  starterDeck: STARTER.map(kindId),
  hardJunk: BUFFERING.id,
  map: PLAN,
  // The low-security storeroom (8.4; LN125; 2026-12-23): three lockers standing open after the first fight's own rewards,
  // a thing in each, one to take or none. Nobody is there and no scene plays. A3 r2 (LN340, LN364): three
  // of the ten, drawn by the run's key (core `FirstChoice.drawRelics`), so no run counts on a given one.
  // One of the three always does something for the starting deck (2026-12-22).
  firstChoice: { at: "firstFight", relics: LOCKER_TEN.map(trophyId), drawRelics: LOCKER_DRAWS, sureRelics: LOCKER_SURE.map(trophyId) },
  // The run's introduction, the story's first two scenes, printed by the text game before the first screen (T5 r8,
  // looker-screen S2; ask T5-text-intro: a game whose intro lived only in its client moves it into its pack).
  intro: INTRO,
  // The Beast's lines in a scene are his words, under his name, as the intro and the rooms draw them; no line of the
  // plan's scenes is narration (T5 r9, looker-screen S3, looker-first-timer F6: "Ruth! You came back." read as hers).
  narration: "marked",
};

/**
 * The chassis's sentences in the game's words (synthesis 2, 12.3; story 6.4): a thing's health is the nerve it has
 * left, a fight is won by caging the last thing standing, a caught thing is shut in, and a thing that holds a prize
 * loses its next move. A lone thing is named without a number. The plan's Rest, Read and Shop rooms name the chassis's
 * three acts between fights. The Beast's own is health (`heroHealth`; ask T4-hero-health).
 */
const words: Partial<Words> = {
  hero: "the Beast",
  pass: "win",
  passed: "won",
  // Clearing the room is the one way a fight is won (2.8): no second way to name apart from it.
  fightPassed: "Fight won",
  ruleNumbers: false,
  // A thing's row says "Fright left to break 0/14" (T5 r2, S6 and L6: as "nerve 0/14" the row counted the other way from the
  // Fright on it). As asked, 2026-12-23: what fills on a thing is its Fright, and no other word is said for it.
  health: "Fright left to break",
  heroHealth: "health",
  caged: "is shut in",
  beat: "cage",
  hesitates: "loses its next move",
  foeNumbers: "twins",
  // Cornered and the count are named by an intent before the screen has a note for them.
  notesOnIntent: true,
  // Under One More Crisp alone: in every other run Buffering is played as any card is.
  junkRefused: "it came up, so you can play no more cards this turn",
  dayOffName: { rest: "Rest", study: "Read", fence: "Shop" },
  // T5 r7, looker-first-timer F8: "read" beside "rest" did not say it makes a card better, as the map's stop says.
  // A3 r1 fixer: no count here, for Reading Glasses makes it four; the map's stop says how many (core map.ts doesSays).
  dayOffAction: { rest: "rest", study: "read: make cards better", fence: "shop" },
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
  // A4 r3 (the integrator, 2026-12-21; LN704, LN719): a thing breaking out spends its hit on the bars first, a bar a
  // point, so the log says that share as the bars' (cage/index.ts `beforeBlock`).
  takenBeforeBlock: "into the bars",
  statusEnds: "ends",
  // LN161 (ask T5-clear-line): a fight is won only by clearing the room, so its goal is one line at every tier.
  goal: "one",
  // LN161 (ask T7-junk-words): the hard setting's junk says it stays; that Hard puts it in, the new-run page says (client/hard.ts).
  // "In your deck": a reader took it to stay in the hand (2026-12-25).
  hardJunk: "It stays in your deck for good.",
  // LN229 (asks T5-status-count, T7-shaken-count): Cornered and the count are what they add. A3 r1 (synthesis 3, B6):
  // Starstruck stacks, read by Meet and Greet and counted by One More Thing, so its count is said as the chassis
  // says a count.
  statusCounts: { [CORNERED]: "adds", [COUNTED]: "adds", [BAG]: "adds" },
  // LN229 (ask T7-health-forms): what a thing loses to a scare, where its row's label is "Fright left to break".
  healthLost: "Fright to break",
  // T5 r5 triage F10: a burst lets a thing out at half its nerve, which read "D-Class 1 mends 4, to 4." as healing.
  foeRecovers: "gets back",
  // Promise 14 (T5 r5, LN255): the shop never takes the last of each kept card, and its page says why.
  keptWhy: `one of each stays in every deck. ${Object.values(KEPT_WHY).join(" ").replace(/\.$/, "")}`,
  // LN229 (ask T7-unknown-ahead): an Unknown room is one hand long or a fight (content/map.ts `PLAN.some`).
  unknownHolds: "one hand to win something with, or a fight",
  unknownUntil: "until you come to the stop before",
  // LN125: what the run's first choice (`firstChoice`) is called in the text game and the wiki; the page draws the room.
  opening: "Low security storeroom: take one",
  // 2026-12-13, beast LN356 (maintainer): "the words state exhaust 'Used up'": the pile line says it as every card does
  // (T5 r8, looker-rules 10, looker-screen S7, looker-first-timer F4; ask T5-used-up-pile, answered by Words.exhaust).
  exhaust: "Used up",
  standingPile: "In the box",
  // Where the turn can end two ways (a short cage: hold the door, or let it burst), the forecast holds for the burst, and
  // Incoming says so (T5 r9, looker-screen S1; ask T4-incoming-hold, the text's half answered by Words.plainEnd).
  plainEnd: "if you let the cage burst",
};

/**
 * The game, as the manifest's `pack.export` names it: the pack, the chassis's goals and operations, the cage and the
 * dare, the variants (variants/: as decided) and the deals (deals/).
 */
export const game: Game = {
  content,
  // A run saved on an earlier build goes on (client/engine.tsx `goesOn`): the game changes several times a day.
  anyBuild: true,
  rules: { ...rules, mechanics: { defining: cage, risk: dare } },
  // A run lost in Act 3 on Hard lays a contract out too, one more each time (the coordinator, 2026-12-23).
  tunings: withDeals(beastTunings(content), DEALS, { lostIn: 3 }),
  statuses: STATUSES,
  words,
  deckKinds: DECK_KINDS,
};
