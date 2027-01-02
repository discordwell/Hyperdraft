// The page's own rules, over the shell's (packages/shell/src/theme/css.ts `Skin.sheet`): how a button answers a hand, the
// title and the page of boards round her sprayed name, and how one page gives way to the next (turns.ts). It is part of the
// skin's stylesheet, so the title that stands before the script has it too. Colours are the skin's, by name.

import { CORNER_KEY } from "../../../packages/shell/src/app/corner.ts";
import { asText, sheetAsText } from "../../../packages/shell/src/theme/text.ts";
import { FILLS } from "../../../packages/shell/src/ui/press-fill.ts";
import { DOWN } from "../../../packages/shell/src/ui/pressed.ts";
import { CURVE } from "./pace.ts";
import { DRAWER } from "./shape.tsx";
import { KIND_WORD } from "../mechanics/line/say.ts";
import type { Kind } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { OPENING_SHEET } from "./opening.tsx";
import { STICKERS } from "./stickers.ts";
import { icons } from "./skin/flat.ts";
import { PALETTE, STICKER } from "./skin/inks.ts";
import { WEAR } from "./worn.ts";
import { TURNS } from "./turns.ts";
import { WENT_THERE } from "./pointed.ts";
import { letters as read } from "./unit.ts";

/** League Gothic is drawn a quarter larger than a size says (skin.tsx): the size that comes out `px` high. */
const gothic = (px: number): string => `${px / 1.25}px`;
const TITLE = '[data-region="title"]', NEW_RUN = '[data-region="new-run"]';

