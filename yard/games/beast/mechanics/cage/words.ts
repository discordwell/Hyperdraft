// The cage's words (synthesis 2.9, 4, 13.1): every card's text at each tier, the rules as a player reads them, the
// end-turn control's names, the narration's lines, the view a screen draws and the run line. Owned by the T4 unit
// "words": the signatures are the architect's.
//
// A card says what it does in the words its face holds (B5.21-card-words; `content.card-words` reads every card at every
// tier against `cards.words` in yard/harness/targets.ts), its Loud last as "Loud N." or "Quiet.", "Used up." where it
// is. A scaler's words say its count as `plan.scalesSaid` gives it, at every tier, and no other card's words do
// (`mechanic.scales-said`). Two cards whose first sentences match (numbers read as #) and that differ in staying or
// leaving read as one card: a used-up card or a power opens with a sentence of its own (`page.look-alike`; the dare
// cards open with their dare, Scaffolding with its rule). New player-visible words are checked against the research's
// lists (docs/yard/beast/research: `belongs.py check`, `entries.py check`, `titles.py check`; LN12).
//
// A card's words are read from its face, operation by operation (engine.text-from-data): the cage's own words from the
// clause table here, core's `block` and `topdeck` in core's own words, and another module's word (the dare's bet) in
// that module's words (its `cardOp.text`). Nothing on a card is written beside its data.
//
// This file reads the fight through the rules (rules.ts), the port (port.ts) and the data (data.ts), and never through
// index.ts: index.ts reads `CAGE_RULES` as it loads, so a cycle through it would read the list before it is made.

import type { ActionId, Amount, CardDef, CardFace, CardNow, CardUid, EncSim, EnemyDef, EnemyId, EnemyUid, Game, Json, MechEvent, MechRule, Op, TextCtx, Words } from "../../../../packages/core/src/index.ts";
import { blockWord, faceNow, faceOf, fightOffer, intentHidden, mechCardOpNow, quantity, sentence, wordsOf, enemyDef } from "../../../../packages/core/src/index.ts";
import type { BuiltTrophyKey, CagePort, CageState, CageTuning, DoorPayload, FoeState, IdleWhy, MadeCard, PoolCardEv, RuleCtx, ThingClass, ThingView, CageEnemyEv } from "../types.ts";
import type { Trophies, TrophyKey } from "../types.ts";
import { AIMED_EVS, CAGE, IDLE_WHY, LOUD_BY, TROPHY_KEYS, key } from "../types.ts";
import { trophyId } from "../../content/keys.ts";
import { PLAIN, TROPHIES, TROPHY_NUMBERS } from "../../content/relics.ts";
import { UNLOCKED_SAYS } from "../../content/act3/script.ts";
import type { ScriptLine } from "../../content/act3/script.ts";
import { story } from "../../bible/story.ts";
import { usedTimes } from "./ops/giveaway.ts";
import { cageOps, caseDataOf, keyStepIn, queueOf, ruleCtx, trophiesOf } from "./data.ts";
import { atTheDoor } from "./foes/forecast.ts";
import type { Behind } from "./foes/words.ts";
import { asksText } from "./foes/words.ts";
import { inTheGap } from "./foes/moth.ts";
import { behindOf } from "./foes/scp_106.ts";
import { snapOf } from "./foes/scp_173.ts";
import type { BarsAsked } from "./foes/foe.ts";
import { askOf, asksNothingIn, barsOf, foeCounts, foeKeeps, foeKnows, foeMisses, foeShoots, foeShutsAim, foesCount, foesOutside, foeStays, saysOf, saysNow } from "./foes/index.ts";
import { nextHand } from "./box.ts";
import { asleepIn, betterNow, comesNext, drawsNothing, firstBlockIsQuiet, goneOncePlayed, holdsOne, holdsWholeDeck, keepsSleepers, pairsOff } from "./deals.ts";
import { madeCard, madeOf, madeSeen } from "./made.ts";
import { cardDefOf, kindId } from "./cards.ts";
import { DRAWING } from "./kind.ts";
import { familyOf, poolCounts, poolLine, poolShown } from "./ops/index.ts";
import { PRIZE_DOES } from "./ops/aims.ts";
import { ajarNow, boutNow, doorBars, footIn, footNow } from "./ops/build.ts";
import { halvedNow, softNow, stoppedNow } from "./ops/clean.ts";
import { stillNow } from "./ops/dread.ts";
import { cameWith } from "./house.ts";
import { guestTitle, stampedeNow } from "./ops/crowd.ts";
import { creepedNow } from "./ops/dread.ts";
import { jitteryTitle, riledOn } from "./ops/marks.ts";
import { GIVES_HYPE, onCameraNow } from "./ops/show.ts";
import { fewerNext, keptPays } from "./ops/turn.ts";
import type { AmountNow, ClauseAt } from "./now.ts";
import { isLetIn } from "./let-in.ts";
import { isOffAir, nameShown } from "./off-air.ts";
import { landsNow, onCopy } from "./lands.ts";
import { FRIGHTENS, countsNow } from "./now.ts";
import { cagePort, comingBlows, comingLater, dryPort, windsUp, woundNow } from "./port.ts";
import { plainSaid } from "./plain.ts";
import { ringTip } from "./ring.ts";
import { freeCards } from "./bag.ts";
import { FREE_CARDS, bagRule } from "./bag-words.ts";
import { BEAST_MODE, BEAST_MODE_SAYS } from "./beast-mode.ts";
import type { StepView } from "./steps.ts";
import type { GateView } from "./gate.ts";
import type { NoHouse } from "./house.ts";
import type { AtDoor, OneHandView, OneMore, RungView } from "./one-hand.ts";
import { walksOn } from "./one-hand.ts";
import type { HoldRefused } from "./rules.ts";
import { NOBODY_TO_SHUT, handAtDoor, barsLeftBy, barsLeftStanding, brokenOpen, cagePush, chainNext, countsAlone, frightOf, halvedBy, holdPrice, holdRefused, hypeHeld, inCage, loose, panicIn, pickCalm, pickLock, pickRunners, pullAs, onceIn, pushOf, pairOf, pairsIn, short, shutsOn, slipping, spareShare, spookedOn, wornOut, kitOf, caged, headsOf, besideBars, besideOf } from "./rules.ts";
import type { CagePays } from "./pays.ts";
import { fullestCell, offerGrows, paysOf } from "./pays.ts";
import { isCalled, sits, sitsDown, sitsHeads } from "./videos.ts";
import { CAGE_POOL, CAGE_TUNING, CRISP, STORAGE, burstFright, cageTuning, harder, popperRule } from "./tuning.ts";

// ---- numbers, fractions and lists as a person says them -----------------------------------------------------------

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

/** A whole number in words, to 999 ("forty", "one hundred and three"); figures past it. */
export function numberWord(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 999) return String(n);
  if (n < 20) return ONES[n]!;
  if (n < 100) return n % 10 === 0 ? TENS[n / 10]! : `${TENS[Math.floor(n / 10)]!}-${ONES[n % 10]!}`;
  const rest = n % 100;
  return `${ONES[Math.floor(n / 100)]!} hundred${rest === 0 ? "" : ` and ${numberWord(rest)}`}`;
}

