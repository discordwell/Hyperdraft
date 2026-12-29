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
   *  and the head and the foot of its banner while the attack is laid out: the names of theirs stand over it; how tall one may be whom nobody blocks, and the largest scale of both. */
  wide?: { x0: number; x1: number; steps: number; top: number; foot: number; free: number; few: number };
  stack: Foot & { k: number };
  hand: Foot & { card: number; low: number; wide: number };
  /** Before the first turn, where every card says what it does: how they lie (all in one row, four over three, or two beside each other), how wide and high one is, from one to the next across and
   *  down, how far the foot of the lowest row stands from the table's lower edge, the middle of the sentence over them, and the head of the answers. */
  first: { lies: 'row' | 'four' | 'two'; w: number; h: number; across: number; down: number; foot: number; says: number; answers: number };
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
  /** Of two ranks, how tall one behind may be. */
  back?: number;
  /** How far from the table's upper edge a head ends: under their hand, which lies there. */
  head?: number;
}

const LOW = 460; // px, and the strip over it: `max-height: 500px` in the style
/** A phone on its side: a unit is so small that what is read and pressed has its own measure. */
export const onSide = (l: Layout): boolean => !l.phone && l.H * l.u <= LOW + 0.5;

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
    row: { foe: { x0: mid - 440, x1: mid + 440, y: 262, rise: 108, k: 0.93, few: 1.3, tall: 240, head: 46 }, you: { x0: mid - 446, x1: mid + 446, y: H - 281, rise: 116, k: 1, few: 1.45, tall: H - 281 - 348, back: 158 } },
    aside: { foe: { x0: mid - 440, x1: mid + 440, y: 164, rise: 0, k: 0.54 }, you: { x0: mid - 460, x1: mid + 460, y: H - 166, rise: 0, k: 0.5, crowd: [374 /* right of what your mana says */, W - 326] } },
    lane: { from: mid - 505, to: mid + 505, most: 330, top: 200, foot: H - 238, foe: 396, you: H - 282, k: 0.88, few: 1.2, tall: 214, short: [290, 520, 474] },
    wide: { x0: 262, x1: W - 184, steps: 66, top: 326, foot: 596, free: 240, few: 1.45 },
    stack: { x: mid, y: 414, k: 0.86 },
    hand: { x: mid, y: H - 10, low: 128, ...(h <= LOW ? { card: 196, wide: 1400 } : { card: 152, wide: 1010 }) },
    first: h <= LOW ? tiles(w, h, u, 'four', { gap: 7, answers: 44 }) : rowOfFirst(W, H),
  };
}

/** The first hand at a desk: one row of long cards between your flag and the piles, a little over the middle. */
function rowOfFirst(W: number, H: number): Layout['first'] {
  const across = Math.min(212, (W - 470) / 7), high = 448, says = (H - high - 170) / 2 + 6;
  return { lies: 'row', w: across - 8, h: high, across, down: 0, foot: H - says - 38 - high, says, answers: says + 38 + high + 26 };
}
/** The first hand on a phone: tiles, painting and words beside each other, as large as the window lets them. In px, as fingers and letters are. */
function tiles(w: number, h: number, u: number, lies: 'four' | 'two', { gap, answers }: { gap: number; answers: number }): Layout['first'] {
  const [cols, rows] = lies === 'four' ? [4, 2] : [2, 4], line = 24, wide = Math.min(236, (w - 14 - gap * (cols - 1)) / cols), high = Math.min(lies === 'four' ? 150 : 156, (h - line - answers - 14 - gap * (rows - 1)) / rows);
  const all = line + high * rows + gap * (rows - 1), head = Math.max(0, (h - all - answers - 14) * 0.4), foot = head + all, px = (n: number) => n / u;
  return { lies, w: px(wide), h: px(high), across: px(wide + gap), down: px(high + gap), foot: px(h - foot), says: px(head + line / 2), answers: px(Math.min(h - answers - 6, foot + 12)) };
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
    row: { foe: { x0: 6, x1: 384, y: at(240), rise: 92 * f, k: 0.48 * k, few: 0.72 * k, tall: 150 * f, back: 82 * f }, you: { x0: 6, x1: 384, y: at(531), rise: 104 * f, k: 0.54 * k, few: 0.78 * k, tall: 150 * f } },
    aside: { foe: { x0: 90, x1: 384, y: at(118), rise: 0, k: 0.3 * k, crowd: [6, 384] }, you: { x0: 6, x1: 384, y: at(546), rise: 78 * f, k: 0.36 * k, back: 80 * f } },
    lane: { from: 6, to: 384, most: 180, top: at(148), foot: at(470), foe: at(258), you: at(430), k: 0.5 * k, few: 0.66 * k, tall: 116 * f, short: [at(256), at(384), at(362)], deep: { foot: at(404), foe: at(232), you: at(366), tall: 84 * f } },
    stack: { x: 195, y: at(334), k: 0.54 },
    hand: { x: 195, y: H - 54, card: 90, low: 0, wide: 390 },
    first: tiles(w, h, u, 'two', { gap: 7, answers: 68 * u }),
  };
}

