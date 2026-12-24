// Choices of cards from the hand that pause an effect (V12 topdeck, V13
// exhaustFromHand). Like a scry (scry.ts), the operation moves the running
// stack into `enc.pending`; each `chooseCard` action takes one card, and the
// effect resumes when the choice is done.
//
// A module may ask for symbols off the case's steps in the same pause, one `chooseStep` each.
//
// The fan-out is one action per card in hand (at most 10), never a subset, so
// a search sees at most 10 children per decision.

import type { CardUid, EnemyUid, StepKey } from "../ids.ts";
import type { Action } from "../actions.ts";
import type { EncSim } from "../rules.ts";
import type { EncounterState, ModuleWord } from "../state.ts";
import { mechTakeChosen, mechTakeOff } from "../mechanic.ts";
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
 * (mechanic.ts `handChoice`), which moves it where the word says; it may stop early. `cards`: one of these only.
 */
export function beginModuleChoice(es: EncSim, by: ModuleWord, n: number, must = false, cards?: readonly CardUid[]): void {
  const remaining = Math.min(n, (cards ?? es.enc.piles.hand).length);
  if (remaining <= 0) return;
  pause(es, { choice: "exhaustFromHand", remaining, by, ...(must ? { must: true as const } : {}), ...(cards === undefined ? {} : { cards }) });
}

/** The same pause for symbols off the case: `steps` names a step once for each that can be taken off it, and it may stop at any time. */
export function beginStepChoice(es: EncSim, by: ModuleWord, steps: readonly StepKey[]): void {
  if (steps.length > 0) pause(es, { choice: "exhaustFromHand", remaining: steps.length, by, cards: [], steps });
}

/** The cards of the hand the open choice may take: all of them, unless it names its own. */
export function choosable(enc: EncounterState): readonly CardUid[] {
  const choice = enc.pending?.choice;
  if (choice === undefined || choice.choice === "scryPlace") return [];
  const of = choice.choice === "exhaustFromHand" ? choice.cards : undefined;
  return enc.piles.hand.map((h) => h.uid).filter((uid) => of === undefined || of.includes(uid));
}

/** The steps the open choice may take a symbol off, each once. */
export function choosableSteps(enc: EncounterState): readonly StepKey[] {
  const choice = enc.pending?.choice;
  return choice?.choice === "exhaustFromHand" ? [...new Set(choice.steps ?? [])] : [];
}

/** The legal answers: every card it may take (Junk included) or every step, and for an exhaust, `doneChoosing`. */
export function handChoiceOptions(enc: EncounterState): Action[] {
  const choice = enc.pending?.choice;
  if (choice === undefined || choice.choice === "scryPlace") return [];
  const out: Action[] = choosable(enc).map((card) => ({ t: "chooseCard", card }));
  for (const step of choosableSteps(enc)) out.push({ t: "chooseStep", step });
  if (choice.choice === "exhaustFromHand" && choice.must !== true) out.push({ t: "doneChoosing" });
  return out;
}

/**
 * Takes one card: on top of the draw pile, so the last one chosen is drawn
 * first (rule 89), Exhausted (rule 6), or handed to the module whose word
 * asked, with the step it was put `on` or the enemy it was given `to`. The choice ends when no choices or no cards are left.
 */
export function chooseCard(es: EncSim, uid: CardUid, on?: StepKey, to?: EnemyUid): void {
  const enc = es.enc;
  const pending = enc.pending;
  if (pending === null || pending.choice.choice === "scryPlace") throw new Error("chooseCard: no hand choice is pending");
  if (!choosable(enc).includes(uid)) throw new Error(`chooseCard: card ${uid} is not one to choose`);
  const choice = pending.choice;
  // What the module does with the card happens whole before the next is asked for, so nothing waits for an answer while it does.
  enc.pending = null;
  if (choice.choice === "topdeck") toDrawTop(es, uid);
  else if (choice.by !== undefined) mechTakeChosen(es, choice.by, uid, on, to);
  else toExhausted(es, uid);
  drive(es);
  const remaining = choice.remaining - 1;
  enc.pending = { choice: { ...choice, remaining }, stack: pending.stack };
  if (remaining > 0 && enc.outcome === null && choosable(enc).length > 0) return;
  resume(es);
}

/** Takes one symbol off a step, by the module whose word asked. With the last there is to take it still waits for `doneChoosing`: he sees what it comes to before it is thrown. */
export function chooseStep(es: EncSim, step: StepKey): void {
  const enc = es.enc;
  const pending = enc.pending;
  const choice = pending?.choice;
  if (pending == null || choice?.choice !== "exhaustFromHand" || choice.by === undefined || !choosableSteps(enc).includes(step)) throw new Error(`chooseStep: nothing to take off ${step}`);
  mechTakeOff(es, choice.by, step);
  const steps = [...choice.steps!];
  steps.splice(steps.indexOf(step), 1);
  enc.pending = { choice: { ...choice, steps, remaining: steps.length }, stack: pending.stack };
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
