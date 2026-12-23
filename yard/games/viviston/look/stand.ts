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
  2: { free: 'under', works: 'under', back: 410, row: { y: 380, high: 60, lies: true } },
  3: { free: 'under', works: 'back', back: 460, row: { y: 360, high: 60, lies: false } },
};
export const ARRANGED = ALL[HANDS];
/** How long she is in a fight, on such a page. */
export const LONG = 960; const PAGE = { w: 1440, h: 800, /** her middle */ x: 713 } as const;
/** How many pixels of a window are one of those. */
export const unitOf = ({ w, h }: { readonly w: number; readonly h: number }): number => Math.min(w / PAGE.w, h / PAGE.h);
/** The row of what blocks in a window: its middle, and the room it takes from top to bottom. Ships and all that is written at them stay over it (asked for so, 2026-12-23). */
export const rowIn = (size: { readonly w: number; readonly h: number }): { readonly y: number; readonly top: number; readonly bottom: number } => { const u = unitOf(size), y = (ARRANGED.row.y / PAGE.h) * size.h, half = (ARRANGED.row.high / 2) * u; return { y, top: y - half, bottom: y + half }; };
/** Where along her back or under her, in lengths of hers from her stern, the feet of so many arms are: spread evenly over the part of her that is broad enough, for any number of them. No arm belongs to a rib (asked for so, 2026-12-23). */
const FEET = { from: 0.155, to: 0.815 } as const;
export const footAt = (i: number, many: number): number => FEET.from + ((FEET.to - FEET.from) * (i + 0.5)) / Math.max(1, many);
/** Where the palm of a hand is that has nothing to do, from where its arm leaves her over her back and under her, and half of its palm, all in lengths of hers. */
export const RESTS = { back: { x: 0.0646, y: -0.0594 }, under: { x: 0.05, y: 0.053 }, palm: KNUCKLES / 2 / LONG } as const;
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
