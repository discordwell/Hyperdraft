// The deck a run was won with, as the pictures of its cards side by side: a card he has twice is twice as wide. What a card
// says is under the pointer.

import type { CardView } from "@yard/core";
import { Art } from "../../shared/ui/Art.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { Plus } from "../../shared/ui/card/Name.tsx";
import { byName, cardName, pictureWords } from "../../shared/ui/card/words.ts";
import { Many } from "../CardRoom.tsx";

/** The deck, one of each card and tier, by kind and name. */
export function grouped(deck: readonly CardView[]): { readonly card: CardView; readonly n: number }[] {
  const out = new Map<string, { card: CardView; n: number }>();
  for (const c of deck) {
    const k = `${c.card}${c.tier}`;
    const g = out.get(k);
    if (g === undefined) out.set(k, { card: c, n: 1 });
    else g.n++;
  }
  return [...out.values()].sort((a, b) => (a.card.type < b.card.type ? -1 : a.card.type > b.card.type ? 1 : byName(a.card, b.card)));
}

/** A picture on the row (style.ts `.end-cards`): on a phone never narrower than it is high, for a finger, so that a large deck takes two rows. */
const PICTURE = { size: 84, gap: 3 } as const;

/** How much higher than one row the deck lies on a phone, in a row `w` wide. */
export function deckOver(deck: readonly CardView[], w: number): number {
  const rows = Math.ceil(grouped(deck).length / Math.floor((w + PICTURE.gap) / (PICTURE.size + PICTURE.gap)));
  return Math.max(0, rows - 1) * (PICTURE.size + PICTURE.gap);
}

function Card(props: { readonly card: CardView; readonly n: number; readonly act: number }) {
  const { card, n } = props;
  const tip = useTip(pictureWords(card));
  const name = cardName(card);
  return (
    <li {...tip} data-card={card.card} data-n={n} aria-label={n > 1 ? `${name}, ${n}` : name} style={{ flexGrow: n, maxWidth: 120 * n }}>
      <Art assetKey={`card/${card.card}`} act={props.act} within={{ w: 120, h: 84 }} />
      <Plus face={card} corner />
      <Many n={n} />
    </li>
  );
}

export function CardRow(props: { readonly deck: readonly CardView[]; readonly act: number }) {
  return (
    <ul className="end-cards" data-region="over-deck" aria-label={`Your deck, ${props.deck.length} cards`}>
      {grouped(props.deck).map((g) => (
        <Card key={`${g.card.card}${g.card.tier}`} card={g.card} n={g.n} act={props.act} />
      ))}
    </ul>
  );
}
