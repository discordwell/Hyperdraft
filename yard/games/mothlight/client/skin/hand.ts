// The look of the hand on the water (afloat.tsx) and its moves: a card that can be paid for stands lit on the near water
// with a wet foot, one that cannot has sunk into it, its paper gone to night. Everything that moves here moves by
// translate, rotate, scale and opacity alone: the sea is redrawn under it in every frame.

import { SINKS, WET } from "../afloat.tsx";
import { LIFT } from "../phone/layout.ts";
import { HAND_LAY } from "../table.tsx";

const LAMP = "255, 207, 120", HEART = "255, 246, 220", MOON = "214, 236, 246", NIGHT = "7, 13, 34";
const F = '[data-form="desk"] [data-region="fight"]';
const CARD = `${F} [data-hand-card]`;
/** A card that goes nowhere now, or, while a card asks for one of the hand, cannot be the one. */
const DARK = `:is(${F} [data-hand-card][data-cant], ${F}[data-asks] [data-hand-card]:not(:has(> [data-control="answer"])))`;
/** A card on its way: a copy of the one in the hand, with the dark still on it. */
const FLOWN = '[data-form="desk"] [data-fx="card"]';
/** A card that is up out of the water: pointed at, gone to by the keys, picked up. */
const UP = `:is(${F}:not([data-won]) [data-hand-card]:is(:hover, [data-up], :has(> :focus-visible)))`;
/** The water stands 8 px over the foot of a card that floats. */
const LINE = HAND_LAY.h - 8;
const at = (px: number): string => `calc(${LINE + px}px - var(--under))`;
const THROUGH = `linear-gradient(to bottom, #000 ${at(-1)}, rgba(0, 0, 0, 0.36) ${at(2)}, rgba(0, 0, 0, 0.13) ${at(34)}, rgba(0, 0, 0, 0.05) ${at(80)})`;
const PHONE_THROUGH = "linear-gradient(to bottom, #000 calc(var(--foot) - var(--under) - 1px), rgba(0, 0, 0, 0.36) calc(var(--foot) - var(--under) + 1px), rgba(0, 0, 0, 0.12) calc(var(--foot) - var(--under) + 14px))";
/** Each card's own time on the swell, and where in it the card is. */
const SWELL = [[5.3, 0.4], [6.7, 3.1], [4.6, 1.9], [6.1, 5.2], [5.0, 2.6], [6.9, 0.9], [4.8, 3.9], [5.8, 1.3], [6.4, 4.4], [5.1, 0.1], [6.2, 2.2]];

