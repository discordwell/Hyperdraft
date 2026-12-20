// F1 `foe`'s other arm, the deck foe (T4 unit rival, 2026-12-19; synthesis 10, draft-2 9.3, draft-codex's public hand,
// LN2081; its sources, the T4 fixer, 2026-12-19). Under `tuning.mech.fall.foe` "rival" the hunter plays a public hand of its own in place of its pattern's turn.
// The built arm ("hunt") never calls this file. The fall-hunt unit's `drawHunt` calls `rivalIntents` as her turn starts
// and shows the hunter's pattern action whose effect is the play.
//
// - The deck is what the case names: its hunter's plays as its pattern lists them (its opener, then its cycle or its
//   picks), each `RIVAL.copies` times, and `RIVAL.sources` sources of its own (synthesis 10: "a deck ... with its own
//   sources in it").
// - The hand holds `RIVAL.hand` cards face up, drawn as the fight opens. The hunter draws one more as each of her turns
//   starts from turn 2, after its last play is spent. An empty deck takes the spent cards. The deck keeps no order: each
//   draw is rolled as it is made, from the run's seed, so a searching player's sample (core `publicSample` gives it a seed
//   of its own) reads the hand and never the next draw.
// - It lays at most one source a turn from its hand, as she does, and can pay one for each source it has laid, so its
//   mana rises only as it draws them (synthesis 10). Nothing of it grows with the turn's number (L75): its strikes grow
//   with Bold and with what it eats, as a hunt's do (the pack's Grown and Bold; LN2081). The T4 verifier's finding 4: it
//   paid with Bold's rises alone, so a player who kept Bold at 0 held it to its smallest strike all fight.
// - A strike costs one for each smaller strike in its deck, so its smallest strike costs 0. A Grow N costs N. An Eat, a
//   Call and every other play cost 0.
// - Its play: an Eat while the fall holds food (the one that takes the most), or else the dearest card it can pay for,
//   the first drawn on a tie. It never plays an Eat over an empty fall. With nothing it can play, it strikes its smallest
//   strike and keeps its cards.
//
// The deck foe's state is kept on the fall's state as `rival` (types.ts `RivalState`), read through `rivalOf`.

import type { ActionDef, ActionId, EncSim, EnemyUid, MechRule, Op, PatternDef, RngKey } from "../../../../packages/core/src/index.ts";
import { enemyByUid, opsIn, patternOf, rollBelow } from "../../../../packages/core/src/index.ts";
import type { FallState, RivalState } from "../types.ts";
import { FALL } from "../types.ts";
import { foeOf } from "./data.ts";

/** The deck foe's own numbers, at draft numbers for T5's probe of F1: each play twice in the deck, four sources, three in the hand. */
export const RIVAL = { copies: 2, sources: 4, hand: 3 } as const;

/** A source in the deck foe's deck: no play of its pattern; laid from the hand, one a turn. */
export const RIVAL_SOURCE = "@source";
const isSource = (id: string): boolean => id === RIVAL_SOURCE;

export type { RivalState };

/** The deck foe's state in this fight, or null before its first play. */
export const rivalOf = (s: FallState): RivalState | null => s.rival ?? null;

// ---- the deck and its costs ----------------------------------------------------------------------------------------

/** Each play its hunter's pattern lists, in the pattern's order, `RIVAL.copies` times. */
function rivalPlays(pattern: PatternDef): ActionId[] {
  const listed = [...pattern.opener, ...(pattern.then.kind === "cycle" ? pattern.then.order : pattern.then.options.map((o) => o.action))];
  return Array.from({ length: RIVAL.copies }, () => listed).flat();
}

/** The deck the case names: its plays, then `RIVAL.sources` sources. */
export function rivalDeck(pattern: PatternDef): string[] {
  return [...rivalPlays(pattern), ...Array.from({ length: RIVAL.sources }, () => RIVAL_SOURCE)];
}

const actionOf = (pattern: PatternDef, id: string): ActionDef => {
  const a = pattern.actions.find((x) => x.id === id);
  if (a === undefined) throw new Error(`the deck foe's card ${id} is no play of its hunter's pattern`);
  return a;
};
const printed = (n: unknown): number => (typeof n === "number" ? n : typeof n === "object" && n !== null && "base" in n ? Number((n as { base: number }).base) : 0);

/** A play's strike as printed, its amount times its times, or null for a play that does not strike. */
function strikeOf(a: ActionDef): number | null {
  const hit = opsIn(a.effect).find((op) => op.op === "attack");
  return hit === undefined || hit.op !== "attack" ? null : printed(hit.amount) * printed(hit.times);
}

