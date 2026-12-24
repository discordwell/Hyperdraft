// Scry and the window (rules 85-90). Unit: drink, scry and pairs (U4).
//
// The window is a prefix of the draw pile (state.ts Piles). A scry reveals all
// its cards at once and pauses with them (interpreter.pause); its one answer is
// the window as it is to be, made of the window and the cards revealed, and
// every card of those left out is discarded. So a second scry shows the first
// one's cards again with its own, and can reorder or discard any of them
// (rule 87).
//
// 2026-12-06, BRIEF 5.12 (the owner): "When I scry it should pop out and then I
// see all the cards at once. I don't have to click through them one by one. And
// remember that it's stacking." and "when my draw pile is too small, scrying
// should force a shuffle." Rules 86, 87 and 90 say how. A scry orders the
// window with what it reveals, so it shows the window even when it reveals
// nothing (scry look, defect 5, 2026-12-06: such a scry did nothing at all).

import type { CardUid } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import type { EncounterState } from "../state.ts";
import { runScried, runShuffled } from "../mechanic.ts";
import { drive, pause } from "./interpreter.ts";
import { fireHook, staticTotal } from "./triggers.ts";
import { shuffleDiscardIntoDraw, turnUp } from "./zones.ts";

/**
 * Rule 86 plus scryBonus statics: reveals the next N unseen cards at once and
 * pauses with a `scryPlace` choice holding them and the window (`take`: the choice takes one, Choice). Rule 90: when
 * the unseen cards run out first, the discard pile is shuffled in below them
 * (once: this scry's own discards wait for its answer) and the reveal goes
 * on; with nothing left anywhere it reveals what there was. A scry that
 * reveals nothing still shows the window; with no window either, it shows
 * nothing and still counts as a scry (fires `scried`).
 */
export function beginScry(es: EncSim, n: number, take?: 1): void {
  const total = n + staticTotal(es, "scryBonus");
  if (total <= 0) return;
  const piles = es.enc.piles;
  const revealed: CardUid[] = [];
  let shuffledAt: number | null = null;
  while (revealed.length < total) {
    if (piles.unseen.length === 0) {
      if (piles.discard.length === 0 || shuffledAt !== null) break;
      shuffleDiscardIntoDraw(es);
      // Ask T3-played-out: a discard pile of only the cards played this turn shuffles nothing.
      if (piles.unseen.length === 0) break;
      shuffledAt = revealed.length;
    }
    const card = piles.unseen.shift()!;
    revealed.push(card);
    es.enc.scried++;
    es.log.emit({ e: "cardMoved", card, from: "unseen", to: "revealed", index: revealed.length - 1 });
  }
  // Rule 90 (teeth, 2026-12-07, carried to the one-panel scry at the join: two players expected Dead to Rights' Grit
  // from a scry that found the pile empty): a scry with nothing to show still counts for "whenever you scry".
  if (revealed.length === 0 && piles.window.length === 0) {
    runScried(es);
    fireHook(es, { on: "scried" });
    return;
  }
  pause(es, { choice: "scryPlace", revealed, shuffledAt, ...(take === undefined ? {} : { take }) });
}

/**
 * Answers the pending scry: `window` becomes the window, front first, and each
 * card the scry showed that it leaves out goes to the discard pile, in the
 * order shown. Then clears `pending`, fires `scried` (V24) ahead of the
 * restored stack, and drives it. Throws on an answer scryAnswerProblem refuses.
 */
export function placeScried(es: EncSim, window: readonly CardUid[]): void {
  const enc = es.enc;
  const pending = enc.pending;
  if (pending === null || pending.choice.choice !== "scryPlace") throw new Error("placeScried: no scry is pending");
  const problem = scryAnswerProblem(enc, window);
  if (problem !== null) throw new Error(`placeScried: ${problem}`);
  const piles = enc.piles;
  const revealed = pending.choice.revealed;
  const from = (card: CardUid) => (revealed.includes(card) ? "revealed" : "window");
  const kept = new Set(window);
  for (const card of scryShown(enc)) {
    if (kept.has(card)) continue;
    piles.discard.push(card);
    es.log.emit({ e: "cardMoved", card, from: from(card), to: "discard", index: piles.discard.length - 1 });
  }
  // Each card that is not already at its place moves there, front first, so the events fold into the window answered.
  const folded = piles.window.filter((u) => kept.has(u));
  window.forEach((card, i) => {
    if (folded[i] === card) return;
    const was = folded.indexOf(card);
    if (was >= 0) folded.splice(was, 1);
    folded.splice(i, 0, card);
    es.log.emit({ e: "cardMoved", card, from: from(card), to: "window", index: i });
  });
  piles.window = [...window];
  turnUp(es);
  enc.pending = null;
  es.stack.push(...pending.stack);
  runScried(es);
  fireHook(es, { on: "scried" });
  if (pending.choice.shuffledAt !== null) runShuffled(es);
  drive(es);
}

/**
 * The cards a pending scry shows, in their default places: the window first,
 * in its order, then the cards revealed, in the order revealed, which is where
 * they lie in the draw pile, so answering with them unchanged changes nothing.
 * Empty when no scry is pending.
 */
export function scryShown(enc: EncounterState): CardUid[] {
  const choice = enc.pending?.choice;
  return choice?.choice === "scryPlace" ? [...enc.piles.window, ...choice.revealed] : [];
}

/** Why `window` cannot answer the pending scry, or null when it can: only cards the scry shows, each at most once. */
export function scryAnswerProblem(enc: EncounterState, window: readonly CardUid[]): string | null {
  if (enc.pending?.choice.choice !== "scryPlace") return "no scry is pending";
  if (enc.pending.choice.take === 1 && window.length !== 1) return "this look takes one card";
  const shown = new Set(scryShown(enc));
  const named = new Set<CardUid>();
  for (const uid of window) {
    if (!shown.has(uid)) return `card ${uid} is not among the cards the scry shows`;
    if (named.has(uid)) return `card ${uid} is named twice`;
    named.add(uid);
  }
  return null;
}

/**
 * The answers legalActions lists for a pending scry, a few of the many legal
 * ones: the cards as shown (scryShown), then each card discarded alone, then
 * each card but the front moved to the front. `step` takes any other answer
 * scryAnswerProblem allows. Empty when no scry is pending.
 */
export function scryMenu(enc: EncounterState): CardUid[][] {
  const shown = scryShown(enc);
  if (shown.length === 0) return [];
  // A scry that takes one (Choice `take`): each card shown is an answer alone, the card she takes.
  if (enc.pending?.choice.choice === "scryPlace" && enc.pending.choice.take === 1) return shown.map((card) => [card]);
  const out: CardUid[][] = [shown];
  for (const card of shown) out.push(shown.filter((u) => u !== card));
  for (const card of shown.slice(1)) out.push([card, ...shown.filter((u) => u !== card)]);
  const seen = new Set<string>();
  return out.filter((w) => {
    const k = w.join(",");
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
