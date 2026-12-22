// What a card does besides its points and its print: one registry, read by the rule (`fire`), the card's words
// (`clauseWords`), the number beside it in hand (`fxNow`), the wiki's roles (`touches`) and the test player's price
// (`fxWorth`). A card's `mech.line` holds clauses as data (types.ts `Clause`); the three tables here say what each word of
// a clause means: `COUNTS` what it may count, `ACTS` what it may do, `MOMENTS` when. A new card is one entry of data; a
// new word is one row here, and nothing else is written beside it.
//
// A trick's clauses listen from its place in the line, in line order, a part's (`parts.ts` `fx`) from the run's bar, in
// the order got, and a Style's from in play, in the order played: the line first, then the parts, then the Styles. A
// clause that did something says so (`LINE_EV.fired`), which a Style in play and a part flash on and the measures count.

import type { CardUid, EffectSource, EncSim, EnemyUid, Op } from "../../../../packages/core/src/index.ts";
import { addBlock, andList, capitalize, dealHit, defOf, emitMech, enemyByUid, faceOf, hesitate, loseHp, opsIn, pushEffect, toDiscard, toDrawTop } from "../../../../packages/core/src/index.ts";
import type { PartKey } from "../../content/keys.ts";
import { part } from "../../content/keys.ts";
import { blessingWorks, blessingsCounted, debtsLetGo } from "../state.ts";
import type { ActKey, Arm, BarRead, Clause, CountKey, Do, IfKey, Kind, LineCard, LineState, Moment, StandKey, TimesPart } from "../types.ts";
import { KINDS, LINE, LINE_EV, barSize, emptyBar, kindsOn } from "../types.ts";
import { blessingSize } from "./bar.ts";
import { cardFxOf } from "./data.ts";
import { doAgain } from "./cardop.ts";
import { FOE_STATUS, setStacks } from "./foes.ts";
import { spinsLost } from "./habits.ts";
import { isVelvet } from "./landing.ts";
import { PART_ROWS, partDid, partKey } from "./parts.ts";
import { KIND_WORD, figure, numberWord, shareWord } from "./say.ts";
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
  /** Health lost (`hurt`), Grip the clause spent (`spend`), and the foe whose hit it is (`hit`). */
  readonly lost: number;
  readonly spent: number;
  /** Block gained (`blockGained`). */
  readonly gained: number;
  readonly foe: EnemyUid | null;
  /** Core operations to run once the clause is done: a draw or energy in her own turn. */
  readonly ops: Op[];
};

/** Whether the moment is in her own turn, cards in hand: what it draws, she draws now, and otherwise next turn. */
const inHerTurn = (on: Moment): boolean => on === "play" || on === "third" || on === "first";

// ---- the counts ----------------------------------------------------------------------------------------------------------------

/**
 * A count: the words a card says it with ("for each spin", or with `noun` the thing itself, "the Block you hold"), its
 * name in core's `scales`, what it usually is in the deck it is meant for, the wiki terms it reads, and its reading.
 */
type CountRow = { readonly said: string; readonly noun?: true; readonly scale: string; readonly usual: number; readonly terms: readonly string[]; readonly read: (at: At) => number };

/** The trick before a card in the line: the last one played before it that is no copy, or null. */
export function trickBefore(at: Pick<At, "es" | "s" | "mine">): LineCard | null {
  const i = at.mine === null ? at.s.cards.length : at.s.cards.lastIndexOf(at.mine);
  for (const c of (i < 0 ? at.s.cards : at.s.cards.slice(0, i)).slice().reverse()) if (!c.plain && !copies(at.es, c.uid)) return c;
  return null;
}

/** Whether a card is one that does another trick again, which no copy may copy. */
const copies = (es: EncSim, uid: number): boolean => clausesOf(es, uid as CardUid).some((c) => c.do.some((d) => d.act === "again"));

/** The Block printed on the grind tricks in the line (Lean On It): for each card in it that put a grind, the Block its face gives at its tier. */
function grindBlockOf(es: EncSim, s: LineState): number {
  let n = 0;
  for (const c of s.cards) {
    if (c.put.grind <= 0 || es.run.deck[c.uid as CardUid] === undefined) continue;
    const face = faceOf(es.game, es.run, c.uid as CardUid);
    for (const op of face === null ? [] : opsIn(face.effect)) if (op.op === "block" && typeof op.amount === "number") n += op.amount;
  }
  return n;
}

