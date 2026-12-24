// A choice of cards from a list, one at a time: cards that lie elsewhere than in the hand (a pile, those used up), or
// that a card lays out for it alone. The third kind of choice beside the hand's (choose.ts) and the scry's (scry.ts),
// and answered by the hand's own actions, `chooseCard` and `doneChoosing`. The module whose word asks says what is on
// the list, what can be taken now and what becomes of a card taken (mechanic.ts `picks`; beast, 2026-12-24).
//
// A card whose word asks as it is played opens its page first: nothing of the play has happened until a card is taken,
// so leaving the page costs nothing and the card is still in the hand. The first card taken plays it.

import type { CardUid, EnemyUid } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import type { EncounterState, ListChoice, ModuleWord } from "../state.ts";
import type { ListedCard } from "../mechanic.ts";
import { mechFirstPick, mechLays, mechListed, mechTakeListed } from "../mechanic.ts";
import { playNow } from "./encounter.ts";
import { drive, pause } from "./interpreter.ts";

/** The open choice from a list, or null. */
export function listOpen(enc: EncounterState): ListChoice | null {
  const choice = enc.pending?.choice;
  return choice?.choice === "fromList" ? choice : null;
}

/** The cards the open list shows, in its order, each with why it cannot be taken now. */
export function listed(es: EncSim): readonly ListedCard[] {
  const choice = listOpen(es.enc);
  return choice === null ? [] : mechListed(es, choice);
}

const takeable = (es: EncSim, choice: ListChoice): readonly CardUid[] => mechListed(es, choice).flatMap((x) => (x.why === null ? [x.card] : []));

/** The cards of the open list that can be taken now. */
export function listTakes(es: EncSim): readonly CardUid[] {
  const choice = listOpen(es.enc);
  return choice === null ? [] : takeable(es, choice);
}

/** Whether leaving the open choice gives the card back unplayed. */
export const leavesUnplayed = (enc: EncounterState): boolean => listOpen(enc)?.play !== undefined;

/** Opens the page a card asks for before it is played; false for a card that asks for none, and where nothing could be taken from it: that card is played as any other. */
export function opensFirst(es: EncSim, card: CardUid, target: EnemyUid | null, how?: string): boolean {
  const first = mechFirstPick(es, card);
  if (first === null) return false;
  const { by, n } = first;
  const choice: ListChoice = { choice: "fromList", by, n, taken: 0, laid: mechLays(es, by, n), play: { card, target, ...(how === undefined ? {} : { how }) } };
  if (takeable(es, choice).length === 0) {
    unlay(es, choice.laid);
    return false;
  }
  pause(es, choice);
  return true;
}

/** A module's word asks for cards of a list, `n` as its card prints it. One taken before the card was played is the first; with nothing to take, nothing happens. */
export function beginPick(es: EncSim, by: ModuleWord, n: number): void {
  const first = es.picked;
  es.picked = undefined;
  const choice: ListChoice = { choice: "fromList", by, n, taken: 0, laid: first?.laid ?? mechLays(es, by, n) };
  if (first !== undefined && takeable(es, choice).includes(first.card)) takeOne(es, choice, first.card);
  else goOn(es, choice);
}

/** The list stays open while anything on it can still be taken. */
function goOn(es: EncSim, choice: ListChoice): void {
  if (es.enc.outcome === null && takeable(es, choice).length > 0) pause(es, choice);
  else unlay(es, choice.laid);
}

function takeOne(es: EncSim, choice: ListChoice, card: CardUid): void {
  mechTakeListed(es, choice, card);
  goOn(es, { ...choice, taken: choice.taken + 1, laid: choice.laid.filter((uid) => uid !== card) });
}

/** Cards laid out for the list alone go with it. */
function unlay(es: EncSim, laid: readonly CardUid[]): void {
  for (const uid of laid) delete es.run.deck[uid];
}

/** Takes one card of the open list, and with the first plays the card that waits for it. */
export function takeFromList(es: EncSim, card: CardUid): void {
  const { enc } = es;
  const choice = listOpen(enc);
  if (choice === null || !takeable(es, choice).includes(card)) throw new Error(`chooseCard: card ${card} is not one to take`);
  const { stack } = enc.pending!;
  enc.pending = null;
  // What waits under it goes on after it: where an effect played the card, the rest of that effect.
  es.stack.push(...stack);
  if (choice.play !== undefined) {
    es.picked = { card, laid: choice.laid };
    playNow(es, choice.play.card, choice.play.target, choice.play.how);
    // Its word never came: the fight ended first, or the play did something else.
    if (es.picked !== undefined) unlay(es, choice.laid);
    es.picked = undefined;
  } else takeOne(es, choice, card);
  drive(es);
}

/** Leaves the open list: the card that opened it is unplayed, or, once one was taken, its play goes on. */
export function leaveList(es: EncSim): void {
  const { enc } = es;
  const choice = listOpen(enc);
  if (choice === null) throw new Error("doneChoosing: no list is open");
  const { stack } = enc.pending!;
  enc.pending = null;
  unlay(es, choice.laid);
  es.stack.push(...stack);
  drive(es);
}
