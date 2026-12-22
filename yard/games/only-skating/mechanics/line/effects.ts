// What a card does besides its points and its print: one registry, read by the rule (`fire`), the card's words
// (`clauseWords`), the number beside it in hand (`fxNow`), the wiki's roles (`touches`) and the test player's price
// (`fxWorth`). A card's `mech.line` holds clauses as data (types.ts `Clause`); the three tables here say what each word of
// a clause means: `COUNTS` what it may count, `ACTS` what it may do, `MOMENTS` when. A new card is one entry of data; a
// new word is one row here, and nothing else is written beside it.
//
// A trick's clauses listen from its place in the line, in line order, and a Style's from in play, in the order played,
// the line first. A clause that did something says so (`LINE_EV.fired`), which a Style in play flashes on and the measures
// count.

import type { CardUid, EncSim, EnemyUid, Op } from "../../../../packages/core/src/index.ts";
import { addBlock, andList, capitalize, dealHit, defOf, emitMech, enemyByUid, faceOf, loseHp, opsIn, pushEffect, toDrawTop } from "../../../../packages/core/src/index.ts";
import { blessingsCounted, debtsLetGo } from "../state.ts";
import type { ActKey, Arm, BarRead, Clause, CountKey, Do, Kind, LineCard, LineState, Moment } from "../types.ts";
import { KINDS, LINE, LINE_EV, kindsOn } from "../types.ts";
import { cardFxOf } from "./data.ts";
import { doAgain } from "./cardop.ts";
import { KIND_WORD, figure, numberWord, shareWord } from "./say.ts";
import { lineTuning } from "./tuning.ts";

const PLAYER = { unit: "player" } as const;

// ---- where a clause stands as it happens -----------------------------------------------------------------------------------

/** A clause as it happens: the fight, whose words they are, its place in the line (null for a Style), and what the moment brought. */
export type At = {
  readonly es: EncSim;
  readonly s: LineState;
  readonly by: CardUid;
  readonly mine: LineCard | null;
  readonly on: Moment;
  /** The bar and Grip before the card's own print went on, which a reader counts, and the Block she holds as it happens. */
  readonly was: { readonly bar: BarRead; readonly grip: number };
  readonly block: number;
  /** Health lost (`hurt`), Grip the clause spent (`spend`), and the foe whose hit it is (`hit`). */
  readonly lost: number;
  readonly spent: number;
  readonly foe: EnemyUid | null;
  /** Core operations to run once the clause is done: a draw or energy in her own turn. */
  readonly ops: Op[];
};

/** Whether the moment is in her own turn, cards in hand: what it draws, she draws now, and otherwise next turn. */
const inHerTurn = (on: Moment): boolean => on === "play" || on === "third";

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
  spent: { said: "for each one", scale: "Grip spent", usual: 3, terms: ["grip"], read: (at) => at.spent },
};

/** A count's words in an arm: the session arm counts blessings awake. */
export const countSaid = (k: CountKey, arm: Arm): string => (k === "blessings" && arm === "session" ? "for each blessing awake" : COUNTS[k].said);

// ---- the acts ------------------------------------------------------------------------------------------------------------------

/** A usual fight's prices, in foe health, for what an act gives (value.ts fills it from a fight of the pack). */
export type Prices = { readonly point: number; readonly block: number; readonly grip: number; readonly draw: number; readonly energy: number; readonly health: number; readonly symbol: (k: Kind) => number; readonly wipeOut: number; readonly blockHeld: number; readonly windUp: number };

/**
 * An act: its doing (true when it did something), its words (`n` as the card says it, `by` its count's words after a
 * space, "" for none), what `n` of it is worth to the test player, and the wiki terms it makes.
 */
