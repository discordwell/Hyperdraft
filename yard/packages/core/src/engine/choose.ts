// Choices of cards from the hand that pause an effect (V12 topdeck, V13
// exhaustFromHand). Like a scry (scry.ts), the operation moves the running
// stack into `enc.pending`; each `chooseCard` action takes one card, and the
// effect resumes when the choice is done.
//
// The fan-out is one action per card in hand (at most 10), never a subset, so
// a search sees at most 10 children per decision.

import type { CardUid } from "../ids.ts";
import type { Action } from "../actions.ts";
import type { EncSim } from "../rules.ts";
import type { EncounterState, ModuleWord } from "../state.ts";
import { mechTakeChosen } from "../mechanic.ts";
import { drive, pause } from "./interpreter.ts";
import { toDrawTop, toExhausted } from "./zones.ts";

export type HandChoice = "topdeck" | "exhaustFromHand";

/**
 * Pauses for `n` choices from the hand: a topdeck takes min(n, hand) cards
 * (all of them if the hand holds fewer); an exhaust takes up to that many and
 * may stop early. With an empty hand, or n of 0 or less, nothing happens.
 */
export function beginHandChoice(es: EncSim, choice: HandChoice, n: number): void {
  const remaining = Math.min(n, es.enc.piles.hand.length);
  if (remaining <= 0) return;
  pause(es, { choice, remaining });
}

/**
 * The exhaust's pause asked by a module's word: up to n cards of the hand, each handed to the module as it is chosen
 * (mechanic.ts `handChoice`), which moves it where the word says; it may stop early.
 */
export function beginModuleChoice(es: EncSim, by: ModuleWord, n: number, must = false): void {
  const remaining = Math.min(n, es.enc.piles.hand.length);
  if (remaining <= 0) return;
  pause(es, { choice: "exhaustFromHand", remaining, by, ...(must ? { must: true as const } : {}) });
}

/** The legal answers: every card in hand (Junk included), and for an exhaust, `doneChoosing`. */
export function handChoiceOptions(enc: EncounterState): Action[] {
  const choice = enc.pending?.choice;
  if (choice === undefined || choice.choice === "scryPlace") return [];
  const out: Action[] = enc.piles.hand.map((h) => ({ t: "chooseCard", card: h.uid }));
  if (choice.choice === "exhaustFromHand" && choice.must !== true) out.push({ t: "doneChoosing" });
  return out;
}

/**
 * Takes one card: on top of the draw pile, so the last one chosen is drawn
 * first (rule 89), Exhausted (rule 6), or handed to the module whose word
 * asked. The choice ends when no choices or no cards are left.
 */
export function chooseCard(es: EncSim, uid: CardUid): void {
  const enc = es.enc;
  const pending = enc.pending;
  if (pending === null || pending.choice.choice === "scryPlace") throw new Error("chooseCard: no hand choice is pending");
  if (!enc.piles.hand.some((h) => h.uid === uid)) throw new Error(`chooseCard: card ${uid} is not in the hand`);
  const choice = pending.choice;
  if (choice.choice === "topdeck") toDrawTop(es, uid);
  else if (choice.by !== undefined) mechTakeChosen(es, choice.by, uid);
  else toExhausted(es, uid);
  const remaining = choice.remaining - 1;
  if (remaining > 0 && enc.piles.hand.length > 0) {
    enc.pending = { choice: { ...choice, remaining }, stack: pending.stack };
    return;
  }
  resume(es);
}

/** V13: "up to N": Exhaust no more. */
export function doneChoosing(es: EncSim): void {
  const pending = es.enc.pending;
  if (pending?.choice.choice !== "exhaustFromHand" || pending.choice.must === true) throw new Error("doneChoosing: no exhaust choice is pending");
  resume(es);
}

function resume(es: EncSim): void {
  const pending = es.enc.pending;
  if (pending === null) throw new Error("resume: nothing is pending");
  es.enc.pending = null;
  es.stack.push(...pending.stack);
  drive(es);
}
