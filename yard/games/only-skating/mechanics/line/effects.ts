// What a card does besides its points and its print: one registry, read by the rule (`fire`), the card's words
// (`clauseWords`), the number beside it in hand (`askedAs`), the wiki's roles (`touches`) and the test player's price
// (`fxWorth`). A card's `mech.line` holds clauses as data (types.ts `Clause`); the three tables here say what each word of
// a clause means: `COUNTS` what it may count, `ACTS` what it may do, `MOMENTS` when. A new card is one entry of data; a
// new word is one row here, and nothing else is written beside it.
//
// A trick's clauses listen from its place in the line, in line order, a part's (`parts.ts` `fx`) from the run's bar, in
// the order got, and a Style's from in play, in the order played: the line first, then the parts, then the Styles. A
// clause that did something says so (`LINE_EV.fired`), which a Style in play and a part flash on and the measures count.

import type { CardUid, EffectSource, EncSim, EnemyUid, EventLog, Op } from "../../../../packages/core/src/index.ts";
import { SCREEN_SEED, addBlock, andList, beginModuleChoice, canPractise, capitalize, cardId, cloneState, copiesRaised, createCard, dealHit, defOf, economyValue, emitMech, encSim, endTurnThroughEnemyTurn, enemyByUid, faceOf, fact, gainGold, gainPlace, hesitate, intentHidden, loseBlock, loseForRun, loseHp, opsIn, payloadsOf, pushEffect, raiseTier, redrawPiles, toDiscard, toDrawTop } from "../../../../packages/core/src/index.ts";
import type { PartKey } from "../../content/keys.ts";
import { card, part } from "../../content/keys.ts";
import { blessingWorks, blessingsCounted, debtsLetGo, lineOf } from "../state.ts";
import type { ActKey, BarRead, Clause, CountKey, Do, Gives, Idle, IfKey, Kind, LineCard, LineState, Moment, Purse, Share, StandKey, StayKey, TimesPart } from "../types.ts";
import { DEBT, KINDS, LINE, LINE_EV, barSize, emptyBar, kindsOn } from "../types.ts";
import { barCounted, blessingSize, countFlips, holds, ridesOf, spotPays, symbolBlock, symbolParts, symbolsHere, timesOf, timesParts } from "./bar.ts";
import { countedFx, countsTimes } from "./boards.ts";
import { POOL } from "./cards.ts";
import { crowdPart } from "./crowd.ts";
import { cardFxOf, cardLineOf, isPlain } from "./data.ts";
import { doAgain } from "./cardop.ts";
import { cardName } from "./card-name.ts";
import { FOE_STATUS, setStacks } from "./foes.ts";
import { spinsLost } from "./habits.ts";
import { isVelvet } from "./landing.ts";
import { PART_ROWS, partDid, partKey } from "./parts.ts";
import { landMidTurn } from "./payload.ts";
import { closesFor, lendHealth, wipeOut } from "./ride.ts";
import { KIND_WORD, figure, numberWord, shareWord } from "./say.ts";
import { picks } from "./weakest.ts";
import { WHOLE, counts, holdsOn, shareFor, shareNext, shareNow, shareOf as countsFor, worn, wornAct, wornDo } from "./stale.ts";
import { spotAdds } from "./spots.ts";
import { waitsForNext } from "./state.ts";
import { lineTuning } from "./tuning.ts";

const PLAYER = { unit: "player" } as const;

// ---- where a clause stands as it happens -----------------------------------------------------------------------------------

/** Whose clause it is: a card's, by its uid, or a part's of hers, by its key. */
export type By = CardUid | PartKey;
const isPart = (by: By): by is PartKey => typeof by === "string";
/** What a loss or a hit that a clause makes is put down to. */
const sourceOf = (by: By): EffectSource => (isPart(by) ? { src: "relic", relic: part(by) } : { src: "card", card: by, attack: false });

/** A clause as it happens: the fight, whose words they are, its place in the line (null for a Style or a part), and what the moment brought. */
export type At = {
  readonly es: EncSim;
  readonly s: LineState;
  readonly by: By;
  readonly mine: LineCard | null;
  readonly on: Moment;
  /** The bar and Grip before the card's own print went on, which a reader counts, and the Block she holds as it happens. */
  readonly was: { readonly bar: BarRead; readonly grip: number };
  readonly block: number;
  /** Health lost (`hurt`), what the clause paid (`spend`), and the foe whose hit it is (`hit`). */
  readonly lost: number;
  readonly spent: number;
  /** Block gained (`blockGained`). */
  readonly gained: number;
  readonly foe: EnemyUid | null;
  /** Who stood there beside the one who falls, as her landing came down (`fell`): neither he, up again, nor one the fall lets in is one of "the others" (2026-12-24: Dominoes felled him as he stepped in, and LAND had said what he would do to her). */
  readonly others: ReadonlySet<number> | null;
  /** The foe the card was aimed at as it was played. */
  readonly aim: EnemyUid | null;
  /** Whether it happens in her own turn, cards in hand: what it draws, she draws now, and otherwise next turn. */
  readonly now: boolean;
  /** The bar as a clause counts it: at a landing, the one that was landed. */
  readonly bar: BarRead;
  /** The cards that landed, whose landing this is (`land`); none at any other moment. */
  readonly landed: readonly LineCard[];
  /** Core operations to run once the clause is done: a draw or energy in her own turn. */
  readonly ops: Op[];
};

/** Whether the moment is always in her own turn. */
const inHerTurn = (on: Moment): boolean => on === "play" || on === "third" || on === "first";

/** A card's clause as it would happen now, played, with nothing brought but what `over` says. */
export const atNow = (es: EncSim, s: LineState, by: By, over: Partial<At> = {}): At => ({ es, s, by, mine: null, on: "play", was: { bar: s.bar, grip: s.grip }, block: es.enc.player.block, lost: 0, spent: 0, gained: 0, foe: null, others: null, aim: null, now: true, bar: s.bar, landed: [], ops: [], ...over });

// ---- the counts ----------------------------------------------------------------------------------------------------------------

/**
 * A count: the words a card says it with ("for each spin", or with `noun` the thing itself, "the Block you hold"; `many`, by steps of it: "for every 5 Block you hold"), its
 * name in core's `scales`, what it usually is in the deck it is meant for, the wiki terms it reads, and its reading.
 */
type CountRow = { readonly said: string; readonly noun?: true; readonly many?: string; readonly scale: string; readonly usual: number; readonly terms: readonly string[]; readonly read: (at: At) => number };

/** The last trick before a card in the line, or in the whole of it, that is no copy, or null. */
export function lastBefore(at: Pick<At, "es" | "s" | "mine">): LineCard | null {
  const i = at.mine === null ? at.s.cards.length : at.s.cards.lastIndexOf(at.mine);
  for (const c of (i < 0 ? at.s.cards : at.s.cards.slice(0, i)).slice().reverse()) if (!c.plain && !copies(at.es, c.uid)) return c;
  return null;
}

/** What a card means by "the trick before it": the last one, or under the Best Trick Medal the one of the line with the most points as they stand, itself and copies left out. */
export function trickBefore(at: Pick<At, "es" | "s" | "mine">): LineCard | null {
  if (!holds(at.es, "best_trick_medal")) return lastBefore(at);
  let best: LineCard | null = null;
  for (const c of at.s.cards) if (c !== at.mine && !c.plain && !copies(at.es, c.uid) && c.points >= (best?.points ?? 0)) best = c;
  return best;
}

/** The so many different tricks before it, the last first, as `trickBefore` finds each; `cards`: the line it lies in, or has just landed in. */
export function tricksBefore(es: EncSim, s: LineState, cards: readonly LineCard[], mine: LineCard, n: number): readonly number[] {
  const out: number[] = [];
  for (let left = [...cards]; out.length < n; ) {
    const c = trickBefore({ es, s: { ...s, cards: left }, mine });
    if (c === null) break;
    left = left.filter((x) => x !== c);
    if (c.uid !== mine.uid && !out.includes(c.uid)) out.push(c.uid);
  }
  return out;
}
/** Whether a trick of hers can be made better for good: one that is hers for this fight alone cannot. */
export const lastsRun = (es: EncSim, uid: number): boolean => es.run.deck[uid as CardUid]?.lifetime === "run";

/** Whether a card says that it leaves the deck with the Fix it gives (High Five). */
const givesFix = (es: EncSim, uid: number): boolean => clausesOf(es, uid as CardUid).some((c) => c.do.some((d) => d.act === "fixes"));
/**
 * The tricks before a card of the line that it makes better for good, the last first: those that are hers for the run, past
 * any other that gives a Fix and goes. None where the card itself is hers for this fight alone: it has no deck to leave, and
 * would give one a turn.
 */
const tricksToFix = (es: EncSim, s: LineState, cards: readonly LineCard[], mine: LineCard, n: number): readonly number[] =>
  !lastsRun(es, mine.uid) ? [] : tricksBefore(es, s, cards.filter((c) => c === mine || !givesFix(es, c.uid)), mine, n).filter((uid) => lastsRun(es, uid));

/** The points more, for good, that a trick has of a Fix that is Fixed already. */
export const GOLDER = 4;
/** A trick of hers is Fixed for good, there and then, and one that can't be any more has `GOLDER` more points. */
function fixForGood(es: EncSim, s: LineState, uid: number): void {
  if (canPractise(es.game, es.run, uid as CardUid)) raiseTier(es, uid as CardUid);
  else s.notches = { ...s.notches, [uid]: (s.notches[uid] ?? 0) + GOLDER };
}

/**
 * What it comes to that these are fixed for good, one after another, a trick twice where two cards ask for it: one that is Fixed by then has more
 * points, each time. `of`: every card it makes better, with the copies the Stencil takes along. Read before it is done. Regression (dealt,
 * 2027-01-02): with the Stencil LAND said "Layback is Fixed for good", and all three were.
 */
export function fixWords(es: EncSim, all: readonly number[]): { readonly of: readonly number[]; readonly says: string } | null {
  const asked = [...new Set(all)], along = new Map<number, readonly number[]>();
  // The second of two copies is Fixed by the first.
  for (const uid of asked) if (canPractise(es.game, es.run, uid as CardUid) && ![...along.values()].flat().includes(uid)) along.set(uid, copiesRaised(es.game, es.run, es.run.deck[uid as CardUid]!).map((c) => c.uid as number));
  const more = (uid: number): number => GOLDER * (all.filter((x) => x === uid).length - (along.has(uid) ? 1 : 0));
  const sizes = [...new Set(asked.map(more))].filter((n) => n > 0).map((n) => ({ n, uids: asked.filter((uid) => more(uid) === n) }));
  const names = (uids: readonly number[]): string => andList(uids.map((uid) => cardName(es, uid)));
  const alone = [...along].filter(([, copies]) => copies.length === 0).map(([uid]) => cardName(es, uid)), every = [...along].filter(([, copies]) => copies.length > 0).map(([uid]) => `every ${cardName(es, uid)}`);
  const says = [...(along.size === 0 ? [] : [`${andList([...alone, ...every])} ${along.size === 1 ? "is" : "are"} Fixed for good`]), ...sizes.map(({ n, uids }) => `${names(uids)} ${uids.length === 1 ? "has" : "have"} ${n} more points for good`)];
  return asked.length === 0 ? null : { of: [...new Set([...asked, ...[...along.values()].flat()])], says: `${capitalize(says.join(", and "))}.` };
}

/** What a card gives her past the fight, by the word for it: a card that waited for the Picker gives it once (`LineCard.waited`), and says so. */
export const LASTS: Readonly<Partial<Record<Do["act"], "coin" | "health" | "Fix">>> = { coin: "coin", heal: "health", fixes: "Fix" };
export const lasts = (es: EncSim, uid: CardUid): "coin" | "health" | "Fix" | null => clausesOf(es, uid).flatMap((c) => c.do.flatMap((d) => LASTS[d.act] ?? [])).at(0) ?? null;

/** Whether a clause speaks of the trick before it. */
export const readsBefore = (c: Clause): boolean => c.do.some((d) => d.act === "again" || d.act === "fixes" || d.per === "before" || d.keeps === "pair");

/** Whether a card is one that does another trick again, which no copy may copy. */
const copies = (es: EncSim, uid: number): boolean => clausesOf(es, uid as CardUid).some((c) => c.do.some((d) => d.act === "again"));

/** The Block printed on the grind tricks in the line (Lean On It): for each card in it that put a grind, the Block its face gives at its tier. */
function grindBlockOf(es: EncSim, s: LineState): number {
  let n = 0;
  for (const c of s.cards) {
    if (c.put.grind <= 0 || es.run.deck[c.uid as CardUid] === undefined) continue;
    const face = faceOf(es.game, es.run, c.uid as CardUid);
    for (const op of face === null ? [] : opsIn(face.effect)) if (op.op === "block" && typeof op.amount === "number") n += worn(op.amount, countsFor(c).n);
  }
  return n;
}

/** Set while `comingAt` reads the turn, so nothing that happens on its copy asks it again. */
let asking = false;

/** Whether what happens now happens on the copy `comingAt` reads. */
export const onlyAsked = (): boolean => asking;

/** Health enough that nothing that hits her on a copy is her last. */
const SPARE = 1_000_000_000;