export const layout = (w: number, h: number): Layout => (w < 700 ? phone(w, h) : desk(w, h));

/** What a card that is held up lies over, in units. */
export interface Over { left: number; right: number; top: number; foot: number }
/** Rows are never pressed closer than this for it: then it lies over somebody for a moment. */
const LEAST = 0.6;
/** The table while they hold up a card: a row that has somebody under it goes to the side away from it, as far as it has to; on a phone, where the card lies
 *  across their row, that comes down before yours. `heads`: how each row stands without it. */
export function under(l: Layout, over: Over, heads: Two<{ left: number; right: number; top: number }>): Layout {
  if (l.phone) {
    const { foe } = l.row, down = over.top > foe.y ? 0 /* across your hand */ : Math.max(0, Math.min(over.foot + 4 - heads.foe.top, heads.you.top - 40 - foe.y));
    return down ? { ...l, row: { ...l.row, foe: { ...foe, y: foe.y + down } } } : l;
  }
  const right = over.left + over.right <= l.W, from = right ? over.right : 0, to = right ? Infinity : over.left; // what it leaves free
  const beside = (row: Row, who: Who): Row => {
    const by = heads[who].top >= over.foot ? 0 : right ? Math.max(0, from + 10 - heads[who].left) : Math.min(0, to - 10 - heads[who].right);
    const x0 = Math.max(by < 0 ? l.life[who].x + 220 : 0, row.x0 + by), x1 = Math.min(by > 0 ? l.W - 90 : Infinity, row.x1 + by);
    return by && x1 - x0 >= (row.x1 - row.x0) * LEAST ? { ...row, x0, x1, ...(row.crowd && { crowd: [Math.max(row.crowd[0], from), Math.min(row.crowd[1], to)] as [number, number] }) } : row;
  };
  const each = (rows: Two<Row>): Two<Row> => ({ foe: beside(rows.foe, 'foe'), you: beside(rows.you, 'you') }), lane = { from: Math.max(l.lane.from, from + 10), to: Math.min(l.lane.to, to - 10) };
  return { ...l, row: each(l.row), aside: each(l.aside), lane: lane.to - lane.from >= (l.lane.to - l.lane.from) * LEAST ? { ...l.lane, ...lane } : l.lane, wide: l.wide && { ...l.wide, x0: Math.max(l.wide.x0, from), x1: Math.min(l.wide.x1, to) } };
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
  /** And its name, whole. */
  says?: number;
  /** Power and toughness together: the mightiest of a crowd stands in front. */
  might?: number;
}
export interface Spot extends Foot {
  k: number;
  z: number;
  /** How wide its name may be. */
  room?: number;
  /** The signs are under its numbers and not beside them. */
  bare?: boolean;
  /** One of a crowd: others stand before it and behind it, and it is touched where it is seen. */
  close?: boolean;
  /** Of a pile, who stands in front. */
  lead?: string;
}

/** How close they stand, as a part of their width with the cloth they are sewn on: apart, or at the worst one a little before the other. */
const APART = 1.08, SQUEEZE = 0.8, CLOTH = 20;
/** In a pile, how far the next one looks out behind the one in front. */
const leaf = (n: number) => Math.min(17, 85 / Math.max(1, n - 1));
const HEM = 8; // the cloth round a head, and a little

/** What each of a pile takes, the one in front last. */
const spread = (b: Body, spot: Spot): [string, Spot][] => b.ids.map((id, n) => {
  const back = b.ids.length - 1 - n;
  return [id, { ...spot, x: spot.x + (n - (b.ids.length - 1) / 2) * leaf(b.ids.length), y: spot.y - back * 5 * (leaf(b.ids.length) / 17), z: spot.z - back * 0.1, ...(b.ids.length > 1 && { lead: b.ids[b.ids.length - 1] }) }];
});

