// Cardboard Box's box (2026-12-22): a card in it is in no pile of his and is not used up, and comes back to his hand as
// his next turn starts, before the deal. Core keeps every card of a fight in one of its zones, so a boxed card lies in the
// exhausted pile and the cage's state names it (ops/turn.ts `TurnState.box`): the screens are told by the module's
// `standing`, and whatever counts the cards used up asks `usedUp`. A fight that ends with a card in the box ends as any
// fight does: the deck is whole.

import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { defOf, emitMech, toExhausted, toHandOrDiscard } from "../../../../packages/core/src/index.ts";
import type { CageState } from "../types.ts";
import { CAGE } from "../types.ts";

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

/** A card of his hand goes in the box. */
export function putInBox(es: EncSim, box: CardUid[], uid: CardUid): void {
  box.push(uid);
  toExhausted(es, uid);
  const { name } = defOf(es.game, es.run, uid);
  emitMech(es, CAGE, "turn:boxed", 1, () => `${name} goes in the box until your next turn.`, { card: uid });
}

/** The box is opened: its cards come back to his hand. */
export function outOfBox(es: EncSim, box: readonly CardUid[]): void {
  for (const uid of box) {
    toHandOrDiscard(es, uid);
    const { name } = defOf(es.game, es.run, uid);
    emitMech(es, CAGE, "turn:unboxed", 1, () => `${name} comes back out of the box.`, { card: uid });
  }
}
