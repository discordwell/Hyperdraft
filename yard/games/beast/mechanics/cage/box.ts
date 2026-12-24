// Cardboard Box's box, and Wait For It's (2026-12-22): a card in it is in no pile of his and is not used up, and comes back to his hand as
// his next turn starts, before the deal. Core keeps every card of a fight in one of its zones, so a boxed card lies in the
// exhausted pile and the cage's state names it (ops/turn.ts `TurnState.box`): the screens are told by the module's
// `standing`, and whatever counts the cards used up asks `usedUp`. A fight that ends with a card in the box ends as any
// fight does: the deck is whole.

import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { emitMech, faceOf, toExhausted, toHandOrDiscard } from "../../../../packages/core/src/index.ts";
import type { CageState } from "../types.ts";
import { CAGE } from "../types.ts";
import { ruleCtx } from "./data.ts";
import { holdsWholeDeck } from "./deals.ts";
import { cardSaid } from "./named.ts";
import { moreDealt } from "./ops/marks.ts";
import { cameToHand } from "./ops/volume.ts";

/** The cards in the box now. */
export const boxed = (es: EncSim): readonly CardUid[] => (es.enc.mech?.[CAGE] as unknown as CageState | undefined)?.fam?.turn?.box ?? [];

/** The cards the things on the board took from him (cage/foes `FoeState.holds`; 2026-12-22), kept as the box's are. */
export const taken = (es: EncSim): readonly CardUid[] => Object.values((es.enc.mech?.[CAGE] as unknown as CageState | undefined)?.foes ?? {}).flatMap((x) => (x.holds ?? []) as readonly CardUid[]);

/** The cards in no pile of his that are not used up: the box's and those taken. */
export const heldBack = (es: EncSim): readonly CardUid[] => [...boxed(es), ...taken(es)];

/** The cards used up this fight: core's exhausted pile, less those held back. */
export function usedUp(es: EncSim): readonly CardUid[] {
  const back = heldBack(es);
  return back.length === 0 ? es.enc.piles.exhausted : es.enc.piles.exhausted.filter((uid) => !back.includes(uid));
}

/** The cage's words that count the cards used up this fight. */
export const READS_USED: ReadonlySet<string> = new Set(["scareByUsed", "barsByUsed", "hypeByUsed", "scareLooseByUsed", "blockByUsed"]);

/** How many cards of his hand the choice the fight waits on may still use up; 0 while it waits on none. */
export function mayUse(es: EncSim): number {
  const choice = es.enc.pending?.choice;
  return choice?.choice === "exhaustFromHand" && choice.by === undefined ? Math.min(choice.remaining, es.enc.piles.hand.length) : 0;
}

/** A card of his hand goes in the box. */
export function putInBox(es: EncSim, box: CardUid[], uid: CardUid): void {
  box.push(uid);
  toExhausted(es, uid);
  const name = cardSaid(es, uid);
  emitMech(es, CAGE, "turn:boxed", 1, () => `${name} goes in the box until your next turn.`, { card: uid });
}

/** Every card left in his hand goes in the box, but one that stays there as the turn ends (core `pocket`). */
export function handToBox(es: EncSim, box: CardUid[]): void {
  for (const { uid } of leftOver(es)) putInBox(es, box, uid);
}

/** The cards of his hand the turn's end would take from it. */
const leftOver = (es: EncSim) => es.enc.piles.hand.filter((h) => faceOf(es.game, es.run, h.uid)?.keywords.includes("pocket") !== true);

/**
 * How many cards he starts his next turn with, were he to end this one now: the deal, as far as his piles go, and those
 * that come back beside it. Null while none would, or where his whole deck is his hand anyway (Enormous Trousers).
 */
export function nextHand(es: EncSim, s: CageState): number | null {
  const box = boxed(es).length;
  const back = s.fam?.turn?.back === true;
  if ((box === 0 && !back) || holdsWholeDeck(es.game)) return null;
  const { hand, window, unseen, discard } = es.enc.piles;
  const left = leftOver(es).length;
  const toDraw = window.length + unseen.length + discard.length + (back ? 0 : left);
  return hand.length - left + box + (back ? left : 0) + Math.min(es.game.content.tuning.draw + moreDealt(s), toDraw);
}

/** A card has come to his hand, drawn or given back: what it does only while he holds it starts anew (Hold It In). */
export function inHandAnew(es: EncSim, uid: CardUid): void {
  const s = es.enc.mech?.[CAGE] as unknown as CageState | undefined;
  if (s !== undefined) cameToHand(s, ruleCtx(es), uid, es.enc.piles.resolving);
}

/** The box is opened: its cards come back to his hand. */
export function outOfBox(es: EncSim, box: readonly CardUid[]): void {
  for (const uid of box) {
    toHandOrDiscard(es, uid);
    inHandAnew(es, uid);
    const name = cardSaid(es, uid);
    emitMech(es, CAGE, "turn:unboxed", 1, () => `${name} comes back out of the box.`, { card: uid });
  }
}
