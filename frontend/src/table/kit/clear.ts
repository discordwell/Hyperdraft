/** Where a card held up over the board may stand so that what it is aimed at is still seen. */
export interface Box { left: number; top: number; width: number; height: number }

const GAP = 12;

/** How much of `others` a box lies over, in square px. */
export const covered = (box: Box, others: readonly Box[]): number => others.reduce((sum, o) => (
  sum + Math.max(0, Math.min(box.left + box.width, o.left + o.width) - Math.max(box.left, o.left))
    * Math.max(0, Math.min(box.top + box.height, o.top + o.height) - Math.max(box.top, o.top))), 0);

/** The nearest place to `home` inside `room` where the box lies over the least of `about`, and then over the least of `others`: `home` itself, if it is clear. */
export function clearOf(home: Box, about: readonly Box[], room: Box, others: readonly Box[] = []): Box {
  const all = [...about, ...others];
  if (!covered(home, all)) return home;
  const inside = (at: number, from: number, size: number, own: number) => Math.max(from, Math.min(from + size - own, at));
  const lefts = [home.left, ...all.flatMap((a) => [a.left - GAP - home.width, a.left + a.width + GAP])].map((x) => inside(x, room.left, room.width, home.width));
  const tops = [home.top, ...all.flatMap((a) => [a.top - GAP - home.height, a.top + a.height + GAP])].map((y) => inside(y, room.top, room.height, home.height));
  const far = (b: Box) => Math.hypot(b.left - home.left, b.top - home.top);
  return tops.flatMap((top) => lefts.map((left): Box => ({ ...home, left, top })))
    .map((box) => [covered(box, about), covered(box, others), far(box), box] as const)
    .reduce((best, one) => { const i = [0, 1, 2].find((n) => Math.abs((one[n] as number) - (best[n] as number)) > 0.5); return i !== undefined && one[i] < best[i] ? one : best; })[3];
}
