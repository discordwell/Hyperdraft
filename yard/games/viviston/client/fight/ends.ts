// The last ship of a fight has broken: what is seen of it on the board, by the seconds since (`t`). The board says where everything is (stage.ts), the voice what is heard (voice.ts).

/** Milliseconds for which the page belongs to the end of the battle over the city (freed.ts), won by its lights or by breaking the flagship; where nothing moves, or she wants all of it at once, as long as one needs to read it. */
export const FREED = { lit: 5400, broken: 6200, still: 2600 } as const;
/** Seconds in which nothing moves and nothing is heard before it breaks, and before a boss does. */
export const STILL = { last: 0.16, boss: 0.3 } as const;
/** Whose break it is that leaves nobody. */
export type Leaves = keyof typeof STILL;

/** She dies: milliseconds after her last wound has bled. Her heart beats twice, then nothing is heard and nothing moves for 800, and then she goes. */
export const DEATH = { beats: [80, 780], goes: 2080, over: 3480 } as const;
/** The arms she fought with go into the dark: seconds after she went, and how many it takes. Only then do her own hang under her, and nobody sees the one become the other. */
export const DARK = { from: 0.7, takes: 0.45 } as const;
/** Seconds in which her hands open, from the stern to the bow: when the nth of so many does. */
export const letsGo = (n: number, all: number): number => n * Math.min(0.11, 0.7 / Math.max(1, all - 1));

/** How far her hands have come after her, 0 to 1, by the seconds since she drifted off: they hang on her loosely, and are late. */
export const trails = (t: number): number => { const u = Math.max(0, Math.min(1, (t - 0.3) / 1.6)); return u * u * (3 - 2 * u); };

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
export const noted = (n: number, t: number): number => 1 - smooth(-0.16, -0.02, t) * (1 - smooth(1.35, 1.7, t - FIRST - n * EACH));
/** Seconds until the nth of so many containers on her back turns gold, from the stern to the bow: the last at half a second, however many. */
export const golden = (n: number, all: number): number => n * Math.min(0.075, 0.5 / Math.max(1, all - 1));
/** Seconds the light needs to go over one of them, and a wreck from her hand to her ribs. */
export const GOLD = 0.24, STOWS = 0.55;
/** The same where the last piece of a ship lands in her after `lands` seconds: they follow it, and are done with the time there is (`room`), so that nothing ends later by it. */
export const after = (n: number, all: number, lands: number, room: number): number => { const first = lands + 0.04; return first + (n / Math.max(1, all - 1)) * Math.max(0, Math.min(0.32, room + 0.1 - GOLD - first)); };
/** Milliseconds until all that she takes along is hers, so many containers on her back: then the page turns. */
export const homes = (all: number): number => 1000 * Math.max(STOWS, golden(all - 1, all) + GOLD) + 120;
