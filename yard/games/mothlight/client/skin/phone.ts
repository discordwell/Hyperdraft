// How a phone's pages look. The box is drawn at one px to a px but on the narrowest phones, where it is drawn a little
// smaller (layout/screens.ts): --k makes up for that, so nothing pressed is under 44 px of the glass and no words are
// under 12.

import type { CSSProperties } from "react";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { asText } from "../../../../packages/shell/src/theme/text.ts";
import { LIFT } from "../phone/layout.ts";
import { SHEET } from "./pages.ts";
import { grows } from "./grows.ts";

export const scaled = (box: DesignBox): CSSProperties => ({ "--k": 1 / Math.min(1, box.scale) }) as CSSProperties;

const SMALL = "calc(12px * var(--k, 1))", WORDS = "calc(13px * var(--k, 1))", TAP = "calc(44px * var(--k, 1))";
const NIGHT = "7, 13, 34";
const LAMP = "255, 207, 120";
const MOON = "214, 236, 246";
/** Dark round a word's letters, so it reads over the sky, the moon and the lantern alike. */
const RIM = `text-shadow: 0 0 3px rgb(${NIGHT}), 0 0 6px rgb(${NIGHT}), 0 1px 2px rgb(${NIGHT});`;
/** Farther than any window goes past the box (phone/edges.ts). */
const PAST = 260;
/** What lies over a page dims or hides the scenery past the box too. */
const OVER = (color: string) => `box-shadow: 0 0 0 ${PAST}px ${color};`;

