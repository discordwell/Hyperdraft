// How RULES looks here, and the drawers that still are the shell's own (`DRAWER`). The panel, its pages and its search are the shell's (packages/shell/src/wiki); the skin's sheet
// makes it a page of our paper, as a card is: an ink frame, the card's letters, a line to write on in the place of the
// browser's white box, and each card it names a row with its picture, its name and its words.

import { asText } from "../../../packages/shell/src/theme/text.ts";
import { p } from "../skin/palette.ts";
import { grains, sand } from "../skin/sand.ts";
import { STONE, STONE_LIT, crestOver, url } from "./stone.ts";

/** It lies in the sand, as the settings do (bed.tsx), but in the light, for it is read: over the whole page from its drawers, and a bank of it at the side for one thing looked up. */
const SAND_LIT = `background: ${url(grains)}, linear-gradient(${sand.top}, ${sand.lit} 56px 150px, ${sand.top}) !important; color: ${p.ink}; border: none !important; border-radius: 0; box-shadow: none !important; outline: none;`;
const BANK = `border-style: solid !important; border-color: ${p.ink} !important; border-width: 4px 0 0 4px !important; border-radius: 96px 0 0 0 / 60px 0 0 0; box-shadow: inset 0 6px 0 ${sand.lit} !important;`;
const PAGE = `[data-region="wiki"] > [role="dialog"]`;
/** Its drawers, and the plan of a run: over the whole width, what is in them in the middle. */
const WIDE = `[data-region="wiki"] > [role="dialog"]:is([data-wiki-from="index"], [aria-label="Plan a run"])`;
const SIDE = "max(48px, calc(50% - 620px))";
/**
 * A card with its face, which has its name as a label; one that is only named, under SEE, is a button as every other page
 * there. Asked of the link itself, and not `:has([data-card])`: with that every card that came anywhere had its whole page
 * styled anew (test/raised.test.tsx).
 */
const FACED = `[data-wiki-link^="c:"][aria-label]`;
/** What is pressed and is none of the things told of: a stone. */
const STONES = `${PAGE} button:not(.wiki-row, .kw-link, [data-lore-cell], [data-lore-comes], :where(${FACED}))`;
const LINK = `${PAGE} [data-wiki-body] ${FACED}`;
/** A card's words where cards are listed, in px, on a phone too (the owner, 2026-12-23: read without pointing). */
const WORDS = 16;
const faint = (share: number): string => `color-mix(in srgb, ${p.ink} ${share}%, ${p.paper})`;

/** Her keepsakes, all of them on a phone: on the same paper, a scrap of it at the page's side. */
const DRAWER = `[data-region="drawer-keepsakes"]`;
const DRAWER_SHEET = `
${DRAWER} { --line: ${p.ink}; ${SAND_LIT} ${BANK} top: 14px !important; right: 0 !important; bottom: 0 !important; padding-left: 26px !important; font-family: var(--font-card); }
[data-form="phone"] ${DRAWER} { top: 4px !important; border-width: 3px 0 0 3px !important; border-radius: 44px 0 0 0 / 30px 0 0 0; }
${DRAWER} :is(h2, .display) { font-family: var(--font-display); color: ${p.ink}; }
${DRAWER} > .row button { ${STONE} width: 46px; height: 46px; padding: 0 !important; border-radius: 50% 48% 52% 50% / 52% 50% 50% 48%; font-size: 20px; }
${DRAWER} [data-region="keepsakes"] [data-words="rules"] { font-size: ${asText(16)}; line-height: 1.26; }
${DRAWER} [data-region="keepsakes"] .display { font-size: ${asText(19)}; line-height: 1.1; }
${DRAWER} [data-scroll-more] { background: none !important; border: none !important; color: ${p.ink}; }
${DRAWER} [data-scroll-more] button { ${STONE} }
`;

