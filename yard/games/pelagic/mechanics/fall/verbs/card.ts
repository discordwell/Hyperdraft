// Cards: drawn, looked at, moved between her piles.
//
// A look waits until nothing else does (FallState.looks), then she is asked through core's scry, which takes one; the
// others go under the deck, or to the spent pile where the card says so. After END TURN nothing is asked: the dearest
// card is taken by itself.

import type { CardUid, EncSim } from "../../../../../packages/core/src/index.ts";
import { beginScry, drawCards, shuffleDiscardIntoDraw, toDiscard, toDrawTop, toExhausted, toHandOrDiscard } from "../../../../../packages/core/src/index.ts";
import { fallRunOf } from "../../state.ts";
import type { CardKind, Cause, FallState, Look } from "../../types.ts";
import { FALL, FALL_EV } from "../../types.ts";
import { cardByUid, faceAt, wholeCost } from "../data.ts";
import { byId } from "../floor.ts";
import { countTurn } from "../ledger.ts";
import { costNow } from "../mana.ts";
import { ENDED, happen, oneThing, tell } from "../queue.ts";
import { grow } from "./food.ts";

/**
 * Where a card lies: "floor" is anywhere it is in use (a follower's, a laid source's, one held). A card being played lies
 * where its play has sent it, so a follower that sank to make room as it joined is among the spent; a trick is spent once it is done.
 */
export type Lies = "hand" | "spent" | "deck" | "floor";
export function lies(es: EncSim, uid: number, s: FallState): Lies {
  const { piles } = es.enc;
  if ((piles.resolving as number | null) === uid) {
    const to = s.playing?.to;
    return to === "hand" ? "hand" : to === "top" ? "deck" : to === "discard" && kindOf(es, uid) !== "trick" ? "spent" : "floor";
  }
  if (piles.discard.includes(uid as CardUid)) return "spent";
  if (piles.hand.some((h) => (h.uid as number) === uid)) return "hand";
  if (piles.unseen.includes(uid as CardUid) || piles.window.includes(uid as CardUid)) return "deck";
  return "floor";
}

const PLAYED = { hand: "hand", spent: "discard", top: "top", floor: "exhausted" } as const;
/** Moves a card out of whatever pile holds it; one being played goes there as its play finishes. */
export function moveCard(es: EncSim, s: FallState, card: number, to: "hand" | "spent" | "top" | "floor", _cause?: Cause): void {
  const uid = card as CardUid;
  if (es.enc.piles.resolving === uid) {
    if (s.playing?.card === card) s.playing.to = PLAYED[to];
    return;
  }
  if (to === "hand") toHandOrDiscard(es, uid);
  else if (to === "spent") toDiscard(es, uid);
  else if (to === "top") toDrawTop(es, uid);
  else toExhausted(es, uid);
}

/** One card after another: each is heard, and what that set off is done, before the next is drawn, as with the two of each turn. */
export function draw(es: EncSim, s: FallState, n: number, cause: Cause): void {
  for (let i = 0; i < n && es.enc.outcome === null; i++) {
    const { hand } = es.enc.piles;
    let uid: number;
    // One that sank as it was played may lie on top already, though its play has not finished.
    if (s.playing?.to === "top") {
      uid = s.playing.card;
      moveCard(es, s, uid, "hand");
    } else {
      if (drawCards(es, 1) === 0) return;
      uid = hand[hand.length - 1]!.uid;
    }
    oneThing(es, s, () => happen(es, s, { what: "draws", who: { c: uid }, n: 1, cause }));
  }
}

/** Asked once nothing else waits, and in her turn alone; after END TURN it takes the dearest card by itself. */
export function look(es: EncSim, s: FallState, n: number, cause: Cause, o: { readonly spend?: boolean; readonly grow?: number } = {}): void {
  if (n > 0) s.looks.push({ n, spend: o.spend === true, grow: o.grow ?? null, cause });
}

/** The op that goes on after she has answered a look. */
export const LOOKED = "looked";

