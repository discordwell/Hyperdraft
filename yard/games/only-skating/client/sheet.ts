// The page's own rules, over the shell's (packages/shell/src/theme/css.ts `Skin.sheet`): how a button answers a hand, the
// title and the new-run page round her sprayed name, and how one page gives way to the next (turns.ts). It is part of the
// skin's stylesheet, so the title that stands before the script has it too. Colours are the skin's, by name.

import { WAY_BACK } from "../../../packages/shell/src/page.ts";
import { DESK_EDGE, UNDER_SIGN, marginOf } from "./margins.ts";
import { CURVE } from "./pace.ts";
import { STICKERS } from "./stickers.ts";
import { WEAR } from "./worn.ts";
import { TURNS } from "./turns.ts";

/** League Gothic is drawn a quarter larger than a size says (skin.tsx): the size that comes out `px` high. */
const gothic = (px: number): string => `${px / 1.25}px`;
const TITLE = '[data-region="title"]', NEW_RUN = '[data-region="new-run"]';

/** One pull of the can, as a mask for the paint under a word. */
const PULL = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 18" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="8"><path d="M8 12C60 6 150 5 292 9"/></svg>')}")`;

/** Bare letters that answer a hand by their light, and the one bone plate of a page. */
const BARE = "background: none; border: none; border-radius: 4px; padding: 0 4px; margin-inline: -4px; letter-spacing: 0.05em; color: var(--game-bone-dim); opacity: 0.86";
const PLATE = "background: var(--paper); border: none; border-radius: 6px; color: var(--on-paper); letter-spacing: 0.04em; opacity: 1";

/**
 * The title: the shell's own words and controls, laid out under the name (cover.tsx) in the px of a page 1728 by 934. The
 * first control is the plate, NEW RUN beside a run to go on with is larger than the rest, and the rest stand in one row.
 */
const title = `
${TITLE} { display: flex !important; flex-flow: row wrap !important; align-items: center !important; align-content: flex-start; justify-content: flex-start !important; gap: 0 34px !important; padding: 0 !important; inset: 548px 0 0 100px !important; text-align: left !important; }
${TITLE} > .col:not([data-save-refused]), ${TITLE} > .row, ${TITLE} > .col > .col { display: contents !important; }
${TITLE} h1, ${NEW_RUN} h2 { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
${TITLE} p { flex: 1 0 100%; max-width: none !important; font: 400 25px/34px var(--font-body) !important; white-space: nowrap; }
${TITLE}::before, ${TITLE}::after { content: ""; flex: 1 0 100%; order: 2; height: 18px; }
${TITLE}::after { order: 4; }
${TITLE} button { order: 3; ${BARE}; font-size: ${gothic(28)}; }
${TITLE} :is([data-control="new-run"], [data-control="continue"]) { order: 1; margin-top: 58px; height: 74px; font-size: ${gothic(40)}; }
${TITLE} .col > button:first-child { ${PLATE}; width: 340px; margin-inline: 0; font-size: ${gothic(52)}; }
${TITLE} [data-region="past"] { order: 5; flex: 1 0 100%; align-items: flex-start !important; gap: 4px !important; margin-top: 10px; }
${TITLE} [data-region="past"] p { font: 400 18px/24px var(--font-body) !important; }
/* PLAN A RUN stands in the title's row. */
body:has(${TITLE}) [data-region="page-rules"] [data-control="plan"] { display: none; }
body:has(${NEW_RUN}) [data-region="page-rules"] button { ${BARE}; margin-inline: 8px; font-size: ${gothic(26)}; }
[data-form="phone"] ${TITLE} { inset: var(--under-name) 0 0 24px !important; gap: 0 22px !important; }
[data-form="phone"] ${TITLE} p { font: 400 15px/22px var(--font-body) !important; }
[data-form="phone"] ${TITLE} button { font-size: ${gothic(20)}; }
[data-form="phone"] ${TITLE} :is([data-control="new-run"], [data-control="continue"]) { margin-top: 8px; height: 46px; font-size: ${gothic(26)}; }
[data-form="phone"] ${TITLE} .col > button:first-child { width: 210px; font-size: ${gothic(32)}; }
[data-form="phone"] ${TITLE}::before { height: 2px; }
/* Under CONTINUE stands where her run does, and beside the last row how many she has won: neither had room (2026-12-23). */
${TITLE} button:has(> [data-region="goes-on"]) { line-height: 1; }
${TITLE} .col > button:first-child:has(> [data-region="goes-on"]) { font-size: ${gothic(42)}; }
[data-form="phone"] ${TITLE} button:has(> [data-region="goes-on"]) { height: 50px !important; font-size: ${gothic(27)} !important; }
[data-form="phone"] ${TITLE} [data-region="goes-on"] { font-size: 14px; line-height: 16px; }
[data-form="phone"] ${TITLE}::after, [data-form="phone"] ${TITLE} [data-region="last-runs"] { display: none !important; }
[data-form="phone"] ${TITLE} [data-region="past"] { order: 4; flex: none; align-items: center !important; align-self: center !important; margin: 0; }
[data-form="phone"] ${TITLE} [data-region="past"] p { font: 400 14px/20px var(--font-body) !important; }
`;

/** The new-run page: how hard in bare letters, the one she chose with a stroke of the can under it, and START on the plate where no control of the title stood. */
const newRun = `
${NEW_RUN} { align-items: flex-start !important; justify-content: flex-start !important; gap: 14px !important; padding: 0 !important; inset: 330px auto 80px 100px !important; width: 860px; }
${NEW_RUN} [role="radiogroup"] { gap: 44px !important; align-items: flex-start; flex-wrap: nowrap; }
${NEW_RUN} [data-does] p { margin: 12px 0 0; white-space: nowrap; color: var(--game-bone); }
${NEW_RUN} [data-does]:has([data-selected="true"]) ~ [data-does] p, ${NEW_RUN} [data-does]:has(~ [data-does] [data-selected="true"]) p { opacity: 0.86; }
${NEW_RUN} [role="radio"] { ${BARE}; position: relative; height: 56px; font-size: ${gothic(40)}; }
${NEW_RUN} [role="radio"][data-selected="true"] { outline: none; opacity: 1; color: var(--game-bone); }
${NEW_RUN} [role="radio"][data-selected="true"]::after { content: ""; position: absolute; inset: auto -8px -5px; height: 14px; background: var(--game-spray); mask: ${PULL} 0 0 / 100% 100%; animation: skate-pull var(--short) var(--ride-ease) both; }
@keyframes skate-pull { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 -4px 0 0); } }
${NEW_RUN} :is(p, .small) { max-width: 560px !important; text-align: left !important; font: 400 18px/24px var(--font-body) !important; }
${NEW_RUN} [data-region="deals"] { justify-content: flex-start !important; }
${NEW_RUN} [data-region="deal-wall"] { background: none !important; padding: 0 !important; }
${NEW_RUN} > .row:last-child { flex-direction: row-reverse; align-items: center; gap: 34px !important; margin-top: auto; }
${NEW_RUN} [data-control="back"] { ${BARE}; font-size: ${gothic(28)}; }
${NEW_RUN} button[data-control="start"]:not([data-deal]) { ${PLATE}; width: 340px; height: 74px; font-size: ${gothic(52)}; }
[data-form="phone"] ${NEW_RUN} { inset: var(--under-name) auto 12px 24px !important; width: auto; gap: 4px !important; }
[data-form="phone"] ${NEW_RUN} [role="radiogroup"] { gap: 28px !important; }
[data-form="phone"] ${NEW_RUN} [data-does] p { margin-top: 6px; white-space: normal; max-width: 250px !important; }
[data-form="phone"] ${NEW_RUN} [role="radio"] { height: 44px; font-size: ${gothic(28)}; }
[data-form="phone"] ${NEW_RUN} :is(p, .small) { font: 400 15px/19px var(--font-body) !important; max-width: 460px !important; }
[data-form="phone"] ${NEW_RUN} [data-control="back"] { font-size: ${gothic(20)}; }
[data-form="phone"] ${NEW_RUN} button[data-control="start"]:not([data-deal]) { width: 210px; height: 46px; font-size: ${gothic(32)}; }
`;

/**
 * Whatever is a sentence is set in the letters of a card's rule, also in a box of the poster's, and in lines of one length,
 * so that none ends on two words by themselves (the owner's nits, 2026-12-23); and no line of a page on a desk stands under 16 px (lead, 2026-12-23).
 */
const letters = `
[data-form] { text-wrap-style: balance; }
[data-words="rules"], [data-region="wants-out"] span:not(.display) { font-family: var(--font-body); letter-spacing: normal; }
[data-form="desk"] .small { font-size: 16px; }
[data-form="desk"] :is([data-words="rules"], [data-road-sign], [data-region="wants-out"] span:not(.display)) { --fs-sm: 16px; }
`;

/** The live picture comes up over the still of her in one short fade, and no second one of the shell's. */
const picture = `[data-region="cover-picture"] > div:has([data-cinema="title"]) { animation: none !important; }`;

/** A picture of the story comes slowly nearer while it stands. The way on is the bone plate of the pages before it, and beside it stand bare letters as there. */
const INTRO = '[data-region="intro"]';
const story = `
${INTRO} button { ${BARE}; font-size: ${gothic(28)}; }
${INTRO} [data-control="intro-continue"] { ${PLATE}; width: 260px; height: 64px; margin-inline: 0; font-size: ${gothic(44)}; }
[data-form="phone"] ${INTRO} button { font-size: ${gothic(20)}; }
[data-form="phone"] ${INTRO} [data-control="intro-continue"] { width: 150px; height: 44px; font-size: ${gothic(28)}; }
[data-region="intro-picture"], [data-region="scene-picture"] { overflow: hidden; }
:is([data-region="intro-picture"], [data-region="scene-picture"]) > div > :first-child { animation: skate-nearer 6000ms linear both; }
@keyframes skate-nearer { to { scale: 1.04; } }
`;

/** Over a button it is lighter and 1 px up; pressed, darker and 2 px down on that frame. A card and a thing on a shelf answer in their own way. */
const PLAIN = "button:not(:disabled, [data-hand-card] *, [data-own-touch], :has([data-card]))";
/** The cards a won fight offers: the one under the pointer comes forward and the others stand back. */
const ROW = '[data-region="reward"] > [data-zone="reward"]';
const buttons = `
button { transition: translate var(--let-go) ease-out, filter var(--let-go) ease-out, opacity var(--let-go) ease-out, color var(--let-go) ease-out; }
@media (hover: hover) {
  button:hover:not(:disabled) { outline: none; }
  ${PLAIN}:hover { translate: 0 -1px; filter: brightness(1.22); opacity: 1; transition-duration: var(--grab); }
  ${ROW} > button { transition: scale var(--grab) var(--ride-ease), opacity var(--grab) linear; }
  ${ROW} > button:hover { scale: 1.06; z-index: 1; }
  ${ROW}:has(> button:hover) > button:not(:hover) { filter: brightness(0.72); }
}
${PLAIN}:active { translate: 0 2px; filter: brightness(0.8); transition-duration: 0s; }
button[data-selected="true"]:focus-visible { outline: 3px solid var(--focus); }
`;

/** The plate of a Bailiff who has been paid goes as he does (fallen.tsx `PLATE_GOES`). */
const leaves = `
@keyframes skate-plate-goes { to { opacity: 0; } }
`;

/**
 * The kerb (kerb.tsx, kerb-bar.tsx). The rules' and the settings' buttons are the shell's own: they stand after the map in
 * the row's order, bare, and what she owns lies on their signs: a scrap with a question painted on it, and her radio. The
 * way on is the whole of its tail.
 */
const RUN = '[data-region="kerb"] [data-region="run-bar"]', ON = '[data-region="tail"] > button';
/**
 * A foe's part of the stone (kerb-fight.tsx `StonePlate`). His number and his bar beside it stand on one foot. On a desk what
 * is stuck to him stands over the bar and his Block's shield over its left end: neither takes from it (the owner's sheet,
 * 2026-12-24). On a phone his marks are over the iron.
 */
const FOES = '.plate[data-plate-owner="enemy"]';
const LAID = { desk: `[data-form="desk"] [data-region="fight"] ${FOES} :has(> :first-child > [data-hp-bar])`, phone: `[data-form="phone"] [data-region="fight"] ${FOES} :has(> [data-hp-bar])` } as const;
/** That row, and what stands in it: on a desk the kit has it a row deeper. */
const row = (of: string, form: keyof typeof LAID): string => { const at = LAID[form], its = form === "desk" ? `${at} > :first-child` : at; return `
${at} { display: grid !important; grid-template-columns: auto var(--foe-wide); gap: 0 var(--foe-gap) !important; justify-content: center; align-content: end; align-items: end !important; height: var(--foe-feet); }
${form === "desk" ? `${its} { display: contents !important; }` : ""}
${its} > [data-hp] { grid-area: 1 / 1; line-height: 0.86 !important; margin-bottom: calc(-0.07em - 3px) !important; }
${its} > [data-hp-bar] { grid-area: 1 / 2; min-width: 0 !important; width: 100%; }
${its} > [data-scrape] { grid-area: 1 / 2; align-self: end; z-index: 1; }
${its} > :not([data-hp], [data-hp-bar], [data-scrape], [data-status-row]) { grid-area: 1 / 2; z-index: 1; justify-self: start; margin: 0 0 -2px -4px !important; scale: var(--foe-shield); transform-origin: 0 100%; }
${of}`; };
/** What ends the turn, each a thing she lays a hand on: her board's tail tips under it, a strip of paper lifts; pressed, both give. */
const RIDES = "[data-tail]:not(:disabled)", LANDS = "[data-land] > *";
const kerb = `
${RUN} > :is([data-control="rules"], [data-control="settings"]) { flex: none; background: none; color: var(--game-bone); }
${RUN} > [data-control="rules"] { order: 1; width: calc(var(--radio-w) * 0.62); min-width: 28px; padding: 0 !important; font-size: 0 !important; background: var(--help) 50% 50% / contain no-repeat; }
${RUN} > [data-control="settings"] { order: 2; width: var(--radio-w); padding: 0 !important; font-size: 0 !important; background: var(--radio) 50% 50% / contain no-repeat; }
/* What opens something does so with a card picked up too: the stage lies over the kerb then, and a press on it plays the card. */
[data-region="fight"] ${RUN} > button { z-index: calc(var(--z-live) + 1); }
${RUN} > [data-deal] { order: 4; }
${RUN} > span:empty:not([data-region], [aria-hidden]) { order: 5; }
${RUN} > .small { order: 7; }
[data-form="phone"] ${RUN} > [data-control="rules"] { display: none; }
${ON} { flex: 1; height: 100%; min-height: 0; box-sizing: border-box; padding: 0 22px 12px 38px; border: none; background: var(--tail) 0 0 / 100% 100% no-repeat; color: var(--game-bone); font-family: var(--font-display); font-size: 56px; line-height: 1; letter-spacing: 0; text-transform: uppercase; white-space: nowrap; text-shadow: 0 2px 3px var(--game-night); }
[data-form="phone"] ${ON} { padding: 0 16px 6px 22px; font-size: 27px; }
/* What takes a thing has its price on it too, and is the wider for it: the word stands clear of the bolts. */
[data-form="desk"] [data-region="closer"] ${ON} { padding-left: 50px; }
/* The question is a line of ink on the rules' paper, in the page's own letters. */
[data-wiki-ask] [data-wiki-question] { font: inherit; font-size: 18px !important; border: none; border-bottom: 2px solid currentColor; border-radius: 0; background: none; color: inherit; }
[data-form="phone"] [data-wiki-ask] [data-wiki-question] { font-size: 16px !important; }
[data-wiki-question]::placeholder { color: inherit; opacity: 0.6; }
/* What she can't take yet lies over the page's own way on all the same: the board whole, its word dim. */
[data-region="closer"] ${ON}:disabled { opacity: 1; color: color-mix(in srgb, var(--game-bone) 42%, transparent); }
[data-region="closer"] [data-control="${WAY_BACK}"] { ${BARE}; font-size: ${gothic(34)}; }
[data-form="phone"] [data-region="closer"] [data-control="${WAY_BACK}"] { font-size: ${gothic(24)}; }
@keyframes skate-peels { 0%, 42% { opacity: 0.5; } 100% { opacity: 0; } }
[data-region="fight"] .plate { border-color: transparent; background: none; }
[data-region="fight"] .plate > button { background: none !important; }
[data-region="fight"] [data-aimed] .plate > button { background: color-mix(in srgb, var(--hot) 16%, transparent) !important; }
/* The lesson's words hang under the place's sign on her side of a desk and end before the foes begin: a tall man's signs stand at the page's top. */
[data-region="lesson"][data-form="desk"] { top: ${UNDER_SIGN}px; left: ${DESK_EDGE}; transform: none; max-width: 41%; flex-wrap: wrap; justify-content: space-between; gap: 2px 20px; padding: 4px 6px 8px 16px; }
[data-region="lesson"][data-form="desk"] > p { order: 1; flex: 1 0 100%; }
/* On a phone too they stand on her side, beside what the foes will do, in one row; the last step's stand low, by the shell. */
[data-region="lesson"][data-form="phone"]:not([data-low]) { left: ${marginOf(0, true)}px; transform: none; max-width: calc(48% - ${marginOf(0, true)}px); }
[data-region="lesson"][data-form="phone"]:not([data-low]) > span { flex-direction: column; align-items: flex-start; gap: 0; }
/* While she lands, the sum at her side (sum.tsx) is the only one: the stone is empty (the owner's sheet, 2026-12-24). */
[data-region="fight"] [data-goes=""]:is([data-zone="line"], :has([data-zone="line"])) { transition: opacity 120ms linear; }
[data-region="fight"][data-lands] [data-goes=""]:is([data-zone="line"], :has([data-zone="line"])) { opacity: 0; }
/* Red paint on the stone, worn (the owner's sheet, 2026-12-24: these reds), in a trough that is dark where it has run out. */
[data-region="fight"] ${FOES} [data-hp-bar] { height: var(--foe-bar) !important; border: none !important; border-radius: 0 !important; background: #0a0d13 !important; box-shadow: inset 0 2px 3px #000, 0 1px 0 rgba(150,178,210,.28); }
[data-region="fight"] ${FOES} [data-hp-bar] > span:not([data-hp-lost], [data-hp-soon], [data-hp-cut]) { background: linear-gradient(#f04a5c, #e02c42 35%, #b81c30) !important; mask: ${WEAR}; }
[data-region="fight"] ${FOES} { align-items: flex-start !important; padding: 0 !important; border: none; }
[data-region="fight"] ${FOES} > button { display: flex; align-items: flex-start; padding: 0 !important; }
${row(`${LAID.desk} > [data-status-row] { grid-area: 1 / 2; min-height: 0 !important; width: max-content; justify-self: center; margin: -40px -60px var(--foe-bar) !important; padding-bottom: 2px; flex-wrap: nowrap !important; }`, "desk")}
${row(`${LAID.phone} > [data-status-row] { position: absolute; left: 0; bottom: calc(100% + var(--iron)); width: max-content; max-width: 100%; }`, "phone")}
[data-form="phone"] ${FOES} { position: relative; }
[data-tail] { transform-origin: 0 70%; transition: transform .12s ease-out, filter .12s ease-out !important; }
${LANDS} { transition: translate .12s ease-out; }
@media (hover: hover) { ${RIDES}:hover { transform: rotate(-1.6deg) translateY(-4px); } [data-land]:hover > * { translate: 0 -5px; } }
[data-land][data-points] > * { translate: 0 -5px; }
[data-tail]:not(:disabled):active { transform: rotate(1deg) translateY(3px); transition-duration: 0s !important; }
[data-land]:active > * { translate: 0 2px; transition-duration: 0s; }
/* UNDO is a strip of paper, there only while there is something to take back. */
[data-undo] button { background: var(--paper-of), #e9dfc6 !important; background-blend-mode: multiply !important; color: #171b25; clip-path: polygon(0 5%,99% 0,100% 95%,1% 100%); line-height: 1; transition: transform .12s ease-out; }
[data-undo] button svg { width: var(--sign); height: var(--sign); }
[data-undo] button:disabled { visibility: hidden; }
@media (hover: hover) { [data-undo] button:hover { transform: rotate(-2deg) translateY(-4px); filter: none; translate: none; } }
[data-undo] button:active { transform: translateY(2px); }
`;

/**
 * What is not to be had does what a board does with its wheels locked (ui/refused.ts of the shell says when): it rolls
 * off, the wheels lock and its nose goes down as they drag, the tail drops, and it rolls back. `ui.no` is its sound.
 */
const refused = `
@keyframes yard-refused {
  0% { translate: 0 0; rotate: 0deg; animation-timing-function: ${CURVE.ride}; }
  16% { translate: 8px 0; rotate: 0deg; animation-timing-function: ease-out; }
  23% { translate: 10px 1px; rotate: 2.4deg; animation-timing-function: ease-out; }
  48% { translate: 14px 1px; rotate: 2.6deg; animation-timing-function: ${CURVE.fall}; }
  55% { translate: 14px 0; rotate: 0deg; animation-timing-function: cubic-bezier(.4,0,.3,1); }
  100% { translate: 0 0; rotate: 0deg; }
}
[data-refused] { animation: yard-refused var(--roll, 380ms) linear; }
`;

export const SHEET = [letters, STICKERS, leaves, refused, buttons, kerb, title, newRun, picture, story, TURNS].join("\n");
