// The coming cards of a fight that plays them face up (content CaseDef.faceUp: the Croupier's top card, the two the Other
// Mr. Sloane will play): cards on the table between the two of you, the next one nearest you. They are looked at, never
// played from here.

import { Card } from "../shared/ui/card/Card.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

/** A card's shape, and how tall one stands in the clear stage between you and them. */
const SHAPE = 0.72;
const TALL = { desk: 0.46, phone: 0.62 } as const;
const GAP = 8;

export function FaceUp(props: { readonly m: EncounterModel }) {
  const { m } = props;
  const cards = m.pv.window.slice(0, m.enc.faceUp ?? 0);
  if (cards.length === 0 || m.enc.pending?.choice === "scryPlace") return null;
  const mid = m.layout.midStage;
  const phone = m.layout.phone === true;
  // As tall as the stage lets them stand, and never wider together than the gap they lie in.
  const h = Math.min(mid.h * (phone ? TALL.phone : TALL.desk), m.layout.card.h, (mid.w - GAP * (cards.length - 1)) / cards.length / SHAPE);
  const w = h * SHAPE;
  const all = cards.length * w + (cards.length - 1) * GAP;
  const [x, y] = [mid.x + (mid.w - all) / 2, mid.y + (mid.h - h) * 0.5];
  return (
    <div data-region="face-up" role="group" aria-label="Your next cards, face up">
      {cards.map((uid, i) => {
        const face = m.faceOf(uid);
        return face === null ? null : (
          <div key={uid} data-face-up={i} style={at({ x: x + i * (w + GAP), y, w, h }, { zIndex: 1 })}>
            <Card face={face} act={m.act} w={w} h={h} tips typeWord={false} />
          </div>
        );
      })}
    </div>
  );
}
