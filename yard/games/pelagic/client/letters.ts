// How large a card's words are drawn between fights, on a desk: 16 px on the glass of the owner's window, for everything one
// has to read (the critic's first point, 2026-12-23). The shell's tooltips and pages stand at that size by themselves, and a
// rule's word as large as its sentence; a phone keeps the shell's sizes.

const LEAST = 16;
/** A card narrower than this can't hold most rules in letters of that size: they are drawn as large as they fit. (The shell has no step of a name that large for one under 136.) */
const NARROW = 140;
/** What a card between fights is drawn with where its words are to be read: they first, its picture as large as they leave it. */
export const readable = (phone: boolean, w: number): { readonly nameLeast?: number; readonly textLeast?: number; readonly wordsFirst?: true } => (phone || w < NARROW ? {} : { nameLeast: LEAST, textLeast: LEAST, wordsFirst: true });