export const COUNTS: Readonly<Record<CountKey, CountRow>> = {
  // A reader's: the bar as the card is played, never what its own card puts on it.
  otherSpins: { said: "for each other spin on the bar", scale: "other spins on the bar", usual: 1.5, terms: ["spin"], read: (at) => at.was.bar.spin },
  otherGrinds: { said: "for each other grind on the bar", scale: "other grinds on the bar", usual: 1.5, terms: ["grind"], read: (at) => at.was.bar.grind },
  otherFlips: { said: "for each other flip on the bar", scale: "other flips on the bar", usual: 1.5, terms: ["flip"], read: (at) => at.was.bar.flip },
  handsWithGrip: { said: "for each other Hands on the bar you hold a Grip for", scale: "other Hands on the bar held with Grip", usual: 1, terms: ["hands", "grip"], read: (at) => Math.min(at.was.bar.hands, at.was.grip) },
  kinds: { said: "for each kind on the bar", scale: "kinds on the bar", usual: 2, terms: ["bar"], read: (at) => kindsOn(at.was.bar).length },
  // "already": the rides behind it as it is played, never one the landing would count.
  paidRides: { said: "for each ride you already paid for on this line", scale: "rides paid for on this line", usual: 0.4, terms: ["ride"], read: (at) => at.s.paidRides },
  grindBlock: { said: "the Block of your grind tricks", noun: true, scale: "Block of the grind tricks in the line", usual: 6, terms: ["grind", "block"], read: (at) => grindBlockOf(at.es, at.s) },
  blessings: { said: "for each blessing you hold", scale: "blessings held", usual: 1, terms: ["blessing", "awake"], read: (at) => blessingsCounted(at.es) },
  debtsLetGo: { said: "for each debt let go this run", scale: "debts let go this run", usual: 1, terms: ["debt"], read: (at) => debtsLetGo(at.es) },
  // A clause's: everything there is, the card's own print too.
  grinds: { said: "for each grind on the bar", scale: "grinds on the bar", usual: 2.5, terms: ["grind"], read: (at) => at.s.bar.grind },
  hands: { said: "for each Hands on the bar", scale: "Hands on the bar", usual: 2.5, terms: ["hands"], read: (at) => at.s.bar.hands },
  grip: { said: "for each Grip you hold", scale: "Grip held", usual: 3, terms: ["grip"], read: (at) => at.s.grip },
  block: { said: "the Block you hold", noun: true, scale: "Block held", usual: 9, terms: ["block"], read: (at) => at.block },
  tricksThisTurn: { said: "for each trick you have played this turn", scale: "tricks played this turn", usual: 3, terms: ["trick"], read: (at) => at.s.tricksThisTurn },
  tricksInLine: { said: "for each trick in the line", scale: "tricks in the line", usual: 4, terms: ["trick", "line"], read: (at) => at.s.cards.filter((c) => !c.plain).length + (at.mine === null ? 1 : 0) },
  before: { said: "the points of the trick before it", noun: true, scale: "points of the trick before it", usual: 6, terms: ["trick", "line"], read: (at) => trickBefore(at)?.points ?? 0 },
  lost: { said: "for each health you lose", scale: "health lost while it is in the line", usual: 5, terms: [], read: (at) => at.lost },
  gained: { said: "as much", noun: true, scale: "Block gained", usual: 5, terms: ["block"], read: (at) => at.gained },
  landings: { said: "for each landing this fight", scale: "landings this fight", usual: 1.2, terms: ["land"], read: (at) => at.s.landings },
  onBar: { said: "for each symbol on the bar", scale: "symbols on the bar", usual: 3.5, terms: ["bar"], read: (at) => barSize(at.s.bar) },
  spent: { said: "for each one", scale: "Grip spent", usual: 3, terms: ["grip"], read: (at) => at.spent },
};

/** A count's words in an arm: the session arm counts blessings awake. */
export const countSaid = (k: CountKey, arm: Arm): string => (k === "blessings" && arm === "session" ? "for each blessing awake" : COUNTS[k].said);

// ---- the acts ------------------------------------------------------------------------------------------------------------------

