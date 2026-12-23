// How high the hands of a dock stand, and where she lies under them: reckoned from the page's size and the longest words alone.
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Stand } from '../client/her-layer.tsx';
import { lies } from './stand.ts';

/** How high a hand stands with what it holds, at the most, as a rule at the least, and where there is no room at all; and how much lower than in a fight she lies. */
const HIGH = { most: 268, least: 188, low: 150, lower: 42 } as const;
/** The bar above; and all that stands under a hand but its sentence: the station, the name. */
const BAR = 54, UNDER = 58;
/** So far her arms reach up over the middle of her place, and so far she hangs under it, for her length. */
export const OVER_HER = 0.075, UNDER_HER = 0.234;
/** The words stand clear of her arms: where they are long the hands of the station get smaller, and then she lies lower and is smaller, by as much as the longest need (asked for so, 2026-12-23). */
export function clear(box: DesignBox, words: number): { readonly high: number; readonly stand: Stand } {
  const at = lies(box), { w, h } = box.size, others = BAR + 6 + UNDER + words + 8, long = (high: number): number => (h - 6 - others - high) / (OVER_HER + UNDER_HER), put = (high: number, w: number): { readonly high: number; readonly stand: Stand } => ({ high: Math.round(high), stand: { ...at, w, y: Math.max(Math.min(at.y + HIGH.lower, h - 6 - UNDER_HER * w), others + high + OVER_HER * w) } });
  const high = Math.max(HIGH.least, Math.min(HIGH.most, h - 6 - others - (OVER_HER + UNDER_HER) * at.w)), wide = Math.min(at.w, long(high));
  return wide >= 0.66 * w ? put(high, wide) : put(HIGH.low, Math.max(0.5 * w, Math.min(0.66 * w, long(HIGH.low))));
}

/** Where the hands of a row stand along it: those with a room of their own have it, and the others share what is left, no wider than `most` (asked for so, 2026-12-23). `ends`: whoever comes in over a side of the page stands at that very edge. */
export function along(own: readonly (number | null)[], ends: { readonly first: boolean; readonly last: boolean }, { w, gap, side, most }: { readonly w: number; readonly gap: number; readonly side: number; readonly most: number }): readonly { readonly left: number; readonly wide: number }[] {
  const from = ends.first ? 0 : side, to = ends.last ? w : w - side, others = own.filter((x) => x === null).length, taken = own.reduce<number>((n, x) => n + (x ?? 0), 0);
  const share = others === 0 ? 0 : Math.min(most, (to - from - taken - gap * (own.length - 1)) / others), all = taken + share * others, spare = to - from - all;
  // They stand in the middle; but from an edge of the page on they are spread evenly.
  const between = own.length > 1 && (ends.first || ends.last) ? spare / (own.length - 1) : gap; let left = ends.first ? 0 : ends.last ? w - all - between * (own.length - 1) : (w - all - gap * (own.length - 1)) / 2;
  return own.map((x) => { const at = { left, wide: x ?? share }; left += at.wide + between; return at; });
}
