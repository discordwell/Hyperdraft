/**
 * Many points at once are counted out on the cats they come from: one after another sits up with what it brings, each heard a
 * tone higher than the last, and the numbers of the house go up with them. Plain numbers, so that the time a beat takes, the
 * room, its sound and the last page go by the same ones. A gain of one or two is said by its place, as ever. What a bowl
 * costs whose cats are sick is counted off them in the same way (`falls`): each of them brings less than nothing.
 */
import { PACE_MS } from '../../pace';
import type { House, PlaceName, Who } from './types';

/** What a cat brings, by where it stands (`points` of a house); `score`: its places have it already, and only the house number has waited for it. */
export type Parts = Partial<Record<PlaceName | 'more' | 'score', number>>;
/** The cats that bring a house what it has more after a beat (`gains`, src/table/games/cats.py). */
export type Gains = Partial<Record<Who, readonly (readonly [cat: string, parts: Parts])[]>>;
export interface Share { who: Who; cat: string; by: number; parts: Parts }

const SIDES = ['you', 'foe'] as const;
export const sharesOf = (gains: Gains | undefined): Share[] =>
  SIDES.flatMap((who) => (gains?.[who] ?? []).map(([cat, parts]) => ({ who, cat, by: Object.values(parts).reduce((sum, n) => sum + n, 0), parts })));

/** What a cat brings is read over it so long, and longer where it is the only one; then it flies to the number of the house for so long, ms. */
export const READ_MS = 110, ALONE_MS = 210, FLIES_MS = 320;
/** From one cat to the next, ms: many are faster, so that all of it is over in little more than a second; and the last of it gets to the house. */
export const NEXT_MS = 110;
const ALL_MS = 760, SUM_MS = 380;
export const nextMs = (cats: number): number => Math.min(NEXT_MS, ALL_MS / Math.max(1, cats));
export const countMs = (cats: number): number => cats * nextMs(cats) + SUM_MS;
/** When each of them is counted, ms after the beat begins: nobody before who brought it is down (`from`), and all of them within the beat. */
export function countsAt(cats: number, beatMs: number, from: number): number[] {
  const step = Math.min(nextMs(cats), Math.max(40, (beatMs - from - SUM_MS) / cats));
  return Array.from({ length: cats }, (_, i) => Math.round(from + (i + 0.5) * step));
}

/** How much of its pace a beat takes to last so many ms at the common one (`BEAT` and `again` in pace.ts): what falls on them in their own move is told a little faster, and one after others of its kind (`nth`) too. */
export const lastsFor = (ms: number, ofTheirs: boolean, nth = 0): number => ms / PACE_MS / (ofTheirs ? 0.3 : 0.42) / Math.max(0.5, 0.82 ** nth);

/** A house as it stands while these have not been counted yet. */
export function uncounted(house: House, left: readonly Share[]): House {
  if (!left.length) return house;
  const points = { ...house.points };
  let { score } = house;
  for (const { by, parts } of left) {
    score -= by;
    for (const [at, n] of Object.entries(parts) as [keyof Parts, number][]) if (at !== 'score') points[at] -= n;
  }
  return { ...house, points, score };
}

/** How large the plate of a house has grown with so many points at once, or shrunk. */
export const grownBy = (points: number): number => (points > 0 ? 1.06 + Math.min(0.46, 0.034 * points) : 1 - Math.min(0.24, -0.02 * points));
