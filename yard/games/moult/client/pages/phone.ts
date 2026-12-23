// The pages between fights on a phone held sideways, 844 by 390: the same parts, set closer. What a finger has to hit is
// 44 px at the least, the words are never under 13, and a page that is too long for it scrolls with its way on in sight.

import { INK } from "../skin.tsx";

const P = '[data-form="phone"]';

export const PHONE_CSS = `
${P} .m-head h1 { font-size: 24px; }
${P} .m-strip { gap: 8px; }
${P} .m-waits { gap: 4px; }
${P} .m-owed { gap: 3px; padding: 0 5px 5px; }
${P} .m-owed svg { width: 18px; height: 18px; }
${P} .m-owed b + svg { display: none; }
${P} .m-owed b { font-size: 16px; }
${P} .m-owed i { left: 5px; right: 5px; gap: 2px; }
${P} .m-owed s { width: 5px; }

${P} .m-shop { display: flex; flex-direction: column; }
${P} .m-shop > .m-head { display: none; }
/* The rules of all ten side by side: the row under this one is cut by the shelf's foot, so it is seen that there is more. */
${P} .m-wares { flex: 1; min-height: 0; padding: 8px 14px; box-sizing: border-box; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; }
.m-shelves { display: grid; grid-template: repeat(2, minmax(66px, 1fr) auto auto auto) / repeat(5, minmax(0, 1fr)); gap: 0 8px; min-height: 484px; }
.m-ware { display: grid; grid-row: span 4; grid-template-rows: subgrid; justify-items: center; align-items: center; min-width: 0; min-height: 0; padding: 5px 5px 6px; background: none; color: ${INK.iron}; border: 1.5px solid ${INK.iron}; border-radius: 0; box-shadow: none; }
.m-ware:nth-child(n + 6) { margin-top: 8px; }
.m-ware:active:not(:disabled) { translate: none; box-shadow: none; }
.m-ware:disabled { opacity: 1; border-color: ${INK.line}; } .m-ware:disabled > :not(.m-price) { visibility: hidden; }
.m-ware-pic { place-self: stretch; contain: size; }
/* The window is lower than the picture, and her head is at the top of nearly every one. */
.m-ware-pic > [data-art^="card/"] { object-position: 50% 6%; }
.m-ware[data-kind] .m-ware-pic { outline: 1.5px solid ${INK.iron}; }
.m-ware-name { display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 36px; font-size: 16px; line-height: 1; }
.m-ware-name i { flex: none; display: grid; place-items: center; width: 21px; height: 21px; background: var(--kind); color: ${INK.flake}; font-family: var(--font-display); font-style: normal; font-weight: 600; }
.m-ware-name b { font-family: var(--font-display); font-weight: 600; text-wrap: balance; }
.m-ware-says { font-size: 15px; line-height: 1.14; align-self: start; text-align: center; text-wrap: pretty; padding-bottom: 4px; }
${P} .m-ware .m-price { font-size: 18px; } .m-ware .m-price svg { width: 19px; height: 19px; }
.m-large { position: absolute; z-index: 3; inset: 0; border-top: 1.5px solid ${INK.line}; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 22px; padding: 8px 22px 8px 16px; box-sizing: border-box; }
.m-large-thing.m-large-thing { position: relative; --in: 14px; } .m-large-thing > [data-art] { inset: 0; margin: auto; }
.m-large-says { align-self: stretch; display: flex; flex-direction: column; justify-content: center; gap: 10px; min-width: 0; overflow-y: auto; }
.m-large-says h2 { font-size: 27px; line-height: 1.05; } .m-large-says p { font-size: 21px; line-height: 1.25; }
.m-large-says .m-means { margin: 0; font-size: 17px; }
.m-large-buys { display: flex; flex-direction: column; align-items: stretch; gap: 12px; min-width: 130px; }
${P} .m-large-buys .m-price { justify-content: center; font-size: 28px; }
${P} .m-large-buys .m-way { min-height: 48px; font-size: 20px; text-align: center; }
${P} .m-shop .m-price { font-size: 19px; }
${P} .m-counter { position: static; width: auto; align-items: center; padding: 5px 14px; background: ${INK.chalk}; border-top: 1.5px solid ${INK.line}; }
${P} .m-counter > button:first-child { min-height: 44px; padding: 4px 14px; box-shadow: none; }
${P} .m-remove { gap: 10px; }
${P} .m-remove > svg { width: 24px; height: 24px; }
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
${P} .m-offer .m-deal { padding: 2px 6px 6px; }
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
${P} .m-event > .m-foot { position: fixed; right: 14px; bottom: 8px; min-height: 0; }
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

${P} .m-end-side { left: 14px; top: 8px; bottom: 8px; width: 412px; gap: 6px; }
${P} .m-end-how { column-gap: 14px; }
${P} .m-end-how h1 { font-size: 30px; }
${P} .m-where { margin-top: 0; }
${P} .m-numbers > div { padding: 3px 8px 5px; }
${P} .m-numbers b { font-size: 24px; }
${P} .m-numbers span { white-space: normal; line-height: 1.05; display: block; }
${P} .m-numbers [data-blow] { column-gap: 8px; }
${P} .m-numbers:has([data-blow]:nth-child(5)) { flex-wrap: nowrap; } ${P} .m-numbers:has([data-blow]:nth-child(5)) > :not([data-blow]) { flex: none; }
${P} .m-numbers [data-blow]:nth-child(5) { flex: 1 1 0; padding: 3px 0 5px 8px; border-top: none; border-left: 1.5px solid ${INK.line}; }
${P} .m-numbers [data-blow] b { font-size: 34px; }
${P} .m-numbers small { display: none; }
${P} .m-end nav { gap: 8px; }
${P} .m-end nav .m-way, ${P} .m-end nav .m-way.m-main { min-height: 44px; font-size: 16px; padding: 4px 10px 7px; }
${P} .m-end-side > .m-end-deck { gap: 2px 14px; }
${P} .m-end-deck h2 { font-size: 20px; line-height: 26px; }
${P} .m-end-deck ul { column-gap: 14px; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 36px; }
${P} .m-end-deck li { gap: 7px; white-space: normal; line-height: 1.02; } ${P} .m-end-deck li [data-art] { aspect-ratio: 1 !important; } ${P} .m-end-deck .m-kept .m-thing { width: 28px; height: 28px; }

[data-region="drawer-deck"][data-sheet], [data-region="drawer-relics"][data-sheet], [data-region="drawer-draw"][data-sheet], [data-region="drawer-discard"][data-sheet] { padding: 8px 14px 0 !important; }
[data-region^="drawer-"]:has(.m-map${P}) { padding: 0 !important; }
[data-region^="drawer-"]:has(.m-map${P}) > .row:first-child { padding-left: 16px; }
`;
