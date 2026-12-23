// Where the Cinders lie that are in nobody's hand: the ash pan, a number of the ash's own (types.ts `AshState`), and every
// way in and out of it. The train plays with it through its port and nothing else.
//
// - `dropCinders`: thrown Cinders fall where the rule lands them (`AshTuning.lands`): into the pan; on top of the draw pile
//   as the next turn starts; or into the discard pile.
// - `tipPan`: the discard pile is about to be shuffled into the draw pile, and what is in the pan goes in with it. Core asks
//   only when there is a discard pile to shuffle, so with none the pan stays as it is.
// - `takeCinder`: one is taken out by what burns it, throws it away or plays it.
// - A Cinder in the pan is no card: it becomes one as it leaves, and is gone with the fight as every Cinder is.

import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { cardDef, createCard, emitMech, gainPlace, mechDraw, toDiscard, toDrawTop } from "../../../../packages/core/src/index.ts";
import { CINDER } from "../../content/keys.ts";
import type { AshState } from "../types.ts";
import { ASH } from "../types.ts";
import { ashTuning } from "./tuning.ts";

/**
 * The ash's public events:
 * - `dropped` (n): Cinders fall into the pan. `tipped` (n): the pan is emptied into the pile now being shuffled, told before
 *   its cards are made. `out` (card; n 1): one is taken out of the pan, and what becomes of it is told next. Quiet.
 * - `burned` (n the Cinders held): said at the turn's end before the health they cost.
 * - `thrown` (n) and `landed` (n): under the arms that land them on a pile, thrown, and on top of the draw pile.
 */
export type AshEvent = "dropped" | "tipped" | "out" | "burned" | "thrown" | "landed";

export const emitAsh = (es: EncSim, ev: AshEvent, n: number, card?: CardUid): void => emitMech(es, ASH, ev, n, undefined, card === undefined ? undefined : { card });

/** The ash's state in this fight, or null in a game without it. */
export const ashIn = (es: EncSim): AshState | null => (es.enc.mech?.[ASH] ?? null) as unknown as AshState | null;

/** The Cinders in the ash pan. */
export const panOf = (es: EncSim): number => ashIn(es)?.pan ?? 0;

/** A new Cinder, in no pile yet. */
export function newCinder(es: EncSim): CardUid {
  const uid = createCard(es.run, CINDER, 0, "encounter", gainPlace(es.state));
  es.log.emit({ e: "cardGained", card: uid, def: cardDef(es.game.content, CINDER).id, tier: 0, lifetime: "encounter" });
  return uid;
}

/** n thrown Cinders fall. */
export function dropCinders(es: EncSim, n: number): void {
  const s = ashIn(es);
  if (s === null || n <= 0 || es.enc.outcome !== null) return;
  const { lands } = ashTuning(es.game);
  s.thrown += n;
  if (lands === "pan") s.pan += n;
  if (lands === "top") s.owed += n;
  emitAsh(es, lands === "pan" ? "dropped" : "thrown", n);
  if (lands === "discard") for (let k = 0; k < n; k++) toDiscard(es, newCinder(es));
}

/** What is owed lands on top of the draw pile, before the turn's draw. */
export function landOwed(es: EncSim, s: AshState): void {
  const { owed } = s;
  s.owed = 0;
  if (owed <= 0 || es.enc.outcome !== null) return;
  for (let k = 0; k < owed; k++) toDrawTop(es, newCinder(es));
  emitAsh(es, "landed", owed);
}

/** The pan is emptied into the discard pile as that is shuffled. */
export function tipPan(es: EncSim, s: AshState): void {
  const { pan } = s;
  if (pan <= 0) return;
  s.pan = 0;
  emitAsh(es, "tipped", pan);
  for (let k = 0; k < pan; k++) toDiscard(es, newCinder(es));
}

/** A Cinder out of the pan: a card from now on, in no pile until its taker puts it in one. */
export function takeCinder(es: EncSim): CardUid {
  const s = ashIn(es);
  if (s === null || s.pan <= 0) throw new Error("a Cinder is taken from an empty ash pan");
  s.pan -= 1;
  const uid = newCinder(es);
  emitAsh(es, "out", 1, uid);
  return uid;
}

export const isCinder = (es: EncSim, uid: CardUid): boolean => es.run.deck[uid]?.card === CINDER;

/** How many cards the coming turn's draw takes past the end of the draw pile as things stand, off a shuffled discard pile: the hand goes there as the turn ends. 0 where it shuffles nothing. */
export function drawsPast(es: EncSim): number {
  const p = es.enc.piles;
  const past = mechDraw(es, es.game.content.tuning.draw) - (ashIn(es)?.owed ?? 0) - p.window.length - p.unseen.length;
  return p.discard.length + p.hand.length === 0 ? 0 : Math.max(0, past);
}

/**
 * The Cinders of the next hand, and those left in the pan then: what is owed, those on top of the draw pile as it lies, and,
 * where the draw shuffles, as many of those that go in as the cards it still takes hold on average.
 */
export function nextDraw(es: EncSim): { readonly cinders: number; readonly pan: number } {
  const p = es.enc.piles;
  const s = ashIn(es);
  const draw = mechDraw(es, es.game.content.tuning.draw);
  const owed = Math.min(draw, s?.owed ?? 0);
  const near = [...p.window, ...p.unseen].slice(0, Math.max(0, draw - owed)).filter((uid) => isCinder(es, uid)).length;
  const past = drawsPast(es);
  const pan = s?.pan ?? 0;
  if (past === 0) return { cinders: owed + near, pan };
  const goesIn = [...p.discard, ...p.hand.map((h) => h.uid)];
  const ash = pan + goesIn.filter((uid) => isCinder(es, uid)).length;
  return { cinders: owed + near + Math.round((Math.min(past, goesIn.length + pan) * ash) / (goesIn.length + pan)), pan: 0 };
}
