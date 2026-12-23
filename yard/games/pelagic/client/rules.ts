// How RULES looks here. The panel, its pages and its search are the shell's (packages/shell/src/wiki); the skin's sheet
// makes it a page of our paper, as a card is: an ink frame, the card's letters, a line to write on in the place of the
// browser's white box, and the cards it names as their picture and their name, for their words are too small to read there.

import { p } from "../skin/palette.ts";

const PAGE = `[data-region="wiki"] > [role="dialog"]`;
const faint = (share: number): string => `color-mix(in srgb, ${p.ink} ${share}%, ${p.paper})`;

export const RULES_SHEET = `
[data-region="wiki"] > [data-wiki-scrim] { background: ${p.ink} !important; opacity: .5 !important; }
${PAGE} { background: ${p.paper}; color: ${p.ink}; border: 4px solid ${p.ink} !important; border-radius: 22px; box-shadow: none !important; outline: none; font-family: var(--font-card); padding: 16px 6px 0 24px !important; gap: 12px !important; }
[data-form="desk"] ${PAGE} { top: 14px !important; right: 14px !important; bottom: 14px !important; width: min(540px, calc(100% - 28px)) !important; }
[data-form="desk"] ${PAGE}[aria-label="Plan a run"] { width: min(1240px, calc(100% - 28px)) !important; padding-right: 20px !important; }
[data-form="phone"] ${PAGE} { padding: 8px 4px 0 14px !important; gap: 6px !important; border-radius: 16px; border-width: 3px !important; }
${PAGE} > .row, ${PAGE} > form { padding-right: 14px; }
[data-form="phone"] ${PAGE} > .row { padding-right: 6px; }
${PAGE} :is(h2, h3) { font-family: var(--font-display); color: ${p.ink}; }
[data-form="desk"] ${PAGE} h2 { font-size: 34px !important; line-height: 1.1; }
[data-form="desk"] ${PAGE} h3 { font-size: 22px !important; line-height: 1.2; }
[data-form="desk"] ${PAGE} article > h3 { font-size: 30px !important; }
${PAGE} button:not(.wiki-row, .kw-link, [data-wiki-link^="c:"]) { color: ${p.ink}; background: none; border: 2.4px solid ${p.ink}; border-radius: 99px; font-family: var(--font-display); box-shadow: none; }
${PAGE} button:not(.kw-link):hover { background: ${p.leaf}; color: ${p.ink}; }
${PAGE} [data-wiki-body] button[data-wiki-link^="c:"]:hover { background: none; }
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
${PAGE} [data-wiki-link^="c:"] [data-card] { height: auto !important; box-sizing: border-box; border: 3px solid ${p.ink}; border-radius: 9px; background: #fffef4; overflow: hidden; transition: translate 120ms ease-out; }
${PAGE} [data-wiki-link^="c:"]:hover [data-card] { translate: 0 -4px; background: ${p.leaf}; }
${PAGE} [data-wiki-link^="c:"] [data-card] > svg, ${PAGE} [data-wiki-link^="c:"] [data-card] .card-text { display: none; }
${PAGE} [data-wiki-link^="c:"] [data-card] > div { position: static !important; }
`;