type ActRow = {
  readonly apply: (at: At, n: number, d: Do) => boolean;
  readonly say: (n: number, by: string, d: Do, on: Moment) => string;
  readonly worth: (n: number, p: Prices, d: Do) => number;
  readonly terms: readonly string[];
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
const nextTurn = (on: Moment): string => (inHerTurn(on) || on === "turn" || on === "gripSpent" ? "" : " next turn");

export const ACTS: Readonly<Record<ActKey, ActRow>> = {
  points: {
    apply: (at, n) => (addPoints(at.s, at.mine, n), true),
    // While it listens from the line, "the line" is said once, by the moment.
    say: (n, by, _d, on) => `+${figure(n)}${on === "hurt" ? "" : " to the line"}${by}`,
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
    apply: (at, n, d) => ((at.s.bar[d.kind!] += n), d.kind === "hands" && (at.s.grip += n), true),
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
    apply: (at, n) => {
      if (at.foe === null || enemyByUid(at.es, at.foe) === null) return false;
      dealHit(at.es, { src: "card", card: at.by, attack: false }, null, { unit: "enemy", uid: at.foe }, n, false);
      return true;
    },
    say: (n, by) => `it takes ${figure(n)}${by}`,
    worth: (n) => n,
    terms: [],
  },
  draw: {
    apply: (at, n) => (inHerTurn(at.on) ? at.ops.push({ op: "draw", n }) : (at.s.next.draw += n), true),
    say: (n, by, _d, on) => `draw ${figure(n)} ${n === 1 ? "card" : "cards"}${by}${nextTurn(on)}`,
    worth: (n, p) => n * p.draw,
    terms: [],
  },
  energy: {
    apply: (at, n) => (inHerTurn(at.on) ? at.ops.push({ op: "gainEnergy", n }) : (at.s.next.energy += n), true),
    say: (n, by, _d, on) => `gain ${figure(n)} energy${by}${nextTurn(on)}`,
    worth: (n, p) => n * p.energy,
    terms: ["energy"],
  },
  top: {
    apply: (at) => {
      if (!at.es.enc.piles.discard.includes(at.by)) return false;
      toDrawTop(at.es, at.by);
      return true;
    },
    say: () => "put this on top of your draw pile",
    worth: (_n, p) => p.draw,
    terms: [],
  },
  hand: {
    apply: (at) => {
      if (!at.es.enc.piles.discard.includes(at.by) || at.s.next.back.includes(at.by)) return false;
      at.s.next.back.push(at.by);
      return true;
    },
    say: () => "this is back in your hand next turn",
    worth: (_n, p) => p.draw,
    terms: [],
  },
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
  land: { trick: "Land: ", style: "When you land, ", perPlay: 0.7, perFight: 1.5, terms: ["land"] },
  hurt: { trick: "While this is in the line, ", style: "When you lose health, ", perPlay: 0.7, perFight: 2, terms: [] },
  hit: { trick: "While this is in the line, when a foe hits you, ", style: "When a foe hits you, ", perPlay: 1, perFight: 4, terms: [] },
  turn: { trick: "While this is in the line, at the start of your turn, ", style: "At the start of your turn, ", perPlay: 0.7, perFight: 3, terms: [] },
  gripSpent: { trick: "While this is in the line, when you spend a Grip, ", style: "When you spend a Grip, ", perPlay: 0.5, perFight: 2.5, terms: ["grip"] },
  third: { trick: "Every third trick you play in a turn, ", style: "Every third trick you play in a turn, ", perPlay: 0.4, perFight: 1.6, terms: ["trick"] },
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
type Brings = { readonly lost?: number; readonly foe?: EnemyUid };

const amountOf = (d: Do, at: At): number => (d.per === undefined ? d.n : Math.floor(d.n * COUNTS[d.per].read(at) + 1e-9));

/** The bar and Grip without what a card in the line put on them. */
function without(s: LineState, mine: LineCard | null): At["was"] {
  if (mine === null) return { bar: s.bar, grip: s.grip };
  const bar = { ...s.bar };
  for (const k of KINDS) bar[k] = Math.max(0, bar[k] - mine.put[k]);
  return { bar, grip: Math.max(0, s.grip - mine.put.hands) };
}

/** Runs one card's clauses for a moment. */
function run(es: EncSim, s: LineState, by: CardUid, mine: LineCard | null, on: Moment, brings: Brings): void {
  for (const c of clausesOf(es, by)) {
    if (c.on !== on || es.enc.outcome !== null) continue;
    let spent = 0;
    if (c.spend !== undefined) {
      const need = c.spend === "all" ? Math.max(1, s.grip) : c.spend;
      if (s.grip < need) continue;
      spent = need;
    }
    const ops: Op[] = [];
    const at: At = { es, s, by, mine, on, was: without(s, mine), block: es.enc.player.block, lost: brings.lost ?? 0, foe: brings.foe ?? null, spent, ops };
    if (spent > 0) spendGrip(es, s, spent);
    let did = 0;
    for (const d of c.do) {
      const n = amountOf(d, at);
      if (n > 0 && ACTS[d.act].apply(at, n, d)) did += n;
    }
    if (ops.length > 0) pushEffect(es, ops, { source: { src: "card", card: by, attack: false }, target: null, subject: null, paired: false }, null);
    if (did > 0) emitMech(es, LINE, LINE_EV.fired, did, () => `${defOf(es.game, es.run, by).name}: ${clauseWords(c, mine === null, lineTuning(es.game).bargain)}`, { card: by });
  }
}

/** A card's own `play` clauses happen, its print on the bar: its last place in the line, or none for a card that joins no line. */
export function firePlay(es: EncSim, s: LineState, by: CardUid): void {
  run(es, s, by, [...s.cards].reverse().find((c) => c.uid === (by as number)) ?? null, "play", {});
}

/** A moment comes: every clause that listens for it, the line's `cards` in order (the line's own unless given), then the Styles in play. */
export function fire(es: EncSim, s: LineState, on: Exclude<Moment, "play">, brings: Brings = {}, cards: readonly LineCard[] = s.cards): void {
  if (es.enc.outcome !== null) return;
  for (const c of [...cards]) run(es, s, c.uid as CardUid, c, on, brings);
  for (const uid of [...es.enc.piles.habits]) run(es, s, uid, null, on, brings);
}

/** Spends `n` Grip, and each one spent is heard. */
export function spendGrip(es: EncSim, s: LineState, n: number): void {
  s.grip = Math.max(0, s.grip - n);
  for (let i = 0; i < n; i++) fire(es, s, "gripSpent");
}

/** Health lost to the line's own rules or to a card, no hit: Block does not stop it, and what listens for health lost hears it. */
export function loseHealth(es: EncSim, s: LineState, n: number, by: CardUid | null = null): void {
  const before = es.run.hp;
  loseHp(es, PLAYER, n, by === null ? { src: "module", id: LINE } : { src: "card", card: by, attack: false });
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
  if (d.act === "points") return `add ${what} to the line`;
  return d.act === "block" ? `gain Block equal to ${what}` : ACTS[d.act].say(d.n, ` for ${what}`, d, on);
}

/** A clause as a sentence: "Ride: gain 4 Block.", "When a foe hits you, it takes 2 for each grind on the bar." */
export function clauseWords(c: Clause, style: boolean, arm: Arm): string {
  const lead = style ? MOMENTS[c.on].style : MOMENTS[c.on].trick;
  const spend = c.spend === undefined ? "" : c.spend === "all" ? "spend all your Grip, " : `spend ${c.spend} Grip to `;
  return `${capitalize(`${lead}${spend}${andList(c.do.map((d) => doWords(d, c.on, arm)))}`)}.`;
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
    const n = spent > grip ? 0 : amountOf(d, { es, s: after, by, mine: null, on: "play", was: { bar: s.bar, grip: s.grip }, block: es.enc.player.block + block, lost: 0, spent, foe: null, ops: [] });
    return { n, per: d.per };
  }
  return null;
}

/** What clauses are worth to the test player, in foe health: one play of a trick, or a fight with a Style in play. */
export function fxWorth(fx: readonly Clause[], style: boolean, p: Prices): number {
  let v = 0;
  for (const c of fx) {
    const often = style ? MOMENTS[c.on].perFight : MOMENTS[c.on].perPlay;
    const spent = c.spend === undefined ? 0 : c.spend === "all" ? COUNTS.spent.usual : c.spend;
    v += often * (c.do.reduce((n, d) => n + ACTS[d.act].worth(d.n * (d.per === undefined ? 1 : COUNTS[d.per].usual), p, d), 0) - spent * p.grip);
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
      if (d.kind !== undefined) makes.add(d.kind);
      if (d.per !== undefined) for (const t of COUNTS[d.per].terms) reads.add(t);
    }
  }
  return { makes: [...makes], reads: [...reads] };
}

/** The counts clauses grow with, in core's `scales` words. */
export const fxScales = (fx: readonly Clause[]): string[] => [...new Set(fx.flatMap((c) => c.do.flatMap((d) => (d.per === undefined ? [] : [COUNTS[d.per].scale]))))];
