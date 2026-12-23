// The look of the hand on the water (afloat.tsx) and its moves: a card that can be paid for stands lit on the near water
// with a wet foot, one that cannot has sunk into it, its paper gone to night. Everything that moves here moves by
// translate, rotate, scale and opacity alone: the sea is redrawn under it in every frame.

import { SINKS, WET } from "../afloat.tsx";
import { LIFT } from "../phone/layout.ts";
import { HAND_LAY } from "../table.tsx";

const LAMP = "255, 207, 120", HEART = "255, 246, 220", MOON = "214, 236, 246", NIGHT = "7, 13, 34";
const FLAME = "#f5b64a";
const F = '[data-form="desk"] [data-region="fight"]';
const CARD = `${F} [data-hand-card]`;
/** A card that goes nowhere now, or, while a card asks for one of the hand, cannot be the one. */
const DARK = `:is(${F} [data-hand-card][data-cant], ${F}[data-asks] [data-hand-card]:not(:has(> [data-control="answer"])))`;
/** A card on its way: a copy of the one in the hand, with the dark still on it. */
const FLOWN = 'body[data-page-kind="fight"] [data-form="desk"] :is([data-fx="card"], [data-drag-ghost], [data-drag-back])';
/** A card that is up out of the water: pointed at, gone to by the keys, picked up. */
const UP = `:is(${F}:not([data-won]) [data-hand-card]:is(:hover, [data-up], :has(> :focus-visible)))`;
/** The water stands 8 px over the foot of a card that floats. */
const LINE = HAND_LAY.h - 8;
const at = (px: number): string => `calc(${LINE + px}px - var(--sink))`;
const THROUGH = `linear-gradient(to bottom, #000 ${at(-1)}, rgba(0, 0, 0, 0.36) ${at(2)}, rgba(0, 0, 0, 0.13) ${at(34)}, rgba(0, 0, 0, 0.05) ${at(80)})`;
const PHONE_THROUGH = "linear-gradient(to bottom, #000 calc(var(--foot) - var(--sink) - 1px), rgba(0, 0, 0, 0.36) calc(var(--foot) - var(--sink) + 1px), rgba(0, 0, 0, 0.12) calc(var(--foot) - var(--sink) + 14px))";
const PICTURE = "linear-gradient(to bottom, #000 calc(100% - max(0px, var(--sink))), transparent calc(100% - max(0px, var(--sink)) + 1px))";
/** Each card's own time on the swell, and where in it the card is. */
const SWELL = [[5.3, 0.4], [6.7, 3.1], [4.6, 1.9], [6.1, 5.2], [5.0, 2.6], [6.9, 0.9], [4.8, 3.9], [5.8, 1.3], [6.4, 4.4], [5.1, 0.1], [6.2, 2.2]];

const SINKING = "cubic-bezier(0.45, 0, 0.4, 1)", RISING = "cubic-bezier(0.2, 0.8, 0.3, 1)";
/** A colour of a card between the light and the dark. */
const dims = (lit: string, dark: string): string => `color-mix(in srgb, ${lit}, ${dark} calc(var(--dark) * 100%))`;