const CSS = `
/* The near water: no panel under the hand, only the sea going dark at our feet. */
${F} > [data-shade] { position: absolute; left: 0; right: 0; bottom: 0; background: linear-gradient(to bottom, rgba(${NIGHT}, 0), rgba(${NIGHT}, 0.42) 34%, rgba(${NIGHT}, 0.6) 72%, rgba(4, 8, 22, 0.86)); pointer-events: none; }
:is(.near-water, .water-line) { position: absolute; inset: 0; pointer-events: none; }
:is(.near-water, .water-line) > i { position: absolute; }
.lamp-light { fill: rgb(${LAMP}); }
.card-light { opacity: calc(0.95 - 0.45 * var(--far)); transition: opacity 200ms ease-out var(--late, 0ms), translate 180ms cubic-bezier(0.2, 0.7, 0.2, 1); }
.card-light path { fill: rgb(${LAMP}); }
.card-light[data-dark] { opacity: 0; }
.water-line > i { transition: opacity 90ms, translate 180ms cubic-bezier(0.2, 0.7, 0.2, 1); }
.water-line path { transition: fill 200ms ease-out var(--late, 0ms); }
.water-line .lip { fill: rgba(${HEART}, 0.86); }
.water-line .lip-2 { fill: rgba(${LAMP}, 0.42); }
.water-line [data-dark] .lip { fill: rgba(${MOON}, 0.46); }
.water-line [data-dark] .lip-2 { fill: rgba(${MOON}, 0.16); }
.water-line [data-off] { opacity: 0; }
@starting-style { :is(.card-light, .water-line > i) { opacity: 0; } }
.wick-reach { position: absolute; left: 0; opacity: 0; transition: opacity 320ms ease-out; }
.wick-reach path { fill: rgb(${HEART}); }
.wick-reach[data-on] { opacity: 1; }

/* The water stands before the cards: what of one is under its line is seen through it. The mask goes with the card, and so its line goes the other way. */
@property --under { syntax: "<length>"; inherits: true; initial-value: 0px; }
${CARD} { --sink: 0px; pointer-events: none !important; }
${DARK} { --sink: ${SINKS.desk}px; }
${CARD} > :is(button, [role="button"]) { pointer-events: auto; transform-origin: 50% 0; translate: var(--aside, 0px) var(--sink); --under: var(--sink); -webkit-mask: ${THROUGH}; mask: ${THROUGH}; -webkit-mask-clip: no-clip; mask-clip: no-clip; transition: translate 200ms cubic-bezier(0.45, 0, 0.4, 1) var(--late, 0ms), --under 200ms cubic-bezier(0.45, 0, 0.4, 1) var(--late, 0ms), scale 130ms cubic-bezier(0.2, 0.8, 0.3, 1); animation: hand-swell var(--swell, 5s) ease-in-out var(--from, 0s) infinite; }
/* Up, a card still answers where its foot stood: the pointer that raised it from there would lose it again. */
${CARD} > :is(button, [role="button"])::before { content: ""; position: absolute; inset: 0 0 -${SINKS.desk + 20}px; }
${SWELL.map(([t, at], i) => `${CARD}:nth-child(${i + 1}) { --swell: ${t}s; --from: -${at}s; }`).join("\n")}
@keyframes hand-swell { 0%, 100% { transform: translateY(1px) rotate(-0.35deg); } 50% { transform: translateY(-2px) rotate(0.3deg); } }

/* Up out of the water toward us: dry, straight, still and whole, those beside it making way. */
${UP} { --sink: -3px; z-index: 40 !important; }
${UP}[data-up] { --sink: 9px; }
${UP} > :is(button, [role="button"]) { scale: 1.07; animation: none; -webkit-mask: none; mask: none; transition: translate 130ms cubic-bezier(0.2, 0.8, 0.3, 1), scale 130ms cubic-bezier(0.2, 0.8, 0.3, 1); }
${CARD}:has(+ [data-hand-card]:hover) { --aside: -8px; }
${CARD}:hover + [data-hand-card] { --aside: 8px; }
/* What cannot be paid for gives no more than this: it dips and its light gutters. */
${DARK}:active > :is(button, [role="button"]) { translate: 0 7px; opacity: 0.8; }

/* Paper in the lantern's light, from the side it stands on; and the same paper with no light on it. */
${CARD} .card { --lit: 1; }
${CARD} .card::before, ${CARD} .card::after { content: ""; position: absolute; inset: 0; border-radius: 9px; pointer-events: none; transition: opacity 200ms ease-out var(--late, 0ms); }
${CARD} .card::before { z-index: -1; box-shadow: -5px 2px 30px 3px rgba(${LAMP}, 0.42), 0 0 9px rgba(${HEART}, 0.5); }
${CARD} .card::after { background: linear-gradient(104deg, rgba(${LAMP}, 0.36), rgba(${LAMP}, 0.1) 34%, rgba(${LAMP}, 0) 58%, rgba(${NIGHT}, 0.1)); }
${CARD} .card, ${CARD} .card :is(path, .card-cost, .card-kind) { transition: color 200ms ease-out var(--late, 0ms), fill 200ms ease-out var(--late, 0ms), stroke 200ms ease-out var(--late, 0ms), background-color 200ms ease-out var(--late, 0ms); }
${CARD} .card-window { transition: opacity 200ms ease-out var(--late, 0ms); }
:is(${DARK} .card, ${FLOWN} .card:has(.card-cost[data-playable="false"]), .ph-slot[data-dark] :is(.card, .ph-rest)) { --card: #1b2d4e; --on-card: #d3e4ee; --card-frame: #46658a; --kind: #46658a; --rarity-starter: #46658a; --rarity-common: #46658a; --rarity-special: #46658a; --rarity-uncommon: #3f78a8; --rarity-rare: #96783f; }
${DARK} .card::before, ${DARK} .card::after { opacity: 0; }
:is(${DARK}, ${FLOWN} .card:has(.card-cost[data-playable="false"])) .card-window { opacity: 0.4; }
:is(${DARK}, ${FLOWN}) .card-cost[data-playable="false"] { background: #0e1b36; color: #e8f3f9; border: 1.5px solid #7090ae; }
${DARK} .card-kind { color: #e8f3f9; }
${UP}${"[data-cant]"} .card-window { opacity: 0.8; }

${CARD} .card-cost { position: relative; z-index: 1; }

:is(${DARK}, .ph-slot[data-dark]) .lock:not([data-lock="sprung"]) { background: none; }

/* The place of a card the dark has taken: where it would float there is only a card-wide piece of deep water. */
${F} > [data-region="lost-to-dark"] { opacity: 1 !important; border: 0 !important; color: #b9d0de !important; place-content: start center !important; padding-top: 112px; background: linear-gradient(to bottom, rgba(4, 8, 22, 0) 22%, rgba(4, 8, 22, 0.55) 46%, rgba(4, 8, 22, 0.72)); -webkit-mask: linear-gradient(90deg, transparent, #000 16% 84%, transparent); mask: linear-gradient(90deg, transparent, #000 16% 84%, transparent); }

/* No word of the hand under 16 px on a page 1728 wide. */
${CARD} .card-kind { font-size: 16px; line-height: 18px; height: 18px; }
/* The narrow face says its name over its picture: over the water, when the card has sunk. */
:is(${CARD}, ${FLOWN}) [data-card-spine] [data-card-name] { order: -1; margin-top: 25px; }

/* The dish the energy burns in. */
.dish > * { position: absolute; }
.dish-glow { left: -40%; right: -40%; bottom: -18%; height: 120%; border-radius: 50%; background: radial-gradient(closest-side, rgba(${LAMP}, 0.34), rgba(${LAMP}, 0.1) 55%, rgba(${LAMP}, 0)); opacity: 0; transition: opacity 260ms; }
.dish[data-lit] .dish-glow { opacity: 1; }
.dish-halo { width: 210px; height: 210px; margin: -105px; border-radius: 50%; background: radial-gradient(closest-side, rgba(${HEART}, 0.75), rgba(${LAMP}, 0.32) 34%, rgba(${LAMP}, 0)); animation: dish-halo 3.4s ease-in-out infinite; }
@keyframes dish-halo { 50% { opacity: 0.72; scale: 0.94; } }
.dish > img { left: 0; bottom: 0; width: 100%; max-width: none; transition: opacity 260ms ease-out; }
.dish-warm { opacity: 0; }
.dish[data-lit] .dish-warm { opacity: 1; }
.dish-flame { transform-origin: 50% 98%; scale: calc(var(--tall) * var(--burns, 1)); transition: translate 180ms ease-out, scale 180ms ease-out, rotate 160ms ease-out, opacity 160ms; animation: flame-lit 240ms ease-out calc(var(--i) * 70ms) backwards; }
.dish-flame img, .spent-flame img { display: block; width: 100%; height: 100%; }
.dish-flame img { transform-origin: 50% 98%; animation: flame-burns var(--t) ease-in-out calc(var(--i) * -0.7s) infinite; }
@keyframes flame-lit { from { opacity: 0; scale: 0.1; } }
@keyframes flame-burns { 0%, 100% { transform: scale(1, 1) skewX(0deg); } 28% { transform: scale(0.96, 1.07) skewX(-3deg); } 61% { transform: scale(1.03, 0.95) skewX(3deg); } }
/* The card pointed at draws the flames it would burn; one that asks for more has them gutter. */
.dish-flame[data-asked] { rotate: 17deg; --burns: 1.1; }
.dish[data-short] .dish-flame { --burns: 0.62; opacity: 0.72; }
.dish-smoke path { fill: none; stroke: rgba(${MOON}, 0.5); stroke-width: 1.6; stroke-linecap: round; }
.dish > [data-value-of] { left: 0; width: 100%; text-align: center; line-height: 1; color: #2b1430; -webkit-text-stroke: 0.6px #2b1430; pointer-events: none; }
.dish:not([data-lit]) > [data-value-of] { color: #dfeaf3; -webkit-text-stroke-color: #dfeaf3; }
.spent-flame { z-index: var(--z-flight); transform-origin: 50% 70%; pointer-events: none; }

/* The board the turn ends on. */
.end-board { position: absolute; inset: 0; z-index: -1; pointer-events: none; }
.end-board > * { position: absolute; }
.end-board .board { left: 0; top: 0; width: 100%; height: 100%; }
.end-board .lamp { left: 11px; top: 20px; width: 54px; height: 81px; }
.end-board [data-lamp-lit], .end-board .lamp-glow { opacity: 0; transition: opacity 240ms ease-out; }
.end-board [data-lamp-lit][data-on], .end-board .lamp-glow[data-on] { opacity: 1; }
.end-board .lamp-glow { left: -42px; top: -16px; width: 160px; height: 160px; border-radius: 50%; background: radial-gradient(closest-side, rgba(${LAMP}, 0.85), rgba(${LAMP}, 0.3) 42%, rgba(${LAMP}, 0)); }
${F} .turn-ends { isolation: isolate; position: relative; height: 128px; min-height: 0; padding: 17px 13px 27px 62px; gap: 0; border: 0; border-radius: 10px; background: none; box-shadow: none; color: #fff6dc; }
${F} .turn-ends b { font-size: 29px; line-height: 1; }
${F} .turn-ends small { font-size: 19px; line-height: 1.15; color: #fff6dc; }
${F} .turn-ends [data-region="turn-wick"] { font: 500 16px/1.2 var(--font-body); color: #c9dcec; white-space: nowrap; }
${F} .turn-ends [data-region="turn-wick"][data-lit] { color: rgb(${LAMP}); }
${F} .turn-ends [data-region="turn-wick"][data-out] { color: #ffab98; }
${F} .turn-ends:hover:not(:focus-visible, [data-would]) { outline: none; }
${F} .turn-ends:hover:not(:disabled) .board { filter: brightness(1.22); }
${F} [data-control="undo"] { font-size: 16px !important; min-height: 46px; }

/* A phone's hand: the same water, its cards closer to it. A sunk one keeps all it says over the line; its picture gives way. */
.ph-place { position: absolute; }
.ph-place > .ph-slot { inset: 0; translate: 0 0; -webkit-mask: ${PHONE_THROUGH}; mask: ${PHONE_THROUGH}; -webkit-mask-clip: no-clip; mask-clip: no-clip; transition: translate 200ms cubic-bezier(0.45, 0, 0.4, 1) var(--late, 0ms), --under 200ms cubic-bezier(0.45, 0, 0.4, 1) var(--late, 0ms); animation: hand-rides var(--swell, 5s) ease-in-out var(--from, 0s) infinite; }
${SWELL.map(([t, at], i) => `.ph-place:nth-child(${i + 1}) { --swell: ${t}s; --from: -${at}s; }`).join("\n")}
@keyframes hand-rides { 0%, 100% { transform: translateY(0.5px) rotate(-0.3deg); } 50% { transform: translateY(-1.5px) rotate(0.3deg); } }
.ph-place > .ph-slot[data-dark] { translate: 0 ${SINKS.phone}px; --under: ${SINKS.phone}px; }
.ph-place > .ph-slot[data-lifted] { translate: 0 -${LIFT}px; --under: 0px; transition-duration: 120ms; animation: none; -webkit-mask: none; mask: none; }
.ph-slot .ph-rest { padding-bottom: ${WET + 2}px; }
.ph-slot[data-dark]:not([data-lifted]) .ph-rest { bottom: ${SINKS.phone}px; }
.ph-slot[data-dark] .ph-art { opacity: 0.45; }
.ph-slot[data-dark] .ph-marks svg { color: inherit !important; }
.ph-slot[data-dark] .ph-cost { background: #0e1b36; color: #e8f3f9; box-shadow: 0 0 0 1.5px #7090ae; }
.ph-slot .card::before, .ph-slot .card::after { content: ""; position: absolute; inset: 0; border-radius: 7px; pointer-events: none; transition: opacity 200ms ease-out var(--late, 0ms); }
.ph-slot .card::before { z-index: -1; box-shadow: -2px 1px 14px 2px rgba(${LAMP}, 0.4), 0 0 5px rgba(${HEART}, 0.5); }
.ph-slot .card::after { background: linear-gradient(104deg, rgba(${LAMP}, 0.34), rgba(${LAMP}, 0.1) 34%, rgba(${LAMP}, 0) 58%); }
.ph-slot[data-dark] .card:is(.card, .card)::before, .ph-slot[data-dark] .card::after { opacity: 0; }
.ph .water-line { z-index: 14; }
.ph-end { isolation: isolate; }
.ph-end .end-board { inset: -6px -7px -1px -9px; }
.ph-end .end-board .lamp { left: 9px; top: 21%; width: auto; height: 60%; }
.ph-end .end-board .lamp-glow { left: -30px; top: -14px; width: 92px; height: 92px; }

:is([data-region="fight"][data-still]) :is([data-hand-card] > *, .ph-slot, .card, .card *, .card-light, .water-line > i, .water-line path, .wick-reach, .dish *, .end-board *), :is([data-region="fight"][data-still]) .card:is(::before, ::after) { animation: none !important; transition: none !important; }
@media (prefers-reduced-motion: reduce) { [data-hand-card] > *, .ph-slot, .dish *, .dish-halo { animation: none !important; } }
`;

let installed = false;

/** Adds the hand's styles to the document once. Nothing in Node, where tests render to markup. */
export function installHandCss(doc: Document | undefined = globalThis.document): void {
  if (installed || doc === undefined) return;
  installed = true;
  const el = doc.createElement("style");
  el.id = "mothlight-hand";
  el.textContent = CSS;
  doc.head.appendChild(el);
}
