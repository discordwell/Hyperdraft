// A card as small as a phone's page draws it (the cart, a fix, the deck). Its words are drawn only where they stand in it
// whole; else what it gives, as icons, with "…" for the rest. A tap brings any of them up large, whole. A hand's cards are
// drawn by their spines (fight.tsx): name, cost, picture and icons.
// Regression (2026-12-22): the cart's Powerslide ended "empty the", and in the hand its whole face was "…".

import { useState } from "react";
import type { CardProps } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";

export function SmallCard(card: CardProps) {
  const id = `${card.face.title}|${card.face.text}|${card.w}|${card.h}`;
  const [cut, setCut] = useState<string | null>(null);
  if (cut !== id) return <Card {...card} onCut={() => setCut(id)} />;
  return (
    <span data-named="" style={{ display: "contents" }}>
      <Card inSight={card.w} marksIn={card.w} {...card} spine />
    </span>
  );
}
