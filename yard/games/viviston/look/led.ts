// A hand that a finger leads past her, or that goes past her by itself. At every moment it has one arm, and that ends in the hand (asked for so, 2026-12-24). It comes from the side of her that the hand comes from, and lies before her. Only where the wrist passes her edge on the other side is it another one, that comes out from behind her right under the wrist, and the first is gone in that same picture. A hand that is led round her, past her head or her tail, never passes that edge: it keeps the arm it has until it takes hold of something.
import type { Spot } from '../client/fight/arms-types.ts';

/** In halves of a palm: from the middle of a palm to its wrist; and how far out from her line it is where its fingers begin to turn towards her, and where they have. */
const WRIST = 2, BEGINS = 4.2, TURNED = 1.1;
export type Led = {
  readonly under: boolean;
  /** It has just come out on this side, and its fingers stay as they are until it is well clear of her. */ readonly fresh: boolean;
  /** It is before her, or its wrist has not yet come out over her edge. */ readonly before: boolean;
  readonly at: Spot;
  /** How far its fingers are up, 0 as it hangs under her to 1. */ readonly up: number;
};
export type Leads = {
  readonly at: Spot;
  /** Between these two an arm can come out of her, and there are her back and her belly at any place between them. */ readonly her: { readonly from: number; readonly till: number; readonly top: (x: number) => number; readonly foot: (x: number) => number };
  /** Half a palm. */ readonly size: number;
  /** How far under her it hangs at rest: it begins to turn from there. */ readonly hangs: number;
  /** Nobody leads it: it goes home, under her. */ readonly alone: boolean;
};
const smooth = (t: number): number => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };
/** `was`: how it was the moment before; null: it is new. However far it has gone since, it is followed all the way. */
export function ledPast(was: Pick<Led, 'under' | 'fresh' | 'before' | 'at'> | null, { at, her, size, hangs, alone }: Leads): Led {
  /** How far out from her it is on a side. */
  const out = (q: Spot, under: boolean): number => { const x = Math.max(her.from, Math.min(her.till, q.x)); return (under ? q.y - her.foot(x) : her.top(x) - q.y) / size; }, inside = (q: Spot): boolean => out(q, true) < 0 && out(q, false) < 0;
  let { under, fresh, before, at: from } = was ?? { under: out(at, true) > out(at, false), fresh: false, before: false, at };
  const steps = Math.max(1, Math.ceil(Math.hypot(at.x - from.x, at.y - from.y) / (0.5 * size)));
  for (let i = 1; i <= steps; i++) {
    const q = { x: from.x + ((at.x - from.x) * i) / steps, y: from.y + ((at.y - from.y) * i) / steps };
    if (q.x < her.from - size || q.x > her.till + size) before = false; else if (inside(q)) before = true;
    if (before && out(q, !under) >= WRIST) { under = !under; fresh = true; before = false; } else if (fresh && !before && out(q, under) < 0.8 * WRIST && Math.abs(q.x - Math.max(her.from, Math.min(her.till, q.x))) <= size) { /* it goes back again as it came */ under = !under; fresh = false; before = true; }
    if (out(q, under) >= Math.min(BEGINS, hangs / size)) fresh = false;
  }
  /* it was led round her and let go there: at home it hangs from under her */ if (alone && !under && out(at, true) >= WRIST) { under = true; fresh = false; before = false; }
  const begins = Math.min(BEGINS, hangs / size), ends = Math.min(TURNED, begins - 1), turned = fresh ? 0 : smooth((begins - out(at, under)) / (begins - ends)); return { under, fresh, before, at, up: under ? turned : 1 - turned };
}