/** Whether what is coming at her is not hers to know: one of them hides the move he makes this turn. RIDE ON's number is "?" then, and so is that of a card that counts it. */
export const comesHidden = (es: EncSim): boolean => es.enc.enemies.some((e) => !e.justIn && intentHidden(es, e.uid));

/**
 * What would hit her now if she rode on, before Block: the foes' own hits, the hit they close in with and what hangs over
 * her where that comes down, so that this much Block is enough by itself. A closing-in hit no Block stops is not in it
 * (`ride.ts` `hadEnough`). A move he hides is in it, for it comes: she learns of it by playing the card, and the page
 * says no number before that (`cardop.ts` `readerNow`). The card that asks (`by`) is not yet in the line. `line` is the line it's asked
 * in: a card in hand asks with its own symbols on the bar already, since a place may read the bar as her turn ends (Two
 * Licences), and it adds what it finds with them there.
 */
export function comingAt(es: EncSim, line: LineState, by: By): number {
  if (asking) return 0;
  asking = true;
  try {
    let hits = 0;
    const log: EventLog = {
      enabled: true,
      emit(e) {
        if (e.e === "hit" && e.target.unit === "player") hits += e.amount - (e.taken ?? 0);
      },
      open() {},
      close() {},
      take: () => [],
    };
    const state = cloneState(es.state);
    redrawPiles(state, SCREEN_SEED);
    const at = encSim({ game: es.game, state, log });
    lendHealth(at, SPARE);
    at.enc.pending = null;
    const s = lineOf(at);
    if (s !== null) {
      s.cards = s.cards.filter((c) => c.uid !== (by as number));
      s.bar = { ...line.bar };
      s.tricksThisTurn = line.tricksThisTurn;
    }
    const ends = (): boolean => endTurnThroughEnemyTurn(at, payloadsOf(at.game).none(at));
    // Where that end lets her go on, their turn comes with the next one.
    if (!ends() && at.enc.outcome === null) ends();
    return hits;
  } finally {
    asking = false;
  }
}

const foesStanding = (es: EncSim): number => es.enc.enemies.filter((e) => e.hp > 0).length;

export const COUNTS: Readonly<Record<CountKey, CountRow>> = {
  // A reader's: the bar as the card is played, never what its own card puts on it.
  otherSpins: { said: "for each other spin in your line", scale: "other spins in your line", usual: 1.5, terms: ["spin"], read: (at) => barCounted(at.es, at.was.bar).spin },
  otherGrinds: { said: "for each other grind in your line", scale: "other grinds in your line", usual: 1.5, terms: ["grind"], read: (at) => barCounted(at.es, at.was.bar).grind },
  otherFlips: { said: "for each other flip in your line", scale: "other flips in your line", usual: 1.5, terms: ["flip"], read: (at) => barCounted(at.es, at.was.bar).flip },
  // The one more that Grip Tape Halo counts brings no Grip, so it is none of these.
  handsWithGrip: { said: "for each other hand trick you have a Grip for", scale: "other hand tricks in your line held with Grip", usual: 1, terms: ["hands", "grip"], read: (at) => Math.min(at.was.bar.hands, at.was.grip) },
  kinds: { said: "for each kind in your line", scale: "kinds in your line", usual: 2, terms: ["bar"], read: (at) => kindsOn(at.bar).length },
  ridden: { said: "for each ride on this line", scale: "rides on this line", usual: 1.2, terms: ["ride"], read: (at) => ridesOf(at.s) },
  grindBlock: { said: "the Block of your grind tricks", noun: true, scale: "Block of the grind tricks in the line", usual: 6, terms: ["grind", "block"], read: (at) => grindBlockOf(at.es, at.s) },
  blessings: { said: "for each blessing you hold", scale: "blessings held", usual: 1, terms: ["blessing"], read: (at) => blessingsCounted(at.es) },
  debtsLetGo: { said: "for each debt you're rid of this run", scale: "debts you're rid of this run", usual: 1, terms: ["debt"], read: (at) => debtsLetGo(at.es) },
  // Primo's price. It goes on over a landing in the middle of the turn, which empties the bar: a line that lands by itself (Hair Trigger) would be paid for with the same three health for ever.
  otherFlipsTurn: { said: "for each other flip this turn", scale: "other flips this turn", usual: 1.5, terms: ["flip"], read: (at) => Math.max(0, (at.s.flipsThisTurn ?? 0) - (at.bar.flip - at.was.bar.flip)) },
  // A clause's: everything there is, the card's own print too.
  grinds: { said: "for each grind in your line", scale: "grinds in your line", usual: 2.5, terms: ["grind"], read: (at) => barCounted(at.es, at.bar).grind },
  hands: { said: "for each hand trick in your line", scale: "hand tricks in your line", usual: 2.5, terms: ["hands"], read: (at) => barCounted(at.es, at.bar).hands },
  flips: { said: "for each flip in your line", scale: "flips in your line", usual: 2.5, terms: ["flip"], read: (at) => barCounted(at.es, at.bar).flip },
  spins: { said: "for each spin in your line", many: "spins in your line", scale: "spins in your line", usual: 2.5, terms: ["spin"], read: (at) => barCounted(at.es, at.bar).spin },
  styles: { said: "for each Style in play", scale: "Styles in play", usual: 1.8, terms: [], read: (at) => at.es.enc.piles.habits.length },
  grip: { said: "for each Grip you hold", scale: "Grip held", usual: 3, terms: ["grip"], read: (at) => at.s.grip },
  block: { said: "the Block you hold", noun: true, many: "Block you hold", scale: "Block held", usual: 9, terms: ["block"], read: (at) => at.block },
  tricksThisTurn: { said: "for each trick this turn", scale: "tricks this turn", usual: 3, terms: ["trick"], read: (at) => at.s.tricksThisTurn },
  tricksInLine: { said: "for each trick in the line", scale: "tricks in the line", usual: 4, terms: ["trick", "line"], read: (at) => at.s.cards.filter((c) => !c.plain && counts(c)).length + (at.mine === null && at.on === "play" ? 1 : 0) },
  before: { said: "the points of the trick before it", noun: true, scale: "points of the trick before it", usual: 6, terms: ["trick", "line"], read: (at) => trickBefore(at)?.points ?? 0 },
  lost: { said: "for each health you lose", many: "health you lose", scale: "health lost while it is in the line", usual: 5, terms: [], read: (at) => at.lost },
  gained: { said: "as much", noun: true, scale: "Block gained", usual: 5, terms: ["block"], read: (at) => at.gained },
  landings: { said: "for each landing this fight", scale: "landings this fight", usual: 1.2, terms: ["land"], read: (at) => at.s.landings },
  onBar: { said: "for each symbol in your line", scale: "symbols in your line", usual: 3.5, terms: ["bar"], read: (at) => barSize(barCounted(at.es, at.bar)) },
  // How many is the purse's to say (`PURSES`), and so are the terms.
  spent: { said: "for each", scale: "what it spends", usual: 3, terms: [], read: (at) => at.spent },
  inHand: { said: "for each card left in hand", scale: "cards left in hand", usual: 2.5, terms: [], read: (at) => at.es.enc.piles.hand.filter((h) => h.uid !== at.by).length },
  foes: { said: "for each foe standing", scale: "foes standing", usual: 1.8, terms: [], read: (at) => foesStanding(at.es) },
  moreFoes: { said: "for each foe past the first", scale: "foes standing past the first", usual: 0.8, terms: [], read: (at) => Math.max(0, foesStanding(at.es) - 1) },
  felled: { said: "the health it started with", noun: true, scale: "health the foe it fells started with", usual: 40, terms: [], read: (at) => at.lost },
  linePoints: { said: "the points in your line", noun: true, scale: "points in the line", usual: 30, terms: ["line"], read: (at) => at.s.trickPoints + at.s.plainPoints },
  coming: { said: "what is coming at you this turn", noun: true, scale: "what is coming at her this turn", usual: 10, terms: [], read: (at) => comingAt(at.es, at.s, at.by) },
};

/** A count's words. */
export const countSaid = (k: CountKey): string => COUNTS[k].said;

/** One drawn for each thing paid: "Discard your hand to draw that many more cards"; and Block, paid as one amount: "Every foe loses that much health". */
const THAT_MANY = "that many";
const THAT_MUCH = "that much";

/** What a thing done counts, in words: "for each grind in your line", or by steps, "for every 15"; what is paid by its purse, "for each card". */
export const perSaid = (d: Pick<Do, "act" | "n" | "per" | "every">, purse: Purse = "grip"): string => {
  if (d.act === "closingTimes") return NEXT_CLOSING;
  // What is paid is named as it is paid ("Pay all your coin to ... for every 10").
  if (d.every !== undefined) return `for every ${figure(d.every)}${d.per === "spent" ? "" : ` ${COUNTS[d.per!].many ?? COUNTS[d.per!].scale}`}`;
  if (d.per !== "spent") return countSaid(d.per!);
  return d.act === "draw" && d.n === 1 ? THAT_MANY : `for each${PURSES[purse].one}`;
};

// ---- what a clause is paid in --------------------------------------------------------------------------------------------------

/** A purse: how much of it she has, paying from it, a price in it as a card opens with it, its terms, and to the test player what one of it is worth and how much an `all` usually is. */
type PurseRow = { readonly held: (es: EncSim, s: LineState, by: By) => number; readonly pay: (es: EncSim, s: LineState, n: number, by: By, now: boolean) => void; readonly one: string; readonly some: (n: number) => string; readonly all: string; readonly none: string; readonly terms: readonly string[]; readonly worth: (p: Prices) => number; readonly usual: number };

export const PURSES: Readonly<Record<Purse, PurseRow>> = {
  grip: { held: (_es, s) => s.grip, pay: (es, s, n, _by, now) => spendGrip(es, s, n, now), one: "", some: (n) => `spend ${n} Grip to `, all: "spend all your Grip", none: "Grip", terms: ["grip"], worth: (p) => p.grip, usual: 3 },
  coin: { held: (es) => es.run.gold, pay: (es, s, n) => (gainGold(es, -n), (s.paid += n), fire(es, s, "paid", { spent: n })), one: "", some: (n) => `pay ${n} coin to `, all: "pay all your coin", none: "coin", terms: [], worth: (p) => p.coin, usual: 45 },
  // The cards in her hand beside the one that asks.
  hand: { held: (es, _s, by) => handBut(es, by).length, pay: (es, _s, _n, by) => handBut(es, by).forEach((uid) => toDiscard(es, uid)), one: " card", some: (n) => `discard ${n} cards to `, all: "discard your hand", none: "other cards", terms: [], worth: (p) => 0.4 * p.draw, usual: 2.5 },
  energy: { held: (es) => es.enc.player.energy, pay: (es, _s, n) => spendEnergy(es, n), one: "", some: (n) => `spend ${n} energy to `, all: "spend all your energy", none: "energy", terms: ["energy"], worth: (p) => p.energy, usual: 1.5 },
  block: { held: (es) => es.enc.player.block, pay: (es, _s, n) => void loseBlock(es, PLAYER, n), one: "", some: (n) => `spend ${n} Block to `, all: "spend all your Block", none: "Block", terms: ["block"], worth: (p) => p.block, usual: 10 },
};

/** Energy spent by a card's words, or got by them where `n` is under 0. */
function spendEnergy(es: EncSim, n: number): void {
  es.enc.player.energy -= n;
  es.log.emit({ e: "energy", delta: -n, after: es.enc.player.energy });
}

/** Her hand without the card that asks. */
function handBut(es: EncSim, by: By): readonly CardUid[] {
  return es.enc.piles.hand.map((h) => h.uid).filter((uid) => uid !== by);
}

const purseOf = (c: Clause): PurseRow => PURSES[c.purse ?? "grip"];

/**
 * What a clause would take of its purse now: 0 for one with no price, null where she holds too little of it. All of it is never less than
 * what one of its steps takes.
 */
export function priceNow(es: EncSim, s: LineState, by: By, c: Clause): number | null {
  if (c.spend === undefined) return 0;
  const held = purseOf(c).held(es, s, by);
  const need = c.spend === "all" ? Math.max(1, held, ...c.do.map((d) => d.every ?? 1)) : c.spend;
  return held < need ? null : need;
}

/** Whether a trick in the line would have every foe lose its turn on a ride she set off on now: she has what it asks. */
export const flinches = (es: EncSim, s: LineState): boolean =>
  s.cards.some((x) => clausesOf(es, x.uid as CardUid).some((c) => c.on === "ride" && c.do.some((d) => d.act === "flinch") && priceNow(es, s, x.uid as CardUid, c) !== null));

// ---- the acts ------------------------------------------------------------------------------------------------------------------

/** A usual fight's prices, in foe health, for what an act gives (value.ts fills it from a fight of the pack). */
export type Prices = { readonly point: number; readonly block: number; readonly grip: number; readonly draw: number; readonly energy: number; readonly health: number; readonly symbol: (k: Kind) => number; readonly wipeOut: number; readonly blockHeld: number; readonly windUp: number; readonly coin: number };

/**
 * An act: its doing (true when it did something), its words (`n` as the card says it, `by` its count's words after a
 * space, "" for none, `next` where it comes next turn), what `n` of it is worth to the test player, the wiki terms it makes, and those it only pays for.
 */