/** A usual fight's prices, in foe health, for what an act gives (value.ts fills it from a fight of the pack). */
export type Prices = { readonly point: number; readonly block: number; readonly grip: number; readonly draw: number; readonly energy: number; readonly health: number; readonly symbol: (k: Kind) => number; readonly wipeOut: number; readonly blockHeld: number; readonly windUp: number };

/**
 * An act: its doing (true when it did something), its words (`n` as the card says it, `by` its count's words after a
 * space, "" for none), what `n` of it is worth to the test player, the wiki terms it makes, and those it only pays for.
 */
type ActRow = {
  readonly apply: (at: At, n: number, d: Do) => boolean;
  readonly say: (n: number, by: string, d: Do, on: Moment) => string;
  /** Its words where what it counts is a thing: "add the Block you hold to the line". Absent: `say`, "for" the thing. */
  readonly of?: (what: string) => string;
  readonly worth: (n: number, p: Prices, d: Do) => number;
  readonly terms: readonly string[];
  readonly reads?: readonly string[];
};

/** Adds points to a card's own place in the line; a Style's go to the last trick in it. A stale trick takes none. */
export function addPoints(s: LineState, mine: LineCard | null, n: number): void {
  const to = mine ?? [...s.cards].reverse().find((c) => !c.plain) ?? null;
  if (to?.stale === true) return;
  if (to !== null) to.points += n;
  s.trickPoints += n;
}

/** "one more spin", "two more spins". */
const more = (n: number, k: Kind): string => (n === 1 ? `one more ${KIND_WORD[k].one}` : `${numberWord(n)} more ${KIND_WORD[k].many}`);
const some = (n: number, k: Kind): string => (n === 1 ? `a ${KIND_WORD[k].one}` : `${numberWord(n)} ${KIND_WORD[k].many}`);
/** Moments whose cards and energy come in the turn they happen in, or in the draw right after. */
const NOW: ReadonlySet<Moment> = new Set(["play", "third", "first", "turn", "gripSpent"]);
/** What is not hers until the draw of her next turn, where the moment is no part of this one: said once, at the clause's end. */
const LATER: ReadonlySet<ActKey> = new Set(["draw", "energy", "hand"]);
const nextTurn = (c: Clause): string => (!NOW.has(c.on) && c.do.some((d) => LATER.has(d.act)) ? " next turn" : "");

/** Puts symbols on the bar that no trick's print puts there: each Hands gives its Grip, as ever. True where there were any. */
function putMore(s: LineState, add: BarRead): boolean {
  for (const k of KINDS) s.bar[k] += add[k];
  s.grip += add.hands;
  return barSize(add) > 0;
}

/** What a foe can lose now: all its health, but Velvet's stops at her floor whatever hurts her (promise 30). */
function hurtable(es: EncSim, uid: EnemyUid): number {
  const e = enemyByUid(es, uid);
  return e === null ? 0 : isVelvet(es, uid) ? Math.max(0, e.hp - lineTuning(es.game).velvetFloor) : e.hp;
}

/** A card hits a foe outside a landing: its Block stops it. */
function hitFoe(at: At, uid: EnemyUid, n: number): boolean {
  const e = enemyByUid(at.es, uid);
  if (e === null) return false;
  dealHit(at.es, sourceOf(at.by), null, { unit: "enemy", uid }, Math.min(n, hurtable(at.es, uid) + e.block), false);
  return true;
}

/** An act that is so while its card is there (`standing`): nothing is done as it happens. */
const isSo = (row: Omit<ActRow, "apply">): ActRow => ({ apply: () => false, ...row });
/** What a usual landing's tricks come to before the multiplier: what one more on the multiplier is worth. */
const LANDS_FOR = 14;

