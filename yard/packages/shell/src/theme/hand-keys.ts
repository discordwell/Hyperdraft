// Each card of the hand shows the number key that picks it (ui/hand-keys.ts; the owner, 2026-12-22), only while a key was
// the last thing pressed (app/input.ts), small, and never on a phone. The numbers are counters over the hand's cards, in
// every skin's stylesheet (theme/css.ts), so no game's hand draws them; a hand's eleventh card has no key and shows none.

import { INPUT_ATTR } from "../app/input.ts";

/** The number keys, in the order of the cards they pick. */
export const HAND_KEYS = "1234567890";

/** The cards of the hand on the page, never the ghost a drag carries. */
export const HAND_CARDS = '[data-zone="hand"] [data-card-zone="hand"][data-card-uid]';

/** The number stands at the card's foot on the left, the part of it a fan leaves in sight. */
export const HAND_KEYS_CSS = `@counter-style yard-hand-none { system: cyclic; symbols: ""; suffix: ""; }
@counter-style yard-hand-key { system: fixed; symbols: ${[...HAND_KEYS].map((k) => `" ${k} "`).join(" ")}; suffix: ""; fallback: yard-hand-none; }
[data-zone="hand"] { counter-reset: yard-hand; }
${HAND_CARDS} { counter-increment: yard-hand; }
:root[${INPUT_ATTR}="keys"] [data-region="app"]:not([data-form="phone"]) ${HAND_CARDS}::after {
  content: counter(yard-hand, yard-hand-key); position: absolute; left: 5px; bottom: 5px; z-index: 2; white-space: pre; pointer-events: none;
  font-family: var(--font-display); font-size: 12px; line-height: 16px; letter-spacing: 0; background: var(--ink); color: var(--paper); border-radius: 3px;
}`;
