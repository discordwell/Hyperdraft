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
.found-list { text-wrap: balance; list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 3px; font-family: ${HAND_FACE}; font-size: var(--fs-md); line-height: 1.2; }
.receipt .found-list { color: ${INK.pen}; }
.receipt .found-list [data-unanswered] { color: ${INK.pencil}; }
`;