type ActRow = {
  readonly apply: (at: At, n: number, d: Do) => boolean;
  readonly say: (n: number, by: string, d: Do, on: Moment, next?: true) => string;
  /** Its words where what it counts is a thing: "add the Block you hold to the line". Absent: `say`, "for" the thing. */
  readonly of?: (what: string) => string;
  readonly worth: (n: number, p: Prices, d: Do) => number;
  readonly terms: readonly string[];
  readonly reads?: readonly string[];
  /** It lasts for as long as its card lies in the line, and its words say so ("In the line: "), though it begins as the card is played. */
  readonly lasts?: true;
  /** Its words are the whole of it, with nothing of when before them ("This stays in the line when you land."). */
  readonly bare?: true;
  /** It is the foes' doing, not hers: "Spend all your Block. Every foe loses that much health." */
  readonly theirs?: true;
  /** A turn's first or third trick may be said to do it: "Every third trick in a turn lands the line." */
  readonly tricks?: true;
  /** A sentence its clause ends with. */
  readonly then?: string;
};

/** Whether a card of the line scores: not one that lies there for nothing. */
const scores = (c: LineCard): boolean => c.stale !== true && counts(c);
/** The points no card of her line has fewer of, under the Jammed Scoreboard: what the first of it that scores has; 0 without it. */
export const jammedAt = (es: EncSim, s: LineState): number => (holds(es, "jammed_scoreboard") ? (s.cards.find(scores)?.points ?? 0) : 0);
/** The line has changed: each card with fewer points than its first has as many. A plain one's stay plain. One that joins is given them as it does (`cardop.ts` `pointsLaid`). */
export function jams(es: EncSim, s: LineState): void {
  const least = jammedAt(es, s);
  let up = 0;
  for (const c of s.cards) {
    const n = least - c.points;
    if (n <= 0 || !scores(c)) continue;
    c.points += n;
    if (c.plain) s.plainPoints += n;
    else s.trickPoints += n;
    up += n;
  }
  partDid(es, "jammed_scoreboard", up);
}

/** The trick the long hand has taken out of the line (marks.ts), or null. */
const inHisHand = (s: LineState): LineCard | null => s.watched?.hand?.card ?? null;

/** Adds points to a card's own place in the line; a Style's go to the last trick in it. A stale trick takes none. */
export function addPoints(es: EncSim, s: LineState, mine: LineCard | null, n: number): void {
  const to = mine ?? [...s.cards].reverse().find((c) => !c.plain) ?? null;
  if (to?.stale === true || to?.share === 0) return;
  if (to !== null) to.points += n;
  // One the long hand has is not in the line, and what its words add to it goes along with it (marks.ts).
  if (to !== null && to === inHisHand(s)) return;
  if (to?.plain === true) to.into = (to.into ?? 0) + n;
  s.trickPoints += n;
  jams(es, s);
}

/**
 * Magazine Shin Guards: Block a hit takes off her is a point each on the line: on the last trick
 * of it that counts, or on the line alone where none does. What goes while the line is landing is the next one's. Regression (somebody's run,
 * 2027-01-02): what fell off unused as her turn started counted too, so a wall of 200 Block put 200 on the line every turn, for nothing.
 */
export function blockHit(es: EncSim, s: LineState, n: number): void {
  if (n <= 0 || es.enc.outcome !== null || !holds(es, "magazine_shin_guards")) return;
  if (!waitsForNext(es, n)) {
    const last = s.cards.findLast((c) => !c.plain && counts(c));
    if (last !== undefined) addPoints(es, s, last, n);
    else s.trickPoints += n;
  }
  partDid(es, "magazine_shin_guards", n);
}

/** "one more spin", "two more spins". */
const more = (n: number, k: Kind): string => (n === 1 ? `one more ${KIND_WORD[k].one}` : `${numberWord(n)} more ${KIND_WORD[k].many}`);
const some = (n: number, k: Kind): string => (n === 1 ? `a ${KIND_WORD[k].one}` : `${numberWord(n)} ${KIND_WORD[k].many}`);
/** Symbols on the bar have become others: the cards of the line that laid them are told so (`LineCard.also`), so that each still has its own. */
function turned(s: LineState, from: readonly Kind[], to: Kind): void {
  for (const c of s.cards) for (const k of from) {
    const n = c.put[k] + (c.also?.[k] ?? 0);
    if (n === 0 || k === to) continue;
    c.also ??= emptyBar();
    c.also[k] -= n;
    c.also[to] += n;
  }
}

/** Moments whose cards and energy come in the turn they happen in, or in the draw right after. */
const NOW: ReadonlySet<Moment> = new Set(["play", "third", "first", "turn", "gripSpent", "wipeOut", "shuffle"]);
/** What is not hers until the draw of her next turn, where the moment is no part of this one: said once, at the clause's end. */
const LATER: ReadonlySet<ActKey> = new Set(["draw", "energy", "hand"]);
const nextTurn = (c: Clause): string => ((c.next === true || !NOW.has(c.on)) && c.do.some((d) => LATER.has(d.act)) ? " next turn" : "");

/** Puts symbols on the bar that no trick's print puts there: each hand trick gives its Grip, and the spot and her parts their Block, as ever. True where there were any. */
function putMore(at: At, add: BarRead): boolean {
  if (at.mine === null || at.mine !== inHisHand(at.s)) for (const k of KINDS) at.s.bar[k] += add[k];
  if (at.mine !== null && barSize(add) > 0) {
    at.mine.also ??= emptyBar();
    for (const k of KINDS) at.mine.also[k] += add[k];
  }
  countFlips(at.s, add);
  at.s.grip += add.hands;
  addBlock(at.es, PLAYER, symbolBlock(at.es, at.s, add));
  symbolParts(at.es, add);
  return barSize(add) > 0;
}

/** Symbols come off the bar by a card, each one heard as it goes; none while a card holds them there. False where there was none to lose. */
function takeOff(at: At, takes: BarRead): boolean {
  const { es, s } = at;
  if (barSize(s.bar) === 0) return false;
  if (standing(es, s, "holdBar") > 0) return stood(es, s, "holdBar"), true;
  const before = barSize(s.bar);
  for (const k of KINDS) s.bar[k] = Math.max(0, s.bar[k] - takes[k]);
  for (let i = barSize(s.bar); i < before; i++) fire(es, s, "shed");
  return true;
}

/** What a foe can lose now: all its health, but Velvet's stops at her floor whatever hurts her (promise 30). */
export function hurtable(es: EncSim, uid: EnemyUid): number {
  const e = enemyByUid(es, uid);
  return e === null ? 0 : isVelvet(es, uid) ? Math.max(0, e.hp - lineTuning(es.game).velvetFloor) : e.hp;
}

/**
 * Whether a card lies in one of her two piles. A card of her line is in the discard until that is shuffled into the draw pile, which a long turn may do.
 * Regression (played by hand, 2026-12-28): Long Game had shuffled Blur away, and the 720 it was landed with did not bring it back.
 */
export const inAPile = ({ enc: { piles } }: EncSim): ((uid: CardUid) => boolean) => ((lies) => (uid: CardUid) => lies.has(uid))(new Set<CardUid>([...piles.discard, ...piles.window, ...piles.unseen]));

/** Whether a card that lands can go on top of her draw pile: it lies in the discard or in the draw pile already, and does not come back to her hand. */
function canGoBack(es: EncSim, s: LineState, uid: CardUid): boolean {
  return inAPile(es)(uid) && !s.next.back.includes(uid) && !clausesOf(es, uid).some((c) => (c.on === "land" || c.on === "end") && c.do.some((d) => d.act === "hand"));
}

/**
 * The cards that landed and can go on top of her draw pile, each once, in the order played: one that lies in the discard or
 * is in the draw pile already. Not one that is used up, that stayed in the line, or that is in her hand or comes back to it.
 */
function goesBack({ es, s, landed }: At): readonly CardUid[] {
  return [...new Set(landed.map((c) => c.uid as CardUid))].filter((uid) => canGoBack(es, s, uid) && !s.cards.some((c) => c.uid === (uid as number)));
}

/** On top of her draw pile. One that lies further down in it is a card of the line she has before her and none she has yet to see, so what comes after this can still be told. */
function putOnTop(es: EncSim, uid: CardUid): void {
  const { unseen, window } = es.enc.piles, lies = unseen.indexOf(uid);
  if (lies >= 0) window.push(...unseen.splice(lies, 1));
  toDrawTop(es, uid);
}

/** A card hits a foe outside a landing: its Block stops it. */
function hitFoe(at: Pick<At, "es" | "by">, uid: EnemyUid, n: number): boolean {
  const e = enemyByUid(at.es, uid);
  if (e === null) return false;
  dealHit(at.es, sourceOf(at.by), null, { unit: "enemy", uid }, Math.min(n, hurtable(at.es, uid) + e.block), false);
  return true;
}

/** Every foe standing takes `n` from a part of hers, and it is seen to. */
export function partHitsAll(es: EncSim, by: PartKey, n: number): void {
  partDid(es, by, n);
  for (const e of [...es.enc.enemies]) if (es.enc.outcome === null) hitFoe({ es, by }, e.uid, n);
}

/** Her discard pile has become her draw pile: what waits for that is heard the first time it does each turn. */
export function lineShuffled(es: EncSim, s: LineState): void {
  if (s.shuffled) return;
  s.shuffled = true;
  fire(es, s, "shuffle", { now: true });
}

/**
 * The third trick of a turn lands the line once its card has done all it says: the landing waits beneath what is under way,
 * her card's play or, where a foe's hit played the trick again, that foe's move. The landing is her card's either way.
 */
function landAfter(at: At): boolean {
  const playing = at.es.stack.at(-1);
  if (playing === undefined) return false;
  at.es.stack.splice(-1, 0, { effect: [{ op: "mech", id: LINE, ev: "land", n: 1 }], next: 0, ctx: { ...playing.ctx, source: sourceOf(at.by), target: null }, done: null });
  return true;
}

/** So many cards drawn, "half a card" and "a quarter of a card" too: what a used card draws for each thing it counts (`stale.ts`). */
const cardsSaid = (n: number, more: boolean): string => (n >= 1 ? `${figure(n)} ${more ? "more " : ""}${n === 1 ? "card" : "cards"}` : `${shareOf(n, "a card")}${more ? " more" : ""}`);

/** An act that is so while its card is there (`standing`): nothing is done as it happens. */
const isSo = (row: Omit<ActRow, "apply">): ActRow => ({ apply: () => false, ...row });
/** What Any Second Now adds to the multiplier, as its words name it; the number it stands at is said after these (`closingNow`). */
const NEXT_CLOSING = "the next closing-in hit";
/** The steps of a lap, as the line's own card operations (`cardop.ts`): what the line's cards do on a ride, once; and the closing in. */
export const LAP = { rides: "lapRides", ends: "lapEnds" } as const;
/** What a usual landing's tricks come to before the multiplier: what one more on the multiplier is worth. */
const LANDS_FOR = 14;

/** Symbols put on the bar, `put` naming them: "put two grinds and a hand trick in your line"; what is counted there is counted "in it". */
const putSaid = (put: string, by: string, on: Moment): string => (on === "land" ? `your next line starts with ${put}${by}` : `put ${put} in your line${by.replace(/ in your line$/, " in it")}`);

/** What stays when she lands, by what the card keeps: its words, and what it is worth. */
const STAYS: Readonly<Record<StayKey, { readonly said: string; readonly worth: (p: Prices) => number }>> = {
  this: { said: "this stays in the line when you land", worth: (p) => 5 * p.point + p.symbol("spin") },
  pair: { said: "this and the trick before it stay in the line when you land", worth: (p) => 11 * p.point + 2 * p.symbol("spin") },
  rest: { said: "land: everything but this stays in the line", worth: (p) => 1.6 * LANDS_FOR * p.point },
  spins: { said: "landing does not clear your spins", worth: (p) => 2 * LANDS_FOR * p.point },
};

