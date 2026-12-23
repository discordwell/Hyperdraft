// The deck, open over the page: every card she owns, attacks first, copies as one with their number.

import type { CardFaceView } from "../../../../packages/core/src/index.ts";
import { faceOf } from "../table.tsx";
import { Read, laidFor } from "./face.tsx";
import { wholeOf } from "./frame.ts";
import type { Props } from "./page.tsx";
import { onPhone, sized, unitOf } from "./page.tsx";
import { Spread } from "./spread.tsx";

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

export function Deck(props: Props) {
  const deck = (props.model.obs?.run.deck ?? []) as unknown as readonly Owned[];
  return <Cards cards={deck} box={props.box} zone="deck" />;
}

/** `room`: where the cards stand, a drawer over the whole page where it is not said. */
export function Cards(props: { readonly cards: readonly Owned[]; readonly box: Props["box"]; readonly zone: string; readonly room?: { readonly w: number; readonly h: number }; /** The smallest a card may stand. */ readonly least?: number }) {
  const { box, zone } = props;
  const u = unitOf(box);
  const phone = onPhone(box);
  const room = props.room ?? { w: box.size.w - (phone ? 32 : 112 * u), h: wholeOf(box).size.h - (phone ? 68 : 104) };
  return (
    <div style={sized(box)}>
      <Spread
        cards={pilesOf(props.cards)} keyOf={({ card }) => card.uid} zone={zone} room={room} gap={phone ? 12 : 26 * u} most={phone ? 0.86 : 1.2 * u} least={props.least ?? (phone ? 0.62 : 0.78 * u)}
        draw={({ card, n }, scale) => <><Read face={faceOf(card)} scale={scale} zone={zone} laid={laidFor(box)} />{n > 1 && <b className="m-many" aria-label={`${n} of them`}>×{n}</b>}</>}
      />
    </div>
  );
}
