// What stands over the heads of a phone's foes: each in its own man's column, over no head and over nothing of another's.
// One who has more to say than his column is wide has it over his neighbours' heads, a row higher, or drawn smaller; it moves
// off his middle only as far as leaves no doubt whose it is. Pure (test/columns.test.tsx has every fight).

import type { Rect } from "../../../../packages/shell/src/game.ts";
import { LEAST_OVER, OVER_HEAD } from "./table.ts";

/** One of them: his middle on the page, how far the next one's is to either side, where the foot of his sign stands lowest, and how wide and high it is at so much of its size. `side`: it stands beside his head there, from there to that side. */
export type Bearer = { readonly uid: number; readonly x: number; readonly left: number; readonly right: number; readonly foot: number; readonly side: -1 | 0 | 1; readonly wide: (of: number) => number; readonly high: (of: number) => number };
/** Where a sign stands: its middle, its foot, and how large, wide and high it is drawn. */
export type Stood = { readonly x: number; readonly foot: number; readonly of: number; readonly wide: number; readonly high: number };

/** How far a sign may stand off its man's middle, as shares of the way to the next one, the nearest first. */
const OFF = [0, 0.1, -0.1, 0.2, -0.2, 0.3, -0.3] as const;
/** How much smaller all of them are drawn at a time, where they have no place beside each other. */
const STEP = 0.08;
/** The least of its size any of them is drawn at then: six of them on a page 750 wide, each with three signs. */
const TIGHTEST = 0.5;
/** So many places are tried before all of them are drawn smaller. */
const TRIES = 600;
/** Between two signs, and between a sign and a head. */
const GAP = OVER_HEAD.gap;

const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w - 0.01 && b.x < a.x + a.w - 0.01 && a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01;

/**
 * `heads`: what no sign lies on, everybody's head; `taken`: the same for what the page has at the top of the stage (the
 * signs at its corner). Between `from` and `to` across.
 */
export function signsStand(all: readonly Bearer[], heads: readonly Rect[], taken: readonly Rect[], { from, to }: { readonly from: number; readonly to: number }): ReadonlyMap<number, Stood> {
  const rect = (s: Stood): Rect => ({ x: s.x - s.wide / 2, y: s.foot - s.high, w: s.wide, h: s.high });
  /** Every place for it at so much of its size beside the signs that stand: the lowest first, and of those the nearest to his middle. */
  const places = (b: Bearer, of: number, signs: readonly Rect[], faces: readonly Rect[]): readonly Stood[] => {
    const wide = b.wide(of), high = b.high(of), hold = (x: number): number => Math.max(from + wide / 2, Math.min(to - wide / 2, x));
    const mids = b.side !== 0 ? [hold(b.x + (b.side * wide) / 2)] : OFF.map((d) => b.x + d * (d > 0 ? b.right : b.left)).filter((x) => Math.abs(hold(x) - x) < 0.01);
    const feet = [...new Set([b.foot, ...[...faces, ...signs].map((r) => r.y - GAP).filter((y) => y < b.foot)])].sort((p, q) => q - p);
    return feet.flatMap((foot) => mids.map((x): Stood => ({ x, foot, of, wide, high }))).filter((s) => { const r = rect(s); return r.y >= 0 && ![...faces, ...signs, ...taken].some((o) => meet(r, o)); });
  };
  /** As much of its size as his column holds. The edges of a sign stay as thick when it is drawn smaller: what is still too wide then is drawn smaller once more. */
  const fits = (b: Bearer): number => {
    const room = b.side === 0 ? Math.min(b.left, b.right) : to - from, fit = (of: number): number => Math.max(LEAST_OVER, Math.min(of, (of * room) / Math.max(1, b.wide(of))));
    return fit(fit(1));
  };
  // Those with room in their own column stand on their heads, and the others over them.
  const wider = ({ b, of }: { readonly b: Bearer; readonly of: number }): boolean => b.wide(of) > Math.min(b.left, b.right);
  const order = all.map((b) => ({ b, of: fits(b) })).sort((p, q) => Number(wider(p)) - Number(wider(q)));
  // On the smallest box there is room for all of them beside each other and not over their heads.
  for (const faces of [heads, []]) for (let most = 1; most > TIGHTEST - STEP; most -= STEP) {
    let tries = TRIES;
    const stand = (i: number, stood: readonly (readonly [number, Stood])[]): readonly (readonly [number, Stood])[] | null => {
      if (i === order.length) return stood;
      const { b, of } = order[i]!;
      for (const s of places(b, Math.max(TIGHTEST, Math.min(of, most)), stood.map(([, x]) => rect(x)), faces)) {
        if (tries-- <= 0) return null;
        const rest = stand(i + 1, [...stood, [b.uid, s]]);
        if (rest !== null) return rest;
      }
      return null;
    };
    const stood = stand(0, []);
    if (stood !== null) return new Map(stood);
  }
  // No place for all of them: each on his own man then.
  return new Map(all.map((b) => { const wide = b.wide(LEAST_OVER); return [b.uid, { x: Math.max(from + wide / 2, Math.min(to - wide / 2, b.x + (b.side * wide) / 2)), foot: b.foot, of: LEAST_OVER, wide, high: b.high(LEAST_OVER) }]; }));
}
