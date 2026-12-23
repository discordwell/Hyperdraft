// The last ship of a fight has broken: what is seen of it on the board, by the seconds since (`t`). The board says where everything is (stage.ts), the voice what is heard (voice.ts).

/** Seconds in which nothing moves and nothing is heard before it breaks, and before a boss does. */
export const STILL = { last: 0.16, boss: 0.3 } as const;
/** Whose break it is that leaves nobody. */
export type Leaves = keyof typeof STILL;

const smooth = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Seconds between two of her free hands, and until the first of them. */
const EACH = 0.11, FIRST = 0.16;
/** What her free hands do: they shut as it is about to break (-1 a fist) and stay so while nothing moves; then they open one after another, from left to right, a little too far and then wide (1), and come to rest (0). The nth of them, by the seconds since it broke. */
export const wide = (n: number, t: number): number => {
  const s = t - FIRST - n * EACH;
  if (s <= 0) return -smooth(-0.24, -0.03, t);
  const over = s > 0.2 && s < 0.6 ? 0.1 * Math.sin(((s - 0.2) / 0.4) * Math.PI) : 0;
  return (2 * smooth(0, 0.24, s) - 1 + over) * (1 - smooth(0.8, 1.6, s));
};
/** How much is seen meanwhile of what is written at her nth free hand: it goes while nothing moves, so that the opening hands stand alone, and is there again as that one comes to rest, for a hand can still take a wreck. */
export const noted = (n: number, t: number): number => 1 - smooth(-0.16, -0.02, t) * (1 - smooth(1.15, 1.55, t - FIRST - n * EACH));
/** Seconds until the nth of so many containers on her back turns gold, from the stern to the bow: the last at half a second, however many. */
export const golden = (n: number, all: number): number => n * Math.min(0.075, 0.5 / Math.max(1, all - 1));