/** "Chair 1", "Chair 1 and Site Security 3", "Chair 1, Chair 2 and Site Security 3". */
export function nameList(names: readonly string[]): string {
  return names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]!}`;
}

/** What a sign says: its name, and what stands under it as it is pointed at. */
export type SignWords = { readonly title: string; readonly line: string };
/** The same in one line: "What the cage pays: 1 thing shut in it pays 1 prize money." */
export const signSaid = ({ title, line }: SignWords): string => `${title}${title.includes(":") ? "." : ":"} ${line}`;

/** A rule's first sentence, its closing quote with it. */
export const firstSentence = (says: string): string => /^.*?[.!?]["”]?(?=\s|$)/.exec(says)?.[0] ?? says;

const barsNoun = (k: number): string => (k === 1 ? "bar" : "bars");
const cardsNoun = (k: number): string => (k === 1 ? "card" : "cards");

/**
 * A share in percent as a person says it before a noun ("half the push", "a quarter of its own nerve", "a third of its
 * own nerve"); a figure where none fits. A multiple of 33 is thirds, as the rule computes it (rules.ts `shareFloor`; B12).
 */
export function shareOf(pct: number, noun: string): string {
  switch (pct) {
    case 33:
      return `⅓ of ${noun}`;
    case 66:
      return `⅔ of ${noun}`;
    case 99:
      return noun;
    case 25:
      return `¼ of ${noun}`;
    case 50:
      return `half ${noun}`;
    case 75:
      return `¾ of ${noun}`;
    case 100:
      return noun;
    case 150:
      return `1½ times ${noun}`;
    case 200:
      return `twice ${noun}`;
    default:
      return `${pct}% of ${noun}`;
  }
}

/** A share of the bars ("every bar", "half your bars", "three quarters of your bars"). */
const shareOfBars = (pct: number): string => (pct >= 100 ? "every bar" : shareOf(pct, "your bars"));

/** How many times a number counts, as a person says it: "twice", "three times", "8 times". */
export function timesWord(k: number): string {
  if (k === 1) return "once";
  if (k === 2) return "twice";
  return `${k <= 19 ? numberWord(k) : String(k)} times`;
}

/** How many times a noise lands besides its own: "one extra time", "two extra times". Not "once more": a reader took "3 or more lands once more" twice (2026-12-27). */
const extraTimes = (n: number): string => `${numberWord(n)} extra time${n === 1 ? "" : "s"}`;

// ---- a card's words -----------------------------------------------------------------------------------------------

/** Who an aimed word is said of: the card's thing the first time it is named, "it" after. */
export type Who = "a thing" | "it";

/**
 * What a card's words need of the game beyond the operation: the tunings that a clause says, and `held`, the trophies the
 * run holds where the words are read for a run (A3 r2, judge-true-text TT-4: core hands a module the relics held, and the
 * cage dropped them, so every face printed its base numbers under Lord Blackwood, Confetti Cannon, The Seeker's Lamp,
 * Second Camera, The Bullhorn, Indoor Voice and Everything Must Go). Only a number a trophy sets for the whole run is said;
 * one that changes within a turn (Running Commentary's price) is the page's dry play (asks A3-loud-lift,
 * A3-aim-lift).
 */
export type Said = {
  readonly bigLoud: number;
  readonly hundred: number;
  readonly block: string;
  readonly scaffoldBars: number;
  readonly doorPrice: number;
  readonly held: ReadonlySet<TrophyKey>;
};

const NO_GAME: Said = { bigLoud: CAGE_TUNING.bigLoud, hundred: CAGE_TUNING.hundred, block: "Block", scaffoldBars: CAGE_POOL.scaffoldBars, doorPrice: CAGE_TUNING.doorPrice, held: new Set() };

function saidIn(game: Game, held: readonly string[] = []): Said {
  const t = cageTuning(game);
  const keys = new Set(TROPHY_KEYS.filter((k) => held.includes(trophyId(k))));
  return { bigLoud: t.bigLoud, hundred: t.hundred, block: blockWord(wordsOf(game)), scaffoldBars: CAGE_POOL.scaffoldBars, doorPrice: t.doorPrice, held: keys };
}

/** "spend all your Hype", or half of it under Confetti Cannon (rules.ts `spendHype`). */
export const spendWords = (said: Said): string => (said.held.has("confetti") ? "spend half your Hype" : "spend all your Hype");

/** What a card that reads a count reads it times under the run's trophies: Second Camera's Hype, Everything Must Go's cards used up. */
function readTimes(ev: string, said: Said): number {
  if (said.held.has("second_camera") && (ev === "scareByHype" || ev === "cooldown" || ev === "premiere")) return TROPHY_NUMBERS.second_camera.times;
  return ev === "barsByUsed" || ev === "scareByUsed" || ev === "blockByUsed" ? usedTimes(said) : 1;
}

/**
 * A word with a popout of its own is not explained again on the card (the coordinator, 2026-12-22: the words give way,
 * not the picture): Jumpy, Starstruck and a prize say what they do in their terms (wiki/terms.ts).
 *
 * One cage word's clause, lower case: "put up 6 bars", "frighten a thing 5", "Loud 1". `q` words the amount with a noun
 * ("6 bars"), `k` is the amount as a number where a clause says it as a share ("half the push"). An aimed word is said of
 * `who`. A word the cage does not know is said as its name, which the cage's check reports. `aimed` and `dared` say
 * nothing on a card (`cageCardText` leaves them out); alone, as core would make each a sentence, they say what they are.
 */
function clauseOf(ev: string, k: number, q: (noun: (n: number) => string) => string, who: Who, said: Said): string {
  const num = q(() => "");
  const draws = k === 1 ? "a card" : q(cardsNoun);
  const a = who === "a thing";
  switch (ev) {
    case "aimed":
      return "pick a thing";
    case "dared":
      return "it counts as a dare taken";
    case "loud":
      return k === 0 ? "quiet" : `Loud ${num}`;
    case "scare":
      return `frighten ${who} ${num}`;
    case "spook":
      // A3 r1 (B7): Jumpy stacks, each once more.
      return `make ${who} Jumpy${k > 1 ? ` ${timesWord(k)}` : ""}`;
    case "star":
      // A3 r1 (B6): it stacks, and softens its hits until it is caged (content/statuses.ts: no tick, no cap).
      return `make ${who} Starstruck`;
    case "prize":
      return `give ${who} a prize: ${PRIZE_DOES}`;
    case "scareByHype":
      return `frighten ${who} ${num} for each Hype`;
    case "scareByPush":
      // In these words, as asked (2026-12-24).
      return `frighten ${who} by ${shareOf(k, "as much as everything else here pushes")}`;
    case "scareByStatuses":
      // 2026-12-22, the owner's round: "mark" is the game's word for all eight, and its tip names them from the list the
      // rule counts (wiki/terms.ts; rules.ts `statusNames`), so the words and the count cannot part.
      return `frighten ${who} ${num} for each kind of mark on it`;
    case "doubleFright":
      return `double ${a ? "a thing's" : "its"} Fright`;
    case "scareLoose":
      return `frighten every loose thing ${num}`;
    case "bars":
      return `put up ${q(barsNoun)}`;
    case "hype":
      return `gain ${num} Hype`;
    case "draw":
      return `draw ${draws}`;
    // The one calm, by the share of its panic each thing keeps: none on a found calm's face, half on Duck's (LN743). Not
    // "keeps": that word is the game's for what stays (page.look-alike).
    case "calm":
      // A found calm says no more than that: what it pays follows, and `panic`'s tip says what a calm does. Regression (the
      // coordinator's look, 2026-12-21): with "everything in it falls back to its nerve", Quiet on Set!+ lost its last
      // words, its Block among them, below the hand's face.
      if (k === 0) return "calm the cage";
      // Halfway is Duck's, and the calm's own tip says it (wiki/terms.ts).
      return k === 50 ? "calm the cage halfway" : `calm the cage part of the way: all extra push in it falls to ${shareOf(k, "what it was")}, rounded down`;
    case "barsByCalm":
      return `put up as many bars as ${shareOf(k, "the push calmed")}`;
    case "drawByCalm":
      return `draw a card for every ${num} push calmed`;
    case "scaffold":
      // B5: a second copy puts up bars at each such door, which the powers' line says (`fight`, below; 2026-12-23, fewer words on a face).
      return "this fight, bars a door does not need stay up";
    case "echo":
      return `this fight, what runs in frightens every loose thing by ${shareOf(k, "what it broke at")}`;
    // A3 r2 (judge-bold B20): by the head, so a Special Guest counts.
    case "wild":
      return `this fight, each thing shut in gives ${num} Hype`;
    case "amp":
      // B2: each copy down adds a count.
      return `this fight, each Loud of ${k > 0 ? num : said.bigLoud} or more lands ${extraTimes(1)}`;
    case "megaphone":
      // B4: each copy this turn adds his Hype once more. A3 r2 (TT-4): Second Camera reads it twice.
      return `this turn, cards you aim frighten ${said.held.has("second_camera") ? TROPHY_NUMBERS.second_camera.times : 1} more for each Hype`;
    case "louder":
      return `this turn, only this thing hears your noise, ${timesWord(1 + k)} over`;
    case "cooldown":
      return `${spendWords(said)}: gain ${num} ${said.block} for each`;
    case "doubleHype":
      return "double your Hype";
    case "scareByNoise":
      return `frighten every loose thing ${num} for each Loud this turn`;
    case "double":
      return "double your bars";
    case "rattle":
      return `take down ${shareOfBars(k)}: every loose thing takes that much Fright`;
    case "blockByBars":
      return `gain 1 ${said.block} for ${everyOf(k, num, EVERY.blockByBars)}`;
    case "barsByPush":
      // "As many bars as", not "bars equal to": the card Put Up Bars is marked by its name wherever words say it, in
      // any case (packages/shell ui/card/keywords.ts), and "Put up bars equal to" read as that card (A3's end, 2026-12-19).
      return k === 100 ? "put up as many bars as the cage pushes" : `put up as many bars as ${shareOf(k, "the push in the cage")}`;
    case "drawByHeads":
      // Synthesis 9.2: a Special Guest counts more heads than one.
      return `draw ${draws} for each thing in the cage`;
    case "barsByClasses":
      return `put up ${q(barsNoun)} for each different class in the cage`;
    case "runNow":
      return `${k > 1 ? `${numberWord(k)} loose things` : "one loose thing"} at least halfway to breaking ${k > 1 ? "run" : "runs"} in: the hardest to break`;
    // Exact wording asked for, 2026-12-24.
    case "shutNow":
      return "if the bars hold what is in the cage, shut the door on it";
    case "lockOne":
      // T5 r9, looker-first-timer F2 (LN171): "with 100 days on its door" read as a count no screen showed; the days are
      // how long it is shut in, said as the owner said it (LN7), and its line says them as it shuts.
      return `shut what pushes hardest in its own cell for ${said.hundred} days. The bars stay`;
    default: {
      // A3 r1: a pool word is said by its family (ops/family.ts `text`); a word no family builds is said as its name.
      const fam = familyOf(ev);
      return fam === undefined ? ev : fam.text(ev as never, k, q, who, said);
    }
  }
}

/**
 * A reader with a floor is two operations (cards.ts), said as one clause: the floor, then "+N for each ..." (2026-12-23, fewer words on a face).
 * The reader's word, the floor's word before it, and what each point of the reader adds.
 */
const MORE: Readonly<Record<string, { readonly floor: string; readonly each: string }>> = {
  scareByHype: { floor: "scare", each: "for each Hype" },
  // Regression (2026-12-27): "for each Loud this turn" could count the loud cards.
  scareByNoise: { floor: "scareLoose", each: "times this turn's Loud" },
  // A3 r1 (the fixer's F2): the probe's readers' floors, said with their readers.
  drawByHeads: { floor: "draw", each: "for each thing in the cage" },
  barsByClasses: { floor: "bars", each: "for each different class in the cage" },
  // A3 r1 fixer (page.look-alike): Packed House and Bars on the House opened "Put up # bars." as Put Up Bars does; their
  // floors are said with their readers, as P-giveaway's 4.4 asked.
  barsByHeads: { floor: "bars", each: "for each thing in the cage" },
  barsByUsed: { floor: "bars", each: "for each card used up" },
  // The cards round (2026-12-22): Hype Man's Hype, and Gift Card's Block, which its draw's sentence holds.
  hypeByLoose: { floor: "hype", each: "for each loose thing" },
  hypeByHeads: { floor: "hype", each: "for each thing in the cage" },
  blockByUsed: { floor: "block", each: "for each card used up" },
  scareByUsed: { floor: "scare", each: "for each card used up" },
  // 2026-12-22: Put Up Bars' and Duck's better faces.
  barsByClean: { floor: "bars", each: "for each calm thing in the cage" },
  blockByCalm: { floor: "block", each: "for each push calmed" },
  scareByLoose: { floor: "scareLoose", each: "for each loose thing" },
  scareByShut: { floor: "scareLoose", each: "for each shut in" },
  scareByGuests: { floor: "scare", each: "for each such thing" },
  // 2026-12-22: the marks' and the aims' readers.
  scareByStatuses: { floor: "scare", each: "for each kind of mark on it" },
  scareByStar: { floor: "scare", each: "for each Starstruck on it" },
  scareByStars: { floor: "scare", each: "for each Starstruck on any loose thing" },
  scareByAims: { floor: "scare", each: "for each card already aimed at it this turn" },
  scareByLost: { floor: "scare", each: "for each point lost" },
  hypeByMarks: { floor: "hype", each: "for each kind of mark on it" },
};

/**
 * The readers that give 1 for every so many of what they count, said with the floor before them: "+1 for every 5 things
 * shut in this run". What one of them is, and what more are. What the word says past its first sentence
 * follows ("Again for each cell this fight"). `per`: said "per 8 push calmed", where "for every" is a line more on the
 * face in a hand of eight (as asked, 2026-12-23).
 */
type Every = { readonly floor: string; readonly one: string; readonly many: string; readonly per?: true };
const EVERY = {
  blockByBars: { floor: "block", one: "bar up", many: "bars up" },
  barsByCaught: { floor: "bars", one: "thing shut in this run", many: "things shut in this run" },
  barsByCaughtAgain: { floor: "bars", one: "thing shut in this run", many: "things shut in this run" },
  drawByCalm: { floor: "draw", one: "push calmed", many: "push calmed", per: true },
} as const satisfies Readonly<Record<string, Every>>;
const everyOf = (k: number, num: string, e: Every): string => (k === 1 ? `each ${e.one}` : `every ${num} ${e.many}`);

/** Its first letter a capital. */
const cap = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);

/** The words said after the count before them and the number it makes now. */
const TAILS: Readonly<Record<string, { readonly by: string; readonly says: string }>> = {
  quietTwice: { by: "barsByPlays", says: ", quiet cards twice" },
};

/** The words that take off what the reader before them counted, said in its sentence. */
const CASHED: Readonly<Record<string, { readonly by: string; readonly says: string }>> = {
  unstar: { by: "scareByStar", says: "then take them off" },
  unstarLoose: { by: "scareByStars", says: "then take them off" },
};

/**
 * A card that hits more than once (ops/aims.ts `aimAgain`) is its act written once for each hit: the act of one hit, how
 * many there are, and where on its face the last one ends; null for a card that hits once.
 */
function hitsOf(effect: readonly Op[]): { readonly act: readonly Op[]; readonly first: number; readonly times: number; readonly end: number } | null {
  const again = effect.flatMap((op, i) => (op.op === "mech" && op.id === CAGE && op.ev === "aimAgain" ? [i] : []));
  if (again.length === 0) return null;
  const first = effect.findIndex((op) => op.op === "mech" && op.id === CAGE && op.ev === "aimed") + 1;
  const act = effect.slice(first, again[0]);
  return { act, first, times: again.length + 1, end: again[again.length - 1]! + 1 + act.length };
}

/**
 * Peekaboo's hits, said as one: each frightens by its own number, and by all that the hits before it added to every aim at
 * the thing. `sum` is what they come to, `leaves` what the thing takes more from then on, `at` the first hit's place.
 * Null for a card whose hits add nothing, or that hits once.
 */
export function risesOf(effect: readonly Op[]): { readonly at: number; readonly times: number; readonly sum: number; readonly leaves: number } | null {
  const hits = hitsOf(effect);
  const of = (ev: string): number => hits!.act.reduce((n, op) => n + (op.op === "mech" && op.ev === ev && typeof op.n === "number" ? op.n : 0), 0);
  if (hits === null || hits.act.length !== 2 || of("jitter") === 0) return null;
  const adds = of("jitter"), { times } = hits;
  return { at: hits.first, times, sum: times * of("scare") + (adds * times * (times - 1)) / 2, leaves: times * adds };
}

/** A whole number's words as core words an amount: "6 bars", or the amount per a count as core says it. */
const quantityOf = (tc: TextCtx, n: Amount) => (noun: (n: number) => string): string => quantity(tc, n, noun);

/**
 * One cage word's clause on a card (the contract's `cardOp.text`): "put up 6 bars". An aimed word is said of "it" here,
 * as core makes each operation a sentence of its own after `aimed`'s "pick a thing"; `cageCardText` says the card whole.
 */
export function cageOpText(ev: string, n: Amount, said: (noun: (n: number) => string) => string): string {
  return clauseOf(ev, typeof n === "number" ? n : 0, said, "it", NO_GAME);
}

/** A core operation's words as core says them (its module's `text`): "gain 5 Block", "put a card from your hand on top of your draw pile". */
function coreClause(tc: TextCtx, op: Op): string {
  const mod = (tc.game.rules.ops as unknown as Readonly<Record<string, { readonly text: (op: Op, tc: TextCtx) => string }>>)[op.op];
  return mod === undefined ? op.op : mod.text(op, tc);
}

/**
 * A chassis operation's words on a cage card: core's, but where the game has words of its own. A card put back waits
 * for the next hand, for a card's draw never takes it (cage.put-back): said on the card, where the draw it skips is
 * played (A1 r1, the verifier's finding 2). A3 r2 (judge-true-text TT-5, LN356): a give-away is "use up", the game's
 * word, where core says "exhaust"; the player may give none (core `beginHandChoice`, `doneChoosing`), so "may". And a look
 * at the draw pile is said as what it does, where core says "scry", a word no page of the game uses (the minor items).
 */
function chassisClause(tc: TextCtx, op: Op): string {
  switch (op.op) {
    case "topdeck":
      return `${coreClause(tc, op)} for next turn`;
    case "exhaustFromHand":
      // As many as a hand can hold is as many as he likes (Down the Chute).
      if (op.n >= tc.game.content.economy.handCap) return "use up any number of cards";
      return op.n === 1 ? "you may use up a card" : `you may use up 1 ${op.n === 2 ? "or" : "to"} ${op.n} cards`;
    case "scry": {
      // The cards kept wait on top for the next hand, as a card put back does (cage.put-back): a card's draw after the
      // look takes from below them. Regression (the owner, 2026-12-20, Sneak Peek): the words said only "keep any on
      // top", and its "Draw a card" read as drawing the card put first, which the draw never takes.
      const n = typeof op.n === "number" ? op.n : 0;
      return `look at your next ${n === 1 ? "card" : `${n} cards`}: keep any for next turn, discard the rest`;
    }
    default:
      return coreClause(tc, op);
  }
}

/**
 * Another module's word on the card (the dare's bet), in that module's words, read for the run where the card is: the
 * relics held go with it, so a trophy that sets the dare's stakes for the run is said on the face (A3 r2 referee, G1).
 * `now`: the number it says in a fight's hand in the place of its own (`numbersNow`).
 */
function otherClause(tc: TextCtx, op: Extract<Op, { op: "mech" }>, held: readonly string[], now: number | undefined): string {
  const { defining, risk } = tc.game.rules.mechanics;
  const m = [defining, risk].find((x) => x?.id === op.id);
  return m?.cardOp === undefined ? op.ev : m.cardOp.text(op.ev, op.n, quantityOf(tc, op.n), { game: tc.game, held, ...(now === undefined ? {} : { now }) });
}

/** A clause of a card as its face says it, with its place on the face (now.ts `ClauseAt`); `also` what else in it counts, a second word beside its first (Lean on It); `sum` the Fright a card's hits print together, where it hits more than once; `tail` what is said after the number it makes now. */
type Clause = { ev: string; text: string; op: number; floor: number | null; also?: readonly ClauseAt[]; sum?: number; tail?: string; /** It ends the sentence of the clause before it. */ joined?: true };
/** A card's Loud as its last sentence says it: its place on the face, its number under the run's trophies, 0 for a quiet card, and whether another word's count makes it (Encore); `soFar`, it is what the card has saved up, and 0 is a number too (Hold It In). */
type LoudSaid = { readonly text: string; readonly op: number; readonly n: number; readonly counted: boolean; readonly soFar?: true };
/** A face's words, clause by clause: another module's first, each clause of its own, its Loud's last; `shown`, its operations with the numbers the words say. */
type Worded = { readonly face: CardFace; readonly shown: readonly Op[]; readonly lead: readonly string[]; readonly body: readonly Clause[]; readonly loud: LoudSaid | null };

const isCage = (op: Op | undefined): op is Extract<Op, { op: "mech" }> => op?.op === "mech" && op.id === CAGE;
const evAt = (effect: readonly Op[], i: number): string => ((op) => (isCage(op) ? op.ev : ""))(effect[i]);
const numberAt = (effect: readonly Op[], i: number): number => ((n) => (typeof n === "number" ? n : 0))((effect[i] as { readonly n?: unknown } | undefined)?.n);

/** Whether a card saves up the Loud of the others while he holds it (Hold It In): its own Loud is what it has saved, from none up. */
export const savesUp = ({ effect }: Pick<CardFace, "effect">): boolean => effect.some((_, i) => evAt(effect, i) === "saves");

/** A card's Loud under the run's trophies (A3 r2, TT-4): Second Camera's on an aimed card, then The Bullhorn's on whatever is loud (rules.ts `loudOf`); none where Indoor Voice keeps a Loud of 1 silent. */
function loudPrinted(game: Game, effect: readonly Op[], said: Said): { readonly lifted: number; readonly lands: number } {
  const aimed = effect.some((_, i) => evAt(effect, i) === "aimed");
  const own = numberAt(effect, effect.findIndex((_, i) => evAt(effect, i) === "loud")) + (said.held.has("second_camera") && aimed ? TROPHY_NUMBERS.second_camera.loud : 0);
  const lifted = own + (said.held.has("bullhorn") && own > 0 ? cageTuning(game).bullhorn : 0);
  return { lifted, lands: lifted === 1 && said.held.has("indoor") ? 0 : lifted };
}

/**
 * The operation whose number says what a card lands on the thing it frightens: its first Fright. -1 for a card with none,
 * and for one with no number that could hold its noise: it hits more than once by the same number, it doubles what is
 * there, or its Fright is all a count or comes again (Over Your Shoulder, Double Take, Premiere Night, Conga Line).
 */
const landsAt = (effect: readonly Op[]): number =>
  risesOf(effect)?.at ??
  (effect.some((_, i) => ["aimAgain", "doubleFright"].includes(evAt(effect, i))) ? -1 : effect.findIndex((_, i) => ["scare", "scareLoose"].includes(evAt(effect, i))));

/**
 * A face's operations with the numbers its words say (as asked, 2026-12-24: a card's noise is part of its own number). Its
 * first Fright is all the card itself lands on that thing: its Loud with it, once more for each Jumpy it puts on it
 * first, what it gives every loose thing, and what it gives as a card used up. What it gives the others has its noise too.
 */
function shownOps(game: Game, { effect }: CardFace, said: Said): readonly Op[] {
  const at = landsAt(effect), rises = risesOf(effect), noise = loudPrinted(game, effect, said).lands;
  if (at < 0) return effect;
  const beside = (evs: readonly string[], n: (i: number) => number): number => effect.reduce((sum, _, i) => (i !== at && evs.includes(evAt(effect, i)) ? sum + n(i) : sum), 0);
  const whole = (rises?.sum ?? numberAt(effect, at)) + noise * (1 + beside(["spook"], (i) => Math.max(1, numberAt(effect, i)))) + beside(["scareLoose", "scareClass", "giveaway"], (i) => numberAt(effect, i));
  return effect.map((op, i) => (i === at ? ({ ...op, n: whole } as Op) : rises !== null && i === at + 1 ? ({ ...op, n: rises.leaves } as Op) : ["scareLoose", "scareClass"].includes(evAt(effect, i)) ? ({ ...op, n: numberAt(effect, i) + noise } as Op) : op));
}

/** Whose number on a face has its noise in it (`shownOps`): that of the `one` it frightens, or the `others`' too, where it gives them one; null for none. */
export const holdsNoise = (face: CardFace): "one" | "others" | null =>
  landsAt(face.effect) < 0 ? null : face.effect.some((_, i) => ["scareLoose", "scareClass"].includes(evAt(face.effect, i))) ? "others" : "one";

/** A card's face with the numbers its words say, for the signs of a narrow face. */
export const shownFace = (game: Game, face: CardFace, held?: readonly string[]): CardFace => ({ ...face, effect: shownOps(game, face, saidIn(game, held)) });

/** A face's words; `now`, the numbers that stand in the place of those it prints, by operation. Null for a card the cage does not word. */
function clausesOf(game: Game, card: CardDef, tier: number, held?: readonly string[], now: ReadonlyMap<number, number> = new Map()): Worded | null {
  if (card.type === "junk") return null;
  const face = tier > 0 ? card.upgraded : card.base;
  if (!face.effect.some(isCage)) return null;
  const tc: TextCtx = { game, combat: null, voice: "you" };
  const said = saidIn(game, held);
  const shown = shownOps(game, face, said).map((op, i) => (now.has(i) && isCage(op) ? ({ ...op, n: now.get(i)! } as Op) : op));
  // What a card gives every loose thing is in the number of the one it is aimed at: beside that, it is the others'.
  const others = evAt(shown, landsAt(shown)) === "scare";
  const lead: string[] = [];
  const body: Clause[] = [];
  let loud: LoudSaid | null = null;
  let by: { readonly ev: string; readonly n: number } | null = null;
  let named = false;
  const hits = hitsOf(face.effect);
  if (hits !== null) {
    // One hit's acts in one clause, then how many there are. Peekaboo's hits are each harder than the last: what they come
    // to, and in how many goes. Exact wording asked for, 2026-12-24: "Frighten a thing 6, in three goes. It then takes 3 more when aimed at."
    const act = hits.act.flatMap((op, i) => (isCage(op) ? [clauseOf(op.ev, typeof op.n === "number" ? op.n : 0, quantityOf(tc, op.n), i === 0 ? "a thing" : "it", said).split(":")[0]!] : [chassisClause(tc, op)]));
    const rises = risesOf(face.effect);
    if (rises !== null) body.push({ ev: "scare", text: `frighten a thing ${numberAt(shown, hits.first)}, in ${numberWord(rises.times)} goes`, op: hits.first, floor: null, tail: `. It then takes ${rises.leaves} more when aimed at` });
    else body.push({ ev: "aimAgain", text: `${act.join(" and ")}, ${timesWord(hits.times)}`, op: hits.first, floor: null, sum: hits.times * numberAt(hits.act, 0), tail: ". Each counts as a card you aim" });
    named = true;
  }
  for (const [i, op] of shown.entries()) {
    if (i < (hits?.end ?? 0)) continue;
    if (op.op !== "mech") {
      // A3 r2 (judge-true-text TT-6): Gift Card's draw and Block are one sentence, so it does not open "Draw a card." as
      // Encore and Check the Locks do, which stay (page.look-alike).
      const prev = body[body.length - 1];
      if (op.op === "block" && prev !== undefined && prev.ev === "draw" && body.length === 1) {
        prev.text = `${prev.text} and ${coreClause(tc, op)}`;
        prev.ev = "block";
        prev.op = i;
        continue;
      }
      // A put-back after a draw, one sentence: "on top" is of the pile just drawn from.
      if (op.op === "topdeck" && prev !== undefined && prev.ev === "draw") {
        // Regression (a player, 2026-12-28): "put one on top", and the next card drawn that turn was another, for it waits for the next hand (cage.put-back).
        prev.text = `${prev.text}, keep ${op.n === 1 ? "one" : op.n} for next turn`;
        prev.ev = op.op;
        prev.op = i;
        continue;
      }
      body.push({ ev: op.op, text: chassisClause(tc, op), op: i, floor: null });
      continue;
    }
    if (!isCage(op)) {
      lead.push(otherClause(tc, op, held ?? [], now.get(i)));
      continue;
    }
    const k = typeof op.n === "number" ? op.n : 0;
    const q = quantityOf(tc, op.n);
    if (op.ev === "aimed" || op.ev === "dared") continue;
    // A card says what it does: under two of the deals it draws nothing (deals.ts), and under Same Again Porridge a card
    // that would be used up on its second play is gone on its first.
    if (DRAWS.has(op.ev) && drawsNothing(game)) continue;
    if (op.ev === "usedUpOn" && goneOncePlayed(game, card)) continue;
    if (op.ev === "loud") {
      const own = loudPrinted(game, face.effect, said);
      const words = (ev: string, n: number): string => clauseOf(ev, n, (noun) => quantity(tc, n, noun), "it", said);
      const n = by === null ? (now.get(i) ?? own.lands) : own.lands;
      // As asked, 2026-12-24: "Loud 0 so far" on the shelf and in the deck, the live number in a fight.
      if (savesUp(face)) {
        loud = { text: `Loud ${n} so far`, op: i, n, counted: false, soFar: true };
        continue;
      }
      const text = by?.ev === "loudAsTop" ? words(by.ev, own.lifted) : by !== null ? words(by.ev, by.n) : n === 0 ? "quiet" : words("loud", n);
      loud = { text, op: i, n, counted: by !== null };
      continue;
    }
    if (LOUD_BY.has(op.ev)) {
      if (k > 0) by = { ev: op.ev, n: k };
      continue;
    }
    const aimed = AIMED_EVS.includes(op.ev as never);
    const who: Who = aimed && named ? "it" : "a thing";
    if (aimed) named = true;
    const more = MORE[op.ev];
    const last = body[body.length - 1];
    // Packed House and Slam the Door's better face have no letters for it whole: what is in the cage is said just before, or the door is.
    if (op.ev === "shutNow" && (last?.ev === "barsByHeads" || shown.some((_, j) => evAt(shown, j) === "scareByShut"))) {
      body.push({ ev: op.ev, text: last?.ev === "barsByHeads" ? "if the bars hold them, shut the door on them" : "if the bars hold what is in the cage, shut it in", op: i, floor: null });
      continue;
    }
    const times = readTimes(op.ev, said);
    if (more !== undefined && last !== undefined && last.ev === more.floor) {
      last.text = `${last.text}, +${times === 1 ? q(() => "") : k * times} ${more.each}`;
      last.ev = op.ev;
      [last.floor, last.op] = [last.op, i];
      continue;
    }
    const every = (EVERY as Readonly<Record<string, Every>>)[op.ev];
    if (every !== undefined && last !== undefined && last.ev === every.floor) {
      const adds = every.per === true && k > 1 ? `1 per ${q(() => "")} ${every.many}` : `1 for ${everyOf(k, q(() => ""), every)}`;
      last.text = `${last.text}, +${adds}`;
      if (op.ev === "barsByCaughtAgain") last.tail = ", again for each cell this fight";
      last.ev = op.ev;
      [last.floor, last.op] = [last.op, i];
      continue;
    }
    const joined = last === undefined ? null : (familyOf(op.ev)?.joins?.(op.ev as never, k, q, last, said) ?? null);
    // Dinner Gong's Fright, and then who runs in: two sentences, each with its own number.
    if (joined !== null && last!.ev === "scareLoose" && joined.startsWith(`${last!.text}. `)) {
      body.push({ ev: op.ev, text: joined.slice(last!.text.length + 2), op: i, floor: null });
      continue;
    }
    if (joined !== null) {
      last!.text = joined;
      if (familyOf(last!.ev)?.grows[last!.ev as never] !== undefined) last!.also = [{ op: i, floor: null }];
      else [last!.floor, last!.op] = [last!.op, i];
      // Steel Bars: what lifts a card's bars lifts those it puts up now, and is said in their number.
      if (op.ev === "barsNext") last!.also = [{ op: last!.floor!, floor: null }];
      last!.ev = op.ev;
      continue;
    }
    const tail = TAILS[op.ev];
    if (tail !== undefined && last !== undefined && last.ev === tail.by) {
      last.tail = tail.says;
      continue;
    }
    // Down the Chute: what it uses up and what it draws for it, one sentence.
    if (op.ev === "drawByGiven" && last !== undefined && last.ev === "exhaustFromHand") {
      last.text = `${last.text}, and ${clauseOf(op.ev, k, q, who, said)}`;
      last.ev = op.ev;
      last.op = i;
      continue;
    }
    const cashed = CASHED[op.ev];
    if (cashed !== undefined && last !== undefined && last.ev === cashed.by) {
      last.text = `${last.text}, ${cashed.says}`;
      last.ev = op.ev;
      continue;
    }
    // A3 r2 (page.look-alike): Going Live's floor of Hype and the turn's Loud as Hype, one clause, so a card that stays in
    // the hand does not open "Gain # Hype." as Hype Man, Wait For It and the rest do, which do not stay.
    if (op.ev === "hypeByNoise" && last !== undefined && last.ev === "hype") {
      last.text = `${last.text}, plus ${shareOf(k, "this turn's Loud")}`;
      last.ev = op.ev;
      [last.floor, last.op] = [last.op, i];
      continue;
    }
    // A3 r1 (the fixer's F2): Squeeze In's floor of bars and its share of the push, one clause, so a used-up card does not
    // open "Put up # bars." as Put Up Bars does (page.look-alike).
    if (op.ev === "barsByPush" && last !== undefined && last.ev === "bars") {
      last.text = `${last.text}, plus ${shareOf(k, "the push in the cage")}`;
      last.ev = op.ev;
      [last.floor, last.op] = [last.op, i];
      continue;
    }
    // Live Stream's better face says what lasts first, so it does not open as a card that gives Hype and stays does; Biggest
    // Giveaway Ever says what is given now first, a line shorter for it (as asked, 2026-12-23).
    if (op.ev === "hypeTurn" && last !== undefined && last.ev === "hype") {
      body.splice(body.length - 1, 0, { ev: op.ev, text: `this fight, gain ${q(() => "")} Hype a turn`, op: i, floor: null });
      continue;
    }
    if (op.ev === "giveaway" && last !== undefined && last.ev === "scareLoose") {
      // "with each": "for each card used up" is the readers' phrase, for a count of the whole fight (judge-true-text TT-2). "all
      // loose things": Bump in the Night and Hello, Everybody!, which stay, open on "every loose thing" (B5.29-look-alike).
      last.text = `frighten all loose things ${numberAt(shown, last.op)}`;
      const times = usedTimes(said);
      body.push({ ev: op.ev, text: `this fight, ${times === 1 ? q(() => "") : k * times} more with each card used up`, op: i, floor: null });
      continue;
    }
    // Live Stream's better face and Superfan's (2026-12-22): the power's two halves, one sentence.
    const lasts = op.ev === "stream" ? body.find((b) => b.ev === "hypeTurn") : undefined;
    if (lasts !== undefined) {
      lasts.text = `${lasts.text}, +${q(() => "")} for each loose thing`;
      lasts.ev = op.ev;
      lasts.op = i;
      continue;
    }
    if (op.ev === "hypeLoud" && last !== undefined && last.ev === "hypeMore") {
      const moreHype = numberAt(shown, last.op);
      last.text = `this fight, cards that give Hype give ${moreHype} more and are ${q(() => "")} louder for each`;
      last.ev = op.ev;
      last.op = i;
      continue;
    }
    // Like and Subscribe's better face (2026-12-22), one sentence. "At once", since a fight says beside it what it gives now (2026-12-24).
    if (op.ev === "hypeByLoose" && last !== undefined && last.ev === "onCameraLoose") {
      last.text = `${last.text}, and ${q(() => "")} at once`;
      last.ev = op.ev;
      last.op = i;
      continue;
    }
    // Wait For It: what it does with the hand first, and then what each card kept pays.
    if (op.ev === "leftBack" && last !== undefined && last.ev === "blockByLeft") {
      last.text = `keep your hand for next turn. ${cap(keptPays(last.text))}`;
      last.ev = op.ev;
      continue;
    }
    // 2026-12-22: where a card's Fright stops, said with it, and what Make Some Noise!'s better face takes from its rule.
    if (op.ev === "stopAtNerve" && last !== undefined) {
      last.tail = ", never more than it needs";
      last.ev = op.ev;
      continue;
    }
    // Speaker Stack's bars and Help Me Out's, as they are played.
    if (op.ev === "bars" && last !== undefined && (last.ev === "stack" || last.ev === "barsOnRun")) {
      last.text = `${last.text}. Put up ${q(() => "")} now`;
      last.ev = op.ev;
      last.op = i;
      continue;
    }
    // Its push of bars first, so it does not open as Put Up Bars does: "as many bars as the push in the cage, +3".
    if (op.ev === "bars" && last !== undefined && last.ev === "barsByPush") {
      last.text = `${last.text}, +${q(() => "")}`;
      last.ev = op.ev;
      last.floor = i;
      continue;
    }
    // What a calm pays, said with the floor before it: Hold Still's bars, Quiet on Set!'s card (LN743).
    if (op.ev === "barsByCalm" && last !== undefined && last.ev === "bars") {
      last.text = `${last.text}, plus ${shareOf(k, "the push calmed")}`;
      last.ev = op.ev;
      [last.floor, last.op] = [last.op, i];
      continue;
    }
    // In these words as asked, 2026-12-24 (Jump Scare's better face): one sentence, a line shorter, so its picture has room in the hand.
    if (op.ev === "scareLoose" && others && last !== undefined && last.ev === "scareFirst") {
      body.push({ ev: op.ev, text: `every other loose thing ${q(() => "")}`, op: i, floor: null, joined: true });
      continue;
    }
    const text = times === 1 ? clauseOf(op.ev, k, q, who, said) : clauseOf(op.ev, k * times, (noun) => quantity(tc, k * times, noun), who, said);
    // Conga Line's first sentence holds its number, so what it makes now stands there and not after "do it again"; FREE PIZZA!'s too.
    const [first, ...then] = AGAIN.has(op.ev) || op.ev === "letIn" ? text.split(". ") : [text];
    body.push({ ev: op.ev, text: op.ev === "scareLoose" && others ? first!.replace("every loose thing", "every other loose thing") : first!, op: i, floor: null, ...(then.length === 0 ? {} : { tail: `. ${then.join(". ")}` }) });
  }
  // A dare's own sentence is the longest a card has, and "Used up." ends it: fewer letters between the two (no face longer than 108).
  if (lead.length > 0) for (const b of body) b.text = b.ev === "creepLoose" || b.ev === "scareLoose" ? b.text.replace("every loose thing", "loose things") : b.ev === "topdeck" ? b.text.replace(" cards, keep one ", ", keep 1 ") : b.text;
  return { face, shown, lead, body, loud };
}

/** The words whose Fright comes again where it runs one in. */
const AGAIN: ReadonlySet<string> = new Set(["scareRun", "scareRunUp"]);

/**
 * The words whose Fright is the thing's own, and waits for the one the card is aimed at: what doubling comes to, and what a thing is
 * about to hit him for. Regression (2026-12-24, played by mouse): with three loose Boo! said "0 now" of the first, which wound up, over
 * two that were about to hit him.
 */
const WAITS: ReadonlySet<string> = new Set(["doubleFright", "scareByBlow", "scareByPush"]);

/**
 * The numbers a card's words make now, in their order, played on `on`; with none named, on a thing with nothing on it,
 * or the only loose one (lands.ts). One that stands in a printed number's place (`was`): the Fright of a plain clause, a
 * card's Loud, its bars and its Hype, and what another module's word comes to (a dare's forfeit). A clause that counts
 * makes the whole it gives, beside its rule.
 */
function numbersNow(game: Game, card: CardDef, tier: number, held: readonly string[] | undefined, now: CardNow, on: EnemyUid | null): readonly AmountNow[] {
  const said = clausesOf(game, madeCard(card, madeOf(now.run, now.card)), tier, held);
  if (said === null) return [];
  const { face, shown, body, loud } = said, { effect } = face;
  const read = countsNow(face, now, on);
  // Bars and Hype with no count are no count: a number of their own stands in the printed one's place, in a fight's hand.
  const plain = (c: ClauseAt): boolean => c.floor === null && PLAIN_NOW.has(evAt(effect, c.op));
  const counts = (b: Clause): readonly AmountNow[] => [b, ...(b.also ?? [])].flatMap((c) => (plain(c) ? [] : (read(c) ?? [])));
  if (now.fight === null || now.inHand === null) return body.flatMap(counts);
  const printed = printedOps(game, card, tier);
  const put = (op: number, n: number | null, says = numberAt(shown, op), was = numberAt(printed, op)): readonly AmountNow[] => (n === null || (n === was && n === says) ? [] : [{ op, floor: null, n, was }]);
  // Where a count finds nothing its floor is all the card gives, so what lifts that stands in its number as in a plain clause's.
  const floorNow = (c: ClauseAt): readonly AmountNow[] => (c.floor === null || !PLAIN_NOW.has(evAt(effect, c.floor)) ? [] : put(c.floor, read({ op: c.floor, floor: null })?.n ?? null));
  const frightens = (b: Clause): boolean => b.sum !== undefined || FRIGHTENS.has(evAt(effect, b.op)) || (b.floor !== null && FRIGHTENS.has(evAt(effect, b.floor)));
  const main = landsAt(effect);
  const { it, other, known, over } = body.some(frightens) ? landsNow(now.fight, now.inHand, on, body.some((b) => b.op !== main && (b.ev === "scareLoose" || b.ev === "scareClass"))) : { it: null, other: null, known: false, over: false };
  // What a hush takes off its Loud goes with the number, one that is as printed too: its horn says it struck through.
  const noise = loud === null ? null : read({ op: loud.op, floor: null });
  const louds = loud === null || noise === null ? [] : loud.counted ? (noise.n === loud.n && noise.hushed === undefined ? [] : [noise]) : put(loud.op, noise.n, loud.n);
  const fight = now.fight, others = effect.flatMap((op, i): readonly AmountNow[] => {
    const made = op.op !== "mech" || isCage(op) ? null : mechCardOpNow(fight, op);
    return made === null || made.n === made.was ? [] : [{ op: i, floor: null, ...made }];
  });
  const hushed = loud === null || noise?.hushed === undefined ? louds : [{ ...(louds[0] ?? { op: loud.op, floor: null, n: noise.n, was: numberAt(printed, loud.op) }), hushed: noise.hushed, ...(noise.saved === true ? { saved: true as const } : {}) }];
  return [
    ...others,
    ...body.flatMap((b): readonly AmountNow[] => {
      if (!frightens(b)) return [b, ...(b.also ?? [])].flatMap((c) => (plain(c) ? put(c.op, read(c)?.n ?? null) : (read(c) ?? floorNow(c))));
      if (b.ev === "scareClass") return [...put(main, it), ...put(b.op, other)];
      if (b.op === main) return put(main, it);
      if (b.ev === "scareLoose") return put(b.op, other);
      // Double Take's better face keeps its first number.
      if (it === null || b.ev === "scare" || (WAITS.has(b.ev) && !known)) return [];
      const prints = b.sum ?? (b.floor !== null ? numberAt(shown, b.floor) : AGAIN.has(b.ev) ? numberAt(shown, b.op) : null);
      return it === prints ? [] : [{ op: b.op, floor: b.floor, n: it, ...(over ? { over: it > 0 && it === noise?.n ? "noise" as const : "lost" as const } : {}) }];
    }),
    ...hushed,
  ];
}

/** A card's operations with the numbers it prints: no trophy held, and nothing made of it in this fight. */
const printedOps = (game: Game, card: CardDef, tier: number): readonly Op[] => (card.type === "junk" ? [] : shownOps(game, tier > 0 ? card.upgraded : card.base, saidIn(game)));

/** The words whose number a power or a trophy lifts as it is given (now.ts), said in the number itself. */
const PLAIN_NOW: ReadonlySet<string> = new Set(["bars", "hype", "trend"]);

/**
 * A card's whole words at a tier (13.1 `cardText`), or null for a card the cage does not word (junk, and a card that
 * carries no cage word). Sentences in this order: another module's word first (a dare card opens with its dare), then
 * each of its operations in order (a power's rule leads its face), a reader said with its floor; "Used up." where the
 * face is used up; "Stays until played." where it stays (core `pocket`); its Loud last, "Loud N." or "Quiet.". `aimed` leads an aimed card's face and says nothing: the first
 * aimed word names "a thing", and the words after it say "it". In a fight's hand (`now`) its numbers are those it gives
 * now, on the thing named (`on`) where one is.
 */
export function cageCardText(game: Game, card: CardDef, tier: number, held?: readonly string[], now?: CardNow, on: EnemyUid | null = null): string | null {
  return now === undefined ? cardWith(game, card, tier, held, []) : cardWith(game, madeCard(card, madeOf(now.run, now.card)), tier, held, numbersNow(game, card, tier, held, now, on));
}

/** A hand card's words as it prints them, beside what its counts make now: what the words it has now are read against, for the numbers that changed. */
export const cardPrinted = (game: Game, card: CardDef, tier: number, held: readonly string[] | undefined, amounts: readonly AmountNow[]): string | null =>
  cardWith(game, card, tier, held, amounts.filter((a) => a.was === undefined), new Map(printedOps(game, card, tier).flatMap((op, i) => (isCage(op) && typeof op.n === "number" ? [[i, op.n] as const] : []))));

/** A card's words with these numbers in them (`cageAmounts`): in the place of the printed one, or at the end of the clause that counts, "Gain 1 Block for each Hype (6 now)." */
export function cardWith(game: Game, card: CardDef, tier: number, held: readonly string[] | undefined, amounts: readonly AmountNow[], put: ReadonlyMap<number, number> = new Map(amounts.flatMap((a) => (a.was === undefined ? [] : [[a.op, a.n] as const])))): string | null {
  const said = clausesOf(game, card, tier, held, put);
  if (said === null) return null;
  const { face, lead, body, loud } = said;
  const beside = (ops: readonly number[]): readonly AmountNow[] => amounts.filter((a) => a.was === undefined && ops.includes(a.op));
  // Regression (a player, 2026-12-28): with SCP-4723 alone loose the figure fell to 2 or to 0, and nothing said that it was the noise.
  const whatFor = (all: readonly AmountNow[]): string => (all.some((a) => a.over === "noise") ? ": only its noise" : all.some((a) => a.over === "lost") ? ": it goes over" : "");
  const numbered: string[] = [];
  for (const b of body) {
    const now = beside([b.op, ...(b.also ?? []).map((c) => c.op)]), numbers = now.map((a) => a.n);
    // Regression (a player, 2026-12-28): with 6 bars up Double Up said "Put up 3 bars. Double your bars (9 now)", and 18 stood.
    const to = now.find((a) => a.to !== undefined)?.to;
    const counts = to !== undefined ? ` (to ${to})` : numbers.length === 0 ? "" : b.ev === "calm" ? `: ${numbers[0]} less push now` : ` (${numbers.join(" and ")} now${whatFor(now)})`;
    const text = `${b.text}${counts}${b.tail ?? ""}`;
    numbered.push(b.joined === true ? `${numbered.pop()!}, and ${text}` : text);
  }
  const sentences = [...lead, ...numbered].map(sentence);
  // Regression (two players, 2026-12-28): from 2026-12-23 a dare did not say it, and they looked for the card they had played in the discard pile.
  if (face.keywords.includes("exhaust")) sentences.push(goneOncePlayed(game, card) ? GONE_FOR_GOOD : "Used up.");
  // A3 r1 (synthesis 9.6): core's `pocket`, a card that stays in his hand as the turn ends (Echo, Going Live).
  // A3 r2 (judge-true-text, minor): "Stays in your hand." after the act read as the card staying once played; core's
  // `pocket` keeps it only where it is not played.
  if (face.keywords.includes("pocket") && !holdsWholeDeck(game)) sentences.push("Stays until played.");
  // One that another keeps quiet says what it has saved, and that it is quiet now.
  const quiet = loud?.soFar === true ? amounts.find((a) => a.op === loud.op)?.hushed : undefined;
  if (quiet !== undefined) sentences.push(`Loud ${quiet} so far (quiet now).`);
  else if (loud !== null) sentences.push(sentence(beside([loud.op]).reduce((text, { n }) => `${text} (${n === 0 ? "quiet" : n} now)`, loud.text)));
  return sentences.join(" ");
}

/** The Loud a card's words say under the run's trophies, for the horn on its face: 0 for a quiet card, null for one the cage does not word. */
export const loudSaid = (game: Game, card: CardDef, tier: number, held?: readonly string[]): number | null => clausesOf(game, card, tier, held)?.loud?.n ?? null;

/** The numbers a hand card makes now, in its face's order: what its words say, played on `on` where a thing is named. */
export function cageAmounts(es: EncSim, uid: CardUid, on: EnemyUid | null = null): readonly AmountNow[] {
  const inst = es.run.deck[uid];
  const def = inst === undefined ? undefined : es.game.content.cards[inst.card];
  return inst === undefined || def === undefined ? [] : numbersNow(es.game, def, inst.tier, es.run.relics, { run: es.run, fight: es, inHand: uid, card: uid }, on);
}

/** What a hand card's horn says now, 0 for a quiet card, and what a hush keeps in of it (Hold It In). */
export function hornNow(es: EncSim, uid: CardUid): { readonly n: number; readonly hushed?: number } {
  const effect = faceNow(es, uid)?.effect ?? [];
  const at = effect.findIndex((o) => o.op === "mech" && o.id === CAGE && o.ev === "loud"), op = effect[at];
  const said = cageAmounts(es, uid).find((a) => a.op === at);
  return { n: said?.n ?? (op?.op === "mech" && typeof op.n === "number" ? op.n : 0), ...(said?.hushed === undefined ? {} : { hushed: said.hushed }) };
}

/** The biggest number on a card of his hand, as its words read now, its Loud and what its counts make now among them; 0 where they say none, and on a copy a card is played on to read its words. */
export function biggestOn(es: EncSim, uid: CardUid): number {
  const inst = es.run.deck[uid];
  const def = inst === undefined ? undefined : es.game.content.cards[inst.card];
  if (inst === undefined || def === undefined || onCopy()) return 0;
  const text = cageCardText(es.game, def, inst.tier, es.run.relics, { run: es.run, fight: es, inHand: uid, card: uid }) ?? "";
  return Math.max(0, ...(text.match(/\d+/g) ?? []).map(Number));
}

/** What a found card says under Same Again Porridge, in place of "Used up.". */
export const GONE_FOR_GOOD = "Gone for good.";

/** The cage's words that draw, or count what the card has drawn. */
const DRAWS: ReadonlySet<string> = new Set([...DRAWING, "barsByDrew", "barsByDrawn"]);

export { harder };

// ---- the rules, one an entry, as section 2 says them -------------------------------------------------------------

const t0 = CAGE_TUNING;

/**
 * How a burst rounds the share of a nerve it leaves as Fright, read from the burst itself (rules.ts `burstFright`) at a
 * nerve of 1, where any share short of a whole one is cut: ", rounded down", ", rounded up", or nothing for a whole share.
 */
function burstRounding(t: CageTuning): string {
  const exact = t.burstBps / 10000;
  if (Number.isInteger(exact)) return "";
  return burstFright(1, t) < exact ? ", rounded down" : ", rounded up";
}

/** How often a push is halved (ops/clean.ts `push`, and Velvet Rope's own beside it, ops/crowd.ts `pushIn`): the pair is worth having, and is said here (2026-12-24). */
const PUSH_HALVED = "However many cards or things halve a thing's push, it is halved once a turn at most. Velvet Rope's half comes on top.";

/** One rule an entry, as section 2 says it (13.1 `rules`), at the cage's draft numbers. */
export const CAGE_RULES: readonly MechRule[] = [
  { id: "cage.nerve", text: "A thing breaks once its Fright reaches the number shown on it, and runs. Nothing is killed, and Fright falls only when the cage is calmed or bursts, a thing gets out some other way, or a thing's own rule or move takes it off." },
  // Each thing's push is its own (`ThingData.push`): Fox Shield (Euclid) push as hard as a D-Class (Safe).
  { id: "cage.push", text: `Once in the cage, a thing pushes the bars with its own push, shown on it, whatever its class. Some push harder or softer for what you do or for who is in there with them, and it says how on them. ${PUSH_HALVED}` },
  { id: "cage.panic", text: "Fright past what a thing breaks at is extra push: in the cage every point of it pushes the bars one harder. A thing with none is calm. Calming the cage takes it off: Duck leaves each thing half its extra push, rounded down, and any other calm leaves none on what it calms." },
  // The owner, 2026-12-22: "adding a card that's kind of mid is a cost" (bag.ts).
  { id: "cage.bag", text: bagRule(FREE_CARDS) },
  { id: "cage.hand", text: "You draw five cards a turn. There is no energy: every card is free, and no card is played twice in a turn, unless something gives it back to you." },
  // Promise 14 (core `kept`, run/fence.ts `removable`), said as the Shop's page says why (content/index.ts `keptWhy`).
  { id: "cage.kept", text: "Every deck keeps its last Put Up Bars, its last Duck and its last Hello, Everybody!: every cage needs bars, a calm and a noise." },
  // Promise 13: index.ts `openingBlock`, under the tuning's switch.
  {
    id: "cage.first-hand",
    text: t0.firstHandBlock ? "The first hand of a fight holds a quiet Block card when your deck has one." : "The first hand of a fight is drawn as your deck was shuffled.",
  },
  // Promise 12's put-back (core `topdeck`) and L26's stacking: a card's draw takes only from below it (port.ts `drawBelowPutBack`).
  { id: "cage.put-back", text: "A card you put back goes on top of your draw pile and waits for your next hand: a card that draws takes only from below it. Put back another, and it goes on top of the first." },
  { id: "cage.loud", text: "When a card has done its act, everything not shut in takes its Loud number as Fright, in the cage or out. What the card itself frightens has it in its number already, unless the card frightens more than once or only by a count: then it comes on top. Some things do not hear it, and it says when on them. A quiet card makes no noise. Where a card says its noise is never more than a thing needs, it frightens the thing until it breaks, and no further. Cards that count this turn's Loud add up the Loud numbers of the cards you played this turn, each once however often it lands." },
  { id: "cage.run-in", text: "A thing runs into the cage the moment it breaks, after the card that did it. Some wait once broken, for another thing or for your next turn, and some go along with another whatever their Fright. Each says so on it. Almost no card can be aimed at a thing in the cage." },
  { id: "cage.door", text: "As your turn ends, if the bars cover the push in the cage, the door shuts on everything in it: one cell, out of the fight. Some get out as the door shuts, and some are held only by bars that stood before this turn. You see it before you end your turn. The cell takes every bar, and a new cage stands. An empty cage keeps its bars." },
  {
    id: "cage.short",
    text: `If the bars are short, you choose. Hold the door: you lose ${t0.doorPrice} health for each bar short, which Block does not stop, and the door shuts; this is not offered when that price alone would end the run, or when nobody would stay in. Or let the cage burst: everything in it gets out at ${shareOf(t0.burstBps / 100, "the Fright it breaks at")}${burstRounding(t0)}, or at what it had if that is less, with no extra push, and hits harder until a door shuts on it. On the things' turn, each hit of a thing that got out breaks a bar for each point first, and only what the bars do not take reaches you. Bars it does not break stay up.`,
  },
  { id: "cage.cornered", text: `A thing hits ${harder(t0.cornerBps)} for each burst it got out in, until a door shuts on it. A card that makes everything loose hit harder counts as one burst more.` },
  // cage/foes (2026-12-22): rules.ts `getOut`.
  { id: "cage.out", text: "Some things get out without a burst, or let another out, and each says so on it. What gets out that way is loose at half the Fright it breaks at, or at the Fright it had if that is less, with no extra push, and hits no harder for it. A thing gets out that way twice in a fight at most." },
  { id: "cage.their-turn", text: "On the things' turn everything not shut in acts, but what waits in the cage behind a door you kept open. A thing holding a prize loses that move, and so does a thing Cliffhanger stops." },
  // Promise 9's boss that counts (rules.ts `turnStartRules`, LN249): the count is the status Counted (content/statuses.ts).
  // A3 r1: "which never comes down" went with the pool, whose Lose Count lowers the count.
  // 2026-12-22: the rule named O5, whose own words say when hers rises (foes/director.ts). The manual quotes every rule and
  // names nothing met after Act 1.
  // 2026-12-28 (off-air.ts).
  { id: "cage.off-air", text: "A boss's name hangs in lit letters over the door. What frightens the boss puts them out, the first letter first, and the name says how much Fright it takes. Once a single turn has put them all out, the boss is off the air and loses its next move. As your next turn starts every letter is lit again." },
  { id: "cage.count", text: "Some things hit harder with each move they make, even one a prize takes. Others count only what their own words say." },
  { id: "cage.hype", text: "Hype stays from turn to turn, and falls only when a card spends it or you hold the door with it. Only the cards and trophies that name it use it." },
  { id: "cage.winds", text: "A thing that winds up holds that hit back for a turn. Its sign says what it will hit for, and its words say when: next turn or the turn after next. If it loses the turn it winds up in, it winds up again, and the hit comes a turn later." },
  { id: "cage.hider", text: "A hider's intent shows from the moment a card is aimed at it. A card's Loud alone does not find it." },
  // A4 r3 (the act-one author; LN703, LN716): each famous SCP keeps what it is known for as its rule.
  // 2026-12-25 (BRIEF 5.162): the owner's rule for SCP-173.
  { id: "cage.still", text: "SCP-173 counts the cards you play in a row that are not aimed at it. The third moves it as soon as that card is done: it hits you for 40, and the count starts again. A card aimed at it starts the count again too, and so does the end of your turn. A card's Loud alone is not a look." },
  { id: "cage.shy", text: "SCP-096 must not be looked at. It only sobs until you aim a card at it, and from then on it runs at you every turn. A card's Loud alone is not a look." },
  // A4 r3 (the integrator; LN698, LN701, LN741): the antimemetic field, one rule with two strengths (field.ts).
  { id: "cage.field", text: "While a thing with an antimemetic field is on the board, each card you play discards a random card from your hand once it is done, or with the Grey Man every second card you play in a turn. The field shows on the thing that has it, and ends when that thing is shut in." },
  // Promise 18 (13.5, G2: no card is refused by its target; index.ts `canPlay`, rules.ts `pickLock`, `pickRunner`).
  { id: "cage.picks", text: "A card you aim can go on any loose thing, and something else may step in front of it. One that acts on it twice or more counts each time as a card you aim at it, and its Loud lands once. A card that says which thing it takes picks that thing itself, and it cannot be played while no thing fits." },
  // A4 r3, the fixer (2026-12-21; LN746): a cell holds whichever shut it, A Hundred Days's too, and a thing that gets out
  // says so on it (content/act3/things.ts `HUNDRED_DAYS_ON`, each said in its hover; cage/gate.ts `gateCleared`). The rule
  // names no thing: the manual quotes every rule and names nothing met after Act 1 (the wiki check's "manual").
  // 2026-12-22 (one-hand.ts).
  { id: "cage.one-hand", text: "In some Unknown rooms you get one hand, and everything outside your cage is asleep. A card that frightens a thing wakes it, and noise does not. As your turn ends the door shuts as in any fight. Whatever bursts out hits you once, and so does the hardest of those awake outside. Then the room is over. It pays what its signs say, for what you shut in or for how hard your cage pushed as the door shut: every sign you reach, and no other prize money or cards. A sign for a second card is for the last one of your deck you played there. Frighten nothing, and you have walked on." },
  { id: "cage.win", text: "The fight is won when the last thing is shut in, or sooner where a thing says so on it. As it closes, each cell pays prize money by the square of how many are in it. You then choose from one card more than your fullest cell held: two at least, five at most, and always three after a Hard fight or a boss. A cell holds what is shut in it, whether the door or A Hundred Days shut it. Nothing gets out of a cell unless a thing says so on it, and that thing says what happens then." },
];