/** How wide the name of each in a rank may be: up to what the names beside it take. Else a slim one between two large ones had none, with room for it at both sides. */
function named<T extends readonly [Body, Spot]>(rank: readonly T[]): Map<T, number> {
  const all = [...rank].sort(([, a], [, b]) => a.x - b.x);
  return new Map(all.map((one, i) => [one, Math.max(one[1].room ?? 0, 2 * Math.min(...[all[i - 1], all[i + 1]].flatMap((o) => (o ? [Math.abs(o[1].x - one[1].x) - Math.min(o[0].says ?? Infinity, o[1].room ?? 0) / 2] : []))))]));
}

/** Side by side in the order they came, so that nobody changes places when one leaves. */
export function line(list: Body[], { x0, x1, y, k: most, few = most, tall = y, head = HEM }: Row, z: number, step: number): { k: number; spots: [string, Spot][] } {
  let k = Math.max(few, most), close = APART;
  const room = x1 - x0, high = (b: Body) => Math.min(k, Math.max(Math.min(k, most), tall / b.h), (y - (b.air ?? 0) - head) / (b.h - (b.air ?? 0))); // its head stays on the board
  const all = (of: 'tag' | 'bare') => list.reduce((sum, b) => sum + b[of], 0), bare = all('tag') > room, says = bare ? Math.min(1, room / all('bare')) : 1; // what is written makes nobody smaller
  const own = (b: Body) => Math.max((b.w + CLOTH) * close * high(b) + (b.ids.length - 1) * leaf(b.ids.length), bare ? b.bare * says : b.tag);
  const wide = () => list.reduce((sum, b) => sum + own(b), 0);
  while (k > most * 0.34 && wide() > room) {
    if (k <= most && close > SQUEEZE) close -= 0.02;
    else k -= 0.02;
  }
  const full = wide(), fit = Math.min(1, room / Math.max(1, full)), spots: [string, Spot][] = [];
  let x = (x0 + x1) / 2 - (full * fit) / 2;
  const at = list.map((b, i): [Body, Spot] => {
    const w = own(b) * fit;
    x += w;
    return [b, { x: x - w / 2, y: y + (i % 2 ? step : 0), k: high(b), z: z + (i % 2) + (b.h < 180 ? 2 : 0), room: list.length > 1 ? w : room, bare }];
  }), names = bare || at.length < 2 ? null : named(at);
  for (const one of at) spots.push(...spread(one[0], names ? { ...one[1], room: names.get(one) } : one[1]));
  return { k: k * fit, spots };
}

/** Whether they stand in two ranks: one rank while they are large in it. */
const deep = (list: Body[], row: Row, one: number): boolean => list.length > 3 && row.rise > 0 && one <= row.k * 0.72;
export const inTwo = (list: Body[], row: Row): boolean => deep(list, row, line(list, row, 10, 0).k);

/** One of a crowd: `far` in the rank behind, so far from the next one of its rank. The heads of those in front end where the numbers of those behind stand. */
function inRank(b: Body, x: number, far: boolean, row: Row, gap: number): Spot {
  const y = row.y - (far ? row.rise : 0), air = b.air ?? 0, tall = far ? Math.min(row.back ?? row.rise * 1.4, y - (row.head ?? HEM)) : row.rise * 1.28;
  return { x, y, k: Math.min(row.k, (tall - air) / (b.h - air), (gap * (far ? 1.16 : 1)) / b.w), z: far ? 8 : 16, room: gap, close: true };
}
const edgeOf = ({ x0, x1 }: Row) => (x1 - x0 > 500 ? 70 : 32);
/** Whose signs go under their numbers, so that nothing written lies on what is written beside it: of a rank with so much between two the widest first, and on a phone all of it. */
function crammed(rank: Body[], gap: number): ReadonlySet<Body> {
  const bare = new Set<Body>(), wide = (b: Body | undefined) => (!b ? 0 : bare.has(b) ? b.bare : b.tag);
  for (const b of [...rank].sort((a, o) => o.tag - a.tag)) {
    const i = rank.indexOf(b), beside = Math.max(wide(rank[i - 1]), wide(rank[i + 1]));
    if (b.tag > b.bare && beside && (b.tag + beside) / 2 > gap - 4) bare.add(b);
  }
  return bare.size && gap < 90 ? new Set(rank) : bare;
}