export const ACTS: Readonly<Record<ActKey, ActRow>> = {
  points: {
    apply: (at, n) => (addPoints(at.es, at.s, at.mine, n), true),
    // While it listens from the line, "the line" is said once, by the moment.
    // The line is empty once she has landed: what a landing adds is what her next line starts with.
    say: (n, by, _d, on) => (on === "land" ? `your next line starts with ${figure(n)} points${by}` : `+${figure(n)}${on === "hurt" ? "" : " to the line"}${by}`),
    of: (what) => `add ${what} to the line`,
    worth: (n, p) => n * p.point,
    terms: ["line"],
  },
  times: {
    apply: (at, n) => {
      if (at.mine === null || at.mine.points <= 0) return false;
      addPoints(at.es, at.s, at.mine, at.mine.points * (n - 1));
      return true;
    },
    say: (n) => `${n === 2 ? "double" : n === 3 ? "triple" : `multiply by ${figure(n)}`} this trick's points`,
    worth: (n, p) => (n - 1) * 5 * p.point,
    terms: ["line"],
  },
  again: {
    apply: (at, n) => {
      const t = trickBefore(at);
      if (t === null) return false;
      let did = false;
      for (let i = 0; i < n; i++) did = doAgain(at.es, at.s, t.uid as CardUid, countsFor(t), at.now) || did;
      return did;
    },
    say: (n, by, _d, on) => (on === "hit" ? "the last trick in your line happens again" : `do the trick before it ${n > 1 ? `${numberWord(n)} more times` : "again"}${by}`),
    worth: (n, p) => n * (6 * p.point + p.symbol("spin")),
    terms: ["trick", "bar", "line"],
  },
  block: {
    apply: (at, n) => (addBlock(at.es, PLAYER, n), true),
    say: (n, by) => `gain ${figure(n)} Block${by}`,
    of: (what) => (what === COUNTS.block.said ? "double your Block" : `gain Block equal to ${what}`),
    worth: (n, p) => n * p.block,
    terms: ["block"],
  },
  grip: {
    apply: (at, n) => {
      at.s.grip += n;
      if (at.mine !== null) at.mine.grips = (at.mine.grips ?? 0) + n;
      return true;
    },
    say: (n, by) => `gain ${figure(n)} Grip${by}`,
    worth: (n, p) => n * p.grip,
    terms: ["grip"],
  },
  put: {
    apply: (at, n, d) => putMore(at, { ...emptyBar(), [d.kind!]: n }),
    // The bar is empty once she has landed: what a landing puts on it is what her next line starts with.
    say: (n, by, d, on) => putSaid(some(n, d.kind!), by, on),
    worth: (n, p, d) => n * p.symbol(d.kind!),
    terms: ["bar"],
    tricks: true,
  },
  lose: {
    apply: (at, n) => {
      loseHealth(at.es, at.s, n, at.by, at.on === "play");
      return true;
    },
    say: (n, by) => `lose ${figure(n)} health${by}`,
    worth: (n, p) => -n * p.health,
    terms: [],
  },
  strike: {
    apply: (at, n) => at.foe !== null && hitFoe(at, at.foe, n),
    say: (n, by) => `it takes ${figure(n)}${by}`,
    worth: (n) => n,
    terms: [],
  },
  draw: {
    apply: (at, n) => (at.now ? at.ops.push({ op: "draw", n }) : (at.s.next.draw += n), true),
    say: (n, by, _d, _on, next) => (by === ` ${THAT_MANY}` ? `draw that many${next === true ? " more" : ""} cards` : `draw ${cardsSaid(n, next === true)}${by}`),
    worth: (n, p) => n * p.draw,
    terms: [],
  },
  energy: {
    apply: (at, n) => (at.now ? at.ops.push({ op: "gainEnergy", n }) : (at.s.next.energy += n), true),
    say: (n, by, _d, _on, next) => `gain ${figure(n)} ${next === true ? "more " : ""}energy${by}`,
    worth: (n, p) => n * p.energy,
    terms: ["energy"],
  },
  top: {
    apply: (at) => {
      if (isPart(at.by) || !inAPile(at.es)(at.by)) return false;
      putOnTop(at.es, at.by);
      return true;
    },
    say: () => "put this on top of your draw pile",
    worth: (_n, p) => p.draw,
    terms: [],
  },
  topAll: {
    apply: (at) => {
      const back = goesBack(at);
      // The first one played is drawn first, and this one before it.
      for (const uid of [...back].reverse()) if (uid !== at.by) putOnTop(at.es, uid);
      if (back.includes(at.by as CardUid)) putOnTop(at.es, at.by as CardUid);
      return back.length > 0;
    },
    say: () => "put this line on top of your draw pile",
    worth: (_n, p) => 1.5 * p.draw,
    terms: [],
    reads: ["line"],
  },
  sharpens: {
    apply: (at, n) => {
      const tricks = goesBack(at).filter((uid) => at.landed.some((c) => !c.plain && c.uid === (uid as number)));
      if (tricks.length > 0) at.s.honed = { ...at.s.honed, ...Object.fromEntries(tricks.map((uid) => [uid, (at.s.honed?.[uid] ?? 0) + n])) };
      return tricks.length > 0;
    },
    say: (n) => `each trick +${figure(n)} this fight`,
    worth: (n, p) => 3 * n * p.point,
    terms: ["line"],
  },
  hand: {
    apply: (at) => {
      // As it is played it goes back by itself (`playedBack`).
      if (at.es.enc.piles.resolving === at.by) return true;
      if (isPart(at.by) || !inAPile(at.es)(at.by) || at.s.next.back.includes(at.by)) return false;
      at.s.next.back.push(at.by);
      return true;
    },
    say: () => "this is back in hand",
    worth: (_n, p) => p.draw,
    terms: [],
  },
  twice: {
    // The trick that has just joined, one that does another again too: that is part of what it does.
    apply: (at) => {
      const t = lastTrick(at.s);
      return t !== null && doAgain(at.es, at.s, t.uid as CardUid, countsFor(t));
    },
    say: () => "happen twice",
    worth: (_n, p) => 6 * p.point + p.symbol("spin"),
    terms: ["trick", "bar", "line"],
    tricks: true,
  },
  scry: {
    // Out of her turn nobody waits for her to pick (`cardop.ts` `doAgain`).
    apply: (at, n) => at.now && (at.ops.push({ op: "scry", n }), true),
    say: (n, by) => `scry ${figure(n)}${by}`,
    worth: (n, p) => n * 0.3 * p.draw,
    terms: ["scry"],
  },
  redeal: {
    apply: (at) => {
      const hand = at.es.enc.piles.hand.map((h) => h.uid);
      for (const uid of hand) toDiscard(at.es, uid);
      if (hand.length > 0) at.ops.push({ op: "draw", n: hand.length });
      return hand.length > 0;
    },
    say: () => "swap your hand for as many new cards",
    worth: (_n, p) => 1.2 * p.draw,
    terms: [],
  },
  drain: {
    apply: (at, n) => {
      for (const e of at.es.enc.enemies.filter((x) => at.others?.has(x.uid) !== false)) loseHp(at.es, { unit: "enemy", uid: e.uid }, Math.min(n, hurtable(at.es, e.uid)), sourceOf(at.by));
      return true;
    },
    say: (n, by) => `every foe loses ${figure(n)} health${by}`,
    // "Every foe loses that much health", "every foe loses health equal to half the points in your line".
    of: (what) => (what.endsWith(COUNTS.felled.said) ? `the others lose ${what}` : what.endsWith(THAT_MUCH) ? `every foe loses ${what} health` : `every foe loses health equal to ${what}`),
    theirs: true,
    worth: (n) => 2 * n,
    terms: [],
  },
  nick: {
    apply: (at, n) => {
      const least = [...at.es.enc.enemies].filter((e) => e.hp > 0).sort((a, b) => a.hp - b.hp)[0];
      return least !== undefined && hitFoe(at, least.uid, n);
    },
    say: (n, by) => `the foe on least health takes ${figure(n)}${by}`,
    of: (what) => `the foe on least health takes ${what}`,
    worth: (n) => n,
    terms: [],
  },
  spray: {
    apply: (at, n) => [...at.es.enc.enemies].filter((e) => e.hp > 0 && hitFoe(at, e.uid, n)).length > 0,
    say: (n, by) => `every foe takes ${figure(n)}${by}`,
    worth: (n) => 1.8 * n,
    terms: [],
  },
  coin: {
    apply: (at, n) => (gainGold(at.es, n), (at.s.paid -= n), true),
    say: (n, by) => `gain ${figure(n)} coin${by}`,
    of: (what) => `gain ${what} coin`,
    worth: (n, p) => n * p.coin,
    terms: [],
  },
  halve: {
    apply: (at, n) => {
      for (const e of at.es.enc.enemies) setStacks(at.es, e, FOE_STATUS.yanked, n);
      return at.es.enc.enemies.length > 0;
    },
    say: () => "halve their hits until your next turn",
    worth: (_n, p) => 7 * p.block,
    terms: [],
  },
  fill: {
    apply: (at, n) => putMore(at, Object.fromEntries(KINDS.map((k) => [k, at.s.bar[k] > 0 ? 0 : n])) as BarRead),
    say: (n) => `put ${numberWord(n)} of each missing kind in your line`,
    worth: (n, p) => 2 * n * p.symbol("spin") + 0.5 * LANDS_FOR * p.point,
    // Any of the four may be the one that is missing, and a Hands gives its Grip.
    terms: ["bar", ...KINDS, "grip"],
  },
  double: {
    apply: (at) => putMore(at, { ...at.s.bar }),
    say: () => "double every symbol in your line",
    worth: (_n, p) => 4 * p.symbol("spin"),
    terms: ["bar"],
  },
  clear: {
    apply: (at) => takeOff(at, { ...at.s.bar }),
    say: () => "lose every symbol in your line",
    worth: (_n, p) => -1.5 * p.symbol("grind"),
    terms: ["bar"],
  },
  shave: {
    apply: (at, n) => takeOff(at, { spin: n, grind: n, hands: n, flip: n }),
    say: (n) => `lose ${numberWord(n)} of each`,
    worth: (n, p) => -0.8 * n * p.symbol("grind"),
    terms: ["bar"],
  },
  turn: {
    apply: (at) => {
      const flips = at.s.bar.flip;
      at.s.bar.flip = 0;
      at.s.bar.spin += flips;
      turned(at.s, ["flip"], "spin");
      return flips > 0;
    },
    say: () => "turn every flip in your line into a spin",
    worth: (_n, p) => 0.5 * p.symbol("spin"),
    terms: ["spin"],
  },
  flinch: {
    // In their own turn the foe's present move is under way: it is the one he shows next that goes.
    apply: (at) => {
      if (at.foe !== null) return !at.s.flinch.includes(at.foe) && at.s.flinch.push(at.foe) > 0;
      at.s.blinked = true;
      return [...at.es.enc.enemies].filter((e) => hesitate(at.es, e.uid)).length > 0;
    },
    say: (_n, _by, _d, on) => (on === "hit" ? "it loses its next turn" : "make every foe lose its turn"),
    worth: (_n, p) => 14 * p.block,
    terms: [],
  },
  pastTwo: isSo({
    say: (n) => `each spin past the second adds ${figure(n)} more to the multiplier`,
    worth: (n, p) => 1.2 * n * LANDS_FOR * p.point,
    terms: [],
    reads: ["spin"],
  }),
  gripTimes: isSo({
    say: (n) => `each Grip you hold adds ${figure(n)} to the multiplier`,
    worth: (n, p) => 3 * n * LANDS_FOR * p.point,
    terms: [],
    reads: ["grip"],
  }),
  flipTimes: isSo({
    say: (n) => `each flip in your line adds ${figure(n)} more to the multiplier`,
    worth: (n, p) => 4 * n * LANDS_FOR * p.point,
    terms: [],
    reads: ["flip"],
  }),
  handTimes: isSo({
    say: (n) => `each card left in hand adds ${figure(n)} to the multiplier`,
    worth: (n, p) => 2.5 * n * LANDS_FOR * p.point,
    terms: [],
  }),
  styleTimes: isSo({
    say: (n) => `each Style in play adds ${figure(n)} to the multiplier`,
    worth: (n, p) => 2 * n * LANDS_FOR * p.point,
    terms: [],
  }),
  plainTimes: isSo({
    say: () => "the damage of your plain cards is multiplied too",
    worth: (_n, p) => 4 * p.point,
    terms: [],
    reads: ["line"],
  }),
  plainAdds: isSo({
    say: (n) => `each plain card adds ${figure(n)} to the multiplier`,
    worth: (n, p) => 1.8 * n * LANDS_FOR * p.point,
    terms: [],
    reads: ["line"],
  }),
  closingTimes: isSo({
    say: (n) => `${shareOf(n, NEXT_CLOSING)} is added to the multiplier`,
    worth: (n, p) => 2.5 * n * LANDS_FOR * p.point,
    terms: [],
    reads: ["closing-in", "ride"],
  }),
  allSpin: isSo({
    say: () => "every symbol in your line counts as a spin",
    worth: (_n, p) => 1.5 * LANDS_FOR * p.point,
    terms: ["spin"],
  }),
  // She falls in the middle of her turn: what the fall takes of her energy, it takes next turn.
  wipe: {
    apply: (at, n) => {
      for (let i = 0; i < n && at.es.enc.outcome === null; i++) wipeOut(at.es, at.s, at.now ? "herTurn" : "ridingOn");
      return true;
    },
    say: (n) => (n === 1 ? "wipe out" : `wipe out ${n === 2 ? "twice" : `${numberWord(n)} times`}`),
    worth: (_n, p) => -2 * p.wipeOut,
    terms: ["wipe-out"],
  },
  land: {
    apply: (at) => (at.on === "third" ? landAfter(at) : landMidTurn(at.es, at.s, at.foe ?? at.aim) > 0),
    say: (_n, _by, _d, on) => (on === "third" ? "land the line" : on === "hit" ? "land on it" : "land the line now"),
    then: "Your turn goes on.",
    tricks: true,
    worth: (_n, p) => 0.5 * LANDS_FOR * p.point,
    terms: ["land"],
  },
  // Its two steps run once the card has been played (`ride.ts`): what a Ride gives is hers before they close in, as on a ride.
  lap: {
    apply: (at, n) => {
      if (at.s.cards.length === 0) return false;
      at.s.laps = (at.s.laps ?? 0) + 1;
      const step = (ev: string, n = 1): Op => ({ op: "mech", id: LINE, ev, n });
      at.ops.push(...Array.from({ length: n }, (_, i) => step(LAP.rides, i + 1)), step(LAP.ends));
      return true;
    },
    say: (n) => `everything in your line that says Ride happens${n === 1 ? "" : n === 2 ? " twice" : ` ${numberWord(n)} times`} now`,
    then: "They close in, and your turn goes on.",
    worth: (n, p) => n * (3 * p.point + 3 * p.block) - 2 * p.health,
    terms: ["closing-in"],
    reads: ["ride"],
  },
  // One guards one ride: a second in the line has nothing to do on it, and is there for the next.
  crumple: {
    apply: (at, n) => {
      if (at.mine === null || at.s.crumples !== undefined) return false;
      at.s.crumples = { card: at.by as number, part: n >= 2 ? 2 : 1 };
      return true;
    },
    say: (n) => `hits past Block take ${n >= 2 ? "half as many " : ""}points off your line, not health. Then this leaves it`,
    worth: (n, p) => (9 + 3 * n) * p.block - 4 * p.point,
    terms: [],
    reads: ["line", "block"],
  },
  weakest: {
    apply: (at, n) => at.mine !== null && picks(at.es, at.s, at.by as number, at.aim, n >= 2),
    say: (n) => `the foe you pick only makes its weakest hit${n >= 2 ? ", and that goes stale" : ""}`,
    worth: (n, p) => (7 + 2 * n) * p.block,
    lasts: true,
    terms: [],
  },
  // It is settled before the landing's blow, or the room it clears has let them in already (`keepsOut`, landing.ts `deal`).
  keepsOut: {
    apply: () => false,
    say: () => "if the room wouldn't clear without this, whoever is next stays out",
    worth: (_n, p) => 5 * p.point + 3 * p.block,
    terms: [],
  },
  // Once, for whichever landing it lies in, and then it is gone: no longer line, no later turn and no other landing gives more.
  fixes: {
    apply: (at, n, d) => {
      const { es, s, landed, mine } = at, tricks = mine === null ? [] : tricksToFix(es, s, landed, mine, n), words = fixWords(es, tricks);
      if (words === null) return false;
      for (const uid of tricks) fixForGood(es, s, uid);
      emitMech(es, LINE, LINE_EV.fixed, tricks.length, () => words.says, { own: { of: tricks } });
      // Done again in the same line it gives as often, and goes with the last.
      if (landed.findLast((c) => c.uid === mine!.uid && c.waited !== true && wornAct(d.act, d.n, countsFor(c)) > 0) === mine) loseForRun(es, mine!.uid as CardUid);
      return true;
    },
    say: (n) => `fix the ${n === 1 ? "trick" : `${numberWord(n)} tricks`} before this for good, and this leaves your deck`,
    worth: (n, p) => 50 * n * p.coin,
    terms: [],
    reads: ["trick"],
  },
  // Only a card that is hers for the run learns: what one of this fight alone would have is gone with it.
  learns: {
    apply: (at, n) => {
      const uid = at.by as CardUid;
      if (at.mine === null || at.es.run.deck[uid]?.lifetime !== "run") return false;
      at.s.notches = { ...at.s.notches, [uid]: (at.s.notches[uid] ?? 0) + n };
      addPoints(at.es, at.s, at.mine, n);
      return true;
    },
    say: (n, by) => `this gets +${figure(n)} for good${by.replace(/ in the line$/, " in it")}`,
    worth: (n, p) => 3 * n * p.point,
    terms: ["line"],
  },
  landAll: {
    apply: (at) => landMidTurn(at.es, at.s, "all") > 0,
    say: () => "land on every foe",
    then: "Your turn goes on.",
    worth: (_n, p) => 1.5 * LANDS_FOR * p.point,
    terms: ["land"],
  },
  become: {
    apply: (at, _n, d) => {
      const all = barSize(at.s.bar);
      if (all === at.s.bar[d.kind!]) return false;
      for (const k of KINDS) at.s.bar[k] = k === d.kind ? all : 0;
      turned(at.s, KINDS, d.kind!);
      return true;
    },
    say: (_n, _by, d) => `turn every symbol in your line into ${KIND_WORD[d.kind!].many}`,
    worth: (_n, p, d) => p.symbol(d.kind!) - 0.3 * LANDS_FOR * p.point,
    terms: ["bar"],
  },
  suits: {
    apply: (at, n) => putMore(at, { ...emptyBar(), ...Object.fromEntries(at.s.spot.kinds.map((k) => [k, n])) }),
    say: (n) => `put ${numberWord(n)} of each kind this spot favours in your line`,
    worth: (n, p) => 1.6 * n * p.symbol("spin"),
    terms: ["bar", "spot", ...KINDS, "grip"],
  },
  heal: {
    apply: (at, n) => (at.ops.push({ op: "heal", amount: n }), true),
    say: (n, by) => `heal ${figure(n)}${by}`,
    worth: (n, p) => n * p.health,
    terms: [],
  },
  // Only for the fight: the one the starter holds on Hard never leaves.
  pebble: {
    apply: (at, n, d) => {
      for (let i = 0; i < n; i++) {
        const def = cardId("pebble");
        const uid = createCard(at.es.run, def, 0, "encounter", gainPlace(at.es.state));
        at.es.log.emit({ e: "cardGained", card: uid, def, tier: 0, lifetime: "encounter" });
        (d.to === "discard" ? toDiscard : toDrawTop)(at.es, uid);
      }
      return true;
    },
    say: (n, _by, d) => `put ${n === 1 ? "a Pebble" : `${numberWord(n)} Pebbles`} ${d.to === "discard" ? "in your discard pile" : "on top of your draw pile"} for this fight`,
    worth: (n, p, d) => (d.to === "discard" ? -0.4 : -1) * n * p.draw,
    terms: [],
  },
  // She picks each one, and it pays as it goes (`takeLater`).
  later: {
    apply: (at, n) => {
      if (at.es.enc.piles.hand.length === 0) return false;
      beginModuleChoice(at.es, { id: LINE, ev: LATER_PICK }, n);
      return true;
    },
    say: (n) => (n === 1 ? `put a card from your hand on top of your draw pile to gain ${LATER_PAYS} energy` : `put up to ${numberWord(n)} cards from your hand on top of your draw pile to gain ${LATER_PAYS} energy apiece`),
    worth: (n, p) => (LATER_PAYS - 0.6) * n * p.energy,
    terms: ["energy"],
  },
  add: {
    apply: (at, n, d) => {
      for (let i = 0; i < n; i++) at.ops.push({ op: "addCard", card: card(d.card!), upgraded: false, temporary: true });
      return true;
    },
    say: (n, _by, d) => `put ${n === 1 ? "a" : numberWord(n)} ${POOL[d.card!].name}${n === 1 ? "" : "s"} in your hand for this fight`,
    worth: (n, p) => 1.5 * n * p.draw,
    terms: [],
  },
  mult: {
    apply: (at, n) => {
      at.s.mult += n;
      at.s.gave = { ...at.s.gave, [String(at.by)]: (at.s.gave?.[String(at.by)] ?? 0) + n };
      return true;
    },
    say: (n, by) => `add ${figure(n)} to the multiplier${by}`,
    worth: (n, p) => n * LANDS_FOR * p.point,
    terms: ["line"],
    tricks: true,
  },
  stays: isSo({
    say: (_n, _by, d) => STAYS[d.keeps ?? "this"].said,
    worth: (_n, p, d) => STAYS[d.keeps ?? "this"].worth(p),
    terms: ["line"],
    reads: ["land"],
    bare: true,
  }),
  softFall: isSo({
    say: () => "wiping out costs no health",
    worth: (_n, p) => p.wipeOut,
    terms: [],
    reads: ["wipe-out"],
    bare: true,
  }),
  holdBar: isSo({
    say: () => "your line loses no symbol",
    worth: (_n, p) => 1.2 * p.symbol("spin") + p.symbol("grind"),
    terms: ["bar"],
    reads: ["ride"],
  }),
  noFall: isSo({
    say: () => "you can't wipe out",
    worth: (_n, p) => p.wipeOut,
    terms: [],
    reads: ["wipe-out"],
  }),
  blockPoints: isSo({
    say: (n) => `Block you would gain goes into the line as points instead${n === 1 ? "" : n === 2 ? ", twice over" : `, ${numberWord(n)} times over`}`,
    worth: (n, p) => 6 * n * p.point - 6 * p.block,
    terms: ["line"],
    reads: ["block"],
    bare: true,
  }),
  // Its price ends it, or it is a loop that adds for ever: one that says this costs what no loop gives back (health, by more each time).
  neverStale: isSo({
    say: () => "never stale",
    worth: (_n, p) => 6 * p.point,
    terms: [],
    reads: ["stale"],
    bare: true,
  }),
  hang: isSo({
    say: (n) => `a closing-in hit you'd live through gives your line ${n === 1 ? "" : n === 2 ? "twice " : `${numberWord(n)} times `}its points, and doesn't hurt you`,
    worth: (n, p) => 5 * n * p.point + 8 * p.block,
    terms: ["closing-in"],
  }),
  freeGrind: isSo({
    say: () => "the first grind trick you play each turn costs 0",
    worth: (_n, p) => 2.5 * p.energy,
    terms: [],
    reads: ["grind"],
  }),
  cheaper: isSo({
    say: (n, by) => `costs ${figure(n)} less${by}`,
    worth: (n, p) => n * p.energy,
    terms: [],
  }),
  windUp: {
    apply: (at, n) => ((at.s.windUps += n), true),
    say: (n) => `your next spin trick this turn puts ${more(n, "spin")} in your line`,
    worth: (n, p) => n * p.windUp,
    terms: ["spin"],
  },
  scabOver: {
    apply: (at) => ((at.s.keepBlock = true), true),
    // The words of Last Rail's own rule (words.ts `rulesAt`), so one thing is said one way.
    say: () => "your Block lasts another turn",
    worth: (_n, p) => p.blockHeld,
    terms: ["block"],
  },
  deathGrip: {
    apply: (at) => (at.s.deathGrip.spent ? false : ((at.s.deathGrip.armed = true), true)),
    say: () => "your first wipe-out this fight costs nothing",
    worth: (_n, p) => p.wipeOut,
    terms: ["wipe-out"],
  },
};