const CSS = `
.ph { user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.ph button { text-transform: none; }

/* What a page needs only now and then */
.ph-bare { background: none !important; border: none !important; padding: 0 8px; min-width: ${TAP}; min-height: ${TAP}; display: inline-grid; grid-auto-flow: column; place-content: center; place-items: center; gap: 5px; color: inherit; }
/* What the card held waits for, over the boat; on the lowest windows the boat's things are dim behind it. */
.ph-says { z-index: calc(var(--z-live) + 2); display: flex; align-items: flex-start; justify-content: center; text-align: center; text-wrap: balance; color: rgb(${LAMP}); font-size: 16px; line-height: 1.12; pointer-events: none; ${RIM} }
.ph:has(.ph-says) .boat > * { opacity: 0.45; }
.ph-relics { display: inline-flex; align-items: center; gap: 3px; min-width: ${TAP}; height: ${TAP}; padding: 0 6px; justify-content: center; }
.ph-relics > span { width: 26px; height: 26px; }
.ph-relics b { font-weight: 400; font-size: 13px; }

/* A figure's numbers */
.ph-plate { display: flex; flex-direction: column; gap: 2px; justify-content: flex-start; pointer-events: none; z-index: var(--z-live); }
.ph-health { display: flex; align-items: center; gap: 4px; height: 20px; }
.ph-health > .display:not(.ph-block) { background: rgba(${NIGHT}, 0.72) !important; font-size: 16px !important; padding: 1px 5px !important; }
/* The most health after its slash, and how many hits. */
.ph-health > .display > span + span, .ph [data-chip-glyph] > span > span { font-size: ${SMALL} !important; }
.ph-block { position: relative; flex: none; width: 24px; height: 25px; display: grid; place-items: center; font-size: 14px; line-height: 1; color: #06182c; font-weight: 700; }
.ph-block[data-long] { width: 32px; }
.ph-block svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.ph-block path { fill: #bfe3ee; stroke: rgb(${NIGHT}); stroke-width: 1.5; }
.ph-block > span { position: relative; }
.ph-chips { display: flex; flex-wrap: nowrap; gap: 3px; height: 20px; align-items: center; font-size: 14px; line-height: 1; }
.ph-chips > span { display: inline-flex; align-items: center; gap: 2px; height: 20px; padding: 0 4px; border-radius: 6px; background: rgba(${NIGHT}, 0.78); color: var(--paper); }
.ph-chips[data-tight] { gap: 1px; font-size: 13px; }
.ph-chips[data-tight] > span { padding: 0 2px; gap: 1px; }
.ph-chips[data-tight] svg { width: 13px; height: 13px; }
.ph-chips[data-tight="most"] > span { padding: 0 1px; gap: 0; }
.ph-chips[data-tight="most"] svg { width: 11px; height: 11px; }
.ph-plate [data-hp-bar] { min-width: 0 !important; }
.ph-chips [data-status="grit"] svg, .ph-chips [data-status="grit"] { color: rgb(${LAMP}); }
.ph-chips [data-status="bleeding"] svg { color: #ff8a96; }
.ph-column { touch-action: manipulation; }
.ph-away { touch-action: manipulation; }

/* The hand */
.ph-slot { position: absolute; }
/* One thin ring: the shell's two, and a glow round them, lay over the name of the card before it. */
.ph-slot[data-lifted] button[data-selected] { outline: none; }
.ph-slot[data-lifted] .card { outline: 3px solid rgb(${LAMP}); outline-offset: -1px; }
/* A card carried off to the sea has left its place, as on the desk. */
[data-carries] .ph-slot[data-lifted] { opacity: 0.3; }
.ph-rest { position: absolute; left: 0; top: 0; bottom: 0; padding: 4px 4px 6px; display: flex; flex-direction: column; align-items: stretch; gap: 1px; color: var(--on-card); pointer-events: none; overflow: hidden; }
.ph-slot .card > svg path + path { display: none; }
.ph-art { flex: 1 1 0; min-height: 0; overflow: hidden; border-radius: 5px 5px 3px 3px; }
/* What a picture is of stands in its middle: a little to the right, out from under the cost. */
.ph-art img { object-position: calc(50% + 6px) 40%; }
.ph-marks { display: flex; flex-wrap: wrap; justify-content: center; column-gap: 5px; font-size: 15px; line-height: 17px; min-height: 17px; flex: none; }
.ph-marks > span { flex: none; display: inline-flex; align-items: center; gap: 2px; white-space: nowrap; }
.ph-marks svg { color: #44607c; }
.ph-marks [data-mark="hit"] svg { color: #b03a48; }
.ph-marks [data-mark="guard"] svg { color: #2b72a8; }
.ph-marks [data-mark="grit"] svg { color: #c06a12; }
.ph-marks [data-mark="bleeding"] svg { color: #b3254a; }
.ph-name { flex: none; display: block; font-size: ${WORDS}; line-height: 1.08; max-height: 3.3em; text-align: center; transform-origin: 0 0; hyphens: manual; }
.ph-name[data-wide] { font-size: calc(14px * var(--k, 1)); }

/* The card held */
.ph-held { pointer-events: auto; filter: drop-shadow(0 6px 14px rgba(0, 0, 0, 0.7)); animation: ph-held 110ms ease-out; }
@keyframes ph-held { from { opacity: 0; transform: translateY(8px) scale(0.96); } to { opacity: 1; transform: none; } }
.ph-up { pointer-events: auto; border-radius: 50%; background: rgba(${NIGHT}, 0.7) !important; border: 1.5px solid rgba(${MOON}, 0.4) !important; color: var(--paper); }
.ph-up[data-on] { background: rgb(${LAMP}) !important; color: #1a1c33; }

.ph-moat { position: absolute; pointer-events: auto; }
/* What a card dragged would do, over the card itself. */
.ph[data-dragging] [data-outcome] { z-index: calc(var(--z-flight) + 1) !important; }

/* Under the left thumb */

/* Under the right thumb */
.ph [data-control="undo"] { min-width: 0; min-height: 0; background: none; border: none; color: var(--paper); font-size: ${WORDS} !important; }
.ph [data-control="undo"]:disabled { opacity: 0.45; }
.ph-stake { display: flex; align-items: center; justify-content: flex-end; }
.ph .ph-on-one { gap: 5px; padding: 2px 6px 2px 4px; border-radius: 9px; font-size: ${WORDS}; line-height: 1.1; }
.ph .ph-on-one b { font-size: calc(20px * var(--k, 1)); }
/* "1–2" beside Undo, which keeps its place. */
.ph .ph-on-one b[data-more] { font-size: calc(15px * var(--k, 1)); }
.ph .ph-on-one:has(b[data-more]) { gap: 3px; padding: 2px 3px; }
.ph .ph-on-one .on-one-gives { gap: 1px; }
.ph .ph-on-one .on-one-gives > span { gap: 3px; }
.ph .ph-end { min-width: 0; min-height: 0; padding: 2px 4px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; border-radius: 14px; background: #17345c; border: 1.5px solid rgba(${MOON}, 0.45); color: var(--paper); line-height: 1.1; }
.ph-end b { font-weight: 400; font-size: 19px; }
.ph-end span { font-size: 14px; }
.ph-end small { font: 500 ${WORDS} var(--font-body); white-space: nowrap; color: var(--line); }
.ph-end[data-tight] { gap: 0; line-height: 1; }
.ph-end[data-tight] b { font-size: 16px; }
.ph-end[data-tight] span { font-size: 13px; }
.ph-end small[data-lit] { color: rgb(${LAMP}); }
.ph-end small[data-out] { color: var(--danger); }
.ph-end [data-falls] { color: #ff9aa4; }
.ph-ask { display: grid; place-items: center; text-align: center; font-size: 16px; color: rgb(${LAMP}); }

/* A card read before it is taken */
.ph-sheet { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 12px; background: rgba(${NIGHT}, 0.93); ${OVER(`rgba(${NIGHT}, 0.93)`)} animation: ph-sheet 240ms linear; }
@keyframes ph-sheet { from { opacity: 0; } to { opacity: 1; } }
.ph-read { flex: none; }
[data-form="phone"] .card-kind { font-size: ${WORDS} !important; }
/* A row's counts hang over its foot, so it lies over the next row and that one's piles. */
[data-form="phone"] .deal { isolation: isolate; }
[data-form="phone"] .deal > div { position: relative; z-index: calc(99 - var(--n, 0)); }
[data-form="phone"] .deck-pile > .count { min-width: 32px; height: 24px; right: -8px; bottom: -10px; font-size: 15px; }
[data-form="phone"] button.ph-card { display: block; padding: 0; border: none; background: none; min-height: 0; }
.ph-becomes { flex: none; width: 58px; display: grid; justify-items: center; gap: 4px; color: rgb(${LAMP}); font-size: 13px; }
.ph-becomes svg { width: 30px; height: 30px; }
.ph-becomes path { fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.ph-becomes small { font-size: 13px; line-height: 1.15; text-align: center; }
.ph-sheet [data-taken] .card { border-radius: 14px; box-shadow: 0 0 0 2px rgba(${LAMP}, 0.85), 0 0 26px 4px rgba(${LAMP}, 0.45); }
.ph-sheet [data-told] { filter: brightness(0.66); }
.ph-deeds { flex: none; align-self: flex-end; width: 136px; margin: 0 0 14px 8px; display: flex; flex-direction: column; gap: 12px; }
.ph-deeds button { width: 100%; min-height: ${TAP}; font-size: 17px; line-height: 1; }
.ph-deeds button.go { min-height: 58px; }
/* A second tap in haste, meant for the card, finds no button under it yet. */
.ph-deeds { animation: ph-wake 250ms; }
@keyframes ph-wake { from, to { pointer-events: none; } }
.ph-deed { display: inline-flex; align-items: center; gap: 4px; }

/* The chart */
.ph .ph-stop { position: absolute; padding: 0; border: 0; background: none; min-width: 0; min-height: 0; display: grid; place-items: center; transition: opacity 160ms; }
.ph .ph-stop svg { filter: drop-shadow(0 0 3px rgb(${NIGHT})); }
.ph .ph-stop .road-ring[data-picked] { border-width: 3px; background: rgba(${LAMP}, 0.16); }
.ph .ph-stop:not([data-opens]) .road-ring { border-color: rgba(${MOON}, 0.6); box-shadow: none; }
.ph-stop-word { position: absolute; top: calc(100% - 3px); left: 50%; transform: translateX(-50%); white-space: nowrap; font-family: var(--font-display); font-size: calc(13px * var(--k, 1)); line-height: 1; color: var(--paper); pointer-events: none; ${RIM} }
.ph-stop-word[data-end] { top: 100%; width: 92px; white-space: normal; text-wrap: balance; text-align: center; }
.ph-note { position: absolute; transform: translateX(-50%); white-space: nowrap; font-size: 17px; color: rgb(${LAMP}); ${RIM} }
.ph-foot { position: absolute; left: 0; right: 0; bottom: 0; display: flex; align-items: center; gap: 14px; padding: 6px 12px 6px var(--boat); ${RIM} }
.ph-foot::before { content: ""; position: absolute; pointer-events: none; z-index: -1; left: ${-PAST}px; right: ${-PAST}px; top: -14px; bottom: ${-PAST}px; background: linear-gradient(to bottom, rgba(${NIGHT}, 0), rgba(${NIGHT}, 0.82) 22px); }
.ph-foot { isolation: isolate; pointer-events: none; }
.ph-foot :is(button, .tokens, .ph-key) { pointer-events: auto; }
.ph-stop[data-stop-been="next"] { z-index: 1; }
.ph-foot > :is(button.go, button.quiet) { flex: none; min-width: 116px; min-height: calc(48px * var(--k, 1)); font-size: 19px; line-height: 1; }
.ph-foot > button.quiet { margin-left: auto; }
.ph-dark button.quiet { margin: 0; }
.ph-key { flex: 1.7 1 0; min-width: 0; display: flex; flex-wrap: wrap; gap: 3px 12px; font-size: calc(13px * var(--k, 1)); }
.ph-key > span { display: inline-flex; align-items: center; gap: 4px; }
.ph-light { flex: 1 1 0; min-width: 0; justify-content: flex-end; }
.ph-says-stop { flex: 1; min-width: 0; display: grid; gap: 1px; line-height: 1.25; font-size: 14px; }
.ph-says-stop b { font-weight: 400; font-size: 18px; line-height: 1.15; }
.ph-says-stop > span { display: flex; flex-wrap: wrap; column-gap: 12px; }

/* The road's pages */
/* The trading boat: she scrolls under the strip and the buttons, and is pressed past the page's empty middle; so is who is at a cove. */
.ph-aboard { overflow: auto; scrollbar-width: none; overscroll-behavior: contain; }
.ph-aboard::-webkit-scrollbar { display: none; }
.shore:is(.shore-cove, :has(> .ph-aboard)) > .shore-page { pointer-events: none; }
.shore:is(.shore-cove, :has(> .ph-aboard)) .shore-foot > * { pointer-events: auto; }
.shore[data-region="fence"][data-sea]::before { background: none; }
/* Dark under the buttons; and under the strip, once a card has gone behind it. */
.ph-aboard-veils { position: absolute; left: ${-PAST}px; right: ${-PAST}px; top: 0; bottom: 0; pointer-events: none; }
.ph-aboard-veils::before, .ph-aboard-veils::after { content: ""; position: absolute; left: 0; right: 0; }
.ph-aboard-veils::before { bottom: ${-PAST}px; height: ${PAST + 70}px; background: linear-gradient(to bottom, rgba(${NIGHT}, 0), rgba(${NIGHT}, 0.8) 32px, rgba(${NIGHT}, 0.94) 70px); }
.ph-aboard-veils::after { top: ${-PAST}px; height: calc(${PAST}px + var(--bar) + 22px); background: linear-gradient(to top, rgba(${NIGHT}, 0), rgba(${NIGHT}, 0.9) 26px); opacity: 0; transition: opacity 200ms; }
.ph-aboard-veils[data-past]::after { opacity: 1; }
[data-form="phone"] .shore .ph-aboard .trader-hangs .deal-card { filter: none; box-shadow: 0 3px 9px rgba(51, 32, 29, 0.55); }
[data-form="phone"] .shore .trader-pick[data-picked] b { color: rgb(${LAMP}); }
.ph-aboard .trader-pick { transition: opacity 140ms; }
.ph-aboard:has([data-picked]) .trader-pick:not([data-picked]) { opacity: 0.55; }
/* The button that leads down shows the same things small. One reached by key is swiped up to. */
.ph-aboard[data-hold-under] [data-offer^="relic/"]:not(:focus-visible) { opacity: 0; pointer-events: none; }
/* Clear of the moon. */
[data-form="phone"] .shore[data-region="cove"] .shore-head { padding-right: 24%; }
[data-form="phone"] button.ph-answer { position: relative; display: grid; gap: 2px; width: 100%; min-height: ${TAP}; padding: 9px 16px 8px; text-align: left; color: var(--pale); font-family: var(--font-body); font-weight: 500; font-size: 14px; line-height: 1.28; }
.ph-answer b { font-weight: 400; font-size: 18px; line-height: 1.12; }
.ph-answer small { display: block; font-size: 13px; color: var(--soft); }
.ph-answer > i { position: absolute; right: 10px; top: 6px; }
.ph-answer[data-picked] b { color: rgb(${LAMP}); }
.ph-answer > :not(em) { transition: opacity 140ms; }
.ph-answer:disabled > i { opacity: 0.55; }
.ph-answer:has(> i) > :not(i) { padding-right: 58px; }
.ph-three > div { position: relative; display: grid; }
[data-form="phone"] .shore .ph-three button.go { position: absolute; left: 50%; bottom: calc(100% + 10px); transform: translateX(-50%); min-width: 150px; min-height: 50px; font-size: 18px; }
.ph-three { display: grid; align-items: end; grid-template-columns: minmax(0, 178px) repeat(2, minmax(0, 250px)); gap: 14px; justify-content: center; width: 100%; padding: 0 12px 6px; }
[data-form="phone"] .ph-three button.ph-answer { text-align: center; padding: 12px; }
[data-form="phone"] .ph-three > [data-for-sale] button.ph-answer { padding: 7px 8px 8px; }
.ph-three > [data-for-sale] .ph-answer b { font-size: 16px; }
.ph-three .tokens { justify-content: center; }
.shore-page[data-wide]:has(.ph-dark) { grid-template-rows: 0 minmax(0, 1fr) 0; }
.ph-dark { width: 100%; height: 100%; display: grid; grid-template-columns: minmax(0, 42fr) minmax(0, 58fr); gap: 12px; }
.ph-dark-gives { min-height: 0; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 10px; padding: 0 0 10px 10px; }
.shore .ph-dark-gives :is(button.go, button.quiet) { min-height: 50px; min-width: 180px; max-width: 100%; font-size: 18px; }
.ph-scrolls { position: relative; min-width: 0; min-height: 0; display: grid; }
.ph-scrolls > [data-below] { -webkit-mask: linear-gradient(#000 calc(100% - 44px), rgba(0, 0, 0, 0.25)); mask: linear-gradient(#000 calc(100% - 44px), rgba(0, 0, 0, 0.25)); }
[data-form="phone"] .shore button.ph-more { position: absolute; left: 50%; bottom: 2px; transform: translateX(-50%); width: ${TAP}; min-width: 0; height: ${TAP}; min-height: 0; padding: 0; display: grid; place-items: center; }
/* The shop's relics, in the hold under its cards; and back up. */
[data-form="phone"] .shore button.ph-finds { display: inline-flex; align-items: center; gap: 3px; padding: 0 16px; }
.ph-finds > svg { transition: transform 200ms; }
.ph-finds[data-seen] > svg { transform: rotate(180deg); }
.ph-dark-asks { min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; display: flex; flex-direction: column; gap: 8px; padding: 2px 12px 12px 0; }
.ph-dark-asks > :first-child { margin-top: auto; }
.ph-dark-asks > :last-child { margin-bottom: auto; }
.ph-dark-asks > * { flex: none; }
.ph-dark-asks h2 { font-size: 24px; line-height: 1.1; ${RIM} }
.ph-dark-asks p { margin: 0 0 2px; font-size: 14px; line-height: 1.3; ${RIM} }
.ph-dark-asks p span { display: block; }
/* The lowest windows: the lanterns' words stand clear of the buttons under them, and three answers fit under the story where they can. */
@media (max-height: 400px) {
  [data-form="phone"] .things[data-of="lantern"] .thing-picture { width: 124px; }
  .ph-dark-asks { gap: 6px; padding: 0 12px 4px 0; }
  .ph-dark-asks h2 { font-size: 21px; line-height: 1; }
  .ph-dark-asks p { margin: -3px 0 0; line-height: 1.2; }
  [data-form="phone"] .ph-dark-asks button.ph-answer { gap: 0; padding: 7px 14px 6px; line-height: 1.25; }
  [data-form="phone"] .ph-dark-asks button.ph-answer:has(> i) { min-height: 64px; }
}
.ph-last { width: 100%; height: 100%; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; display: flex; flex-direction: column; gap: 6px; padding: 0 24px 20px; -webkit-mask: linear-gradient(#000 calc(100% - 18px), transparent); mask: linear-gradient(#000 calc(100% - 18px), transparent); }
.ph-last > * { flex: none; }
.ph-last header { display: flex; align-items: flex-end; gap: 20px; ${RIM} }
.ph-last header > div:first-child { flex: 1; min-width: 0; display: grid; gap: 4px; font-size: 15px; }
.ph-last header > :nth-child(2) { display: grid; justify-items: end; gap: 4px; font-size: 14px; }
.ph-last header p { margin: 0; font-size: 15px; line-height: 1.25; }
.shore .ph-last h1 { font-size: 28px; line-height: 1.05; }
.ph-lost-to { display: grid; justify-items: center; gap: 2px; font-size: 16px; }
.ph-lost-to > span { display: flex; gap: 6px; }
.ph-last-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: ${TAP}; }

/* The pages between fights. Pip's boat lies in the corner of each: what is pressed and read stands beside it. */
[data-form="phone"] .shore:has(> [data-region="boat"]) .shore-foot { padding-left: var(--boat); }
/* A page full of cards has its head beside its buttons, and so has a reward on the lowest windows. */
[data-form="phone"] .shore-page[data-strip] .shore-head { grid-area: 1 / 1 / -1 / -1; position: absolute; pointer-events: none; left: var(--boat); bottom: 0; height: ${TAP}; padding: 0 0 8px 6px; display: flex; align-items: center; gap: 10px; white-space: nowrap; }
[data-form="phone"] .shore-page[data-strip] .shore-head h2 { font-size: 19px; }
[data-form="phone"] .shore-page[data-strip] .shore-head p { margin: 0; }
[data-form="phone"] .shore-page[data-wide][data-strip]:has(> .shore-head) .shore-foot { justify-content: flex-end; padding-right: 12px; }
[data-form="phone"] .shore:not([data-sea]):has(> [data-region="boat"]) .shore-side:not([data-at]) { padding-bottom: 60px; }
/* What is said of the lantern stands beside the boat, not at Pip's feet over it; the head of a low window at the other end then. */
[data-form="phone"] .shore[data-sea]:has(> [data-region="boat"]) .shore-side:not([data-at]) { left: calc(var(--boat) + 6px); width: min(250px, calc(50% - 160px)); top: auto; bottom: 7px; justify-content: flex-start; }
[data-form="phone"] .shore[data-sea] .shore-side:not([data-at]) .stand { align-items: flex-start; text-align: left; }
[data-form="phone"] .shore[data-sea] .shore-side:not([data-at]) .stand-words { min-height: 0; padding: 0; align-items: flex-start; gap: 0; }
[data-form="phone"] .shore[data-sea] .shore-page[data-strip]:not([data-wide]) .shore-head { left: auto; right: 0; padding-right: 14px; }
[data-form="phone"] .shore-page[data-strip] .shore-main { padding-top: 6px; }
/* What is offered on the quay: one line of pictures over one of words, the pictures as large as the longest words leave room for. */
@supports (grid-template-rows: subgrid) {
  [data-form="phone"] .shore-page[data-stand="quay"] .shore-main:has(> .things) { padding-bottom: 6px; }
  [data-form="phone"] .shore-page[data-stand="quay"] .shore-main > .things { min-height: 0; display: grid; grid: minmax(0, 132px) auto / auto-flow minmax(0, 210px); row-gap: 0; }
  [data-form="phone"] .shore-page[data-stand="quay"] .shore-main > .things .thing { display: grid; grid-row: 1 / -1; grid-template-rows: subgrid; place-items: start center; }
  [data-form="phone"] .shore-page[data-stand="quay"] .shore-main > .things .thing-picture { width: auto; height: 100%; }
}
[data-resting] :is(.shore, .road-moving) * { animation-play-state: paused !important; }
[data-form="phone"] .shore-coast { overflow: hidden; }
[data-form="phone"] .shore-page:not([data-wide]) { grid-template-columns: 118px minmax(0, 1fr) 118px; }
[data-form="phone"] ${SHEET} { width: 86% !important; }
[data-form="phone"] .shore { overflow: visible; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
[data-form="phone"] .shore :is(button.go, button.quiet) { min-height: ${TAP}; padding: 0 20px; font-size: 16px; }
/* More below: the row at the foot of what scrolls fades out. */
[data-form="phone"] .shore .deal[data-scrolls] { -webkit-mask: linear-gradient(#000 calc(100% - 18px), transparent); mask: linear-gradient(#000 calc(100% - 18px), transparent); padding-bottom: 18px; overscroll-behavior: contain; }
[data-form="phone"] .shore[data-region="ending"] h1 { font-size: 26px; line-height: 1.2; }
[data-form="phone"] .shore .deal-card[data-gone] { filter: saturate(0.5) brightness(0.6); }
[data-form="phone"] .shore .deal > [data-sold] { visibility: hidden; }
[data-form="phone"] .shore .thing { transition: opacity 140ms; border-radius: 16px; }
[data-form="phone"] .shore .things:has([data-picked]) .thing:not([data-picked]) { opacity: 0.5; }
[data-form="phone"] .shore .things[data-modelled]:has([data-picked]) .thing:not([data-picked]) { opacity: 0.75; }
[data-form="phone"] .shore .thing[data-picked] .thing-words b { color: rgb(${LAMP}); }

/* The title, and what the shell stands in its corner, outside the box that says --k. */
/* Cards this large light the whole glass as they come. */
[data-form="phone"] .deal > * { animation-duration: calc(420ms * var(--pace, 1)), calc(520ms * var(--pace, 1)); }
[data-form="phone"] .harbour nav button { min-height: ${TAP}; }
/* With runs behind Pip the name went over the glass's top edge (2026-12-23): how the last ones went stands beside their row. */
[data-form="phone"] .harbour .title-side { gap: 8px; padding-bottom: 0; }
[data-form="phone"] .harbour .before { grid-template-columns: max-content minmax(0, 1fr); justify-content: start; align-items: center; min-height: 0; gap: 0 14px; }
[data-form="phone"] .harbour .before p { text-wrap: nowrap !important; }
[data-form="phone"] .harbour .before [data-region="record-notice"] { grid-row: 2; grid-column: 1 / -1; }
/* A glass as low as a small phone's under the browser's bars has no height for the run that waits and for how the last ones went. */
@media (max-height: 350px) {
  [data-form="phone"] .harbour .title-side { gap: 4px; }
  [data-form="phone"] .harbour nav { gap: 6px; }
  [data-form="phone"] .harbour nav > .onward { min-height: 48px; margin-bottom: 0; padding-top: 4px; padding-bottom: 8px; }
  [data-form="phone"] .harbour .starts { gap: 4px; }
  [data-form="phone"] .harbour nav .starts button { height: 44px; }
  [data-form="phone"] .harbour nav:has(> .onward) ~ .before { display: none; }
  [data-form="phone"] .harbour .title-side:has(> .first-words) { padding-top: 26px; }
}
/* Nor for the ways aside under the run that waits: the name and their frames were cut (2026-12-25). They stand on the water beside it. */
@media (max-height: 380px) and (min-width: 660px) {
  [data-form="phone"] .harbour nav > .onward ~ .asides { position: absolute; left: calc(var(--wide) + 20px); bottom: 12px; margin: 0; }
}
@media (max-height: 350px) and (max-width: 659px) {
  [data-form="phone"] .harbour .title-side:has(.onward) .name { font-size: 32px; }
}
/* Three deals under the choice of Hard: clear of the glass's sides and of the button, since a press on one sets out. */
[data-form="phone"] .setting-out[data-deals] { gap: 10px; box-sizing: border-box; padding: 0 12px 14px; }
[data-form="phone"] :is([data-region="page-rules"], [data-region="sound"], .left-corner) button { min-width: 64px; min-height: 48px; }

/* The shell's own layers, out to the window's edges */
[data-form="phone"] [data-control="rules"]:not(.string-quay *) { min-width: 48px !important; min-height: 48px !important; }
[data-form="phone"] [data-region^="drawer-"]:not([data-spread]) { box-shadow: ${PAST}px 0 0 var(--ink), 0 ${PAST}px 0 var(--ink), 0 -${PAST}px 0 var(--ink), ${PAST}px ${PAST}px 0 var(--ink), ${PAST}px -${PAST}px 0 var(--ink), -8px 0 24px var(--shadow) !important; border-radius: 0; border-left-color: transparent !important; }

/* What a press says */
/* What the words of a card mean, beside the card: its rule is there to read. */
.tip:has(.ph-rows) [data-explain-card] { display: none; }
.ph-rows { list-style: none; margin: 4px 0 0; padding: 0; display: grid; gap: 6px; font-size: 14px; line-height: 1.3; }
.ph-rows li { display: grid; grid-template-columns: 24px 1fr; gap: 6px; align-items: start; }
.ph-rows li:has(> span:first-child:empty) { grid-template-columns: 1fr; }
.ph-rows li > span:first-child:empty { display: none; }
.tip:has(.ph-rows[data-all]) [data-tip-terms] { display: none !important; }
[data-form="phone"] .tip { --fs-sm: ${asText(14)}; --fs-xs: ${asText(13)}; padding: 8px 12px !important; }
[data-form="phone"] .tip .display { font-size: 17px !important; }
[data-form="phone"] .tip:has(.ph-rows:not([data-listed=""])) { top: 50px !important; max-height: calc(100% - 66px - clamp(92px, 28%, 120px)) !important; }
[data-form="phone"] .tip:has([data-listed^="pip"]) { left: 6px !important; width: calc(37% - 14px); max-width: none !important; }
[data-form="phone"] .tip:has([data-listed="pip and more"]) { width: 50%; }
[data-form="phone"] .tip:has([data-listed="foes"]) { left: calc(37% - 2px) !important; max-width: calc(63% - 6px) !important; }
/* Many rows stand in two columns, and leave more of the page in sight. */
[data-form="phone"] .tip:has([data-listed=""] > :nth-child(3)) { max-width: min(500px, calc(100% - 16px)) !important; }
[data-form="phone"] .tip .ph-rows:not([data-listed^="pip"]):has(> :nth-child(3)) { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 18px; }
/* What the card held would take. */
[data-form="phone"] [data-outcome] { font-size: 18px !important; padding: 1px 8px !important; }
/* A blow's number, in proportion to a smaller sea. */
[data-form="phone"] [data-region="fx"] [data-fx="pop"] span { font-size: 27px !important; -webkit-text-stroke-width: 7px !important; }
`;

let installed = false;

export function installPhoneCss(doc: Document | undefined = globalThis.document): void {
  if (installed || doc === undefined) return;
  installed = true;
  const el = doc.createElement("style");
  el.id = "mothlight-phone";
  el.textContent = grows(CSS);
  doc.head.appendChild(el);
}
