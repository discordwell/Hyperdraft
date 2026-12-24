// The proofs of the wiki's answers (wiki/questions.ts): each plays the pack through the real `step`, measures what the
// answer says and, where the answer gives a number, looks for the measured one in its words. test/questions/*.ts hold
// them by a question's id, and test/wiki-questions.test.ts runs them all and fails for a question with none.
//
// A proof shows what makes its answer true, the contrast included: that one Grip covers a whole turn is a turn of many
// hits that takes one of three, never one hit that takes one. One that would pass were the answer wrong proves nothing.

import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, observe } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { card, fight } from "../../content/keys.ts";
import type { Bar, LineState, LineView } from "../../mechanics/types.ts";
import { LINE, emptyBar } from "../../mechanics/types.ts";
import { act, edit, endTurn, fightOf, flat, inHand, lineIn, read } from "./fight.ts";
import { plantHand } from "./fixture.ts";

/**
 * One answer's proof. `says` is the way the answer goes ("Yes" or "No" opens it, or it is a fact), held against the
 * answer's own first word, so an answer turned round fails until its proof is looked at again. `shows` says in a line
 * what is played. `run` is given the answer, to look for the numbers it measured.
 */
export type Proof = { readonly says: "yes" | "no" | "fact"; readonly shows: string; readonly run: (answer: string) => void };
export type Proofs = Readonly<Record<string, Proof>>;

/** The way an answer goes, by its first word. */
export const saysOf = (a: string): Proof["says"] => (/^Yes\b/.test(a) ? "yes" : /^No\b/.test(a) ? "no" : "fact");

// ---- a plain fight ---------------------------------------------------------------------------------------------------------

/** The fight the proofs of a turn are played in: three who hit every turn, and here its spot favours nothing. */
export const AT_PLAIN = "a1-first-boots";
const USED: readonly CardKey[] = ["kickflip", "three_sixty", "frontside_180", "fifty_fifty", "tail_grab", "melon", "double_take", "stomp", "hair_trigger", "scout"];
const DECK: readonly CardKey[] = [...USED, ...USED, ...Array.from({ length: 10 }, () => "ollie" as const)];
/** The deck, and the cards of this hand that it holds too few of. */
const deckFor = (hand: readonly CardKey[]): readonly CardKey[] => {
  const has = (k: CardKey): number => DECK.filter((x) => x === k).length;
  return [...DECK, ...hand.filter((k, i) => hand.slice(0, i + 1).filter((x) => x === k).length > has(k))];
};
/** Health enough that nobody falls who is not meant to. */
const PLENTY = 900;

export type Start = {
  /** Her hand; else a few tricks. */
  readonly hand?: readonly CardKey[];
  /** How many foes stand, one unless told, each with `health`. */
  readonly foes?: number;
  readonly health?: number;
  /** These cards of hers are fixed. */
  readonly fixed?: readonly CardKey[];
};

/** Her first turn of a plain fight, with energy for all of it. */
export function start(o: Start = {}): GameState {
  const hand = o.hand ?? ["kickflip", "kickflip", "three_sixty", "fifty_fifty", "ollie"];
  const deck = deckFor(hand);
  const fixed = deck.flatMap((k, i) => (o.fixed?.includes(k) === true ? [i] : []));
  const s = fightOf(game, fight(AT_PLAIN), deck, { fixed });
  return edit(game, plantHand(game, s, hand), (es) => {
    es.enc.enemies.splice(o.foes ?? 1);
    for (const e of es.enc.enemies) e.hp = e.maxHp = o.health ?? PLENTY;
    es.run.hp = es.run.maxHp = PLENTY;
    line(es.enc.mech![LINE]).spot = { ...line(es.enc.mech![LINE]).spot, bonus: false };
  });
}
const line = (m: unknown): LineState => m as LineState;

/** The state with its line's own state changed. */
export const marked = (s: GameState, change: Partial<LineState>): GameState => edit(game, s, (es) => void Object.assign(line(es.enc.mech![LINE]), change));

