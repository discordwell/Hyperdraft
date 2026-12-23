// The least size of a word on a desk: 16 px on the glass of the owner's window, for everything one has to read (the critic's
// first point, 2026-12-23). The shell's small letters (its --fs tokens of 11, 12 and 14) are that size here, in its
// tooltips and drawers as in the game's own pages. A phone keeps the shell's.
// A word with a tooltip stands in the letters round it, underlined: in small capitals it was drawn at 0.7 of their size.

const LEAST = 16;
/** A card narrower than this can't hold most rules in letters of that size: they are drawn as large as they fit. (The shell has no step of a name that large for one under 136.) */
const NARROW = 140;
/** What a card between fights is drawn with where its words are to be read: they first, its picture as large as they leave it. */
export const readable = (phone: boolean, w: number): { readonly nameLeast?: number; readonly textLeast?: number; readonly wordsFirst?: true } => (phone || w < NARROW ? {} : { nameLeast: LEAST, textLeast: LEAST, wordsFirst: true });
/**
 * What the shell's Card does not do yet for a title on a row of its own under the cost (ui/card/name.ts `own`): on a
 * practised card it keeps clear of the inner frame, as one without a cost does; on any, of the last of four pearls; and one
 * long word in a hand of eleven ("Siphonophore+"), too wide at the last step, stands whole, a step smaller and its letters closer.
 */
const OWN_ROW = `
[data-form="desk"] [data-upgraded] .card-bar[style*="flex-wrap: wrap"] [data-card-name] { margin-left: 3px; }
[data-form="desk"] .card-bar[style*="flex-wrap: wrap"] [data-card-name] { margin-right: 2px; }
[data-form="desk"] [data-hand-card] [data-fit-name='9'] { font-size: 13px; letter-spacing: -0.07em !important; }
`;
const SHEET = `
[data-form="desk"] { --fs-2xs: ${LEAST}px; --fs-xs: ${LEAST}px; --fs-sm: ${LEAST}px; --pg-cost: ${LEAST}px; }
[data-form] .kw { font-variant-caps: normal; letter-spacing: 0; }
${OWN_ROW}`;

const ID = "pelagic-letters";
if (typeof document !== "undefined" && document.getElementById(ID) === null) {
  const el = document.createElement("style");
  el.id = ID;
  el.textContent = SHEET;
  document.head.appendChild(el);
}
