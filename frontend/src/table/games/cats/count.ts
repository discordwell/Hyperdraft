/**
 * Many points at once are counted out on the cats they come from: one after another sits up with what it brings, each heard a
 * tone higher than the last, and the numbers of the house go up with them. Plain numbers, so that the time a beat takes, the
 * room, its sound and the last page go by the same ones. A gain of one or two is said by its place, as ever. What a bowl
 * costs whose cats are sick is counted off them in the same way (`falls`): each of them brings less than nothing.
 */
import { PACE_MS } from '../../pace';
import type { Beat } from '../../types';
import type { House, PlaceName, Who } from './types';

/** What a cat brings, by where it stands (`points` of a house). */
export type Parts = Partial<Record<PlaceName | 'more', number>>;
/** The cats that bring a house what it has more after a beat (`gains`, src/table/games/cats.py). */
export type Gains = Partial<Record<Who, readonly (readonly [cat: string, parts: Parts])[]>>;
export interface Share { who: Who; cat: string; by: number; parts: Parts }

const SIDES = ['you', 'foe'] as const;
export const sharesOf = (gains: Gains | undefined): Share[] =>
  SIDES.flatMap((who) => (gains?.[who] ?? []).map(([cat, parts]) => ({ who, cat, by: Object.values(parts).reduce((sum, n) => sum + n, 0), parts })));

/** From one cat to the next, ms: many are faster, so that all of it is over in little more than a second; and the sum is looked at. */
const NEXT_MS = 150, ALL_MS = 900, SUM_MS = 260;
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
    for (const [at, n] of Object.entries(parts) as [keyof Parts, number][]) points[at] -= n;
  }
  return { ...house, points, score };
}

/** How large the plate of a house has grown with so many points at once, or shrunk. */
export const grownBy = (points: number): number => (points > 0 ? 1.06 + Math.min(0.46, 0.034 * points) : 1 - Math.min(0.24, -0.02 * points));

/** The gain of a step that was counted out on the most cats, and who came to make it so: what one saw of the round. */
export interface Counted { who: Who; cats: string[]; points: number; came: string | null; side?: Who; place?: PlaceName }
export function countedIn(beats: readonly Beat[]): Counted | null {
  let most: Counted | null = null;
  beats.forEach((beat, i) => {
    if (beat.kind !== 'counts') return;
    const before = beats[i - 1] as (Beat & { cat?: string; side?: Who; place?: PlaceName; to_side?: Who; to_place?: PlaceName }) | undefined, comes = before && /^(lies|visits|moves)$/.test(before.kind);
    for (const who of SIDES) {
      const shares = sharesOf(beat.gains as Gains).filter((s) => s.who === who), points = shares.reduce((sum, s) => sum + s.by, 0);
      if (shares.length > 1 && points > (most?.points ?? 0)) most = { who, cats: shares.map((s) => s.cat), points, came: (comes && before.cat) || null, side: before?.to_side ?? before?.side, place: before?.to_place ?? before?.place };
    }
  });
  return most;
}