// ---- the moments ---------------------------------------------------------------------------------------------------------------

/** A moment: how a trick and a Style lead into what happens then, how often one play of a trick and one fight with a Style bring it, and the terms it reads. */
type MomentRow = { readonly trick: string; readonly style: string; readonly perPlay: number; readonly perFight: number; readonly terms: readonly string[] };

export const MOMENTS: Readonly<Record<Moment, MomentRow>> = {
  play: { trick: "", style: "", perPlay: 1, perFight: 1, terms: [] },
  ride: { trick: "Ride: ", style: "When you ride on, ", perPlay: 0.7, perFight: 1.5, terms: ["ride"] },
  land: { trick: "Land: ", style: "When you land, ", perPlay: 0.7, perFight: 1.5, terms: ["land"] },
  hurt: { trick: "In the line: ", style: "When you lose health, ", perPlay: 0.7, perFight: 2, terms: [] },
  hit: { trick: "Ride: when a foe hits you, ", style: "When a foe hits you, ", perPlay: 1, perFight: 4, terms: [] },
  turn: { trick: "In the line: each turn, ", style: "Each turn, ", perPlay: 0.7, perFight: 3, terms: [] },
  gripSpent: { trick: "In the line: when you spend a Grip, ", style: "When you spend a Grip, ", perPlay: 0.5, perFight: 2.5, terms: ["grip"] },
  first: { trick: "The first trick you play each turn ", style: "The first trick you play each turn ", perPlay: 1, perFight: 3, terms: ["trick"] },
  seven20: { trick: "When you land a 720, ", style: "When you land a 720, ", perPlay: 0.35, perFight: 0.8, terms: ["land", "spin"] },
  fell: { trick: "When this fells a foe, ", style: "When a landing fells a foe, ", perPlay: 0.4, perFight: 1.6, terms: ["land"] },
  blockGained: { trick: "In the line: when you gain Block, ", style: "When you gain Block, ", perPlay: 1.5, perFight: 6, terms: ["block"] },
  paid: { trick: "In the line: when you spend coin, ", style: "When you spend coin, ", perPlay: 0.5, perFight: 2, terms: [] },
  shed: { trick: "In the line: when you lose a symbol from your line, ", style: "When you lose a symbol from your line, ", perPlay: 1.5, perFight: 5, terms: ["bar", "ride"] },
  end: { trick: "Ride or land: ", style: "When you land or ride on, ", perPlay: 1, perFight: 3.5, terms: ["ride", "land"] },
  while: { trick: "In the line: ", style: "", perPlay: 0.8, perFight: 1.3, terms: [] },
  held: { trick: "", style: "", perPlay: 1, perFight: 1, terms: [] },
  wipeOut: { trick: "In the line: as you wipe out, ", style: "When you wipe out, ", perPlay: 0.4, perFight: 0.8, terms: ["wipe-out"] },
  shuffle: { trick: "In the line: on your first shuffle each turn, ", style: "On your first shuffle each turn, ", perPlay: 0.4, perFight: 1.6, terms: [] },
  third: { trick: "In the line: every third trick in a turn, ", style: "Every third trick in a turn, ", perPlay: 0.4, perFight: 1.6, terms: ["trick"] },
};

