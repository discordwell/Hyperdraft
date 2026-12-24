// What the fight's page says of the Doorman's furnace (../furnace.tsx), for the burning man in it (scp_457.ts) to stand as:
// one stage is drawn at a time. No three, so that the page may import it.

export type Fire457 = {
  /** What he has burned, of what fills the arch, 0 to 1. */
  readonly fed: number;
  /** His blow is on its way: he leans out. */
  readonly strikes: boolean;
  /** The door is shut on him. */
  readonly shut: boolean;
  /** The Doorman comes back with it just now: it comes up where he stood, and its door swings open. */
  readonly opens: boolean;
};

/** The arch as it is drawn in: how wide and how high, in its own measure. */
export const ARCH = { w: 234, h: 300 } as const;
/** The tips of his two fingers, in shares of that box from its top left: the same point however big he is, for the page's card stands on them. */
export const HAND = { x: 0.24, y: 0.42 } as const;

/** What he has burned when he fills the arch: about ten cards. */
const FULL = 60;
export const eaten = (fed: number): number => Math.min(1, fed / FULL);

let is: Fire457 | null = null;
export const fireIs = (now: Fire457 | null): void => {
  is = now;
};
export const fireNow = (): Fire457 | null => is;
