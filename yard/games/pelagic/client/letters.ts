// How the words of the rules are drawn: which of them stand out, and how large a card's are between fights on a desk: 16 px
// on the glass of the owner's window, for everything one has to read (the critic's first point, 2026-12-23). The shell's
// tooltips and pages stand at that size by themselves; a phone keeps the shell's sizes.

import { EVERYDAY } from "../content/everyday.ts";

const LEAST = 16;
/** A card narrower than this can't hold most rules in letters of that size: they are drawn as large as they fit, its name at least at 14. */
const NARROW = 140;
/**
 * What a card that is no card of the hand is drawn with where it is to be read: its words first, its picture as large as they
 * leave it, and its name at a least size, which gives it a row of its own under the cost where it is too long beside it.
 * Regression (a stranger's fight, 2026-12-23): of four cards to choose one from, each 107 wide, the names read "WR" and "PYR
 * SOI" between the cost and the numbers.
 */
export const readable = (phone: boolean, w: number): { readonly nameLeast?: number; readonly textLeast?: number; readonly wordsFirst?: true } => (phone ? {} : w < NARROW ? { nameLeast: 14 } : { nameLeast: LEAST, textLeast: LEAST, wordsFirst: true });

/**
 * The shell makes every word with a tooltip bold: four in one sentence of King Crab's, and none stood out. Only one that has
 * to be learned is (2026-12-23, the lead); an everyday one looks like its sentence, and says it can be asked when pointed at.
 */
const COMMON = `.kw:not(.kw-in, .kw-link):is(${[...EVERYDAY].map((id) => `[data-term="${id}"]`).join(", ")})`;
/**
 * A word with a tooltip can be asked from a little outside it: more over and under it than beside it, half the way to the next
 * line. Regression (a stranger, 2026-12-23): in the shop he pointed at "fry" and "Rise" and nothing came; two stops later it did
 * "if the pointer is exactly on the word". Only while its sentence is pointed at, for the shell measures how large a card's words
 * may be by all that stands among them; not in the hand, whose cards say their own words (meant.ts).
 */
const ASKED = `:is([data-card]:not([data-card-zone="hand"]), [data-words]):hover .kw:not(.kw-in, .kw-link)`;
/** The last line: a name's last step on a narrow card (`readable`), where a word too long for it still ("Siphonophore+") is drawn narrower and not cut. */
const SHEET = `
${COMMON} { font-weight: inherit; border-bottom-color: transparent; }
${COMMON}:hover { border-bottom-color: color-mix(in srgb, currentColor 50%, transparent); }
${ASKED} { position: relative; }
${ASKED}::after { content: ""; position: absolute; inset: -6px -5px; }
[data-form="desk"] :is([data-looked], [data-region="spent-open"]) .display:is([data-fit-name="9"], [data-fit-name="10"], :has(> :is([data-fit-name="9"], [data-fit-name="10"]))) { flex: none !important; width: 130%; transform: scaleX(0.77); transform-origin: left; }
`;

const ID = "pelagic-letters";
if (typeof document !== "undefined" && document.getElementById(ID) === null) {
  const el = document.createElement("style");
  el.id = ID;
  el.textContent = SHEET;
  document.head.append(el);
}
