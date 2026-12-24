// Delve's pack: the pool A3 wrote (content/pool/, content/keepsakes/), every act's foes and fights as A4 wrote them
// (act1/, act2/, act3/, joined in foes.ts, fights.ts, acts.ts and map.ts), travelled on the run's map (map.ts), and the
// two modules, `course` (defining) and `noise` (risk). Every number of a card, a foe or a tier here is a draft's.
//
// It imports the engine by path, not by package name: the game's folder is not a workspace package.

import { DECK_KINDS } from "./deck-kinds.ts";
import type { CardDef, Content, Economy, Game, JunkCardDef } from "../../../packages/core/src/index.ts";
import { cardId, indexById, withDeals } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { course } from "../mechanics/course/index.ts";
// The forecast a text game prints before a row is worked (T5 r3, LN32 (4)): the session reads it from the pack.
export { forecastWork } from "../mechanics/course/forecast.ts";
// The examples (A1): the text game plays one by `--example <id>` (protocol/bin/play.ts reads the pack's `examples`).
export { examples } from "../examples/index.ts";
import { KINDS, STARTER, cardDefOf, kindId } from "../mechanics/course/kinds.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import { DRAW_PER_FOUND } from "../mechanics/course/index.ts";
import { noise } from "../mechanics/noise/index.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import type { DelveTuning } from "../mechanics/types.ts";
import { delveTunings } from "../variants/index.ts";
import { DEALS } from "../deals/index.ts";
import { ACT_ONE } from "./act1/index.ts";
import { ACTS, LEADS } from "./acts.ts";
import { CASES } from "./fights.ts";
import { ENEMIES, WOKEN_ON_HARD } from "./foes.ts";
import { HARD } from "./hard.ts";
import { KIT_FLAGS } from "./kit.ts";
import { MAP } from "./map.ts";
import { OPENING, OPENING_DRAW, PARTNERS } from "./seeds.ts";
import { STATUSES } from "./statuses.ts";
import { KEEPSAKES } from "./keepsakes/index.ts";
import { words } from "./words.ts";

/** Every key of the pack's content tables starts with this. */
export const PREFIX = "delve_";

/** No top: the hand's and a turn's plays' (caps 2 and 9). Core reads both as numbers; a safe integer is never reached. */
const NO_TOP = Number.MAX_SAFE_INTEGER;

/** Rule 135's junk, added to the starter on Hard. It has no course data, so the course never lays it. */
const RUBBLE: JunkCardDef = { type: "junk", id: cardId(`${PREFIX}rubble`), name: "Rubble", rarity: "special", leaves: "never" };

const CARDS: readonly CardDef[] = [...(Object.keys(KINDS) as KindKey[]).map(cardDefOf), RUBBLE];

/** Wren's health: the meadow's in the simulation (sim.ts `PLACES`). */
const MAX_HP = 70;

/**
 * What a won fight gives back on Hard, act by act; Regular gives a quarter of her health in every act. 2026-12-23: it was
 * 12 in each. The measuring player came to every boss whole, so what a room of Acts 2 and 3 cost it was nothing by the
 * next door. With less given back a hard room is paid for on the way on. Later that day 6 in each: a stranger's run was whole
 * again after every win of Act 1 at 12, "so Sleep at the rest was useless", and nothing was at stake.
 */
const HARD_HEALS = { 1: 6, 2: 6, 3: 6 } as const;
const REGULAR_HEALS = Math.round(MAX_HP / 4);

/**
 * What a beaten boss gives back on Hard of the health she has lost, by the act it opens; Regular gives back all of it. Half
 * of it into Act 3, 2026-12-24, as asked: "today nearly everything, on Hard from now on only a part of what she has lost",
 * and "one plain rule". With nine tenths the strongest began Act 3 at 66 of 70 whatever Act 2 had cost them; with half, those
 * it had hurt begin at about 52, and nobody of the recorded runs under 35. Into Act 2 it is as it was, as asked.
 */
const HARD_BOSS_HEALS = { 2: 9000, 3: 5000 } as const;

