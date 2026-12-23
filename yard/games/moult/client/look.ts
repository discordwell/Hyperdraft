// How the shell's parts stand on this game's pages: buttons, tips, drawers, the bar, and the card, whose frame and words the
// shell draws and fits. What they are made of is the book's (book/sheet.ts), which is laid after this.

import { MANNER } from "./book/manner.ts";
import { bookCss } from "./book/sheet.ts";
import { PAGES_CSS } from "./pages/style.ts";
import { SIGN_CSS } from "./signs/signs.ts";
import { FACES_CSS, INK } from "./skin.tsx";

/** What holds the parts of a card with a picture, or with what stands in for one (art.tsx `emblem`). */
const ART = ".card:not([data-card-spine]) > div:has(> .card-window > [data-art])";

const CARD = `
.card { isolation: isolate; container-type: inline-size; }
.card > svg:first-child { display: none; }
.card::after { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; }
.card[data-selected="true"] { outline: none; }
.card .card-bar { align-items: center !important; }
.card .card-bar .display { letter-spacing: 0; }
.m-face .card-bar { height: 15.5%; min-height: 0 !important; }
.m-face .card-bar > .display:not(.card-cost) { transform: scale(var(--grown, 1.32)); transform-origin: 0 50%; margin-right: 19%; }
.card .card-cost { border: none; font-weight: 700; box-shadow: none; }
.card .card-cost[data-new] { box-shadow: none; text-decoration: underline; text-decoration-thickness: 3px; }
.card .card-window { border: none; }
.card .card-window > svg, .card .card-window > [data-glyph] { position: absolute; left: 50%; top: 13%; translate: -50% 0; width: auto; height: 76%; }
.card[data-card-spine] .card-window > svg, .card[data-card-spine] .card-window > [data-glyph] { top: 50px; width: 38px; height: 38px; }
.card .card-kind { display: none; }
/* Its picture has all the room the words leave, up to the whole of it. --row is one height for the cards of a row (pages/face.tsx, useLevel). */
${ART} { overflow: visible !important; }
${ART} > .card-window { flex: 1000 0 auto !important; }
${ART} > .card-window:has(+ [data-fit-art="5"]) { flex: none !important; }
${ART} > .card-text { flex: 1 1 auto !important; }
${ART} > .card-window > [data-art] { position: absolute; max-width: none; object-position: 50% 6%; }
${ART} > .card-window > [data-art-status="drawn"] { object-fit: contain !important; }
.card .card-text { padding: 0 5px !important; line-height: 1.12; text-wrap: balance; }
/* A hand of nine or ten: the words of a card this narrow give before its picture does. */
@container (max-width: 135.9px) {
  ${ART} > .card-text { font-size: 14px !important; }
  .card .card-text { padding: 0 1px !important; }
}
/* Ten: the longest of all the texts still fits. */
@container (max-width: 124.9px) { ${ART} > .card-text { font-size: 13px !important; } }
.card-new { background: none; box-shadow: none; color: ${INK.verdigris}; font-weight: 700; }
.kw { font-variant-caps: normal; letter-spacing: 0; border-bottom: none; font-weight: 700; }
`;

const PAGE = `
:root:root { --radius: 2px; --radius-card: 0px; --track-display: 0em; --stroke-hair: 1.5px; }
h1, h2, h3, .display { text-transform: none; font-weight: 600; letter-spacing: 0; }
button { text-transform: none; font-weight: 600; letter-spacing: 0; }
button:active:not(:disabled) { translate: 0 3px; }
button[data-selected="true"] { background: var(--game-lobster); color: var(--game-flake); outline: none; }
[data-region="drawer-settings"] button, [data-region="drawer-settings"] legend, [data-region="page-rules"] button, [data-region="take-out"] button { text-transform: lowercase; display: inline-block; }
[data-region="drawer-settings"] button::first-letter, [data-region="drawer-settings"] legend::first-letter, [data-region="page-rules"] button::first-letter, [data-region="take-out"] button::first-letter { text-transform: uppercase; }
.tip, .tip * { text-transform: none !important; }
.tip { --fs-lg: 23px; --fs-sm: 17px; }
[data-form="phone"] .tip { --fs-lg: 20px; --fs-sm: 15px; }
`;

/** The whole of it, for a page's own `<style>` or the document's. */
export const LOOK = `${FACES_CSS}\n${PAGE}\n${CARD}\n${PAGES_CSS}\n${bookCss(MANNER.book)}\n${SIGN_CSS}`;

/** Puts it in the document once, after the skin's sheet. The built page comes with a copy for its title, whose pictures are emptied (packages/shell/node/early.ts): that one is not it, and goes as the script takes the page over. */
export function installLook(doc: Document | undefined = globalThis.document): void {
  if (doc === undefined || doc.querySelector("style#moult-look:not([data-early-sheet])") !== null) return;
  const el = doc.createElement("style");
  el.id = "moult-look";
  el.textContent = LOOK;
  (doc.body ?? doc.head).appendChild(el);
}
