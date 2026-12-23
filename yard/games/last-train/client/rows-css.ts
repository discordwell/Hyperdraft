// How the board with rows on it looks (rows.tsx): its head, its rows, what is pressed on it, and the wiki's pages where they
// are read there. Everything here is under `.lt-rows`, which only that board has, so the shell's own panel and drawers are
// as they were. `--s`: how wide the parts are, against a desk that has room for all of the board; `--u`: a flap's width
// (board.tsx). The sizes are for the page's own px, a desk's of 1440 by 900: 16 px in the window he plays in is 15.5 here.

import { INK } from "./skin.tsx";
import { SEAM, TURN_MS } from "./board.tsx";
import { WORDS_HEAVY, WORDS_WIDE } from "./letters.ts";

const mix = (a: string, share: number, b: string): string => `color-mix(in srgb, ${a} ${share}%, ${b})`;
/** What stands behind a flap: the board, cut. */
const CUT = mix(INK.slateDeep, 72, INK.plumDeep);
/** A line cut into the board: dark, with its lower edge lit. */
const [CUT_IN, ITS_EDGE] = [mix(INK.plumDeep, 80, INK.slate), mix(INK.steel, 42, INK.slate)];
const LINE = `border-top: 2px solid ${CUT_IN}; box-shadow: inset 0 1px 0 ${ITS_EDGE};`;
const face = (upper: string, lower: string): string => `linear-gradient(${upper} calc(50% - 1px), ${lower} calc(50% - 1px))`;
const DARK = face(mix(INK.white, 6, INK.plumDeep), INK.plumDeep);
const LIT = face(mix(INK.white, 50, INK.bone), INK.bone);

/** A flap with a word on it. `it`: what is one. */
const flap = (it: string): string => `
${it} { position: relative; flex: none; display: inline-grid; place-items: center; box-sizing: border-box; min-width: 44px; min-height: 0; height: var(--press); padding: 0 calc(var(--pad) + .04em) 0 var(--pad); border: 0; border-radius: 4px; background: ${LIT}; box-shadow: inset 0 0 0 1.5px ${INK.boneDim}, 0 2px 0 ${CUT}; color: ${INK.plum}; font: italic 800 var(--says)/1.02 var(--font-display); letter-spacing: 0; word-spacing: .08em; text-transform: uppercase; text-decoration: none; white-space: nowrap; }
${it}::before { content: none; }
${it}::after { content: ""; position: absolute; left: 0; right: 0; top: calc(50% - 1px); height: 2px; background: ${mix(INK.plum, 26, "transparent")}; pointer-events: none; }
@media (hover: hover) { ${it}:hover { color: ${INK.plumDeep}; background: ${face(INK.white, mix(INK.white, 60, INK.bone))}; } }`;

/** The plain buttons the wiki's pages have: to another page, to ask. One that holds a card is the card. */
const PLAIN = `.lt-rows button:not([class], :has([data-card]))`;

