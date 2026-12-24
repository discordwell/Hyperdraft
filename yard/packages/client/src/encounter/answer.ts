// What stops an enemy's move (core engine/answer.ts), as the screen asks about it: the slots in his row (AnswerSlot.tsx)
// and a card dragged to them (drag.ts) read the same view and press the same key. `ahead`: the move he shows for the turn
// after, which can be stopped as he shows it.

import type { AnswerView, BribeView, CardUid } from "@yard/core";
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
 * Whether this card, brought to the man himself, is his answer: his box takes it, for the symbol it shows or because any
 * card will do, and it is not played on him there: a blow let go on him hits him, and answers him in his box alone. One
 * he takes in place of gold goes in the box and nowhere else, for he keeps it for good. Regression (2026-12-24, Five
 * Chairs played by hand): a rye let go on a man under a towel was drunk, and only the small box over him took it.
 */
export function answersHim(m: EncounterModel, uid: number, card: CardUid, ahead = false): boolean {
  const a = answerFor(m, uid, ahead);
  return a !== null && a.symbol !== null && answerTakes(m, uid, card, ahead) && !m.playsOf(card).some((o) => o.target === uid);
}

/** What any card spent on him does, with Every Man Has His Price in play: null once his times are used up, for one just in, for Hesitate, and where he does nothing anyway. */
export function bribeFor(m: EncounterModel, uid: number): BribeView | null {
  const e = m.enc.enemies.find((x) => x.uid === uid);
  return e === undefined || m.idle?.has(uid) === true || (e.intent === null && e.intentHidden !== true) ? null : (e.bribe ?? null);
}

/** Whether this card can be spent on him so now. One that shows what he asks for himself goes in his own box, and costs none of his times. */
export function bribeTakes(m: EncounterModel, uid: number, card: CardUid): boolean {
  const b = bribeFor(m, uid);
  return b !== null && b.open && b.cards.includes(card);
}

/** Whether what he is given keeps him from the move he means to make: a room's own deed may leave him to it (core `AnswerDoes.acts`), and a bribe never does. */
export function keepsHim(m: EncounterModel, uid: number, ahead: boolean, card: CardUid): boolean {
  if (!ahead && bribeTakes(m, uid, card)) return true;
  const a = answerFor(m, uid, ahead);
  return a === null || a.symbol === null || a.does?.acts !== true;
}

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
