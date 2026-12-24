// How RULES looks here, and the drawers that still are the shell's own (`DRAWER`). The panel, its pages and its search are the shell's (packages/shell/src/wiki); the skin's sheet
// makes it a page of our paper, as a card is: an ink frame, the card's letters, a line to write on in the place of the
// browser's white box, and each card it names a row with its picture, its name and its words.

import { p } from "../skin/palette.ts";

const PAGE = `[data-region="wiki"] > [role="dialog"]`;
/**
 * A card with its face, which has its name as a label; one that is only named, under SEE, is a button as every other page
 * there. Asked of the link itself, and not `:has([data-card])`: with that every card that came anywhere had its whole page
 * styled anew (test/raised.test.tsx).
 */
const FACED = `[data-wiki-link^="c:"][aria-label]`;
const LINK = `${PAGE} [data-wiki-body] ${FACED}`;
/** A card's words where cards are listed, in px, on a phone too (the owner, 2026-12-23: read without pointing). */
const WORDS = 16;
const faint = (share: number): string => `color-mix(in srgb, ${p.ink} ${share}%, ${p.paper})`;

/** Her keepsakes, all of them on a phone: on the same paper, a scrap of it at the page's side. */
const DRAWER = `[data-region="drawer-keepsakes"]`;
const DRAWER_SHEET = `
${DRAWER} { --line: ${p.ink}; background: ${p.paper}; color: ${p.ink}; border: 4px solid ${p.ink} !important; border-radius: 22px; box-shadow: none !important; outline: none; top: 14px !important; right: 14px !important; bottom: 14px !important; font-family: var(--font-card); }
[data-form="phone"] ${DRAWER} { top: 4px !important; right: 4px !important; bottom: 4px !important; border-width: 3px !important; border-radius: 16px; }
${DRAWER} :is(h2, .display) { font-family: var(--font-display); color: ${p.ink}; }
${DRAWER} > .row button { width: 46px; height: 46px; padding: 0 !important; color: ${p.ink}; background: none; border: 2.4px solid ${p.ink}; border-radius: 50%; font-size: 20px; box-shadow: none; }
${DRAWER} [data-region="keepsakes"] [data-words="rules"] { font-size: 16px; line-height: 1.26; }
${DRAWER} [data-region="keepsakes"] .display { font-size: 19px; line-height: 1.1; }
${DRAWER} [data-scroll-more] { background: none !important; border: none !important; color: ${p.ink}; }
${DRAWER} [data-scroll-more] button { background: ${p.paper}; border: 2.4px solid ${p.ink}; color: ${p.ink}; }
`;