/** A crowd stands as for a photograph, so that all of everybody is seen: whoever flies, and then the tallest, behind and over the others, each between two of
 *  those in front. One place at the right is free for whoever comes. (Twelve of a side are eight kinds at most, and alike ones as one would be larger; but
 *  one of them that is tapped or struck would have to step out of it, and everybody would move.) */
function crowd(list: Body[], row: Row): [string, Spot][] {
  // But the one that counts most stands in front, whole and a little larger: their dragon of 6/7 was half hidden behind two badgers (a filmer, 2026-12-29).
  const by = [...list].sort((a, b) => (b.might ?? 0) - (a.might ?? 0)), chief = (by[0].might ?? 0) >= 7 && by[0].might! >= 1.5 * (by[1].might ?? 0) ? by[0] : null;
  const up = (b: Body) => (b === chief ? -1000 : 0) + (b.air ? 1000 : 0) + (b === chief ? -b.h : b.h), behind = new Set([...list].sort((a, b) => up(b) - up(a) || list.indexOf(a) - list.indexOf(b)).slice(0, Math.floor(list.length / 2)));
  const edge = edgeOf(row), step = (row.x1 - row.x0 - 2 * edge) / list.length, seen = { near: 0, far: 0 }, bare = [true, false].map((far) => crammed(list.filter((b) => behind.has(b) === far), 2 * step));
  return list.flatMap((b) => {
    const far = behind.has(b), nth = far ? 2 * seen.far++ + 1 : 2 * seen.near++;
    const spot = inRank(b, row.x0 + edge + nth * step, far, row, 2 * step);
    return spread(b, { ...spot, ...(b === chief && { k: spot.k * 1.22, z: spot.z + 1 }), bare: bare[far ? 0 : 1].has(b) });
  });
}

/** One rank, or two when they would be small in one. */
export function rows(list: Body[], row: Row, step: number): [string, Spot][] {
  let one = line(list, row, 10, step);
  if (row.crowd && (one.k < row.k || one.spots[0]?.[1].bare)) one = line(list, { ...row, x0: row.crowd[0], x1: row.crowd[1] }, 10, step);
  return deep(list, row, one.k) ? crowd(list, row) : one.spots;
}

/** So much of somebody's width may be behind another one who comes: the hem of the cloth it is sewn on. More, and they all move up instead (four players of
 *  28 and 29 December: whose arm is this, with the meadow empty beside them). */
const HIDES = 0.03;
/** Where one more finds a place among those who stand, and nobody moves for it: at the free end, where somebody has gone, before two larger ones a little
 *  smaller, or behind them; what is least in the way, and nothing written ever lies on what is written. Null: there is none. `clean`: nor where it would hide
 *  one of a row, or be hidden (three players of 28 December: six creatures lay on one another, with the meadow empty beside them). */