/** One pull of the can, as a mask for the paint under a word. */
const PULL = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 18" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="8"><path d="M8 12C60 6 150 5 292 9"/></svg>')}")`;

/** Bare letters that answer a hand by their light, and the one bone plate of a page. */
const BARE = "background: none; border: none; border-radius: 4px; padding: 0 4px; margin-inline: -4px; letter-spacing: 0.05em; color: var(--game-bone-dim); opacity: 0.86";
const PLATE = "background: var(--paper); border: none; border-radius: 6px; color: var(--on-paper); letter-spacing: 0.04em; opacity: 1";
/** A way to a run that is not the lit one: a plate's outline. */
const OUTLINE = "border: none; border-radius: 6px; background: color-mix(in srgb, var(--back) 60%, transparent); box-shadow: inset 0 0 0 2px var(--game-bone-dim); color: var(--game-bone); letter-spacing: 0.04em; opacity: 1";

/** A stroke of the can, pulled under a word and clear of its letters. */
const STROKE = `content: ""; position: absolute; inset: auto var(--stroke-sides, 26px) var(--stroke, 3px); height: var(--stroke-high, 13px); background: var(--game-spray); mask: ${PULL} 0 0 / 100% 100%; animation: skate-pull var(--short) var(--ride-ease) both; pointer-events: none;`;
/** The title's smallest lines: as large as the rest of it is drawn, but never under 13 px of the glass (`--k`, cover.tsx). */
const LINE = `max(${asText(18)}, calc(${asText(13)} / var(--k, 1)))`;
const LAST = `${TITLE} [data-region="last-runs"]`, STREAK = `${TITLE} [data-region="streak"]`, WAIT = `${TITLE} [data-region="boards-wait"]`;
const WAYS = `${TITLE} [data-row="ways"]`, QUIET = `${TITLE} [data-row="quiet"]`, SAID = `${TITLE} [data-row="said"]`;

/**
 * The title (title.tsx), laid out under the name (cover.tsx) in the px of a page 1728 by 934: REGULAR, HARD and TUTORIAL
 * side by side and of one size, the lit one told by its bone alone; CONTINUE, the largest, over them (before them on a
 * phone). The can marks the one under the hand and one pressed before the script stood, and paints the whole of the one
 * that asks, which keeps its place and its size; what is given up lies under it.
 */
const title = `
${TITLE} { position: absolute; inset: 548px 0 0 100px; display: flex; flex-direction: column; align-items: flex-start; text-align: left; }
${TITLE} h1, ${NEW_RUN} h2 { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
${TITLE} p { margin: 0; max-width: 880px !important; text-align: left !important; font: 400 ${LINE}/1.33 var(--font-body) !important; }
${TITLE} > p { max-width: none !important; font: 400 25px/1.36 var(--font-body) !important; white-space: nowrap; }
${WAYS} { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 18px; width: 636px; margin-top: 58px; }
${WAYS}:has([data-control="continue"]) { margin-top: 20px; }
${WAYS} button { position: relative; flex: none; width: 200px; height: 74px; margin: 0; padding: 0; ${OUTLINE}; font-size: ${gothic(50)}; line-height: 1; white-space: nowrap; }
${WAYS} [data-lit] { ${PLATE}; box-shadow: none; }
${WAYS} [data-control="continue"] { width: 340px; margin-right: 200px; font-size: ${gothic(44)}; }
${WAYS} [data-region="goes-on"] { font-size: ${LINE}; line-height: 1.15; }
${WAYS} :is(button:focus-visible, [data-kept-press]):not([data-asking])::after, ${QUIET} [data-kept-press]::after { ${STROKE} }
@media (hover: hover) { ${WAYS} button:hover:not([data-asking])::after { ${STROKE} } }
${TITLE} [data-kept-press] { translate: 0 2px; }
${WAYS} [data-asking] { background: var(--game-spray); box-shadow: none; color: var(--on-paper); }
${WAYS} [data-start-line] { position: absolute; left: 0; top: calc(100% + 8px); width: max-content; max-width: 520px; color: var(--game-bone); letter-spacing: normal; text-align: left; text-transform: none; font: 400 ${LINE}/1.2 var(--font-body); }
${SAID} { min-height: calc(${LINE} * 1.33); margin-top: 18px; }
/* What a way asks lies where that line is, and has its place alone while it asks. */
${WAYS}:has([data-asking]) ~ [data-row="said"] { visibility: hidden; }
${QUIET} { --stroke: -12px; --stroke-sides: -8px; display: flex; align-items: center; gap: 34px; margin-top: 10px; }
${QUIET} button { ${BARE}; position: relative; font-size: ${gothic(28)}; }
/* What she has done, in one row: under CONTINUE a page 934 high has room for no second one. */
${TITLE} [data-region="past"] { display: flex; align-items: center; gap: 30px; margin-top: 8px; }
[data-form="desk"] ${WAYS}:has([data-control="continue"]) ~ [data-row="said"] { margin-top: 6px; }
/* Her last runs, each its foe's head beside its act and its number (last-runs.tsx). */
${LAST} { display: flex; align-items: center; gap: 30px; }
${LAST} > [data-past-run] { display: inline-flex; align-items: center; gap: 10px; }
${LAST} > [data-past-run] > span { display: flex; flex-direction: column; align-items: flex-start; gap: 3px; white-space: nowrap; }
/* The run he kept: its frame stands clear of the mark, which stays where it was, and all of it takes the press, a finger's height on a phone. */
${LAST} > button { position: relative; flex: none; min-width: 0; min-height: 0; margin: 0; padding: 0; ${OUTLINE}; background: none; box-shadow: none; }
${LAST} > button::before { content: ""; position: absolute; inset: -7px -10px; border: 2px solid var(--game-bone-dim); border-radius: 6px; }
@media (hover: hover) { ${LAST} > button:hover::before { border-color: var(--game-bone); } }
${LAST} > button:focus-visible { outline: none; }
${LAST} > button:focus-visible::before { outline: 3px solid var(--focus); outline-offset: 2px; }
${LAST} small { font: 500 ${LINE}/1 var(--font-body); color: var(--game-bone); }
${LAST} b { font-size: ${gothic(34)}; line-height: 0.85; font-weight: inherit; color: var(--game-brass, var(--hot)); }
/* The boards that wait stand behind HARD, their tops over its edge (title.tsx). */
${WAIT} { position: absolute; inset: auto 0 100%; height: 42px; overflow: hidden; display: flex; justify-content: center; pointer-events: none; }
${WAIT} > span { flex: none; width: 100px; height: 100px; margin: -2px -31px 0; }
@keyframes skate-pull { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 -4px 0 0); } }
/* PLAN A RUN and THE STORY stand in the title's row. */
body:has(${TITLE}) [data-region="page-rules"] button { display: none; }
/* The words a fix takes away, on the card as it is (views.tsx, asItGoes). */
[data-region="closer-cards"] [data-idle] { text-decoration: line-through; }
body:has(${NEW_RUN}) [data-region="page-rules"] button { ${BARE}; margin-inline: 8px; font-size: ${gothic(26)}; }
[data-form="phone"] ${TITLE} { inset: var(--under-name) 0 0 24px; --stroke: 1px; --stroke-sides: 12px; --stroke-high: 8px; }
[data-form="phone"] ${TITLE} p { max-width: 500px !important; font: 400 13px/1.385 var(--font-body) !important; }
[data-form="phone"] ${TITLE} > p { max-width: none !important; font: 400 15px/1.467 var(--font-body) !important; }
/* Side by side up to her on a phone, as wide as there is room, their letters with them. */
[data-form="phone"] ${WAYS} { container-type: inline-size; flex-wrap: nowrap; gap: 10px; width: min(410px, 60%); margin-top: 6px; }
[data-form="phone"] ${WAYS}:has([data-control="continue"]) { width: min(480px, 60%); }
[data-form="phone"] ${WAYS} button { flex: 1 1 60px; width: auto; min-width: 0; height: 48px; font-size: calc(7.6cqi / 1.25); }
[data-form="phone"] ${WAYS}:has([data-control="continue"]) button { font-size: calc(5.8cqi / 1.25); }
[data-form="phone"] ${WAYS} [data-control="continue"] { flex: 0 0 31%; margin: 0; }
[data-form="phone"] ${TITLE} [data-region="goes-on"] { font-size: 14px; line-height: 1.143; }
[data-form="phone"] ${WAYS} [data-start-line] { top: calc(100% + 3px); max-width: 330px; font: 400 14px/1.143 var(--font-body); }
[data-form="phone"] ${SAID} { min-height: 18px; margin-top: 4px; }
/* One line in any face: a second pushes the row under it onto the loading bar, and back as the game's own face comes. */
[data-form="phone"] ${SAID} [data-region="record-notice"] { max-width: none !important; white-space: nowrap; }
[data-form="phone"] ${QUIET} { gap: 22px; margin-top: 0; }
[data-form="phone"] ${QUIET} button { font-size: ${gothic(20)}; }
/* What she has done stands beside the last row of a phone. */
[data-form="phone"] ${TITLE} [data-region="past"] { position: absolute; right: 24px; bottom: 6px; margin: 0; gap: 18px; }
[data-form="phone"] ${LAST} > span { gap: 7px; }
[data-form="phone"] ${LAST} > button::before { inset: -4px -7px; }
[data-form="phone"] ${LAST} small { font-size: 13px; }
[data-form="phone"] ${LAST} b { font-size: ${gothic(24)}; }
[data-form="phone"] ${STREAK} { max-width: 176px !important; text-align: right !important; line-height: 15px !important; }
/* With "+3" between them there is no room for it in one line: THE STORY ends where it would begin. */
[data-form="phone"] ${STREAK}:has(+ [data-region="last-runs"] > button) { max-width: 96px !important; margin: 0 8px 0 0 !important; }
/* A phone has the line of the story over HARD's edge: there they stand on its plate, beside the word. */
[data-form="phone"] ${WAIT} { inset: 7px 4px 0 auto; width: 36px; height: auto; }
[data-form="phone"] ${WAYS} button:has([data-region="boards-wait"]) { padding-right: 28px; }
[data-form="phone"] ${WAIT} > span { zoom: 0.3; }
[data-form="phone"] ${WAYS}:has([data-control="continue"]) [data-region="boards-wait"] { right: 2px; width: 30px; }
[data-form="phone"] ${WAYS}:has([data-control="continue"]) [data-region="boards-wait"] > span { zoom: 0.26; }
`;

/**
 * The page of boards a run on Hard may begin with: hers under the name, two and two on a desk and side by side on a phone,
 * none of them past her hand; at the foot the way back in bare letters and the wall of them all beside it.
 */
const newRun = `
${NEW_RUN} { position: absolute; inset: 330px auto 80px 100px; display: flex; flex-direction: column; align-items: flex-start; gap: 14px; width: 750px; }
${NEW_RUN} :is(p, .small) { max-width: 560px !important; text-align: left !important; font: 400 18px/1.333 var(--font-body) !important; }
${NEW_RUN} [data-region="deals"] { display: grid !important; grid-template-columns: 1fr 1fr; gap: 24px 30px !important; align-self: stretch; }
${NEW_RUN} .board .board-name { font-size: 28px; }
${NEW_RUN} .board .board-says { font-size: ${LINE}; line-height: 1.28; }
${NEW_RUN} [data-row="foot"] { display: flex; align-items: center; gap: 34px; margin-top: auto; }
${NEW_RUN} [data-region="deal-wall"] { background: none !important; padding: 0 !important; }
${NEW_RUN} [data-control="back"] { ${BARE}; font-size: ${gothic(28)}; }
[data-form="phone"] ${NEW_RUN} { inset: var(--under-name) 40% 12px 24px; width: auto; gap: 4px; }
[data-form="phone"] ${NEW_RUN} [data-region="deals"] { grid-template-columns: repeat(4, 1fr); gap: 8px !important; }
[data-form="phone"] ${NEW_RUN} .board .board-name { font-size: 17px; }
[data-form="phone"] ${NEW_RUN} .board .board-says { font-size: 14px; }
[data-form="phone"] ${NEW_RUN} [data-row="foot"] { gap: 18px; }
[data-form="phone"] ${NEW_RUN} :is(p, .small) { font: 400 15px/1.267 var(--font-body) !important; max-width: 460px !important; }
[data-form="phone"] ${NEW_RUN} [data-control="back"] { font-size: ${gothic(20)}; }
`;

/**
 * Whatever is a sentence is set in the letters of a card's rule, also in a box of the poster's, and in lines of one length,
 * so that none ends on two words by themselves (the owner's nits, 2026-12-23); and no line of a page on a desk stands under 16 px (lead, 2026-12-23).
 */
const letters = `
[data-form] { text-wrap-style: balance; }
[data-words="rules"], [data-region="wants-out"] span:not(.display) { font-family: var(--font-body); letter-spacing: normal; }
[data-form="desk"] .small { font-size: 16px; }
[data-form="desk"] :is([data-words="rules"], [data-road-sign], [data-region="wants-out"] span:not(.display)) { --fs-sm: ${asText(16)}; }
`;

/** The live picture comes up over the still of her in one short fade, and no second one of the shell's. */
const picture = `[data-region="cover-picture"] > div:has([data-cinema="title"]) { animation: none !important; }`;

/** Under the hand, and from then on until what the press began is seen: let go, it stood lit up as if nobody had pressed it while the next page came. */
const HELD = `:is(:active, [${DOWN}])`;
/** A picture of the story comes slowly nearer while it stands. The way on is the page's tail (story-page.tsx), where the opening's is the shell's own button with its word; over it lie strips of paper, SKIP and the rules. */
const px = (n: number): string => `calc(var(--u, 1px) * ${n})`;
const GO = '[data-region="tail"] > [data-control="intro-continue"]', LEAVES = '[data-region="intro-leave"] button';
const story = `
/* A fight's page under the story comes upright, a card at a time (under.ts). The shell brings every game's page itself (its app/Under.tsx): from its foot up it is 12 to 14 of the browser's programs in one picture here, upright (paintedFrom in intro.ts) 9, 7 and 9, where ours takes 5. So its strips are off on these pages, and there are never two kinds on one. */
div:has(> [data-region="fight"]) { clip: auto !important; }
${GO} { display: grid; place-items: center; box-sizing: border-box; padding: 0 0 ${px(10)} ${px(8)}; font-size: ${px(49.5)}; line-height: 1; text-shadow: 0 0 ${px(7)} rgba(241,235,216,.35); }
[data-form="phone"] ${GO} { padding: 0 0 ${px(9)} ${px(6)}; font-size: ${px(25.3)}; }
${LEAVES} { height: ${px(56)}; min-width: 0; min-height: 0; margin: 0; padding: 0 ${px(20)} !important; border: none; border-radius: 0; background: var(--paper-of), #e9dfc6; background-blend-mode: multiply; color: #171b25; clip-path: polygon(0 5%,99% 0,100% 95%,1% 100%); font-family: var(--font-display); font-size: ${px(33.6)} !important; letter-spacing: 0; line-height: 1; opacity: 1; transition: transform .12s ease-out; }
[data-form="phone"] ${LEAVES} { height: 44px; min-width: 40px; padding: 0 ${px(9)} !important; font-size: ${px(23)} !important; }
@media (hover: hover) { ${WENT_THERE} ${LEAVES}:hover { transform: rotate(-2deg) translateY(-4px); filter: none; translate: none; } }
${LEAVES}${HELD}:not(:disabled) { transform: translateY(2px); filter: brightness(.8); transition-duration: 0s; }
${LEAVES}[${FILLS}]:not(:disabled) { filter: none; }
[data-region="intro-picture"], [data-region="scene-picture"] { overflow: hidden; }
:is([data-region="intro-picture"], [data-region="scene-picture"]) > div > :first-child { animation: skate-nearer 6000ms linear both; }
@keyframes skate-nearer { to { scale: 1.04; } }
`;

/**
 * A drawer is one sheet of paper from the right (the owner's sheet, 2026-12-24): its name on the ink at its top, its letters
 * ink, what can be pressed a strip of paper on it, and what is set a strip of ink. The signs at the corner stand on the ink
 * over it: on a desk a drawer no wider than they are has their height on top of its own head. `INK_LINE`: a line drawn on it.
 */
const SHEET_OF = '[data-region^="drawer-"]:not([data-spread])', SET = '[data-region="drawer-settings"]', CREDITS = '[data-region="drawer-credits"]', INK_LINE = "1.5px solid rgba(23,27,37,.34)";
const drawers = `
/* More of a list is below: a strip of paper with the arrow on it, under a thin line. */
[data-scroll-more] { border-top: 1.5px solid rgba(241,235,216,.2) !important; }
:is([data-control="scroll-more"], [data-control="scroll-back"]) { border: none !important; border-radius: 0 !important; background: #f4ecd8 !important; color: #171b25 !important; clip-path: polygon(0 5%,99% 0,100% 95%,1% 100%); }
${SHEET_OF} { --on-paper: #171b25; --line: rgba(23,27,37,.34); --btn: transparent; --on-btn: #171b25; --btn-frame: transparent; --focus: #171b25; --hp-trough: rgba(23,27,37,.3); border: none !important; border-radius: 0; background: var(--paper-of), #e9dfc6; background-blend-mode: multiply; color: #171b25; box-shadow: -14px 0 34px rgba(9,11,16,.6) !important; }
${SHEET_OF} > .row:first-child { margin: -12px -12px 0; padding: 8px 12px 8px 18px; min-height: 44px; background: #171b25; color: #f1ebd8; --on-btn: #f1ebd8; --focus: #f1ebd8; }
[data-form="phone"] ${SHEET_OF} > .row:first-child { margin: -8px -12px 0; padding-block: 8px 0; }
${SHEET_OF} > .row:first-child h2 { font-size: 32px; }
${SHEET_OF} [data-copies] { color: #f1ebd8 !important; border-color: #f1ebd8 !important; }
${SHEET_OF} [data-scroll-more] { background: none !important; border-top: ${INK_LINE} !important; }
${CREDITS} h3 { font-size: 26px !important; }
${CREDITS} p { font-size: 17px; line-height: 1.35; }
${SET} { width: 420px !important; }
[data-form="desk"] :is(${SET}, ${CREDITS}) { width: 420px !important; top: 0 !important; border-top: var(--corner-h, 0px) solid #171b25 !important; }
${SET} fieldset { border-top: ${INK_LINE} !important; }
${SET} legend { font-size: 26px; }
${SET} fieldset button { min-height: 38px; min-width: 0; padding: 2px 13px; font-size: 23px !important; border: none; border-radius: 0; background: #f4ecd8; color: #171b25; box-shadow: 0 2px 5px rgba(9,11,16,.42); rotate: -.5deg; }
[data-form="phone"] ${SET} fieldset button { min-height: 44px; }
${SET} fieldset button:nth-of-type(even) { rotate: .4deg; }
${SET} fieldset button[data-selected="true"] { background: #171b25; color: #f1ebd8; box-shadow: none; outline: none; }
${SET} fieldset button:focus-visible { outline: 3px solid #171b25; outline-offset: 2px; }
`;

/** Over a button it is lighter and 1 px up; pressed, darker and 2 px down on that frame, and as bright as it is while it fills. A card and a thing on a shelf answer in their own way. */
const PLAIN = 'button:not(:disabled, [data-hand-card] *, [data-own-touch], [data-region="tail"] *, [data-region="over-tail"] *, :has([data-card]))';
const buttons = `
button { transition: translate var(--let-go) ease-out, filter var(--let-go) ease-out, opacity var(--let-go) ease-out, color var(--let-go) ease-out; }
/* The light goes from one way to begin to another with its word: the plate under it is another at once, and a word whose colour ran after it was not to be seen meanwhile. */
[data-row="ways"] button { transition-property: translate, filter, opacity; }
@media (hover: hover) {
  button:hover:not(:disabled) { outline: none; }
  ${PLAIN}:hover { translate: 0 -1px; filter: brightness(1.22); opacity: 1; transition-duration: var(--grab); }
  ${WENT_THERE} [data-raises]:not([data-raised]):has(> button:hover:not(:disabled)) { translate: 0 calc(var(--u, 1px) * -8); }
}
/* What her coin does not reach is dark, as in the hand, and less so while it is read. */
[data-dear] { filter: saturate(.45) brightness(.6); transition: filter .12s ease-out; }
[data-dear]:is(:active, :has(:focus-visible)) { filter: saturate(.7) brightness(.85); }
@media (hover: hover) { [data-dear]:hover { filter: saturate(.7) brightness(.85); } }
/* What is given for nothing (raise.tsx): the one she has chosen is lifted and the others go dark (the owner's sheet, 2026-12-24). */
[data-raises] { transition: translate .12s ease-out, filter .12s ease-out; }
[data-raises][data-raised] { translate: 0 calc(var(--u, 1px) * -16); z-index: 1; }
[data-form="phone"] [data-raises][data-raised] { translate: 0 -7px; }
[data-raises][data-not] { filter: saturate(.6) brightness(.68); }
[data-raises] > button { background: none; color: inherit; }
[data-raises] > button:not(:focus-visible) { outline: none; }
[data-raises] > button:focus-visible { filter: brightness(1.15); }
@keyframes skate-sticks { from { scale: 1.3; opacity: 0; } }
${PLAIN}${HELD} { translate: 0 2px; filter: brightness(0.8); transition-duration: 0s; }
${PLAIN}[${FILLS}] { filter: none; }
/* What she pressed is the one lit thing until the next page stands: the other buttons step back meanwhile (packages/shell/src/app/his-press.ts). */
:root[data-goes-to] button[${DOWN}]:not(:disabled) { filter: none; }
button[data-selected="true"]:focus-visible { outline: 3px solid var(--focus); }
`;

/** The plate of a daemon who has been paid goes as he does (fallen.tsx `PLATE_GOES`). */
const leaves = `
@keyframes skate-plate-goes { to { opacity: 0; } }
`;

/** Where a card is on its way to in her hand nothing of it is seen yet, and it takes no press there: the card seen there does. */
const comes = `[data-hand-place]:has([data-flying]) { pointer-events: none; }
[data-hand-place]:has([data-flying]) :is([data-stale], [data-brings]) { visibility: hidden; }`;

/** The signs at the page's corner (corner.tsx): each lies on whatever the page has there, and the one whose page is open is lit. */
const CORNER = ':is([data-region="corner"], [data-region="sound"])';
const corner = `
${CORNER} :is(img, button > svg, [data-board], [data-value-of]) { filter: drop-shadow(0 1px 1px var(--game-night)) drop-shadow(0 0 5px var(--game-night)); }
${CORNER} :is([aria-pressed="true"], [aria-expanded="true"]) > :is(svg, [data-board]) { filter: drop-shadow(0 0 1px var(--game-bone)) drop-shadow(0 0 6px var(--game-bone)); }
/* What pointing at the two says has their keys in words (corner.tsx): no keycap after them. */
.keycap:is([data-tip-key="${CORNER_KEY.deck}"], [data-tip-key="${CORNER_KEY.map}"]) { display: none; }
/* The map ends on the kerb, which is read under it as on every page. */
[data-drawer-beside]:has(+ [data-region="drawer-${DRAWER.map}"]) { background: none !important; }
`;
/** A run's last page (end.tsx): the ways to the next run stand on the kerb, plates of one size as on the title, the one just played lit; what a board changes of it is said under its name. */
const KEEPS = '[data-region="keeps"]', ENDS = '[data-region="ends-foot"] [data-row="ways"]', PLATES = `${ENDS} > [data-move-on="new-run"]`;
const ending = `
${ENDS} { --stroke-sides: 22px; display: flex; align-items: center; gap: 16px; }
${ENDS} button { flex: none; box-sizing: border-box; }
${PLATES} { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 200px; height: 74px; margin: 0; padding: 0 18px; ${OUTLINE}; font-size: ${gothic(50)}; line-height: 0.9; white-space: nowrap; }
${ENDS} [data-control="again"] { ${PLATE}; box-shadow: none; }
${PLATES}:has(> small) { font-size: ${gothic(42)}; }
${PLATES}:focus-visible::after { ${STROKE} }
@media (hover: hover) { ${PLATES}:hover::after { ${STROKE} } }
${ENDS} small { font: 500 15px/1 var(--font-body); letter-spacing: normal; text-transform: none; }
${ENDS} [data-control="to-title"] { ${BARE}; margin-left: 10px; font-size: ${gothic(30)}; }
[data-form="phone"] ${ENDS} { --stroke: 1px; --stroke-sides: 12px; --stroke-high: 8px; gap: 8px; }
[data-form="phone"] ${PLATES} { min-width: 104px; height: 44px; padding: 0 10px; font-size: ${gothic(30)}; }
[data-form="phone"] ${PLATES}:has(> small) { font-size: ${gothic(24)}; }
[data-form="phone"] ${ENDS} small { font-size: 11px; }
[data-form="phone"] ${ENDS} [data-control="to-title"] { min-height: 44px; margin-left: 2px; font-size: ${gothic(20)}; }
/* The quiet one: a plate's thin outline and letters as dim as TITLE's. */
${KEEPS} button { ${OUTLINE}; box-shadow: inset 0 0 0 1px var(--game-bone-dim); color: var(--game-bone-dim); flex: none; min-height: 0; height: 32px; margin: 0; padding: 0 12px; font-size: ${gothic(26)}; line-height: 1.2; white-space: nowrap; }
@media (hover: hover) { ${KEEPS} button:hover { color: var(--game-bone); box-shadow: inset 0 0 0 1px var(--game-bone); } }
[data-form="phone"] ${KEEPS} button { padding: 0 6px; font-size: ${gothic(17)}; }
/* At the page's top it ends over the title; a finger has more of it. */
${KEEPS}[data-on="top"] button { position: relative; }
[data-form="phone"] ${KEEPS}[data-on="top"] button { height: 28px; }
[data-form="phone"] ${KEEPS}[data-on="top"] button::before { content: ""; position: absolute; inset: -5px -8px -11px; }
${KEEPS}[data-on="kerb"] { position: relative; flex: none; height: 74px; }
${KEEPS}:empty { display: none; }
[data-form="phone"] ${KEEPS}[data-on="kerb"] { height: 44px; }
${KEEPS}[data-on="kerb"] button { height: 100%; min-width: 100px; white-space: pre-line; }
[data-form="phone"] ${KEEPS}[data-on="kerb"] button { min-width: 75px; }
${KEEPS} [data-region="keep-refused"] { flex-direction: row !important; height: 100%; }
/* What it says of a browser with no room lies over the kerb, or beside the button at the page's top. */
${KEEPS} p { width: max-content; max-width: 24em !important; line-height: 1.2; padding: 6px 10px; background: var(--ink); color: var(--game-bone); }
${KEEPS}[data-on="kerb"] p { position: absolute; right: 0; bottom: calc(100% + 14px); text-align: right; }
`;

/** The way on between fights (way-on.tsx), which is the whole of the tail, and what else can be pressed there, on strips of paper over it. */
const ON = '[data-region="tail"] > :where(:not([data-tail-over]))', OVER = '[data-region="over-tail"] > button';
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
${its} > [data-shield] { grid-area: 1 / 2; z-index: 1; justify-self: start; margin: 0 0 calc(var(--u) * -5) calc(var(--u) * -6); }
${of}`; };
/** What ends the turn, each a thing she lays a hand on: her board's tail tips under it, a strip of paper lifts; pressed, both give. */
const TAILS = `:is([data-tail], ${ON})`, RIDES = `${TAILS}:not(:disabled)`, LANDS = "[data-land] > *";
/** The paper of the small strips, and the list UNDO opens held, one of them a line. */
const UNDO_PAPER = "background: var(--paper-of), #e9dfc6 !important; background-blend-mode: multiply !important; color: #171b25; clip-path: polygon(0 5%,99% 0,100% 95%,1% 100%); line-height: 1; transition: transform .12s ease-out;";
const LIST = '[data-region="way-back"] > .tip';
const kerb = `
${ON} { position: absolute; inset: 0; display: block; width: 100%; height: 100%; min-width: 0; min-height: 0; margin: 0; padding: 0; border: none; border-radius: 0; background: var(--tail) 0 0 / 100% 100% no-repeat; clip-path: polygon(2.1% 0, 100% 0, 100% 100%, .4% 100%); color: var(--game-bone); font-family: var(--font-display); letter-spacing: 0; opacity: 1; }
${ON}:focus-visible { outline: none; filter: brightness(1.35); }
/* What her coin does not reach stands on the tail as it is: the tape over it says so (way-on.tsx). */
${ON}:disabled { opacity: 1 !important; border: none; background: var(--tail) 0 0 / 100% 100% no-repeat; color: var(--game-bone); cursor: default; }
${OVER} { pointer-events: auto; min-width: 0; min-height: 0; margin: 0; padding: 0; border: none; border-radius: 0; background: none; transition: transform .12s ease-out; }
[data-form="phone"] ${OVER} { min-height: 44px; }
@media (hover: hover) { ${WENT_THERE} ${OVER}:hover { transform: rotate(-2deg) translateY(-4px); } }
${OVER}${HELD} { transform: translateY(2px); }
/* The question is a line of ink on the rules' paper, in the page's own letters. */
[data-wiki-ask] [data-wiki-question] { font: inherit; font-size: 18px !important; border: none; border-bottom: 2px solid currentColor; border-radius: 0; background: none; color: inherit; }
[data-form="phone"] [data-wiki-ask] [data-wiki-question] { font-size: 16px !important; }
[data-wiki-question]::placeholder { color: inherit; opacity: 0.6; }
@keyframes skate-peels { 0%, 42% { opacity: 0.5; } 100% { opacity: 0; } }
[data-region="fight"] .plate { border-color: transparent; background: none; }
[data-region="fight"] .plate > button { background: none !important; }
[data-region="fight"] [data-aimed] .plate > button { background: color-mix(in srgb, var(--hot) 16%, transparent) !important; }
/* The lesson's words stand where neither she nor what they speak of is, at every step (two eyes, 2026-12-24: over her they hid the trick they asked for,
   and on the wall under her the line they speak of). They hang from the page's top between her and the first foe, and are away while she lands, for the sum climbs there,
   and while they come to her, for whoever strikes her stands there (a phone, 2026-12-24: the captain's head and hammer were under them for his whole blow). */
[data-region="lesson"][data-form="desk"] { left: 29.5%; transform: none; max-width: 15.5%; flex-wrap: wrap; justify-content: space-between; gap: 2px 12px; padding: 4px 6px 8px 14px; }
[data-region="lesson"][data-form="phone"]:not([data-low][data-waits]) { left: 23%; transform: none; max-width: 22.7%; flex-wrap: wrap; justify-content: space-between; gap: 0 8px; padding: 0 4px 5px 10px; }
[data-region="lesson"]:is([data-form="desk"], :not([data-low][data-waits])) > p { order: 1; flex: 1 0 100%; }
body:has([data-region="fight"]:is([data-lands], [data-theirs])) [data-region="lesson"] { visibility: hidden; }
/* The step that asks her to read the place's sentence, which hangs over both, has them on her tray, whose cards are still to come. */
[data-region="lesson"][data-form="desk"][data-low][data-waits] { top: auto; bottom: 8%; left: 22.5%; max-width: 41%; }
/* While a card is up the stage is one place to play it (fight.tsx StageTake), her words over it too: a thumb beside SKIP ended the lesson (played by thumb, 2026-12-24). Once a step is played its one button goes on, with no SKIP beside it. */
body:has([data-peek-of]) [data-region="lesson"][data-form="phone"] { pointer-events: none; }
body:has([data-peek-of]) [data-region="lesson"][data-form="phone"] button { opacity: 0.4; }
[data-region="lesson"][data-good] [data-is="skip"] { display: none; }
/* SKIP hangs in the page's corner, where the signs of a run are, at every step and size, and the button that goes on is in the box: a thumb that pressed NEXT and
   came down there once more ended the lesson (played by thumb, 2026-12-24). It hangs by the page and not by the box, so nothing may move the box by a transform. */
[data-region="lesson"] [data-is="skip"] { position: fixed; top: 10px; right: 12px; background: var(--paper); color: var(--on-paper); box-shadow: 2px 3px 6px var(--shadow); }
[data-region="lesson"][data-form="phone"] [data-is="skip"] { top: 2px; right: 6px; }
/* On the smallest phones a sign in the corner and a button of the lesson are 36 px high: a thumb has 44 and more, under the one and round the other. */
[data-form="phone"] ${CORNER} button, [data-region="lesson"][data-form="phone"] button:not([data-is="skip"]) { position: relative; }
[data-form="phone"] ${CORNER} button::after { content: ""; position: absolute; inset: 0 0 -9px; }
[data-region="lesson"][data-form="phone"] button::after { content: ""; position: absolute; inset: -6px -4px; }
[data-region="lesson"][data-form="phone"][data-low][data-waits] { transform: none; left: 0; right: 64px; margin-inline: auto; }
/* While she lands, the sum at her side (sum.tsx) is the only one: the stone is empty (the owner's sheet, 2026-12-24). It goes out, and
   what the new turn has on the bar is there with the rest of its numbers: fading in, it was not there yet in somebody's look (2026-12-27). */
[data-region="fight"][data-lands] [data-goes=""]:is([data-zone="line"], :has([data-zone="line"])) { opacity: 0; transition: opacity 120ms linear; }
/* Red paint on the stone, worn (the owner's sheet, 2026-12-24: these reds), in a trough that is dark where it has run out. */
[data-region="fight"] ${FOES} [data-hp-bar] { height: var(--foe-bar) !important; border: none !important; border-radius: 0 !important; background: #0a0d13 !important; box-shadow: inset 0 2px 3px #000, 0 1px 0 rgba(150,178,210,.28); }
[data-region="fight"] ${FOES} [data-hp-bar] > span:not([data-hp-lost], [data-hp-soon], [data-hp-cut]) { background: linear-gradient(#f04a5c, #e02c42 35%, #b81c30) !important; mask: ${WEAR}; }
[data-region="fight"] ${FOES} { align-items: flex-start !important; padding: 0 !important; border: none; }
[data-region="fight"] ${FOES} > button { display: flex; align-items: flex-start; padding: 0 !important; }
${row(`${LAID.desk} > :first-child > [data-status-row] { grid-area: 1 / 1 / 2 / 3; width: max-content; justify-self: center; margin: -60px -80px calc(var(--u) * 42) !important; }`, "desk")}
${row(`${LAID.phone} > [data-status-row] { position: absolute; left: 50%; translate: -50% 0; bottom: calc(100% + var(--iron)); transition: bottom var(--short) var(--ride-ease); width: max-content; }`, "phone")}
[data-form="phone"] ${FOES} { position: relative; }
${TAILS} { transform-origin: 0 70%; transition: transform .12s ease-out, filter .12s ease-out !important; }
${LANDS}, [data-answer] > * { transition: translate .12s ease-out; }
@media (hover: hover) { ${WENT_THERE} ${RIDES}:hover { transform: rotate(-1.6deg) translateY(-4px); } ${WENT_THERE} :is([data-land], [data-answer]):hover > * { translate: 0 -5px; } }
[data-land][data-points] > * { translate: 0 -5px; }
${RIDES}${HELD} { transform: rotate(1deg) translateY(3px); transition-duration: 0s !important; }
:is([data-land], [data-answer])${HELD} > *, [data-region="fight"]:has([data-control="land-at"]${HELD}) [data-land][data-points] > * { translate: 0 2px; transition-duration: 0s; }
/* UNDO is a strip of paper; it is grey only where the way back begins. Its small arrow stands clear of its letters and points where the list opens. */
[data-undo] button { ${UNDO_PAPER} }
/* It stands small on a phone, and a thumb has more about it than is drawn: the paper is cut behind the button, and not the button itself. */
[data-form="phone"] [data-undo] button { background: none !important; clip-path: none; isolation: isolate; }
[data-form="phone"] [data-undo] button::before { content: ""; position: absolute; z-index: -1; inset: 0; ${UNDO_PAPER} }
[data-form="phone"] [data-undo] button::after { content: ""; position: absolute; inset: -6px -5px; }
[data-undo] button svg:first-child { width: var(--sign); height: var(--sign); }
[data-undo] button:disabled { opacity: 0.55; cursor: default; }
[data-undo] [data-way-arrow] { border-width: calc(var(--sign) * .3) calc(var(--sign) * .21) 0 !important; }
[data-undo="row"] [data-way-arrow] { position: static !important; }
[data-undo="over"] [data-way-arrow] { inset: auto !important; translate: calc(var(--sign) * .95) calc(var(--sign) * -.55); }
@media (hover: hover) { [data-undo] button:not(:disabled):hover { transform: rotate(-2deg) translateY(-4px); filter: none; translate: none; } }
[data-undo] button:not(:disabled)${HELD} { transform: translateY(2px); }
/* Its list is a stack of such strips (way-back.tsx), the one she stands on in ink; what it ends with is written on the ink under them. */
${LIST} { padding: 0 6px !important; border: none !important; background: none !important; box-shadow: none !important; filter: drop-shadow(0 3px 3px rgb(0 0 0 / .75)); scrollbar-width: none; }
${LIST} > [data-way] { padding: 0 !important; border-radius: 0 !important; background: none !important; box-shadow: none !important; }
${LIST} > [data-way-where="ahead"] { opacity: 1 !important; }
${LIST} > [data-way-where="ahead"] > [data-way-strip] { filter: brightness(.66); }
[data-way-strip] { ${UNDO_PAPER} display: flex; flex: 1; min-width: 0; align-items: center; box-sizing: border-box; padding: 0 14px 0 4px; }
${LIST} > :nth-child(even) > [data-way-strip] { clip-path: polygon(1% 0,100% 6%,99% 100%,0 95%); }
${LIST} > [data-way-where="here"] > [data-way-strip] { background: #11151d !important; color: #f1ebd8; }
@media (hover: hover) { ${LIST} > [data-way]:hover > [data-way-strip] { transform: translateX(5px) rotate(-.6deg); } }
${LIST} > [data-way]${HELD} > [data-way-strip] { transform: translateY(2px); }
${LIST} > p { margin: 2px 0 0 !important; padding: 7px 12px 8px !important; background: #11151d; color: #f1ebd8; opacity: 1 !important; clip-path: polygon(.6% 0,100% 3%,99.4% 100%,0 96%); }
`;

/** A kind of trick by its name, as its slip is headed. */
const named = (k: Kind): string => KIND_WORD[k].one.charAt(0).toUpperCase() + KIND_WORD[k].one.slice(1);
/** An explanation: a slip of paper, its name on a band of ink (the owner's sheet, 2026-12-24). Its size, `--u`, and its paper are skin.tsx's. */
const SLIP = `
.tip[data-slip] { --fs-sm: ${read(18)}; background: var(--paper-of), #e9dfc6; background-blend-mode: multiply; color: #171b25; clip-path: polygon(0 1%,.8% 0,99.4% .8%,100% 99%,98.8% 100%,.6% 99.3%); }
[data-form="phone"] .tip[data-slip] { --fs-sm: ${read(15)}; }
.tip[data-slip] [data-tip-band] { background: #171b25; color: #f1ebd8; font: 400 ${read(22)}/1 var(--font-display); letter-spacing: 0.02em; text-transform: uppercase; padding: calc(var(--u) * 7) calc(var(--u) * 12) calc(var(--u) * 6); }
/* A title of two lines: the display letters stand as high as their line, and the page's own line for them is lower (a stranger's run, 2027-01-01: "The Collector: The Collection" printed over itself). */
.tip[data-slip] [data-tip-band] .display { letter-spacing: inherit; line-height: 1.05; }
/* A kind of trick has its sign before its name (the owner's sheet, 2026-12-24). */
${KINDS.map((k) => `.tip[data-slip][data-tip-open="${named(k)}"] [data-tip-band] .display::before { content: ""; display: inline-block; vertical-align: -0.12em; width: 1em; height: 1em; margin-right: calc(var(--u) * 8); background: url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-15 -15 30 30"><path fill-rule="evenodd" d="${icons[k]}" fill="${PALETTE[k]}"/></svg>`)}") 50% 50% / contain no-repeat; }`).join("\n")}
.tip[data-slip] [data-tip-band] button { background: none; border: none; color: inherit; }
/* A finger's controls are 44 high and their band is not: they reach a little over the body. */
[data-form="phone"] .tip[data-slip] [data-tip-head] { align-items: center; }
[data-form="phone"] .tip[data-slip][data-pinned] [data-tip-band] { padding-block: 0; }
[data-form="phone"] .tip[data-slip][data-pinned] [data-tip-band] .display { padding-block: calc(var(--u) * 8) calc(var(--u) * 7) !important; }
[data-form="phone"] .tip[data-slip] [data-tip-band] button { margin: 0 0 -7px !important; }
/* Only a tap on the word itself opens the wiki (asked, 2026-12-24): the word is all of its control, and a tap beside it falls on the slip. */
[data-form="phone"] .tip[data-slip] [data-tip-band] [data-tip-wiki] { min-height: 0 !important; margin: 0 6px !important; padding: 5px 4px !important; }
/* Her line's first words, held by a finger, stand over the kerb beside the foes: what their terms are is said behind MORE. */
[data-form="phone"] .tip[data-slip][data-tip-open^="Your line"]:has([data-tip-more]) [data-tip-terms] { display: none !important; }
.tip[data-slip] [data-tip-body] { font: 400 var(--fs-sm)/1.24 var(--font-body); padding: calc(var(--u) * 8) calc(var(--u) * 12) calc(var(--u) * 11); text-wrap: pretty; }
/* A card held on a phone ends over her health: it is a picture of what it becomes, and the card itself is raised whole in her hand (a stranger's run, 2027-01-01: the box lay on her health and her line). */
[data-form="phone"] .tip[data-slip][data-pinned]:has([data-upgrades]) [data-tip-body] { padding-block: 3px 4px; }
[data-form="phone"] .tip[data-slip][data-pinned] [data-upgrades] { margin-top: 0 !important; }
[data-form="phone"] .tip[data-slip][data-pinned] [data-upgrades] > .small { margin-bottom: 1px !important; }
[data-form="phone"] .tip[data-slip][data-pinned] [data-upgrades] > :last-child { zoom: .86; }
.tip[data-slip] .kw:not(.kw-chip, [data-card] *) { font-weight: 400; }
.tip[data-slip] .kw:not(.kw-chip, .kw-in, [data-card] *) { border-bottom: 1.5px dotted #6b6350; }
.tip[data-slip] .kw-in:not(.kw-chip) { text-decoration: underline dotted #6b6350 1.5px; }
/* A kind's sign on any paper is its darker ink, as on a card's (stickers.ts), and so it is struck out or under a net. */
${KINDS.map((k) => `:is([data-on-paper], .tip[data-slip] [data-tip-body]) :is([data-glyph="${k}"], [data-glyph="no-${k}"], [data-glyph="net-${k}"]) path[fill="${PALETTE[k]}"] { fill: ${STICKER.ink[k]}; }`).join("\n")}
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

/** What her last trick came to stands in the middle of the ramp, which is bare by then (last.tsx); of a won run over the heads, for Velvet stands there (table.tsx `freed`). */
const over = `[data-region="decided"] { inset: 32% 0 auto; height: 26%; } [data-region="decided"][data-how="won"] { inset: 8% 0 auto; }`;

/** Every size of it said in px is the player's (TEXT in Settings). */
export const SHEET = sheetAsText([letters, STICKERS, leaves, comes, SLIP, refused, buttons, corner, kerb, drawers, title, OPENING_SHEET, newRun, over, ending, picture, story, TURNS].join("\n"));
