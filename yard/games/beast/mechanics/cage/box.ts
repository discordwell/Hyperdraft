// Wait For It's box (2026-12-22): a card in it is in no pile of his and is not used up, and comes back to his hand as
// his next turn starts, before the deal. Core keeps every card of a fight in one of its zones, so a boxed card lies in the
// exhausted pile and the cage's state names it (ops/turn.ts `TurnState.box`): the screens are told by the module's
// `standing`, and whatever counts the cards used up asks `usedUp`. A fight that ends with a card in the box ends as any
// fight does: the deck is whole.

import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { emitMech, handAtEndOfTurn, toExhausted, toHandOrDiscard } from "../../../../packages/core/src/index.ts";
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
export const READS_USED: ReadonlySet<string> = new Set(["scareByUsed", "barsByUsed", "scareLooseByUsed", "blockByUsed"]);

/** A card of his hand goes in the box. */
export function putInBox(es: EncSim, box: CardUid[], uid: CardUid): void {
  box.push(uid);
  toExhausted(es, uid);
  const name = cardSaid(es, uid);
  emitMech(es, CAGE, "turn:boxed", 1, () => `${name} goes in the box until your next turn.`, { card: uid });
}

/** Every card left in his hand goes in the box, but those that stay there as the turn ends: by their own words, or for a trophy. */
export function handToBox(es: EncSim, box: CardUid[]): void {
  for (const uid of leftOver(es)) putInBox(es, box, uid);
}

/** The cards of his hand the turn's end would take from it. */
const leftOver = (es: EncSim): readonly CardUid[] => handAtEndOfTurn(es).thrown;

/**
 * How many cards he starts his next turn with, were he to end this one now: the deal, as far as his piles go and his hand
 * holds, and those that come back or stay beside it. Null while none comes back, or where his whole deck is his hand anyway (Enormous Trousers).
 */
export function nextHand(es: EncSim, s: CageState): number | null {
  const box = boxed(es).length;
  const back = s.fam?.turn?.back === true;
  if ((box === 0 && !back) || holdsWholeDeck(es.game)) return null;
  const { hand, window, unseen, discard } = es.enc.piles;
  const left = leftOver(es).length;
  const toDraw = window.length + unseen.length + discard.length + (back ? 0 : left);
  return Math.min(es.game.content.economy.handCap, hand.length - left + box + (back ? left : 0) + Math.min(es.game.content.tuning.draw + moreDealt(s), toDraw));
}

/** How many of his next turn's `of` cards his hand has room for, beside the `stays` that stay in it or come back to it first. */
export type Cramped = { readonly stays: number; readonly draws: number; readonly of: number; readonly holds: number };

/** The same were he to end this turn now, told where not all of the deal has room (2026-12-28); null where it has, or where his whole deck is his hand anyway. */
export function crampedNext(es: EncSim, s: CageState): Cramped | null {
  if (holdsWholeDeck(es.game)) return null;
  const left = leftOver(es).length, holds = es.game.content.economy.handCap, of = es.game.content.tuning.draw + moreDealt(s);
  const stays = es.enc.piles.hand.length - left + boxed(es).length + (s.fam?.turn?.back === true ? left : 0);
  return holds - stays >= of ? null : { stays, draws: Math.max(0, holds - stays), of, holds };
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
