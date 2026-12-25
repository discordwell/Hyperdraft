// Which card of a look at the draw pile is drawn first (the shell's ui/Sort.tsx: "Keep or discard"), asked for so, 2026-12-24:
// by the picture and without a sentence. The draw pile's own sign hangs on the first card of the row that is kept. The row's
// order is the panel's, so every card there wears the sign and the page's sheet shows that one; none while a card is lifted.

import { SORT } from "../../../packages/shell/src/ui/sort.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { PALETTE } from "./skin/palette.ts";

/** The kept cards wait on the pile for the next hand (cage.put-back): what a card still draws this turn comes from under them. */
export const DRAWN_FIRST = { title: "Drawn first", line: "Your next hand starts with this card." } as const;

export const FIRST_DRAWN_CSS = `[data-drawn-first] { display: none; } [data-region="${SORT.region}"] .row:not(:has([${SORT.placeAttr}])) > .col:nth-child(1 of :not(:has([${SORT.outAttr}]))):not(:only-child) [data-drawn-first] { display: block; }`;

/** The sign on the card's upper edge: as tall as the room between the page's line above it and the card's name, on the smallest phone too. A finger has 8 px more round it. */
const SIGN = { w: 30, h: 20, over: 10, round: 8 } as const;

export function DrawnFirst() {
  const tip = useTip(DRAWN_FIRST, { focusable: false });
  return (
    <span {...tip} data-drawn-first="" role="img" aria-label={DRAWN_FIRST.title} style={{ position: "absolute", left: 0, top: -SIGN.over - SIGN.round, zIndex: 2, padding: SIGN.round }}>
      <span style={{ display: "grid", placeItems: "center", width: SIGN.w, height: SIGN.h, borderRadius: 5, background: PALETTE.ink, color: PALETTE.paper }}>
        <Glyph name="draw" size={17} />
      </span>
    </span>
  );
}
