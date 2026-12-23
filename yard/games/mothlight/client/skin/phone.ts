// How a phone's pages look. The box is drawn at one px to a px but on the narrowest phones, where it is drawn a little
// smaller (layout/screens.ts): --k makes up for that, so nothing pressed is under 44 px of the glass and no words are
// under 12.

import type { CSSProperties } from "react";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { LIFT } from "../phone/layout.ts";

export const scaled = (box: DesignBox): CSSProperties => ({ "--k": 1 / Math.min(1, box.scale) }) as CSSProperties;

const SMALL = "calc(12px * var(--k, 1))", TAP = "calc(44px * var(--k, 1))";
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
.ph-shade { position: absolute; left: ${-PAST}px; right: ${-PAST}px; bottom: ${-PAST}px; pointer-events: none; background: linear-gradient(to bottom, rgba(${NIGHT}, 0), rgba(${NIGHT}, 0.62) 30px, rgba(${NIGHT}, 0.86) 150px); }

/* The strip */
.ph-strip { position: absolute; left: 0; right: 0; top: 0; height: ${TAP}; padding: 0 4px; display: flex; align-items: center; gap: 6px; font-size: 15px; color: var(--paper); z-index: var(--z-live); pointer-events: none; ${RIM} }
.ph-strip > * { pointer-events: auto; min-height: ${TAP} !important; min-width: ${TAP} !important; }
.ph-strip svg { filter: drop-shadow(0 0 2px rgb(${NIGHT})); }
.ph-strip > button, .ph-bare { background: none !important; border: none !important; padding: 0 8px; min-width: ${TAP}; min-height: ${TAP}; display: inline-grid; grid-auto-flow: column; place-content: center; place-items: center; gap: 5px; color: inherit; }
.ph-strip > .ph-middle { flex: 1; min-width: 0 !important; min-height: 0 !important; padding-left: 8px; font-size: 14px; color: var(--line); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; pointer-events: none !important; }
.ph-says { color: rgb(${LAMP}); font-size: 16px; }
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
.ph-ringed { border: 2px dashed rgb(${LAMP}) !important; border-radius: 14px; background: rgba(${LAMP}, 0.07) !important; }
.ph-away { touch-action: manipulation; }

