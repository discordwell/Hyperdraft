// The answers of a signal are slips of paper, laid by hand each at its place (`calls/`), and what stands on one is longer in one run than in another: two of three cubicles are free, or none. So each stands where it is laid, or as
// much lower as the one over it needs, and all of them higher where the last would lie on the foot of the page (reported 2026-12-26: on a phone the second of ten signals lay on the last line of the first).
/** Between two of them, in dots of the page they lie on; and what the frame of the words over them stands out. */
export const GAP = 5, RIM = 9;
/** One of them as it is laid: its place and its size. */
export type Slip = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** How far down each goes; less than 0: up. `from`: where the words over them end. `to`: where the foot of the page begins. */
export function apart(slips: readonly Slip[], from: number, to: number): readonly number[] {
  const downs = slips.map(() => 0), beside = (a: Slip, b: Slip): boolean => a.x < b.x + b.w && b.x < a.x + a.w, order = slips.map((_, i) => i).sort((i, j) => slips[i]!.y - slips[j]!.y), end = (i: number): number => slips[i]!.y + downs[i]! + slips[i]!.h;
  order.forEach((i, n) => { for (const j of order.slice(0, n)) if (beside(slips[i]!, slips[j]!)) downs[i] = Math.max(downs[i]!, end(j) + GAP - slips[i]!.y); });
  // From the last on up: each makes room for those under it, as far as the words over them let it.
  let least = to;
  for (const i of order.toReversed()) { const all = order.filter((j) => beside(slips[i]!, slips[j]!)), under = all.filter((j) => slips[j]!.y > slips[i]!.y).map((j) => slips[j]!.y + downs[j]! - GAP); least = Math.min(to, ...under); const over = end(i) - least; if (over > 0) downs[i] = Math.max(downs[i]! - over, from + GAP - slips[i]!.y); }
  // Where there is not room for all of them they lie as close as they can from the top.
  order.forEach((i, n) => { for (const j of order.slice(0, n)) if (beside(slips[i]!, slips[j]!)) downs[i] = Math.max(downs[i]!, end(j) + 1 - slips[i]!.y); });
  return downs;
}
