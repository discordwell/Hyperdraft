// When a fight's figures come on and set their feet down, and how what she wears hardens: numbers alone, for the picture
// and for the sounds, which are worked out on a thread that has nothing else of the game (audio/worker.ts).

/** A fight opens, ms at normal speed from the first frame of its page: the leaf before it is all but over, and they set out, she from the left and they from the right, and stand there; each step she takes sets down at its share of the way. */
export const COMES = { from: 240, ms: 450, steps: 3 } as const;
/** How the foes of a fight come on, ms at normal speed from the first frame of its page: they set out, and are there; in so many steps; and the hand is dealt. */
export type Coming = { readonly from: number; readonly ms: number; readonly steps?: number; readonly deals: number; /** So hard each step comes down. */ readonly heavy: number };
/** A hard fight has a little of that. */
export const HARD: Coming = { from: 420, ms: 600, steps: 3, deals: 1000, heavy: 0.4 };
/** When a step of `n` is down, a share of the way: it stands on it for the rest of its time. */
export const LANDS = (k: number, n: number, heavy: number): number => (k + (heavy > 0 ? 0.72 : 0.86)) / n;
/** Her turn begins, and the Shell she put on since the last one hardens, ms at normal speed: its blue from below upward, its gold after it. */
export const HARDENS = { ms: 350, blue: 270, gold: 90 } as const;
