// A card on a phone that is drawn smaller than a page's own: its words are drawn only where they stand in it whole; else, as
// in a phone's hand (../hand-slim.tsx), its picture, its cost with what else it takes, its name and what it gives, as icons.
// A tap brings it up large, whole.
// Regression (2026-12-22): the cart's Powerslide ended "empty the".

import { useState } from "react";
import type { CardProps } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";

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
