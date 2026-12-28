// The Cinders of a fight: how they come, and what the next hand will hold of them. A Cinder is a card like any other from
// the moment it is made, so where it lies is its pile.
//
// - `dropCinders`: what a Highball, a carriage or a foe makes goes straight into the discard pile.
// - `cindersLying`: those there now. With the hand's they are "the Cinders you have" (train/family/load.ts).
// - `clearCinders`: a foe has burst, and all of those are gone.

import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { cardDef, createCard, emitMech, gainPlace, mechDraw, toDiscard, toExhausted } from "../../../../packages/core/src/index.ts";
import { CINDER } from "../../content/keys.ts";
import type { AshState } from "../types.ts";
import { ASH } from "../types.ts";

/**
 * The ash's public events:
 * - `dropped` (n): new Cinders go into the discard pile, told before the cards are made.
 * - `out` (card; n 1): one of the discard pile is about to burn, told before it goes. Quiet.
 * - `gone` (n): the discard pile's Cinders are gone from the fight, told before they go.
 * - `burned` (n the Cinders held): said at the turn's end before the health they cost.
 */
export type AshEvent = "dropped" | "out" | "gone" | "burned";

export const emitAsh = (es: EncSim, ev: AshEvent, n: number, card?: CardUid): void => emitMech(es, ASH, ev, n, undefined, card === undefined ? undefined : { card });

/** The ash's state in this fight, or null in a game without it. */
export const ashIn = (es: EncSim): AshState | null => (es.enc.mech?.[ASH] ?? null) as unknown as AshState | null;

export const isCinder = (es: EncSim, uid: CardUid): boolean => es.run.deck[uid]?.card === CINDER;

/** The Cinders in the discard pile, the last to come at the end. */
export const cindersLying = (es: EncSim): readonly CardUid[] => es.enc.piles.discard.filter((uid) => isCinder(es, uid));

/** A new Cinder, in no pile yet. */
function newCinder(es: EncSim): CardUid {
  const uid = createCard(es.run, CINDER, 0, "encounter", gainPlace(es.state));
  es.log.emit({ e: "cardGained", card: uid, def: cardDef(es.game.content, CINDER).id, tier: 0, lifetime: "encounter" });
  return uid;
}

/** 26 December 2026, the owner: "it should put the coals created into your discard pile". */
export function dropCinders(es: EncSim, n: number): void {
  const s = ashIn(es);
  if (s === null || n <= 0 || es.enc.outcome !== null) return;
  s.thrown += n;
  emitAsh(es, "dropped", n);
  for (let k = 0; k < n; k++) toDiscard(es, newCinder(es));
}

/** A Cinder burns, wherever it lies. */
export function burnUp(es: EncSim, uid: CardUid): void {
  if (es.enc.piles.discard.includes(uid)) emitAsh(es, "out", 1, uid);
  toExhausted(es, uid);
}

/** The discard pile's Cinders are gone, with nothing that hears one burn. */
export function clearCinders(es: EncSim): void {
  const lie = cindersLying(es);
  if (lie.length === 0) return;
  emitAsh(es, "gone", lie.length);
  for (const uid of lie) toExhausted(es, uid);
}

/**
 * The share of the Cinders in the discard pile and deep in the draw pile that are ever drawn: most fights end
 * first, or a card uses them up. Counted, never fitted to a win rate: of the 652 a greedy player dropped in twelve runs
 * on Hard, 172 were drawn.
 */
export const DRAWN_SHARE = 0.25;

/** How many cards the coming turn's draw takes past the end of the draw pile as things stand, off a shuffled discard pile: the hand goes there as the turn ends. 0 where it shuffles nothing. */
function drawsPast(es: EncSim): number {
  const p = es.enc.piles;
  const past = mechDraw(es, es.game.content.tuning.draw) - p.window.length - p.unseen.length;
  return p.discard.length + p.hand.length === 0 ? 0 : Math.max(0, past);
}

/**
 * The Cinders of the next hand, those further off, and whether its draw shuffles, so that none lies in the discard pile
 * then: those on top of the draw pile as it lies, and, where the draw shuffles, as many of those that go in as the cards it
 * still takes hold on average.
 */
export function nextDraw(es: EncSim): { readonly cinders: number; readonly far: number; readonly shuffles: boolean } {
  const p = es.enc.piles;
  const among = (uids: readonly CardUid[]): number => uids.filter((uid) => isCinder(es, uid)).length;
  const [pile, goesIn] = [[...p.window, ...p.unseen], [...p.discard, ...p.hand.map((h) => h.uid)]];
  const all = among(pile) + among(goesIn);
  const past = drawsPast(es);
  const near = among(pile.slice(0, mechDraw(es, es.game.content.tuning.draw)));
  const cinders = past === 0 ? near : near + Math.round((Math.min(past, goesIn.length) * among(goesIn)) / goesIn.length);
  return { cinders, far: Math.max(0, all - cinders), shuffles: past > 0 };
}