export const ACTS: Readonly<Record<ActKey, ActRow>> = {
  points: {
    apply: (at, n) => (addPoints(at.s, at.mine, n), true),
    // While it listens from the line, "the line" is said once, by the moment.
    say: (n, by, _d, on) => `+${figure(n)}${on === "hurt" ? "" : " to the line"}${by}`,
    of: (what) => `add ${what} to the line`,
    worth: (n, p) => n * p.point,
    terms: ["line"],
  },
  times: {
    apply: (at, n) => {
      if (at.mine === null || at.mine.points <= 0) return false;
      addPoints(at.s, at.mine, at.mine.points * (n - 1));
      return true;
    },
    say: (n) => `${n === 2 ? "double" : n === 3 ? "triple" : `multiply by ${figure(n)}`} this trick's points`,
    worth: (n, p) => (n - 1) * 5 * p.point,
    terms: ["line"],
  },
  again: {
    apply: (at) => {
      const t = trickBefore(at);
      return t !== null && doAgain(at.es, at.s, t);
    },
    say: () => "do the trick before it again",
    worth: (_n, p) => 6 * p.point + p.symbol("spin"),
    terms: ["trick", "bar", "line"],
  },
  block: {
    apply: (at, n) => (addBlock(at.es, PLAYER, n), true),
    say: (n, by) => `gain ${figure(n)} Block${by}`,
    of: (what) => `gain Block equal to ${what}`,
    worth: (n, p) => n * p.block,
    terms: ["block"],
  },
  grip: {
    apply: (at, n) => ((at.s.grip += n), true),
    say: (n, by) => `gain ${figure(n)} Grip${by}`,
    worth: (n, p) => n * p.grip,
    terms: ["grip"],
  },
  put: {
    apply: (at, n, d) => putMore(at.s, { ...emptyBar(), [d.kind!]: n }),
    // The bar is empty once she has landed: what a landing puts on it is what her next line starts with.
    say: (n, _by, d, on) => (on === "land" ? `your next line starts with ${some(n, d.kind!)}` : `put ${some(n, d.kind!)} on the bar`),
    worth: (n, p, d) => n * p.symbol(d.kind!),
    terms: ["bar"],
  },
  lose: {
    apply: (at, n) => {
      loseHealth(at.es, at.s, n, at.by);
      return true;
    },
    say: (n) => `lose ${figure(n)} health`,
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
    apply: (at, n) => (inHerTurn(at.on) ? at.ops.push({ op: "draw", n }) : (at.s.next.draw += n), true),
    say: (n, by) => `draw ${figure(n)} ${n === 1 ? "card" : "cards"}${by}`,
    worth: (n, p) => n * p.draw,
    terms: [],
  },
  energy: {
    apply: (at, n) => (inHerTurn(at.on) ? at.ops.push({ op: "gainEnergy", n }) : (at.s.next.energy += n), true),
    say: (n, by) => `gain ${figure(n)} energy${by}`,
    worth: (n, p) => n * p.energy,
    terms: ["energy"],
  },
  top: {
    apply: (at) => {
      if (isPart(at.by) || !at.es.enc.piles.discard.includes(at.by)) return false;
      toDrawTop(at.es, at.by);
      return true;
    },
    say: () => "put this on top of your draw pile",
    worth: (_n, p) => p.draw,
    terms: [],
  },
  hand: {
    apply: (at) => {
      if (isPart(at.by) || !at.es.enc.piles.discard.includes(at.by) || at.s.next.back.includes(at.by)) return false;
      at.s.next.back.push(at.by);
      return true;
    },
    say: () => "this is back in your hand",
    worth: (_n, p) => p.draw,
    terms: [],
  },
  twice: {
    apply: (at) => {
      const t = trickBefore({ es: at.es, s: at.s, mine: null });
      return t !== null && doAgain(at.es, at.s, t);
    },
    say: () => "happens twice",
    worth: (_n, p) => 6 * p.point + p.symbol("spin"),
    terms: ["trick", "bar", "line"],
  },
  scry: {
    apply: (at, n) => (at.ops.push({ op: "scry", n }), true),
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
      for (const e of [...at.es.enc.enemies]) loseHp(at.es, { unit: "enemy", uid: e.uid }, Math.min(n, hurtable(at.es, e.uid)), sourceOf(at.by));
      return true;
    },
    say: (n, by) => `every foe loses ${figure(n)} health${by}`,
    worth: (n) => 2 * n,
    terms: [],
  },
  nick: {
    apply: (at, n) => {
      const least = [...at.es.enc.enemies].filter((e) => e.hp > 0).sort((a, b) => a.hp - b.hp)[0];
      return least !== undefined && hitFoe(at, least.uid, n);
    },
    say: (n, by) => `the foe with the least health takes ${figure(n)}${by}`,
    of: (what) => `the foe with the least health takes ${what}`,
    worth: (n) => n,
    terms: [],
  },
  halve: {
    apply: (at, n) => {
      for (const e of at.es.enc.enemies) setStacks(at.es, e, FOE_STATUS.yanked, n);
      return at.es.enc.enemies.length > 0;
    },
    say: () => "halve what every foe deals until your next turn",
    worth: (_n, p) => 7 * p.block,
    terms: [],
  },
  fill: {
    apply: (at, n) => putMore(at.s, Object.fromEntries(KINDS.map((k) => [k, at.s.bar[k] > 0 ? 0 : n])) as BarRead),
    say: () => "put one of each kind you are missing on the bar",
    worth: (_n, p) => 2 * p.symbol("spin") + 0.5 * LANDS_FOR * p.point,
    // Any of the four may be the one that is missing, and a Hands gives its Grip.
    terms: ["bar", ...KINDS, "grip"],
  },
  double: {
    apply: (at) => putMore(at.s, { ...at.s.bar }),
    say: () => "double everything on the bar",
    worth: (_n, p) => 4 * p.symbol("spin"),
    terms: ["bar"],
  },
  clear: {
    apply: (at) => {
      if (barSize(at.s.bar) === 0) return false;
      for (const k of KINDS) at.s.bar[k] = 0;
      return true;
    },
    say: () => "empty the bar",
    worth: (_n, p) => -1.5 * p.symbol("grind"),
    terms: ["bar"],
  },
  turn: {
    apply: (at) => {
      const flips = at.s.bar.flip;
      at.s.bar.flip = 0;
      at.s.bar.spin += flips;
      return flips > 0;
    },
    say: () => "turn every flip on the bar into a spin",
    worth: (_n, p) => 0.5 * p.symbol("spin"),
    terms: ["spin"],
  },
  flinch: {
    // In their own turn the foe's present move is under way: it is the one he shows next that goes.
    apply: (at) => {
      if (at.foe !== null) return !at.s.flinch.includes(at.foe) && at.s.flinch.push(at.foe) > 0;
      return [...at.es.enc.enemies].filter((e) => hesitate(at.es, e.uid)).length > 0;
    },
    say: (_n, _by, _d, on) => (on === "hit" ? "it loses its next turn" : "the foes lose their turn"),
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
    say: (n) => `each flip on the bar adds ${figure(n)} more to the multiplier`,
    worth: (n, p) => 4 * n * LANDS_FOR * p.point,
    terms: [],
    reads: ["flip"],
  }),
  allSpin: isSo({
    say: () => "everything on the bar counts as a spin",
    worth: (_n, p) => 1.5 * LANDS_FOR * p.point,
    terms: ["spin"],
  }),
  keepSpins: isSo({
    say: () => "landing does not clear your spins",
    worth: (_n, p) => 2 * LANDS_FOR * p.point,
    terms: [],
    reads: ["spin"],
  }),
  hang: isSo({
    say: (n) => `the closing-in hit goes into your line as points${n === 1 ? "" : n === 2 ? ", twice over," : `, ${numberWord(n)} times over,`} and not into you`,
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
    say: (n) => `your next spin trick this turn puts ${more(n, "spin")} on the bar`,
    worth: (n, p) => n * p.windUp,
    terms: ["spin"],
  },
  scabOver: {
    apply: (at) => ((at.s.keepBlock = true), true),
    // The words of Last Rail's own rule (words.ts `rulesAt`), so one thing is said one way.
    say: () => "your Block does not fall at the start of your next turn",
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
  firstRide: { trick: "", style: "The first time you ride on in a fight, ", perPlay: 0, perFight: 0.8, terms: ["ride"] },
  land: { trick: "Land: ", style: "When you land, ", perPlay: 0.7, perFight: 1.5, terms: ["land"] },
  hurt: { trick: "While this is in the line, ", style: "When you lose health, ", perPlay: 0.7, perFight: 2, terms: [] },
  hit: { trick: "While this is in the line, when a foe hits you, ", style: "When a foe hits you, ", perPlay: 1, perFight: 4, terms: [] },
  turn: { trick: "While this is in the line, at the start of your turn, ", style: "At the start of your turn, ", perPlay: 0.7, perFight: 3, terms: [] },
  gripSpent: { trick: "While this is in the line, when you spend a Grip, ", style: "When you spend a Grip, ", perPlay: 0.5, perFight: 2.5, terms: ["grip"] },
  first: { trick: "The first trick you play each turn ", style: "The first trick you play each turn ", perPlay: 1, perFight: 3, terms: ["trick"] },
  seven20: { trick: "When you land a 720, ", style: "When you land a 720, ", perPlay: 0.35, perFight: 0.8, terms: ["land", "spin"] },
  fell: { trick: "When this fells a foe, ", style: "When a landing fells a foe, ", perPlay: 0.4, perFight: 1.6, terms: ["land"] },
  blockGained: { trick: "While this is in the line, when you gain Block, ", style: "When you gain Block, ", perPlay: 1.5, perFight: 6, terms: ["block"] },
  while: { trick: "While this is in the line, ", style: "", perPlay: 0.8, perFight: 1.3, terms: [] },
  held: { trick: "", style: "", perPlay: 1, perFight: 1, terms: [] },
  third: { trick: "Every third trick you play in a turn, ", style: "Every third trick you play in a turn, ", perPlay: 0.4, perFight: 1.6, terms: ["trick"] },
};

/** What a clause asks before it does anything: its words, whether it is so, and how often it is. */
export const IFS: Readonly<Record<IfKey, { readonly said: string; readonly so: (s: LineState) => boolean; readonly often: number }>> = {
  untouched: { said: "if nothing got through to you last turn, ", so: (s) => !s.scratched, often: 0.6 },
};

// ---- the rule: a clause happens ------------------------------------------------------------------------------------------------

/** A card's clauses at its tier, by its uid; none for a card that has none. */
export function clausesOf(es: EncSim, uid: CardUid): readonly Clause[] {
  const card = es.run.deck[uid];
  if (card === undefined) return [];
  return cardFxOf(defOf(es.game, es.run, uid))?.fx[card.tier > 0 ? 1 : 0] ?? NONE;
}
const NONE: readonly Clause[] = [];

/** What a moment brings besides the line itself. */
type Brings = { readonly lost?: number; readonly foe?: EnemyUid; readonly gained?: number };

const amountOf = (d: Do, at: At): number => (d.per === undefined ? d.n : Math.floor(d.n * COUNTS[d.per].read(at) + 1e-9));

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
  emitMech(es, LINE, LINE_EV.fired, n, () => `${defOf(es.game, es.run, by).name}: ${clauseWords(c, style, lineTuning(es.game).bargain)}`, { card: by });
}

