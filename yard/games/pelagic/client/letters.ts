// The least size of a word on a desk: 16 px on the glass of the owner's window, for everything one has to read (the critic's
// first point, 2026-12-23). The shell's small letters (its --fs tokens of 11, 12 and 14) are that size here, in its
// tooltips and drawers as in the game's own pages. A phone keeps the shell's.
// A word with a tooltip stands in the letters round it, underlined: in small capitals it was drawn at 0.7 of their size.

const LEAST = 16;
/** A card narrower than this can't hold most rules in letters of that size: they are drawn as large as they fit. (The shell has no step of a name that large for one under 136.) */
const NARROW = 140;
/** What a card between fights is drawn with where its words are to be read: they first, its picture as large as they leave it. */
export const readable = (phone: boolean, w: number): { readonly nameLeast?: number; readonly textLeast?: number; readonly wordsFirst?: true } => (phone || w < NARROW ? {} : { nameLeast: LEAST, textLeast: LEAST, wordsFirst: true });
const SHEET = `
[data-form="desk"] { --fs-2xs: ${LEAST}px; --fs-xs: ${LEAST}px; --fs-sm: ${LEAST}px; --pg-cost: ${LEAST}px; }
[data-form] .kw { font-variant-caps: normal; letter-spacing: 0; }
`;

const ID = "pelagic-letters";
if (typeof document !== "undefined" && document.getElementById(ID) === null) {
  const el = document.createElement("style");
  el.id = ID;
  el.textContent = SHEET;
  document.head.appendChild(el);
}