/** The share of its panic, in percent, that Duck leaves each thing. */
function keptByDuck(duck: CardDef): number {
  const calm = duck.type === "junk" ? undefined : cageOps(duck.base.effect).find((o) => o.ev === "calm");
  return calm?.n ?? 100;
}

/** What wakes the ones asleep in the cage under Shush Storage, and what they do then: the rule's sentence, and the page's. */
export const STORED_SAID = `They push nothing until a card of Loud ${STORAGE.loud} or more wakes them, and then each pushes ${STORAGE.push} until your turn ends.`;

/** The rules a deal changes, by id, each from the numbers the deal's file sets; null takes a rule out. */
export function cageRulesAt(game: Game): readonly MechRule[] {
  const said = new Map<string, string | null>();
  if (holdsWholeDeck(game)) {
    const plays = numberWord(game.content.economy.playsPerTurn.limit);
    said.set("cage.hand", `Your whole deck is your hand, and it stays there as your turn ends. You can play ${plays} cards a turn. There is no energy: every card is free. What you play waits in the discard pile until nothing you hold can be played.`);
    said.set("cage.first-hand", null);
  }
  if (holdsOne(game)) {
    said.set("cage.hand", `You hold one card. As you play it, the next comes up from your draw pile. You can always play it, even when it does nothing. There is no energy: every card is free, and no card is played twice in a turn, unless something gives it back to you. When Buffering comes up you can play no more cards this turn, and the cage bursts whatever your bars. It is never one of the first ${numberWord(CRISP.safe)} cards of a turn.`);
    said.set("cage.first-hand", null);
  }
  if (pairsOff(game)) said.set("cage.push", `Heads in the cage pair off in the order they run in, and a pair pushes the bars with its extra push alone. Whoever is left over pushes twice as hard, extra push too, until the next one runs in. A thing shows what it pushes with now, or what it would once it is in there. Some push harder or softer for what you do or for who is in there with them, and it says how on them. ${PUSH_HALVED}`);
  if (keepsSleepers(game)) said.set("cage.push", `${CAGE_RULES.find((r) => r.id === "cage.push")!.text} The intern and those you shut in last fight sleep in there all fight, and a card that counts everything in the cage counts each of them. ${STORED_SAID} No door, dare or prize money counts them.`);
  if (!firstBlockIsQuiet(game)) said.set("cage.first-hand", "The first hand of a fight holds a Block card when your deck has one.");
  const keeps = keptByDuck(game.content.cards[kindId("duck")]!);
  if (keeps !== keptByDuck(cardDefOf("duck"))) said.set("cage.panic", CAGE_RULES.find((r) => r.id === "cage.panic")!.text.replace("half its extra push", shareOf(keeps, "its extra push")));
  const free = freeCards(game);
  if (free !== FREE_CARDS) said.set("cage.bag", free === null ? null : bagRule(free));
  if (said.size === 0) return CAGE_RULES;
  return CAGE_RULES.flatMap((r) => {
    const text = said.get(r.id);
    return text === null ? [] : [text === undefined ? r : { ...r, text }];
  });
}