/** Runs one card's or part's clauses for a moment. */
function run(es: EncSim, s: LineState, by: By, mine: LineCard | null, on: Moment, brings: Brings): void {
  for (const c of isPart(by) ? (PART_ROWS[by].fx ?? NONE) : clausesOf(es, by)) {
    if (c.on !== on || es.enc.outcome !== null || (c.if !== undefined && !IFS[c.if].so(s))) continue;
    let spent = 0;
    if (c.spend !== undefined) {
      const need = c.spend === "all" ? Math.max(1, s.grip) : c.spend;
      if (s.grip < need) continue;
      spent = need;
    }
    const ops: Op[] = [];
    const at: At = { es, s, by, mine, on, was: without(s, mine), block: es.enc.player.block, lost: brings.lost ?? 0, gained: brings.gained ?? 0, foe: brings.foe ?? null, spent, ops };
    if (spent > 0) spendGrip(es, s, spent);
    let did = 0;
    for (const d of c.do) {
      const n = amountOf(d, at);
      if (n > 0 && ACTS[d.act].apply(at, n, d)) did += n;
    }
    if (ops.length > 0) pushEffect(es, ops, { source: sourceOf(by), target: null, subject: null, paired: false }, null);
    if (did > 0) heard(es, by, c, mine === null, did);
  }
}

