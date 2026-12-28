// What the fight's page says of the Doorman's furnace (../furnace.tsx), for the burning man in it (scp_457.ts) to stand as:
// one stage is drawn at a time. No three, so that the page may import it.

export type Fire457 = {
  /** What he has burned, of what fills the arch, 0 to 1. */
  readonly fed: number;
  /** His blow is on its way: he leans out, with a fire in his hand for so much (`throwsFire`). Null while he strikes nobody. */
  readonly strikes: number | null;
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

/**
 * The fire he throws (2026-12-24, as asked: "the fire itself crosses to him: it leaves the hand, reaches him at the hit, its
 * size goes with the number"): the word the attack `sends` over for a blow of `n` (beats.tsx), what that word says, and how
 * big its fire is, 0 to 1: a fire for 13 is a third of one for 116.
 */
export const throwsFire = (n: number): string => `fire:${n}`;
export const firesFor = (sends: string | undefined): number | null => (sends?.startsWith("fire:") === true ? Number(sends.slice(5)) : null);
export const bigFire = (n: number): number => Math.min(1, Math.max(0.2, Math.sqrt(n) / 11));

/** The fire in his hand while he leans out with it: where that is on the stage, how much of it is lit, 0 to 1, for how much, and his own clock. */
export type HeldFire = { readonly x: number; readonly y: number; readonly lit: number; readonly n: number; readonly time: number };
let held: HeldFire | null = null;
export const holdsFire = (now: HeldFire | null): void => {
  held = now;
};
export const heldFire = (): HeldFire | null => held;

let is: Fire457 | null = null;
export const fireIs = (now: Fire457 | null): void => {
  is = now;
  if (now === null || now.strikes === null) held = null;
};
export const fireNow = (): Fire457 | null => is;

/** Whether a card burns between his fingers just now: the page has the card, and the figure its fire. */
let inHand = false;
export const burnsInHand = (now: boolean): void => {
  inHand = now;
};
export const handBurns = (): boolean => inHand;