// ---- the narration's lines ----------------------------------------------------------------------------------------

/**
 * The words for one of the cage's events, naming the things it is about where `names` gives them, else "a thing". What
 * `n` is, by event, as the rules emit it (rules.ts): `shut` the head count; `held` the health paid; `burst` the things let
 * out; `locked` the heads (1), or the days on the cell's door where they are more; `cut`, `barsUp`, `barsDown` the bars;
 * `hypeUp`, `hypeSpent` the Hype; `panicked` the Fright that went past its nerve; `calmed` the panic a calm took off.
 * Every other event's `n` is not said.
 * Null for an event the cage does not have.
 */
export function cageLine(ev: string, n: number, names: readonly string[] = []): string | null {
  const who = names.length > 0 ? nameList(names) : null;
  const one = names.length <= 1;
  const verb = (single: string, more: string): string => (one ? single : more);
  const it = who ?? "A thing";
  switch (ev) {
    case "ran":
      return `${it} ${verb("runs", "run")} into the cage.`;
    case "shut":
      return `The door shuts on ${numberWord(n)}${who === null ? "" : `: ${who}`}.`;
    case "held":
      // Its price is the chassis's line after it (T5 r7, looker-screen S4: told twice, the loss first).
      return "You hold the door.";
    case "burst":
      return n === 0 ? "The cage bursts." : `The cage bursts, and ${who ?? numberWord(n)} ${n === 1 && one ? "gets" : "get"} out.`;
    case "locked":
      return `${it} ${verb("is", "are")} shut in a cell of ${verb("its", "their")} own${n > 1 ? ` for ${numberWord(n)} days` : ""}.`;
    case "calmed":
      // There, There calms the one thing it names.
      if (who !== null) return n === 0 ? `${it} has no extra push to calm.` : `${it} calms down: ${n} extra push comes off.`;
      // What came off, for Duck leaves half; `cageSay` adds what stays (LN743). A calm with nothing to take says so.
      return n === 0 ? "The cage calms, but there is no extra push in it." : `The cage calms: ${n} extra push comes off.`;
    case "cut":
      return `${it} ${verb("cuts", "cut")} ${n} ${barsNoun(n)} off the cage.`;
    case "arrived":
      return `${it} ${verb("comes", "come")} in.`;
    case "found":
      return `${it} ${verb("is", "are")} found, and ${verb("its", "their")} intent shows.`;
    case "prized":
      // The move it loses is the chassis's line (Words.hesitates: "loses its next move"), told as the prize lands; this
      // line says only the prize (T5 r5 triage F10: one event was told twice a thing).
      return `${it} ${verb("takes", "take")} the prize.`;
    // The move it loses is the chassis's line, as a prize's is.
    case "fell":
      return `${it} ${verb("falls", "fall")} off whoever ran in, and ${verb("lies", "lie")} on the floor.`;
    case "faced":
      return `${it} saw you look, and ${verb("runs", "run")} at you every turn from now on.`;
    case "panicked":
      // Told as the Fright lands, which may be before the thing runs in (T5 r7, looker-first-timer F11: "pushes harder in
      // the cage" came before "runs into the cage"); the cage's line says what it pushes with once it is in.
      return `${it} ${verb("takes", "take")} ${n} Fright more than ${verb("it breaks", "they break")} at: ${n} extra push.`;
    case "barsUp":
      return `You put up ${n} ${barsNoun(n)}.`;
    case "barsDown":
      return `You take down ${n} ${barsNoun(n)}.`;
    case "hypeUp":
      return `You gain ${n} Hype.`;
    case "hypeSpent":
      return `You spend ${n} Hype.`;
    case "power":
      return "It lasts the rest of the fight.";
    case "megaphone":
      return "For the rest of this turn, cards you aim frighten 1 more for each Hype.";
    case "louder":
      return `For the rest of this turn, only ${who ?? "it"} hears your noise, ${timesWord(1 + n)} over.`;
    // T5 r7, looker-first-timer F1: a door takes the bars, and the line says so.
    case "taken":
      return `The cell takes ${n} ${barsNoun(n)}.`;
    // T5 r7, looker-first-timer F2: what the cells pay as the fight is won, and why.
    case "paid":
      return `Your cells pay ${n} prize money: each pays the square of how many are in it.`;
    // A one-hand room's prize money (one-hand.ts); what else its signs pay is chosen on the next page.
    case "paidRungs":
      return `What you shut in pays ${n} prize money.`;
    // A4 r1 (the fixer): a room's optional step done; the cage's own line names it (steps.ts `pay`).
    case "step":
      return "Bonus done.";
    // A4 r3 (the act-three author; cage/gate.ts): the front gate's chain.
    case "unlocked":
      // 2026-12-21, LN696: his line as he first gets out, the owner's exact words (content/act3/script.ts `UNLOCKED_SAYS`).
      return `He unlocks his own cell from the inside and says, "${UNLOCKED_SAYS}" Then he changes.`;
    case "script":
      // Each line is said in its own words as it plays (gate.ts `say`); this is the line where they cannot be.
      return "The script plays on.";
    case "derealized":
      return n === 1 ? "The limb still loose fades out of this world." : `The ${numberWord(n)} limbs still loose fade out of this world.`;
    // SCP-3125's second fight (2026-12-25; cage/gate.ts, field.ts, beast-mode.ts).
    case "fieldUp":
      return `SCP-3125's field grows: it now takes ${numberWord(n)} cards for each one you play.`;
    case "fieldGone":
      return "The antimemetic field is gone.";
    case "beastMode":
      return BEAST_MODE_SAYS;
    case "replaced":
      return `${BEAST_MODE}: you draw ${n === 1 ? "a card in its place" : `${numberWord(n)} in their place`}.`;
    // The move it loses is the chassis's line, as a prize's is.
    case "stunned":
      return `${it} ${verb("is", "are")} stunned.`;
    case "offAir":
      return `${it} ${verb("is", "are")} off the air.`;
    case "ruthComes":
      return `${castName("keeper")} comes in and sits down at the terminal.`;
    case "terminalWakes":
      return "The terminal wakes up.";
    // A4 r3 (the integrator; cage/field.ts): the line the field's discard tells names the card (`fieldLine`); this is
    // the line where it cannot.
    case "field":
      return "The antimemetic field discards a card from your hand.";
    // A4 r3 (the integrator; LN704, LN717, LN719): a thing breaking out spends its hit on the bars first. 2026-12-24: and
    // so does one that hits him in the cage, which is not getting out.
    case "breaks":
      return `${it} ${verb("breaks", "break")} ${n} ${barsNoun(n)}.`;
    // The Hard tuning (2026-12-22): the Doorman's doors.
    case "swung":
      return `The door swings back on ${who ?? "him"}: ${n} Fright.`;
    case "keyHung":
      return `A door opens in ${who === null ? "his" : `${who}'s`} coat${n > 1 ? `, ${numberWord(n)} now` : ""}.`;
    case "keyTurned":
      return `${who ?? "He"} reaches through a door in his coat, and his hits land ${n} harder.`;
    case "allOne":
      return `What is shut in was part of ${who ?? "him"}: ${n} Fright.`;
    // The deals' (deals.ts): the line that names the card gone is said there; this is the line where it cannot be.
    case "awaits":
      return "Whoever you called is not in yet, so the door stays open.";
    case "worksTwice":
      return "Your viewers picked it: it works twice.";
    case "passedOver":
      return "The card your viewers picked is used up.";
    case "sitsDown":
      return `${it} stays in the cage.`;
    case "sitsOut":
      return `${it} got out after ${n} ${n === 1 ? "room" : "rooms"}.`;
    case "back":
      return n === 1 ? "The card you played is back in your hand." : `The ${numberWord(n)} cards you have played are back in your hand.`;
    case "gone":
      return "The card you played is gone for good.";
    case "woken":
      return n === 1 ? "The intern asleep in the cage wakes up." : `The ${numberWord(n)} asleep in the cage wake up.`;
    // A thing's own rule is said in its own words as it acts (foes/words.ts); this is the line where they cannot be.
    case "sign":
      return `${it} ${verb("does", "do")} what only ${verb("it does", "they do")}.`;
    case "idle":
      return IDLE_SAID[IDLE_WHY[n] ?? "noCard"];
    // T5 r7, looker-screen S3: a trophy that changes a number names itself where it changes it.
    case "tinHype":
      return `${TROPHIES.biscuit.name}: you start the fight with ${n} Hype.`;
    case "ringHype":
      return `Ring Light: you gain ${n} Hype.`;
    case "pleaserHype":
      return `Crowd Pleaser: you gain ${n} Hype.`;
    case "bullhorn":
      return `The Bullhorn: this card is Loud ${n}.`;
    case "indoor":
      return "Indoor Voice: a card of Loud 1 makes no noise.";
    case "confetti":
      return `Confetti Cannon keeps ${n} Hype.`;
    case "popper":
      // A3 r1 (B8): it draws on every such card, so its line says this one.
      return `Party Popper: a card of Loud ${n} or more, so you draw a card.`;
    // T5 r9, looker-screen S5: four more effects name themselves where they change a number.
    case "earplugs":
      return "Earplugs: the noise does not reach the cage.";
    case "wildHype":
      return `The Crowd Goes Wild: you gain ${n} Hype.`;
    case "megaphoneHit":
      return `Star Power: ${who ?? "it"} ${verb("takes", "take")} your ${n} Hype as Fright.`;
    case "spareKey":
      return `Many-Armed Coat: holding the door costs ${n} health a bar.`;
    default:
      // A3 r1: a family's own event ("dread:ticked") is said by its family.
      return poolLine(ev, n, names);
  }
}

/** Why a card word did nothing (the `idle` event; T5 r7, looker-screen S9), as a player reads it. */
export const IDLE_SAID: Readonly<Record<IdleWhy, string>> = {
  emptyCage: "The cage is empty: there is nothing in it to read.",
  noPanic: "Nothing in the cage has extra push: there is none to read.",
  noPush: "Nothing in the cage pushes: there is no push to read.",
  noBars: "No bars are up: there are none to take down or double.",
  noHype: "You have no Hype to read.",
  // T5 r9 (looker-rules 1, looker-screen S2, looker-first-timer F1): Trending below its Hype said there was none.
  fewHype: "Too little Hype to draw a card.",
  // A card put back waits on the draw pile for the next hand (cage.put-back), so a draw that finds only those says "this turn".
  noCard: "There is no card left to draw this turn.",
  noStatus: "It has no mark on it, so it takes no Fright for one.",
  noFright: "It has no Fright to double.",
  // T5 r8, looker-screen S5: Slam the Door that shuts nothing says the door stays open, and why.
  shutEmpty: "The cage is empty, so the door stays open.",
  shutShort: "The bars are short, so the door stays open.",
  shutStays: "Nobody in the cage can be shut in, so the door stays open.",
};

/** The cage's line for one of its events (core `tell`): "A thing runs into the cage." "The door shuts on two." "The cage bursts." Null for another module's. */
export function cageTell(ev: MechEvent, words: Words): string | null {
  void words;
  return ev.by === CAGE ? cageLine(ev.ev, ev.n) : null;
}

/**
 * A thing by its name as the Enemies list names it: with its number beside another of its name ("D-Class 2"), and
 * under the game's `foeNumbers: "twins"` alone without one ("Site Security"). "thing 2" once it is off the board. The
 * number is its place among those of its name, from 1. Regression (a first-time player, 2026-12-22): it was its place
 * among all that came, so two moths beside SCP-173 were D-Class 2 and D-Class 3, and there was no D-Class 1.
 */
export function thingName(es: EncSim, uid: number): string {
  // Those on the board and those shut in this fight, as core's `foeName` counts twins (T5 r7, looker-screen S5 and
  // looker-first-timer F6: once a twin was shut in, the cage's lines dropped the other's number while the Enemies list
  // kept it).
  const nameOf = (x: { readonly enemy: string; readonly cast: string | null }): string => x.cast ?? es.game.content.enemies[x.enemy as EnemyId]?.name ?? x.enemy;
  const all = [
    ...es.enc.enemies.map((e) => ({ uid: e.uid as number, name: nameOf(e) })),
    ...es.enc.defeated.flatMap((d) => (d.caged === undefined ? [] : [{ uid: d.caged as number, name: nameOf(d) }])),
  ];
  const e = all.find((x) => x.uid === uid);
  if (e === undefined) return `thing ${uid}`;
  if (wordsOf(es.game).foeNumbers !== "twins") return `${e.name} ${uid}`;
  if (!all.some((x) => x.uid !== e.uid && x.name === e.name)) return e.name;
  // One that ran off for good has no uid here; it came before, and the others keep the numbers they had beside it. One
  // that fell over (types.ts `CageState.fell`) or moved out (You Won a House!) has, and stood among them.
  const s = stateOf(es), known = [...(s?.fell ?? []), ...(s?.movedOut ?? []).map((x, i) => ({ uid: s!.movedUids?.[i] ?? 0, enemy: x.enemy }))].filter((x) => nameOf({ enemy: x.enemy, cast: null }) === e.name);
  const gone = es.enc.defeated.filter((d) => d.caged === undefined && nameOf(d) === e.name).length - known.length;
  return `${e.name} ${1 + gone + [...all.filter((x) => x.name === e.name), ...known].filter((x) => x.uid < e.uid).length}`;
}

