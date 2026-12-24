// The card under the thumb, shown large and clear of it, with its whole rule. The arrow beside it turns it to what it
// would be upgraded, and back; the book beside that is the way to its page.

import { useState, useSyncExternalStore } from "react";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { cardPage, hasPage, pagesNow, subscribePages } from "../../../../packages/shell/src/wiki/pages.ts";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import type { HandCard } from "../table.tsx";
import { faceOf, upgradesOf } from "../table.tsx";
import { ReadCard } from "./face.tsx";

/** Round the arrow and the book a tap does nothing: just past it lies the sea, where a tap plays the card. */
const MOAT = 16;

export function HeldCard({ card, live, rect, turns, book }: { readonly card: HandCard; readonly live: boolean; readonly rect: Rect; /** Where its arrow is pressed, and the way to its page. */ readonly turns: Rect; readonly book: Rect }) {
  const [up, setUp] = useState(false);
  const face = faceOf(card, -1);
  const better = upgradesOf(face)?.[0] ?? null;
  const tip = useTip({ title: up ? "As it is now" : "Upgraded", line: up ? "" : "What this card becomes." });
  useSyncExternalStore(subscribePages, pagesNow, pagesNow);
  const page = cardPage(face), read = hasPage(page);
  const moat = read ? { ...turns, x: book.x, w: turns.x + turns.w - book.x } : turns;
  return (
    <div data-region="sheet" data-held-card={card.uid} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "calc(var(--z-live) + 2)" as never }}>
      <div className="ph-held" style={at(rect)}>
        <ReadCard face={up && better !== null ? better : face} w={rect.w} h={rect.h} zone="peek" playable={live} over="foes" />
      </div>
      {(better !== null || read) && <div className="ph-moat" style={{ left: moat.x - MOAT, top: moat.y - MOAT, width: moat.w + 2 * MOAT, height: moat.h + 2 * MOAT }} />}
      {read && (
        // Held on a phone, a card gave no way to its page (yardkit, 2026-12-23).
        <button type="button" data-control="card-page" data-wiki-link={page} aria-label={`${face.title}: its page`} className="ph-bare ph-up" style={at(book)} onClick={() => openWiki(page)}>
          <Glyph name="book" size={20} />
        </button>
      )}
      {better !== null && (
        <button type="button" {...tip} data-control="see-upgrade" data-region="peek" data-on={up ? "" : undefined} aria-label={up ? "As it is now" : "See it upgraded"} className="ph-bare ph-up" style={at(turns)} onClick={() => setUp(!up)}>
          <Glyph name="upgrade" size={20} />
        </button>
      )}
    </div>
  );
}
