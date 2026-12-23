// The card under the thumb, shown large and clear of it, with its whole rule. The arrow beside it turns it to what it
// would be upgraded, and back.

import { useState } from "react";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import type { HandCard } from "../table.tsx";
import { faceOf, upgradesOf } from "../table.tsx";
import { ReadCard } from "./face.tsx";

/** Round the arrow a tap does nothing: just past it lies the sea, where a tap plays the card. */
const MOAT = 16;

export function HeldCard({ card, live, rect, turns }: { readonly card: HandCard; readonly live: boolean; readonly rect: Rect; /** Where its arrow is pressed. */ readonly turns: Rect }) {
  const [up, setUp] = useState(false);
  const face = faceOf(card, -1);
  const better = upgradesOf(face)?.[0] ?? null;
  const tip = useTip({ title: up ? "As it is now" : "Upgraded", line: up ? "" : "What this card becomes." });
  return (
    <div data-held-card={card.uid} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "calc(var(--z-live) + 2)" as never }}>
      <div className="ph-held" style={at(rect)}>
        <ReadCard face={up && better !== null ? better : face} w={rect.w} h={rect.h} zone="peek" playable={live} over="foes" />
      </div>
      {better !== null && <div className="ph-moat" style={{ left: turns.x - MOAT, top: turns.y - MOAT, width: turns.w + 2 * MOAT, height: turns.h + 2 * MOAT }} />}
      {better !== null && (
        <button type="button" {...tip} data-control="see-upgrade" data-on={up ? "" : undefined} aria-label={up ? "As it is now" : "See it upgraded"} className="ph-bare ph-up" style={at(turns)} onClick={() => setUp(!up)}>
          <Glyph name="upgrade" size={20} />
        </button>
      )}
    </div>
  );
}