/** Asks the first look that waits. Call it when nothing is under way: as a play or an act has been done, and after the draw. */
export function askLooks(es: EncSim, s: FallState): void {
  while (s.looks.length > 0 && es.enc.outcome === null && es.enc.pending === null) {
    if (s.flags[ENDED] === 1) {
      oneThing(es, s, () => void takeLooks(es, s));
      return;
    }
    const [l] = s.looks;
    deckAsOne(es);
    const { piles } = es.enc;
    // What she played this turn stays spent until her next, so a look can find nothing: it is told, for the deck to show it.
    const some = piles.unseen[0] ?? piles.discard.find((uid) => es.enc.turnState.out?.includes(uid) !== true);
    if (some === undefined) {
      s.looks.shift();
      tell(es, s, FALL_EV.look, 0, { cause: l!.cause });
      continue;
    }
    tell(es, s, FALL_EV.look, l!.n, { cause: l!.cause });
    es.stack.push({ effect: [{ op: "mech", id: FALL, ev: LOOKED, n: 0 }], next: 0, ctx: { source: { src: "card", card: some, attack: false }, target: null, subject: null, paired: false }, done: null });
    beginScry(es, l!.n, 1);
    const choice = pendingOf(es)?.choice;
    if (choice?.choice !== "scryPlace") throw new Error("askLooks: a look with a card to show asked nothing");
    s.flags[SHOWN] = choice.revealed.length;
  }
}
const pendingOf = (es: EncSim): EncSim["enc"]["pending"] => es.enc.pending;

/** Whether her hand lies empty in her turn with nothing asked of her, and there is a card she could draw. */
const handIsEmpty = (es: EncSim, s: FallState): boolean => {
  const { hand, window, unseen, discard } = es.enc.piles;
  const to = s.playing?.to;
  return es.enc.outcome === null && es.enc.pending === null && hand.length === 0 && to !== "hand" && (to === "top" || window.length + unseen.length > 0 || discard.some((uid) => es.enc.turnState.out?.includes(uid) !== true));
};
/**
 * What she did is over: the look that waits is asked, and where her hand is then empty that is heard (Crab Pot), once more
 * for as long as a card is drawn of it and is gone again.
 */
export function moved(es: EncSim, s: FallState): void {
  askLooks(es, s);
  for (let drawn = -1; handIsEmpty(es, s) && s.ledger.turn.drawn > drawn; askLooks(es, s)) {
    ({ drawn } = s.ledger.turn);
    happen(es, s, { what: "empties", who: null, n: 0, cause: { by: "rule", key: "empties" } });
  }
}
/** How many cards the look being asked shows. */
const SHOWN = "shown";

/** The cards kept on top of the deck lie at its front again, so a look shows the top as it lies and no more. */
function deckAsOne(es: EncSim): void {
  const { piles } = es.enc;
  if (piles.window.length === 0) return;
  for (const [i, card] of piles.window.entries()) es.log.emit({ e: "cardMoved", card, from: "window", to: "unseen", index: i });
  piles.unseen = [...piles.window, ...piles.unseen];
  piles.window = [];
}

/** She has answered: the card she took is on top of the deck, and those she left are the last of the spent pile. */
export function looked(es: EncSim, s: FallState): void {
  const l = s.looks.shift();
  const shown = s.flags[SHOWN] ?? 0;
  delete s.flags[SHOWN];
  const { piles } = es.enc;
  const [took] = piles.window;
  if (l === undefined || took === undefined) return;
  const left = shown > 1 ? piles.discard.slice(1 - shown) : [];
  oneThing(es, s, () => taken(es, s, l, took, left));
  moved(es, s);
}
function taken(es: EncSim, s: FallState, l: Look, took: CardUid, left: readonly CardUid[]): void {
  countTurn(s.ledger, "looks");
  toHandOrDiscard(es, took);
  // She was not asked, so she is told.
  if (s.flags[ENDED] === 1) tell(es, s, FALL_EV.back, 1, { who: { c: took }, cause: l.cause });
  if (!l.spend) {
    for (const uid of left) under(es, uid);
    return;
  }
  const by = l.cause.by === "follower" && l.cause.id !== undefined ? byId(s, l.cause.id) : null;
  if (l.grow !== null && by !== null) grow(es, s, by, l.grow * left.filter((u) => kindOf(es, u) === "follower").length, l.cause);
}
function under(es: EncSim, uid: CardUid): void {
  const { piles } = es.enc;
  const at = piles.discard.indexOf(uid);
  if (at < 0) return;
  piles.discard.splice(at, 1);
  piles.unseen.push(uid);
  es.log.emit({ e: "cardMoved", card: uid, from: "discard", to: "unseen", index: piles.unseen.length - 1 });
}

