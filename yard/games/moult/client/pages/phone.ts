// The pages between fights on a phone held sideways, 844 by 390: the same parts, set closer. What a finger has to hit is
// 44 px at the least, the words are never under 13, and a page that is too long for it scrolls with its way on in sight.

import { KEEP_WIDE, grownOnPhone } from "./grown.ts";
import { INK } from "../skin.tsx";

const P = '[data-form="phone"]';

export const PHONE_CSS = `
${P} .m-head h1 { font-size: 24px; }
${P} .m-way.m-main { padding: 6px 20px 9px; }

${P} .m-rest > .m-head { left: 16px; top: 10px; }

${P} .m-offer { padding: 10px 16px 8px; gap: 8px; }
${P} .m-top { align-items: center; justify-content: flex-start; gap: 16px; min-height: 44px; }
${P} .m-top .m-foot { margin-left: auto; }
${P} .m-offer > .m-foot { position: absolute; right: 16px; top: 10px; bottom: auto !important; min-height: 0; }
${P} .m-offer .m-foot .m-way { min-height: 44px; }

${P} .m-event { display: grid; grid-template-columns: auto 1fr; grid-template-rows: auto auto; justify-items: start; align-content: start; padding: 10px 16px 12px var(--words-x); gap: 10px 14px; }
${P} .m-event .m-head { grid-column: 1 / 3; width: var(--words); padding: 2px 0 0; gap: 6px; }
${P} .m-event .m-head h1 { font-size: 22px; }
${P} .m-event > .m-foot { position: fixed; right: calc(var(--f-right) + 14px); bottom: 8px; min-height: 0; }
${P} .m-event .m-foot .m-way { min-height: 44px; } ${P} .m-event[data-leave="under"] > .m-foot { position: static; grid-column: 1 / 3; margin: -6px 0 0 -16px; }

${P} .m-end-side { left: 14px; top: 7px; height: calc(var(--high) - 7px); gap: 4px; } ${P} .m-end-side > .m-end-deck { flex: 0 1 auto; min-height: 44px; overflow: hidden; }
/* On a low page her relics stand beside her cards: whoever lies first along the foot stood over the ways on (2026-12-24). Where the cards leave them no room they have the next line to themselves: beside 33 cards thirteen of them stood in five rows, and the first and the last were cut away (2026-12-28). */
${P} .m-end-side[data-low] > .m-end-deck { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 10px; } ${P} .m-end-side[data-low] .m-initials.m-initials { flex: 0 1 auto; width: auto; min-width: 0; } ${P} .m-end-side[data-low] .m-kept.m-kept { flex: 1 1 min(170px, calc(26px * var(--n))); min-width: 0; flex-wrap: wrap; gap: 1px 4px; } ${P} .m-end-side[data-low] .m-kept .m-thing.m-thing { flex: none; width: 22px; height: 22px; }
${P} .m-end-by { margin-bottom: 4px !important; } ${P} .m-sum { line-height: 1.24; } ${P} .m-end-how h1 { line-height: 1.06; }
${P} .m-end-how .m-where { margin-top: 6px; font-size: ${grownOnPhone("15px")}; } ${P} .m-sum { font-size: ${grownOnPhone("15px")}; }
/* There is no room for them larger on a low one. */
${P} .m-end-side[data-low] :is(.m-where, .m-sum) { font-size: 15px; }
${P} .m-end-top { --way: 16px; --way-pad: 5px 9px 20px; top: -7px; align-items: flex-start; } ${P} .m-end .m-end-rules { padding: var(--way-pad); } ${P} .m-end-top > [data-control="undo"] { min-width: 84px; min-height: 34px; margin-top: 2px; } ${P} .m-end nav { gap: 8px; flex-wrap: nowrap; } ${P} .m-end nav .m-way, ${P} .m-end nav .m-way.m-main { min-height: 44px; font-size: 16px; padding: 4px 9px 7px; }
/* A window this narrow is drawn a little smaller than it is laid (packages/shell/src/layout/screens.ts), and a finger is not. */
@media (max-width: 760px) { ${P} .m-end nav .m-way.m-way.m-way { min-height: 48px; min-width: 48px; } }
/* On one line: those alike lie over one another like leaves, and the last of them says what they cost. */
${P} .m-initials.m-initials { gap: 1px; min-height: 44px; flex-wrap: nowrap; } ${P} .m-initials > * { flex: none; } ${P} .m-initials > i { margin-right: 2px; } ${P} .m-initials > i[data-same] { flex: 0 1 6px; width: auto; min-width: 1px; margin-right: 0; font-size: 0 !important; }
${P} .m-initials.m-initials i { font-size: 14px; } ${P} .m-end-deck .m-kept { margin-top: 0; flex-wrap: nowrap; } ${P} .m-end-deck .m-kept .m-thing { flex: 0 1 28px; min-width: 12px; height: 28px; }
${P} .m-end-side[data-asked] .m-where { display: none; } ${P} .m-why { font-size: ${grownOnPhone("16px")}; gap: 4px; padding-top: 6px; line-height: 1.25; } ${P} .m-why > .m-way { min-height: 44px; }
${P} .m-run { left: 14px; right: ${14 + KEEP_WIDE}px; bottom: 5px; } ${P} .m-end-keep { --way: 16px; --way-pad: 14px 9px 16px; --keep-box: auto 9px 0 auto; position: absolute; z-index: 4; right: 5px; bottom: 5px; }

[data-region="drawer-deck"][data-sheet], [data-region="drawer-relics"][data-sheet], [data-region="drawer-draw"][data-sheet], [data-region="drawer-discard"][data-sheet] { padding: 8px 14px 0 !important; }
[data-region^="drawer-"]:has(.m-map${P}) { padding: 0 !important; }
[data-region^="drawer-"]:has(.m-map${P}) > .row:first-child { padding-left: 16px; }
`;
