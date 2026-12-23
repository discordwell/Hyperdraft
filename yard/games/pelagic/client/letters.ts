// How the words of the rules are drawn: which of them stand out, and how large a card's are between fights on a desk: 16 px
// on the glass of the owner's window, for everything one has to read (the critic's first point, 2026-12-23). The shell's
// tooltips and pages stand at that size by themselves; a phone keeps the shell's sizes.

import { EVERYDAY } from "../content/everyday.ts";

const LEAST = 16;
/** A card narrower than this can't hold most rules in letters of that size: they are drawn as large as they fit. (The shell has no step of a name that large for one under 136.) */
const NARROW = 140;
/** What a card between fights is drawn with where its words are to be read: they first, its picture as large as they leave it. */
export const readable = (phone: boolean, w: number): { readonly nameLeast?: number; readonly textLeast?: number; readonly wordsFirst?: true } => (phone || w < NARROW ? {} : { nameLeast: LEAST, textLeast: LEAST, wordsFirst: true });

/**
 * The shell makes every word with a tooltip bold: four in one sentence of King Crab's, and none stood out. Only one that has
 * to be learned is (2026-12-23, the lead); an everyday one looks like its sentence, and says it can be asked when pointed at.
 */
const COMMON = `.kw:not(.kw-in, .kw-link):is(${[...EVERYDAY].map((id) => `[data-term="${id}"]`).join(", ")})`;
const SHEET = `
${COMMON} { font-weight: inherit; border-bottom-color: transparent; }
${COMMON}:hover { border-bottom-color: color-mix(in srgb, currentColor 50%, transparent); }
`;

const ID = "pelagic-letters";
if (typeof document !== "undefined" && document.getElementById(ID) === null) {
  const el = document.createElement("style");
  el.id = ID;
  el.textContent = SHEET;
  document.head.append(el);
}
