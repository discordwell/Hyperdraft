// Where she lies, and in a fight all that depends on where her hands are.
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import type { Stand } from '../client/her-layer.tsx';
import { FLANK as F, SITS } from './flank.ts';
import { KNUCKLES } from './jib.ts';

/** So much of a page is asked for here. */
type Page = Pick<DesignBox, 'size' | 'form'>;
export const lies = ({ form, size: { w, h } }: Page): Stand => ({ x: w * 0.5, y: h * (form === 'phone' ? 0.54 : 0.57), w: w * 0.8 });
/** THE ONE NUMBER FOR WHERE HER HANDS ARE IN A FIGHT (asked for so, 2026-12-23). 1: all of them on her back. 2: all of them under her. 3: a free hand hangs under her, and one that works comes up from behind her back. It is 3 unless the address says `?hands=1` or `?hands=2`. */
export const HANDS: 1 | 2 | 3 = ((said) => (said === '1' ? 1 : said === '2' ? 2 : 3))(new URLSearchParams(globalThis.location?.search ?? '').get('hands'));
/** What follows from it, each in the pixels of a page 1440 wide and 800 high. Whoever has to know one of these asks here. */
type Arranged = {
  /** Where a hand is that has nothing to do: folded on her back, or it hangs under her. */ readonly free: 'back' | 'under';
  /** From where an arm comes that works: up from behind the line of her back, or round from under her. */ readonly works: 'back' | 'under';
  /** How high the line of her back stands, at the middle of her. */ readonly back: number;
  /** The row of what blocks, a container or a caught ship: how high its middle is, how high a thing in it is at most, and whether it lies there on her back. Nothing else is ever in it: no name, no number of another thing, no hand that rests. */ readonly row: { readonly y: number; readonly high: number; readonly lies: boolean };
};
const ALL: Readonly<Record<1 | 2 | 3, Arranged>> = {
  1: { free: 'back', works: 'back', back: 555, row: { y: 372, high: 60, lies: false } },
  2: { free: 'under', works: 'under', back: 420, row: { y: 390, high: 60, lies: true } },
  3: { free: 'under', works: 'back', back: 436, row: { y: 326, high: 60, lies: false } },
};
export const ARRANGED = ALL[HANDS];
/** How long she is in a fight, on such a page. */
export const LONG = 960; const PAGE = { w: 1440, h: 800, /** her middle */ x: 713 } as const;
/** How many pixels of a window are one of those. */
export const unitOf = ({ w, h }: { readonly w: number; readonly h: number }): number => Math.min(w / PAGE.w, h / PAGE.h);
/** The row of what blocks in a window: its middle, and the room it takes from top to bottom. Ships and all that is written at them stay over it (asked for so, 2026-12-23). */
export const rowIn = (size: { readonly w: number; readonly h: number }): { readonly y: number; readonly top: number; readonly bottom: number } => { const u = unitOf(size), y = (ARRANGED.row.y / PAGE.h) * size.h, half = (ARRANGED.row.high / 2) * u; return { y, top: y - half, bottom: y + half }; };
/** Where all that is pointed at in a fight says what it is: always in this one place, over the middle of her, under the ships and over the line of her back, for there nothing else is read (asked for so, 2026-12-23). In pixels of a window: its middle, its top, how low it goes, how wide it is at most, how large it is written, and where it may begin and end at the sides. */
export type Says = { readonly x: number; readonly top: number; readonly foot: number; readonly wide: number; readonly px: number; readonly from: number; readonly to: number };
export const saysIn = (size: { readonly w: number; readonly h: number }): Says => { const u = unitOf(size), y = (at: number): number => (at / PAGE.h) * size.h; return { x: (PAGE.x / PAGE.w) * size.w, top: y(281), foot: y(430), wide: 900 * u, px: Math.max(15, 16 * u), from: 20 * u, to: size.w - 20 * u }; };
/** Where along her back or under her, in lengths of hers from her stern, the feet of so many arms are: spread evenly over the part of her that is broad enough, and under her over that where her belly is level, for any number of them. No arm belongs to a rib (asked for so, 2026-12-23). */
const FEET = { back: { from: 0.155, to: 0.815 }, under: { from: 0.262, to: 0.862 } } as const;
export const footAt = (i: number, many: number, side: 'back' | 'under' = 'back'): number => { const { from, to } = FEET[side]; return from + ((to - from) * (i + 0.5)) / Math.max(1, many); };
/** Where the foot of an arm is that works over her back, in pixels of a window: it slides along behind her, where nobody sees it, to beside what its hand has, so that the arm stands up there and does not lie along her back; but never beyond the first pane by her tail or the one before the stone of her brow, and from there it leans. Where the others rest in a row over her back it comes up between two of them (asked for so, 2026-12-23). `i` and `many`: its seat, and `seat` where its foot is when it rests; `hand`: where its hand is, and `over` how high over her line. */
export const slides = (i: number, many: number, seat: number, hand: number, over: number, u: number): number => {
  const room = (footAt(1, many) - footAt(0, many)) * LONG * u, far = over < 40 * u ? 74 * u : Math.max(30 * u, 0.42 * over), to = hand - Math.max(-far, Math.min(far, hand - seat)), at = ARRANGED.free === 'back' && Math.abs(to - seat) > 0.3 * room ? seat + (Math.round((to - seat) / room - 0.8) + 0.8) * room : to, is = footAt(i, many);
  /* two of them never come up in the one place */ const least = 0.15 + 0.035 * i, most = 0.86 - 0.035 * (many - 1 - i); return Math.max(seat + (least - is) * LONG * u, Math.min(seat + (most - is) * LONG * u, at));
};
/** Where there are so many that they would stand in one another, all of them are smaller together: 1 as they are (asked for so, 2026-12-23). */
export const smaller = (many: number): number => Math.max(0.72, Math.min(1, (((FEET.under.to - FEET.under.from) / Math.max(1, many)) * LONG) / 84));
/** Half of a palm of so many hands, in lengths of hers. */
export const palmOf = (many: number): number => ((KNUCKLES / 2) * smaller(many)) / LONG;
/** Where the palm of a hand is that has nothing to do, from where its arm leaves her, in pixels of that page: it hangs straight down, and the finger tips of one over her back are just over that. The one next to her brow lies along her back, for there it has room (asked for so, 2026-12-23). */
const RESTS = { back: { x: 68, y: -62 }, brow: { x: 106, y: -13 }, under: { x: 0, y: 88 } } as const;
/** The same for the arm in this seat, in lengths of hers. */
export const restOf = (side: 'back' | 'under', i: number, many: number, /** It has nothing in it. */ bare = true): { readonly x: number; readonly y: number } => { const { x, y } = RESTS[side === 'back' && bare && i === many - 1 ? 'brow' : side]; const k = smaller(many) / LONG; return { x: x * k, y: y * k }; };
/** Where she stands open her arms stand on their posts as cranes do, and no two rest alike: the palm of each from its foot, in pixels of that page. Its bend is so much higher than its palm (asked for so, 2026-12-23). */
const CRANES = [{ x: 74, y: -54 }, { x: 58, y: -82 }, { x: 84, y: -66 }, { x: 62, y: -50 }, { x: 66, y: -86 }] as const, BENDS = 68;
/** The same for the arm in this seat, in lengths of hers, and `top`: how high all of it is over the line of her back. */
export const craneAt = (i: number, many: number): { readonly x: number; readonly y: number; readonly top: number } => { const { x, y } = CRANES[i % CRANES.length]!, k = smaller(many) / LONG; return { x: x * k, y: y * k, top: (BENDS - y) * k }; };
/** How much the wrist of each gives that has nothing to do, 0 to 1, by its seat: they are all alike, and none is another's copy. */
export const GIVES = [0.05, 0.3, 0.12, 0.38, 0.2] as const;
/** In a fight on a desk. The line of her back is where this arrangement has it. */
export const fights = (box: DesignBox): Stand => {
  if (box.form === 'phone') return lies(box); const { size } = box, long = LONG * unitOf(size), k = long / F.w, mid = F.back.reduce((a, b) => (Math.abs(b[0] - F.w / 2) < Math.abs(a[0] - F.w / 2) ? b : a))[1];
  return { x: (PAGE.x / PAGE.w) * size.w - SITS.x * long, y: (ARRANGED.back / PAGE.h) * size.h + (F.h / 2 - mid) * k - SITS.y * long, w: long };
};
/** Where her hands stand up in a row she lies a little lower and is a little smaller: they need the room over her. */
export const standsOf = (box: Page): Stand => { const at = lies(box), { w, h } = box.size; return { ...at, y: h * 0.605, w: w * (box.form === 'phone' ? 0.7 : 0.74) }; };
/** Where the uprights are that her arms stand on, from the stern on, as she lies there, in the page's own pixels: by the table of her body. None in the body that has none. */
export const uprightsAt = ({ x, y, w }: Stand): readonly Spot[] => (F.bays?.roots.above ?? []).map((r) => ({ x: x + (SITS.x + r.x / F.w - 0.5) * w, y: y + (SITS.y + (r.y - F.h / 2) / F.w) * w }));
