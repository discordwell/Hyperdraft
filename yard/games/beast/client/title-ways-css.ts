// The sheet of the title's ways to begin (title-ways.tsx). Which of them is lit is said once, on the title itself
// (`data-lit`): the page before the script (the shell's app/early.ts) is drawn for a browser it does not know, and says it
// there for the one it finds. A size that follows the window's is in shares of the row, for the same reason (cover.tsx).

/** The ways, in the order they stand and the keyboard takes them. */
export const WAYS = ["continue", "regular", "hard", "tutorial"] as const;
export type Way = (typeof WAYS)[number];

/** Sizes in design px: a row of three, a row with CONTINUE before them and how much wider that is, the room between, the word's line. */
const DESK = { row: 966, saved: 1150, wider: 1.76, gap: 18, word: 46, px: 30 } as const;
const PHONE = { wider: 1.4, gap: 10, word: 26, px: 18 } as const;

/** The one that is lit, or a part of it. */
const lit = (part = ""): string => `:is(${WAYS.map((w) => `[data-lit="${w}"] .beast-way[data-way="${w}"]`).join(", ")})${part}`;

/** Where the arrow stands over the lit one of the three: at its left third. */
const over = (gap: number): string =>
  (["regular", "hard", "tutorial"] as const).map((w, i) => `[data-lit="${w}"] .beast-joke[data-over] { left: calc((100% + ${gap}px) / 3 * ${i} + 5%); }`).join("\n");

export const WAYS_CSS = `
.beast-ways { position: relative; display: flex; align-items: flex-end; gap: ${DESK.gap}px; width: min(${DESK.row}px, 100%); }
.beast-ways[data-saved] { width: min(${DESK.saved}px, 100%); }
.beast-ways > div { position: relative; flex: 1 1 0; min-width: 0; }
.beast-ways > [data-of="continue"] { flex-grow: ${DESK.wider}; }
button.beast-way { position: relative; display: block; width: 100%; min-height: 0; padding: 0; text-align: left; text-transform: none; letter-spacing: normal; background: var(--btn); border: 2px solid var(--btn-frame); transition: transform 140ms ease-out, translate 120ms ease-out; }
.beast-way-still { position: relative; display: block; aspect-ratio: 2; overflow: hidden; }
.beast-way-still > img { filter: brightness(0.66) saturate(0.85); transition: filter 140ms ease-out; }
.beast-way-disc { position: absolute; inset: 0; display: none; place-items: center; }
.beast-way-disc > svg { width: auto; height: 54%; }
.beast-way-word { display: flex; align-items: center; gap: 0.4em; height: ${DESK.word}px; padding: 0 14px; white-space: nowrap; font-size: ${DESK.px}px; }
.beast-way-word > svg { width: 0.5em; height: 0.6em; flex: none; }
.beast-way-gives { position: absolute; inset: 0; display: grid; align-content: center; padding: 4px 14px; background: color-mix(in srgb, var(--btn) 86%, transparent); color: var(--on-btn); font: 500 18px/1.28 var(--font-body); text-wrap: balance; }
${lit()} { border-color: var(--paper); box-shadow: 0 0 0 3px var(--paper), 0 0 44px color-mix(in srgb, var(--focus) 60%, transparent); }
${lit(" .beast-way-still > img")} { filter: none; }
${lit(" .beast-way-disc")} { display: grid; }
${lit(" .beast-way-word")} { background: var(--paper); color: var(--on-paper); }
button.beast-way[data-armed] { transform: translateY(-8px); border-color: var(--focus); box-shadow: 0 0 0 3px var(--focus); }
button.beast-way[data-armed] .beast-way-word { background: var(--focus); color: var(--on-paper); }
@media (hover: hover) { button.beast-way:not([data-armed]):hover { transform: translateY(-5px); } button.beast-way:hover .beast-way-still > img { filter: none; } }
:root[data-input="keys"] button.beast-way:focus-visible .beast-way-still > img { filter: none; }
.beast-way-says { position: absolute; top: calc(100% + 9px); left: 50%; width: 118%; margin: 0; transform: translateX(-50%); text-align: center; text-wrap: balance; font-size: 17px; line-height: 1.3; }
.beast-ways [data-region="goes-on"] { position: absolute; top: calc(100% + 9px); left: 0; font-size: 17px; line-height: 1.3; }
.beast-joke { position: absolute; bottom: calc(100% + 12px); display: flex; align-items: center; gap: 6px; white-space: nowrap; pointer-events: none; font-size: 24px; line-height: 1; }
.beast-joke[data-beside] { left: 6px; }
.beast-joke svg { width: 1.2em; height: 1.35em; flex: none; }
.beast-joke span { transform: rotate(-4deg); }
${over(DESK.gap)}
[data-form="phone"] .beast-ways { gap: ${PHONE.gap}px; width: 100%; }
[data-form="phone"] .beast-ways > [data-of="continue"] { flex-grow: ${PHONE.wider}; }
[data-form="phone"] .beast-way-word { height: ${PHONE.word}px; padding: 0 8px; font-size: ${PHONE.px}px; }
[data-form="phone"] .beast-way-gives { padding: 2px 6px; font-size: 12px; line-height: 1.18; }
[data-form="phone"] button.beast-way[data-armed] { transform: translateY(-4px); }
[data-form="phone"] button.beast-way[data-armed] .beast-way-word { font-size: 14px; }
[data-form="phone"] .beast-way-says { top: calc(100% + 5px); width: 215%; font-size: 12px; line-height: 1.25; }
[data-form="phone"] .beast-ways [data-region="goes-on"] { top: calc(100% + 5px); font-size: 12px; line-height: 1.25; }
[data-form="phone"] .beast-joke { bottom: calc(100% + 5px); font-size: 14px; }
[data-form="phone"] ${over(PHONE.gap).split("\n").join('\n[data-form="phone"] ')}
[data-form="phone"] ${lit()} { box-shadow: 0 0 0 2px var(--paper), 0 0 20px color-mix(in srgb, var(--focus) 60%, transparent); }
@media (prefers-reduced-motion: reduce) { button.beast-way { transition: none; } }
`;
