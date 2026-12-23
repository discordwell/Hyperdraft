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