/** The last trick of a turn that an `early` clause still answers. */
export const EARLY = 9;
/** Why a card that does something once a fight does nothing more in this one. */
export const ONCE_DONE = "It has done that in this fight.";
/** What a clause asks before it does anything: its words, whether it is so, and how often it is. */
export const IFS: Readonly<Record<IfKey, { readonly said: string; readonly so: (s: LineState, by: By, brings: Brings) => boolean; readonly often: number; /** It is said before the moment: "once a fight as you wipe out, ...". */ readonly first?: true }>> = {
  untouched: { said: "if no hit got through last turn, ", so: (s) => !s.scratched, often: 0.6 },
  // What gives cards and energy for tricks played has an end, or a small deck plays its turn for ever.
  early: { said: "up to the ninth, ", so: (s) => s.tricksThisTurn <= EARLY, often: 1 },
  once: { said: "once a fight", so: (s, by) => s.learned?.includes(by as number) !== true, often: 1, first: true },
};

// ---- the rule: a clause happens ------------------------------------------------------------------------------------------------

/** A card's clauses at its tier, by its uid; none for a card that has none. */
export function clausesOf(es: EncSim, uid: CardUid): readonly Clause[] {
  const card = es.run.deck[uid];
  if (card === undefined) return [];
  const def = defOf(es.game, es.run, uid);
  const fx = cardFxOf(def)?.fx[card.tier > 0 ? 1 : 0] ?? NONE;
  if (fx.length === 0 || countsTimes(es.game, true) === 1) return fx;
  const line = cardLineOf(es.game, def);
  return countedFx(es.game, fx, line !== null && barSize(symbolsHere(es, lineOf(es)!, line, card.tier)) > 0);
}
const NONE: readonly Clause[] = [];

/** What a moment brings besides the line itself. */
type Brings = { readonly bar?: BarRead; readonly lost?: number; readonly foe?: EnemyUid; readonly others?: ReadonlySet<number>; readonly gained?: number; readonly spent?: number; readonly aim?: EnemyUid | null; readonly now?: boolean; readonly landed?: readonly LineCard[] };

const amountOf = (d: Do, at: At): number => {
  if (d.per === undefined) return d.n;
  const n = COUNTS[d.per].read(at);
  return d.every === undefined ? Math.floor(d.n * n + 1e-9) : d.n * Math.floor(n / d.every);
};

/** The same of a card at this share of itself (stale.ts `wornDo`): a part of the whole rounds its half up. */
function wornAmount(d: Do, at: At, share: Share, purse: Clause["purse"]): number {
  const w = wornDo(d, share, purse);
  return d.per === undefined || (w.n < d.n && d.n <= 1) ? wornAct(d.act, amountOf(d, at), share) : amountOf(w, at);
}

/** The bar and Grip without what a card in the line put on them. */
function without(s: LineState, mine: LineCard | null): At["was"] {
  if (mine === null) return { bar: s.bar, grip: s.grip };
  const bar = { ...s.bar };
  for (const k of KINDS) bar[k] = Math.max(0, bar[k] - mine.put[k]);
  return { bar, grip: Math.max(0, s.grip - mine.put.hands) };
}

/** A clause did something, by the card or the part that says it. */
function heard(es: EncSim, by: By, c: Clause, style: boolean, n: number): void {
  if (isPart(by)) return partDid(es, by, n);
  emitMech(es, LINE, LINE_EV.fired, n, () => `${cardName(es, by)}: ${clauseWords(c, style)}`, { card: by });
}

/** What the landing that won the fight still does: it is hers after it. */
const PAYS: ReadonlySet<Do["act"]> = new Set(["coin", "fixes"]);
/** Whether a thing may still be done: anything while the fight goes on. */
const open = (es: EncSim, d: Do): boolean => es.enc.outcome === null || (es.enc.outcome === "victory" && PAYS.has(d.act));

/**
 * The Styles and parts whose clauses are happening now, and whether what one does has brought its own moment again meanwhile:
 * none answers what it does itself (the grind It's All a Ledge puts up may give Block, and that Block puts up no other, or the
 * two go round for ever). Where that stops one, it says so as it happens (`LINE_EV.stopped`).
 * Regression (2026-12-24, somebody's whole evening): the Style and Organ Trucks promised a circle, and nothing told her why it ended.
 */
const answering = new Map<By, boolean>();

/** Runs one card's or part's clauses for a moment. */
function run(es: EncSim, s: LineState, by: By, mine: LineCard | null, on: Moment, brings: Brings): void {
  if (mine !== null || on === "play") return happen(es, s, by, mine, on, brings);
  if (answering.has(by)) {
    if (rowsOf(es, by).some((c) => c.on === on)) answering.set(by, true);
    return;
  }
  answering.set(by, false);
  let again = false;
  try {
    happen(es, s, by, mine, on, brings);
    again = answering.get(by) === true;
  } finally {
    answering.delete(by);
  }
  if (again && !isPart(by)) emitMech(es, LINE, LINE_EV.stopped, 1, () => `${cardName(es, by)} answers nothing it brought itself.`, { card: by });
}

/** The clauses of a card or a part. */
const rowsOf = (es: EncSim, by: By): readonly Clause[] => (isPart(by) ? (PART_ROWS[by].fx ?? NONE) : clausesOf(es, by));

/** The first thing a card counts as it is played, whose number stands in its words ("for each spin in your line (9 now)"); null for a card that counts nothing. */
export function countsFirst(clauses: readonly Clause[]): { readonly c: Clause; readonly d: Do } | null {
  for (const c of clauses) {
    const d = c.on === "play" ? c.do.find((x) => x.per !== undefined) : undefined;
    if (d !== undefined) return { c, d };
  }
  return null;
}
/**
 * What is written down of a card while it is played on a copy (`tried.ts`): how often each of its clauses did something, by its place in its
 * words; what the first thing it counts came to each time, and the place in the line that has it; each time it joined the line, with the
 * points that are its own and those its count read; and the Block its own words gave.
 */
export type Asked = { readonly by: CardUid; readonly did: Map<number, number>; readonly counted: { readonly n: number; readonly to: LineCard | null }[]; readonly laid: { readonly card: LineCard; readonly own: number; /** How much of that is there for the first of the line (`jammedAt`). */ readonly jam: number }[]; block: number };
let asked: Asked | null = null;
function noted(clauses: readonly Clause[], c: Clause, at: At, share: Share): void {
  const first = countsFirst(clauses);
  if (asked === null || first === null || first.c !== c) return;
  const { d } = first;
  // Symbols and then something more "for each": that many of them there are, however few symbols a second Full Send puts up.
  asked.counted.push({ n: d.act === "put" && c.do.some((x) => x !== d && x.per === d.per) ? amountOf({ ...d, n: 1 }, at) : wornAmount(d, at, share, c.purse), to: at.mine });
}
/** A card has joined the line, `own` of its points its own, and a count of its data's brought it so many points or so much Block besides. */
export function laidNow(card: LineCard, own: number, jam: number, reads: { readonly pays: "points" | "block"; readonly n: number } | null): void {
  if (asked === null || (asked.by as number) !== card.uid) return;
  asked.laid.push({ card, own, jam });
  if (reads === null) return;
  asked.counted.push({ n: reads.n, to: card });
  if (reads.pays === "block") asked.block += reads.n;
}
/** What a card did as `play` played it. */
export function askedAs(by: CardUid, play: () => void): Asked {
  const before = asked, now: Asked = { by, did: new Map(), counted: [], laid: [], block: 0 };
  asked = now;
  try {
    play();
  } finally {
    asked = before;
  }
  return now;
}
/**
 * What of a card's words would not happen, were it played now (`play`, on a copy): each sentence, and why. A price she can't pay, a trick
 * before it that isn't there, a hit that got through last turn, a thing it does once a fight and has done.
 * Regression (2026-12-24, somebody new to it): High Five lay in the line for turns, and nothing said that what it promises stays away.
 */
export function idleIn(es: EncSim, s: LineState, by: CardUid, play: () => void): readonly Idle[] {
  const all = clausesOf(es, by), asks = (c: Clause): boolean => c.on === "play" && (c.if !== undefined || c.spend !== undefined || readsBefore(c));
  const did = all.some(asks) ? askedAs(by, play).did : null;
  return all.flatMap((c, i): readonly Idle[] => {
    const says = clauseWords(c, false), acts = c.do.map((d) => d.act);
    if (c.do.some((d) => d.act === "deathGrip")) return s.deathGrip.spent ? [{ says, acts, why: "You have fallen off in this fight already." }] : [];
    if (c.if === "once") return IFS.once.so(s, by, {}) ? [] : [{ says, acts, why: ONCE_DONE }];
    return !asks(c) || did?.has(i) === true ? [] : [{ says, acts, why: whyIdle(s, c) }];
  });
}
function whyIdle(s: LineState, c: Clause): string {
  if (c.if === "untouched" && s.scratched) return "A hit got through last turn.";
  if (readsBefore(c) && !s.cards.some((x) => !x.plain)) return "There is no trick before it.";
  if (c.do.some((d) => d.per === "styles")) return "You have no Style in play.";
  if (c.spend === undefined) return "";
  const least = c.spend === "all" ? Math.max(1, ...c.do.map((d) => d.every ?? 1)) : c.spend;
  return c.purse === "hand" ? "There is no other card in your hand." : `It takes ${least} ${purseOf(c).none}.`;
}

function happen(es: EncSim, s: LineState, by: By, mine: LineCard | null, on: Moment, brings: Brings): void {
  const clauses = rowsOf(es, by);
  for (const c of clauses) {
    const does = mine?.waited === true ? c.do.filter((d) => LASTS[d.act] === undefined) : c.do;
    if (c.on !== on || !does.some((d) => open(es, d)) || (c.if !== undefined && !IFS[c.if].so(s, by, brings))) continue;
    // A trick done again does less, by its place in the line, or as it is played; what it has nothing left of takes no price either.
    const share = isPart(by) ? WHOLE : mine !== null ? countsFor(mine) : on === "play" ? shareNow(s, by) : WHOLE;
    const inHand = c.next === undefined && (brings.now ?? inHerTurn(on));
    if (!c.do.some((d) => (d.per === undefined ? wornAct(d.act, d.n, share) : shareFor(d.act, share)) > 0)) continue;
    // Nobody has a turn left to lose (a lap, and then the ride): it takes no price for it a second time.
    if (c.spend !== undefined && on !== "hit" && c.do.every((d) => d.act === "flinch") && es.enc.enemies.every((e) => e.hp <= 0 || e.intent === null || e.intent.hesitate)) continue;
    const spent = priceNow(es, s, by, c);
    if (spent === null) continue;
    const ops: Op[] = [];
    const at = atNow(es, s, by, { mine, on, was: without(s, mine), lost: brings.lost ?? 0, gained: brings.gained ?? 0, foe: brings.foe ?? null, others: brings.others ?? null, aim: brings.aim ?? null, bar: brings.bar ?? s.bar, now: inHand, spent: brings.spent ?? spent, landed: brings.landed ?? [], ops });
    if (on === "play" && asked?.by === by) noted(clauses, c, at, share);
    if (spent > 0) purseOf(c).pay(es, s, spent, by, at.now);
    // The Best Trick Medal is seen to where the trick it finds is another than the last.
    const best = holds(es, "best_trick_medal") && readsBefore(c) ? trickBefore(at) : null;
    const medal = best !== null && best !== lastBefore(at) ? best.points : 0;
    let did = 0;
    for (const d of does) {
      if (!open(es, d)) continue;
      const n = wornAmount(d, at, share, c.purse);
      if (n > 0 && ACTS[d.act].apply(at, n, d)) {
        did += n;
        if (d.act === "block" && on === "play" && asked?.by === by) asked.block += n;
      }
    }
    if (ops.length > 0) pushEffect(es, ops, { source: sourceOf(by), target: null, subject: null, paired: false }, null);
    if (did > 0 && on === "play" && asked?.by === by) asked.did.set(clauses.indexOf(c), (asked.did.get(clauses.indexOf(c)) ?? 0) + 1);
    if (did > 0) heard(es, by, c, mine === null, did);
    // Once a fight is once for the card, wherever it lies and however often it is in the line.
    if (did > 0 && c.if === "once" && !isPart(by)) s.learned = [...(s.learned ?? []), by as number];
    if (did > 0) partDid(es, "best_trick_medal", medal);
  }
}

/** A card's own `play` clauses happen, its print on the bar: its last place in the line, or none for a card that joins no line. */
export function firePlay(es: EncSim, s: LineState, by: CardUid, aim: EnemyUid | null = null, now = true): void {
  // The turn's first is in the long hand from the moment it was laid: in the line it may lie from an earlier turn.
  const hand = s.watched?.hand ?? null, his = hand?.card.uid === (by as number) ? hand : null;
  run(es, s, by, s.cards.slice(his?.at ?? 0).findLast((c) => c.uid === (by as number)) ?? his?.card ?? null, "play", { aim, now });
}