/**
 * An event's words with the thing it is about named ("D-Class 1 runs into the cage."), for the port's `say` (core
 * `emitMech`), which can read the board where `tell` cannot. A count a card raised is told with its new total, as
 * Block is ("You put up 6 bars, to 12.", "SCP-076-2 counts your cards, and the cage takes 3 panic, to 5.").
 */
export function cageSay(es: EncSim, s: CageState, ev: string, n: number, foe?: number): string | null {
  // A name over the door is one for all who have it (SCP-3199).
  const named = ev === "offAir" ? es.enc.enemies.find((e) => (e.uid as number) === foe) : undefined;
  const line = cageLine(ev, n, foe === undefined ? [] : [named === undefined ? thingName(es, foe) : enemyDef(es.game.content, named.enemy).name]);
  if (line === null) return null;
  // Panic said with its total, so a second card's panic on one thing is not the first line again (T5 r8,
  // looker-first-timer F7: "takes 1 Fright past its nerve: 1 panic." twice for one card).
  if (ev === "panicked" && foe !== undefined) return line.replace(/: \d+ extra push\.$/, `: extra push ${s.panic[key(foe)] ?? n}.`);
  // A calm that leaves some (Duck's) says how much still pushes (LN743).
  const stays = ev === "calmed" && foe === undefined ? s.inCage.reduce((sum, uid) => sum + (s.panic[key(uid)] ?? 0), 0) : 0;
  if (stays > 0) return `${line.slice(0, -1)}, and ${stays} stays.`;
  const hype = HYPE_GAINS.has(ev);
  // Hype is on the screen only while a card in the deck reads it (`cageView`): with none, the line says so and tells no
  // total that no screen shows (T5 r7, looker-screen S2, looker-first-timer F3). It is said at the fight's first Hype,
  // once: with no reader nothing spends it, so Hype never falls back to none (T5 r8, looker-screen S11: one step said it
  // twice).
  if (hype && !hypeShown(deckWords(es), trophiesOf(es))) return s.hype - n <= 0 ? `${line} No card in your deck reads Hype yet.` : line;
  const total = ev === "barsUp" ? s.bars : hype && ev !== "tinHype" ? s.hype : null;
  return total === null ? line : `${line.slice(0, -1)}, to ${total}.`;
}

/** The events that tell a gain of Hype; the page counts it up by them as they are told (client/slice.tsx). */
// A3 r2 (judge-true-text, minor): the families' and the trophies' gains of Hype too, so each says its new total, and a deck
// with no reader says so.
export const HYPE_GAINS: ReadonlySet<string> = new Set(["hypeUp", "tinHype", "ringHype", "pleaserHype", "wildHype", "show:camera", "show:stream", "show:filmed", "trophies:foam_finger", "trophies:catch_release", "trophies:laugh_track", "trophies:studio_audience", "plain:mixed_bag"]);

// ---- the end-turn control ------------------------------------------------------------------------------------------

/** The cage's state in a fight, or null before it keeps one. */
const stateOf = (es: EncSim): CageState | null => (es.enc.mech?.[CAGE] as unknown as CageState | null | undefined) ?? null;

/** What ending the turn does now, as the screen and the control say it (2.5, 2.6; promise 10). */
export type DoorForecast = {
  /** Things in the cage as the door judges it: what runs in as his turn ends is among them (foes/forecast.ts). */
  readonly heads: number;
  /** On how many the door shuts, where one of `heads` stays in the cage (videos.ts); absent where it is all of them. */
  readonly shuts?: number;
  /** Bars short of the push (0: they hold). */
  readonly short: number;
  /** `press`: the door shuts, the cage bursts, or the cage is empty and nothing happens. `holds`: nobody is in there but what stays (cage/foes `stays`), and the bars hold it. `open`: his foot is in the door, and who is in there waits (2026-12-24). */
  readonly press: "shut" | "burst" | "none" | "holds" | "open";
  /** His foot is in the door this turn (Foot in the Door), so a door he holds has it out first; absent otherwise. */
  readonly foot?: true;
  /** What stays in the cage (cage/foes `stays`; 2026-12-24), by uid: `hits`, what it hits for past the bars if he lets it burst, before his Block. Absent with nothing in there for good. */
  readonly stays?: { readonly uid: number; readonly hits: number };
  /** `hold`: the health it costs, or null where it is not offered. */
  readonly hold: number | null;
  /** The Hype it takes first, before any of that health (Crowd Barrier; 2026-12-24); absent where it takes none. */
  readonly hype?: number;
  /** A short cage's hold that is not offered because its price would end the run: that price, else null (T5 r7, F5). */
  readonly holdOff: number | null;
  /** A short cage's hold is not offered because everything in it would get out as the door shuts (cage/foes; 2026-12-22); absent otherwise. */
  readonly keepsNobody?: true;
  /** The bars a door that shuts as the turn ends takes (T5 r7, F1); 0 where none shuts. */
  readonly takes: number;
  /** The bars a held door would leave up, where it leaves any (No Bar Wasted, 2026-12-24); absent with none. */
  readonly leaves?: number;
  /** Who of the cage slips the door and is not in its cell (cage/foes; 2026-12-22): the one that shuts as the turn ends, or, with the bars short, the one he would hold; absent with none. */
  readonly slips?: readonly number[];
  /** The cage as the door will judge it, where something walks in or is taken out before it (cage/foes; 2026-12-22): its bars, its push and who is in it. Absent: as it is now. */
  readonly then?: { readonly bars: number; readonly push: number; readonly inside: readonly number[] } & Beside;
};

/** What holds your door beside the bars that stand, this turn (rules.ts `besideOf`; 2026-12-24): each absent with none. */
export type Beside = {
  /** What the loose things' push counts for as bars (Tug of War). */
  readonly pull?: number;
  /** Your Block, all of it, which stays Block (Brace Yourself). */
  readonly braced?: number;
};
function besideShown(s: CageState, port: CagePort, ctx: RuleCtx): Beside {
  const { pull, braced } = besideOf(s, port, ctx);
  return { ...(pull === 0 ? {} : { pull }), ...(braced === 0 ? {} : { braced }) };
}

/** The door's forecast from the cage and the board, read through the rules. */
function doorForecast(s: CageState, port: CagePort, ctx: RuleCtx): DoorForecast {
  const inside = shutsOn(s);
  const by = short(s, port, ctx);
  const press = s.inCage.length === 0 ? "none" : by > 0 ? "burst" : inside === 0 ? "holds" : ajarNow(s) ? "open" : "shut";
  const push = cagePush(s, port, ctx);
  const huge = port.things().find((th) => foeStays(s, th.uid));
  const slips = press === "none" || press === "open" ? [] : slipping(s, port, ctx, { held: press === "burst", mid: false, own: null }).map((x) => x.uid);
  const shuts = press === "shut" ? inside - slips.length : inside;
  // Whoever sits in there counts in every cell, and gets out with the others (videos.ts).
  const heads = shuts > 0 || press === "burst" ? shuts + sitsHeads(s) : shuts;
  const off = holdRefused(s, port, ctx);
  const hold = off === null ? holdPrice(s, port, ctx) : null;
  const hype = hold === null ? 0 : hypeHeld(s, port, ctx).hype;
  const holdOff = off === "would-end-run" ? holdPrice(s, port, ctx) : null;
  // As rules.ts `door` takes them (`barsLeftBy`): every bar, or all but the share of the surplus it keeps.
  const beside = besideBars(s, port, ctx);
  const takes = press === "open" ? brokenOpen(s, port, ctx) : press === "holds" ? (huge === undefined ? 0 : s.bars - barsLeftStanding(push, s.bars, beside)) : press !== "shut" ? 0 : s.bars - barsLeftBy(s, ctx, { held: false, mid: false }, push, s.bars, beside);
  const leaves = hold === null || inside === 0 ? 0 : barsLeftBy(s, ctx, { held: true, mid: false }, push, s.bars, beside);
  const stays = huge === undefined ? {} : { stays: { uid: huge.uid, hits: Math.max(0, pushOf(s, port, ctx, huge) - s.bars) } };
  return { heads, ...(press === "shut" && heads !== shuts ? { shuts } : {}), short: by, press, ...(footNow(s) ? { foot: true } : {}), ...stays, hold, ...(hype > 0 ? { hype } : {}), holdOff, ...(off === "keeps-nobody" ? { keepsNobody: true } : {}), takes, ...(leaves > 0 ? { leaves } : {}), ...(slips.length > 0 ? { slips } : {}) };
}

/**
 * What ending the turn does in a fight now, or null before the cage keeps a state (the dare reads it: T5 r7, S6). `spare`: the bars past the push, which a bet on a tight door reads (2026-12-22).
 * `counts`: what its `heads` count as at the door (rules.ts `headsOf`), which a bet on heads reads (2026-12-24).
 */
export function endForecast(es: EncSim): (DoorForecast & { readonly spare: number; readonly counts: number }) | null {
  // Another defining module (a test's stand-in) keeps a state of its own, with no door to forecast.
  if (es.game.rules.mechanics.defining.rules !== CAGE_RULES) return null;
  const now = stateOf(es);
  if (now === null) return null;
  const door = atTheDoor(es);
  const [s, port, ctx] = [stateOf(door)!, cagePort(door, null), ruleCtx(door)];
  const push = cagePush(s, port, ctx);
  const beside = besideBars(s, port, ctx);
  const moved = s.bars !== now.bars || push !== cagePush(now, cagePort(es, null), ctx) || beside !== besideBars(now, cagePort(es, null), ctx) || s.inCage.join() !== now.inCage.join();
  const f = doorForecast(s, port, ctx);
  const counts = caged(s, port).reduce((n, th) => n + (f.press === "shut" && f.slips?.includes(th.uid) === true ? 0 : headsOf(s, th, ctx)), f.heads > 0 ? sitsHeads(s) : 0);
  return { ...f, spare: Math.max(0, s.bars + beside - push), counts, ...(moved ? { then: { bars: s.bars, push, inside: s.inCage, ...besideShown(s, port, ctx) } } : {}) };
}

/** The moves that bring more into a room, or back into it. */
const BRINGS: ReadonlySet<string> = new Set<CageEnemyEv>(["call", "burn", "lays"]);

/**
 * The most heads the next door could shut in, counted as it counts them (rules.ts `headsOf`): everybody in the room and in
 * the cage but whom no door shuts in. Null where that can still grow: more are on their way, or one of them brings more, or
 * a card he has makes one count as two. Null too before the cage keeps a state.
 */
export function mostAtDoor(es: EncSim): number | null {
  const s = es.game.rules.mechanics.defining.rules === CAGE_RULES ? stateOf(es) : null;
  if (s === null) return null;
  const comes = es.enc.waves.some((w) => w.came === 0 && w.due !== null) || (s.waiting?.length ?? 0) > 0 || caseDataOf(es.game, es.enc.caseId).gate !== undefined;
  const brings = es.enc.enemies.some((e) => enemyDef(es.game.content, e.enemy).pattern.actions.some((a) => a.effect.some((op) => op.op === "mech" && op.id === CAGE && BRINGS.has(op.ev))));
  const port = cagePort(es, null), ctx = ruleCtx(es);
  if (comes || brings || port.deck().some((c) => cageOps(faceOf(es.game, es.run, c.uid as CardUid)?.effect ?? []).some((o) => o.ev === "guest"))) return null;
  return port.things().reduce((n, th) => n + (foeStays(s, th.uid) || sits(s, th.uid) ? 0 : headsOf(s, th, ctx)), sitsHeads(s));
}

/** The panic in the cage as the door at this turn's end will judge it (a dare on a clean break reads it beside the door's forecast). */
export function panicNow(es: EncSim): number {
  return stateOf(es) === null ? 0 : panicIn(stateOf(atTheDoor(es))!);
}

/** The cards in his hand as the door at this turn's end will count them, less one SCP-106 takes with him (rules.ts `handAtDoor`). */
export function handAtEnd(es: EncSim): number {
  if (stateOf(es) === null) return es.enc.piles.hand.length;
  const door = atTheDoor(es);
  return handAtDoor(stateOf(door)!, cagePort(door, null));
}

/** Said beside a price in health that Block does not stop: a held door's, on the page (client/cage.tsx `doorTakes`) and in the text game. */
export const PAST_BLOCK = "past your Block";

/** What holding the door takes, his Hype first (`DoorForecast.hype`): "take 4", "pay 3 Hype", "pay 3 Hype, take 4". */
const holdTakes = (f: Pick<DoorForecast, "hold" | "hype">): string => (f.hype === undefined ? `take ${f.hold}` : `pay ${f.hype} Hype${f.hold === 0 ? "" : `, take ${f.hold}`}`);

/**
 * The control's words for a payload, given the door's forecast (or none, off a fight): LN17, LN24, it says what it does.
 * `walks`: in a room one hand long, whether ending the turn only walks on (one-hand.ts `walksOn`; as asked, 2026-12-24).
 */
function doorName(payload: DoorPayload | string, f: DoorForecast | null, walks: boolean | null = null): string {
  if (payload !== "hold" && f !== null && walks !== null && f.press !== "open") return walks ? "Walk on" : `Shut the door${f.press === "none" ? "" : f.press === "shut" ? ` on ${shutsOnSaid(f)}` : `: ${burstsName(f)}`}`;
  if (payload === "hold") return `End turn: hold the door${f?.foot === true ? ", foot out" : ""}${f === null || f.hold === null ? "" : ` (${holdTakes(f)})`}`;
  if (f === null || f.press === "none") return "End turn";
  if (f.press === "shut") return `End turn: shut the door on ${shutsOnSaid(f)}`;
  // As asked, 2026-12-24, in these words.
  if (f.press === "open") return "End turn: the door stays open";
  if (f.press === "holds" && f.takes === 0) return "End turn: the bars hold";
  if (f.press === "holds") return `End turn: the bars hold (${f.takes} ${f.takes === 1 ? "breaks" : "break"})`;
  if (f.stays !== undefined && f.heads === 0) return `End turn: the bars give (it hits for ${f.stays.hits})`;
  return `End turn: ${burstsName(f)}`;
}
const shutsOnSaid = ({ heads, shuts = heads }: Pick<DoorForecast, "heads" | "shuts">): string => (shuts === 0 ? "nobody" : numberWord(shuts));
const burstsName = (f: DoorForecast): string => `the cage bursts (${f.heads} ${f.heads === 1 ? "gets" : "get"} out)`;

/** `walksOn` with the cage as this turn's end will judge it. */
export function walksNow(es: EncSim): boolean | null {
  const s = stateOf(es);
  return s === null ? null : walksOn(es, s, stateOf(atTheDoor(es))!.inCage);
}

/**
 * The end-turn control's words for a payload in the fight under way (`endTurn.name`; LN17, LN24: it says what it does):
 * "End turn: shut the door on two", "End turn: hold the door (take 4)", "End turn: the cage bursts (2 get out)", and
 * plain "End turn" for an empty cage; in a room one hand long "Walk on", "Shut the door", "Shut the door on two".
 */
export function payloadName(payload: DoorPayload | string, fight?: EncSim): string {
  return fight === undefined ? doorName(payload, null) : doorName(payload, endForecast(fight), walksNow(fight));
}

const NO_NOISE = ", and its noise would frighten nothing";

/** Why a payload is refused now (`endTurn.problem`'s words), and why a card cannot be played (`canPlay`'s). */
export const REFUSED = {
  hold: (why: HoldRefused): string =>
    ({
      "not-short": "There is nothing to hold: the bars hold, or the cage is empty.",
      "would-end-run": "Holding the door would cost the last of your health.",
      "keeps-nobody": "Holding the door would keep nobody in.",
      "no-held-door": "The door cannot be held in this fight.",
    })[why],
  /** "Walk on" typed where ending the turn would do more (one-hand.ts `walksOn`). */
  walk: (): string => "You can't walk on now: somebody is awake, or something is in the cage.",
  unknown: (payload: string): string => `"${payload}" does not end the turn: press, or hold the door.`,
  /** A press typed as what it does (`shut`, `burst`) where press would do `does`: what the end of the turn does now. */
  press: (typed: "shut" | "burst", does: DoorForecast["press"], s: CageState): string =>
    `${typed === "shut" ? "The door would not shut" : "The cage would not burst"}: ${does === "none" ? "the cage is empty, so ending the turn shuts nothing" : does === "open" ? footIn(s) : does === "holds" ? "the bars hold, and nobody in the cage can be shut in" : does === "shut" ? "the bars hold, so ending the turn shuts the door" : "the bars are short, so pressing on lets the cage burst"}.`,
  // A card's refusal is said after "cannot play:", lower case as core's are (T5 r7, looker-screen S11).
  lockEmpty: (empty = true): string => (empty ? "the cage is empty: there is nothing to shut in a cell of its own" : NOBODY_TO_SHUT),
  pushEmpty: (): string => "the cage is empty: there is no push to read",
  runNone: (): string => "no loose thing is halfway to breaking",
  // In these words, as asked (2026-12-24).
  nobodyElse: (): string => "nobody else is here",
  // I'll Pay You to Get In (2026-12-24): nobody loose would walk in for what he has, or whatever he paid.
  tooDear: (least: number, has: number): string => `the cheapest here asks ${least} prize money, and you have ${has}`,
  allKept: (): string => "something keeps every loose thing from walking in",
  // Nobody is loose but SCP-4723, in his own words (foes/suit.ts).
  goesOver: (name: string): string => `it goes over ${name}: only noise and cards you don't aim reach him`,
  // You Won a House! (2026-12-24): where nobody can wait for him in the next fight, and who does not move.
  noHouse: { boss: "your next fight is a boss's, and nobody can wait for you there", act: "your next fight is in the next act, and nobody can wait for you there", last: "this is your last fight, so nobody can wait for you in the next" } satisfies Readonly<Record<NoHouse, string>>,
  staysHome: (): string => "a boss never moves out",
  // In these words, as asked (2026-12-24): with the last one gone too, a fight was won for whoever waited to have it in the next.
  lastStays: (): string => "the last one stays",
  // A used-up card that would do nothing now (cage.picks' edge, index.ts `spentForNothing`): its own act's reason, and
  // its noise's where it has a Loud (a card of Loud 1 under Indoor Voice).
  hypeNone: (loud = false): string => `you have no Hype to double${loud ? NO_NOISE : ""}`,
  nothing: (): string => "it would do nothing now",
  /**
   * A bare "End turn" typed where the control offers two ends, a burst and a hold (T5 r7, looker-screen S1: it played the
   * burst; round 4's S29): it names both.
   */
  bare: (f: DoorForecast): string => `the turn can end two ways now: type "${doorName("press", f)}" or "${doorName("hold", f)}"`,
};

// ---- what a player sees of the cage ------------------------------------------------------------------------------

/**
 * A mark the cage keeps on a thing (not a core status; ask T4-cage-marks): its chip's name and its hover's words, and
 * `n` where the mark stacks (A3 r1, B7: Jumpy N).
 */
export type ThingMark = { readonly id: "spooked" | "prize" | "hiding" | "doors" | "keys" | "stopped" | "halved" | "still" | "net" | "turn" | "paired" | "leftOver" | "moved" | "sits" | "called"; readonly name: string; readonly tip: string; readonly n?: number };

/**
 * A mark of a pool family's on a thing (A3 r1: Creeped Out, Special Guest, Jittery, On Camera): one of the family's counts
 * that stands on each foe (core `CountDef`, `on: "foe"`), by its id and name, its number on this thing, and the
 * family's sentence for it as the chip's hover. Drawn as a chip once graphics gives each its glyph (asks A3-chip-*).
 */
export type FamilyMark = {
  readonly id: "creeped" | "jittery" | "onCamera" | "guest";
  /** What its chip is titled: its name and number, or what it does to this thing where the cards have no word for it (2026-12-23). */
  readonly title: string;
  readonly n: number;
  readonly tip: string;
  /** The Fright it brings this thing with his next card, whatever the card (Creeped Out before the turn's first); absent for none. */
  readonly lands?: number;
};

