// Mothlight in the wiki every game has (packages/shell/src/wiki/frame/): its night, its paper and its lamplight. What is
// chosen is lit, as everywhere in the game. It comes with the wiki and not before it (index.tsx).

import type { WikiFrame } from "../../../packages/shell/src/game.ts";
import { INK } from "./skin/ink.ts";

/** The night as a page to read on: lighter than the sea by night behind it, and a little darker where the sections stand. */
const BOOK = { leaf: "#0e2138", deep: "#081729", raise: "#1c3a57", line: "#39607d", quiet: "#b9cad6", worn: "#dfd5bd" } as const;

const CSS = `
.wk {
  --w-leaf: ${BOOK.leaf}; --w-deep: ${BOOK.deep}; --w-raise: ${BOOK.raise}; --w-line: ${BOOK.line}; --w-ink: ${INK.paper}; --w-ink-2: ${BOOK.quiet};
  --w-paper: ${INK.card}; --w-paper-2: ${BOOK.worn}; --w-paper-ink: ${INK.ink}; --w-hot: ${INK.lamp}; --w-hot-ink: ${INK.ink};
  --w-bad: #ff929d; --w-badge: #b53b4c; --w-badge-ink: ${INK.paper}; --w-link: #ffe2a6; --w-veil: ${INK.night}; --w-veil-o: .8;
  --w-common: ${INK.mist}; --w-starter: ${INK.mist}; --w-uncommon: #58a6dc; --w-rare: ${INK.lamp}; --w-boss: ${INK.violet}; --w-special: ${INK.mist};
  --w-head-case: none; --w-head-space: 0; --w-head-line: 1.08; --w-r: 9px;
}
/* The foes stand in the sea of their act, and some of them before its moon: their names keep the night round them. */
.wk-act > .wk-ground { opacity: .66; }
.wk-act .wk-foe b { text-shadow: 0 0 2px ${INK.night}, 0 0 5px ${INK.night}, 0 0 9px ${INK.night}, 0 1px 3px ${INK.night}; }
/* The sections' names in the narrow rail of a phone: in the wide letters "How to play" was cut at both its ends. */
[data-form="phone"].wk-root .wk-tab b { font-family: var(--w-body); font-weight: 700; }
`;

export const DRESS: WikiFrame = { css: CSS };