/** The food a play's Eat takes up to, or null for a play that does not eat. */
function eatOf(a: ActionDef): number | null {
  const eat = opsIn(a.effect).find((op) => op.op === "mech" && op.id === FALL && op.ev === "eat");
  return eat === undefined || eat.op !== "mech" ? null : printed(eat.n);
}

/** A card's cost: a strike one for each smaller strike in the deck, a Grow N its N, every other play 0. */
export function rivalCost(pattern: PatternDef, id: string): number {
  const a = actionOf(pattern, id);
  const strike = strikeOf(a);
  if (strike !== null) {
    const sizes = new Set(rivalPlays(pattern).flatMap((d) => strikeOf(actionOf(pattern, d)) ?? []));
    return [...sizes].filter((n) => n < strike).length;
  }
  const grow = opsIn(a.effect).find((op) => op.op === "mech" && op.id === FALL && op.ev === "grow");
  return grow !== undefined && grow.op === "mech" ? printed(grow.n) : 0;
}

/** Its smallest strike, played with no card when its hand holds nothing it can play; failing a strike, its first play that is no Eat. */
function plainPlay(pattern: PatternDef): ActionDef {
  let best: ActionDef | null = null;
  for (const a of pattern.actions) {
    const n = strikeOf(a);
    if (n !== null && (best === null || n < (strikeOf(best) ?? Infinity))) best = a;
  }
  return best ?? pattern.actions.find((a) => eatOf(a) === null) ?? pattern.actions[0];
}

/** What the deck foe can pay this turn: one for each source it has laid (synthesis 10). */
export const rivalMana = (r: RivalState): number => r.laid;

// ---- its play ------------------------------------------------------------------------------------------------------

/** Whether it can play the card now: it can pay for it, and an Eat finds food. */
const playable = (pattern: PatternDef, id: string, mana: number, fall: number): boolean => rivalCost(pattern, id) <= mana && !(eatOf(actionOf(pattern, id)) !== null && fall <= 0);

/**
 * The hand in the order it would play it as things stand: what it can play first, an Eat first while the fall holds food
 * (the one that takes the most), then the dearest, the first drawn on a tie; then what it cannot play, the cheapest first.
 */
function playOrder(pattern: PatternDef, hand: readonly string[], mana: number, fall: number): string[] {
  // A source is laid, never played.
  const plays = hand.filter((id) => !isSource(id));
  const rank = (id: string, i: number) => {
    const can = playable(pattern, id, mana, fall);
    const eats = can ? (eatOf(actionOf(pattern, id)) ?? -1) : -1;
    const cost = rivalCost(pattern, id);
    return { id, i, can, eats, cost };
  };
  return plays
    .map(rank)
    .sort((a, b) => Number(b.can) - Number(a.can) || b.eats - a.eats || (a.can ? b.cost - a.cost : a.cost - b.cost) || a.i - b.i)
    .map((r) => r.id);
}

/** The card it plays this round, or null for its smallest strike (no card): the first of its play order it can play. */
function choose(pattern: PatternDef, hand: readonly string[], mana: number, fall: number): string | null {
  const first = playOrder(pattern, hand, mana, fall)[0];
  return first !== undefined && playable(pattern, first, mana, fall) ? first : null;
}

const drawKey = (es: EncSim): RngKey => `rival/${es.enc.key}/draw` as RngKey;

/** One card from the deck to the hand, rolled as it is drawn; an empty deck takes the spent cards; nothing left, none. */
function draw(es: EncSim, r: RivalState): void {
  if (r.deck.length === 0) {
    r.deck = [...r.spent].sort();
    r.spent = [];
  }
  if (r.deck.length === 0) return;
  const at = rollBelow(es.run.seed, drawKey(es), r.draws, r.deck.length);
  r.draws += 1;
  r.hand.push(...r.deck.splice(at, 1));
}

/** The deck foe as the fight opens: its deck, and its hand of `RIVAL.hand` drawn from it. */
function opening(es: EncSim, pattern: PatternDef): RivalState {
  const r: RivalState = { deck: [...rivalDeck(pattern)].sort(), hand: [], spent: [], playing: null, turn: 0, draws: 0, laid: 0 };
  for (let i = 0; i < RIVAL.hand; i++) draw(es, r);
  return r;
}

/** One copy of a card out of the hand; the card in play is always in it. */
function takeFrom(hand: string[], id: string): void {
  const at = hand.indexOf(id);
  if (at < 0) throw new Error(`the deck foe's card ${id} is not in its hand`);
  hand.splice(at, 1);
}

const huntersPattern = (es: EncSim, hunter: EnemyUid): PatternDef => {
  const pattern = patternOf(es.game, es, { actor: "enemy", uid: hunter });
  if (pattern === null) throw new Error(`the deck foe's hunter ${hunter} is not on the board`);
  return pattern;
};

