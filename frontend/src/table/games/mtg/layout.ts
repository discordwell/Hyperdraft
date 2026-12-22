/** Where everything stands, in units: 1728 by 894 at a desk, 390 wide on a phone. A unit is `--u` on the page. A creature's
 *  place is its foot, in the middle. */
import type { Who } from '../../types';
import type { Hem } from './cloth/ground';

type Two<T> = Record<Who, T>;
export interface Foot {
  x: number;
  y: number;
}
export interface Layout {
  phone: boolean;
  W: number;
  H: number;
  /** Pixels of the page in a unit. */
  u: number;
  hem: Two<Hem>;
  /** Left and right; none on a phone, where the blossoms lie in a row. */
  trees: Two<(Foot & { h: number })[]>;
  /** Where a side's blossoms lie when it has no trees: from here, this far. */
  beds: Two<Foot & { w: number }>;
  life: Two<Foot & { s: number }>;
  /** From the right edge inwards. */
  piles: Two<{ y: number; w: number }>;
  backs: Foot & { w: number };
  /** The rows of creatures: from, to, the foot of the front rank, how much higher the back rank stands, the largest scale. */
  row: Two<Row>;
  /** The same while a fight fills the middle. */
  aside: Two<Row>;
  lane: { from: number; to: number; most: number; top: number; foot: number; foe: number; you: number; k: number; short: [number, number, number] };
  stack: Foot & { k: number };
  hand: Foot & { card: number; low: number };
}
export interface Row {
  x0: number;
  x1: number;
  y: number;
  rise: number;
  k: number;
}

function desk(w: number, h: number): Layout {
  const u = Math.min(w / 1728, h / 894), W = w / u, H = h / u, mid = W / 2;
  return {
    phone: false, W, H, u,
    hem: { foe: { y: 276, hang: 24, ripple: [3, 40] }, you: { y: H - 420, hang: -36, ripple: [3, 33] } },
    trees: { foe: [{ x: 304, y: 262, h: 244 }, { x: W - 296, y: 262, h: 244 }], you: [{ x: 304, y: H - 226, h: 268 }, { x: W - 296, y: H - 226, h: 268 }] },
    beds: { foe: { x: 0, y: 0, w: 0 }, you: { x: 0, y: 0, w: 0 } },
    life: { foe: { x: 22, y: 12, s: 1 }, you: { x: 22, y: H - 436, s: 1 } },
    piles: { foe: { y: 22, w: 62 }, you: { y: H - 372, w: 62 } },
    backs: { x: mid, y: 0, w: 50 },
    row: { foe: { x0: mid - 440, x1: mid + 440, y: 262, rise: 108, k: 0.93 }, you: { x0: mid - 446, x1: mid + 446, y: H - 281, rise: 116, k: 1 } },
    aside: { foe: { x0: mid - 440, x1: mid + 440, y: 164, rise: 0, k: 0.54 }, you: { x0: mid - 460, x1: mid + 460, y: H - 138, rise: 0, k: 0.5 } },
    lane: { from: mid - 505, to: mid + 505, most: 330, top: 200, foot: H - 238, foe: 396, you: H - 282, k: 0.88, short: [290, 520, 474] },
    stack: { x: mid, y: 414, k: 0.86 },
    hand: { x: mid, y: H - 4, card: 152, low: 128 },
  };
}

function phone(w: number, h: number): Layout {
  const u = w / 390, H = h / u, top = 74, low = H - 252, f = Math.min(1.1, (low - top) / 478), at = (y: number) => top + (y - 74) * f, k = Math.min(1, 0.35 + 0.65 * f);
  return {
    phone: true, W: 390, H, u,
    hem: { foe: { y: at(246), hang: 10, ripple: [1.5, 17] }, you: { y: at(372), hang: -16, ripple: [1.5, 15] } },
    trees: { foe: [], you: [] },
    beds: { foe: { x: 120, y: 20, w: 190 }, you: { x: 120, y: H - 212, w: 190 } },
    life: { foe: { x: 2, y: 0, s: 0.47 }, you: { x: 2, y: H - 244, s: 0.47 } },
    piles: { foe: { y: 44, w: 24 }, you: { y: H - 234, w: 24 } },
    backs: { x: 352, y: 0, w: 22 },
    row: { foe: { x0: 6, x1: 384, y: at(240), rise: 92 * f, k: 0.48 * k }, you: { x0: 6, x1: 384, y: at(531), rise: 104 * f, k: 0.54 * k } },
    aside: { foe: { x0: 90, x1: 384, y: at(118), rise: 0, k: 0.3 * k }, you: { x0: 6, x1: 384, y: at(552), rise: 0, k: 0.36 * k } },
    lane: { from: 6, to: 384, most: 180, top: at(148), foot: at(470), foe: at(258), you: at(430), k: 0.5 * k, short: [at(256), at(384), at(362)] },
    stack: { x: 195, y: at(334), k: 0.54 },
    hand: { x: 195, y: H - 54, card: 90, low: 0 },
  };
}

