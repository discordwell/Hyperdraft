// Scry and the window (rules 85-90). Unit: drink, scry and pairs (U4).
//
// The window is a prefix of the draw pile (state.ts Piles), so rule 87's
// stacking needs no bookkeeping: a later scry reveals the next unseen card and
// may put it anywhere among the cards an earlier scry left in the window.

import type { CardUid } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import type { EncounterState } from "../state.ts";
import { drive, pause } from "./interpreter.ts";
import { fireHook, staticTotal } from "./triggers.ts";

/**
 * Rule 86 plus scryBonus statics: reveals the next unseen card and pauses
 * with a `scryPlace` choice (interpreter.pause), `remaining` counting the
 * cards still to reveal after it. With no unseen card it reveals nothing and
 * never shuffles, and still counts as a scry (rule 90).
 */
export function beginScry(es: EncSim, n: number): void {
  const total = n + staticTotal(es, "scryBonus");
  if (total <= 0) return;
  const card = revealNext(es);
  // Rule 90 (teeth, 2026-12-07: two players expected Dead to Rights' Grit from a scry that found the pile empty): a scry
  // that reveals no card still counts for "whenever you scry". The scry branch owns rules 85 to 90; carry this across.
  if (card === null) {
    fireHook(es, { on: "scried" });
    return;
  }
  pause(es, { choice: "scryPlace", card, remaining: remainingAfter(es.enc, total - 1) });
}

/**
 * Answers the pending scry: the revealed card goes to window index `at`
 * (0 = front, up to window length) or the discard pile. Then reveals the next
 * card, or clears `pending`, fires `scried` (V24: the scry revealed a card and
 * has placed its last one) ahead of the restored stack, and drives it.
 */
export function placeScried(es: EncSim, at: number | "discard"): void {
  const enc = es.enc;
  const pending = enc.pending;
  if (pending === null || pending.choice.choice !== "scryPlace") throw new Error("placeScried: no scry is pending");
  const piles = enc.piles;
  const { card, remaining } = pending.choice;
  if (at === "discard") {
    piles.discard.push(card);
    es.log.emit({ e: "cardMoved", card, from: "revealed", to: "discard", index: piles.discard.length - 1 });
  } else {
    if (!Number.isSafeInteger(at) || at < 0 || at > piles.window.length) {
      throw new Error(`placeScried: index ${at} is outside the window (0..${piles.window.length})`);
    }
    piles.window.splice(at, 0, card);
    es.log.emit({ e: "cardMoved", card, from: "revealed", to: "window", index: at });
  }
  const next = remaining > 0 ? revealNext(es) : null;
  if (next !== null) {
    enc.pending = { choice: { choice: "scryPlace", card: next, remaining: remainingAfter(enc, remaining - 1) }, stack: pending.stack };
    return;
  }
  enc.pending = null;
  es.stack.push(...pending.stack);
  fireHook(es, { on: "scried" });
  drive(es);
}

/** The card a pending scry is placing, or null when no scry is pending. */
export function scriedCard(enc: EncounterState): CardUid | null {
  const choice = enc.pending?.choice;
  return choice?.choice === "scryPlace" ? choice.card : null;
}

/** The legal answers to a pending scry: 0..window.length, then "discard". */
export function scryOptions(enc: EncounterState): (number | "discard")[] {
  if (enc.pending?.choice.choice !== "scryPlace") return [];
  const options: (number | "discard")[] = [];
  for (let i = 0; i <= enc.piles.window.length; i++) options.push(i);
  options.push("discard");
  return options;
}

/** Takes the next unseen card out of the draw pile as the revealed card, or null when none is left (rule 90). */
function revealNext(es: EncSim): CardUid | null {
  const card = es.enc.piles.unseen.shift();
  if (card === undefined) return null;
  es.enc.scried++;
  es.log.emit({ e: "cardMoved", card, from: "unseen", to: "revealed", index: 0 });
  return card;
}

/** Rule 90: no more cards are left to reveal than the unseen pile holds. */
function remainingAfter(enc: EncounterState, wanted: number): number {
  return Math.max(0, Math.min(wanted, enc.piles.unseen.length));
}