export function joins(b: Body, stood: readonly (readonly [Body, Spot])[], row: Row, clean = false): Spot | null {
  const isFar = (s: Spot) => row.rise > 0 && s.y < row.y - row.rise / 2, crowded = stood.some(([, s]) => s.close);
  // Over a row that is no crowd there is room for one as large as the largest in it (2026-12-24: on a phone a dragon was half as large as the goblin it flew over).
  const gap = Math.max(0, ...stood.map(([, s]) => (s.close && s.room) || 0)) || Math.max((row.x1 - row.x0) / 5, ...stood.map(([o, s]) => o.w * s.k));
  const air = b.air ?? 0, k0 = Math.max(...stood.map(([, s]) => s.k)), end = Math.max(...stood.map(([o, s]) => s.x + (o.w * s.k) / 2)), numbers = (o: Body, s: Spot) => (s.bare ? o.bare : o.tag);
  const strict = clean && !crowded;
  let best: { cost: number; spot: Spot } | null = null;
  for (const far of row.rise > 0 && !strict ? [false, true] : [false]) {
    const same = stood.filter(([, s]) => isFar(s) === far), other = stood.filter(([, s]) => isFar(s) !== far);
    const full: Spot = far || crowded ? inRank(b, 0, far, row, gap) : { x: 0, y: row.y, k: Math.min(k0, Math.max(Math.min(k0, row.k), (row.tall ?? row.y) / b.h), (row.y - air - (row.head ?? HEM)) / (b.h - air)), z: 16 };
    for (const part of far ? [1, 0.8] : strict ? [1, 0.9] : [1, 0.9, 0.8, 0.7, 0.6]) for (const bare of b.bare < b.tag ? [false, true] : [false]) {
      const k = full.k * part, w = b.w * k, own = bare ? b.bare : b.tag, half = Math.max(own, w * 0.86, w - 12) / 2; // on a phone the board ends 6 behind the row
      for (let x = row.x0 + half; x <= row.x1 - half + 1; x += 6) {
        let cost = (1 - part) * 1.2 + (bare ? 0.2 : 0) + (crowded ? (far !== !!b.air ? 0.15 : 0) : Math.abs(x - w / 2 - end) * 0.0004 + (far ? 0.5 : 0)), room = 2 * Math.min(x - row.x0, row.x1 - x) + own;
        const over = (o: Body, s: Spot) => Math.max(0, ((w + o.w * s.k) / 2) * 0.92 - Math.abs(x - s.x)) / Math.min(w, o.w * s.k);
        for (const [o, s] of same) {
          const d = Math.abs(x - s.x), by = over(o, s);
          if (d < (own + numbers(o, s)) / 2 + 2 || by > (strict ? HIDES : 0.8)) { cost = Infinity; break; }
          cost += by;
          room = Math.min(room, d);
        }
        // Of whoever is behind, what the heads before it hide; and its numbers lie on nobody's face.
        for (const [o, s] of other) cost += Math.max(0, 56 - Math.abs(x - s.x)) * 0.004 + (over(o, s) * Math.max(0, far ? (o.h * s.k - row.rise) / (b.h * k) : (b.h * k - row.rise) / (o.h * s.k)));
        if (cost < (best?.cost ?? Infinity)) best = { cost, spot: { ...full, x, k, bare, room: Math.max(own, room), z: full.z + 1 - part, ...((far || (part < 1 && !strict)) && { close: true }) } };
      }
    }
  }
  return best && best.spot;
}

/** Everybody where they stood as the turn began, and whoever has come since where there was room for one more; all are drawn up anew without `was`, or where
 *  there is no room but over somebody. Who has gone is still in it: taken back, they stand there again. */
export function drawnUp(list: Body[], row: Row, step: number, was: ReadonlyMap<string, Spot> | null): ReadonlyMap<string, Spot> {
  const anew = () => new Map(rows(list, row, step)), stood: [Body, Spot][] = [], come: Body[] = [], led = new Set<string>();
  if (!was) return anew();
  for (const b of list) {
    const front = b.ids[b.ids.length - 1], had = [...b.ids].reverse().flatMap((id) => was.get(id) ?? [])[0], lead = had?.lead, spot = (lead && was.get(lead)) || had;
    const other = !!lead && (led.has(lead) || (!b.ids.includes(lead) && list.some((o) => o.ids.includes(lead)))); // of a pile that has come apart the one in front stays there
    if (spot && !other && !stood.some(([, s]) => Math.abs(s.x - spot.x) < 20 && Math.abs(s.y - spot.y) < 10)) stood.push([b, { ...spot, lead: undefined, x: spot.x - ((b.ids.length - 1) / 2) * leaf(b.ids.length) }]);
    else come.push(b);
    if (!other) led.add(lead ?? front);
  }
  if (!stood.length) return anew();
  for (const b of come) {
    const spot = joins(b, stood, row, true);
    if (!spot) return anew();
    // The name of whoever stands beside it ends where its own begins.
    stood.forEach(([o, s], i) => { if (Math.abs(s.y - spot.y) < 10 && s.room) stood[i] = [o, { ...s, room: Math.min(s.room, Math.abs(s.x - spot.x)) }]; });
    stood.push([b, spot]);
  }
  const close = stood.some(([, s]) => s.close);
  return new Map([...was, ...stood.flatMap(([b, spot]) => spread(b, close ? { ...spot, close } : spot))]);
}
/** The same places in a row that lies elsewhere for a moment. */
export function shifted(spot: Spot, from: Row, to: Row): Spot {
  const wide = (to.x1 - to.x0) / (from.x1 - from.x0);
  return from === to ? spot : { ...spot, x: to.x0 + (spot.x - from.x0) * wide, y: spot.y + to.y - from.y, k: spot.k * Math.min(1, wide) };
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
