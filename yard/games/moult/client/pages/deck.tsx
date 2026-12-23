// The deck, open over the page: every card she owns, attacks first, copies as one with their number.

import type { CardFaceView } from "../../../../packages/core/src/index.ts";
import { faceOf } from "../table.tsx";
import { Face } from "./face.tsx";
import type { Props } from "./page.tsx";
import { onPhone, sized, unitOf } from "./page.tsx";

const ORDER = ["attack", "skill", "habit", "junk"];
type Owned = CardFaceView & { readonly uid: number };

export function pilesOf(deck: readonly Owned[]): readonly { readonly card: Owned; readonly n: number }[] {
  const piles = new Map<string, { card: Owned; n: number }>();
  for (const card of deck) {
    const key = `${card.card} ${card.tier} ${card.cost} ${card.text}`;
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

export function Cards(props: { readonly cards: readonly Owned[]; readonly box: Props["box"]; readonly zone: string; readonly small?: boolean }) {
  const scale = onPhone(props.box) ? 0.72 : Math.max(0.7, (props.small === true ? 0.86 : 1.06) * unitOf(props.box));
  return (
    <div className="m-deck" data-zone={props.zone} style={sized(props.box)}>
      {pilesOf(props.cards).map(({ card, n }) => (
        <div key={card.uid} className="m-pile">
          <Face face={faceOf(card)} scale={scale} zone={props.zone} />
          {n > 1 && <b aria-label={`${n} of them`}>×{n}</b>}
        </div>
      ))}
    </div>
  );
}
