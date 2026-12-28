// How the title (title.tsx) is laid: the hook, Continue where a run is saved, the three there are to start, and in one small
// row what else there is.

import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";

const { initial, fillet } = MANNER.book, P = '[data-form="phone"].m-front', u = (n: number): string => `calc(${n} * var(--u))`;
export const TITLE_CSS = `
.m-side { position: absolute; z-index: 2; left: ${u(96)}; top: ${u(336)}; width: ${u(738)}; display: flex; flex-direction: column; align-items: flex-start; }
.m-hook { max-width: ${u(650)}; font-size: max(15px, ${u(26)}); line-height: 1.32; text-wrap: pretty; }
.m-side nav { display: flex; flex-direction: column; align-items: flex-start; align-self: stretch; margin-top: ${u(26)}; }
.m-side nav > .m-main { min-width: ${u(400)}; margin-bottom: ${u(12)}; padding: ${u(11)} ${u(28)} ${u(14)}; font-size: max(24px, ${u(50)}); }
.m-side nav > .m-main > small { display: block; margin-top: ${u(6)}; font-family: var(--font-body); font-weight: 500; font-size: max(15px, ${u(24)}); line-height: 1.1; }
.m-starts { position: relative; display: grid; grid-template-columns: max-content 1fr; column-gap: ${u(20)}; align-self: stretch; row-gap: ${u(8)}; }
.m-side nav[data-saved] { margin-top: ${u(20)}; } .m-side nav[data-saved] > .m-starts { row-gap: 0; } .m-side nav[data-saved] > .m-smalls { margin-top: ${u(4)}; }
/* A paragraph of the leaf, as a rest's choices are: its mark and its name, and what it is beside them. */
.m-start.m-start.m-start { position: relative; isolation: isolate; display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; column-gap: ${u(20)}; align-items: center; height: ${u(62)}; min-height: 0; padding: 0; background: none; border: none; box-shadow: none; color: ${INK.iron}; text-align: left; white-space: normal; }
.m-start > :not(.m-slip) { position: relative; }
.m-start > .m-slip.m-slip { z-index: -1; left: ${u(-14)}; top: 0; width: calc(100% + ${u(24)}); height: 100%; transition: opacity .1s; }
.m-start:hover > .m-slip.m-slip, .m-start:focus-visible > .m-slip.m-slip, .m-start[data-asking] > .m-slip.m-slip { opacity: 1; }
.m-start.m-start:focus-visible { outline: none; } .m-start.m-start:is(:active, [data-down]) { translate: none; filter: none; } .m-start:is(:active, [data-down], :focus-visible, [data-asking]) > .m-slip path { stroke-width: 2.8; }
.m-start-name { display: flex; align-items: center; gap: ${u(16)}; padding: ${u(5)} ${u(24)} ${u(9)} ${u(14)}; margin-left: ${u(-14)}; }
.m-start-name > b { font-family: var(--font-display); font-weight: 600; font-size: max(20px, ${u(46)}); line-height: 1; text-decoration: underline ${fillet.gold} 2.4px; text-underline-offset: .18em; }
.m-start:hover b { text-decoration-thickness: 4px; }
.m-start .m-paraph { flex: none; width: ${u(34)}; height: ${u(36)}; margin-top: ${u(5)}; }
/* Red and blue by turns, as scribes had them. */
.m-start[data-control="new-hard"] .m-paraph > :first-child { fill: ${initial.attack}; }
.m-start-line { font-family: var(--font-body); font-weight: 500; font-size: max(15px, ${u(23)}); line-height: 1.16; text-wrap: balance; }
/* Never more than two lines, so that nothing moves as it asks. */
.m-start[data-asking] > .m-start-line { color: ${INK.hornDark}; font-size: max(14px, ${u(22)}); } .m-start-line > .m-slip.m-slip { display: none; }
/* The lit one lies on the blue bar of a page's way on (book/sheet.ts), mark and all. */
.m-start[data-lit] b { color: ${INK.flake}; text-decoration: none; } .m-start[data-lit] .m-paraph { stroke: ${INK.flake}; } .m-start[data-lit] .m-paraph > :first-child { fill: ${fillet.gold}; }
.m-smalls { display: flex; flex-wrap: wrap; margin: ${u(14)} 0 0 ${u(-14)}; } .m-smalls .m-way { padding: ${u(8)} ${u(14)} ${u(12)}; font-size: max(17px, ${u(28)}); }
.m-before { display: flex; flex-wrap: wrap; align-items: center; gap: ${u(4)} ${u(22)}; margin-top: ${u(12)}; font-size: max(15px, ${u(21)}); }
.m-before p { text-align: left !important; } .m-before .small { font-size: max(15px, ${u(18)}); }

/* On a phone the three stand side by side, and what each is, or asks, hangs beneath. */
${P} .m-side { width: min(${u(910)}, 52% - ${u(96)} - 10px); top: ${u(300)}; } ${P} .m-hook { max-width: none; line-height: 1.2; }
${P} nav { margin-top: 5px; } ${P} nav > .m-main { min-width: 0; min-height: 48px; margin-bottom: 2px; padding: 3px 16px 6px; font-size: 21px; } ${P} nav > .m-main > small { margin-top: 1px; line-height: 1.1; }
${P} .m-starts { grid-template-columns: 1.45fr 1fr auto; column-gap: 10px; }
${P} .m-start.m-start.m-start { position: static; display: flex; flex-direction: column; align-items: flex-start; grid-column: auto; height: auto; min-height: 44px; }
${P} .m-start > .m-slip.m-slip { display: none; }
${P} .m-start-name { gap: 6px; min-height: 44px; box-sizing: border-box; margin-left: -6px; padding: 2px 10px 5px 6px; } ${P} .m-start .m-paraph { width: 15px; height: 16px; margin-top: 2px; }
${P} .m-start-line { margin-top: 4px; font-size: 15px; line-height: 1.14; }
/* Who has played knows them, and his runs want the room. */
${P} nav:is([data-saved], [data-played]) > .m-starts { grid-template-columns: repeat(3, auto); justify-content: space-between; } @media (max-width: 760px) { ${P} .m-starts.m-starts { grid-template-columns: repeat(3, auto); justify-content: space-between; } }
${P} nav:is([data-saved], [data-played]) .m-start:not([data-asking]) > .m-start-line { display: none; } @media (max-width: 760px) { ${P} .m-start:not([data-asking]) > .m-start-line { display: none; } }
/* It asks on a slip of the leaf, over the row beneath: nothing makes way for it. */
${P} .m-start[data-asking] > .m-start-line { position: absolute; z-index: 1; left: -8px; right: -4px; top: 100%; box-sizing: border-box; min-height: 48px; margin: 0; padding: 6px 8px 7px; font-size: 15px; }
${P} .m-start-line > .m-slip.m-slip { display: block; left: 0; top: 0; width: 100%; height: 100%; opacity: 1; } ${P} .m-start-line > span { position: relative; }
${P} .m-smalls { margin: 2px 0 0 -9px; flex-wrap: nowrap; } ${P} .m-smalls .m-way { min-width: 44px; padding: 4px 9px 7px; font-size: 17px; white-space: nowrap; }
/* Five of them and the sound are longer than the narrowest leaf. */
@media (max-width: 760px) { ${P} .m-smalls:has([data-control="continue"]) .m-way { padding-inline: 5px; } } @media (max-width: 700px) { ${P} .m-smalls:has([data-control="continue"]) { flex-wrap: wrap; } }
${P} .m-before { margin-top: 5px; line-height: 1.16; } ${P} nav[data-saved] ~ .m-before > [data-region="last-runs"] { display: none !important; }
${P} .m-noted { position: absolute; z-index: 2; left: ${u(96)}; right: 8px; bottom: 5px; line-height: 1.16; pointer-events: none; } ${P} .m-noted .small { font-size: 15px; }
/* So low, the two lines under Regular and Hard had Settings and the wiki half out of the window. */
@media (max-height: 372px) { ${P} .m-starts.m-starts { grid-template-columns: repeat(3, auto); justify-content: space-between; } ${P} .m-start:not([data-asking]) > .m-start-line { display: none; } }
/* And with a run to go on with the hook gives way: who has begun one knows it, and the last row lay under the window's foot. */
@media (max-height: 372px) { ${P} .m-hook:has(+ nav[data-saved]) { display: none; } }
/* A window this narrow is drawn a little smaller than it is laid (packages/shell/src/layout/screens.ts), and neither a finger nor an eye is. */
@media (max-width: 760px) { ${P} :is(.m-hook, .m-start-line, .m-before, .m-before .small, .m-noted .small, nav > .m-main > small) { font-size: 16.2px; } ${P} .m-side { top: ${u(278)}; } ${P} .m-hook { line-height: 1.15; } ${P} .m-before { margin-top: 2px; } ${P} nav[data-saved] ~ .m-before { margin-top: -7px; } ${P} nav:has([data-asking]) ~ .m-before { visibility: hidden; } ${P} :is(.m-start-name, .m-smalls .m-way, nav > .m-main) { min-height: 48px; } ${P} .m-smalls .m-way { min-width: 48px; } }
`;