/** A moment comes for the line's own cards, and for nobody else: no part and no Style hears it (a lap is no ride of hers). */
export function fireLine(es: EncSim, s: LineState, on: Exclude<Moment, "play">, brings: Brings = {}, cards: readonly LineCard[] = s.cards): void {
  for (const c of [...cards]) run(es, s, c.uid as CardUid, c, on, brings);
}

/** A moment comes: every clause that listens for it, the line's `cards` in order (the line's own unless given), then her parts, then the Styles in play. */
export function fire(es: EncSim, s: LineState, on: Exclude<Moment, "play">, brings: Brings = {}, cards: readonly LineCard[] = s.cards): void {
  if (es.enc.outcome !== null && es.enc.outcome !== "victory") return;
  fireLine(es, s, on, brings, cards);
  for (const r of es.run.relics) {
    const key = partKey(r);
    if (key !== null && PART_ROWS[key].fx !== undefined) run(es, s, key, null, on, brings);
  }
  for (const uid of [...es.enc.piles.habits]) run(es, s, uid, null, on, brings);
}

/** The cards of the line that keep whoever is next out where the room wouldn't clear without them (`keepsOut`), a lot for each. */
export const keepers = (es: EncSim, s: LineState): readonly LineCard[] => s.cards.filter((c) => clausesOf(es, c.uid as CardUid).some((x) => x.on === "land" && x.do.some((d) => d.act === "keepsOut" && wornAct(d.act, d.n, countsFor(c)) > 0)));

/** The tricks of the line that a landing now makes better for good, by the cards of it that give a Fix (`fixes`): one that two of them ask for stands there twice. */
export const wouldFix = (es: EncSim, s: LineState): readonly number[] =>
  s.cards.filter((c) => c.waited !== true).flatMap((c) => clausesOf(es, c.uid as CardUid).flatMap((x) => (x.on !== "land" ? [] : x.do.flatMap((d) => (d.act === "fixes" ? tricksToFix(es, s, s.cards, c, wornAct(d.act, d.n, countsFor(c))) : [])))));

/** Whether a card in the line or a Style in play listens for a moment. */
export const listens = (es: EncSim, s: LineState, on: Moment): boolean => [...s.cards.map((c) => c.uid as CardUid), ...es.enc.piles.habits].some((uid) => clausesOf(es, uid).some((c) => c.on === on));

/** Whether a card goes back to her hand as its play finishes, by its own words ("This is back in your hand."). */
export const playedBack = (es: EncSim, by: CardUid): boolean => clausesOf(es, by).some((c) => c.on === "play" && c.do.some((d) => d.act === "hand"));

/** How much of a thing cards say is so now (`while`), a trick from the line and a Style from in play, together; 0 where none says it. Reads; writes nothing. */
export function standing(es: EncSim, s: LineState, act: StandKey): number {
  let line = 0;
  for (const c of s.cards) {
    const says = saidNow(clausesOf(es, c.uid as CardUid))[act];
    if (says !== undefined) line += worn(says, countsFor(c).n);
  }
  let styles = 0;
  for (const uid of es.enc.piles.habits) styles += saidNow(clausesOf(es, uid))[act] ?? 0;
  return line + styles;
}
/** The same for one card's own words. */
const saysSo = (es: EncSim, uid: CardUid, act: StandKey): number => saidNow(clausesOf(es, uid))[act] ?? 0;

/** Whether her plain cards' damage is multiplied with her tricks' points: one card that says so is enough, and a second says nothing more. */
export const plainCounts = (es: EncSim, s: LineState): boolean => standing(es, s, "plainTimes") > 0;

/** Who gives so much of the multiplier, cards of one name together, the most first. */
function givers(es: EncSim, gave: readonly (readonly [by: By, n: number])[]): readonly Gives[] {
  const out = new Map<string, Gives>();
  for (const [by, n] of gave) {
    const key = isPart(by) ? by : es.run.deck[by]?.card;
    if (n === 0 || key === undefined) continue;
    const name = isPart(by) ? (es.game.content.relics[part(by)]?.name ?? by) : cardName(es, by);
    const fixed = !isPart(by) && (es.run.deck[by]?.tier ?? 0) > 0 ? { fixed: true as const } : {};
    out.set(name, { key, name, ...fixed, adds: (out.get(name)?.adds ?? 0) + n });
  }
  return [...out.values()].sort((a, b) => b.adds - a.adds);
}

/** What cards make of the multiplier by saying that each of `times` things adds to it (`standing`), and which cards. */
function addedBy(es: EncSim, s: LineState, act: StandKey, times: number): Pick<TimesPart, "adds" | "from"> {
  const adds = times === 0 ? 0 : standing(es, s, act) * times;
  if (adds === 0) return { adds };
  return { adds, from: givers(es, [...s.cards.map((c) => [c.uid as CardUid, worn(saysSo(es, c.uid as CardUid, act), countsFor(c).n) * times] as const), ...es.enc.piles.habits.map((uid) => [uid, saysSo(es, uid, act) * times] as const)]) };
}

type Said = Readonly<Partial<Record<Do["act"], number>>>;
const SAYS_NOTHING: Said = {};
/** What a card's clauses say is so (`while`), by what they say: most say nothing, and it is asked of every card of the line at every number. */
const saidNow = fact((fx: readonly Clause[]): Said => {
  const said: Partial<Record<Do["act"], number>> = {};
  for (const c of fx) if (c.on === "while") for (const act of new Set(c.do.map((d) => d.act))) said[act] = (said[act] ?? 0) + c.do.reduce((m, d) => m + (d.act === act ? d.n : 0), 0);
  return Object.keys(said).length === 0 ? SAYS_NOTHING : said;
});

/** What cards say is so has just changed what happened: each card that says it is heard. The rule that read `standing` calls this where it made a difference. */
export function stood(es: EncSim, s: LineState, act: StandKey): void {
  const says = (uid: CardUid, style: boolean): void => {
    for (const c of clausesOf(es, uid)) for (const d of c.do) if (c.on === "while" && d.act === act) heard(es, uid, c, style, d.n);
  };
  for (const c of s.cards) if (holdsOn(c)) says(c.uid as CardUid, false);
  for (const uid of es.enc.piles.habits) says(uid, true);
}

/**
 * What stays when she lands now: the cards of the line that say they do, or have another say so, and her last trick under Bolts; whether every spin on
 * the bar does; and whether all of it does but the cards that say so (`rest`), which no other card keeps.
 */
export function staysNow(es: EncSim, s: LineState): { readonly cards: ReadonlySet<LineCard>; readonly spins: boolean; readonly rest: boolean } {
  const keeps = (uid: CardUid): StayKey[] => clausesOf(es, uid).flatMap((c) => (c.on === "while" ? c.do.flatMap((d) => (d.act === "stays" ? [d.keeps ?? "this"] : [])) : []));
  const cards = new Set<LineCard>();
  let spins = es.enc.piles.habits.some((uid) => keeps(uid).includes("spins"));
  const goes = s.cards.filter((c) => keeps(c.uid as CardUid).includes("rest"));
  if (goes.some(holdsOn)) return { cards: new Set(s.cards.filter((c) => !goes.includes(c))), spins, rest: true };
  for (const c of s.cards.filter(holdsOn))
    for (const k of keeps(c.uid as CardUid)) {
      if (k === "spins") {
        spins = true;
        continue;
      }
      cards.add(c);
      const before = k === "pair" ? trickBefore({ es, s, mine: c }) : null;
      if (before !== null) cards.add(before);
    }
  const last = holds(es, "bolts") ? lastTrick(s) : null;
  if (last !== null) cards.add(last);
  return { cards, spins, rest: false };
}

/** The last trick in the line, or null. */
export const lastTrick = (s: LineState): LineCard | null => s.cards.findLast((c) => !c.plain) ?? null;

/** A card just played cost less by its own words: it is heard. */
export function costHeard(es: EncSim, s: LineState, by: CardUid): void {
  const n = heldNow(es, s, by, "cheaper");
  if (n > 0) for (const c of clausesOf(es, by)) if (c.on === "held") heard(es, by, c, false, n);
}

/** The same for a card of the hand and its own words (`held`): what it says of itself now. */
export function heldNow(es: EncSim, s: LineState, by: CardUid, act: StandKey): number {
  const at = atNow(es, s, by, { on: "held" });
  return clausesOf(es, by).reduce((n, c) => n + (c.on === "held" ? c.do.reduce((m, d) => m + (d.act === act ? amountOf(d, at) : 0), 0) : 0), 0);
}

/** The spins a bar counts for in the multiplier: its own, or every symbol of it under Eye of the Storm, and Edge's, less the worms' in her bearings (`habits.ts`). */
export function spinsCounted(es: EncSim, s: LineState, bar: BarRead): number {
  const own = (standing(es, s, "allSpin") > 0 ? barSize(bar) : bar.spin) + (blessingWorks(es, "edge") ? blessingSize(es, "edge", "spins", 1) : 0);
  return Math.max(0, own - spinsLost(es));
}

/** Whether a bar earns the Two-Tone Deck's: exactly two kinds on it. */
export const twoToned = (es: EncSim, bar: BarRead): boolean => holds(es, "two_tone_deck") && kindsOn(bar).length === 2;

/** Whether a card of the line is one of her plain ones: it prints no symbol, a trick of the place's kind under Locals Only or not. */
const plainOf = (es: EncSim, c: LineCard): boolean => {
  if (c.plain) return true;
  const card = es.run.deck[c.uid as CardUid], d = card === undefined ? null : cardLineOf(es.game, defOf(es.game, es.run, c.uid as CardUid));
  return d !== null && isPlain(d, card!.tier);
};

/** What cards in the line and in play, and her parts, add to the multiplier with this bar, each as its own part of the sum (`bar.ts` `timesParts`). */
export function timesMore(es: EncSim, s: LineState, bar: BarRead, spins: number, hour = spotAdds(es, s)): readonly TimesPart[] {
  const t = lineTuning(es.game), { hand, habits } = es.enc.piles;
  const ofPart = (key: PartKey, adds: number): Pick<TimesPart, "adds" | "from"> => (adds === 0 ? { adds } : { adds, from: givers(es, [[key, adds]]) });
  const near = standing(es, s, "closingTimes") > 0 ? closesFor(es, s) : 0;
  const plainAdds = Math.min(1, standing(es, s, "plainAdds"));
  const plain = plainAdds === 0 ? 0 : s.cards.filter((c) => plainOf(es, c) && counts(c)).length;
  const more: readonly TimesPart[] = [
    { what: "spin", n: spins, ...addedBy(es, s, "pastTwo", Math.max(0, spins - 2)) },
    { what: "grip", n: s.grip, ...addedBy(es, s, "gripTimes", s.grip) },
    { what: "flips", n: bar.flip, ...addedBy(es, s, "flipTimes", bar.flip) },
    { what: "styles", n: habits.length, ...addedBy(es, s, "styleTimes", habits.length) },
    { what: "hand", n: hand.length, ...addedBy(es, s, "handTimes", hand.length) },
    { what: "closing", n: near, ...addedBy(es, s, "closingTimes", near) },
    // However many say it, each plain card adds the same; one with nothing left of it is none.
    { what: "plain", n: plain, ...(plain === 0 ? { adds: 0 } : { adds: plain * plainAdds, from: givers(es, s.cards.filter((c) => holdsOn(c) && saysSo(es, c.uid as CardUid, "plainAdds") > 0).slice(0, 1).map((c) => [c.uid as CardUid, plain * plainAdds] as const)) }) },
    // What cards have put on it as they were played or ridden on.
    { what: "cards", n: s.mult, adds: s.mult, ...(s.mult === 0 ? {} : { from: givers(es, Object.entries(s.gave ?? {}).map(([by, n]) => [/^\d+$/.test(by) ? (Number(by) as CardUid) : (by as PartKey), n] as const)) }) },
    // Two-Tone Deck's goes with what the kinds add for anybody.
    { what: "kinds", n: 2, ...ofPart("two_tone_deck", twoToned(es, bar) ? t.parts.twoTone : 0) },
    // Training Wheels: she gets better at it each time round.
    { what: "rides", n: ridesOf(s), ...ofPart("training_wheels", holds(es, "training_wheels") ? t.parts.wheelsRide * ridesOf(s) : 0) },
    ...crowdPart(t, s),
    { what: "hour", n: hour, adds: hour },
  ];
  // Training Wheels' limit is on the whole of it, so it comes last; each ride on the line lifts it.
  const most = t.parts.timesMost + t.parts.timesRide * ridesOf(s);
  const over = holds(es, "training_wheels") ? timesOf(timesParts(t, bar, spins, spotPays(s, "spin"), more)) - most : 0;
  return over > 0 ? [...more, { what: "most", n: most, ...ofPart("training_wheels", -over) }] : more;
}

/** Spends `n` Grip, and each one spent is heard; `now`, in the middle of her turn, where what it draws comes at once. */
export function spendGrip(es: EncSim, s: LineState, n: number, now = false): void {
  s.grip = Math.max(0, s.grip - n);
  for (let i = 0; i < n; i++) fire(es, s, "gripSpent", { now });
}

/** What a part of hers does as a Grip is spent, for one it takes something else in place of: its own clauses alone, since no Grip went. */
export const partGrips = (es: EncSim, s: LineState, by: PartKey): void => run(es, s, by, null, "gripSpent", { now: false });