/** A card's own `play` clauses happen, its print on the bar: its last place in the line, or none for a card that joins no line. */
export function firePlay(es: EncSim, s: LineState, by: CardUid): void {
  run(es, s, by, [...s.cards].reverse().find((c) => c.uid === (by as number)) ?? null, "play", {});
}

/** A moment comes: every clause that listens for it, the line's `cards` in order (the line's own unless given), then her parts, then the Styles in play. */
export function fire(es: EncSim, s: LineState, on: Exclude<Moment, "play">, brings: Brings = {}, cards: readonly LineCard[] = s.cards): void {
  if (es.enc.outcome !== null) return;
  for (const c of [...cards]) run(es, s, c.uid as CardUid, c, on, brings);
  for (const r of es.run.relics) {
    const key = partKey(r);
    if (key !== null && PART_ROWS[key].fx !== undefined) run(es, s, key, null, on, brings);
  }
  for (const uid of [...es.enc.piles.habits]) run(es, s, uid, null, on, brings);
}

/** How much of a thing cards say is so now (`while`), a trick from the line and a Style from in play, together; 0 where none says it. Reads; writes nothing. */
export function standing(es: EncSim, s: LineState, act: StandKey): number {
  const says = (uid: CardUid): number => clausesOf(es, uid).reduce((n, c) => n + (c.on === "while" ? c.do.reduce((m, d) => m + (d.act === act ? d.n : 0), 0) : 0), 0);
  return s.cards.reduce((n, c) => n + says(c.uid as CardUid), 0) + es.enc.piles.habits.reduce((n, uid) => n + says(uid), 0);
}