export const MARKS: Readonly<Record<Exclude<ThingMark["id"], "doors" | "keys" | "net"> | "hidingCaged" | "sitsNext", ThingMark>> = {
  spooked: { id: "spooked", name: "Jumpy", tip: "Every Loud lands on it one extra time, until a door shuts on it." },
  // T5 r8, looker-first-timer F5: "Prize: it holds a prize: ..." said its name twice.
  prize: { id: "prize", name: "Prize", tip: "It loses its next move." },
  hiding: { id: "hiding", name: "Hiding", tip: "Its intent shows once you aim a card at it." },
  // The clean break's two (2026-12-22): Cliffhanger's stop, and a push There, There halved.
  stopped: { id: "stopped", name: "One short", tip: "It stopped 1 short of breaking, and it loses its next move." },
  halved: { id: "halved", name: "Half push", tip: "It pushes half as hard this turn." },
  still: { id: "still", name: "No push", tip: "It does not push this turn." },
  // You Won a House! (2026-12-24): one who came along from an earlier fight.
  moved: { id: "moved", name: "Moved in", tip: "It moved out of an earlier fight and waited for you here." },
  // LAST TO LEAVE THE CAGE (2026-12-27; videos.ts).
  sits: { id: "sits", name: "Last to leave", tip: "It stays in your cage: it counts in every cell and pushes 1 more each room. If the cage bursts, it is gone." },
  sitsNext: { id: "sits", name: "First in", tip: "As the door shuts, this one stays in your cage." },
  // ONE MORE! (2026-12-28; videos.ts).
  called: { id: "called", name: "One more", tip: "You called it to the door, so it counts as two in its cell." },
  // A Cell for Two (2026-12-22; rules.ts `pairOf`).
  paired: { id: "paired", name: "Paired", tip: "It has someone in there with it, so only its extra push counts." },
  leftOver: { id: "leftOver", name: "Left over", tip: "It has nobody in there with it, so it pushes twice as hard, extra push too." },
  // The Doorman Unlocked and what he let in take turns (2026-12-22; gate.ts `takeTurns`).
  turn: { id: "turn", name: "Waits its turn", tip: "The Doorman's big hit comes this turn, so it makes no move." },
  // In the cage almost no card can aim at it (promise 3; Trick or Treat does), so its hint says what holds there (T5 r7, looker-screen S8).
  hidingCaged: { id: "hiding", name: "Hiding", tip: "Its intent stays hidden while it is in the cage, where almost no card can be aimed at it." },
};

/**
 * What waits behind the Doorman's doors, on his plate in both his forms (the Hard tuning, 2026-12-22): the things of the
 * Hard rooms the run walked past (the first `walked` of the line), then the yard's own, in line, so a player sees them
 * before he is let into his second form.
 */
export const doorsMark = (waiting: readonly string[], walked: number): ThingMark => ({
  id: "doors",
  name: "Behind his doors",
  tip: `Once he is unlocked he lets in, one at a time, ${walked === 0 ? nameList(waiting) : `${nameList(waiting.slice(0, walked))}, ${WORN}${walked < waiting.length ? `, then ${nameList(waiting.slice(walked))}` : ""}`}.`,
  n: waiting.length,
});

/** The cards of his a thing holds (cage/foes `holds`), by name. */
const netMark = (cards: readonly string[], ask: string): ThingMark => ({ id: "net", ...(ask === "scp_106" ? { name: "Gone with him", tip: `He has ${nameList(cards)} with him.` } : { name: "In the net", tip: `It holds ${nameList(cards)}.` }), n: cards.length });

/** What waiting did to a thing the run walked past (types.ts `CaseData.waited`; the front gate's is three quarters). */
export const WORN = "mostly frightened already";

const LEFT_SHARES: Readonly<Record<number, string>> = { 4: "a quarter", 8: "an eighth", 16: "a sixteenth" };

/**
 * What a burst now leaves the thing in the cage that wanes and has got out before (types.ts `ThingData.wanes`): "a
 * quarter short of breaking", by name beside others. Null where the cage holds none, so the burst's own share is every
 * thing's.
 */
export function wanedSaid(v: Pick<CageView, "things" | "door">): string | null {
  const inside = v.door.then?.inside ?? v.things.filter((x) => x.inCage).map((x) => x.uid);
  const x = v.things.find((t) => t.wanes === true && t.out > 0 && inside.includes(t.uid));
  if (x === undefined) return null;
  const left = `${LEFT_SHARES[2 * 2 ** x.out] ?? "next to nothing"} short of breaking`;
  return inside.length === 1 ? left : `${x.name} ${left}`;
}

/** The doors open in the Doorman's coat he has not reached through (ring.ts). */
const keysMark = (step: number, ring: NonNullable<CageThing["ring"]>, unlocked: boolean): ThingMark => ({ id: "keys", name: "Doors in His Coat", tip: ringTip(step, ring, unlocked), n: ring.hung - ring.turned });

/** One thing as the cage shows it (T3-cage-screen): its Fright of its nerve, its panic past it, its push, and where it is. */
export type CageThing = {
  readonly uid: number;
  readonly name: string;
  readonly cls: ThingClass;
  readonly nerve: number;
  /** Its Fright, panic included: the bar fills to its nerve and runs past it for panic. */
  readonly fright: number;
  readonly panic: number;
  /** What it pushes the bars with in the cage: its push and its panic. A loose one: once it has run in, as the cage stands (rules.ts `onceIn`). */
  readonly push: number;
  /** Where a push goes by the heads in the cage, how this one does now (rules.ts `pairOf`): absent in any other run. */
  readonly pair?: "paired" | "leftOver";
  /** What of that is neither its own number nor its panic: each trophy's and card's part by its name, and its own rule's (`by` null). Absent with none. */
  readonly pushed?: readonly { readonly by: string | null; readonly n: number }[];
  readonly inCage: boolean;
  /** A card of his let it in (FREE PIZZA!; let-in.ts), so it brings no prize money. Absent for any other. */
  readonly letIn?: true;
  /** It sits in the cage all act (LAST TO LEAVE THE CAGE; videos.ts). Absent for any other. */
  readonly sits?: true;
  /** How many times it got out of the cage this fight (its Cornered). */
  readonly out: number;
  /** How many times more than that a card made everything loose hit harder (Nowhere to Hide, 2026-12-27; ops/marks.ts `riledOn`); absent for none. */
  readonly riled?: number;
  readonly marks: readonly ThingMark[];
  /** The pool families' marks on it, each with its number (A3 r1; none until a card puts one on). */
  readonly family: readonly FamilyMark[];
  /** The doors open in its coat, and how many of them it has reached through (the Doorman; ring.ts); absent with none open. */
  readonly ring?: { readonly hung: number; readonly turned: number };
  /** Each burst lets it out with half as much nerve left as the burst before (types.ts `ThingData.wanes`). */
  readonly wanes?: true;
  /** It waits its turn at the gate in the one it winds up in, and the blow it winds up for comes all the same: for how much, and in how many turns. Absent for any other. */
  readonly still?: { readonly n: number; readonly turns: 1 | 2 };
  /** It loses the turn it winds up in, so it winds up again next turn (port.ts `loseMove`): what for, and in how many turns that comes. Absent for any other. */
  readonly again?: { readonly n: number; readonly turns: 2 | 3 };
  /** Its name is dark over the door this turn (off-air.ts), so it loses the move it shows. Absent for any other. */
  readonly offAir?: true;
  /** The move over its head that it loses, for core's view of a lost move names none (`intentAction`). Absent where it loses none, and where it hides it. */
  readonly loses?: ActionId;
  /** What it asks of him and what it holds (cage/foes; 2026-12-22): `says`, its rule in a sentence, and `bars`, what it asks of the bars at a door. Absent for a thing that asks nothing. */
  readonly foe?: Omit<FoeState, "own"> & { readonly says: string; readonly bars?: BarsAsked; /** His next card misses it whole (cage/foes `misses`). */ readonly misses?: true; /** It lets him play no card he aims now (cage/foes `shuts`). */ readonly shutsAim?: true; /** What it hits him for as it moves, before Block; absent while it can't (cage/foes/scp_173.ts). */ readonly snaps?: number; /** The card of his hand it is behind (cage/foes/scp_106.ts). */ readonly behind?: Behind; /** How many more of this turn's cards reach it (cage/foes `finds`). */ readonly finds?: number; /** The Fright it stands at once its rule changes its move this turn (cage/foes `brink`). */ readonly brink?: number; /** Whom its next move is for in place of him, by uid, and the Fright it gives that one (cage/foes `shoots`); `burst`: only if the cage bursts (moves.ts `shotsAhead`). */ readonly shoots?: { readonly on: number; readonly n: number; readonly burst?: true } };
  /** What it asks anywhere else it asks not in this room (types.ts `CaseData.plain`). Absent for one that asks nothing anywhere. */
  readonly plain?: true;
  /** It has got out as often as it can, so it stays in (rules.ts `wornOut`). */
  readonly worn?: true;
  /** Something keeps it out of the cage now, whatever its Fright (cage/foes `waits`). Absent: at its nerve it runs in. */
  readonly waits?: true;
  /** The other thing that keeps it out, by name; absent where it waits by its own rule alone. */
  readonly keptBy?: string;
  /** It is loose and its push is on the bars all the same, for something is in the cage (cage/foes `outside`). */
  readonly leans?: true;
  /** What it pulls for at your door while it is loose (Tug of War, rules.ts `pullAs`; 2026-12-24). Absent: nothing. */
  readonly pulls?: number;
  /** What it pushes with once its next chain has come off, as the next turn starts, and how much of that is the chain's (SCP-2317, rules.ts `chainNext`). Absent for one with no chain left on it. */
  readonly nextChain?: { readonly push: number; readonly adds: number };
  /** Its push is on the bars and does not count this turn (Traffic Jam, rules.ts `countsAlone`; 2026-12-24). */
  readonly idle?: true;
};

/** The cage as a player sees it (13.1 `observe`; asks T3-cage-screen, T3-noise-count, T4-cage-marks). */
export type CageView = {
  readonly bars: number;
  /** Where a thing here lets only some of the bars up count at its door (cage/foes `counts`): how many do, the thing's name, and whether it is in the cage, so that the door is judged on them. Absent where all of them count. */
  readonly counted?: { readonly bars: number; readonly by: string; readonly inside: boolean };
  /** What everything in the cage pushes with, summed: the plate's "bars 6 / push 7". Under Traffic Jam the one push that counts (`CageThing.idle`). */
  readonly push: number;
  /** Stampede is down, so a cage that bursts this turn frightens everything (2026-12-24). */
  readonly stampede?: true;
  /** He is in the cage himself this turn, and the bars take each hit first (Switcheroo; `CageState.heHides`, 2026-12-24). */
  readonly heHides?: true;
  /** Under Same Again Porridge: the cards of his hand that playing now makes better, by uid (deals.ts). Absent: none. */
  readonly better?: readonly number[];
  readonly door: DoorForecast;
  /** The thing in the gap of the cage's open door, by uid, which slips out of a door he holds (cage/foes/moth.ts, 2026-12-23); absent with none. */
  readonly gap?: number;
  /** Under A Cell for Two: the things in the cage as they pair off, by uid, in the order they ran in, the one left over marked (rules.ts `pairsIn`). */
  readonly pairs?: readonly { readonly of: readonly number[]; readonly over?: true }[];
  /** Under Shush Storage: who sleeps in the cage beside the intern, by enemy id, how many heads that is with his, and, once a card has woken them this turn, what they push with together (deals.ts). */
  readonly stored?: { readonly who: readonly string[]; readonly heads: number; readonly push: number };
  /**
   * Hype, shown in a fight whose deck holds a card that reads it (a reader, a converter, Star Power or Go Viral); null
   * while not shown. A maker's or a trophy's Hype in a deck with no reader does nothing, so it is not on the screen: T5 r5
   * triage F8, the Tickle Monster put Hype on the screen of a deck where nothing read it, and content.counts-explained read
   * Hype in 137 fights, then in 40 where only makers named it, showing what it does in none (LN172).
   */
  readonly hype: number | null;
  /**
   * This turn's Loud, shown while a card in his hand reads it (Echo) and can use it now
   * (`noiseUsable`); null while not shown. T5 r6: shown in any deck that held a reader, it stood in 59 fights of the
   * reading and did something in 14, since a Hello, Everybody! raised it on turns with no reader in hand (LN172); F6's
   * rule for Last One In, read from the hand. T5 r7: shown with a reader in hand, 31 and 15.
   */
  readonly noise: number | null;
  /** Holding the door's price a bar under Many-Armed Coat, null without it (T5 r9, looker-screen S5). */
  readonly spareKey: number | null;
  /** The powers down for the fight, and this turn's, each in a card's words. */
  readonly fight: readonly string[];
  readonly turn: readonly string[];
  /** The Perfect Lock held: every door leaves half the bars it did not need standing (A3 r1: no first, so held is in force). */
  readonly padlock: boolean;
  /** The Stick of Chalk's Fright waiting for his next card (T5 r6), 0 with none. */
  readonly chalk: number;
  /**
   * The thing Last One In, A Hundred Days and There, There would take now, while that card is in his hand (null: none fits, or the card
   * is not in his hand). T5 r5 triage F6: read from the whole deck, the line named a play of a card in the draw pile or
   * used up, which a player read as a play he had now (promise 10).
   */
  readonly picks: {
    readonly runNow: number | null;
    /** The thing Last One In would take with it where the one in his hand is made better and takes two; absent where none fits. */
    readonly runNext?: number;
    readonly lockOne: number | null;
    readonly soothe: number | null;
    /** Who Cage Match would set on each other now, the hardest pusher first; empty where fewer than two push, absent while no such card is in his hand. */
    readonly brawl?: readonly number[];
  };
  /** What a thing has made of cards of his for this fight, by uid (made.ts; 2026-12-22). Absent: none. */
  readonly made?: Readonly<Record<string, MadeCard>>;
  /** The cards of his hand that a thing here has seen before, by uid, so that they frighten it half as much (cage/foes `knows`). Absent: none. */
  readonly seen?: readonly number[];
  /** The cards he starts his next turn with, where some come back beside his five (box.ts `nextHand`); absent while none do. */
  readonly nextHand?: number;
  /** How many cards fewer his next turn deals (Sneak Peek, 2026-12-27); absent while none. */
  readonly fewer?: number;
  /** While he holds one card and the next comes up as he plays it (deals.ts `comesNext`): how many cards it comes from, how many of those are Buffering, and how many more come up before Buffering can. */
  readonly next?: { readonly of: number; readonly stops: number; readonly safe: number };
  /** Cells shut this fight, and the things shut in them. */
  readonly cells: number;
  readonly caged: number;
  /** What the cage pays with what is in it, and with each one more; what each shut cell pays (pays.ts). */
  readonly pays: CagePays;
  /** The cards he would choose from were the fight won as it stands (pays.ts `cageOffer`), whether they grow with the fullest cell, and that cell, which wears them. Absent where the fight gives none. */
  readonly offer?: { readonly cards: number; readonly grows?: true; readonly on: "cage" | number };
  /** Every thing on the board, in board order. */
  readonly things: readonly CageThing[];
  /** What each thing that comes in as the next turn starts will first hit for, over its dark figure (port.ts `comingBlows`). Absent while none does. */
  readonly coming?: readonly { readonly enemy: string; readonly hit: number }[];
  /** Who comes in on a later turn than the next, whatever is still loose, and on which (port.ts `comingLater`). Absent: nobody. */
  readonly later?: readonly { readonly enemy: string; readonly turn: number }[];
  /**
   * The things still waiting at the front gate, by name, first in line first (A4; types.ts `CaseData.queue`): every
   * thing marked for the gate is shown before it comes through (story 6.2), on the Doorman's plate (`doorsMark`). Absent
   * in a room with no queue, or once the queue is through.
   */
  readonly waiting?: readonly string[];
  /** The room's optional step (A4 r1, the fixer; steps.ts `stepView`): its name, what to do, what it pays and where it stands. Absent in a room with none. */
  readonly step?: StepView;
  /** A room one hand long: what its signs ask and pay, and who is asleep in it (one-hand.ts). Absent in a room that is a fight. */
  readonly oneHand?: OneHandView;
  /** A boss's name over the door this turn (off-air.ts): the Fright that puts it out, how much of that has landed, and whether it is dark. Absent where no name hangs there. */
  readonly air?: { readonly who: readonly number[]; readonly needs: number; readonly given: number; readonly off?: true };
  /** The front gate's chain (A4 r3; gate.ts `gateView`): its stage and the turn of it. Absent off the gate. */
  readonly gate?: GateView;
} & Beside;

/** The cage words that read Hype, shown in a deck that holds one, and those that read the turn's Loud, shown while one is in his hand (2.9). */
// A3 r1's integrator: Premiere Night reads it too, and Bodyguards hears it come.
const HYPE_EVS: ReadonlySet<string> = new Set(["doubleHype", "scareByHype", "cooldown", "megaphone", "premiere", "hypeBlock", "hypeHolds", "pickDraw"]);
/** Whether Hype is on the screen: a card in the deck reads it, or Teleprompter does (2026-12-23: it drew by a Hype no screen showed). */
const hypeShown = (deck: ReadonlySet<string>, held: Trophies): boolean => held.teleprompter || [...HYPE_EVS].some((e) => deck.has(e));

/**
 * Whether the turn's Loud is drawn: a card in his hand reads it, and that card can do something with it now (2.9). Echo
 * frightens what is loose, so it needs a loose thing. T5 r7 (LN354): drawn with a reader in hand, it stood in 31 fights of
 * the counts reading and did something in 15 (LN172).
 */
function noiseUsable(s: CageState, things: readonly ThingView[], hand: ReadonlySet<string>): boolean {
  // A3 r1's integrator: Ringing Ears reads it onto a loose thing, and Going Live into Hype.
  if (["scareByNoise", "creepLooseByNoise"].some((e) => hand.has(e)) && things.some((th) => !inCage(s, th.uid))) return true;
  return hand.has("hypeByNoise");
}

/** The cage words the cards carry, at either face: the run's whole deck, or the cards of his hand (`uids`). */
function deckWords(es: EncSim, uids?: readonly number[]): ReadonlySet<string> {
  const evs = new Set<string>();
  const cards = uids === undefined ? Object.values(es.run.deck) : uids.flatMap((u) => es.run.deck[u as never] ?? []);
  for (const inst of cards) {
    const def = es.game.content.cards[inst.card];
    if (def === undefined || def.type === "junk") continue;
    for (const f of [def.base, def.upgraded]) for (const o of f.effect) if (o.op === "mech" && o.id === CAGE) evs.add(o.ev);
  }
  return evs;
}

/** The card of his hand a thing is behind and the one it goes to next, named (cage/foes/scp_106.ts). */
function behindSeen(s: CageState, port: CagePort, uid: number): { readonly behind?: Behind } {
  const at = behindOf(s, uid, port.hand().map((c) => c.uid));
  if (at === null) return {};
  const named = (card: number) => ({ card, name: port.cardName(card) });
  return { behind: { ...named(at.card), next: at.next === null ? null : named(at.next) } };
}

/** What SCP-173 hits for as it moves now, before Block (cage/foes/scp_173.ts); none in the cage or without its move, when it moves at no card. */
function snapSeen(port: CagePort, th: ThingView, inside: boolean, ask: FoeState): { readonly snaps?: number } {
  return ask.lets === undefined || inside || th.move === undefined ? {} : { snaps: snapOf(port, th.uid) };
}

/**
 * The view from the things on the board (their names by uid), the cage, its rules' context, the deck's cage words (what
 * counts it shows) and his hand's (what plays it names now; the deck's where none is given).
 */
