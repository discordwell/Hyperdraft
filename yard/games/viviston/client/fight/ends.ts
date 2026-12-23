// The last ship of a fight has broken: what is seen of it on the board, by the seconds since (`t`). The board says where everything is (stage.ts), the voice what is heard (voice.ts).

/** Seconds in which nothing moves and nothing is heard before it breaks, and before a boss does. */
export const STILL = { last: 0.16, boss: 0.3 } as const;
/** Whose break it is that leaves nobody. */
export type Leaves = keyof typeof STILL;

const smooth = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Seconds between two of her free hands, and until the first of them. */
const EACH = 0.11, FIRST = 0.2;
/** Her free hands open wide one after another, from left to right, and come to rest again: how far the nth has, 0 to 1. Each draws together a little first (less than 0), goes a little too far, and stays before it sinks back. */
export const wide = (n: number, t: number): number => {
  const s = t - FIRST - n * EACH;
  if (s <= 0) return 0;
  const draws = s < 0.13 ? -0.2 * Math.sin((s / 0.13) * Math.PI) : 0, over = s > 0.34 && s < 0.7 ? 0.08 * Math.sin(((s - 0.34) / 0.36) * Math.PI) : 0;
  return (draws + smooth(0.12, 0.36, s) + over) * (1 - smooth(0.85, 1.6, s));
};
/** Seconds until the nth of so many containers on her back turns gold, from the stern to the bow: the last at half a second, however many. */
export const golden = (n: number, all: number): number => n * Math.min(0.075, 0.5 / Math.max(1, all - 1));
