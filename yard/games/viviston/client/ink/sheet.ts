// What the ink dress cuts, rules and lays out anew, after all other sheets (`sheets.ts`). What is only another colour or another
// letter is not here: `cloth.ts` turns that by rule.

import { inked } from "../../look/dress.ts";
import { INKS } from "./inks.ts";
import { EDGE, FRAME, FRAME_BLUE, FRAME_RED, framed } from "./ruled.ts";
import sky1 from "./art/sky1.webp?url&no-inline";
import sky2 from "./art/sky2.webp?url&no-inline";
import sky3 from "./art/sky3.webp?url&no-inline";

const { black, red, blue, paper } = INKS;
const IN = ':root[data-dress="ink"]';
const SHEET = `
/* The hand has one weight: what is to be bold has a finer pen gone over it. */
${IN} :is(b, strong, h1, h2, h3, button) { -webkit-text-stroke: .022em currentColor; } ${IN} :is(b, strong, h1, h2, h3, button) :is(small, p) { -webkit-text-stroke: 0; }
${IN} body { background: ${paper}; }
/* The sky of the act: painted, still, and all of the window. */
${IN} #hf-under { background: ${paper}; } ${IN} #hf-under .hf-water.hf-water { background: ${paper} center / cover no-repeat !important; } ${IN} #hf-under .hf-water.hf-water > * { display: none !important; }
${[sky1, sky2, sky3].map((sky, i) => `${IN} #hf-under .hf-water.hf-water[data-act="${i + 1}"] { background-image: url("${sky}") !important; }`).join("\n")}
${IN} .hf-dark { background: ${paper}; }