function cageView(
  things: readonly ThingView[],
  names: ReadonlyMap<number, string>,
  s: CageState,
  port: CagePort,
  ctx: RuleCtx,
  deck: ReadonlySet<string>,
  hand: ReadonlySet<string> = deck,
  family: ReadonlyMap<number, readonly FamilyMark[]> = new Map(),
  forgets: ReadonlyMap<number, number> = new Map(),
  waiting: readonly string[] = [],
  doorman: number | null = null,
  runs = 1,
  walked = 0,
  keyStep = 0,
  /** The cage once a loose thing has run in (rules.ts `onceIn`), as it stands or as `from` has it. */
  goneIn: (uid: number, from?: CageState) => CageState = (_uid, from = s) => from,
): CageView {
  const [runNow, runNext] = hand.has("runNow") ? pickRunners(s, port, runs) : [];
  const hugged = halvedBy(s, port, ctx);
  const alone = countsAlone(s, port, ctx);
  const leaning = new Set(s.inCage.length === 0 ? [] : foesOutside(s, loose(s, port)).map((th) => th.uid));
  const waitsOf = (by: number | null, uid: number): Pick<CageThing, "waits" | "keptBy"> => (by === null ? {} : { waits: true, ...(by === uid ? {} : { keptBy: names.get(by) ?? "another thing" }) });
  const lines = things.map((th): CageThing => {
    const then = inCage(s, th.uid) ? s : goneIn(th.uid);
    const pair = pairOf(then, port, ctx, th);
    const marks: ThingMark[] = pair !== null && inCage(s, th.uid) ? [MARKS[pair]] : [];
    const spooked = spookedOn(s, th.uid);
    if (spooked > 0) marks.push({ ...MARKS.spooked, n: spooked, tip: `Every Loud lands on it ${timesWord(1 + spooked)}, until a door shuts on it.` });
    if (isCalled(s, th.uid)) marks.push(MARKS.called);
    else if (cameWith(s, th.uid)) marks.push(MARKS.moved);
    if (sits(s, th.uid)) marks.push(MARKS.sits);
    else if (sitsDown(s, s.inCage) === th.uid) marks.push(MARKS.sitsNext);
    if (s.prized.includes(th.uid)) marks.push(MARKS.prize);
    if (stoppedNow(s, th.uid)) marks.push(MARKS.stopped);
    if (s.gate?.hits === true && th.uid !== doorman && !inCage(s, th.uid) && !isLetIn(s, th.uid)) marks.push(MARKS.turn);
    if (stillNow(s, th.uid)) marks.push(MARKS.still);
    else if (softNow(s, th.uid)) marks.push({ ...MARKS.halved, tip: "It pushes half as hard as long as it is in the cage." });
    else if (halvedNow(s, th.uid)) marks.push(MARKS.halved);
    else if (then !== s && halvedBy(then, port, ctx)?.on === th.uid) marks.push({ ...MARKS.halved, tip: `${names.get(halvedBy(then, port, ctx)!.by) ?? "Another thing"} would hug it in there, so it pushes half as hard.` });
    else if (hugged?.on === th.uid) marks.push({ ...MARKS.halved, tip: `${names.get(hugged.by) ?? "Another thing"} is hugging it, so it pushes half as hard.` });
    // A4 (12.4): a thing that forgets says so on its plate before the turn ends, while no card has been aimed at it.
    const forgot = forgets.get(th.uid) ?? 0;
    const hiding = forgot > 0 ? { ...MARKS.hiding, tip: `${MARKS.hiding.tip} On a turn you aim no card at it, it forgets you at its move: ${forgot} of its Fright is gone.` } : MARKS.hiding;
    if (th.hides && !s.found.includes(th.uid)) marks.push(inCage(s, th.uid) ? MARKS.hidingCaged : hiding);
    const asks = s.foes?.[key(th.uid)];
    if (asks?.holds !== undefined && asks.holds.length > 0) marks.push(netMark(asks.holds.map(port.cardName), asks.ask));
    if (th.uid === doorman && waiting.length > 0) marks.push(doorsMark(waiting, walked));
    const ring = th.uid === doorman ? s.gate?.ring : undefined;
    if (ring !== undefined && ring.turned < ring.hung) marks.push(keysMark(keyStep, ring, s.gate?.stage === "two"));
    const pushed: { readonly by: string | null; readonly n: number }[] = [];
    const push = pushOf(then, port, ctx, th, (by, n) => void pushed.push({ by: by === "rule" ? null : by === "cage_match" ? cardDefOf(by).name : TROPHIES[by].name, n }));
    const calmed = (s.panic[key(th.uid)] ?? 0) - (then.panic[key(th.uid)] ?? 0);
    if (calmed > 0) pushed.push({ by: TROPHIES.night_light.name, n: -calmed });
    return {
      uid: th.uid,
      name: names.get(th.uid) ?? `thing ${th.uid}`,
      cls: th.cls,
      nerve: th.nerve,
      fright: frightOf(s, th),
      panic: s.panic[key(th.uid)] ?? 0,
      push,
      ...(pushed.length === 0 ? {} : { pushed }),
      ...(pair === null ? {} : { pair }),
      inCage: inCage(s, th.uid),
      ...(isLetIn(s, th.uid) ? { letIn: true as const } : {}),
      ...(sits(s, th.uid) ? { sits: true as const } : {}),
      out: s.cornered[key(th.uid)] ?? 0,
      ...(riledOn(s, th.uid) === 0 ? {} : { riled: riledOn(s, th.uid) }),
      marks,
      family: family.get(th.uid) ?? [],
      ...(ring === undefined ? {} : { ring }),
      ...(th.wanes === undefined ? {} : { wanes: th.wanes }),
      ...((ask) => (ask === null ? {} : { foe: { ...ask, says: saysNow(s, th, ctx.hard === true)!, ...(foeMisses(s, th.uid) ? { misses: true as const } : {}), ...(foeShutsAim(s, th.uid) ? { shutsAim: true as const } : {}), ...behindSeen(s, port, th.uid), ...snapSeen(port, th, inCage(s, th.uid), ask), ...foeCounts(s, th, frightOf(s, th)), ...((shot) => (shot === null ? {} : { shoots: shot }))(foeShoots(s, port, th.uid)), ...((bars) => (bars === null || wornOut(s, th.uid) ? {} : { bars }))(barsOf(th.enemy, ctx.hard === true)) } }))(askOf(s, th.uid)),
      ...(asksNothingIn(th.enemy, ctx) ? { plain: true as const } : {}),
      ...(wornOut(s, th.uid) && !sits(s, th.uid) ? { worn: true as const } : {}),
      ...waitsOf(foeKeeps(s, port, th), th.uid),
      ...(leaning.has(th.uid) ? { leans: true as const } : {}),
      ...((n) => (n === 0 ? {} : { pulls: n }))(inCage(s, th.uid) ? 0 : pullAs(s, port, ctx, th)),
      ...(alone !== null && alone.of !== th.uid && (inCage(s, th.uid) || leaning.has(th.uid)) ? { idle: true as const } : {}),
    };
  });
  const pairs = pairsIn(s, port, ctx);
  const said = { ...NO_GAME, bigLoud: ctx.t.bigLoud };
  // What is down, said as the copies down make it (A3 r1, B2 to B5: copies stack), each in a card's words.
  const p = s.powers;
  const fight: string[] = [
    p.scaffold > 0 ? `bars a door does not need stay up${doorBars(s) > 0 ? `, and each door puts up ${doorBars(s)}` : `, and another Scaffolding puts up ${CAGE_POOL.scaffoldBars} at each`}` : null,
    p.echo > 0 ? clauseOf("echo", p.echo, () => String(p.echo), "it", said) : null,
    p.wild > 0 ? clauseOf("wild", p.wild, () => String(p.wild), "it", said) : null,
    p.amp > 0 ? `each Loud of ${ctx.t.bigLoud} or more lands ${extraTimes(p.amp)}` : null,
    ...[...new Set(p.ampFrom ?? [])].map((from) => `each Loud of ${from} or more lands ${extraTimes(p.ampFrom!.filter((x) => x === from).length)}`),
  ].flatMap((x) => (x === null ? [] : [x.replace(/^this fight, /, "")]));
  const turn: string[] = [
    s.ear !== undefined ? (names.has(s.ear) ? `only ${names.get(s.ear)!} hears your noise, ${timesWord(1 + s.louder)} over` : "nothing here hears your noise") : s.louder > 0 ? `every Loud lands ${extraTimes(s.louder)}` : null,
    s.megaphone > 0 ? `cards you aim frighten ${s.megaphone} more for each Hype` : null,
  ].flatMap((x) => (x === null ? [] : [x]));
  // The pool's powers and this turn's effects, each family's in its card's words (A3 r1's integrator).
  const say = (ev: PoolCardEv, n: number): string => clauseOf(ev, n, () => String(n), "it", said).replace(/^this (?:fight|turn), /, "");
  const pool = poolShown(s, ctx, say);
  fight.push(...pool.fight);
  // The list is headed "This turn", so a sentence that says it once more leaves it out here.
  turn.push(...pool.turn.map((x) => x.replace(/ this turn(?=[.,;]|$)/, "")));
  const counted = foesCount(s).filter((x) => x.bars < s.bars).sort((a, b) => Number(inCage(s, b.uid)) - Number(inCage(s, a.uid)) || a.bars - b.bars)[0];
  const gap = inTheGap(s);
  return {
    bars: s.bars,
    ...besideShown(s, port, ctx),
    ...(counted === undefined ? {} : { counted: { bars: counted.bars, by: names.get(counted.uid) ?? "A thing here", inside: inCage(s, counted.uid) } }),
    push: cagePush(s, port, ctx),
    ...(stampedeNow(s) > 0 ? { stampede: true as const } : {}),
    ...(s.heHides === true ? { heHides: true as const } : {}),
    ...nameShown(s),
    door: doorForecast(s, port, ctx),
    ...(gap === undefined || wornOut(s, gap) ? {} : { gap }),
    ...(fewerNext(s) === 0 ? {} : { fewer: fewerNext(s) }),
    hype: hypeShown(deck, ctx.r) ? s.hype : null,
    noise: noiseUsable(s, things, hand) ? s.noise : null,
    spareKey: ctx.r.spare_key ? ctx.t.spareKey : null,
    fight,
    turn,
    padlock: ctx.r.padlock && spareShare(s, ctx) < 100,
    chalk: s.chalk.ready + s.chalk.pending,
    picks: { runNow: runNow ?? null, ...(runNext === undefined ? {} : { runNext }), lockOne: hand.has("lockOne") ? pickLock(s, port, ctx) : null, soothe: hand.has("soothe") || hand.has("sootheRoom") ? pickCalm(s, port, ctx) : null, ...(hand.has("brawl") ? { brawl: boutNow(kitOf(s, port, ctx))?.two.map((th) => th.uid) ?? [] } : {}) },
    cells: s.cells.length,
    caged: s.cells.reduce((a, c) => a + c.heads, 0),
    pays: paysOf(s, port, ctx, goneIn),
    things: lines,
    ...(pairs.length === 0 ? {} : { pairs: pairs.map((p) => ({ ...p, of: p.of.map((th) => th.uid) })) }),
    ...(waiting.length > 0 ? { waiting } : {}),
  };
}

/** The most things a Last One In in his hand runs in. */
function runsInHand(es: EncSim): number {
  return Math.max(1, ...es.enc.piles.hand.flatMap((h) => cageOps(faceOf(es.game, es.run, h.uid)?.effect ?? []).flatMap((o) => (o.ev === "runNow" ? [o.n] : []))));
}

/** What each thing on the board forgets at its move (its moves' `forget`, the most of them), by uid: none for most. */
function forgetsOf(es: EncSim, things: readonly ThingView[]): ReadonlyMap<number, number> {
  const out = new Map<number, number>();
  for (const th of things) {
    const def = es.game.content.enemies[th.enemy as never] as EnemyDef | undefined;
    const n = Math.max(0, ...(def?.pattern.actions ?? []).flatMap((a) => cageOps(a.effect).flatMap((o) => (o.ev === "forget" ? [o.n] : []))));
    if (n > 0) out.set(th.uid, n);
  }
  return out;
}

/** The thing whose doors the room's queue waits behind: the front gate's boss, in either form. */
const doormanOf = (es: EncSim, things: readonly ThingView[]): number | null => things.find((th) => es.game.content.enemies[th.enemy as never]?.role === "boss")?.uid ?? null;

/**
 * What a screen draws of the cage (`observe`): the bars over the push, red when short; who is in the cage; each thing's
 * nerve, panic and push and its marks (Jumpy, a prize, Hiding, each with its hover's words); Hype once a card in the
 * deck names it; the turn's Loud while a card in his hand reads it; the powers down; the cells shut this fight. What
 * T3-cage-screen and T3-noise-count ask the screen to draw.
 */
export function cageObserve(es: EncSim, s: CageState): Json {
  const port = cagePort(es, null);
  const things = port.things();
  const names = new Map(things.map((th) => [th.uid, thingName(es, th.uid)]));
  const line = s.waiting ?? [];
  const past = queueOf(es.game, es.run.flags);
  const waiting = line.map((e) => (es.game.content.enemies[e as never] as EnemyDef | undefined)?.name ?? e);
  const hand = es.enc.piles.hand.map((h) => h.uid);
  const dry = dryPort(es).port, ctx = ruleCtx(es);
  const seenNow = cageView(things, names, s, port, ctx, deckWords(es), deckWords(es, hand), familyMarks(es, s), forgetsOf(es, things), waiting, doormanOf(es, things), runsInHand(es), line.filter((e) => past.includes(e)).length, keyStepIn(es.game, es.enc.caseId), (uid, from = s) => onceIn(from, dry, ctx, uid));
  const chained = (x: CageThing): CageThing => ((c) => (c === undefined || c.off >= c.of || !x.inCage ? x : { ...x, nextChain: chainNext(s, dry, ctx, things.find((th) => th.uid === x.uid)!, es.enc.turn + 1) }))(x.foe?.chains);
  const losing = (x: CageThing): CageThing => ((e) => (e?.intent?.hesitate !== true || intentHidden(es, e.uid) ? x : { ...x, loses: e.intent.action }))(es.enc.enemies.find((e) => (e.uid as unknown as number) === x.uid));
  const view = { ...seenNow, things: seenNow.things.map((x) => losing({ ...(x.inCage ? chained(x) : { ...chained(x), ...blowPutOff(es, s, x.uid as unknown as EnemyUid) }), ...(isOffAir(s, x.uid) ? { offAir: true as const } : {}) })) };
  const seen = hand.filter((uid) => things.some((th) => foeKnows(s, th.uid, es.run.deck[uid]!.card)));
  const made = madeSeen(es);
  const better = betterNow(es, s);
  // With the card SCP-106 takes as the turn ends gone from it.
  const next = nextHand(es, s) === null ? null : nextHand(atTheDoor(es), s);
  const comes = comesNext(es);
  const coming = comingBlows(es), later = comingLater(es);
  const end = endForecast(es);
  const { spare: _spare, counts: _counts, ...door } = end ?? { ...view.door, spare: 0, counts: 0 };
  const cards = fightOffer(es);
  return { ...view, door, ...(cards === 0 ? {} : { offer: { cards, ...(offerGrows(es) ? { grows: true as const } : {}), on: fullestCell(s, port, ctx).on } }), ...(better.length > 0 ? { better } : {}), ...(seen.length > 0 ? { seen } : {}), ...(made === undefined ? {} : { made }), ...(next === null ? {} : { nextHand: next }), ...(comes === null ? {} : { next: comes }), ...(coming.length === 0 ? {} : { coming }), ...(later.length === 0 ? {} : { later }), ...(s.stored === undefined ? {} : { stored: { who: s.stored.who, heads: asleepIn(s), push: s.stored.awake ? asleepIn(s) * STORAGE.push : 0 } }) } as unknown as Json;
}

/**
 * The blow a thing winds up for where it loses this turn of winding up: it winds up again next turn, so the blow comes a turn
 * later (`CageThing.again`), or, where it only waits its turn at the gate, it comes all the same (`CageThing.still`). Nothing for
 * SCP-173 while he looks at it, whose order waits with it (cage/foes/scp_173.ts), and for one he asked to wait.
 */
function blowPutOff(es: EncSim, s: CageState, uid: EnemyUid): Pick<CageThing, "again" | "still"> {
  const e = es.enc.enemies.find((x) => x.uid === uid), i = e?.intent;
  if (e === undefined || i === null || i === undefined || !i.hesitate || ["watched", "asked"].includes(s.foes?.[uid]?.lostBy ?? "")) return {};
  const winds = windsUp(es, e);
  if (winds === null) return {};
  const once = winds.ev === "winds" ? 1 : 2, again = e.cursor.first?.[0] === i.action, turns = once === 1 ? 2 : 3;
  const n = woundNow(es, uid, again ? turns : once, winds.n);
  return n <= 0 ? {} : again ? { again: { n, turns } } : { still: { n, turns: once } };
}

/**
 * The pool families' marks on each thing (A3 r1): every family count that stands on each foe (core `CountDef`, `on:
 * "foe"`), read on this fight, where it is more than none, but a core status's (Starstruck), which the chassis draws as
 * its status chip. Its hover says what the mark does to this thing now, at the number it stands at.
 */
export function familyMarks(es: EncSim, s: CageState): ReadonlyMap<number, readonly FamilyMark[]> {
  const statuses = new Set((es.game.statuses ?? []).map((d) => d.id as string));
  const r = trophiesOf(es);
  const first = cagePort(es, null).firstCard();
  const now: Readonly<Record<FamilyMark["id"], (n: number, uid: number) => Pick<FamilyMark, "title" | "tip" | "lands"> & { readonly n?: number }>> = {
    creeped: (n, uid) => {
      const { tip, lands } = creepedNow(s, r, uid, first);
      return { title: `Chills ${n}`, tip, ...(lands > 0 ? { lands } : {}) };
    },
    jittery: (n) => ({ title: jitteryTitle(n), tip: "Each go of a card counts as one. This lasts until a door shuts on it." }),
    onCamera: (n) => ({ title: `${GIVES_HYPE}${n > 1 ? ` ${n}` : ""}`, tip: onCameraNow(n) }),
    guest: (n) => ({ title: guestTitle(n, r), tip: "Its cell, your dares and your cards all count it that way." }),
  };
  const out = new Map<number, FamilyMark[]>();
  for (const def of poolCounts()) {
    if (def.on !== "foe" || statuses.has(def.id)) continue;
    const id = def.id as FamilyMark["id"];
    const read = def.read(es, s as unknown as Json);
    if (typeof read === "number") continue;
    for (const [uid, n] of Object.entries(read)) {
      if (n <= 0) continue;
      const at = Number(uid);
      out.set(at, [...(out.get(at) ?? []), { id, n, ...now[id](n, at) }]);
    }
  }
  return out;
}

const CLASS_NAMES: Readonly<Record<ThingClass, string>> = { safe: "Safe", euclid: "Euclid", keter: "Keter" };

/**
 * One thing's line: "D-Class 1 (Safe): Fright 11 of nerve 8, 3 past it; in the cage, pushing 7. Jumpy: every Loud
 * number lands on it twice." Its whole nerve is the cage's word (2.1); the chassis's row says the nerve it has left.
 */
function thingLine(x: CageThing, now: readonly string[], beside: readonly string[]): string {
  // Panic and class by the words the cards say them in (T5 r7, looker-first-timer F9: "2 past it", "(Safe)").
  const past = x.panic > 0 ? `, extra push ${x.panic}` : "";
  const asks = [...asksText(x), ...now].map((line) => ` ${line}`).join("");
  const where = x.inCage ? `in the cage, pushing ${x.push}` : `loose; in the cage it would push ${x.push}`;
  const more = beside.map((line) => ` ${line}`).join("");
  const out = x.out > 0 ? ` It got out ${x.out === 1 ? "once" : x.out === 2 ? "twice" : `${x.out} times`}.` : "";
  const riled = x.riled === undefined ? "" : ` It hits ${harder(t0.cornerBps * (x.out + x.riled))}.`;
  const named = (m: ThingMark): string => (m.id !== "spooked" || m.n === undefined || m.n === 1 ? m.name : `${m.name} ${m.n}`);
  const marks = x.marks.length > 0 ? ` ${x.marks.map((m) => `${named(m)}: ${m.tip.charAt(0).toLowerCase()}${m.tip.slice(1)}`).join(" ")}` : "";
  const family = x.family.length > 0 ? ` ${x.family.map((m) => `${m.title}: ${m.tip.charAt(0).toLowerCase()}${m.tip.slice(1)}`).join(" ")}` : "";
  return `${x.name} (class ${CLASS_NAMES[x.cls]}): Fright ${x.fright} of ${x.nerve}${past}; ${where}.${out}${riled}${asks}${marks}${family}${more}`;
}

/** Who sleeps in the cage and whether they have been woken (`CageView.stored`). */
export function storedSaid({ heads, push }: Pick<NonNullable<CageView["stored"]>, "heads" | "push">): string {
  const who = heads === 1 ? "An intern" : `An intern and the ${numberWord(heads - 1)} you shut in last fight`;
  return push > 0 ? `${who} ${heads === 1 ? "is" : "are"} awake in your cage, and push${heads === 1 ? "es" : ""} ${push} until your turn ends.` : `${who} ${heads === 1 ? "is" : "are"} asleep in your cage. ${STORED_SAID}`;
}

/** What comes up once he plays the one card he holds, and the odds that it stops him (`CageView.next`). */
export function nextSaid({ of, stops, safe }: NonNullable<CageView["next"]>): string {
  if (of === 0) return "No card is left to come up this turn.";
  if (stops === of) return "The next card up is Buffering.";
  if (stops === 0) return safe === 1 ? "The next card isn't Buffering." : `None of the next ${numberWord(safe)} cards is Buffering.`;
  return `The next card is one of ${of}, and ${stops === 1 ? "one of them is" : `${numberWord(stops)} of them are`} Buffering.`;
}