/** What cards say is so has just changed what happened: each card that says it is heard. The rule that read `standing` calls this where it made a difference. */
export function stood(es: EncSim, s: LineState, act: StandKey): void {
  const says = (uid: CardUid, style: boolean): void => {
    for (const c of clausesOf(es, uid)) for (const d of c.do) if (c.on === "while" && d.act === act) heard(es, uid, c, style, d.n);
  };
  for (const c of s.cards) says(c.uid as CardUid, false);
  for (const uid of es.enc.piles.habits) says(uid, true);
}

/** A card just played cost less by its own words: it is heard. */
export function costHeard(es: EncSim, s: LineState, by: CardUid): void {
  const n = heldNow(es, s, by, "cheaper");
  if (n > 0) for (const c of clausesOf(es, by)) if (c.on === "held") heard(es, by, c, false, n);
}

/** The same for a card of the hand and its own words (`held`): what it says of itself now. */
export function heldNow(es: EncSim, s: LineState, by: CardUid, act: StandKey): number {
  const at: At = { es, s, by, mine: null, on: "held", was: { bar: s.bar, grip: s.grip }, block: es.enc.player.block, lost: 0, spent: 0, gained: 0, foe: null, ops: [] };
  return clausesOf(es, by).reduce((n, c) => n + (c.on === "held" ? c.do.reduce((m, d) => m + (d.act === act ? amountOf(d, at) : 0), 0) : 0), 0);
}

/** The spins a bar counts for in the multiplier: its own, or every symbol of it under Eye of the Storm, and Edge's, less the worms' in her bearings (`habits.ts`). */
export function spinsCounted(es: EncSim, s: LineState, bar: BarRead): number {
  const own = (standing(es, s, "allSpin") > 0 ? barSize(bar) : bar.spin) + (blessingWorks(es, "edge") ? blessingSize(es, "edge", "spins", 1) : 0);
  return Math.max(0, own - spinsLost(es));
}

/** What cards in the line and in play add to the multiplier with this bar, each as its own part of the sum (`bar.ts` `timesParts`). */
export function timesMore(es: EncSim, s: LineState, bar: BarRead, spins: number): readonly TimesPart[] {
  return [
    { what: "spin", n: spins, adds: standing(es, s, "pastTwo") * Math.max(0, spins - 2) },
    { what: "grip", n: s.grip, adds: standing(es, s, "gripTimes") * s.grip },
    { what: "flips", n: bar.flip, adds: standing(es, s, "flipTimes") * bar.flip },
  ];
}

/** Spends `n` Grip, and each one spent is heard. */
export function spendGrip(es: EncSim, s: LineState, n: number): void {
  s.grip = Math.max(0, s.grip - n);
  for (let i = 0; i < n; i++) fire(es, s, "gripSpent");
}

/** Health lost to the line's own rules or to a card, no hit: Block does not stop it, and what listens for health lost hears it. */
export function loseHealth(es: EncSim, s: LineState, n: number, by: By | null = null): void {
  if (s.bailed) return;
  const before = es.run.hp;
  loseHp(es, PLAYER, n, by === null ? { src: "module", id: LINE } : sourceOf(by));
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
  return share === "half" ? `half ${noun}` : `${share} of ${noun}`;
}

