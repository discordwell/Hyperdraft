// Where she lies, and in a fight all that depends on where her hands are.
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Stand } from '../client/her-layer.tsx';
import { newBody } from './dress.ts';
import { FLANK as F, SITS } from './flank.ts';
import { KNUCKLES } from './jib.ts';

/** So much of a page is asked for here. */
type Page = Pick<DesignBox, 'size' | 'form'>;
export const lies = ({ form, size: { w, h } }: Page): Stand => ({ x: w * 0.5, y: h * (form === 'phone' ? 0.54 : 0.57), w: w * 0.8 });
/** In a fight a hand that has nothing to do hangs under her, and one that works comes up from behind the line of her back; what blocks has a row of its own over that (chosen so, 2026-12-23). In the pixels of a page so wide and so high.
 * `back`: how high the line of her back is, at the middle of her: so high that her largest hand hangs free under her. `row`: how high the middle of what blocks is, a container or a caught ship, and how high a thing there is at most. Nothing else is ever in it: no name, no number of another thing, no hand that rests. `says`: from where to where it is read what the thing is that is pointed at. `hangs`: how far under her line the palm of a hand is that hangs. */
type Plan = { readonly w: number; readonly h: number; readonly back: number; readonly row: { readonly y: number; readonly high: number }; readonly says: { readonly top: number; readonly foot: number }; readonly hangs: number };
/** In ink she is longer and stands higher, for her ribs go down farther than the old hull did. */
const DESK: Plan = newBody ? { w: 1440, h: 800, back: 362, row: { y: 292, high: 56 }, says: { top: 252, foot: 362 }, hangs: 88 } : { w: 1440, h: 800, back: 430, row: { y: 324, high: 60 }, says: { top: 281, foot: 430 }, hangs: 88 };
/** The same on a window as low as a phone's, where the ships have a third of its height and she and her hands the rest: blood and buttons stand beside her, and not on her (asked for so, 2026-12-23). */
const LOW: Plan = newBody ? /* her open roofs reach higher than her back did: she lies lower for that, or a blow is written on a hull's number */ { w: 1440, h: 665, back: 284, row: { y: 212, high: 50 }, says: { top: 172, foot: 289 }, hangs: 66 } : { w: 1440, h: 665, back: 318, row: { y: 227, high: 54 }, says: { top: 183, foot: 323 }, hangs: 66 };
type Size = { readonly w: number; readonly h: number };
const planOf = ({ h }: Size): Plan => (h < 500 ? LOW : DESK);
/** How long she is in a fight, on such a page. */
export const LONG = newBody ? 1070 : 960; const /** her middle */ MID = 713;
/** How many pixels of a window are one of those. */
export const unitOf = (size: Size): number => { const { w, h } = planOf(size); return Math.min(size.w / w, size.h / h); };
/** How high a place of that page is in a window. In a low one all is so far from its foot, and what is left over the ships have. */
const highIn = (size: Size, y: number): number => { const plan = planOf(size); return plan === LOW ? size.h - (plan.h - y) * unitOf(size) : (y / plan.h) * size.h; };
/** The row of what blocks in a window: its middle, and the room it takes from top to bottom. Ships and all that is written at them stay over it (asked for so, 2026-12-23). */
export const rowIn = (size: Size): { readonly y: number; readonly top: number; readonly bottom: number } => { const { row } = planOf(size), y = highIn(size, row.y), half = (row.high / 2) * unitOf(size); return { y, top: y - half, bottom: y + half }; };
/** Where all that is pointed at in a fight says what it is: always in this one place, over the middle of her, under the ships and over the line of her back, for there nothing else is read (asked for so, 2026-12-23). In pixels of a window: its middle, its top, how low it goes, how wide it is at most, how large it is written, and where it may begin and end at the sides. */
export type Says = { readonly x: number; readonly top: number; readonly foot: number; readonly wide: number; readonly px: number; readonly from: number; readonly to: number };
export const saysIn = (size: Size): Says => { const u = unitOf(size), { says } = planOf(size); return { x: (MID / DESK.w) * size.w, top: highIn(size, says.top), foot: highIn(size, says.foot), wide: 900 * u, px: Math.max(size.h < 500 ? 13 : 15, 16 * u), from: 20 * u, to: size.w - 20 * u }; };
/** Where along her back or under her, in lengths of hers from her stern, the feet of so many arms are: spread evenly over the part of her that is broad enough, and under her over that where her belly is level, for any number of them. No arm belongs to a rib (asked for so, 2026-12-23). */
export const FEET: { readonly [side in 'back' | 'under']: { readonly from: number; readonly to: number } } = /* in ink five stand under her five ribs */ newBody ? { back: { from: 0.205, to: 0.71 }, under: { from: 0.205, to: 0.71 } } : { back: { from: 0.155, to: 0.815 }, under: { from: 0.262, to: 0.862 } };
export const footAt = (i: number, many: number, side: 'back' | 'under' = 'back'): number => { const { from, to } = FEET[side]; return from + ((to - from) * (i + 0.5)) / Math.max(1, many); };
/** Where the foot of an arm is that works over her back, in pixels of a window: it slides along behind her, where nobody sees it, to beside what its hand has, so that the arm stands up there and does not lie along her back; but never beyond the first pane by her tail or the one before the stone of her brow, and from there it leans (asked for so, 2026-12-23). `i` and `many`: its place, and `seat` where its foot would be by that; `hand`: where its hand is, and `over` how high over her line. */
export const slides = (i: number, many: number, seat: number, hand: number, over: number, u: number, /** Where its elbow is, for a hand that lies close over her and points along her, and how much that holds, 0 to 1: its arm comes up there and not from before its fingers (asked for so, 2026-12-23). */ elbow?: { readonly x: number; readonly holds: number }): number => {
  const far = over < 40 * u ? 74 * u : Math.max(30 * u, 0.42 * over), beside = hand - Math.max(-far, Math.min(far, hand - seat)), to = elbow === undefined ? beside : beside + (elbow.x - beside) * elbow.holds, is = footAt(i, many);
  /* two of them never come up in the one place */ const least = 0.15 + 0.035 * i, most = 0.86 - 0.035 * (many - 1 - i); return Math.max(seat + (least - is) * LONG * u, Math.min(seat + (most - is) * LONG * u, to));
};
/** Where there are so many that they would stand in one another, all of them are smaller together: 1 as they are (asked for so, 2026-12-23). */
export const smaller = (many: number): number => Math.max(0.72, Math.min(1, (((FEET.under.to - FEET.under.from) / Math.max(1, many)) * LONG) / 84));
/** What takes two of her places is so much larger, arm and hand, and hangs in the room of two; all others are of one size (asked for so, 2026-12-23). */
export const LARGE = 1.5;
/** Half of a palm where so many hang, in lengths of hers. */
export const palmOf = (many: number, large = false): number => ((KNUCKLES / 2) * smaller(many) * (large ? LARGE : 1)) / LONG;
/** Where the palm of a hand is that has nothing to do, from where its arm leaves her, in pixels of that page: it hangs straight down. Over her back, on a page that leaves no room under her, its finger tips are just over that. */
const RESTS = { back: { x: 68, y: -62 }, under: { x: 0 } } as const;
/** The same, in lengths of hers. */
export const restOf = (side: 'back' | 'under', many: number, /** On a window as low as a phone's. */ low = false): { readonly x: number; readonly y: number } => { const { x, y } = side === 'back' ? RESTS.back : { ...RESTS.under, y: (low ? LOW : DESK).hangs }, k = smaller(many) / LONG; return { x: x * k, y: y * k }; };
/** Where she stands open her arms stand on their posts as cranes do, and no two rest alike: the palm of each from its foot, in pixels of that page. Its bend is so much higher than its palm (asked for so, 2026-12-23). */
const CRANES = [{ x: 74, y: -54 }, { x: 58, y: -82 }, { x: 84, y: -66 }, { x: 62, y: -50 }, { x: 66, y: -86 }] as const, BENDS = 68;
/** The same for the arm in this seat, in lengths of hers, and `top`: how high all of it is over the line of her back. */
export const craneAt = (i: number, many: number): { readonly x: number; readonly y: number; readonly top: number } => { const { x, y } = CRANES[i % CRANES.length]!, k = smaller(many) / LONG; return { x: x * k, y: y * k, top: (BENDS - y) * k }; };
/** How much the wrist of each gives that has nothing to do, 0 to 1, by its seat: they are all alike, and none is another's copy. */
export const GIVES = [0.05, 0.3, 0.12, 0.38, 0.2] as const;
/** In a fight. The line of her back is where the plan has it. */
export const fights = ({ size }: Pick<DesignBox, 'size'>): Stand => {
  const long = LONG * unitOf(size), k = long / F.w, mid = F.back.reduce((a, b) => (Math.abs(b[0] - F.w / 2) < Math.abs(a[0] - F.w / 2) ? b : a))[1];
  return { x: (MID / DESK.w) * size.w - SITS.x * long, y: highIn(size, planOf(size).back) + (F.h / 2 - mid) * k - SITS.y * long, w: long };
};
/** Where her hands stand up in a row she lies a little lower and is a little smaller: they need the room over her, and on a phone what waits lies over her tail and her brow. */
export const standsOf = (box: Page): Stand => { const at = lies(box), { w, h } = box.size; return { ...at, y: h * (box.form === 'phone' ? 0.653 : /* what a part can grow into is read under her */ 0.58), w: w * (box.form === 'phone' ? 0.62 : 0.74) }; };
/** Which turret each arm stands on: `ends`, where they reach, from her stern on, and `posts`, where the turrets are. Each has its own, in the same order, as near to what it takes as that goes; where there are more arms than turrets they share, evenly. */
export function turretsFor(ends: readonly number[], posts: readonly number[]): readonly number[] {
  const n = ends.length, m = posts.length; if (n > m) return ends.map((_, i) => Math.min(m - 1, Math.floor((i * m) / n)));
  // best[i][j]: the least way of the first i of them on the first j turrets.
  const best = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, () => (i === 0 ? 0 : Infinity))), takes = best.map((r) => r.map(() => false));
  for (let i = 1; i <= n; i++) for (let j = i; j <= m; j++) { const on = best[i - 1]![j - 1]! + Math.abs(ends[i - 1]! - posts[j - 1]!), off = best[i]![j - 1]!; best[i]![j] = Math.min(on, off); takes[i]![j] = on < off; }
  const out: number[] = []; for (let i = n, j = m; i > 0; j--) if (takes[i]![j]) { out[i - 1] = j - 1; i--; } return out;
}