export const RULES_SHEET = `
[data-region="wiki"] > [data-wiki-scrim] { background: ${p.ink} !important; opacity: .5 !important; }
${PAGE} { background: ${p.paper}; color: ${p.ink}; border: 4px solid ${p.ink} !important; border-radius: 22px; box-shadow: none !important; outline: none; font-family: var(--font-card); padding: 16px 6px 0 24px !important; gap: 12px !important; }
[data-form="desk"] ${PAGE} { top: 14px !important; right: 14px !important; bottom: 14px !important; width: min(540px, calc(100% - 28px)) !important; }
[data-form="desk"] ${PAGE}[aria-label="Plan a run"] { width: min(1240px, calc(100% - 28px)) !important; padding-right: 20px !important; }
[data-form="desk"] ${PAGE}[data-wiki-from="index"] { width: min(1120px, calc(100% - 28px)) !important; }
[data-form="desk"] ${PAGE}[data-wiki-from="index"] [data-wiki-ask] { position: absolute; top: 18px; left: 210px; width: 400px; }
[data-form="phone"] ${PAGE} { padding: 8px 4px 0 14px !important; gap: 6px !important; border-radius: 16px; border-width: 3px !important; }
${PAGE} > .row, [data-form="desk"] ${PAGE} [data-wiki-ask] { padding-right: 14px; }
[data-form="phone"] ${PAGE} > .row { padding-right: 6px; }
${PAGE} :is(h2, h3) { font-family: var(--font-display); color: ${p.ink}; }
[data-form="desk"] ${PAGE} h2 { font-size: 34px !important; line-height: 1.1; }
[data-form="desk"] ${PAGE} h3 { font-size: 22px !important; line-height: 1.2; }
[data-form="desk"] ${PAGE} article > h3 { font-size: 30px !important; }
${PAGE} button:not(.wiki-row, .kw-link, [data-lore-cell], :where(${FACED})) { color: ${p.ink}; background: none; border: 2.4px solid ${p.ink}; border-radius: 99px; font-family: var(--font-display); box-shadow: none; }
${PAGE} button:focus-visible { outline: 3px solid ${p.ink}; outline-offset: 2px; }
${PAGE} :is([data-wiki-close], [data-wiki-back]) { width: 46px; height: 46px; padding: 0 !important; font-size: 20px; }
${PAGE} button[type="submit"] { background: ${p.ink}; color: ${p.paper}; }
${PAGE} input { color: ${p.ink}; caret-color: ${p.ink}; background: ${faint(9)}; border: none; border-bottom: 3px solid ${p.ink}; border-radius: 12px 12px 3px 3px; font-family: var(--font-card); font-size: 18px !important; padding: 2px 14px 0 !important; outline: none; }
${PAGE} input::placeholder { color: ${faint(68)}; opacity: 1; }
${PAGE} input:focus { background: ${faint(4)}; box-shadow: 0 3px 0 ${p.light}; }
${PAGE} [data-wiki-body] { scrollbar-width: thin; scrollbar-color: ${p.ink} transparent; padding-right: 14px; }
[data-form="desk"] ${PAGE} [data-wiki-body] { font-size: 18px !important; line-height: 1.34 !important; }
[data-form="phone"] ${PAGE} [data-wiki-body] { font-size: 14px !important; }
${PAGE} .wiki-row { border-top: 2px dotted ${faint(38)}; font-family: var(--font-card); padding-block: 9px; }
${PAGE} .wiki-row .kw { font-family: var(--font-display); }
${LINK} { display: block; width: 100%; padding: 0 !important; text-align: left; }
${LINK} [data-card] { width: 100% !important; height: auto !important; box-sizing: border-box; border: 3px solid ${p.ink}; border-radius: 12px; background: #fffef4; }
${LINK} [data-card] > :is(svg, [data-pearls]), ${LINK} .card-kind { display: none !important; }
${LINK} [data-body] { right: 7px !important; top: 7px !important; }
${LINK} [data-card] > div { position: static !important; display: grid !important; grid-template: "picture name" auto "picture words" 1fr / 112px minmax(0, 1fr); gap: 1px 12px !important; padding: 7px 10px 7px 7px; }
${LINK} .card-window { grid-area: picture; height: 64px !important; margin: 0 !important; align-self: center; }
${LINK} .card-bar { grid-area: name; padding-right: 54px !important; }
${LINK} .card-bar > .display { font-size: 19px !important; }
${LINK} .card-bar [data-card-name] { max-height: none !important; }
${LINK} .card-text { grid-area: words; display: block !important; padding: 0 !important; margin: 0 !important; overflow: visible !important; font-size: ${WORDS}px !important; line-height: 1.26 !important; text-align: left !important; }
/* The drawers of its front (lore.tsx), and their empty places, each as large as what comes into it (lore/style.ts). */
[data-lore-tabs] { position: sticky; top: 0; z-index: 2; display: flex; flex-wrap: wrap; gap: 8px; padding: 2px 0 12px; background: ${p.paper}; }
[data-lore-tabs] > button { padding: 4px 18px; font-size: 18px; }
[data-lore-tabs] > button[aria-selected="true"] { background: ${p.ink} !important; color: ${p.paper} !important; }
[data-form="phone"] [data-lore-tabs] { gap: 6px; padding-bottom: 8px; }
[data-form="phone"] [data-lore-tabs] > button { padding: 2px 13px; font-size: 15px; }
[data-lore-places] { display: flex; flex-wrap: wrap; gap: 22px 30px; padding: 34px 14px 0; }
[data-lore-places] > i { width: 61px; height: 56px; border-radius: 14px; background: ${faint(12)}; }
:is([data-lore="hunters"], [data-lore="unknowns"]) [data-lore-places] { gap: 34px 16px; padding-left: 4px; }
:is([data-lore="hunters"], [data-lore="unknowns"]) [data-lore-places] > i { width: 192px; height: 122px; }
:is([data-lore="cards"], [data-lore="keepsakes"]) [data-lore-places] { gap: 48px 50px; padding-left: 27px; }
:is([data-lore="cards"], [data-lore="keepsakes"]) [data-lore-places] > i { width: 80px; height: 80px; border-radius: 50%; }
[data-form="phone"] :is([data-lore="hunters"], [data-lore="unknowns"]) [data-lore-places] > i { width: 138px; height: 92px; }
@media (hover: hover) {
${PAGE} button:not(.kw-link):hover { background: ${p.leaf}; color: ${p.ink}; }
${LINK}:hover { background: none; }
${LINK}:hover [data-card] { background: ${p.leaf}; }
}
` + DRAWER_SHEET;