/* The bar is a strip of paper with a line ruled under it. */
${IN} .hf-bar { background: ${paper}; color: ${black}; } ${IN} .hf-bar::after { content: ""; position: absolute; z-index: -1; left: 0; right: 0; top: calc(100% - 4px); height: 8px; background: ${EDGE} left top / 960px 8px repeat-x; }
${IN} .hf-signs { color: ${black}; }
${IN} .hf-vessel { height: 14px; border-radius: 0; background: #ecdcbb; box-shadow: 0 0 0 1.8px ${black}; } ${IN} .hf-vessel > i { border-radius: 0; background: #c4513f; } ${IN} .hf-vessel > i[data-to="good"] { background: ${blue}; border-radius: 0; } ${IN} .hf-vessel > i[data-to="bad"] { background: repeating-linear-gradient(120deg, ${red} 0 3px, #ecdcbb 3px 6px); border-radius: 0; animation: none; }
${IN} .hf-blood .hf-mark { color: ${red}; }

/* What is written on the sky itself has a rim of paper, as on the board. */
${IN} { --rim: 1.6px 0 ${paper}, -1.6px 0 ${paper}, 0 1.6px ${paper}, 0 -1.6px ${paper}, 1.2px 1.2px ${paper}, -1.2px 1.2px ${paper}, 1.2px -1.2px ${paper}, -1.2px -1.2px ${paper}, 2.4px 1px ${paper}, -2.4px 1px ${paper}, 1px 2.4px ${paper}, 1px -2.4px ${paper}; }

${IN} .hf-rack { border-color: ${black}; border-width: 0 1.2px 1.8px; } ${IN} .hf-rack .hf-box { outline: 1.5px solid ${black}; outline-offset: -1px; }
${IN} .hf-aboard > :is(.hf-photo, .hf-more) { box-shadow: 0 0 0 1.8px ${black}, 0 0 0 3.6px ${paper} !important; }

/* Buttons are slips of paper in a ruled frame; what they would do lies on them in the same ink. */
${IN} .hf :is(.hf-go, .hf-plain):is(.hf-go, .hf-plain) { ${framed(FRAME)}; background: ${paper} padding-box; color: ${black}; border-radius: 0; padding-block: 0 2px; }
${IN} .hf .hf-go.hf-go::before { display: none; }
${IN} .hf :is(.hf-go, .hf-plain):is(.hf-go, .hf-plain):hover:not(:disabled), ${IN} .hf .hf-go.hf-next.hf-next { background-color: #fffaf0; border-image-source: ${FRAME_BLUE}; color: ${blue}; }
${IN} .hf .hf-undo.hf-undo { color: ${black}; text-shadow: var(--rim); background: none; } ${IN} .hf .hf-undo.hf-undo svg { filter: drop-shadow(1.2px 0 ${paper}) drop-shadow(-1.2px 0 ${paper}) drop-shadow(0 1.2px ${paper}) drop-shadow(0 -1.2px ${paper}); }
${IN} .hf .hf-undo.hf-undo:hover:not(:disabled) { color: ${blue}; }

/* What a thing says of itself, and a note: a slip of paper in a ruled line. Sentences are in the mixed hand, names in capitals. */
${IN} :is(.hff-tell, .hff-note) { ${framed(FRAME)}; background: ${paper} padding-box; color: ${black}; border-radius: 0; box-shadow: none; padding: 4px 10px 6px; }
${IN} .hff-tell[data-stands]::before { display: none; } ${IN} .hff-tell .now { color: ${red}; } ${IN} .hff-tell .next { color: #514a57; }
${IN} .hff-note { font: 400 17.5px/1.22 var(--font-body); } ${IN} .hff-note[data-form="phone"] { font-size: 14px; padding: 1px 6px 3px; } ${IN} .hff-note i { border-top: 1.5px solid ${black}; opacity: 1; }
${IN} .hff-tell [data-word] { text-decoration-color: ${blue}; }

/* The battle over the city: forty squares ruled on a slip of paper. A lit one is yellow, a dark one bare, a black one inked in; what this turn changes is hatched. */
${IN} .hfs { color: ${black}; } ${IN} .hfs-city { text-shadow: none; }
${IN} :is(.hfs-lights, .hfs-chip, .hfs-says) { ${framed(FRAME)}; background: ${paper} padding-box; color: ${black}; border-radius: 0; box-shadow: none; } ${IN} .hfs-lights { padding: 3px 8px; }
${IN} .hfs-grid { gap: 3px; } ${IN} .hfs-grid i { background: ${paper}; box-shadow: 0 0 0 1px #8f8590; } ${IN} .hfs-grid i[data-is="lit"] { background: #f0bd3e; box-shadow: 0 0 0 1.3px ${black}; } ${IN} .hfs-grid i[data-is="black"] { background: ${black}; border: 0; box-shadow: 0 0 0 1.3px ${black}; }
${IN} .hfs-grid i[data-will="on"] { background: repeating-linear-gradient(135deg, #f0bd3e 0 2.5px, ${paper} 2.5px 4.5px); box-shadow: 0 0 0 1.8px ${blue}; } ${IN} .hfs-grid i[data-will="out"] { background: linear-gradient(45deg, transparent 42%, ${red} 42% 58%, transparent 58%) #f6dc98; box-shadow: 0 0 0 1.8px ${red}; } ${IN} .hfs-grid i[data-will="black"] { background: repeating-linear-gradient(135deg, ${black} 0 2.5px, ${paper} 2.5px 4.5px); box-shadow: 0 0 0 1.8px ${red}; }
${IN} .hfs-count small { color: ${blue}; } ${IN} .hfs-count small[data-way="down"] { color: ${red}; }
${IN} .hfs-chip { font-family: var(--font-display); } ${IN} .hfs-chip:is(:hover, [data-on="true"]):not(:disabled, [data-theirs]) { border-image-source: ${FRAME_BLUE}; color: ${blue}; } ${IN} .hfs-chip[data-theirs="true"] { border-image-source: ${FRAME_RED}; color: ${red}; }
${IN} .hfs-tag { background: ${paper}; color: ${blue}; border-radius: 0; box-shadow: 0 0 0 1.6px ${black}; padding: 0 6px 1px 4px; } ${IN} .hfs-tag[data-of="out"] { color: ${red}; } ${IN} .hfs-tag[data-of="out"] .hf-icon { color: ${red}; }
${IN} .hfs-ring { border: 2.4px solid ${blue}; background: rgb(251 240 218 / .45); color: ${blue}; text-shadow: var(--rim); } ${IN} .hfs-ring[data-hot="true"] { border-width: 5px; background: rgb(251 240 218 / .72); }
`;
export const INK_SHEET: string | null = inked ? SHEET : null;