const CSS = `
/* The near water: no panel under the hand, only the sea going dark at our feet. */
${F} > [data-shade] { position: absolute; left: 0; right: 0; bottom: 0; background: linear-gradient(to bottom, rgba(${NIGHT}, 0), rgba(${NIGHT}, 0.42) 34%, rgba(${NIGHT}, 0.6) 72%, rgba(4, 8, 22, 0.86)); pointer-events: none; }
:is(.near-water, .water-line) { position: absolute; inset: 0; pointer-events: none; }
:is(.near-water, .water-line) > i { position: absolute; }
.near-water::before { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 30%; background: radial-gradient(ellipse 46% 66% at 15% 68%, rgba(${LAMP}, 0.17), rgba(${LAMP}, 0.06) 55%, rgba(${LAMP}, 0)); }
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

/*
 * How far a card has sunk and how dark it is are its place's own, and all of the card follows them. Regression (2026-12-23):
 * the card's button had these moves, and the shell draws a new button for a card that can no longer be played: it stood in
 * the dark at once.
 */
@property --sink { syntax: "<length>"; inherits: true; initial-value: 0px; }
@property --aside { syntax: "<length>"; inherits: true; initial-value: 0px; }
@property --dark { syntax: "<number>"; inherits: true; initial-value: 0; }
:is(${CARD}, .ph-place) { transition: --sink 200ms ${SINKING} var(--late, 0ms), --dark 200ms ease-out var(--late, 0ms), --aside 130ms ${RISING}; }
${CARD} { pointer-events: none !important; }
${DARK} { --sink: ${SINKS.desk}px; --dark: 1; }
/* The water stands before the cards: what of one is under its line is seen through it. The mask goes with the card, and so its line goes the other way. */
${CARD} > :is(button, [role="button"]) { pointer-events: auto; transform-origin: 50% 0; translate: var(--aside) var(--sink); -webkit-mask: ${THROUGH}; mask: ${THROUGH}; -webkit-mask-clip: no-clip; mask-clip: no-clip; transition: scale 130ms ${RISING}; animation: hand-swell var(--swell, 5s) ease-in-out var(--from, 0s) infinite; }
/* Up, a card still answers where its foot stood: the pointer that raised it from there would lose it again. */
${CARD} > :is(button, [role="button"])::before { content: ""; position: absolute; inset: 0 0 -${SINKS.desk + 20}px; }
${SWELL.map(([t, at], i) => `${CARD}:nth-child(${i + 1}) { --swell: ${t}s; --from: -${at}s; }`).join("\n")}
/* It rests at the top and in the trough: a driven browser presses only what stands still (Playwright timed out on a card that never did, 2026-12-23). */
@keyframes hand-swell { 0%, 20%, 100% { transform: translateY(1px) rotate(-0.35deg); } 50%, 70% { transform: translateY(-2px) rotate(0.3deg); } }

/* Up out of the water toward us: dry, straight, still and whole, those beside it making way. */
${UP} { --sink: -3px; z-index: 40 !important; transition: --sink 130ms ${RISING}, --aside 130ms ${RISING}, --dark 200ms ease-out; }
${UP}[data-up] { --sink: 15px; }
${UP} > :is(button, [role="button"]) { scale: 1.07; animation: none; -webkit-mask: none; mask: none; }
/* A narrow one is read in the shell's large one, which stands over it. */
${UP}:has([data-card-spine]) > :is(button, [role="button"]) { scale: 1; }
${CARD}:has(+ [data-hand-card]:hover) { --aside: -8px; }
${CARD} [data-hand-key] { translate: 0 var(--sink); }
${CARD}:hover + [data-hand-card] { --aside: 8px; }
/* What cannot be paid for gives no more than this: it dips and its light gutters. */
${DARK}:active { --sink: 7px; }
${DARK}:active > :is(button, [role="button"]) { opacity: 0.8; }

/* Paper in the lantern's light, from the side it stands on; and the same paper with no light on it. */
:is(${CARD}, ${FLOWN}, .ph-slot) { --lit-card: var(--card); --lit-ink: var(--on-card); --lit-frame: var(--card-frame); }
:is(${CARD}, ${FLOWN}, .ph-slot) :is(.card, .ph-rest) { --card: ${dims("var(--lit-card)", "#172848")}; --on-card: ${dims("var(--lit-ink)", "#d3e4ee")}; --card-frame: ${dims("var(--lit-frame)", "#46658a")}; }
:is(${DARK}, ${FLOWN}:has(.card-cost[data-playable="false"]), .ph-slot[data-dark]) .card { --kind: #46658a; --rarity-starter: #46658a; --rarity-common: #46658a; --rarity-special: #46658a; --rarity-uncommon: #3f78a8; --rarity-rare: #96783f; }
:is(${FLOWN}:has(.card-cost[data-playable="false"]), [data-fx="card"] .ph-slot[data-dark]) { --dark: 1; }
[data-fx="card"] .ph-slot[data-dark] { --sink: ${SINKS.phone}px; }
:is(${CARD}, .ph-slot) .card:is(.card, .card)::before, :is(${CARD}, .ph-slot) .card::after { content: ""; position: absolute; inset: 0; border-radius: 9px; pointer-events: none; opacity: calc(1 - var(--dark)); }
${CARD} .card::before { z-index: -1; box-shadow: -5px 2px 30px 3px rgba(${LAMP}, 0.42), 0 0 9px rgba(${HEART}, 0.5); }
${CARD} .card::after { background: linear-gradient(104deg, rgba(${LAMP}, 0.36), rgba(${LAMP}, 0.1) 34%, rgba(${LAMP}, 0) 58%, rgba(${NIGHT}, 0.1)); }
:is(${CARD}, ${FLOWN}) .card-window { opacity: calc(1 - 0.66 * var(--dark)); }
${DARK} .card-kind { color: #e8f3f9; }
/* What a card costs is written on a flame of the dish, and on a cold one where the dish has too few. */
:is(${CARD}, ${FLOWN}) .card-cost.card-cost, .ph-slot .ph-cost.ph-cost { background: ${dims(FLAME, "#0e1b36")}; color: ${dims("#2b1430", "#e8f3f9")}; border: 1.5px solid ${dims("#a8611f", "#7090ae")}; }
body[data-page-kind="fight"] :is([data-region="fight"], [data-fx="card"], [data-drag-ghost], [data-drag-back]) .card-cost.card-cost[data-playable="true"] { background: ${FLAME}; color: #2b1430; border: 1.5px solid #a8611f; }
${UP}${"[data-cant]"} .card-window { opacity: 0.8; }

${CARD} .card-cost { position: relative; z-index: 1; }

:is(${DARK}, .ph-slot[data-dark]) .lock:not([data-lock="sprung"]) { background: none; }

/* The place of a card the dark has taken: where it would float there is only a card-wide piece of deep water. */
${F} > [data-region="lost-to-dark"] { opacity: 1 !important; border: 0 !important; color: #b9d0de !important; place-content: start center !important; padding-top: 112px; background: linear-gradient(to bottom, rgba(4, 8, 22, 0) 22%, rgba(4, 8, 22, 0.55) 46%, rgba(4, 8, 22, 0.72)); -webkit-mask: linear-gradient(90deg, transparent, #000 16% 84%, transparent); mask: linear-gradient(90deg, transparent, #000 16% 84%, transparent); }

/* No word of the hand under 16 px on a page 1728 wide. */
${CARD} .card-kind { font-size: 16px; line-height: 18px; height: 18px; }
/* The narrow face says its name over its picture: over the water, when the card has sunk. (A copy that flies has lost the mark of a name.) */
:is(${CARD}, ${FLOWN}) .card[data-card-spine] > div > .card-window + .display { order: -1; margin-top: 25px; }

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
.dish-flame[data-asked] { rotate: 15deg; --burns: 1.2; }
.dish:has([data-asked]) .dish-flame:not([data-asked]) { opacity: 0.5; }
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
.end-board .lamp-glow { left: -72px; top: -46px; width: 220px; height: 220px; border-radius: 50%; background: radial-gradient(closest-side, rgba(${LAMP}, 0.85), rgba(${LAMP}, 0.3) 42%, rgba(${LAMP}, 0)); }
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
.ph-place[data-dark] { --sink: ${SINKS.phone}px; --dark: 1; }
.ph-place:has(> [data-lifted]) { --sink: -${LIFT}px; transition: --sink 120ms ${RISING}, --dark 200ms ease-out; }
.ph-place > .ph-slot { inset: 0; translate: 0 var(--sink); -webkit-mask: ${PHONE_THROUGH}; mask: ${PHONE_THROUGH}; -webkit-mask-clip: no-clip; mask-clip: no-clip; animation: hand-rides var(--swell, 5s) ease-in-out var(--from, 0s) infinite; }
${SWELL.map(([t, at], i) => `.ph-place:nth-child(${i + 1}) { --swell: ${t}s; --from: -${at}s; }`).join("\n")}
@keyframes hand-rides { 0%, 20%, 100% { transform: translateY(0.5px) rotate(-0.3deg); } 50%, 70% { transform: translateY(-1.5px) rotate(0.3deg); } }
.ph-place > .ph-slot[data-lifted] { animation: none; -webkit-mask: none; mask: none; }
.ph-slot .ph-rest { padding-bottom: ${WET + 2}px; }
/* Its words stay where they stood as it sinks behind them. */
.ph-slot :is(.ph-marks, .ph-name) { position: relative; top: 0; translate: 0 calc(-1 * max(0px, var(--sink))); }
.ph-slot .ph-art { opacity: calc(1 - 0.72 * var(--dark)); -webkit-mask: ${PICTURE}; mask: ${PICTURE}; }
.ph-slot[data-dark] .ph-marks svg { color: inherit !important; }
.ph-slot .card::before { z-index: -1; box-shadow: -2px 1px 14px 2px rgba(${LAMP}, 0.4), 0 0 5px rgba(${HEART}, 0.5); }
.ph-slot .card::after { background: linear-gradient(104deg, rgba(${LAMP}, 0.34), rgba(${LAMP}, 0.1) 34%, rgba(${LAMP}, 0) 58%); }
.ph .water-line { z-index: 14; }
.ph-end { isolation: isolate; }
.ph-end .end-board { inset: -6px -12px -1px -9px; }
.ph-end .end-board .lamp { left: 9px; top: 21%; width: auto; height: 60%; }
.ph-end .end-board .lamp-glow { left: -44px; top: -28px; width: 120px; height: 120px; }

:is([data-region="fight"][data-still]) :is([data-hand-card], [data-hand-card] > *, .ph-place, .ph-slot, .card, .card *, .card-light, .water-line > i, .water-line path, .wick-reach, .dish *, .end-board *), :is([data-region="fight"][data-still]) .card:is(::before, ::after) { animation: none !important; transition: none !important; }
:root[data-frozen] :is([data-hand-card] > *, .ph-slot, .dish *) { animation: none !important; }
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