/* The hand */
.ph-slot { position: absolute; transition: transform 120ms ease-out; }
.ph-slot[data-lifted] { transform: translateY(-${LIFT}px); }
.ph-slot[data-sunk] { z-index: 0 !important; }
.ph-slot[data-sunk] .card { --card: #10243f; --on-card: #d6ecf6; --card-frame: #41627f; }
.ph-slot[data-sunk] .card-window { opacity: 0.38; }
.ph-slot[data-sunk] > button { -webkit-mask-image: linear-gradient(to bottom, #000 0 91px, rgba(0, 0, 0, 0.24) 104px, rgba(0, 0, 0, 0.2) 100%); mask-image: linear-gradient(to bottom, #000 0 91px, rgba(0, 0, 0, 0.24) 104px, rgba(0, 0, 0, 0.2) 100%); mask-clip: no-clip; -webkit-mask-clip: no-clip; }
.ph-slot[data-sunk] .hand-waterline { bottom: 27px; color: rgba(${MOON}, 0.72); }
.ph-slot:not([data-sunk]) .hand-waterline { bottom: 9px; color: rgba(${LAMP}, 0.78); }
@media (hover: hover) { .ph-slot[data-sunk]:hover { transform: translateY(-18px) scale(1.06); } .ph-slot[data-sunk]:hover > button { -webkit-mask-image: none; mask-image: none; } .ph-slot[data-sunk]:hover .card { --card: #f8f2e1; --on-card: #132033; --card-frame: rgb(${LAMP}); } }
/* One thin ring: the shell's two, and a glow round them, lay over the name of the card before it. */
.ph-slot[data-lifted] button[data-selected] { outline: none; }
.ph-slot[data-lifted] .card { outline: 3px solid rgb(${LAMP}); outline-offset: -1px; }
.ph-rest { position: absolute; left: 0; top: 0; bottom: 0; padding: 4px 4px 6px; display: flex; flex-direction: column; align-items: stretch; gap: 1px; color: var(--on-card); pointer-events: none; overflow: hidden; }
.ph-slot .card > svg path + path { display: none; }
.ph-cost { position: absolute; left: 3px; top: 3px; z-index: 1; min-width: 22px; height: 22px; padding: 0 3px; border-radius: 11px; display: grid; place-items: center; font-size: 16px; line-height: 1; background: #1c3f66; color: var(--paper); box-shadow: 0 0 0 2px var(--card); }
.ph-cost:not([data-live]) { background: #6d7680; color: #d8dde0; }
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
.ph-name { flex: none; display: block; font-size: ${SMALL}; line-height: 1.08; max-height: 3.3em; text-align: center; transform-origin: 0 0; hyphens: manual; }
/* Said of the slot alone: a card that flies is a copy of it, drawn over the page (data-flies). */
.ph-slot .card-cost { box-shadow: 0 0 0 2px var(--card); }
.ph-slot .gem { display: none; }

/* The card held */
.ph-held { pointer-events: auto; filter: drop-shadow(0 6px 14px rgba(0, 0, 0, 0.7)); animation: ph-held 110ms ease-out; }
@keyframes ph-held { from { opacity: 0; transform: translateY(8px) scale(0.96); } to { opacity: 1; transform: none; } }
.ph-up { pointer-events: auto; border-radius: 50%; background: rgba(${NIGHT}, 0.7) !important; border: 1.5px solid rgba(${MOON}, 0.4) !important; color: var(--paper); }
.ph-up[data-on] { background: rgb(${LAMP}) !important; color: #1a1c33; }

.ph-moat { position: absolute; pointer-events: auto; }
/* What a card dragged would do, over the card itself. */
.ph[data-dragging] [data-outcome] { z-index: calc(var(--z-flight) + 1) !important; }

/* Under the left thumb */
.ph-energy { display: flex; align-items: center; justify-content: center; gap: 3px; border-radius: 14px; font-size: 32px; line-height: 1; background: rgba(${NIGHT}, 0.6); color: var(--paper); }
.ph-energy svg { color: #8fd8ea; }
.ph-energy[data-lit] { color: rgb(${LAMP}); box-shadow: 0 0 0 1.5px rgba(${LAMP}, 0.7), 0 0 18px rgba(${LAMP}, 0.35); }
.ph-energy[data-lit] svg { color: rgb(${LAMP}); }
.ph-energy-dish-wrap { position: absolute; display: block; pointer-events: none; }
.ph-hand-energy { width: 62px; height: 74px; }
.ph-hand-energy .hand-energy-count { font-size: 34px; left: 1px; }
.ph-hand-energy .hand-energy-dish { width: 46px; height: 24px; right: 0; }
.ph-hand-energy .hand-energy-flames { right: 0; bottom: 18px; width: 49px; height: 42px; }
.ph-hand-energy .hand-energy-flame { width: 10px; height: 21px; }
.ph-hand-energy .hand-energy-flame[data-last] { width: 13px; height: 32px; }
.ph-hand-energy .hand-energy-smoke { right: 18px; bottom: 46px; }
.ph-piles { display: flex; flex-wrap: wrap; align-content: center; justify-content: center; column-gap: 6px; row-gap: 2px; font-size: 14px; line-height: 18px; color: var(--line); }
.ph-piles > span { display: inline-flex; align-items: center; gap: 2px; }
/* What is still to draw stands over what is spent, however many each is: no number changes its place. */
.ph-piles > [data-zone="draw"] { flex: 0 0 100%; justify-content: center; }

/* Under the right thumb */
.ph [data-control="undo"] { min-width: 0; min-height: 0; background: none; border: none; color: var(--paper); font-size: ${SMALL} !important; }
.ph [data-control="undo"]:disabled { opacity: 0.45; }
.ph-stake { display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: 1px; font-size: ${SMALL}; line-height: 1.15; white-space: nowrap; color: var(--line); }
.ph-stake > span:last-child { max-width: calc(100% - 6px); white-space: normal; text-align: right; }
.ph-stake > [data-now] { color: rgb(${LAMP}); }
.ph .ph-end { min-width: 0; min-height: 0; padding: 2px 4px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; border-radius: 8px 12px 10px 8px; background: linear-gradient(160deg, #805b37 0 8%, #b9874c 10% 52%, #70492f 55% 100%); border: 1.5px solid rgba(255, 220, 150, 0.62); color: #fff6dc; box-shadow: inset 0 0 0 1px rgba(44, 28, 22, 0.58), 0 7px 12px rgba(${NIGHT}, 0.7); line-height: 1.1; }
.ph .ph-end[data-lit] { box-shadow: inset 0 0 0 1px rgba(44, 28, 22, 0.58), 0 0 18px rgba(${LAMP}, 0.6); }
.ph-end b { font-weight: 400; font-size: 19px; }
.ph-end span { font-size: 14px; }
.ph-end small { font: 500 ${SMALL} var(--font-body); white-space: nowrap; color: var(--line); }
.ph-end[data-tight] { gap: 0; line-height: 1; }
.ph-end[data-tight] b { font-size: 16px; }
.ph-end[data-tight] span { font-size: 13px; }
.ph-end small[data-lit] { color: rgb(${LAMP}); }
.ph-end small[data-out] { color: var(--danger); }
.ph-end [data-falls] { color: #ff9aa4; }
.ph .ph-warm { background: rgb(${LAMP}); border-color: rgb(${LAMP}); color: #1a1c33; }
.ph-ask { display: grid; place-items: center; text-align: center; font-size: 16px; color: rgb(${LAMP}); }

/* A card read before it is taken */
.ph-sheet { position: absolute; inset: 0; z-index: calc(var(--z-dialog) + 1); display: flex; align-items: center; justify-content: center; gap: 12px; background: rgba(${NIGHT}, 0.93); ${OVER(`rgba(${NIGHT}, 0.93)`)} animation: ph-sheet 240ms linear; }
@keyframes ph-sheet { from { opacity: 0; } to { opacity: 1; } }
.ph-read { flex: none; }
[data-form="phone"] .card-kind { font-size: ${SMALL} !important; }
[data-form="phone"] .deck-pile > .count { min-width: 32px; height: 24px; right: -8px; bottom: -10px; font-size: 15px; }
[data-form="phone"] button.ph-card { display: block; padding: 0; border: none; background: none; min-height: 0; }
.ph-becomes { flex: none; width: 58px; display: grid; justify-items: center; gap: 4px; color: rgb(${LAMP}); font-size: 13px; }
.ph-becomes svg { width: 30px; height: 30px; }
.ph-becomes path { fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.ph-becomes small { font-size: 13px; }
.ph-deeds { flex: none; align-self: flex-end; width: 136px; margin: 0 0 14px 8px; display: flex; flex-direction: column; gap: 12px; }
.ph-sheet button { width: 100%; min-height: ${TAP}; border-radius: 999px; font-size: 17px; line-height: 1; transition: opacity 140ms; }
.ph-sheet button.go { min-height: 58px; background: rgb(${LAMP}); border-color: rgb(${LAMP}); color: #1a1c33; }
.ph-sheet button.quiet { background: rgba(${NIGHT}, 0.5); border-color: rgba(${MOON}, 0.3); color: var(--paper); }
.ph-sheet button:disabled { opacity: 0.5; }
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
.ph-foot { position: absolute; left: 0; right: 0; bottom: 0; display: flex; align-items: center; gap: 14px; padding: 6px 12px; ${RIM} }
.ph-foot::before { content: ""; position: absolute; pointer-events: none; z-index: -1; left: ${-PAST}px; right: ${-PAST}px; top: -14px; bottom: ${-PAST}px; background: linear-gradient(to bottom, rgba(${NIGHT}, 0), rgba(${NIGHT}, 0.82) 22px); }
.ph-foot { isolation: isolate; }
.ph-foot > :is(button.go, button.quiet) { flex: none; min-width: 116px; min-height: calc(48px * var(--k, 1)); border-radius: 999px; font-size: 19px; line-height: 1; }
.ph-foot > button.go, .ph-dark button.go { background: rgb(${LAMP}); border-color: rgb(${LAMP}); color: #1a1c33; box-shadow: 0 0 20px rgba(${LAMP}, 0.32); }
.ph-foot > button.quiet, .ph-dark button.quiet { background: rgba(${NIGHT}, 0.5); border-color: rgba(${MOON}, 0.3); color: var(--paper); margin-left: auto; }
.ph-dark button.quiet { border-radius: 999px; margin: 0; }
.ph-key { flex: 1.7 1 0; min-width: 0; display: flex; flex-wrap: wrap; gap: 3px 12px; font-size: calc(13px * var(--k, 1)); }
.ph-key > span { display: inline-flex; align-items: center; gap: 4px; }
.ph-light { flex: 1 1 0; min-width: 0; display: grid; gap: 2px; text-align: right; text-wrap: balance; font-size: calc(13px * var(--k, 1)); line-height: 1.25; color: var(--line); }
.ph-light [data-lit] { color: rgb(${LAMP}); }
.ph-says-stop { flex: 1; min-width: 0; display: grid; gap: 1px; line-height: 1.25; font-size: 14px; }
.ph-says-stop b { font-weight: 400; font-size: 18px; line-height: 1.15; }
.ph-says-stop > span { display: flex; flex-wrap: wrap; column-gap: 12px; }

/* The road's pages */
/* A phone's shop is one column that scrolls: its cards over their prices, then its relics. */
.market { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; max-height: 100%; min-height: 0; overflow-y: auto; scrollbar-width: none; }
.market > .deal { flex: none; max-height: none; }
.tag { display: flex; align-items: center; justify-content: center; gap: 3px; margin-top: 4px; font-family: var(--font-display); font-size: 15px; line-height: 1; }
[data-form="phone"] .market .things { flex: none; padding-bottom: 6px; }
[data-form="phone"] .market .thing-picture { width: 84px; }
[data-form="phone"] .market .thing-words { min-height: 0; }
[data-form="phone"] .tag[data-short] { color: var(--line); opacity: 0.7; }
/* Clear of the moon. */
[data-form="phone"] .shore[data-region="cove"] .shore-head { padding-right: 24%; }
.ph-dear { font-size: 16px; color: rgb(${LAMP}); }
[data-form="phone"] button.ph-answer { position: relative; display: grid; gap: 2px; width: 100%; min-height: ${TAP}; padding: 8px 14px; text-align: left; border: 1.5px solid rgba(${MOON}, 0.26); border-radius: 14px; background: rgba(${NIGHT}, 0.74); color: var(--paper); font-family: var(--font-body); font-weight: 500; font-size: 14px; line-height: 1.28; }
.ph-answer b { font-weight: 400; font-size: 18px; line-height: 1.12; }
.ph-answer small { display: block; font-size: 13px; color: var(--line); }
.ph-answer em { font-size: 13px; }
.ph-answer > i { position: absolute; right: 10px; top: 6px; }
[data-form="phone"] button.ph-answer[data-picked] { border-color: rgb(${LAMP}); background: rgba(${NIGHT}, 0.9); box-shadow: 0 0 16px rgba(${LAMP}, 0.3); }
.ph-answer[data-picked] b { color: rgb(${LAMP}); }
[data-form="phone"] button.ph-answer:disabled { opacity: 1; }
.ph-answer > :not(em) { transition: opacity 140ms; }
.ph-answer:disabled > :not(em) { opacity: 0.55; }
.ph-line { display: grid; grid-template-columns: 18px minmax(0, 1fr); gap: 6px; align-items: start; }
.ph-line[data-cost] { color: #ffb0a6; }
.ph-answer:has(> i) > :not(i) { padding-right: 58px; }
.ph-three > div { position: relative; display: grid; }
[data-form="phone"] .shore .ph-three button.go { position: absolute; left: 50%; bottom: calc(100% + 10px); transform: translateX(-50%); min-width: 150px; min-height: 50px; font-size: 18px; }
.ph-three { display: grid; grid-template-columns: repeat(3, minmax(0, 250px)); gap: 14px; justify-content: center; width: 100%; padding: 0 12px 6px; }
[data-form="phone"] .ph-three button.ph-answer { text-align: center; padding: 12px; }
.shore-page[data-wide]:has(.ph-dark) { grid-template-rows: 0 minmax(0, 1fr) 0; }
.ph-dark { width: 100%; height: 100%; display: grid; grid-template-columns: minmax(0, 42fr) minmax(0, 58fr); gap: 12px; }
.ph-dark-gives { min-height: 0; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 10px; padding: 0 0 10px 10px; }
.shore .ph-dark-gives :is(button.go, button.quiet) { min-height: 50px; min-width: 180px; max-width: 100%; font-size: 18px; }
.ph-scrolls { position: relative; min-width: 0; min-height: 0; display: grid; }
.ph-scrolls > [data-below] { -webkit-mask: linear-gradient(#000 calc(100% - 44px), rgba(0, 0, 0, 0.25)); mask: linear-gradient(#000 calc(100% - 44px), rgba(0, 0, 0, 0.25)); }
[data-form="phone"] .shore button.ph-more { position: absolute; left: 50%; bottom: 2px; transform: translateX(-50%); width: ${TAP}; min-width: 0; height: ${TAP}; min-height: 0; padding: 0; display: grid; place-items: center; border-radius: 50%; border: 1.5px solid rgba(${MOON}, 0.45); background: rgba(${NIGHT}, 0.92); color: var(--paper); }
/* The shop's relics, under its cards and past the fold on most phones. */
[data-form="phone"] .shore button.ph-finds { display: inline-flex; align-items: center; gap: 3px; padding: 0 12px; border-color: rgba(${LAMP}, 0.6); transition: opacity 140ms; }
.ph-finds[data-seen] { opacity: 0; pointer-events: none; }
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
  [data-form="phone"] .ph-dark-asks button.ph-answer { gap: 0; padding: 4px 14px 5px; line-height: 1.25; }
  [data-form="phone"] .ph-dark-asks button.ph-answer:has(> i) { min-height: 62px; }
}
.ph-last { width: 100%; height: 100%; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; display: flex; flex-direction: column; gap: 10px; padding: 16px 24px 24px; -webkit-mask: linear-gradient(#000 calc(100% - 18px), transparent); mask: linear-gradient(#000 calc(100% - 18px), transparent); }
.ph-last > * { flex: none; }
.ph-last header { display: flex; align-items: center; gap: 20px; min-height: 45%; ${RIM} }
.ph-last header > div:first-child { flex: 1; min-width: 0; display: grid; gap: 6px; font-size: 15px; }
/* It begins under the ferry (road/ferry.tsx), and nothing stands over her or Pip until it is drawn up over them. */
.ph-last[data-won] header { min-height: 0; }
/* Who ended it stands under the Rules button of the page's corner. */
.ph-last header > :nth-child(2) { align-self: end; margin-top: 54px; }
.ph-last header p { margin: 0; font-size: 15px; line-height: 1.3; text-wrap: balance; }
.shore .ph-last h1 { font-size: 34px; line-height: 1.05; }
.ph-lost-to { display: grid; justify-items: center; gap: 2px; font-size: 16px; }
.ph-lost-to > span { display: flex; gap: 6px; }
.ph-way { position: relative; height: 50px; color: var(--paper); }
.ph-way i { position: absolute; display: grid; place-items: center; border-radius: 50%; background: rgba(${NIGHT}, 0.9); }
.ph-way i[data-bright] { background: none; filter: drop-shadow(0 0 7px rgb(${LAMP})); }
.ph-way i[data-end] { color: #ff9aa4; box-shadow: 0 0 0 2px #ff9aa4; }
.ph-last-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: ${TAP}; }

/* The pages between fights. A page full of cards has its head in the strip over it, and so has a reward on the lowest windows. */
[data-form="phone"] .shore-page[data-strip] .shore-head { position: absolute; z-index: calc(var(--z-live) + 1); pointer-events: none; left: 150px; right: 210px; top: calc(-1 * var(--bar)); height: var(--bar); padding: 0; display: flex; align-items: center; justify-content: center; gap: 10px; white-space: nowrap; }
[data-form="phone"] .shore-page[data-strip] .shore-head p { margin: 0; }
/* What it is asks for the strip's middle: what is carried is a page away. */
[data-form="phone"] .shore:has(> [data-strip] > .shore-head) :is(.ph-relics, .ph-middle) { visibility: hidden; }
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
[data-form="phone"] .shore [data-region="run-bar"] { background: none; }
[data-form="phone"] .shore [data-region="run-bar"]::before { content: ""; position: absolute; z-index: -1; inset: ${-PAST}px ${-PAST}px 0; pointer-events: none; background: linear-gradient(0deg, transparent, rgba(${NIGHT}, 0.7) ${TAP}); }
[data-form="phone"] [data-region="drawer-deck"] { width: 86% !important; }
[data-form="phone"] .shore { overflow: visible; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
[data-form="phone"] .shore :is(button.go, button.quiet) { min-height: ${TAP}; padding: 0 20px; font-size: 16px; }
[data-form="phone"] .shore .stand-words span, [data-form="phone"] .shore .thing-words .asks, [data-form="phone"] .shore .ways-notes, [data-form="phone"] .shore .way span { font-size: 13px; }
/* More below: the row at the foot of what scrolls fades out. */
[data-form="phone"] .shore :is(.deal, .market)[data-scrolls] { -webkit-mask: linear-gradient(#000 calc(100% - 18px), transparent); mask: linear-gradient(#000 calc(100% - 18px), transparent); padding-bottom: 18px; overscroll-behavior: contain; }
[data-form="phone"] .shore[data-region="ending"] h1 { font-size: 26px; line-height: 1.2; }
[data-form="phone"] .shore .deal-card[data-gone] { filter: saturate(0.5) brightness(0.6); }
[data-form="phone"] .shore .deal > [data-sold] { visibility: hidden; }
[data-form="phone"] .shore .thing { transition: opacity 140ms; border-radius: 16px; }
[data-form="phone"] .shore .things:has([data-picked]) .thing:not([data-picked]) { opacity: 0.5; }
[data-form="phone"] .shore .thing[data-picked] .thing-words b { color: rgb(${LAMP}); }

/* The title, and what the shell stands in its corner, outside the box that says --k. */
/* Cards this large light the whole glass as they come. */
[data-form="phone"] .deal > * { animation-duration: calc(420ms * var(--pace, 1)), calc(520ms * var(--pace, 1)); }
[data-form="phone"] .harbour nav button { min-height: ${TAP}; }
/* Three deals under the choice of Hard: clear of the glass's sides and of the button, since a press on one sets out. */
[data-form="phone"] .setting-out[data-deals] { gap: 10px; box-sizing: border-box; padding: 0 12px 14px; }
[data-form="phone"] :is([data-region="page-rules"], .left-corner) button { min-width: 56px; min-height: 48px; border-radius: 999px; background: rgba(${NIGHT}, 0.5); border-color: rgba(${MOON}, 0.3); }

/* The shell's own layers, out to the window's edges */
[data-form="phone"] [data-wiki-scrim] { ${OVER("var(--ground)")} }
[data-form="phone"] [data-control="rules"] { min-width: 48px !important; min-height: 48px !important; }
[data-form="phone"] [data-region^="drawer-"] { box-shadow: ${PAST}px 0 0 var(--ink), 0 ${PAST}px 0 var(--ink), 0 -${PAST}px 0 var(--ink), ${PAST}px ${PAST}px 0 var(--ink), ${PAST}px -${PAST}px 0 var(--ink), -8px 0 24px var(--shadow) !important; border-radius: 0; border-left-color: transparent !important; }

/* What a press says */
/* What the words of a card mean, beside the card: its rule is there to read. */
.tip:has(.ph-rows) [data-explain-card] { display: none; }
.ph-rows { list-style: none; margin: 4px 0 0; padding: 0; display: grid; gap: 6px; font-size: 14px; line-height: 1.3; }
.ph-rows li { display: grid; grid-template-columns: 24px 1fr; gap: 6px; align-items: start; }
.ph-rows li:has(> span:first-child:empty) { grid-template-columns: 1fr; }
.ph-rows li > span:first-child:empty { display: none; }
.tip:has(.ph-rows[data-all]) [data-tip-terms] { display: none !important; }
[data-form="phone"] .tip { --fs-sm: 14px; --fs-xs: 13px; padding: 8px 12px !important; }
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
  el.textContent = CSS;
  doc.head.appendChild(el);
}
