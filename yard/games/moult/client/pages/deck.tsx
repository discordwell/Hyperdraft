// The cards she owns, told apart: attacks first, copies as one with their number.

import type { CardFaceView } from "../../../../packages/core/src/index.ts";
import { OFFER } from "../../mechanics/beasts/loy.ts";

const ORDER = ["attack", "skill", "habit", "junk"];
export type Owned = CardFaceView & { readonly uid: number };

export const likeness = (c: CardFaceView): string => `${c.card} ${c.tier} ${c.cost} ${c.text}`;
/** The control that lays a card at a rest beside what it becomes. */
export const seeBetter = (uid: number): string => `better:${uid}`;
/** The card whose place in the piles this one shares: the first like it. */
export const pileOf = (deck: readonly CardFaceView[], uid: number): number => {
  const uidOf = (c: CardFaceView): number => (c as Owned).uid;
  const c = deck.find((x) => uidOf(x) === uid);
  return c === undefined ? uid : uidOf(deck.find((x) => likeness(x) === likeness(c))!);
};

/** The cards that are hers beyond this fight: not what a foe has put among them, nor what Loy holds out to her. */
export const ownOf = <C extends CardFaceView & { readonly foes?: boolean }>(deck: readonly C[]): readonly C[] => deck.filter((c) => c.foes !== true && (c.card as string) !== OFFER);
export function pilesOf(deck: readonly Owned[]): readonly { readonly card: Owned; readonly n: number }[] {
  const piles = new Map<string, { card: Owned; n: number }>();
  for (const card of deck) {
    const key = likeness(card);
    const pile = piles.get(key);
    if (pile === undefined) piles.set(key, { card, n: 1 });
    else pile.n++;
  }
  return [...piles.values()].sort((a, b) => ORDER.indexOf(a.card.type) - ORDER.indexOf(b.card.type) || (a.card.cost ?? 9) - (b.card.cost ?? 9) || a.card.name.localeCompare(b.card.name) || a.card.tier - b.card.tier);
}
