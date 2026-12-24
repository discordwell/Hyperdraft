// What the King in gold does that is no move of another foe's (2026-12-24), as beats (beats.tsx) tell the stage
// (skin/king-gold.ts), and what the page tells it of him. His fist, both blows of it, and how he puts the gold on are what
// he does by himself as he strikes and as he strikes nobody (skin/foes.ts `FOE_BLOWS`); his Great Blow is the King's own
// (foe-looks.ts `KING_CRASHES`), and so is the way he comes in (`KING_COMES`).

/** A hit has come off the number on his breast, and gold off him with it. In each of these the beat's `n` is how many of his pieces he has on after it (skin/gilded.ts `giltAt`). */
export const GOLD_CHIPS = "gold-chips";
/** He hangs new gold on after a move of his. What has come off him lies where it lay. */
export const GOLD_GILDS = "gold-gilds";
/** At a notch of his health all that has come off him is hung on him again, what lies about him with it. */
export const GOLD_PATCHED = "gold-patched";
/** How long (ms) a piece is on its way down, and how long all that is hung on is on its way up. */
export const GOLD_MS = { falls: 460, hangs: 700 } as const;
/** How many of his pieces he has on, by the number on his breast as the page has it. */
export type GoldSeen = { readonly on: number };
