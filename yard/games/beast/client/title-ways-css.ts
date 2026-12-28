// The sheet of the title's ways to begin (title-ways.tsx). The lit one is told by `data-lit` on its button alone, and his
// arrow stands beside each and is seen at that one, until one asks: the page before the script (the shell's app/early.ts) is drawn for a
// browser it does not know, and only moves that mark. A size that follows the window's is in shares of the row, for the
// same reason (cover.tsx).

import { asText } from "../../../packages/shell/src/theme/text.ts";

/**
 * Sizes in design px: the row, which ends at the window's middle, left of the young man's shoe, and in a narrower window
 * or with CONTINUE in it goes on as far as its lines need (`least`); how much wider CONTINUE is than each beside it, the room
 * between, the word's line, and the lines under them, whose size keeps what Hard does within HARD's own width in three
 * lines, and beside CONTINUE in four (as asked, 2026-12-24: under TUTORIAL it read as said of that). On CONTINUE's still the disc lies at the
 * lower left, off his eyes and mouth (as asked, 2026-12-24): he fills that one.
 */
export const DESK = { least: 690, saved: 880, wider: 1.32, gap: 14, word: 46, px: 30, says: 16 } as const;
export const PHONE = { wider: 1.25, gap: 10, word: 26, px: 18, says: 12 } as const;
/** How high over the foot of CONTINUE's button the head of one beside it stands, and `more`. */
const besideIt = ({ wider, word }: { readonly wider: number; readonly word: number }, more: number): string => `calc(${100 / wider}% + ${word * (1 - 1 / wider) + more}px)`;

const LIT = "button.beast-way[data-lit]", ASKS = "button.beast-way[data-asking]";

export const WAYS_CSS = `
.beast-ways { position: relative; display: flex; align-items: flex-end; gap: ${DESK.gap}px; width: min(max(${DESK.least}px, 50%), 100%); }
.beast-ways:has(> [data-of="continue"]) { width: min(max(${DESK.saved}px, 50%), 100%); }
.beast-ways > div { position: relative; flex: 1 1 0; min-width: 0; }
.beast-ways > [data-of="continue"] { flex-grow: ${DESK.wider}; }
button.beast-way { pointer-events: auto; position: relative; display: block; width: 100%; min-height: 0; padding: 0; text-align: left; text-transform: none; letter-spacing: normal; background: var(--btn); border: 2px solid var(--btn-frame); transition: transform 140ms ease-out, translate 120ms ease-out; }
.beast-way-still { position: relative; display: block; aspect-ratio: 2; overflow: hidden; }
.beast-way-still > img { filter: brightness(0.66) saturate(0.85); transition: filter 140ms ease-out; }
.beast-way-disc { position: absolute; inset: 0; display: none; place-items: center; }
.beast-way-disc > svg { width: auto; height: 54%; }
[data-of="continue"] .beast-way-disc { place-items: end start; inset: 4% 3%; }
.beast-way-word { display: flex; align-items: center; gap: 0.4em; height: ${DESK.word}px; padding: 0 14px; white-space: nowrap; font-size: ${DESK.px}px; }
.beast-way-word > svg { width: 0.5em; height: 0.6em; flex: none; }
.beast-way-asks { position: absolute; left: 0; right: 0; bottom: ${DESK.word}px; min-height: calc(100% - ${DESK.word}px); z-index: 1; display: grid; align-content: center; padding: 6px 12px; box-sizing: border-box; background: var(--btn); box-shadow: 0 0 0 3px var(--focus); color: var(--on-btn); font: 500 ${asText(17)}/1.28 var(--font-body); text-wrap: balance; }
.beast-way-asks:empty { display: none; }
${LIT} { border-color: var(--paper); box-shadow: 0 0 0 3px var(--paper), 0 0 44px color-mix(in srgb, var(--focus) 60%, transparent); }
${LIT} .beast-way-still > img { filter: none; }
${LIT} .beast-way-disc { display: grid; }
${LIT} .beast-way-word { background: var(--paper); color: var(--on-paper); }
${ASKS} { border-color: var(--focus); box-shadow: 0 0 0 3px var(--focus); }
${ASKS} .beast-way-word { background: var(--focus); color: var(--on-paper); }
@media (hover: hover) { button.beast-way:hover { transform: translateY(-5px); } button.beast-way:hover .beast-way-still > img { filter: none; } }
:root[data-input="keys"] button.beast-way:focus-visible .beast-way-still > img { filter: none; }
.beast-way-says, .beast-way-stands { position: absolute; top: calc(100% + 9px); left: 0; width: 100%; margin: 0; text-wrap: balance; font-size: ${asText(DESK.says)}; font-weight: 500; line-height: 1.3; }
.beast-way-stands > * { font: inherit; }
.beast-joke { position: absolute; bottom: calc(100% + 12px); left: 14%; display: none; align-items: center; gap: 6px; white-space: nowrap; pointer-events: none; font-size: 24px; line-height: 1; filter: drop-shadow(0 0 4px var(--ground)); }
${LIT} ~ .beast-joke { display: flex; }
.beast-joke[data-beside] { left: calc(100% + ${DESK.gap + 6}px); bottom: ${besideIt(DESK, 8)}; }
.beast-joke svg { width: 1.2em; height: 1.35em; flex: none; }
.beast-joke span { transform: rotate(-4deg); }
.beast-ways:has(${ASKS}) .beast-joke { display: none; }
[data-form="phone"] .beast-ways, [data-form="phone"] .beast-ways:has(> [data-of="continue"]) { gap: ${PHONE.gap}px; width: 100%; }
[data-form="phone"] .beast-ways > [data-of="continue"] { flex-grow: ${PHONE.wider}; }
[data-form="phone"] .beast-way-word { height: ${PHONE.word}px; padding: 0 8px; font-size: ${PHONE.px}px; }
[data-form="phone"] .beast-way-asks { bottom: ${PHONE.word}px; min-height: calc(100% - ${PHONE.word}px); padding: 2px 6px; font-size: ${asText(12)}; line-height: 1.18; }
[data-form="phone"] .beast-way-says, [data-form="phone"] .beast-way-stands { top: calc(100% + 5px); font-size: ${asText(PHONE.says)}; line-height: 1.25; }
[data-form="phone"] .beast-joke { bottom: calc(100% + 3px); font-size: 14px; }
[data-form="phone"] [data-of="tutorial"] > .beast-joke { left: auto; right: 92%; flex-direction: row-reverse; }
[data-form="phone"] [data-of="tutorial"] > .beast-joke svg { transform: scaleX(-1); }
[data-form="phone"] .beast-joke[data-beside] { left: calc(100% + ${PHONE.gap + 4}px); bottom: ${besideIt(PHONE, 3)}; }
[data-form="phone"] [data-joke="arrow"] .beast-joke:not([data-beside]) { bottom: calc(100% + 1px); font-size: 10px; }
[data-form="phone"] [data-joke="arrow"] .beast-joke:not([data-beside]) > span { display: none; }
[data-form="phone"] ${LIT} { box-shadow: 0 0 0 2px var(--paper), 0 0 20px color-mix(in srgb, var(--focus) 60%, transparent); }
@media (prefers-reduced-motion: reduce) { button.beast-way { transition: none; } }
`;
