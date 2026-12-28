// Which light of Viviston goes out when. They go out from the top to the bottom and from left to right, and turn black the other way round, from right to left and from the bottom
// to the top: the last that went out is the first that turns black (asked for so by the owner, 2026-12-26). A light is a quarter of the city and has the same number in every picture of it.
import { inked } from '../dress.ts';
import { INK_GREAT, INK_WINDOWS } from './ink-windows.ts';
import { WINDOWS } from './windows.ts';

/** The great gate of the harbour, where every road of the city begins. */
export const HARBOUR = 0;
/** The lights that can be told from the others by their size: that gate, the top of the city, and the lamps at the ends of its long arms and at the root of the longest. */
export const GREAT: ReadonlySet<number> = new Set(inked ? INK_GREAT : [HARBOUR, 26, 38, 28, 34, 12]), OF = inked ? INK_WINDOWS : WINDOWS;

/** So many of them are in a row, as one reads a page. */
const ROW = 5;
const had = new Map<number, readonly number[]>();
/** For each of the `of` lights how many burn longer than it: with n left, those below n burn, and with n black, those below n are black. So one that comes on again is the one that went out last. */
export function staysOf(of: number): readonly number[] {
  const old = had.get(of); if (old !== undefined) return old;
  const at = (q: number): readonly [x: number, y: number] => { const [x = 0, y = 0] = OF.far[q] ?? []; return [x, y]; }, down = Array.from({ length: of }, (_, q) => q).sort((a, b) => at(a)[1] - at(b)[1]);
  const read = Array.from({ length: Math.ceil(of / ROW) }, (_, i) => down.slice(i * ROW, (i + 1) * ROW).sort((a, b) => at(a)[0] - at(b)[0])).flat(), stays = Array.from({ length: of }, () => 0);
  read.forEach((q, nth) => { stays[q] = of - 1 - nth; });
  had.set(of, stays); return stays;
}