/** Plays these cards one after another, each brought to her hand if it is not there, at the first foe where it asks for one. */
export function plays(s: GameState, keys: readonly CardKey[]): GameState {
  return keys.reduce((x, k) => {
    const at = inHand(game, x, k).length > 0 ? x : brought(x, k);
    const uid = inHand(game, at, k)[0]!;
    return act(game, at, legal(at).find((l) => l === `play:${uid}` || l.startsWith(`play:${uid}:`)) ?? `play:${uid}`).state;
  }, s);
}

/** The state with a card of this kind out of her piles and in her hand. */
const brought = (s: GameState, k: CardKey): GameState =>
  edit(game, s, (es) => {
    const p = es.enc.piles;
    const uid = [...p.window, ...p.unseen, ...p.discard].find((u) => es.run.deck[u]?.card === card(k));
    if (uid === undefined) throw new Error(`no ${k} to bring`);
    p.window = p.window.filter((u) => u !== uid);
    p.unseen = p.unseen.filter((u) => u !== uid);
    p.discard = p.discard.filter((u) => u !== uid);
    p.hand.push({ uid, paired: false });
  });

/** Her line made one trick of these points with these symbols on the bar. */
export const lined = (s: GameState, points: number, bar: Partial<Bar> = {}): GameState =>
  edit(game, s, (es) => {
    const l = line(es.enc.mech![LINE]);
    const on: Bar = { ...emptyBar(), ...bar };
    l.cards = [{ uid: Object.values(es.run.deck)[0]!.uid as number, key: "kickflip", tier: 0, points, plain: false, put: on }];
    l.trickPoints = points;
    l.bar = { ...on };
  });

/** Her turn ended by riding on. */
export const rides = (s: GameState): GameState => endTurn(game, s, "ride").state;
/** Her line landed on the foe at this place, the first unless told. */
export const lands = (s: GameState, at = 0): GameState => endTurn(game, s, `land:${foes(s)[at]}`).state;
/** The fight won: every foe down to 1, and a line landed on each. */
export function wins(s: GameState): GameState {
  let x = s;
  for (let i = 0; x.screen.screen === "encounter"; i++) {
    if (i > 9) throw new Error("the fight goes on");
    x = lands(lined(edit(game, x, (es) => es.enc.enemies.forEach((e) => ([e.hp, e.block] = [1, 0]))), PLENTY));
  }
  return x;
}

// ---- what is read off a state ----------------------------------------------------------------------------------------------

export const foes = (s: GameState): number[] => read(game, s).enc.enemies.map((e) => e.uid as number);
export const foeHp = (s: GameState): number[] => read(game, s).enc.enemies.map((e) => e.hp);
export const hp = (s: GameState): number => s.run.hp;
export const barOf = (s: GameState): Bar => ({ ...lineIn(game, s).bar });
export const legal = (s: GameState): string[] => legalActions(game, s).map((l) => l.key as string);
export const viewOf = (s: GameState): LineView => (observe(game, s).screen as unknown as { mech: { line: LineView } }).mech.line;
/** What the page says her tricks are multiplied by. */
export const timesOf = (s: GameState): number => viewOf(s).times.n;
export const blockIs = (s: GameState, n: number): GameState => edit(game, s, (es) => void (es.enc.player.block = n));

/** The hits on her as her turn ends this way, in order. */
export const hitsOn = (s: GameState, how = "ride"): number[] => flat(endTurn(game, s, how).events as never).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
/** Whether she wipes out as her turn ends this way. */
export const falls = (s: GameState, how = "ride"): boolean => flat(endTurn(game, s, how).events as never).some((e) => e.e === "mech" && e.ev === "wipedOut");
/** What a ride takes off her with nothing to stop it, a wipe-out aside. */
export const takes = (s: GameState): number => hp(s) - hp(rides(marked(blockIs(s, 0), { grip: 9 })));
/** The closing-in hits of the next `n` rides in a row: the first hit of each turn. */
export function closingHits(s: GameState, n: number): number[] {
  let x = s;
  return Array.from({ length: n }, () => {
    const first = hitsOn(x)[0]!;
    x = rides(x);
    return first;
  });
}