/** One thing done, in the words of its act and its count. */
function doWords(d: Do, on: Moment, arm: Arm): string {
  if (d.per === undefined) return ACTS[d.act].say(d.n, "", d, on);
  const said = countSaid(d.per, arm);
  if (COUNTS[d.per].noun !== true) return ACTS[d.act].say(d.n, ` ${said}`, d, on);
  const what = shareOf(d.n, said);
  return ACTS[d.act].of?.(what) ?? ACTS[d.act].say(d.n, ` for ${what}`, d, on);
}

/** A clause as a sentence: "Ride: gain 4 Block.", "When a foe hits you, it takes 2 for each grind on the bar." */
export function clauseWords(c: Clause, style: boolean, arm: Arm): string {
  const lead = style ? MOMENTS[c.on].style : MOMENTS[c.on].trick;
  const spend = c.spend === undefined ? "" : c.spend === "all" ? "spend all your Grip, " : `spend ${c.spend} Grip to `;
  const asks = c.if === undefined ? "" : IFS[c.if].said;
  return `${capitalize(`${lead}${asks}${spend}${andList(c.do.map((d) => doWords(d, c.on, arm)))}${nextTurn(c)}`)}.`;
}

// ---- the preview, the price and the wiki ---------------------------------------------------------------------------------------

/**
 * What a card in hand would count to if it were played now ("(12 now)"), its own `print` on the bar and its own `block`
 * gained: its first counted play clause, or null for a card with none. Reads; writes nothing.
 */
export function fxNow(es: EncSim, s: LineState, by: CardUid, print: BarRead, block: number): { readonly n: number; readonly per: CountKey } | null {
  for (const c of clausesOf(es, by)) {
    const d = c.on === "play" ? c.do.find((x) => x.per !== undefined) : undefined;
    if (d?.per === undefined) continue;
    const bar = { ...s.bar };
    for (const k of KINDS) bar[k] += print[k];
    const grip = s.grip + print.hands;
    const after: LineState = { ...s, bar, grip, tricksThisTurn: s.tricksThisTurn + (kindsOn(print).length > 0 ? 1 : 0) };
    const spent = c.spend === "all" ? grip : (c.spend ?? 0);
    const n = spent > grip ? 0 : amountOf(d, { es, s: after, by, mine: null, on: "play", was: { bar: s.bar, grip: s.grip }, block: es.enc.player.block + block, lost: 0, spent, gained: 0, foe: null, ops: [] });
    return { n, per: d.per };
  }
  return null;
}

/** A deck as its clauses are priced in it (`deck.ts`): what it has of a count, how often it brings a moment (a play of a trick, a turn of a Style), and what an act comes to in it; undefined where the row's own figure stands. */
export type FxRead = { readonly count: (k: CountKey) => number | undefined; readonly comes: (on: Moment, style: boolean) => number | undefined; readonly act: (act: ActKey, n: number) => number | undefined };

/** The turns a fight's worth of a Style is spread over where it is priced a turn at a time. */
const FIGHT_TURNS = 4;

/** What clauses are worth to the test player, in foe health: one play of a trick, or a fight with a Style in play; read in a deck, a turn with it. */
export function fxWorth(fx: readonly Clause[], style: boolean, p: Prices, read?: FxRead): number {
  let v = 0;
  for (const c of fx) {
    const usual = style ? MOMENTS[c.on].perFight / (read === undefined ? 1 : FIGHT_TURNS) : MOMENTS[c.on].perPlay;
    const often = (read?.comes(c.on, style) ?? usual) * (c.if === undefined ? 1 : IFS[c.if].often);
    const has = (k: CountKey): number => read?.count(k) ?? COUNTS[k].usual;
    const spent = c.spend === undefined ? 0 : c.spend === "all" ? has("spent") : c.spend;
    const n = (d: Do): number => d.n * (d.per === undefined ? 1 : has(d.per));
    v += often * (c.do.reduce((sum, d) => sum + (read?.act(d.act, n(d)) ?? ACTS[d.act].worth(n(d), p, d)), 0) - spent * p.grip);
  }
  return v;
}

/** The wiki terms a card's clauses make and read. */
export function touches(fx: readonly Clause[]): { readonly makes: readonly string[]; readonly reads: readonly string[] } {
  const makes = new Set<string>();
  const reads = new Set<string>();
  for (const c of fx) {
    for (const t of MOMENTS[c.on].terms) reads.add(t);
    if (c.spend !== undefined) reads.add("grip");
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
