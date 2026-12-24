// How an arm of hers holds something out. Over her back it stands up from behind her; what is pulled before her hangs from above, and its arm comes up behind her back, over it and down: only the forearm and the hand are before her (asked for so, 2026-12-23).
// All in the window's pixels; `k`: how many of them the page has for one of its own. A turn is 0 up, and goes as a clock does.
import type { Spot } from "../client/fight/arms-types.ts";

const smooth = (t: number): number => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q); };
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const between = (a: Spot, b: Spot, t: number): Spot => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });

/** How far a hand has turned over with what it has: 0 it stands up, 1 it hangs down, and it does so before its wrist comes down to her back, or the end of its forearm would be seen before her (asked for so, 2026-12-23). `long`: from its fingers to its wrist; `back`: how high her back is there; `home`: how high it is where it stands. */
export function hangs(at: Spot, { back, long, home, k }: { readonly back: number; readonly long: number; readonly home: number; readonly k: number }): number { const from = Math.max(home + 12 * k, back - long - 120 * k); return smooth((at.y - from) / Math.max(56 * k, back - long - 24 * k - from)); }

/** On which side of its arm a hand is: it changes only when that is plain. */
export const sideOf = (at: number, grows: number, was: 1 | -1 | undefined, k: number): 1 | -1 => (was !== undefined && Math.abs(at - grows) < 50 * k ? was : at < grows ? -1 : 1);
/** Where along her back the arm grows for a hand at `at`: at its own place, but never so far off that it cannot reach, and beside what hangs, or it would fold upon itself. */
export const growsAt = (own: number, at: number, side: 1 | -1, over: number, k: number): number => at - side * Math.min(430 * k, Math.max(270 * k * over, Math.abs(at - own)));

/** The same for a hand that is pulled, along the part of her that arms leave, `from` to `to`: where there is no more of her on that side the arm comes from the other one (2026-12-23: it came up out of the dark behind her). */
export function reachesFrom({ own, at, was, over, k, from, to }: { readonly own: number; readonly at: number; readonly was: 1 | -1 | undefined; readonly over: number; readonly k: number; readonly from: number; readonly to: number }): { readonly side: 1 | -1; readonly grows: number } {
  const first = sideOf(at, own, was, k), on = (x: number): boolean => x >= from && x <= to, [grows, other] = [growsAt(own, at, first, over, k), growsAt(own, at, first === 1 ? -1 : 1, over, k)];
  return on(grows) || !on(other) ? { side: first, grows: Math.max(from, Math.min(to, grows)) } : { side: first === 1 ? -1 : 1, grows: other };
}

/** Which way the hand points: `up` as it stands, or down and a little away from its arm. */
export function pointsTo(up: number, at: number, grows: number, side: 1 | -1, over: number, k: number): number {
  return mix(up, side * (Math.PI - Math.min(1, Math.abs(at - grows) / (430 * k)) * 0.42), over);
}

/** Where along her back the arms leave her for hands whose wrists are there: each comes the way its hand leans, or from a little nearer to her middle, so that it has its one bend; they stand apart from one another, none beyond `from` or `to`, and none goes across another (asked for so, 2026-12-23). `back`: how high her back is under it. `posts`: where her bays are open, each stands on one of the posts between them, as a crane does (asked for so, 2026-12-23). */
export function feetOf(hands: readonly { readonly wrist: Spot; readonly turn: number; readonly back: number }[], { from, to, apart, posts }: { readonly from: number; readonly to: number; readonly apart: number; readonly posts: readonly number[] }): readonly number[] {
  const mid = (from + to) / 2, least = Math.min(apart, (to - from) / Math.max(1, hands.length - 1)), order = hands.map(({ wrist: { x, y }, turn, back }, i) => ({ i, x, wants: x + (Math.abs(turn) > 0.2 ? -0.55 * Math.sin(turn) : 0.3 * Math.max(-1, Math.min(1, (mid - x) / (2 * apart)))) * Math.max(0, back - y) })).toSorted((a, b) => a.x - b.x), feet: number[] = [];
  if (posts.length >= hands.length && posts.length > 0) { onPosts(order.map((q) => q.wants), posts).forEach((x, j) => (feet[order[j]!.i] = x)); return feet; }
  order.reduce((last, q) => (feet[q.i] = Math.max(last + least, Math.min(to, Math.max(from, q.wants)))), -Infinity);
  order.reduceRight((next, q) => (feet[q.i] = Math.min(next - least, feet[q.i]!)), to + least); return feet;
}
/** For each of these places, from her stern on, a post of its own, so that all together are as near as they can be; there are as many posts at least. */
function onPosts(wants: readonly number[], posts: readonly number[]): readonly number[] {
  // The best for the first `i` places on the first `j` posts.
  type Best = { readonly far: number; readonly at: readonly number[] }; const none: Best = { far: Infinity, at: [] }; let row: readonly Best[] = Array.from({ length: posts.length + 1 }, () => ({ far: 0, at: [] }));
  for (const x of wants) { const next: Best[] = [none]; posts.forEach((post, j) => { const { far, at } = row[j]!, with_ = far + (x - post) ** 2; next.push(with_ < next[j]!.far ? { far: with_, at: [...at, post] } : next[j]!); }); row = next; }
  return row.at(-1)!.at;
}
/** The post for an arm that would leave her here: the nearest one, but not a new one for a little. */
export const postBy = (x: number, posts: readonly number[], was: number | undefined): number => { const best = posts.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a), posts[0] ?? x); return was !== undefined && posts.includes(was) && Math.abs(was - x) < 1.4 * Math.abs(best - x) + 20 ? was : best; };
/** Its elbow. `wrist`: where the arm begins to turn into the hand, that goes on along `x`, `y`. Standing up it is nearly straight; hanging its forearm comes down over her back. */
export function elbowOf({ root, wrist, x, y, back, over, rise }: { readonly root: Spot; readonly wrist: Spot; readonly x: number; readonly y: number; readonly back: number; readonly over: number; /** So high over her back it is where the hand is before her. */ readonly rise: number }): Spot {
  const gap = Math.hypot(wrist.x - root.x, wrist.y - root.y), stands = between(between(root, wrist, 0.6), { x: wrist.x - x * 0.4 * gap, y: wrist.y - y * 0.4 * gap }, 0.6);
  if (over === 0) return stands;
  const fore = Math.max(0.84 * rise, (wrist.y - back + rise) / Math.max(0.5, y));
  return between(stands, { x: wrist.x - x * fore, y: wrist.y - y * fore }, over);
}

/** The elbow of an arm that stands on a rib of hers and holds something out: it rises from the rib first, and only from there goes out to where its hand is (asked for so, 2026-12-23). `root`: where she says it stands (`arm:2/5`), and no deeper; `size`: half a palm of that hand. */
export function risen({ root, wrist, size }: { readonly root: Spot; readonly wrist: Spot; readonly size: number }): Spot {
  return { x: mix(root.x, wrist.x, 0.16), y: root.y - Math.max(4 * size, 0.62 * (root.y - wrist.y)) };
}
