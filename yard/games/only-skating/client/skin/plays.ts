import { POOL } from '../../mechanics/line/cards.ts';
import { ownShape, trickOf, type Trick } from './tricks.ts';

/** The trick each card is played with, by the card's art slug, from the symbols it is dealt with. */
const TRICKS = new Map<string, Trick>();
export function trickFor(slug: string): Trick {
  const known = TRICKS.get(slug);
  if (known) return known;
  const print = (POOL as Readonly<Record<string, (typeof POOL)[keyof typeof POOL] | undefined>>)[slug]?.symbols?.[0];
  const trick = trickOf(slug, print ? { spin: 0, flip: 0, hands: 0, grind: 0, ...print } : null);
  TRICKS.set(slug, trick);
  return trick;
}

/** Whether she has a trick by this name: every card of the pool has, and so has each moment with a shape of its own. */
export const plays = (name: string): boolean => name in POOL || ownShape(name);