export const layout = (w: number, h: number): Layout => (w < 700 ? phone(w, h) : desk(w, h));

// ------------------------------------------------------------------------------------------------ who stands where

/** Something that stands in a row: one creature, or tokens of one kind one behind the other. */
export interface Body {
  ids: string[];
  /** Its picture at full size. */
  w: number;
  h: number;
  /** What its numbers and signs need, at least. */
  tag: number;
}
export interface Spot extends Foot {
  k: number;
  z: number;
  /** How wide its name may be. */
  room?: number;
}

const SQUEEZE = 0.87; // figures may overlap a little: their edges are never full
const BEHIND = 17;

/** Side by side, the first in the middle and the rest to its right and left in turn. */
export function line(list: Body[], { x0, x1, y, k: most }: Row, z: number, step: number): { k: number; spots: [string, Spot][] } {
  const order: Body[] = [];
  list.forEach((b, i) => (i % 2 ? order.push(b) : order.unshift(b)));
  const room = x1 - x0, own = (b: Body, k: number) => Math.max(b.w * SQUEEZE * k + (b.ids.length - 1) * BEHIND, b.tag);
  const wide = (k: number) => order.reduce((sum, b) => sum + own(b, k), 0);
  let k = most;
  while (k > most * 0.34 && wide(k) > room) k -= 0.02;
  const full = wide(k), fit = Math.min(1, room / Math.max(1, full)), spots: [string, Spot][] = [];
  let x = (x0 + x1) / 2 - (full * fit) / 2;
  order.forEach((b, i) => {
    const w = own(b, k) * fit;
    b.ids.forEach((id, n) => {
      const back = b.ids.length - 1 - n;
      spots.push([id, { x: x + w / 2 + (n - (b.ids.length - 1) / 2) * BEHIND * fit, y: y + (i % 2 ? step : 0) - back * 5, k: Math.min(k, y / b.h) /* its head stays on the board */, z: z + (i % 2) + (b.h < 180 ? 2 : 0) - back * 0.1, room: order.length > 1 ? w : room }]);
    });
    x += w;
  });
  return { k: k * fit, spots };
}

/** One rank while they are large in it; two when that leaves them larger. */
export function rows(list: Body[], row: Row, step: number): [string, Spot][] {
  const one = line(list, row, 10, step);
  if (list.length < 4 || !row.rise || one.k > row.k * 0.72) return one.spots;
  const tall = [...list].sort((a, b) => b.h - a.h || list.indexOf(a) - list.indexOf(b)), half = Math.floor(list.length / 2), back = new Set(tall.slice(0, half));
  const far = line(list.filter((b) => back.has(b)), { ...row, x0: row.x0 + 20, x1: row.x1 - 20, y: row.y - row.rise, k: row.k * 0.74 }, 8, 0);
  const near = line(list.filter((b) => !back.has(b)), { ...row, k: row.k * 0.78 }, 16, 0);
  return [...far.spots, ...near.spots];
}

/** The banners of a fight, one for each attacker, given how many block it: with several it is wider. */
export function banners(l: Layout, blockers: number[]): { x: number; w: number }[] {
  const share = blockers.map((n) => 1 + 0.6 * Math.max(0, n - 1)), all = share.reduce((sum, s) => sum + s, 0) || 1;
  const span = Math.min(l.lane.to - l.lane.from, blockers.length * l.lane.most);
  let x = (l.lane.from + l.lane.to) / 2 - span / 2;
  return share.map((s) => {
    const w = (span * s) / all, at = x + w / 2;
    x += w;
    return { x: at, w: w - (l.phone ? 6 : Math.min(26, w * 0.14)) };
  });
}

/** Blossoms on a crown: a round heap. */
export function cluster(n: number, r: number): [number, number][] {
  if (n === 1) return [[0, 0]];
  const shape = n === 2 ? [2] : n === 3 ? [1, 2] : n === 4 ? [2, 2] : n === 5 ? [2, 3] : n <= 7 ? [2, 3, 2] : n <= 10 ? [3, 4, 3] : n <= 14 ? [4, 5, 5] : [5, 6, 6, 5], tight = n > 10 ? 0.82 : 1, out: [number, number][] = [];
  let left = n;
  const rowsOf = shape.map((c) => { const k = Math.min(c, left); left -= k; return k; }).filter(Boolean);
  rowsOf.forEach((c, i) => {
    for (let j = 0; j < c; j++) out.push([(j - (c - 1) / 2) * r * 1.96 * tight, (i - (rowsOf.length - 1) / 2) * r * 1.7 * tight]);
  });
  return out;
}