/** The word a card asks her to pick cards of her hand by, to go back on top of the draw pile (`later`), and the energy each one pays. */
const LATER_PICK = "later";
export const LATER_PAYS = 2;

/** The cards she picks for it (core `handChoice`): each goes on top and pays its energy; the test player puts back what it cannot pay for, the dearest first. */
export const lineHandChoice = {
  take: (es: EncSim, _s: LineState, _ev: string, uid: CardUid): void => {
    toDrawTop(es, uid);
    spendEnergy(es, -LATER_PAYS);
  },
  words: (): { readonly pick: string; readonly done: string } => ({ pick: "on top", done: "that is all" }),
  pick: (es: EncSim, _s: LineState): CardUid | null => {
    const costs = es.enc.piles.hand.map((h) => ({ uid: h.uid, cost: faceOf(es.game, es.run, h.uid)?.cost ?? 0 })).sort((a, b) => b.cost - a.cost || a.uid - b.uid);
    const total = costs.reduce((n, c) => n + c.cost, 0);
    return costs[0] !== undefined && total > es.enc.player.energy ? costs[0].uid : null;
  },
};

/** The price of a blessing that works on the line (Blood In): the gods', and none of the line's own rules. */
export const GODS: EffectSource = { src: "module", id: DEBT };

/** Health lost to the line's own rules, to a card, to a blessing or to one of them who has his price, no hit: Block does not stop it, and what listens for health lost hears it. What she pays herself (`paid`) is paid with Bail Money behind her as well: free, a price that ends a line would end none. */
export function loseHealth(es: EncSim, s: LineState, n: number, by: By | EffectSource | null = null, paid = false): void {
  if (s.bailed && !paid) return;
  const before = es.run.hp;
  loseHp(es, PLAYER, n, by === null ? { src: "module", id: LINE } : typeof by === "object" ? by : sourceOf(by));
  const lost = before - es.run.hp;
  if (lost > 0) fire(es, s, "hurt", { lost });
}

// ---- the words -------------------------------------------------------------------------------------------------------------------

/** A counted amount as a phrase: "half the Block you hold", "the points of the trick before it", "twice the Block ...". */
export function shareOf(n: number, noun: string): string {
  if (n === 1) return noun;
  if (n === 2) return `twice ${noun}`;
  if (n > 1) return `${Number.isInteger(n) ? numberWord(n) : figure(n)} times ${noun}`;
  const share = shareWord(n);
  return share === "half" ? `half ${noun.startsWith("what") ? "of " : ""}${noun}` : `${share} of ${noun}`;
}

/**
 * What a clause does, in words. Symbols put side by side are said once ("put two grinds and a hand trick in your line"), and
 * so is what all of it counts ("put a hand trick in your line and add 3 to the line for each foe standing"); `does`, said of
 * the trick that does it ("puts two spins in your line").
 */
function doneWords(c: Clause, does: boolean): string {
  const [first] = c.do;
  const one = c.do.length > 1 && first?.per !== undefined && COUNTS[first.per].noun !== true && c.do.every((d) => d.per === first.per && d.every === first.every);
  const said: string[] = [];
  let puts: string[] = [];
  for (const [i, d] of c.do.entries()) {
    // The same thing done flat and then by a count is said once: "it takes 6, plus 6 for each grind in your line".
    const flat = c.do[i - 1];
    if (flat !== undefined && flat.act === d.act && d.act !== "put" && flat.per === undefined && d.per !== undefined && COUNTS[d.per].noun !== true) {
      said.push(`${said.pop()}, plus ${figure(d.n)} ${perSaid(d, c.purse)}`);
      continue;
    }
    // What the bar has just been turned into is counted as it lies there: "turn every symbol in your line into grinds, each adding 1 to the multiplier".
    if (flat?.act === "become" && d.act === "mult" && d.per === COUNT_OF[flat.kind!] && d.every === undefined) {
      said.push(`${said.pop()}, each adding ${figure(d.n)} to the multiplier`);
      continue;
    }
    // What has just been counted is what goes: "gain 5 Block for each symbol in your line, and lose them all".
    if (d.act === "clear" && flat?.per !== undefined && / in your line$/.test(said.at(-1)!)) {
      said.push(`${said.pop()}, and lose ${flat.per === "onBar" && flat.every === undefined ? "them all" : "every symbol in it"}`);
      continue;
    }
    // Two things said of the same cards: "is multiplied too, and each adds 1 to the multiplier".
    if (flat?.act === "plainTimes" && d.act === "plainAdds") {
      said.push(`${said.pop()}, and ${doWords(d, c).replace("each plain card", "each")}`);
      continue;
    }
    // What is done to the line it has just put away: "put this line on top of your draw pile, each trick +3 this fight".
    if (flat?.act === "topAll" && d.act === "sharpens") {
      said.push(`${said.pop()}, ${doWords(d, c)}`);
      continue;
    }
    const alone: Do = one ? { act: d.act, n: d.n, ...(d.kind === undefined ? {} : { kind: d.kind }) } : d;
    if (alone.act === "put" && alone.per === undefined) {
      puts.push(some(alone.n, alone.kind!));
      if (c.do[i + 1]?.act === "put" && (one || c.do[i + 1]!.per === undefined)) continue;
      said.push(putSaid(KINDS.every((k, j) => puts[j] === some(1, k)) ? "one of each kind" : andList(puts), "", c.on));
      puts = [];
    } else said.push(i > 0 && alone.act === "points" ? doWords(alone, c).replace(/^\+(\d+) /, "add $1 ") : doWords(alone, c));
  }
  // What is paid counts for everything it buys: "draw 1 more card and gain 1 more energy next turn for each card".
  const countOf = (d: Do): string => (one && d.per === "spent" && d.every === undefined ? `for each${purseOf(c).one}` : perSaid(d, c.purse));
  const by = one ? ` ${countOf(first)}` : "";
  const all = `${andList(does ? said.map((x) => x.replace(" ", "s ")) : said)}${by}`;
  // Next turn is said before what is counted: "gain 1 energy next turn for each ride on this line".
  const counted = first?.per === undefined ? "" : ` ${countOf(first)}`;
  return counted !== "" && all.endsWith(counted) ? `${all.slice(0, -counted.length)}${nextTurn(c)}${counted}` : `${all}${nextTurn(c)}`;
}

/** The count of a kind on the bar. */
const COUNT_OF: Readonly<Record<Kind, CountKey>> = { spin: "spins", grind: "grinds", hands: "hands", flip: "flips" };

/** One thing a clause does, in the words of its act and its count. */
function doWords(d: Do, c: Clause): string {
  const { on, next } = c;
  if (d.per === undefined) return ACTS[d.act].say(d.n, "", d, on, next);
  // What went, in one amount: "Every foe loses that much health", "gain that much coin".
  const much = d.every === undefined && d.per === "spent" && c.purse === "block";
  const said = much ? THAT_MUCH : perSaid(d, c.purse);
  // One or two for each health lost is said as one amount: "gain that much Block", "gain twice that much Block".
  if (d.per === "lost" && d.n <= 2 && d.every === undefined) {
    const one = ACTS[d.act].say(1, "", d, on, next);
    if (one.startsWith("gain 1 ")) return one.replace("1", d.n === 2 ? `twice ${THAT_MUCH}` : THAT_MUCH);
  }
  if (!much && (COUNTS[d.per].noun !== true || d.every !== undefined)) return ACTS[d.act].say(d.n, ` ${said}`, d, on, next);
  const what = shareOf(d.n, said);
  return ACTS[d.act].of?.(what) ?? ACTS[d.act].say(d.n, ` for ${what}`, d, on);
}

/** A clause as a sentence: "Ride: gain 4 Block.", "When a foe hits you, it takes 2 for each grind in your line." */
export function clauseWords(c: Clause, style: boolean): string {
  const bare = c.do.every((d) => ACTS[d.act].bare === true);
  const does = (c.on === "third" || c.on === "first") && c.do.every((d) => ACTS[d.act].tricks === true);
  // Points for each health lost say when by what they count; anything else has to say it.
  const moment = style ? MOMENTS[c.on].style : `${MOMENTS[c.on].trick}${c.on === "hurt" && c.do.every((d) => d.per !== "lost") ? "when you lose health, " : ""}`;
  const lasts = c.on === "play" && c.do.every((d) => ACTS[d.act].lasts === true);
  const lead = bare ? "" : lasts ? MOMENTS.while.trick : does ? moment.replace(/, $/, " ") : moment;
  const theirs = c.do[0] !== undefined && ACTS[c.do[0].act].theirs === true;
  const spend = c.spend === undefined ? "" : c.spend === "all" ? `${purseOf(c).all}${c.do[0]?.act === "points" ? ", " : theirs ? ". " : " to "}` : purseOf(c).some(c.spend);
  // Whatever lands the line in their turn, no turn of hers goes on after it.
  const then = c.on === "hit" ? "" : c.do.flatMap((d) => ACTS[d.act].then ?? []).map((t) => ` ${t}`).join("");
  const asks = c.if === undefined ? "" : IFS[c.if].said, before = c.if !== undefined && IFS[c.if].first === true;
  const done = doneWords(c, does);
  // "Once a fight, when you land a 720, ...", and "In the line: once a fight as you wipe out, ...".
  const first = (at: string): string => { const [, where, when_] = /^(In the line: )?(.*)$/.exec(at)!; return `${where ?? ""}${asks}${/^when /i.test(when_!) ? ", " : " "}${when_!.charAt(0).toLowerCase()}${when_!.slice(1)}`; };
  return `${capitalize(`${before ? first(lead) : `${lead}${asks}`}${spend}${spend.endsWith(". ") ? capitalize(done) : done}`)}.${then}`;
}

// ---- the preview, the price and the wiki ---------------------------------------------------------------------------------------

/** What a card says for as long as it lies in the line, where that grows with their next hit (Any Second Now): the number it would stand at now, or null. */
export function closingNow(es: EncSim, s: LineState, by: CardUid): { readonly n: number; readonly d: Do; readonly c: Clause } | null {
  for (const c of clausesOf(es, by)) {
    const d = c.on === "while" ? c.do.find((x) => x.act === "closingTimes") : undefined;
    if (d !== undefined) return { n: worn(d.n, shareNext(es, s, by).n) * closesFor(es, s), d, c };
  }
  return null;
}

/** A deck as its clauses are priced in it (`deck.ts`): what it has of a count, how often it brings a moment (a play of a trick, a turn of a Style), and what an act comes to in it; undefined where the row's own figure stands. */
export type FxRead = { readonly count: (k: CountKey) => number | undefined; readonly comes: (on: Moment, style: boolean) => number | undefined; readonly act: (act: ActKey, n: number, d: Do) => number | undefined };

/** The turns a fight's worth of a Style is spread over where it is priced a turn at a time. */
const FIGHT_TURNS = 4;

/** What clauses are worth to the test player, in foe health: one play of a trick, or a fight with a Style in play; read in a deck, a turn with it. */
export function fxWorth(fx: readonly Clause[], style: boolean, p: Prices, read?: FxRead): number {
  let v = 0;
  for (const c of fx) {
    const comes = read?.comes(c.on, style) ?? (style ? MOMENTS[c.on].perFight / (read === undefined ? 1 : FIGHT_TURNS) : MOMENTS[c.on].perPlay);
    const often = c.if === "once" && style ? Math.min(comes, 1 / (read === undefined ? 1 : FIGHT_TURNS)) : comes * (c.if === undefined ? 1 : IFS[c.if].often);
    const has = (k: CountKey): number => read?.count(k) ?? COUNTS[k].usual;
    const spent = c.spend === undefined ? 0 : c.spend !== "all" ? c.spend : c.purse === undefined ? has("spent") : purseOf(c).usual;
    const n = (d: Do): number => (d.n * (d.per === undefined ? 1 : d.per === "spent" ? spent : has(d.per))) / (d.every ?? 1);
    v += often * (c.do.reduce((sum, d) => sum + (read?.act(d.act, n(d), d) ?? ACTS[d.act].worth(n(d), p, d)), 0) - spent * purseOf(c).worth(p));
  }
  return v;
}

/** The wiki terms a card's clauses make and read. */
export function touches(fx: readonly Clause[]): { readonly makes: readonly string[]; readonly reads: readonly string[] } {
  const makes = new Set<string>();
  const reads = new Set<string>();
  for (const c of fx) {
    for (const t of MOMENTS[c.on].terms) reads.add(t);
    if (c.spend !== undefined) for (const t of purseOf(c).terms) reads.add(t);
    for (const d of c.do) {
      for (const t of ACTS[d.act].terms) makes.add(t);
      for (const t of ACTS[d.act].reads ?? []) reads.add(t);
      if (d.kind !== undefined) makes.add(d.kind);
      if (d.per !== undefined) for (const t of COUNTS[d.per].terms) reads.add(t);
    }
  }
  return { makes: [...makes], reads: [...reads] };
}

/** The counts clauses grow with, in core's `scales` words. */
export const fxScales = (fx: readonly Clause[]): string[] => [...new Set(fx.flatMap((c) => c.do.flatMap((d) => (d.per === undefined ? [] : [COUNTS[d.per].scale]))))];