export const RULES_SHEET = `
[data-region="wiki"] > [data-wiki-scrim] { background: ${p.ink} !important; opacity: .5 !important; }
${PAGE} { ${SAND_LIT} font-family: var(--font-card); padding: 16px 6px 0 24px !important; gap: 12px !important; }
[data-form="desk"] ${PAGE} { ${BANK} top: 70px !important; right: 0 !important; bottom: 0 !important; width: min(560px, 100%) !important; padding-left: 40px !important; }
[data-form="desk"] ${WIDE} { border: none !important; border-radius: 0; box-shadow: none !important; top: 100px !important; left: 0 !important; width: 100% !important; padding: 0 ${SIDE} 0 !important; }
${WIDE}::before { ${crestOver(84)} }
[data-form="phone"] ${WIDE}::before { height: 22px; }
[data-form="desk"] ${PAGE}[data-wiki-from="index"] [data-wiki-ask] { position: absolute; top: 6px; left: calc(${SIDE} + 180px); width: 400px; }
[data-form="phone"] ${PAGE} { top: 18px !important; left: 0 !important; right: 0 !important; bottom: 0 !important; width: 100% !important; padding: 2px 4px 0 14px !important; gap: 6px !important; }
${PAGE} > .row, [data-form="desk"] ${PAGE} [data-wiki-ask] { padding-right: 14px; }
[data-form="phone"] ${PAGE} > .row { padding-right: 6px; }
${PAGE} :is(h2, h3) { font-family: var(--font-display); color: ${p.ink}; }
[data-form="desk"] ${PAGE} h2 { font-size: 34px !important; line-height: 1.1; }
[data-form="desk"] ${PAGE} h3 { font-size: 22px !important; line-height: 1.2; }
[data-form="desk"] ${PAGE} article > h3 { font-size: 30px !important; }
${STONES} { ${STONE} font-family: var(--font-display); }
${PAGE} button:focus-visible { outline: 3px solid ${p.ink}; outline-offset: 2px; }
${PAGE} :is([data-wiki-close], [data-wiki-back]):is(button) { width: 46px; height: 46px; padding: 0 0 2px !important; border-radius: 50% 48% 52% 50% / 52% 50% 50% 48% !important; font-size: 20px; }
${PAGE} input { color: ${p.ink}; caret-color: ${p.ink}; background: linear-gradient(${sand.dug}, #bdb27d 9px, #cabf8d); border: none; border-bottom: 3px solid ${sand.lit}; border-radius: 14px; font-family: var(--font-card); font-size: 18px !important; padding: 2px 14px 0 !important; outline: none; }
${PAGE} input::placeholder { color: ${p.ink}; opacity: .8; }
${PAGE} input:focus { background: ${sand.lit}; box-shadow: 0 0 0 3px ${p.ink}; }
${PAGE} [data-wiki-body] { scrollbar-width: thin; scrollbar-color: ${p.ink} transparent; padding-right: 14px; }
[data-form="desk"] ${PAGE} [data-wiki-body] { font-size: ${asText(18)} !important; line-height: 1.34 !important; }
[data-form="phone"] ${PAGE} [data-wiki-body] { font-size: ${asText(14)} !important; }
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
[data-lore-tabs] { position: sticky; top: 0; z-index: 2; display: flex; flex-wrap: wrap; gap: 8px; padding: 2px 0 16px; background: linear-gradient(${sand.lit} 82%, transparent); }
[data-lore-tabs] > button { padding: 4px 22px 7px; font-size: 18px; }
[data-lore-tabs] > button[aria-selected="true"] { background: var(--hot) !important; color: var(--on-hot) !important; }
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
${PAGE} button:is(.wiki-row, [data-lore-cell]):hover { background: ${p.leaf}; color: ${p.ink}; }
${STONES}:hover { ${STONE_LIT} }
${LINK}:hover { background: none; }
${LINK}:hover [data-card] { background: ${p.leaf}; }
}
` + DRAWER_SHEET;
