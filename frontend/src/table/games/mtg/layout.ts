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
  lane: { from: number; to: number; most: number; top: number; foot: number; foe: number; you: number; k: number; few: number; tall: number; short: [number, number, number];
    /** What changes when two ranks stand behind it: the banners are shorter. */
    deep?: { foot: number; foe: number; you: number; tall: number } };
  /** Where there is room beside the banners nobody is smaller in a fight than out of it: from the flag to the piles; how far an attacker steps forward,
   *  and the foot of its banner while the attack is laid out; how tall one may be whom nobody blocks, and the largest scale of both. */
  wide?: { x0: number; x1: number; steps: number; foot: number; free: number; few: number };
  stack: Foot & { k: number };
  hand: Foot & { card: number; low: number };
  /** Before the first turn: how wide a card is and the whole hand may be, how far its foot (on a phone the lower row's) stands from the table's lower edge,
   *  the middle of the sentence over it, and the head of the answers. `aside`: on a low phone the lower row begins right of your flag, which stays whole. */
  first: { card: number; wide: number; foot: number; says: number; answers: number; aside: boolean };
}
export interface Row {
  x0: number;
  x1: number;
  y: number;
  rise: number;
  k: number;
  /** While there is room for it they stand as large as this, but no higher than so many units. */
  few?: number;
  tall?: number;
  /** From, to, when there are more than find room. */
  crowd?: [number, number];
}

function desk(w: number, h: number): Layout {
  const u = Math.min(w / 1728, h / 894), W = w / u, H = h / u, mid = W / 2, says = 300 + (H - 754) * 0.42 + 17;
  return {
    phone: false, W, H, u,
    hem: { foe: { y: 276, hang: 24, ripple: [3, 40] }, you: { y: H - 420, hang: -36, ripple: [3, 33] } },
    trees: { foe: [{ x: 304, y: 262, h: 244 }, { x: W - 296, y: 262, h: 244 }], you: [{ x: 304, y: H - 226, h: 268 }, { x: W - 296, y: H - 226, h: 268 }] },
    beds: { foe: { x: 0, y: 0, w: 0 }, you: { x: 0, y: 0, w: 0 } },
    life: { foe: { x: 22, y: 12, s: 1 }, you: { x: 22, y: H - 436, s: 1 } },
    piles: { foe: { y: 22, w: 62 }, you: { y: H - 372, w: 62 } },
    backs: { x: mid, y: 0, w: 50 },
    row: { foe: { x0: mid - 440, x1: mid + 440, y: 262, rise: 108, k: 0.93, few: 1.3, tall: 240 }, you: { x0: mid - 446, x1: mid + 446, y: H - 281, rise: 116, k: 1, few: 1.45, tall: H - 281 - 348 } },
    aside: { foe: { x0: mid - 440, x1: mid + 440, y: 164, rise: 0, k: 0.54 }, you: { x0: mid - 460, x1: mid + 460, y: H - 166, rise: 0, k: 0.5, crowd: [58, W - 326] } },
    lane: { from: mid - 505, to: mid + 505, most: 330, top: 200, foot: H - 238, foe: 396, you: H - 282, k: 0.88, few: 1.2, tall: 214, short: [290, 520, 474] },
    wide: { x0: 262, x1: W - 184, steps: 66, foot: 596, free: 240, few: 1.45 },
    stack: { x: mid, y: 414, k: 0.86 },
    hand: { x: mid, y: H - 4, card: 152, low: 128 },
    first: { card: 206, wide: 1250, foot: H - says - 321, says, answers: says + 351, aside: false },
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
    row: { foe: { x0: 6, x1: 384, y: at(240), rise: 92 * f, k: 0.48 * k, few: 0.72 * k, tall: 150 * f }, you: { x0: 6, x1: 384, y: at(531), rise: 104 * f, k: 0.54 * k, few: 0.78 * k, tall: 150 * f } },
    aside: { foe: { x0: 90, x1: 384, y: at(118), rise: 0, k: 0.3 * k, crowd: [6, 384] }, you: { x0: 6, x1: 384, y: at(546), rise: 78 * f, k: 0.36 * k } },
    lane: { from: 6, to: 384, most: 180, top: at(148), foot: at(470), foe: at(258), you: at(430), k: 0.5 * k, few: 0.66 * k, tall: 116 * f, short: [at(256), at(384), at(362)], deep: { foot: at(404), foe: at(232), you: at(366), tall: 84 * f } },
    stack: { x: 195, y: at(334), k: 0.54 },
    hand: { x: 195, y: H - 54, card: 90, low: 0 },
    first: { card: 90, wide: 390, foot: H - at(246) - 307, says: at(246) + 34, answers: H - 122, aside: at(246) + 307 > H - 236 },
  };
}

export const layout = (w: number, h: number): Layout => (w < 700 ? phone(w, h) : desk(w, h));

