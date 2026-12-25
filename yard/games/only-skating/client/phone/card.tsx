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
 * are read at, which is TEXT's too, its picture gives the height they need, all of it if need be; every other keeps its
 * picture as the shell leaves it.
 */
export function RaisedCard(card: CardProps) {
  const least = Math.floor(PHONE.rules * useTextFactor()), id = `${idOf(card)}|${least}`;
  const [small, setSmall] = useState<string | null>(null);
  return <Card {...card} {...(small === id ? { textLeast: least, wordsFirst: true } : { readAt: least, onCut: () => setSmall(id) })} />;
}
