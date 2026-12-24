// Which light of Viviston goes out when. The rules know only how many are left; which ones those are is drawn once for each run, so no two runs see the same city go dark (asked for so, 2026-12-24).
// A light is a quarter of the city and has the same number in every picture of it, from far off and near by.
import { loose, some } from '../../rules/dice.ts';

/** The great gate of the harbour, where every road of the city begins: it goes out last. */
export const HARBOUR = 0;
/** The light before it: the top of the city, which stands above all others. */
export const TOP = 26;
/** The lamps at the ends of its long arms and at the root of the longest: they go after all the common ones. */
export const FAR_ENDS: readonly number[] = [38, 28, 34, 12];
export const GREAT: ReadonlySet<number> = new Set([HARBOUR, TOP, ...FAR_ENDS]);

/** Whoever lies before the city on the first two maps hides these, the last two of them the second one on Hard (`before.ts`): of the common ones they go last, so that one that goes is seen to go (asked for so, 2026-12-24). */
export const BEHIND: readonly number[] = [23, 24, 25, 32, 33, 35, 20, 21];

const had = new Map<string, readonly number[]>();
/** For each of the `of` lights how many burn longer than it: with n left, those below n burn. So one that comes on again is the one that went out last. `drawn`: the run's own number (`city` in what the page is shown). */
export function staysOf(drawn: number, of: number): readonly number[] {
  const key = `${drawn}/${of}`, old = had.get(key); if (old !== undefined) return old;
  const die = loose(drawn), common = Array.from({ length: of }, (_, q) => q).filter((q) => !GREAT.has(q) && !BEHIND.includes(q)), last = [HARBOUR, TOP, ...some(die, FAR_ENDS, FAR_ENDS.length), ...some(die, BEHIND, BEHIND.length), ...some(die, common, common.length)].filter((q) => q < of);
  const stays = Array.from({ length: of }, () => 0); last.forEach((q, n) => { stays[q] = n; });
  had.set(key, stays); return stays;
}