/** What a card that is held up lies over, in units. */
export interface Over { left: number; right: number; top: number; foot: number }
/** The table while they hold up a card: a row that has somebody under it goes to the right, as far as it has to; on a phone, where the card lies
 *  across their row, that comes down before yours. `heads`: how each row stands without it. */
export function under(l: Layout, over: Over, heads: Two<{ left: number; top: number }>): Layout {
  if (l.phone) {
    const { foe } = l.row, down = over.top > foe.y ? 0 /* across your hand */ : Math.max(0, Math.min(over.foot + 4 - heads.foe.top, heads.you.top - 40 - foe.y));
    return down ? { ...l, row: { ...l.row, foe: { ...foe, y: foe.y + down } } } : l;
  }
  const beside = (row: Row, who: Who): Row => {
    const right = heads[who].top < over.foot ? Math.max(0, over.right + 10 - heads[who].left) : 0;
    return right ? { ...row, x0: row.x0 + right, x1: Math.min(l.W - 90, row.x1 + right), ...(row.crowd && { crowd: [Math.max(row.crowd[0], over.right), row.crowd[1]] as [number, number] }) } : row;
  };
  const each = (rows: Two<Row>): Two<Row> => ({ foe: beside(rows.foe, 'foe'), you: beside(rows.you, 'you') });
  return { ...l, row: each(l.row), aside: each(l.aside), lane: { ...l.lane, from: Math.max(l.lane.from, over.right + 10) }, wide: l.wide && { ...l.wide, x0: Math.max(l.wide.x0, over.right) } };
}

/** What somebody takes up who stands there, with their numbers, in units; `counts`: how bad it is to lie over them. */
export interface Taken { x0: number; x1: number; y0: number; y1: number; counts: number }
/** In a fight on a phone, `full` or while it is laid out: a spell that waits for your answer lies over as little as may be, on the banners or under them. */
export function amid(l: Layout, full: boolean, taken: Taken[]): Foot & { k: number } {
  const k = 0.5, w = 80 * k, h = 109 * k, [foot, stand, on] = full ? [l.lane.foot, l.lane.you, l.lane.you - 40] : [l.lane.short[1], l.lane.short[2], l.stack.y], low = Math.max(foot + 4, stand + 38) + h;
  const hides = ({ x, y }: Foot) => taken.reduce((sum, t) => sum + Math.max(0, Math.min(x + w, t.x1) - Math.max(x - w, t.x0)) * Math.max(0, Math.min(y + h, t.y1) - Math.max(y - h, t.y0)) * t.counts, 0);
  const all = [...[318, 195, 72].map((x) => ({ x, y: on })), ...[318, 195].map((x) => ({ x, y: low }))]; // your flag is at the left under them
  return { ...all.reduce((best, at) => (hides(at) < hides(best) - 1 ? at : best)), k };
}

// ------------------------------------------------------------------------------------------------ who stands where

/** Something that stands in a row: one creature, or tokens of one kind one behind the other. */
export interface Body {
  ids: string[];
  /** Its picture at full size. */
  w: number;
  h: number;
  /** How far over its foot it flies, however large it is; `h` counts it in. */
  air?: number;
  /** What its numbers and signs need, at least; and the numbers alone, where they stand so close that the signs go under them. */
  tag: number;
  bare: number;
  /** How strong it is: of two ranks the strong stand in front. */
  might: number;
}
export interface Spot extends Foot {
  k: number;
  z: number;
  /** How wide its name may be. */
  room?: number;
  /** The signs are under its numbers and not beside them. */
  bare?: boolean;
}

/** How close they stand, as a part of their width with the cloth they are sewn on: apart, or at the worst one a little before the other. */
const APART = 1.08, SQUEEZE = 0.8, CLOTH = 20;
const BEHIND = 17;
const HEM = 8; // the cloth round a head

/** Side by side in the order they came, so that nobody changes places when one leaves. */
export function line(list: Body[], { x0, x1, y, k: most, few = most, tall = y }: Row, z: number, step: number): { k: number; spots: [string, Spot][] } {
  let k = Math.max(few, most), close = APART;
  const room = x1 - x0, high = (b: Body) => Math.min(k, Math.max(Math.min(k, most), tall / b.h), (y - (b.air ?? 0) - HEM) / (b.h - (b.air ?? 0))); // its head stays on the board
  const all = (of: 'tag' | 'bare') => list.reduce((sum, b) => sum + b[of], 0), bare = all('tag') > room, says = bare ? Math.min(1, room / all('bare')) : 1; // what is written makes nobody smaller
  const own = (b: Body) => Math.max((b.w + CLOTH) * close * high(b) + (b.ids.length - 1) * BEHIND, bare ? b.bare * says : b.tag);
  const wide = () => list.reduce((sum, b) => sum + own(b), 0);
  while (k > most * 0.34 && wide() > room) {
    if (k <= most && close > SQUEEZE) close -= 0.02;
    else k -= 0.02;
  }
  const full = wide(), fit = Math.min(1, room / Math.max(1, full)), spots: [string, Spot][] = [];
  let x = (x0 + x1) / 2 - (full * fit) / 2;
  list.forEach((b, i) => {
    const w = own(b) * fit;
    b.ids.forEach((id, n) => {
      const back = b.ids.length - 1 - n;
      spots.push([id, { x: x + w / 2 + (n - (b.ids.length - 1) / 2) * BEHIND * fit, y: y + (i % 2 ? step : 0) - back * 5, k: high(b), z: z + (i % 2) + (b.h < 180 ? 2 : 0) - back * 0.1, room: list.length > 1 ? w : room, bare }]);
    });
    x += w;
  });
  return { k: k * fit, spots };
}

