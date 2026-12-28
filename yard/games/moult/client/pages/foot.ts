// The foot of a list that goes on below: the bar of penwork lies across there, and its leaf hangs from the middle and
// points down; at the end of the list it stands on the bar and points back up. The whole foot can be pressed. It is laid over the shell's own strip (packages/shell/src/ui/ScrollMore.tsx).

import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";
import { IVY } from "./entry.tsx";
import { url } from "./leather.ts";

const { fillet, initial } = MANNER.book;
const WIDE = 320, HIGH = 44, MID = WIDE / 2;

export function hangs(up = false): string {
  const half = `M6 8.5L${MID - 34} 7.5C${MID - 16} 7.4 ${MID - 1} 8 ${MID} 17`, both = `${half}M${WIDE - 6} 8.5L${MID + 34} 7.5C${MID + 16} 7.4 ${MID + 1} 8 ${MID} 17`;
  const cusps = [-1, 1].flatMap((to) => [44, 96].map((off) => `<path d="M${MID + to * off - 5} 9.5L${MID + to * off} 17L${MID + to * off + 5} 9.5Z" fill="${fillet.gold}" stroke="${INK.iron}" stroke-width="1.2" stroke-linejoin="round"/>`)).join("");
  return url(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDE}" height="${HIGH}" viewBox="0 0 ${WIDE} ${HIGH}"><g${up ? ` transform="translate(0 ${HIGH}) scale(1 -1)"` : ""}>${cusps}<g fill="none" stroke-linecap="round"><path d="${both}" stroke="${INK.iron}" stroke-width="5.6"/><path d="${both}" stroke="${initial.skill}" stroke-width="3"/></g><path d="${IVY}" transform="translate(${MID} 15) scale(1.2)" fill="${fillet.gold}" stroke="${INK.iron}" stroke-width="1.3" stroke-linejoin="round"/></g></svg>`);
}

export const FOOT_CSS = `
/* What goes on under it fades out there, and is not cut off as with a knife. */
[role="dialog"] > div:has(+ [data-scroll-more]:not([data-scroll-end])) { mask-image: linear-gradient(#000 calc(100% - 12px), transparent); }
[data-scroll-more] { background: none !important; border: none !important; }
[data-scroll-more] > button, [data-scroll-more] > button:is(:hover, :active) { width: min(${WIDE}px, 100%) !important; height: ${HIGH}px !important; border: none; border-radius: 0 !important; box-shadow: none; outline: none !important; background: ${hangs()} 50% 0 / ${WIDE}px ${HIGH}px no-repeat; transition: translate .12s ease-out; translate: none; }
[data-scroll-more] > button:hover { translate: 0 2px; } [data-scroll-more] > button:active { translate: 0 4px; }
[data-scroll-more] > button > svg { visibility: hidden; }
[data-scroll-more] > button[data-up], [data-scroll-more] > button[data-up]:is(:hover, :active) { background-image: ${hangs(true)}; } [data-scroll-more] > button[data-up]:hover { translate: 0 -2px; } [data-scroll-more] > button[data-up] > b { top: auto; bottom: 0; }
/* How many there are to come, where that is known. */
[data-scroll-more] { display: flex; justify-content: center; } [data-scroll-more] > button { position: relative; } [data-scroll-more] > button > b { position: absolute; left: calc(100% + 12px); top: 0; line-height: 18px; white-space: nowrap; font-family: var(--font-display); font-weight: 600; font-size: max(17px, calc(23 * var(--u, 0px))); color: ${INK.iron}; }
`;
