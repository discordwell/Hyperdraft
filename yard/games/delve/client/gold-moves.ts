// What the King in gold does that is no move of another foe's (2026-12-24), as beats (beats.tsx) tell the stage
// (skin/king-gold.ts), and what the page tells it of him. His fist, both blows of it, and how he puts the gold on are what
// he does by himself as he strikes and as he strikes nobody (skin/foes.ts `FOE_BLOWS`); his Great Blow is the King's own
// (foe-looks.ts `KING_CRASHES`), and so is the way he comes in (`KING_COMES`).

/** Something too small has knocked a piece of gold off him; the beat's `n` is the number on his breast after it. */
export const GOLD_CHIPS = "gold-chips";
/** He hangs gold on after a move of his: what lies about him goes back up. `n`: the number then. */
export const GOLD_GILDS = "gold-gilds";
/** His menders hang more on him, at a notch of his health. What has come off him this turn lies where it lay. `n`: the number then. */
export const GOLD_PATCHED = "gold-patched";
/** How long (ms) a piece is on its way down, and how long all that is hung on is on its way up. */
export const GOLD_MS = { falls: 460, hangs: 700 } as const;
/** The number on his breast as the page has it. */
export type GoldSeen = { readonly n: number };