/** Whether they stand in two ranks: one rank while they are large in it. */
const deep = (list: Body[], row: Row, one: number): boolean => list.length > 3 && row.rise > 0 && one <= row.k * 0.72;
export const inTwo = (list: Body[], row: Row): boolean => deep(list, row, line(list, row, 10, 0).k);
/** The rank behind steps aside, all of it as far, until each looks out between two of those in front. */
function aside(far: [string, Spot][], near: readonly number[], { x0, x1 }: Row): [string, Spot][] {
  const xs = far.map(([, { x }]) => x), left = Math.min(...xs) - x0, right = x1 - Math.max(...xs), edge = 60, clear = (by: number) => Math.min(...xs.map((x) => Math.min(...near.map((n) => Math.abs(x + by - n)))));
  let best = 0;
  for (let by = 6; by <= 120; by += 6) for (const to of [by, -by]) if (to < right - edge && -to < left - edge && clear(to) > clear(best) + 4) best = to;
  return far.map(([id, spot]) => [id, { ...spot, x: spot.x + best }]);
}
/** One rank, or two when that leaves them larger: the strong in front, and what is small, and a land that has got up, behind them (the critic, 2026-12-24: a
 *  6/7 was drawn half as large as the 2/2 before it). */
export function rows(list: Body[], row: Row, step: number): [string, Spot][] {
  let one = line(list, row, 10, step);
  if (row.crowd && (one.k < row.k || one.spots[0]?.[1].bare)) one = line(list, { ...row, x0: row.crowd[0], x1: row.crowd[1] }, 10, step);
  if (!deep(list, row, one.k)) return one.spots;
  const front = new Set([...list].sort((a, b) => b.might - a.might || list.indexOf(a) - list.indexOf(b)).slice(0, Math.floor(list.length / 2)));
  const near = line(list.filter((b) => front.has(b)), { ...row, k: row.k * 0.84 }, 16, 0);
  const small = list.filter((b) => !front.has(b)), back = { ...row, x0: row.x0 + 20, x1: row.x1 - 20, y: row.y - row.rise, k: row.k * 0.74, few: undefined, tall: undefined }, each = Math.floor((back.x1 - back.x0) / small.length); // over all of the width
  const far = line(small.every((b) => b.tag <= each) ? small.map((b) => ({ ...b, tag: each })) : small, back, 8, 0);
  return [...aside(far.spots, near.spots.map(([, { x }]) => x), row), ...near.spots];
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

const GAP = 26;
/** The same where there is room: each as wide as who fights on it needs. */
export function abreast(l: Layout, wants: number[]): { x: number; w: number }[] {
  const all = wants.reduce((sum, w) => sum + w + GAP, 0), fit = Math.min(1, (l.lane.to - l.lane.from) / Math.max(1, all));
  let x = (l.lane.from + l.lane.to) / 2 - (all * fit) / 2;
  return wants.map((want) => {
    const w = (want + GAP) * fit, at = x + w / 2;
    x += w;
    return { x: at, w: w - GAP * fit };
  });
}

/** Those who stay out of a fight stand where they stood, to the left and to the right of its banners (`from` to `to`); null where that would make them
 *  smaller than `least`. */
export function outside(list: Body[], row: Row, { x0, x1 }: { x0: number; x1: number }, from: number, to: number, least: number): [string, Spot][] | null {
  let best: { k: number; even: number; spots: [string, Spot][] } | null = null;
  for (let n = 0; n <= list.length; n++) {
    const parts = [[list.slice(0, n), x0, from], [list.slice(n), to, x1]] as const;
    if (parts.some(([some, a, b]) => some.length > 0 && b - a < 120)) continue;
    const placed = parts.map(([some, a, b]) => line([...some], { ...row, x0: a, x1: b }, 10, 0)), k = Math.min(...placed.map((p, i) => (parts[i][0].length ? p.k : Infinity))), even = -Math.abs(list.length - 2 * n);
    if (!best || k > best.k + 0.02 || (k > best.k - 0.02 && even > best.even)) best = { k, even, spots: placed.flatMap((p) => p.spots) };
  }
  return best && best.k >= least ? best.spots : null;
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