export const ROWS_CSS = `
/* The flap that is chosen and the one that was each open anew: two names, so that a change of side is a change of animation. */
@keyframes lt-turns-on { from { transform: scaleY(.42); } }
@keyframes lt-turns-off { from { transform: scaleY(.42); } }
/* Up on its posts, which stand where they are. */
@keyframes lt-comes { from { translate: 0 6%; } }
.lt-post { position: absolute; z-index: var(--z-dialog); width: 25px; box-sizing: border-box; background: ${INK.slate}; border: 3px solid ${INK.plumDeep}; }
[data-form="phone"] .lt-post { width: 12px; border-width: 2px; }
.lt-rows { --edge: 23px; --press: 48px; --pad: calc(var(--s) * 17px); --says: calc(6px + var(--s) * 16px); position: absolute; z-index: var(--z-dialog); display: flex; flex-direction: column; color: ${INK.bone}; font-family: var(--font-body); font-weight: ${WORDS_HEAVY.plain}; font-stretch: ${WORDS_WIDE.most}; font-size: 17.5px; line-height: 1.18; letter-spacing: normal; text-transform: none; outline: none !important; }
[data-form="phone"] .lt-rows { --edge: 8px; --press: 46px; --pad: 9px; --says: 14px; font-size: 12px; line-height: 1.15; }
.lt-rows > header { position: relative; flex: none; display: flex; align-items: center; gap: 10px; height: 88px; padding: 0 var(--edge); }
[data-form="phone"] .lt-rows > header { height: 50px; gap: 6px; padding-right: 3px; }
.lt-rows > header::after { content: ""; position: absolute; left: var(--edge); right: var(--edge); bottom: 0; height: 3px; background: linear-gradient(${CUT_IN} 2px, ${ITS_EDGE} 2px); }
.lt-rows h2, .lt-rows h3 { position: relative; margin: 0; flex: none; }
.lt-rows > header > h2 { margin-right: 14px; }
[data-form="phone"] .lt-rows > header > h2 { margin-right: 6px; }
${flap(".lt-rows .lt-pick")}
/* One that is not taken is dark, and its seam is behind its letters. */
.lt-rows .lt-pick[aria-checked="false"] { background: ${SEAM}, ${DARK}; box-shadow: inset 0 0 0 1.5px ${INK.plum}, 0 2px 0 ${CUT}; color: ${INK.boneDim}; }
.lt-rows .lt-pick[aria-checked="false"]::after { content: none; }
@media (hover: hover) { .lt-rows .lt-pick[aria-checked="false"]:hover { background: ${SEAM}, ${face(mix(INK.white, 12, INK.plumLight), INK.plumLight)}; color: ${INK.white}; } }
.lt-rows[data-turns] .lt-pick[aria-checked="true"], .lt-rows[data-turns] .lt-volume > i[data-on="true"] { animation: lt-turns-on ${TURN_MS * 0.7}ms ease-out; }
.lt-rows[data-turns] .lt-pick[aria-checked="false"], .lt-rows[data-turns] .lt-volume > i[data-on="false"] { animation: lt-turns-off ${TURN_MS * 0.7}ms ease-out; }
.lt-back { width: 13px; height: 13px; margin-left: 6px; border: solid currentColor; border-width: 0 0 4px 4px; transform: rotate(45deg); }
[data-form="phone"] .lt-back { width: 9px; height: 9px; margin-left: 4px; border-width: 0 0 3px 3px; }
/* The way out of it: a plate bolted on, where the flaps are hung. */
.lt-rows .lt-shut { flex: none; margin-left: auto; width: 56px; height: 52px; min-width: 0; min-height: 0; padding: 0 0 3px; border: 0; border-radius: 8px; color: ${INK.plum}; font: italic 800 36px/1 var(--font-display); background: radial-gradient(circle at 9px 9px, ${INK.steel} 0 2.6px, ${INK.plumDeep} 3.1px 4.4px, transparent 4.9px), radial-gradient(circle at calc(100% - 9px) 9px, ${INK.steel} 0 2.6px, ${INK.plumDeep} 3.1px 4.4px, transparent 4.9px), radial-gradient(circle at 9px calc(100% - 9px), ${INK.steel} 0 2.6px, ${INK.plumDeep} 3.1px 4.4px, transparent 4.9px), radial-gradient(circle at calc(100% - 9px) calc(100% - 9px), ${INK.steel} 0 2.6px, ${INK.plumDeep} 3.1px 4.4px, transparent 4.9px), ${INK.bone}; box-shadow: 0 0 0 3px ${INK.plumDeep}, 0 4px 0 2px ${INK.plumDeep}; }
[data-form="phone"] .lt-rows .lt-shut { width: 46px; height: 44px; border-radius: 6px; font-size: 25px; background: ${INK.bone}; box-shadow: 0 0 0 2px ${INK.plumDeep}; }
.lt-rows :is(.lt-pick, .lt-shut) + .lt-shut { margin-left: 10px; }
[data-form="phone"] .lt-rows :is(.lt-pick, .lt-shut) + .lt-shut { margin-left: 2px; }
.lt-rows [data-wiki-head] ~ .lt-pick { margin-left: auto; }
/* Rows. */
.lt-list { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; margin: 0 6px 0 calc(var(--edge) - 9px); padding: 0 calc(var(--edge) - 14px) 0 9px; }
[data-form="phone"] .lt-list { margin: 0 3px; padding: 0 5px; }
.lt-list:has(> .lt-column + .lt-column) { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; align-items: start; }
.lt-row { display: grid; grid-template-columns: calc(var(--s) * 298px) minmax(calc(var(--s) * 490px), max-content) minmax(0, 1fr); align-items: center; gap: 0 calc(var(--s) * 20px); box-sizing: border-box; min-height: clamp(58px, calc(100cqh / var(--rows, 10)), 71px); padding: 4px 0; ${LINE} --u: calc(var(--s) * 21px); }
.lt-column > .lt-row:first-child, .lt-list > .lt-row:first-child { border-top-color: transparent; box-shadow: none; }
.lt-list { container-type: size; }
.lt-row > p { margin: 0; text-wrap: pretty; }
.lt-picks { display: flex; gap: 8px; }
.lt-picks > .lt-pick { min-width: calc(var(--s) * 92px); }
[data-form="phone"] .lt-row { --u: 10.5px; display: flex; justify-content: space-between; gap: 2px 8px; min-height: clamp(54px, calc(100cqh / var(--rows, 5)), 66px); }
[data-form="phone"] .lt-picks { gap: 4px; }
[data-form="phone"] .lt-picks > .lt-pick { min-width: 48px; }
[data-form="phone"] .lt-picks > .lt-pick[data-two] { width: 96px; font-size: 12px; white-space: normal; text-wrap: balance; }
/* On a phone what is said of a row stands under its name, beside what is pressed. */
[data-form="phone"] .lt-row[data-noted] { display: grid; grid-template: auto 1fr / minmax(0, 1fr) auto; }
[data-form="phone"] .lt-row[data-noted] > h3 { align-self: end; }
[data-form="phone"] .lt-row[data-noted] > p { grid-area: 2 / 1; align-self: start; }
[data-form="phone"] .lt-row[data-noted] > :is(.lt-picks, .lt-volume) { grid-area: 1 / 2 / 3 / 3; }
/* A small phone has no width for that: there it stands under both. */
@container (width < 790px) {
  [data-form="phone"] .lt-picks { --pad: 7px; }
  [data-form="phone"] .lt-picks > .lt-pick[data-two] { width: 90px; }
  [data-form="phone"] .lt-row[data-noted] { grid-template: auto auto / minmax(0, 1fr) auto; }
  [data-form="phone"] .lt-row[data-noted] > h3 { align-self: center; }
  [data-form="phone"] .lt-row[data-noted] > p { grid-area: 2 / 1 / 3 / 3; }
  [data-form="phone"] .lt-row[data-noted] > :is(.lt-picks, .lt-volume) { grid-area: 1 / 2; }
}
/* A volume, as many of its flaps bone as it is loud, and the grip that is slid along them. */
.lt-volume { position: relative; flex: none; display: grid; grid-template-columns: repeat(20, 1fr); gap: 2px; width: calc(var(--s) * 440px); height: 40px; margin-left: 2px; --grip: 24px; }
[data-form="phone"] .lt-volume { flex: 0 1 210px; min-width: 0; height: 30px; margin-right: 13px; gap: 1.5px; --grip: 24px; }
.lt-volume > i { border-radius: 2px; background: ${DARK}; box-shadow: inset 0 0 0 1px ${INK.plum}, 0 2px 0 ${CUT}; }
.lt-volume > i[data-on="true"] { background: ${LIT}; box-shadow: inset 0 0 0 1px ${INK.boneDim}, 0 2px 0 ${CUT}; }
.lt-grip { position: absolute; top: -5px; bottom: -6px; width: var(--grip); margin-left: calc(var(--grip) / -2); border-radius: 5px; background: repeating-linear-gradient(90deg, ${INK.plumDeep} 0 2px, transparent 2px 5px) 50% 50% / 12px 45% no-repeat, linear-gradient(${INK.white}, ${INK.steel}); box-shadow: 0 0 0 2.5px ${INK.plumDeep}, 0 4px 0 1.5px ${INK.plumDeep}; pointer-events: none; }
.lt-volume:has(.lt-slider:active) > .lt-grip { background: repeating-linear-gradient(90deg, ${INK.plumDeep} 0 2px, transparent 2px 5px) 50% 50% / 12px 45% no-repeat, ${INK.white}; }
/* The shell's own slider lies over them unseen, its thumb where the grip is: what is dragged, stepped by a key and read out is that. */
.lt-rows .lt-slider { appearance: none; position: absolute !important; left: calc(var(--grip) / -2); top: calc(50% - 24px); width: calc(100% + var(--grip)) !important; height: 48px !important; opacity: 0; }
.lt-slider::-webkit-slider-runnable-track { height: 100%; }
.lt-slider::-webkit-slider-thumb { appearance: none; width: var(--grip); height: 100%; }
.lt-slider::-moz-range-thumb { width: var(--grip); height: 100%; border: 0; border-radius: 0; }
:root[data-input="keys"] .lt-volume:has(:focus-visible) { outline: 3px solid var(--focus); outline-offset: 9px; border-radius: 2px; }
/* A line of the credits. */
.lt-row > [data-credit] { grid-column: 2; max-width: 44em; }
.lt-list[data-list="credits"] .lt-row { grid-template-columns: calc(var(--s) * 298px) minmax(0, 1fr) auto; }
[data-form="phone"] .lt-list[data-list="credits"] .lt-row { display: grid; grid-template: none / 118px minmax(0, 1fr) auto; }
${flap(".lt-rows a[data-control]")}
.lt-rows a[data-control] { color: ${INK.plum} !important; }
/* A list that goes on: a line of holes, and a tab to go on by. */
.lt-rows [data-scroll-more] { margin-inline: 0; background: none !important; border-top: 3px dotted ${INK.boneDim} !important; height: 54px !important; }
.lt-rows [data-scroll-end] { height: 54px !important; }
[data-form="phone"] .lt-rows :is([data-scroll-more], [data-scroll-end]) { height: 48px !important; }
.lt-rows [data-control="scroll-more"] { width: 84px !important; height: 42px !important; border-radius: 6px !important; box-shadow: 0 0 0 3px ${INK.plumDeep} !important; background: ${INK.bone} !important; }
.lt-rows [data-control="scroll-more"]::after { content: none; }
.lt-rows [data-control="scroll-more"] svg { width: 32px; height: 32px; }
[data-form="phone"] .lt-rows [data-control="scroll-more"] { width: 64px !important; height: 44px !important; box-shadow: inset 0 0 0 2px ${INK.plumDeep} !important; }
/* The wiki on it. */
.lt-read { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.lt-rows [data-wiki-head] { flex: 0 1 520px; min-width: 0; }
.lt-rows [data-wiki-head]:empty { display: none; }
.lt-rows [data-wiki-question] { height: var(--press); min-height: 0 !important; font: inherit; font-size: 19px !important; color: ${INK.plumDeep}; background: ${INK.white}; border: 3px solid ${INK.plumDeep}; border-radius: 5px; padding: 0 12px !important; }
.lt-rows [data-wiki-question]::placeholder { color: ${mix(INK.plumLight, 80, INK.plumDeep)}; opacity: 1; }
[data-form="phone"] .lt-rows [data-wiki-question] { font-size: 16px !important; border-width: 2px; padding: 0 8px !important; }
${flap(PLAIN)}
${PLAIN} { padding: 0 var(--pad) !important; min-height: var(--press) !important; font: italic 800 var(--says)/1.02 var(--font-display) !important; text-transform: uppercase !important; }
.lt-rows [data-wiki-body] { margin: 0 6px 0 calc(var(--edge) - 9px); padding: 0 calc(var(--edge) - 14px) 12px 9px; font-size: 17.5px !important; line-height: 1.2 !important; }
[data-form="phone"] .lt-rows [data-wiki-body] { margin: 0 3px; padding: 4px 5px 8px; font-size: 13px !important; line-height: 1.18 !important; }
.lt-lettered { display: flex; flex-wrap: wrap; gap: 3px calc(var(--u) * .62); vertical-align: top; --u: 20px; }
.lt-lettered[data-at="page"] { --u: 27px; }
.lt-lettered[data-at="row"] { --u: 16.4px; }
/* Seventy names on some five hundred flaps: those out of sight keep their room and are drawn as they come to be seen. */
.lt-lettered[data-at="row"] > .lt-flaps { content-visibility: auto; }
[data-form="phone"] .lt-lettered { --u: 12px; }
[data-form="phone"] .lt-lettered[data-at="page"] { --u: 15px; }
[data-form="phone"] .lt-lettered[data-at="row"] { --u: 10.4px; }
.lt-rows :is([data-wiki-page="index"], [data-wiki-typed]) { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 22px; }
[data-form="phone"] .lt-rows :is([data-wiki-page="index"], [data-wiki-typed]) { column-gap: 12px; }
.lt-rows [data-wiki-page="index"] > h3 { grid-column: 1 / -1; margin: 0 0 8px !important; }
[data-form="phone"] .lt-rows [data-wiki-page="index"] > h3 { margin: 0 0 6px !important; }
.lt-rows .wiki-row { display: grid; grid-template-columns: 196px minmax(0, 1fr); column-gap: 8px; align-content: start; padding: 8px 26px 8px 4px; border-top: 0; ${LINE} color: ${INK.bone}; }
[data-form="phone"] .lt-rows .wiki-row { grid-template-columns: 116px minmax(0, 1fr); column-gap: 6px; padding: 5px 17px 5px 3px; }
@media (hover: hover) { .lt-rows .wiki-row:hover { background: ${mix(INK.plumDeep, 26, "transparent")}; } }
.lt-rows .wiki-row > .kw { margin: 0; font-size: inherit; }
.lt-rows .wiki-row::after { content: ""; right: 9px; top: calc(50% - 6px); width: 11px; height: 11px; opacity: 1; transform: rotate(45deg); border: solid ${INK.bone}; border-width: 3px 3px 0 0; }
[data-form="phone"] .lt-rows .wiki-row::after { right: 6px; top: calc(50% - 4px); width: 7px; height: 7px; border-width: 2px 2px 0 0; }
.lt-rows .wiki-row:not(:has(.kw)) { grid-template-columns: minmax(0, 1fr); }
/* What it can do for him stands first, and is pressed: a flap, with what it says beside it. */
.lt-rows .wiki-row[data-wiki-front] { width: max-content; grid-template-columns: auto auto; align-items: center; column-gap: 18px; padding: 10px 12px 10px 0; margin-bottom: 10px !important; border-top-color: transparent; box-shadow: none; }
.lt-rows .wiki-row[data-wiki-front]::after { content: none; }
[data-form="phone"] .lt-rows .wiki-row[data-wiki-front] { padding: 0 8px 0 0; margin-bottom: 6px !important; column-gap: 10px; }
${flap(".lt-rows .wiki-row[data-wiki-front] > .kw")}
/* A page of it: what is said at the left, a line no longer than is read with ease, and what makes and reads it at the right. */
.lt-rows article[data-wiki-page] { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 40px; padding-top: 14px; }
.lt-rows article[data-wiki-page]:has(> [data-wiki-part="lists"]:empty) { grid-template-columns: minmax(0, 46em); }
[data-form="phone"] .lt-rows article[data-wiki-page] { column-gap: 16px; padding-top: 7px; }
/* A name stands beside what it is of, in as many rows as that leaves room for. */
.lt-rows article h3 { display: flow-root; }
.lt-rows article h3, .lt-rows [data-wiki-answer] h3, .lt-rows [data-wiki-like] h3 { margin: 0 0 9px !important; }
[data-form="phone"] .lt-rows :is(article, [data-wiki-answer], [data-wiki-like]) h3 { margin: 0 0 5px !important; }
.lt-rows article section { margin-top: 18px !important; }
.lt-rows article [data-wiki-part="lists"] > section:first-child { margin-top: 0 !important; }
.lt-rows :is([data-wiki-answer], [data-wiki-like]) { max-width: 46em; }
.lt-rows [data-wiki-like] { margin-top: 26px !important; }
[data-form="phone"] .lt-rows [data-wiki-like] { margin-top: 12px !important; }
.lt-rows [data-wiki-answer] { padding-top: 14px; }
[data-form="phone"] .lt-rows [data-wiki-answer] { padding-top: 7px; }
.lt-rows :is([data-wiki-meaning], [data-wiki-beside] h3) { font: italic 800 24px/1.05 var(--font-display) !important; }
[data-form="phone"] .lt-rows :is([data-wiki-meaning], [data-wiki-beside] h3) { font-size: 17px !important; }
/* The odds of a run are a page of their own in a frame (packages/wiki/src/plan/): set into the board. */
.lt-rows iframe { box-sizing: border-box; width: auto !important; margin: 0 16px 14px; border-radius: 6px; box-shadow: 0 0 0 3px ${INK.plumDeep}; }
[data-form="phone"] .lt-rows iframe { margin: 0 5px 5px; }
`;