/** Every look that waits, answered by itself: the dearest card. Returns whether there was one. */
export function takeLooks(es: EncSim, s: FallState): boolean {
  if (s.looks.length === 0) return false;
  for (const l of s.looks.splice(0)) {
    deckAsOne(es);
    const { piles } = es.enc;
    const top: CardUid[] = [];
    while (top.length < l.n) {
      if (piles.unseen.length === 0) {
        if (top.length > 0) break;
        shuffleDiscardIntoDraw(es);
        if (piles.unseen.length === 0) break;
      }
      const uid = piles.unseen[0]!;
      toDiscard(es, uid);
      top.push(uid);
    }
    const took = dearest(es, top);
    if (took === null) {
      tell(es, s, FALL_EV.look, 0, { cause: l.cause });
      continue;
    }
    tell(es, s, FALL_EV.look, top.length, { cause: l.cause });
    taken(es, s, l, took as CardUid, top.filter((u) => u !== took));
  }
  return true;
}

/** The flag of a card that has come from home in this fight, by its number: it is at home again once the fight is over. */
const FROM_HOME = "fromhome ";
/** The cards she left at home that can still be sent for. */
export const homeOf = (es: EncSim, s: FallState): readonly number[] => fallRunOf(es.run).home.filter((uid) => s.flags[`${FROM_HOME}${uid}`] === undefined);
/** A card comes from home, to her hand or straight to the spent pile. */
export function comesFromHome(es: EncSim, s: FallState, uid: number, to: "hand" | "spent", cause: Cause): void {
  s.flags[`${FROM_HOME}${uid}`] = 1;
  moveCard(es, s, uid, to, cause);
}

// ---- which card ------------------------------------------------------------------------------------------------------------

export const kindOf = (es: EncSim, uid: number): CardKind | null => cardByUid(es, uid)?.data.kind ?? null;
/** A card's whole cost, as printed. */
export function costOf(es: EncSim, uid: number): number {
  const c = cardByUid(es, uid);
  if (c === null) return 0;
  const { cost } = faceAt(c.data, c.tier);
  return wholeCost(cost);
}
/** The dearest of these cards, of a kind where one is said; of two the same, the first. */
export function dearest(es: EncSim, of: readonly number[], kind?: CardKind): number | null {
  let best: number | null = null;
  let cost = -1;
  for (const uid of of) {
    if (kind !== undefined && kindOf(es, uid) !== kind) continue;
    const n = costOf(es, uid);
    if (n > cost) [best, cost] = [uid, n];
  }
  return best;
}
/** The card in her hand that costs most as it stands now, and of those alike the one held longest. Null for an empty hand. */
export function dearestNow(es: EncSim, s: FallState): number | null {
  let best: number | null = null;
  let cost = -1;
  for (const uid of handOf(es)) {
    const n = wholeCost(costNow(es, s, uid));
    if (n > cost) [best, cost] = [uid, n];
  }
  return best;
}
export const handOf = (es: EncSim): readonly number[] => es.enc.piles.hand.map((h) => h.uid as number);
/** The spent pile, the last to go there last. */
export function spentOf(es: EncSim, s: FallState): readonly number[] {
  const { discard, resolving } = es.enc.piles;
  return resolving !== null && lies(es, resolving, s) === "spent" ? [...discard, resolving] : discard;
}
