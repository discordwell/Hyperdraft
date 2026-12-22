// A card as small as a phone's page draws it (a hand, the cart, a fix, the deck). Its words are drawn only where they
// stand in it whole; else what it gives, as icons, with "…" for the rest. A tap brings any of them up large, whole.
// Regression (2026-12-22): the cart's Powerslide ended "empty the", and in the hand its whole face was "…".

import { useState } from "react";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import type { CardProps } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";

/** Whether icons say nothing of what a card does: a Style, or a card that only reads or changes the line. */
export const iconsSayNothing = (f: Pick<CardFace, "marks">): boolean => {
  const said = (f.marks ?? []).flat().flatMap((m) => (m.text === undefined ? [] : [m.text]));
  return said.length > 0 && said.every((t) => t === "…");
};

/**
 * `first`: what it is drawn as where both would do. A hand is read by its icons, and by words only on a card whose icons
 * say nothing; an offered card, met for the first time, by its words. `covered`: another card stands over a part of it,
 * so it has no room for words.
 */
export function SmallCard(props: CardProps & { readonly first: "icons" | "words"; readonly covered?: boolean }) {
  const { first, covered, ...card } = props;
  const id = `${card.face.title}|${card.face.text}|${card.w}|${card.h}`;
  const [cut, setCut] = useState<string | null>(null);
  const words = covered !== true && cut !== id && (first === "words" || iconsSayNothing(card.face));
  if (words) return <Card {...card} onCut={() => setCut(id)} />;
  return <Card inSight={card.w} marksIn={card.w} {...card} spine />;
}
