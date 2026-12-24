// What stops an enemy's move (core engine/answer.ts), as the screen asks about it: the slots in his row (AnswerSlot.tsx)
// and a card dragged to them (drag.ts) read the same view and press the same key. `ahead`: the move he shows for the turn
// after, which can be stopped as he shows it.

import type { AnswerView, CardUid } from "@yard/core";
import type { EncounterModel } from "./model.ts";

/** The legal key that gives enemy `uid` this card, or his gold (core step.ts `keyText`). */
export const answerKey = (uid: number, card: CardUid | null, ahead = false): string => `answer:e${uid}:${card ?? "gold"}${ahead ? ":ahead" : ""}`;

/** What stops the move this enemy means to make, shown or hidden, or null when nothing does, or when it will come to nothing by itself. */
export function answerFor(m: EncounterModel, uid: number, ahead = false): AnswerView | null {
  const e = m.enc.enemies.find((x) => x.uid === uid);
  if (ahead) return e?.answerAhead ?? null;
  const a = e?.answer ?? null;
  return a !== null && m.idle?.has(uid) === true && (a.symbol === null || a.does === undefined) ? null : a;
}

/** Whether this card answers this enemy now: it shows his symbol, and a pitch is left for it. */
export function answerTakes(m: EncounterModel, uid: number, card: CardUid, ahead = false): boolean {
  const a = answerFor(m, uid, ahead);
  return a !== null && a.open && a.cards.includes(card);
}

/**
 * Whether this card, brought to the man himself, is his answer: he waits for a symbol it shows, and it is not aimed at
 * anybody when it is played: a blow let go on him hits him, and answers him on his slot alone. One he takes in place of
 * gold, or where any card will do, goes in his slot and nowhere else.
 */
export function answersHim(m: EncounterModel, uid: number, card: CardUid, ahead = false): boolean {
  const a = answerFor(m, uid, ahead);
  return a !== null && a.symbol !== null && a.symbol !== "wild" && answerTakes(m, uid, card, ahead) && !aimed(m, card);
}

/** Whether what he is given keeps him from the move he means to make: a room's own deed may leave him to it (core `AnswerDoes.acts`). */
export function keepsHim(m: EncounterModel, uid: number, ahead = false): boolean {
  const a = answerFor(m, uid, ahead);
  return a === null || a.symbol === null || a.does?.acts !== true;
}

/** Whether this card is played on somebody. */
export const aimed = (m: EncounterModel, card: CardUid): boolean => m.playsOf(card).some((o) => o.target !== null);

/** Somebody a card stops by its own symbol, from what he does now or (`ahead`) from the move he shows for the next turn; `word`: what giving it to him is called where the room has a name for it, else STOP. */
export type Stops = { readonly uid: number; readonly ahead: boolean; readonly word: string };

/** Everybody this card would stop, for the press beside a raised one (PhoneHand.tsx). One who takes any card, or your dearest in place of gold, has his box alone. */
export const stopsOf = (m: EncounterModel, card: CardUid): Stops[] =>
  m.enc.enemies.flatMap((e) =>
    [false, true].flatMap((ahead) => {
      const a = answerFor(m, e.uid, ahead);
      return a !== null && a.symbol !== null && a.symbol !== "wild" && answerTakes(m, e.uid, card, ahead) ? [{ uid: e.uid, ahead, word: (a.does?.name ?? "Stop").toUpperCase() }] : [];
    }),
  );