/** What the text game tells beside the view (tells.ts): what each end of the turn does past its door, lines of this turn after it, of each thing after what its rule says (`now`) and after its own line (`of`), of the cells shut, and lines before the things'. */
export type Told = {
  readonly ends: Readonly<Partial<Record<DoorPayload, string>>>;
  readonly turn: readonly string[];
  readonly now: (x: CageThing) => readonly string[];
  readonly of: (x: CageThing) => readonly string[];
  readonly cells: string | null;
  readonly lines: readonly string[];
};
const NOTHING_MORE: Told = { ends: {}, turn: [], now: () => [], of: () => [], cells: null, lines: [] };

/** The text game's lines for the view (`narrate`): the cage, what the end of the turn does, Hype, the turn's Loud, what is down, the cells, each thing. */
export function cageNarrate(view: Json, words: Words, told: Told = NOTHING_MORE): readonly string[] {
  void words;
  const v = view as unknown as CageView;
  const inside = v.things.filter((x) => x.inCage);
  const lines = [
    inside.length === 0
      ? `Cage: empty, ${v.bars} ${barsNoun(v.bars)} up.`
      : `Cage: ${nameList(inside.map((x) => x.name))}, pushing ${v.push} against ${v.bars} ${barsNoun(v.bars)}${v.door.short > 0 ? `: ${v.door.short} short` : ""}.`,
    ...(v.counted === undefined ? [] : [`  Only ${v.counted.bars} of the ${v.bars} ${barsNoun(v.bars)} up ${v.counted.bars === 1 ? "counts" : "count"} for ${v.counted.by}. The rest went up this turn.`]),
    ...(v.pull === undefined ? [] : [`  What is loose pulls with them for ${v.pull} at this turn's door.`]),
    ...(v.braced === undefined ? [] : [`  Your ${v.braced} Block holds this turn's door with them, and stays Block.`]),
  ];
  const up = v.door.then?.bars ?? v.bars;
  const takes = (n: number): string => (n === 0 ? "" : n === up ? `, and the cell takes every bar` : `, and the cell takes ${n} ${barsNoun(n)}`);
  // What walks in, or is taken out, before the door is judged (cage/foes; 2026-12-22).
  const { then } = v.door;
  if (then !== undefined) {
    const [come, go] = [v.things.filter((x) => !x.inCage && then.inside.includes(x.uid)), inside.filter((x) => !then.inside.includes(x.uid))].map((xs) => nameList(xs.map((x) => x.name)));
    const moved = [come === "" ? "" : `${come} will be in`, go === "" ? "" : `${go} will be out`].filter((w) => w !== "").join(", and ");
    lines.push(`  As the turn ends${moved === "" ? "" : `, ${moved}`}: pushing ${then.push} against ${then.bars} ${barsNoun(then.bars)}${then.pull === undefined ? "" : ` and a pull of ${then.pull}`}${then.braced === undefined ? "" : ` and your ${then.braced} Block`}${v.door.short > 0 ? `, ${v.door.short} short` : ""}.`);
  }
  if (v.door.press === "none") lines.push("  End of turn: the cage is empty, and its bars stay up.");
  else if (v.door.press === "holds") lines.push(`  End of turn: the bars hold${v.door.takes === 0 ? "" : `, and ${v.door.takes === up ? "every bar breaks" : `${v.door.takes} ${v.door.takes === 1 ? "bar breaks" : "bars break"}`}`}.`);
  else if (v.door.press === "open") lines.push(`  End of turn: the door stays open, and ${v.door.heads === 1 ? "what is in the cage waits" : `the ${numberWord(v.door.heads)} in the cage wait`} there${v.door.takes === 0 ? "" : `. ${v.door.takes} ${v.door.takes === 1 ? "bar breaks" : "bars break"}`}.`);
  // The Perfect Lock is named only where it leaves bars standing (T5 r9, looker-first-timer F4: "takes every bar (The Old
  // Padlock leaves the bars it does not need)" where the push met the bars). A3 r1: half of them, at every door.
  else if (v.door.press === "shut") lines.push(`  End of turn: the door shuts on ${shutsOnSaid(v.door)}${takes(v.door.takes)}${v.padlock && v.door.takes < up ? " (The Perfect Lock leaves half the bars it does not need)" : ""}.`);
  else {
    // What a burst does, said before it (T5 r7, looker-first-timer F15), and why no hold is offered (F5).
    const one = v.door.heads === 1;
    // T5 r8, looker-first-timer F1: what the burst does to the bars, said before it as the door's line says what a cell
    // takes. A4 r3 (LN704, LN717): no longer every bar, but what the things that get out break with their hits.
    const gone = up === 0 ? "" : `, and each point of ${one ? "its" : "their"} hits breaks one of the ${up} ${barsNoun(up)} before it reaches you`;
    // A burst gives no Fright (2026-12-24): one that went in with less than half keeps that, and is said to where one did.
    const less = v.things.some((x) => (then?.inside.includes(x.uid) ?? x.inCage) && x.uid !== v.door.stays?.uid && x.fright < burstFright(x.nerve, t0));
    const at = less && one ? "the Fright it has" : `half the Fright ${one ? "it breaks" : "they break"} at${less ? ", or what they have if that is less" : ""}`;
    const waned = wanedSaid(v);
    const { stays } = v.door;
    const onChains = v.things.find((x) => x.uid === stays?.uid);
    const comes = onChains === undefined ? "" : `${onChains.name} ${stays!.hits === 0 ? `breaks ${onChains.push} ${barsNoun(onChains.push)}` : up === 0 ? `hits you for ${stays!.hits}` : `hits you for ${stays!.hits} and breaks every bar`}${(onChains.foe?.chains?.off ?? 0) < (onChains.foe?.chains?.of ?? 0) ? ", and one more chain comes off it" : ""}`;
    const freed = `the cage bursts: ${v.door.heads} ${one ? "gets" : "get"} out ${waned === null ? `at ${at}` : one ? waned : `at ${at}, ${waned}`}, and ${one ? "hits" : "hit"} ${harder(t0.cornerBps)}${comes === "" ? gone : ""}`;
    const last = v.things.find((x) => x.sits === true);
    const burst = last !== undefined && one ? `the cage bursts, and ${last.name} gets out for good` : comes === "" ? freed : v.door.heads === 0 ? `the bars give: ${comes}` : `${freed}, and ${comes}`;
    const off = v.door.keepsNobody === true ? "; holding the door would keep nobody in" : v.door.holdOff === null ? "" : `; holding the door would cost ${v.door.holdOff}, the last of your health`;
    // Many-Armed Coat named where it sets the price (T5 r9, looker-screen S5).
    const key = v.spareKey === null ? "" : `, ${v.spareKey} a bar under Many-Armed Coat`;
    // A held door shuts with the bars short, so its cell takes every bar (rules.ts `short`, `door`) but those a card keeps.
    const slips = nameList(v.things.filter((x) => v.door.slips?.includes(x.uid) === true).map((x) => x.name));
    const held = `hold the door (${holdTakes(v.door)}${v.door.hold === 0 ? "" : `, ${PAST_BLOCK}${key}`})${v.door.heads === 0 && stays !== undefined ? ", and every bar breaks" : takes(up - (v.door.leaves ?? 0))}${slips === "" ? "" : `, but ${slips} ${v.door.slips!.length === 1 ? "slips" : "slip"} out of it`}`;
    lines.push(`  End of turn: ${v.door.hold === null ? burst : `${held}, or ${burst}`}${off}.`);
  }
  // Past the door: on the same line with one end of the turn, and on a line for each where he may hold the door.
  const { press = "", hold } = told.ends;
  if (hold === undefined) lines.push(`${lines.pop()!}${press === "" ? "" : ` ${press}`}`);
  else lines.push(...[hold === "" ? "" : `  If you hold the door: ${hold}`, press === "" ? "" : `  If you don't: ${press}`].filter((line) => line !== ""));
  lines.push(...told.turn.map((line) => `  ${line}`));
  if (v.heHides === true) lines.push("  You are in the cage: until your next turn each hit on you breaks bars first, one for each point.");
  if (v.better !== undefined) lines.push("  The next Surprise!, Put Up Bars, Duck or Hello, Everybody! you play is made better.");
  if (v.hype !== null) lines.push(`  Hype: ${v.hype}.`);
  // What makes it, said beside it (T5 r9, looker-first-timer F3; LN172).
  if (v.noise !== null) lines.push(`  Loud this turn: ${v.noise}, the numbers on the cards you played, added up.`);
  if (v.fight.length > 0) lines.push(`  This fight: ${v.fight.join("; ")}.`);
  if (v.turn.length > 0) lines.push(`  This turn: ${v.turn.join("; ")}.`);
  if (v.stored !== undefined) lines.push(`  ${storedSaid(v.stored)}`);
  if (v.next !== undefined) lines.push(`  ${nextSaid(v.next)}`);
  if (v.nextHand !== undefined) lines.push(`  Your next hand: ${v.nextHand} cards, those that come back among them.`);
  if (v.chalk > 0) lines.push(`  The Stick of Chalk: your next card also gives every loose thing ${v.chalk} Fright.`);
  const name = (uid: number): string => v.things.find((x) => x.uid === uid)?.name ?? `thing ${uid}`;
  if (v.picks.runNow !== null) lines.push(`  Last One In would run ${name(v.picks.runNow)}${v.picks.runNext === undefined ? "" : ` and ${name(v.picks.runNext)}`} into the cage.`);
  if (v.picks.lockOne !== null) lines.push(`  A Hundred Days would shut ${name(v.picks.lockOne)} in a cell of its own.`);
  if (v.picks.soothe !== null) lines.push(`  There, There would calm ${name(v.picks.soothe)}.`);
  for (const who of [v.picks.brawl].flatMap((x) => (x === undefined ? [] : [x.map(name).join("\n")])))
    lines.push(who === "" ? "  Cage Match would do nothing now: it needs two in the cage that push." : `  Cage Match would set ${nameList(who.split("\n"))} on each other.`);
  if (v.cells > 0) lines.push(`  Shut in this fight: ${v.caged}, in ${numberWord(v.cells)} ${v.cells === 1 ? "cell" : "cells"}.${told.cells === null ? "" : ` ${told.cells}`}`);
  lines.push(...told.lines.map((line) => `  ${line}`));
  for (const x of v.things) lines.push(`  ${thingLine(x, told.now(x), told.of(x))}`);
  // A4 r1 (the fixer; ask A1-optional-steps): the room's optional step, what it asks and pays, or where it stands.
  if (v.step !== undefined) lines.push(`  ${stepLine(v.step)}`);
  if (v.oneHand !== undefined) lines.push(...oneHandLines(v.oneHand, name));
  return asListed(lines, v.things);
}

/**
 * Lines with each of several of a name numbered as the text game's own list and its commands number it, by its uid.
 * Regression (found in a playthrough, 2026-12-24): the list had Little Bear 2 and 3 and the cage's lines Little Bear 1
 * and 2, so "Little Bear 2" was two of them.
 */
function asListed(lines: readonly string[], things: CageView["things"]): readonly string[] {
  const listed = new Map(things.filter((x) => / \d+$/.test(x.name)).map((x) => [x.name, x.name.replace(/\d+$/, String(x.uid))]));
  if (listed.size === 0) return lines;
  const any = new RegExp(`(?:${[...listed.keys()].map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?!\\d)`, "g");
  return lines.map((line) => line.replace(any, (n) => listed.get(n)!));
}

/** What a rung of a one-hand room pays, in words. */
export function rungPays(r: Pick<RungView, "pays" | "n" | "trophies" | "card">): string {
  switch (r.pays) {
    case "money":
      return `${r.n} prize money`;
    case "page":
      return `${castName("keeper")} reads a page, so one card of yours is made better`;
    case "off":
      return "one card out of your deck";
    case "copy":
      return r.card === undefined || r.card === null ? "a second one of the last card you play here" : `a second ${r.card.name}`;
    case "trophy": {
      const names = (r.trophies ?? []).map((t) => t.name);
      return names.length === 1 ? names[0]! : `a choice of ${names.join(" or ")}`;
    }
  }
}

/** What the door costs him with one more in the cage (one-hand.ts `AtDoor`): nothing, health to hold it, or a burst he cannot hold. */
export const oneMoreCosts = (costs: AtDoor["costs"]): string => (costs === 0 ? "Your bars would hold it." : costs === null ? "Your bars would not hold it, and nor could you." : `Your bars would not hold it: ${costs} health to hold the door, or the cage bursts.`);

/** The same in the text game, which shows no card's Fright beside a thing: now, and by how many cards more he plays to get it in. */
function oneMoreLine({ doors: [now, ...later] }: OneMore): string {
  const said = later.map(({ push, costs }, i) => `${push} after ${numberWord(i + 1)}${costs === 0 ? "" : costs === null ? " (a burst)" : ` (${costs} health)`}`);
  return `${oneMoreCosts(now!.costs)}${said.length === 0 ? "" : ` But each card you play first tells: it pushes ${nameList([`${now!.push} now`, ...said])}.`}`;
}

/** A one-hand room in the text game: that it is one, who sleeps, and each sign with whether it is reached. */
function oneHandLines(v: OneHandView, name: (uid: number) => string): string[] {
  const now = (r: RungView): string => (r.now === "got" ? " Yours." : r.now === "held" ? " Yours if the door shuts." : "");
  return [
    `  One hand, and the room is over.${v.asleep.length === 0 ? "" : ` Asleep, and hitting nobody unless a card of yours frightens them: ${nameList(v.asleep.map(name))}.`}`,
    ...(v.behind.length === 0 ? [] : [`  Awake: ${nameList(v.behind.map(name))}. Of those left outside, only the one that hits hardest hits you.`]),
    ...v.rungs.map((r) => {
      const asks = r.push !== undefined ? `Shut the door on a push of ${r.push}` : r.heads === undefined ? (r.on === null || r.on === undefined ? "Shut in" : `Shut in ${name(r.on)}`) : `Shut in ${numberWord(r.heads)}`;
      return `  ${asks}: ${rungPays(r)}.${now(r)}`;
    }),
    ...v.rungs.flatMap((r) => (r.trophies ?? []).map((t) => `  ${t.name}: ${t.text}`)),
    ...v.more.flatMap((x) => (x.wins.length === 0 ? [] : [`  With ${name(x.uid)} in the cage too: ${nameList(x.wins.map((i) => rungPays(v.rungs[i]!)))}. ${oneMoreLine(x)}`])),
  ];
}

/** The same pay in a few words, for the end of the turn that wins it (as asked, 2026-12-24). */
export const takesHome = (r: Pick<RungView, "pays" | "n" | "trophies" | "card">): string =>
  r.pays === "money" ? rungPays(r) : r.pays === "page" ? "a card made better" : r.pays === "off" ? "a card out of your deck" : r.pays === "trophy" ? "a trophy" : r.card === undefined || r.card === null ? "a second one of your last card" : rungPays(r);

/** What the step asks and what it pays, or where it stands now: what is said after its name. */
export function stepSays(v: Omit<StepView, "name">): string {
  if (v.now === "lost") return "missed.";
  if (v.now === "kept") return `done. It pays ${v.pays} when the fight is won.`;
  if (v.now === "met") return v.instead ? `yours for this room's prize money, on the next page. It pays ${v.pays}.` : `done. It pays ${v.pays}.`;
  const does = `${v.does.charAt(0).toLowerCase()}${v.does.slice(1).replace(/\.$/, "")}`;
  return `${v.instead ? `after the fight, ${does}` : does}. It pays ${v.pays}.`;
}

/** The step's line in the text game and in the words of what the cage pays. */
export const stepLine = (v: StepView): string => `Bonus, ${v.name}: ${stepSays(v)}`;

// ---- the run line and an enemy's words ---------------------------------------------------------------------------

/** The number of a call that nobody answers as things stand (index.ts `whoComes`): a call's own is a place on the case's list. */
export const NOBODY_COMES = -1;

/** An enemy word's clause in an intent (`enemyOp.text`): "cuts 2 bars". `open` and `forget` are A4's to build, and are worded so an intent never reads as a code. */
export function enemyOpText(ev: string, n: number): string {
  switch (ev) {
    case "cut":
      return `cuts ${n} ${barsNoun(n)} off the cage`;
    case "call":
      return n === NOBODY_COMES ? "" : "calls one more in";
    // A4: what each does as its rule plays it (index.ts `open`, `forget`), its condition said, so the intent is true
    // whether or not it lands this turn.
    case "open":
      return `lets in the first in line behind his doors, unless ${numberWord(n)} things are out already`;
    case "forget":
      return `forgets you: unless a card was aimed at it this turn, ${n} of its Fright is gone`;
    // The Hard tuning (2026-12-22; index.ts `swing`). Later that day: it shuts him in at the last of his nerve.
    case "swing":
      return `if none of it gets past your Block, it swings back on him: ${n} Fright, and it shuts him in if that breaks him`;
    case "burn":
      return "burns open the last cell you shut";
    case "winds":
      return `winds up, and hits for ${n} next turn`;
    case "windsLong":
      return `winds up, and hits for ${n} the turn after next`;
    case "throws":
      return n === 0 ? "throws no lock this turn" : `throws a lock at you for ${n}`;
    case "lays":
      return "lays an egg, with half of itself in it";
    case "hatches":
      return "hatches";
    // A4 r3 (the act-three author; LN711): a limb's Derealizing.
    case "fade":
      // Asked for 2026-12-23: that it attacks no more, and is gone when the turn ends.
      return "attacks no more, and is gone when this turn ends";
    default:
      return ev;
  }
}

// ---- the probe's trophies, worded from their data (A3 r1, TT-0.3) ----------------------------------------------------

/** The probe's trophies the cage words here: the Stunt Mat is the dare's, and The Padded Cage and Double or Nothing are the trophies' family's (trophies.ts, 2026-12-22). */
export type CageTrophyKey = Exclude<BuiltTrophyKey, "stunt_mat" | "double" | "padded">;
export const CAGE_TROPHY_KEYS: readonly CageTrophyKey[] = ["indoor", "bullhorn", "earplugs", "padlock", "spare_key", "chalk", "popper", "biscuit", "ring_light", "confetti", "pleaser", "mixed_bag"];

/**
 * A probe trophy's words, from the numbers its rule reads (core `Mechanic.relicText`; TT-0.3): the pack's tuning and the
 * pool's rule numbers (`CAGE_POOL`), each in the words a card says the same thing in. Each says the rule rules.ts and
 * index.ts play now (A3 r1: no first, no once a fight).
 */
export function cageTrophyText(game: Game, k: CageTrophyKey): string {
  const t = cageTuning(game);
  switch (k) {
    case "indoor":
      return "Cards of Loud 1 make no noise.";
    case "bullhorn":
      return `Every Loud is ${t.bullhorn} more. Price: in the cage too.`;
    case "earplugs":
      return "Your noise never reaches what is in the cage.";
    case "padlock":
      return `Each door leaves standing ${shareOf(50, "the bars it did not need")}.`;
    case "spare_key":
      return `Holding the door costs ${t.spareKey} health for each bar short.`;
    case "chalk":
      return `The first card of each fight and after each door frightens every loose thing ${t.chalk}.`;
    case "popper":
      return `Each fight's first Loud card draws ${PLAIN.popper.draw === 1 ? "a card" : `${PLAIN.popper.draw} cards`}. So does every card of Loud ${t.popperLoud} or more.`;
    case "biscuit":
      return `As each fight starts, heal ${PLAIN.biscuit.heal} health and gain ${t.tin} Hype.`;
    case "ring_light":
      return `Each time a door shuts, gain ${t.ringLight} Hype and ${PLAIN.ring_light.money} prize money.`;
    case "confetti":
      // TT-0.4: the cards it acts on, by what they do, not by name.
      return `${plainSaid("confetti")} A card that spends all your Hype spends half.`;
    case "pleaser":
      return `${plainSaid("pleaser")} Each dare you take gives ${t.pleaser} Hype.`;
    case "mixed_bag":
      return plainSaid("mixed_bag");
  }
}

// ---- the front gate's chain (A4 r3, the act-three author, 2026-12-21; cage/gate.ts) ------------------------------------

/** A person of the bible's cast by the name it gives them, capitalised as a line's speaker ("Ruth", "The Doorman"). */
function castName(role: string): string {
  const name = story.cast.find((c) => c.id === role)?.name ?? role;
  return cap(name);
}

/** A line of the front gate's script as the log says it (content/act3/script.ts): its speaker, then its words, exact. */
export function scriptSaid(l: ScriptLine): string {
  const who = l.by === "terminal" ? "Claude" : l.by === "screen" ? "On the screen" : castName(l.by);
  return `${who}: ${l.text}`;
}
