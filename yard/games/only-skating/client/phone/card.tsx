// A card on a phone that is drawn smaller or larger than a page's own.
// SmallCard: its words are drawn only where they stand in it whole; else, as in a phone's hand (../hand-slim.tsx), its
// picture, its cost with what else it takes, its name and what it gives, as icons. A tap brings it up large, whole.
// Regression (2026-12-22): the cart's Powerslide ended "empty the".

import { useState } from "react";
import type { CardProps } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { useTextFactor } from "../../../../packages/shell/src/ui/text-px.ts";

const idOf = (card: CardProps): string => `${card.face.title}|${card.face.text}|${card.w}|${card.h}`;

export function SmallCard(card: CardProps) {
  const id = idOf(card);
  const [cut, setCut] = useState<string | null>(null);
  if (cut !== id) return <Card {...card} onCut={() => setCut(id)} />;
  return (
    <span data-named="" style={{ display: "contents" }}>
      <Card inSight={card.w} marksIn={card.w} {...card} spine />
    </span>
  );
}

/**
 * The card up or under the finger, whole: it is what is being read. Where its words would stand under the least a phone's
 * are read at, which is TEXT's too, its picture gives up to half of its height for them, and all of it where that is not
 * enough; every other keeps its picture as the shell leaves it.
 */
export function RaisedCard(card: CardProps) {
  const least = Math.floor(PHONE.rules * useTextFactor()), id = `${idOf(card)}|${least}`;
  const [small, setSmall] = useState({ id, gives: 0 });
  const gives = small.id === id ? small.gives : 0;
  return <Card {...card} readAt={least} {...(gives === 0 ? {} : { textLeast: least, wordsFirst: gives > 1 })} onCut={gives > 1 ? undefined : () => setSmall({ id, gives: gives + 1 })} />;
}
