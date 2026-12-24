/** One low row of cards, however many: each lies over the one to its left, and the one that is pointed at lies whole. Pure sums. */

/** The card whose place at rest `x` lies in: `lies` are the left edges at rest. */
export const placeAt = (lies: readonly number[], x: number): number => Math.max(0, lies.filter((left) => left <= x).length - 1);

/** How far each card moves (px) while the one at `up` is whole: those after it go on to the right as far as the row reaches, and where it does not reach
 * the one that is up goes to the left. It always lies where its own place at rest was, so the pointer that brought it up is still on it. */
export function givesWay(lies: readonly number[], up: number, card: number, gap: number): number[] {
  const still = lies.map(() => 0), after = lies.length - 1 - up, end = lies[lies.length - 1];
  if (after < 1 || lies[up + 1] - lies[up] >= card) return still;
  const strip = after > 1 ? (end - lies[up + 1]) / (after - 1) : 0;
  const next = Math.max(lies[up + 1], Math.min(lies[up] + card + gap, end - (after - 1) * strip * 0.55)); // of every other card at least so much of its own strip is seen
  const step = after > 1 ? (end - next) / (after - 1) : 0;
  return still.map((_, i) => (i === up ? Math.min(0, Math.max(next - gap, lies[up + 1]) - card - lies[up]) : i > up ? Math.max(0, next + (i - up - 1) * step - lies[i]) : 0));
}
