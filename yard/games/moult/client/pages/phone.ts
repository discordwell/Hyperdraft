// The pages between fights on a phone held sideways, 844 by 390: the same parts, set closer. What a finger has to hit is
// 44 px at the least, the words are never under 13, and a page that is too long for it scrolls with its way on in sight.

import { INK } from "../skin.tsx";

const P = '[data-form="phone"]';

export const PHONE_CSS = `
${P} .m-head h1 { font-size: 24px; }
${P} .m-way.m-main { padding: 6px 20px 9px; }

${P} .m-rest > .m-head { left: 16px; top: 10px; }
${P} .m-doings { left: 16px; top: 66px; gap: 10px; }
${P} .m-doing, ${P} .m-doing:hover { width: 226px; height: 126px; padding: 10px 16px 12px; }
${P} .m-doing b { font-size: 34px; }
${P} .m-doing b:last-child { font-size: 25px; }
${P} .m-doing b svg { width: 32px; height: 32px; }

${P} .m-offer { padding: 10px 16px 8px; gap: 8px; }
${P} .m-top { align-items: center; justify-content: flex-start; gap: 16px; min-height: 44px; }
${P} .m-top .m-foot { margin-left: auto; }
${P} .m-offer > .m-foot { position: absolute; right: 16px; top: 10px; bottom: auto !important; min-height: 0; }
${P} .m-offer .m-foot .m-way { min-height: 44px; }
${P} .m-rewrite { flex-direction: row; gap: 26px; }
${P} .m-pair { gap: 12px; }
${P} .m-gilt { inset: -5px; padding: 4px; }
${P} .m-offer .m-things { gap: 14px; }
${P} .m-offer .m-things .m-tile { width: 240px; min-height: 200px; }
${P} .m-things[data-as="rows"] { gap: 6px; margin-top: 0; }
${P} .m-things[data-as="rows"] ~ .m-foot { left: auto; right: calc(100% - 456px); }
${P} .m-offer [data-as="rows"] .m-tile { grid-template-columns: 58px 1fr; column-gap: 12px; row-gap: 1px; width: 440px; min-height: 0; flex: 1; padding: 3px 10px 5px 10px; }
${P} [data-as="rows"] .m-tile > :first-child { width: 58px !important; height: 58px !important; align-self: center; }
${P} [data-as="rows"] .m-tile b { margin-top: 2px; font-size: 18px; }
${P} [data-as="rows"] .m-tile [data-words] { font-size: 15.5px; line-height: 1.16; }

${P} .m-event { display: grid; grid-template-columns: auto 1fr; grid-template-rows: auto auto; justify-items: start; align-content: start; padding: 10px 16px 12px; gap: 10px 14px; }
${P} .m-event .m-head { grid-column: 1 / 3; width: 560px; padding: 2px 0 0; gap: 6px; }
${P} .m-event .m-head h1 { font-size: 22px; }
${P} .m-event [data-region="choices"] { gap: 10px; width: 560px; }
${P} .m-choice, ${P} .m-choice:hover { max-width: 275px; min-height: 0; padding: 9px 12px 11px; gap: 8px; }
${P} .m-terms { gap: 6px; padding-top: 7px; }
${P} .m-term { grid-template-columns: 22px 1fr; gap: 7px; }
${P} .m-term > svg { width: 20px; height: 20px; }
${P} .m-term[data-of="thing"] { grid-template-columns: 34px 1fr; }
${P} .m-term[data-of="thing"] [data-words] { font-size: 1em; }
${P} .m-term[data-of="thing"] > :first-child { width: 34px !important; height: 34px !important; }
${P} .m-event > .m-foot { position: fixed; right: calc(var(--f-right) + 14px); bottom: 8px; min-height: 0; }
${P} .m-event .m-foot .m-way { min-height: 44px; }
${P} .m-done { grid-column: 1 / 3; width: 560px; padding: 8px 16px 12px; gap: 9px 14px; }
${P} .m-done > b { font-size: 18px; padding-bottom: 6px; }
${P} .m-did { gap: 4px; font-size: 15px; }
${P} .m-did > b { font-size: 34px; gap: 8px; }
${P} .m-did[data-of="waits"] { max-width: 160px; gap: 8px; }
${P} .m-did:is([data-of="cards"], [data-of="card"]) { flex-direction: row; align-items: center; gap: 14px; }
${P} .m-did:is([data-of="cards"], [data-of="card"]) .m-did-says { max-width: 96px; }
${P} .m-did[data-of="waits"] svg { width: 26px; height: 26px; }
${P} .m-did[data-of="thing"] { max-width: 300px; }
${P} .m-did-faces { gap: 8px 16px; }
${P} .m-did-better { gap: 7px; }

${P} .m-end-side { left: 14px; top: 7px; height: calc(var(--high) - 7px); gap: 4px; } ${P} .m-end-side > .m-end-deck { flex: 0 1 auto; min-height: 44px; overflow: hidden; }
${P} .m-end-by { margin-bottom: 4px !important; } ${P} .m-sum { line-height: 1.24; } ${P} .m-end-how h1 { line-height: 1.06; }
${P} .m-where { margin-top: 6px; }
${P} .m-end .m-end-rules { top: -7px; padding: 5px 9px 20px; font-size: 16px; } ${P} .m-end nav { gap: 8px; flex-wrap: nowrap; } ${P} .m-end nav .m-way, ${P} .m-end nav .m-way.m-main { min-height: 44px; font-size: 16px; padding: 4px 9px 7px; }
/* On one line: those alike lie over one another like leaves, and the last of them says what they cost. */
${P} .m-initials.m-initials { gap: 1px; min-height: 44px; flex-wrap: nowrap; } ${P} .m-initials > * { flex: none; } ${P} .m-initials > i { margin-right: 2px; } ${P} .m-initials > i[data-same] { flex: 0 1 6px; width: auto; min-width: 1px; margin-right: 0; font-size: 0 !important; }
${P} .m-initials.m-initials i { font-size: 14px; } ${P} .m-end-deck .m-kept { margin-top: 0; flex-wrap: nowrap; } ${P} .m-end-deck .m-kept .m-thing { flex: 0 1 28px; min-width: 12px; height: 28px; }
${P} .m-run { left: 14px; right: 14px; bottom: 5px; }

[data-region="drawer-deck"][data-sheet], [data-region="drawer-relics"][data-sheet], [data-region="drawer-draw"][data-sheet], [data-region="drawer-discard"][data-sheet] { padding: 8px 14px 0 !important; }
[data-region^="drawer-"]:has(.m-map${P}) { padding: 0 !important; }
[data-region^="drawer-"]:has(.m-map${P}) > .row:first-child { padding-left: 16px; }
`;
