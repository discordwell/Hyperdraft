// How the dealer's stall looks (stall.tsx): the desk in `--u`, a pixel of a window of 1728 by 934, the phone in px.

import { MANNER } from "../book/manner.ts";
import { grownOnPhone } from "./grown.ts";
import { INK } from "../inks.ts";

const { fillet, initial } = MANNER.book;
const D = '[data-form="desk"]', P = '[data-form="phone"]', u = (n: number): string => `calc(${n} * var(--u))`;
/** Never so small that it cannot be read, however narrow the window. */
const read = (n: number): string => `max(14px, ${u(n)})`;

export const STALL_CSS = `
.m-stall { position: relative; width: 100%; }
.m-stall > * { position: absolute; }
.m-pask > i { position: absolute; left: 9%; width: 13%; top: 55%; height: 4%; }
.m-board { background-size: auto 100%; }
.m-cord, .m-peg { pointer-events: none; overflow: visible; } .m-cord { left: 0; top: 0; }
.m-peg path { fill: #cf9a57; stroke: ${INK.iron}; stroke-width: 1.8; stroke-linejoin: round; }
.m-on-cord { transform-origin: 50% 0; }
button:is(.m-hangs, .m-lies) { display: block; box-sizing: border-box; width: 100%; min-width: 0; min-height: 0; margin: 0; padding: 0; background: none !important; border: none !important; border-image: none !important; color: ${INK.iron}; text-align: left; opacity: 1; cursor: pointer; }
button:is(.m-hangs, .m-lies):disabled { cursor: default; opacity: 1; }
button:is(.m-hangs, .m-lies):active:not(:disabled) { translate: none; }
button:is(.m-hangs, .m-lies):focus-visible, .m-hangs-last > button:focus-visible { outline: 3px solid ${fillet.gold}; outline-offset: 3px; }
.m-hangs, .m-hangs-last > button { transform-origin: 50% 0; transition: rotate 160ms ease-out; }
${D} .m-on-cord > button:hover:not(:disabled) { rotate: -1.5deg; } ${D} .m-on-cord:nth-of-type(even) > button:hover:not(:disabled) { rotate: 1.5deg; }

.m-hung.m-hung { display: flex; flex-direction: column; width: 100%; box-sizing: border-box; padding: ${u(20)} ${u(11)} ${u(11)} ${u(35)}; max-height: var(--most); }
.m-hung.m-hung > :not(.m-slip, .m-hung-bar) { position: relative; flex: none; }
.m-hung > .m-slip.m-slip, .m-hung-gone > .m-slip.m-slip, .m-remove > .m-slip.m-slip { left: 0; top: 0; width: 100%; height: 100%; opacity: 1; }
.m-hung-head { display: flex; align-items: center; gap: ${u(9)}; min-height: ${u(46)}; margin-left: ${u(-23)}; }
.m-hung-head > .h-initial.h-initial { position: relative; flex: none; }
.m-hung-head > b { font-family: var(--font-display); font-weight: 700; font-size: ${read(21)}; line-height: 1.02; text-wrap: balance; }
.m-hung.m-hung > .h-mini { flex: 0 1 ${u(104)}; min-height: ${u(48)}; margin-top: ${u(7)}; }
.m-hung-says { font-family: var(--font-body); font-weight: 500; font-size: ${grownOnPhone(read(20))}; line-height: 1.17; margin-top: ${u(6)}; }
.m-hung .m-price { align-self: flex-start; margin-top: ${u(8)}; }
.m-hung-bar { left: ${u(5)}; top: ${u(65)}; } .m-hung-bar > .h-bar { position: absolute; left: 0; top: 0; }
.m-hung-gone { position: relative; display: block; width: ${u(92)}; margin: 0 auto; padding: ${u(22)} 0 ${u(10)}; text-align: center; font-family: var(--font-display); font-size: ${read(23)}; line-height: 1; color: ${INK.umber}; }
.m-hung-gone > b { position: relative; font-weight: 600; }

${D} button.m-lies { height: ${u(186)}; }
.m-lies-on { position: absolute; left: ${u(36)}; top: 0; width: ${u(150)}; height: ${u(150)}; transition: translate 160ms ease-out; }
.m-lies-on > span { position: absolute; inset: 0; }
.m-lies-on [data-art] { display: block; width: 100% !important; height: 100% !important; object-position: 50% 100%; }
.m-lies-on > .h-ink { filter: url(#m-bare); }
.m-lies-on[data-paint="on"] > .h-ink { visibility: hidden; transition: visibility 0s 160ms; }
${D} .m-lies:hover:not(:disabled) > .m-lies-on { translate: 0 ${u(-7)}; }
.m-lies-says { position: absolute; left: ${u(111)}; translate: -50% 0; top: ${u(143)}; box-sizing: border-box; height: ${u(38)}; padding: 0 ${u(12)}; display: flex; align-items: center; }
.m-lies-says > .m-slip.m-slip { left: 0; top: 0; width: 100%; height: 100%; opacity: 1; } .m-lies-says > :not(.m-slip) { position: relative; }
.m-lies-says > b { font-family: var(--font-display); font-weight: 700; font-size: ${read(24)}; line-height: 1; }
.m-lies-says > .m-lies-gone { color: ${INK.umber}; font-weight: 600; }
.m-stall .m-price { font-size: ${read(27)}; }
/* What goes with an offer, the kit's black tab with the relics' inked pictures on it: a slip of the page's own vellum, on which they can be told. It hangs under a card on the cord, clear of the pegs and of the price. */
[data-works-with] { background: ${INK.vellum} !important; color: ${INK.iron} !important; border: 1px solid ${INK.iron} !important; border-radius: 2px !important; }
.m-hung > [data-works-with] { top: calc(100% - 4px) !important; right: ${u(8)} !important; }
/* What is missing stands past the label, on the wood of the shelf, where red is not to be read. */
.m-lies-says .m-price > em { z-index: 2; margin-left: ${u(14)}; padding: ${u(4)} ${u(9)}; background: ${INK.vellum}; }

.m-remove { display: flex; align-items: center; }
.m-remove b { font-family: var(--font-display); font-weight: 700; }
.m-halved { overflow: visible; } .m-halved-letter { fill: ${initial.skill}; } button:disabled .m-halved-letter { fill: none; }
.m-hangs-last > button { display: block; width: 100%; padding: 0; background: none !important; border: none !important; color: ${INK.iron}; opacity: 1 !important; }
.m-hangs-last > button:active:not(:disabled) { translate: none; }
.m-hangs-last .m-remove { position: relative; flex-direction: column; gap: ${u(8)}; padding: ${u(26)} ${u(14)} ${u(16)}; }
.m-hangs-last .m-remove > :not(.m-slip) { position: relative; }
.m-hangs-last .m-halved { width: ${u(92)}; height: ${u(96)}; }
.m-hangs-last .m-remove > b { font-size: ${read(24)}; line-height: 1.04; }
.m-stall > .m-foot { left: auto; right: ${u(28)}; top: auto; bottom: ${u(30)}; }

${P} .m-shop { display: flex; flex-direction: column; }
/* It rests on the cards or on the board, and between the two ways on hangs the leaf that says there is more. */
${P} .m-wares { flex: 1; min-height: 0; overflow-y: auto; scroll-snap-type: y mandatory; overscroll-behavior: contain; scrollbar-width: none; }
${P} .m-hung.m-hung { padding: 13px 7px 5px 8px; }
${P} .m-hung-head { gap: 5px; margin: 0; min-height: 30px; }
${P} .m-hung-head > b { font-size: 16px; line-height: 1; }
${P} .m-hung.m-hung > .h-mini { flex: 0 1 62px; min-height: 26px; margin-top: 4px; }
${P} .m-hung-says { font-size: 15px; line-height: 1.12; margin-top: 3px; }
${P} .m-hung .m-price { margin-top: 3px; }
${P} .m-hung-gone { width: 62px; padding: 14px 0 7px; font-size: 16px; }
${P} button.m-lies { height: 108px; }
${P} .m-lies-on { left: calc(50% - 43px); width: 84px; height: 84px; }
${P} .m-lies-says { left: calc(50% - 1px); top: 80px; height: 25px; padding: 0 7px; }
${P} .m-lies-says > b { font-size: 17px; }
${P} [data-narrow] .m-hung.m-hung { padding: 12px 5px 4px 6px; } ${P} [data-narrow] .m-hung-head { gap: 4px; }
${P} [data-narrow] .m-hung-head > b { font-size: 14px; } ${P} [data-narrow] .m-hung-says { font-size: 13.5px; } ${P} .m-shop [data-narrow] .m-price { font-size: 17px; }
${P} .m-shop .m-price { font-size: 19px; }
${P} .m-cord, ${P} .m-lies { scroll-snap-align: start; } ${P} .m-lies { scroll-margin-top: 2px; }
${P} .m-counter { flex: none; box-sizing: border-box; display: flex; align-items: center; justify-content: space-between; padding: 2px 14px 5px; }
.m-counter > [data-scroll-more] { flex: 1; order: 1; min-width: 0; margin: 0 10px; } .m-counter > .m-main { order: 2; }
.m-counter > [data-scroll-more] > button, .m-counter > [data-scroll-more] > button:is(:hover, :active) { background-size: min(100%, 320px) auto; } .m-counter > [data-scroll-more] > button > b { left: calc(50% + 24px); top: 19px; }
${P} .m-counter > button:not(.m-main) { min-height: 44px; padding: 4px 6px; background: none !important; border: none !important; color: ${INK.iron}; opacity: 1 !important; }
.m-counter > .m-main { margin-left: auto; }
.m-counter .m-remove { gap: 10px; } .m-counter .m-remove > .m-slip { display: none; }
.m-counter .m-remove > .m-halved { width: 30px; height: 32px; }
.m-counter .m-remove > b { font-size: 19px; border-bottom: 2px solid ${fillet.gold}; } .m-counter button:disabled .m-remove > b { border-color: transparent; }
.m-counter .m-remove:has(> .m-price[data-short]) { margin-right: 3em; }

/* One of them large, on a phone: a card as an entry, a thing in a frame of its own. */
.m-large { position: absolute; z-index: 3; inset: 0; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 22px; padding: 8px 22px 8px 16px; box-sizing: border-box; }
.m-large.m-large > .m-hung { width: 270px; padding: 15px 14px 12px 38px; --most: 366px; } .m-large.m-large > .m-hung > .m-price { display: none; }
.m-large.m-large .m-hung-head { gap: 10px; margin-left: -24px; min-height: 46px; } .m-large.m-large .m-hung-head > b { font-size: 23px; }
.m-large.m-large .m-hung.m-hung > .h-mini { flex-basis: 150px; min-height: 70px; margin-top: 8px; }
.m-large.m-large .m-hung-says { font-size: ${grownOnPhone("19px")}; line-height: 1.17; margin-top: 7px; }
.m-large .m-hung-bar { left: 7px; top: 60px; }
.m-large-thing.m-large-thing { position: relative; --in: 14px; } .m-large-thing > .m-lies-on { inset: 0; margin: auto; width: 150px; height: 150px; }
.m-large-says { align-self: stretch; display: flex; flex-direction: column; justify-content: safe center; gap: 10px; min-width: 0; overflow-y: auto; }
.m-large-says h2 { font-size: 27px; line-height: 1.05; } .m-large-says p { font-size: ${grownOnPhone("21px")}; line-height: 1.25; }
.m-large-says .m-means { margin: 0; font-size: ${grownOnPhone("17px")}; }
.m-large-says { --said-e: 17px; } .m-large-says .m-becomes { margin-bottom: 0; }
.m-large-buys { display: flex; flex-direction: column; align-items: stretch; gap: 12px; min-width: 130px; }
${P} .m-large-buys .m-price { justify-content: center; font-size: 28px; }
${P} .m-large-buys .m-way { min-height: 48px; font-size: 20px; text-align: center; }
`;
