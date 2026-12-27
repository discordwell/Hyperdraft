// The part of the run screens' stylesheet (style.ts) the title is drawn with before the game has come, in a file of its
// own: the rest is long, and the page's first script would carry it. The whole takes its place in the page, each rule
// where it stands there.

import { TITLE_PHONE } from "../shared/layout/run-phone.ts";
import { asText } from "../shared/theme/text.ts";
import { COVER_WIDE } from "../shared/layout/title-picture.ts";
import { TOLD_CSS } from "./ToldFirst.tsx";
import { ROW, frontCss } from "./front.ts";

export const PAGE_CSS = `.run-screen { position: absolute; inset: 0; background: var(--ink); color: var(--paper); }`;

export const WORDS_CSS = `.kicker { font-family: var(--font-display); text-transform: uppercase; letter-spacing: 0.14em; font-size: var(--fs-xs); line-height: 1.1; }
.typed { font-family: var(--font-type); line-height: 1.45; }
.serif { font-family: var(--font-body); }
.num { font-family: var(--font-display); font-variant-numeric: tabular-nums; }
.spot-fill { background: var(--spot); color: var(--on-spot); }`;

export const TITLE_CSS = `/* The title at a desk (TitlePage.tsx): its words on the picture itself, in the dark at its left. \`--k\`: how large they are
   on this page against 1728 by 934. Every row begins under the name, its letters a little inside it. */
${frontCss((n) => `calc(${n}px * var(--k))`)}
.front-room { position: absolute; left: 0; top: calc(470px * var(--k)); bottom: calc(60px * var(--k)); width: calc(700px * var(--k)); }
.front-menu { position: absolute; left: calc(64px * var(--k)); right: 0; bottom: 0; display: flex; flex-direction: column; align-items: flex-start; gap: calc(9px * var(--k)); }
.front-menu .serif { font-size: max(${asText(15)}, calc(${asText(18)} * var(--k))) !important; line-height: 1.3; max-width: calc(480px * var(--k)); }
.front-records { margin: 0; font-size: var(--fs-sm); }
/* Under the small row, in the strip the menu leaves at the page's foot: with it or without, every button stands where it stood. */
.front-menu > .front-records { position: absolute; top: calc(100% + 5px * var(--k)); left: 0; max-width: none; white-space: nowrap; font-size: max(${asText(13)}, calc(${asText(16)} * var(--k))) !important; line-height: 1.25; }
[data-form="phone"] .front-records { min-height: ${TITLE_PHONE.row}px; line-height: 1.3; }
.front-small { gap: calc(16px * var(--k)); }
.front-sound { display: grid; } .front-sound svg { width: calc(34px * var(--k)); height: auto; } [data-form="phone"] .front-sound svg { width: 26px; }
/* Each of the choices is a whole row as wide as the lit one, dark where it is not lit, and a yellow bar slides over it under
   the pointer; the small row under them is bare letters (the lead's look at the desk, 2026-12-24: as bare words of WIKI's
   size REGULAR and HARD did not look like what the page is for). */
button.front-choice, a.front-choice {
  position: relative; isolation: isolate; overflow: hidden; display: flex; align-items: center; gap: calc(24px * var(--k)); text-align: left; text-decoration: none; white-space: nowrap;
  width: calc(${ROW.wide}px * var(--k)); min-height: calc(${ROW.high}px * var(--k)); min-width: 0; padding: 0 calc(20px * var(--k)); border: 0; border-radius: 0;
  background: color-mix(in srgb, var(--ink) 80%, transparent); box-shadow: inset 0 0 0 var(--stroke-hair) var(--line); color: var(--paper);
  font-family: var(--font-display); font-size: calc(42px * var(--k)); letter-spacing: var(--track-display); text-transform: uppercase; line-height: 1;
}
.front-choice[data-first] { background: var(--spot); box-shadow: none; color: var(--on-spot); --cut: var(--spot); }
.front-menu > .front-choice[data-control="continue"] { min-height: calc(74px * var(--k)); font-size: calc(48px * var(--k)); }
.front-choice[data-small] { width: auto; min-height: calc(40px * var(--k)); padding: 0 calc(14px * var(--k)); background: none; box-shadow: none; font-size: max(17px, calc(26px * var(--k))); }
.front-menu > .front-choice[data-small], .front-small > .front-choice:first-child { margin-left: calc(-14px * var(--k)); }
.front-choice:not([data-first])::before { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--spot); transform: translateX(-101%); transition: transform calc(90ms * var(--pace)) var(--ease-out); }
.front-choice:not([data-first]) { transition: color calc(90ms * var(--pace)) linear, translate calc(90ms * var(--pace)) var(--ease-out); }
.front-choice:not([data-first]):is(:hover, :focus-visible) { color: var(--on-spot); filter: none; }
.front-choice:not([data-first]):is(:hover, :focus-visible)::before { transform: none; }
/* One yellow bar at a time: while the pointer or the keys are on another, the lit one waits in the dark. */
.front-menu:has(> .front-choice:not([data-first], [data-small], [data-asks]):is(:hover, :focus-visible), .front-called > .front-choice:not([data-asks]):is(:hover, :focus-visible)) > .front-choice[data-first] { background: color-mix(in srgb, var(--ink) 80%, transparent); box-shadow: inset 0 0 0 var(--stroke-hair) var(--line); color: var(--paper); }
.front .front-choice:hover { outline: none; }
/* REGULAR or HARD turned into the question: a slip of paper slides in over it, in the same place and no larger. */
.front-choice::after { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--paper); transform: translateX(-101%); }
.front-choice[data-asks]::after { transform: none; transition: transform calc(120ms * var(--pace)) var(--ease-out); }
.front-choice[data-asks], .front-choice[data-asks]:is(:hover, :focus-visible) { color: var(--on-paper); }
.front-asks { display: flex; flex-direction: column; justify-content: center; gap: 2px; white-space: nowrap; line-height: 1; }
.front-choice .front-asks { font-size: calc(30px * var(--k)); }
.front-asks > span { font-family: var(--font-body); font-size: max(${asText(13)}, calc(${asText(18)} * var(--k, 1))); letter-spacing: normal; text-transform: none; }
.front-asked { background: var(--paper); color: var(--on-paper); border-color: var(--paper); }
[data-form="phone"] .front-asks { gap: 1px; font-size: var(--fs-lg); }
[data-form="phone"] .front-asks > span { font-size: ${asText(12.5)}; }
/* Which run it is, in two short lines beside CONTINUE. */
.title-run { display: grid; gap: calc(5px * var(--k, 1)); font-size: 0.56em; line-height: 1; white-space: nowrap; text-transform: uppercase; }
.title-run > span { display: flex; align-items: center; gap: calc(12px * var(--k, 1)); }
[data-form="phone"] .title-run { gap: 3px; font-size: ${asText(15)}; }
.title-hp { display: inline-flex; align-items: center; gap: calc(8px * var(--k, 1)); }
/* Whoever may tell a run on Hard, one row together (TitlePage.tsx): their faces and names; more of them, their faces alone.
   Whoever asks has the row to himself. */
.front-called { display: flex; gap: calc(9px * var(--k, 1)); width: calc(${ROW.wide}px * var(--k, 1)); }
.front-called > .front-choice { flex: 1 1 0; width: auto; padding: 0; gap: calc(9px * var(--k)); font-size: calc(23px * var(--k)); line-height: 1; white-space: normal; }
.front-called:has(> [data-asks]) > :not([data-asks]) { display: none; }
.front-called > .front-choice[data-asks] { padding: 0 calc(20px * var(--k)); white-space: nowrap; }
.front-face { position: relative; flex: none; display: block; width: calc(var(--row, ${ROW.high}px) * var(--k, 1)); aspect-ratio: 1; background: var(--ink); box-shadow: inset 0 0 0 var(--stroke-hair) var(--line); }
.front-called[data-faces] > button { justify-content: center; }
.front-called[data-faces] .front-face { flex: 0 1 auto; box-shadow: none; }
.front-face .filed-signed { bottom: 2%; }
/* With a run to go on with above them, every row is a little lower, so that the first still stands under the name. */
.front-menu[data-tight] { --row: 54px; }
.front-menu[data-tight] .front-choice:not([data-small]) { min-height: calc(var(--row) * var(--k)); }
.front-menu[data-tight] > .front-choice[data-control="continue"] { min-height: calc(64px * var(--k)); font-size: calc(44px * var(--k)); }
.front-pair { display: flex; gap: 8px; }
.front-pair > button { flex: 1 1 0 !important; min-width: 0; }
.front-pair:has(> [data-asks]) > :not([data-asks]) { display: none !important; }
[data-form="phone"] .front-called { width: auto; gap: 8px; }
[data-form="phone"] .front-called > button { flex: 1 1 0; min-width: 0; padding: 0; gap: 8px; display: flex; align-items: center; min-height: ${TITLE_PHONE.row}px; font-size: 17px; line-height: 1; text-align: left; overflow: hidden; }
[data-form="phone"] .front-called > button[data-asks] { padding: 0 16px; }
[data-form="phone"] .front-called .front-face { width: ${TITLE_PHONE.row - 4}px; }
${TOLD_CSS}
/* On the title it lies beside the menu, over the picture. */
.front > .told-first { left: calc(${64 + ROW.wide + 28}px * var(--k)); bottom: calc(60px * var(--k)); width: calc(520px * var(--k)); font-size: max(17px, calc(${asText(24)} * var(--k))); }
[data-region="title"] > .told-first { left: calc(${COVER_WIDE} + env(safe-area-inset-left, 0px) + 12px); right: calc(env(safe-area-inset-right, 0px) + 14px); bottom: ${TITLE_PHONE.pad}px; max-width: 400px; max-height: calc(100% - ${2 * TITLE_PHONE.pad}px); overflow-y: auto; font-size: ${asText(18)}; }
.front-called > [data-lit] > .front-face { box-shadow: inset 0 0 0 3px var(--spot); }

/* Title rain (SPEC §7.9). */
.run-screen [data-coming]:not(img, [data-press-fills]) { animation: yard-coming 700ms ease-in-out infinite alternate; }
/* The one that fills is the one that is lit, as on every title of the shell (packages/shell/node/early.ts). */
nav:has([data-press-fills]) button:not([data-press-fills]) { opacity: 0.5; transition: opacity 200ms linear; }
@keyframes yard-coming { to { opacity: 0.55; } }`;

/** Puts the run screens' stylesheet into the page, or its longer text in the place of the title's. A no-op in Node, where tests render to markup. */
export function installRunCss(css: string, doc: Document | undefined = globalThis.document): void {
  if (doc === undefined) return;
  const el = doc.getElementById("yard-run") ?? doc.head.appendChild(Object.assign(doc.createElement("style"), { id: "yard-run" }));
  el.textContent = css;
}

if (globalThis.document?.getElementById("yard-run") == null) installRunCss([PAGE_CSS, WORDS_CSS, TITLE_CSS].join("\n"));