const economy: Economy = {
  maxHp: MAX_HP,
  startGold: 99,
  // Width is a card's only cost (promise 2): no energy.
  energy: 0,
  // A3 r1, caps 2 and 9 (the synthesis 2; B5.24-routes: a scaler's fix is a count the player arranges, never a cap): the
  // hand has no top, and nothing limits the plays a turn. The loop finder (`pnpm sim:loops`) answers a true infinite, the
  // one thing a cap may.
  handCap: NO_TOP,
  playsPerTurn: { limit: NO_TOP, shownFrom: NO_TOP },
  // A quarter of Wren's health between fights, rounded as the simulation's acts in order heal (sim.ts `playAct`); each
  // act opens whole. Acts 2 and 3 state their own (`acts` below).
  healAfterCase: { regular: REGULAR_HEALS, hard: HARD_HEALS[1] },
  // Between acts (B5.14-seams: "the player heals fully or nearly"): all the health missing on Regular, nine tenths of it
  // on Hard, as the story's seams say (bible/story.ts `seams`). A4 r1 (the integrator, 2026-12-18): Hard was 7500, under
  // the story's 0.9. Act 3 states its own (`acts` below).
  bossHealMissing: { regular: 10000, hard: HARD_BOSS_HEALS[2] },
  restHeal: 3000,
  // LN540, LN541 (the owner, 2026-12-19: a fight's gold "varies a little within a range, more for an elite and more again
  // for a boss, as in Slay the Spire"): Spire's own ranges (docs/yard/research/spire-economy.md, its Gold page), each
  // rolled once as the fight closes (core rewards.ts `rollGold`). Was 15, 30 and 100 flat, the middle of each. The last
  // act's boss pays nothing, as Spire's Act 3 boss gives nothing: it wins the run (rule 102).
  gold: { normal: { min: 10, max: 20 }, elite: { min: 25, max: 35 }, boss: { min: 95, max: 105 } },
  // Passing a card pays nothing (the owner, 2026-12-22, BRIEF 5.101: "Skip is already a meaningful choice in a normal
  // deck builder because adding a card that's kind of mid is a cost."). It paid for some hours that day; 5.95 is corrected.
  cardPrice: { common: 50, uncommon: 75, rare: 150 },
  relicPrice: { common: 150, uncommon: 250, rare: 300 },
  removal: { base: 75, step: 25 },
  // The offers' draft (A3 r1; the synthesis 6, which content/pool/skeleton.ts `RUN_POOL.offers` holds and
  // test/pool/rules.test.ts holds these to; draft numbers). Her own two keepsakes are among hers (core fence.ts draws
  // common to rare and "fence").
  // LN538, LN541 (the owner, 2026-12-19: "Shops should offer more cards ... the card selection is just the same 3 cards
  // you'd get after a fight"; "doing everything spirelike when it comes to eco is fine"): Spire's shop
  // (docs/yard/research/spire-economy.md, its Shop page): five cards drawn as a fight's are, one of them at half price;
  // two of her own that no fight offers (content/pool/trader.ts), a fifth dearer, as Spire's colourless cards are; and
  // three keepsakes. Was three cards, two keepsakes and no half price. Her prices stood in Spire's proportions already
  // and are as they were: cards 50, 75 and 150, keepsakes 150, 250 and 300, the removal 75 rising by 25.
  // ADDENDUM-15 item 3 (2026-12-20; the coordinator after the Mac's browser check of the hosted b5251c643: "let it stay
  // open until the player leaves"): her shop stays open after the last thing the gold reaches is bought, until Leave is
  // pressed (core `FenceDef.stays`). It closed by itself, on the map's rule that a page with one way on goes on.
  // 2026-12-22 (BRIEF 5.103, own.md: this game's own way of selling): the trader's stall trades. A card of Wren's pays for one of hers
  // of the same rarity, and it comes in the metal of the card given, so a raise is never lost by a trade and never got by
  // one. A card of the first pack is worth less than a common: it pays for one with gold on top, as much as she takes to
  // put a first card out (`removal.base`), so at her stall a card of the pack goes out for 75 or goes in for a common for
  // 75. Four to trade for, was five to buy: nothing but a card of Wren's holds a player back from them. Her own two cards
  // and her keepsakes are for gold, as they were, and so is taking a card out: without it only a rest makes a deck smaller.
  fence: { cards: 4, relics: 3, halfPrice: 0, secondShelf: { cards: 2, price: { markup: 2000 } }, stays: "open", trade: { starter: 75 } },
  // A plain fight's offer leans common, a harder fight's uncommon with a rare one time in five; a boss's offer is rares
  // alone (core rewards.ts `offerSlots`: a boss's slots are "rare").
  offerOdds: { normal: { common: 5500, uncommon: 3700, rare: 800 }, elite: { common: 3000, uncommon: 5000, rare: 2000 } },
  // 2026-12-12, B5.14-rarity-boss (the owner's row: "A boss offers only rare cards, and the chance of a rare rises until
  // one is seen"): each common shown adds a point to the next card's chance of a rare, and a rare shown sets it back to
  // the start (core rewards.ts `rollOffer`, rule 124).
  rarePity: { start: 0, perCommon: 100 },
  // From the second act an offer's card may come a tier up: a quarter of them in the second act, half in the third.
  // A4 r2: `offerTierByAct` below takes its place; core rewards.ts `offerTier` reads this only where that is absent.
  upgradedOfferByAct: [0, 2500, 5000],
  // A4 r2 (2026-12-18; LN439, LN440, LN461; the owner on Hard: an upgradeable card offered late arrives near the tier the
  // deck has reached): LN440's split built as given, "Of the upgradeable cards offered, half arrive at the current tier
  // and half one tier below, so that Act 3's offers are tier 3 or tier 4". The current tier is the act's seam metal
  // (course tuning `seamMetal`: bluesilver, lake-iron, roots-metal, tiers 2, 3 and 4), what the forge raises a card to
  // there. Every card a reward or the Trader offers is one the forge raises, rares among them.
  // Moved on measurement (A4 r2, 2026-12-18; LN461, LN438, run/changes.tsv): Act 1's share one below 5000 -> 10000, so an
  // Act 1 offer is the starter's stone, as before; Acts 2 and 3 stay as given. As given, the Act 1 offers at bluesilver
  // cut the opening's losses from 67 to 53 of 200 Hard runs (the reference player, dev seeds, the same seeds), against
  // LN438's tricky opening; LN439 is about late offers, and in Act 1 the deck stands at stone until its first forge.
  offerTierByAct: { tier: [COURSE_TUNING.seamMetal[0]!, COURSE_TUNING.seamMetal[1]!, COURSE_TUNING.seamMetal[2]!], below: [10000, 5000, 5000] },
  // Three cards an offer; Pack Saddle adds one (core economy.ts `offerSize`, a keepsake's economy modifier).
  offerSize: 3,
  // A harder fight offers two keepsakes (common to rare) beside its card, and one of them is taken. One until 2026-12-23: of
  // 58 offered in the runs played by then, 58 were taken.
  eliteRelicOffer: 2,
  // 2026-12-22 (a first-time player, whom the second boss offered the Mason's Ladder he had passed over at the first): a
  // keepsake left comes again only when the others are too few.
  leftLast: true,
  // The lead board's parts, which a run on the map does not read: the map's rows set an act's length (map.ts).
  daysPerAct: 6,
  // No day off: the house's rest, bench and trader are stops of the map (map.ts), and the forge is the only raise (4.2;
  // the course's hub).
  offDutyPerAct: 0,
  offDutyWhen: "afterLead",
  leadsOnDay2: 3,
  leadCap: 4,
  studyUpgrades: 0,
  hard: HARD,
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
  // A3 r2 (the critics B3 and R6; L122, ask A3-tick-credit): each Cracks tick is credited to the cards that put its stacks
  // on, so the quarry's damage is its cards' own in every measure that reads damage by card.
  tickCredit: "stacks",
  // A4 r1 (the integrator, 2026-12-18; ask T3-wave-leaf, harness HU-b): the acts bring many fights' second waves in as
  // the room is cleared (rule 180), so the players price a wave still to come as foes already in the room. Unstated,
  // felling the last foe read as a loss to the leaf, and on Crawlers (run seed 1000773, Hard) the strongest player and
  // one five times as wide both held a last crawler at 10 health for 100 turns (fights.every-fight-ends).
  roomWaves: true,
  // 2026-12-12, B12 (the synthesis 3, the distinct-reward draw; LN77: "the game holds a means that lessens what a
  // larger deck costs"): one card more each turn for every four different found cards in the deck as the fight opens,
  // the first morning's included (course/index.ts `foundDraw`). The pack's own switch over the course's default of 0.
  mech: { course: { ...COURSE_TUNING, drawPerFound: DRAW_PER_FOUND }, noise: { ...NOISE_TUNING, hardHp: WOKEN_ON_HARD } },
};

