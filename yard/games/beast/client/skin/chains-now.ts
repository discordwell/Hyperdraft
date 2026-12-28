// What the fight's page says of SCP-2317 (../table.tsx `sceneWith`), for its figure (scp_2317.ts) to stand as: one stage is
// drawn at a time. No three, so that the page may import it.

/** In a desk's pixels of its own cage (../chained.tsx `BODY`). */
export type Chains2317 = {
  /** How many of its chains are off, of how many. */
  readonly off: number;
  readonly of: number;
  /** How far its crown stands over the cage's rail, and how far under that rail the floor is. */
  readonly rise: number;
  readonly deep: number;
  /** How far under that rail its hand has its feet, off the stage (../chained.tsx `huge`). */
  readonly low: number;
  /** It leans on bars too few for it. */
  readonly strains: boolean;
  /** The cage is as high as somebody else in it, and it bows its head over them. */
  readonly bows: boolean;
  /** What it does now (../shape.tsx `heaves`). */
  readonly heaves: "pushes" | "hits" | null;
  /** The last door has shut: it goes back down. */
  readonly goes: boolean;
  /** The Doorman is only now on his way to his place: it comes up from under the floor after him (../unlocks.ts `CHAINED_COMES`). */
  readonly comes: boolean;
  /** Where the lock hangs that the Doorman is throwing, from his middle in units of his model (lock-throw.ts); absent while he throws none. */
  readonly throws?: { readonly x: number; readonly y: number };
};

/** Which chain, by its place from the left, comes off first, second and so on: the outer ones first. */
export const SPRUNG: readonly number[] = [0, 6, 1, 5, 2, 4, 3];
/** How much of the height a scene gives a figure one unit of its model is (the shell's cinema/stage.tsx `UNIT`). */
export const WAY = 0.92;
/** How high it stands on the stage in its own units, and its hand, which is no bigger than a crumb there while nothing strikes. */
export const HIGH = 200, CRUMB = 10;
/** How far behind the others it stands, in that height: his raised hand is before it, and so is whoever else is in the cage. */
export const BEHIND = 1.4;

let is: Chains2317 | null = null;
export const chainsAre = (now: Chains2317 | null): void => {
  is = now;
};
export const chainsNow = (): Chains2317 | null => is;