/**
 * The deck foe's turn with what it can pay given: as a new turn of hers starts, its last play is spent and it draws one
 * (from turn 2), it lays a source from its hand if it holds one, then it chooses this round's play. Asked again in the
 * same turn, it shows the same play. `rivalIntents` pays with its laid sources; a break's test gives it another count.
 */
export function rivalPlay(es: EncSim, s: FallState, hunter: EnemyUid, mana: (r: RivalState) => number): readonly Op[] {
  const pattern = huntersPattern(es, hunter);
  const r = (s.rival ??= opening(es, pattern));
  if (r.turn !== es.enc.turn) {
    if (r.turn > 0) {
      if (r.playing !== null) {
        takeFrom(r.hand, r.playing);
        r.spent = [...r.spent, r.playing].sort();
      }
      draw(es, r);
    }
    if (r.hand.some(isSource)) {
      takeFrom(r.hand, RIVAL_SOURCE);
      r.laid += 1;
    }
    r.playing = choose(pattern, r.hand, mana(r), s.fall);
    r.turn = es.enc.turn;
  }
  return (r.playing === null ? plainPlay(pattern) : actionOf(pattern, r.playing)).effect;
}

/** The deck foe's public hand this turn, as the ops its intent shows, paid for by the sources it has laid. */
export function rivalIntents(es: EncSim, s: FallState, hunter: EnemyUid): readonly Op[] {
  return rivalPlay(es, s, hunter, rivalMana);
}

// ---- what the screen shows ----------------------------------------------------------------------------------------

/**
 * A card's name as its face says it: the play's name and printed number, then its hit words, as the fall words them. A
 * dark hunter's strike shows no number until the floor glows (promise 24), in its hand as in its intent.
 */
function cardName(es: EncSim, a: ActionDef, dark: boolean): string {
  const op = opsIn(a.effect)[0];
  if (op === undefined) return a.name;
  if (op.op === "attack") {
    const times = printed(op.times);
    const words = (op.flags ?? []).flatMap((f) => es.game.rules.mechanics.defining.hitWords?.(es.game, f) ?? []);
    return [dark ? a.name : `${a.name} ${printed(op.amount)}`, ...(times === 2 ? ["Twice"] : times > 2 ? [`${times} times`] : []), ...words].join(" ");
  }
  if (op.op === "mech" && op.id === FALL && (op.ev === "eat" || op.ev === "grow")) return `${a.name} ${printed(op.n)}`;
  return a.name;
}

/**
 * What the screen shows of the deck foe's hand: its cards' names, in play order. The card it plays this round comes
 * first; the rest follow in the order it would play them as things stand, then its sources. Before its first play, its
 * opening hand.
 */
export function rivalHand(es: EncSim, s: FallState, hunter: EnemyUid): readonly string[] {
  const pattern = huntersPattern(es, hunter);
  const r = rivalOf(s) ?? opening(es, pattern);
  const now = r.turn === es.enc.turn ? r.playing : null;
  const rest = [...r.hand];
  if (now !== null) takeFrom(rest, now);
  const order = [...(now === null ? [] : [now]), ...playOrder(pattern, rest, rivalMana(r), s.fall)];
  const e = enemyByUid(es, hunter);
  const dark = !s.glowing && e !== null && foeOf(es.game, e.enemy)?.dark === true;
  return [...order.map((id) => cardName(es, actionOf(pattern, id), dark)), ...rest.filter(isSource).map(() => SOURCE_NAME)];
}

/** A source in the deck foe's hand, as the screen names it. */
export const SOURCE_NAME = "Source";

/** The sources the deck foe has laid this fight: what it can pay each turn (0 before its first play). */
export const rivalLaid = (s: FallState): number => rivalOf(s)?.laid ?? 0;

/** The deck foe's rules, one a sentence, for the rule lines under F1's `rival` arm (the fall's words print them). */
export const RIVAL_RULES: readonly MechRule[] = [
  { id: "rival-hand", text: "The hunter holds three cards face up, drawn from a deck of its own moves and four sources." },
  { id: "rival-draw", text: "The hunter draws one card as each of your turns starts, from your second turn." },
  { id: "rival-source", text: "The hunter lays at most one source a turn from its hand." },
  { id: "rival-pay", text: "The hunter can pay one for each source it has laid." },
  { id: "rival-cost", text: "A strike costs the hunter one for each smaller strike in its deck, and a Grow costs what it grows." },
  { id: "rival-play", text: "The hunter eats while the fall holds food, and otherwise plays the dearest card it can pay for." },
  { id: "rival-none", text: "With nothing it can play, the hunter strikes its smallest strike and keeps its cards." },
];