/**
 * Cards no run is offered any more (2026-12-24). Whoever holds one keeps it, and it plays as ever. The first three left for
 * One Last Job, Elbow Grease and Both Hands; the others were another card with another number.
 */
const LEFT = ([
  "findgrain", "luckyfind", "breakguard", "eyes", "spalling", "penin", "guide", "hail", "pail", "wind", "raisecourse",
  // As asked, 2026-12-24: each paid more ore for every turn a won fight was drawn out.
  "cart", "shake",
] as const).map(kindId);

/** Cards that are built and offered nowhere yet (2026-12-24): each asks something the row does not ask, and waits to be played. */
const WAITING = (["isthatall", "putback", "bridge", "runaway", "bone", "downstairs"] as const).map(kindId);

const content: Content = {
  name: "delve-probe",
  economy,
  tuning,
  cards: indexById(CARDS),
  notOffered: [...LEFT, ...WAITING],
  // A3 r1: the pool's keepsakes (content/keepsakes/, P-keepsakes), wired by the contract seat.
  relics: indexById(KEEPSAKES),
  enemies: indexById(ENEMIES),
  cases: indexById(CASES),
  // Nobody stands by in a fight: every figure in its picture is in it.
  people: {},
  leads: indexById(LEADS),
  flags: indexById(KIT_FLAGS),
  acts: [ACTS[0], { ...ACTS[1], healAfterCase: { regular: REGULAR_HEALS, hard: HARD_HEALS[2] } }, { ...ACTS[2], healAfterCase: { regular: REGULAR_HEALS, hard: HARD_HEALS[3] }, healsIn: { regular: 10000, hard: HARD_BOSS_HEALS[3] } }],
  starterDeck: STARTER.map(kindId),
  hardJunk: RUBBLE.id,
  // The course's rule light.order (LN53; LN67, 2026-12-10; promise 27): the dark hides a foe's next move, never the
  // order of its moves, so the text game lists each foe's moves in order.
  movesShown: true,
  // LN94 (2026-12-11, the maintainer; ask T5-moves-first-turn): a foe whose moves repeat opens on the first of them
  // (light.order), so before it has moved the text game marks that first move as its next, though its intent is unread.
  // Core's member is harness unit HR's: the lane holds it once it takes the trunk at the gate.
  firstMoveShown: true,
  // A4 r1 (the integrator, 2026-12-18; ask A3-arrivals-long, LN30: "the two boss fights ran on after the boss fell"): a
  // boss's fight ends with him: what the noise woke and whom he called flee as he falls (core `settle`).
  bossFallEnds: true,
  // The run on its map (A1; mechanic synthesis 12.1; LN28, LN46): each act a layer dug down from the house, in place of
  // the lead board.
  map: MAP,
  // LN122 (2026-12-12, the maintainer): "The run opens on the first morning as the chassis's own first choice". A3 r2
  // (LN362, LN334): three of the six roads' scalers, drawn by the run's key (content/seeds.ts `OPENING`; promise 31).
  // 2026-12-22 (BRIEF 5.95): each with a card that feeds it (`PARTNERS`).
  firstChoice: {
    at: "start",
    cards: OPENING.map(kindId),
    draw: OPENING_DRAW,
    partners: Object.fromEntries((Object.keys(PARTNERS) as KindKey[]).map((k) => [kindId(k), PARTNERS[k]!.map((p) => ({ card: kindId(p.card), says: p.says }))])),
  },
  // LN227 (asks G2-narrated-line, G2-piece-narrated): only a line marked narrated is the narrator's, so Wren's own words
  // keep her name. Every act's fight openings mark the narrator's lines (act1/index.ts, act2/fights.ts, act3/fights.ts).
  narration: "marked",
};

/**
 * The game, as the manifest's `pack.export` names it: the pack, the chassis's goals and operations, delve's two modules,
 * its variants (variants/: as decided, and each fork T5 kept open) and its deals (deals/).
 */
export const game: Game = {
  content,
  rules: { ...rules, mechanics: { defining: course, risk: noise } },
  // A run lost in Act 3 on Hard lays a wager out too, one more each time (the coordinator, 2026-12-23).
  tunings: withDeals(delveTunings(content), DEALS, { lostIn: 3 }),
  statuses: STATUSES,
  words,
  deckKinds: DECK_KINDS,
};
