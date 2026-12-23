// What stops an enemy's move (core engine/answer.ts), as the screen asks about it: the slot in his row (AnswerSlot.tsx)
// and a card dragged to it (drag.ts) read the same view and press the same key.

import type { AnswerView, CardUid } from "@yard/core";
import type { EncounterModel } from "./model.ts";

/** The legal key that gives enemy `uid` this card, or his gold (core step.ts `keyText`). */
export const answerKey = (uid: number, card: CardUid | null): string => `answer:e${uid}:${card ?? "gold"}`;

/** What stops the move this enemy means to make, shown or hidden, or null when nothing does, or when it will come to nothing by itself. */
export function answerFor(m: EncounterModel, uid: number): AnswerView | null {
  const a = m.enc.enemies.find((x) => x.uid === uid)?.answer ?? null;
  return a !== null && m.idle?.has(uid) === true && (a.symbol === null || a.does === undefined) ? null : a;
}

/** Whether this card answers this enemy now: it shows his symbol, and a pitch is left for it. */
export function answerTakes(m: EncounterModel, uid: number, card: CardUid): boolean {
  const a = answerFor(m, uid);
  return a !== null && a.open && a.cards.includes(card);
}

/**
 * Whether this card, brought to the man himself, is his answer: he waits for a symbol it shows, and it is not aimed at
 * anybody when it is played. One he takes in place of gold, or where any card will do, goes in his slot and nowhere else.
 */
export function answersHim(m: EncounterModel, uid: number, card: CardUid): boolean {
  const a = answerFor(m, uid);
  return a !== null && a.symbol !== null && a.symbol !== "wild" && answerTakes(m, uid, card) && m.playsOf(card).every((o) => o.target === null);
}
