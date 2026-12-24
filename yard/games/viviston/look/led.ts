// A hand that a finger leads past her, or that goes past her by itself: its arm stays on the side of her it comes from, before her and with its elbow on that side, until its wrist is out on the other one. There the other arm is under it at once, for it is no length yet, and the first one goes back into her. So it is never without an arm, and none goes through her (asked for so, 2026-12-24).

/** In halves of a palm: from the middle of a palm to its wrist; and how far out from her line it is where its fingers begin to turn towards her, and where they have. */
const WRIST = 2, BEGINS = 4.2, TURNED = 1.1;
export type Led = {
  readonly under: boolean;
  /** It has just come out on this side, and its fingers stay as they are until it is well clear of her. */ readonly fresh: boolean;
  /** How far its fingers are up, 0 as it hangs under her to 1. */ readonly up: number;
};
export type Leads = { readonly y: number; /** Her lines there: her back and her belly. */ readonly top: number; readonly foot: number; /** Half a palm. */ readonly size: number; /** How far under her it hangs at rest: it begins to turn from there. */ readonly hangs: number };
const smooth = (t: number): number => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };
/** `was`: how it was the moment before; null: it is new. */
export function ledPast(was: Pick<Led, 'under' | 'fresh'> | null, { y, top, foot, size, hangs }: Leads): Led {
  /** How far out from her it is on a side. */
  const out = (under: boolean): number => (under ? y - foot : top - y) / size, begins = Math.min(BEGINS, hangs / size), ends = Math.min(TURNED, begins - 1);
  let { under, fresh } = was ?? { under: y > (top + foot) / 2, fresh: false };
  if (out(!under) >= WRIST) { under = !under; fresh = true; } else if (fresh && out(under) < 0.8 * WRIST) { /* it goes back again as it came */ under = !under; fresh = false; }
  if (out(under) >= begins) fresh = false;
  const turned = fresh ? 0 : smooth((begins - out(under)) / (begins - ends)); return { under, fresh, up: under ? turned : 1 - turned };
}
