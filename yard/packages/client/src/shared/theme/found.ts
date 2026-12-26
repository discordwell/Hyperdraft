// What he found out, in the hand of his notebook (story/found.ts): the slip that comes out from under the case band
// (encounter/Found.tsx), and the lines on a receipt and in the casebook (run/FoundList.tsx).

import { HAND_FACE, INK } from "./hand.ts";

export const FOUND_CSS = `
/* A strip cut by hand from a page. */
.enc-found {
  position: absolute; box-sizing: border-box; display: flex; align-items: center; pointer-events: none;
  background: var(--paper); color: ${INK.pen}; font-family: ${HAND_FACE}; line-height: 1.12; text-wrap: balance;
  clip-path: polygon(0 1.5%, 100% 0, 99.2% 34%, 100% 68%, 99.4% 100%, 0 98.5%);
  transform-origin: 0 50%;
}
/* Regression (a reader with a phone, 2026-12-25): it lay on the clock and on the sign of who comes in, turn after turn. */
[data-back] > .enc-found { animation: enc-found-back 0.24s ease-in 6s forwards; }
@keyframes enc-found-back { to { translate: 0 -104%; } }
.found-list { text-wrap: balance; list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 3px; font-family: ${HAND_FACE}; font-size: var(--fs-md); line-height: 1.2; }
.receipt .found-list { color: ${INK.pen}; }
/* A line he has not looked at: a red stroke down the margin of the casebook, the red its tab's number is in. */
.found-list li[data-new="true"] { position: relative; }
.found-list li[data-new="true"]::before { content: ""; position: absolute; left: -10px; top: 0.15em; bottom: 0.1em; width: 4px; background: var(--mark); clip-path: polygon(20% 0, 100% 4%, 80% 100%, 0 95%); }
.casebook-pages { display: flex; flex-wrap: wrap; gap: 18px 36px; align-items: flex-start; padding-left: 12px; }
.casebook-pages > * { flex: 1 1 240px; min-width: 0; }
.receipt .found-list [data-unanswered] { color: ${INK.pencil}; }
`;
