/**
 * Where everything lies: the water's five depths, and a berth for every boat. The rules know a boat's depth and nothing
 * of left and right; a boat keeps to the place it was launched at, and gives way only as far as its neighbours need.
 */
import { DEPTHS, SIDES, howSeen, type Card, type DepthsBoard, type Seen } from '../board-state';
import type { Who } from '../../../types';
import { LOWEST, bodyOf, covers, crowds, lain, type Box } from './crowd';
import { hullOf, type Hull } from './hulls';
import { clamp, mix } from './maths';

export interface Metrics {
  W: number;
  H: number;
  phone: boolean;
  /** That phone on its side. */
  lies: boolean;
  /** The height of the plates that say what a shot under a finger comes to. */
  answer: number;
  /** Where the glass cuts the sea. */
  water: number;
  /** The middle line of each depth. */
  band: number[];
  pitch: number;
  /** The length of an ordinary boat. */
  boat: number;
  /** Mine to the left of it, theirs to the right. */
  middle: number;
  lead: number;
  left: number;
  right: number;
  /** The hand's top edge when it stands up. */
  hand: number;
  /** What you have to spend stands in the lower left corner: no numbers of a boat lie on it, or right beside it. */
  purse: { right: number; top: number };
}

/** On a phone that lies on its side what they have stands in the upper right corner down to the water, so wide, and no ship under it (`.dp-foe` in depths.css). */
const CORNER = 180;
/** A window lower than this is a phone on its side (`depths.css` says the same). */
const LOW = 480;
export function measure(W: number, H: number): Metrics {
  const phone = W < 700 || H < LOW, lies = phone && W >= 700;
  if (lies) { // on its side: all is as small as upright, and the hand lies between the purse and the buttons
    const water = 102, foot = 90;
    const pitch = (H - foot - water - 6) / 4.55;
    return { W, H, phone, lies, answer: 40, water, pitch, band: DEPTHS.map((d) => water + 8 + pitch * (d + (d ? 0.06 : 0))), boat: 156, middle: W * 0.5, lead: 18, left: 40, right: W - 6, hand: H - foot, purse: { right: 236, top: H - 74 } };
  }
  if (phone) {
    const water = Math.round(clamp(H * 0.155, 104, 140)); // a tower reaches 60 up, and what they have stands above that
    const foot = 216;
    const pitch = (H - foot - water - 14) / 4.55;
    return { W, H, phone, lies, answer: 44, water, pitch, band: DEPTHS.map((d) => water + 8 + pitch * (d + (d ? 0.06 : 0))), boat: clamp(W * 0.43, 140, 230), middle: W * 0.5, lead: 18, left: 28, right: W - 6, hand: H - foot + 6, purse: { right: 236, top: H - 74 } };
  }
  const water = Math.round(clamp(H * 0.225, 150, 260));
  const pitch = (H - 142 - water) / 4.52;
  return { W, H, phone, lies, answer: 56, water, pitch, band: DEPTHS.map((d) => water + 10 + pitch * (d + (d ? 0.05 : 0))), boat: clamp(Math.min(W * 0.19, H * 0.36), 190, 380), middle: W * 0.545, lead: 36, left: 66, right: W - 22, hand: H - 206, purse: { right: 400, top: H - 108 } };
}

/** The marks of the depths on the lead line, from Periscope down: the colour, where each of its flags hangs, and how high it is. Before 2026-12-23 nothing said what they are. */
export const PENNANTS: Readonly<Record<number, readonly [string, readonly number[], number]>> = {
  1: ['#d8cba4', [-6], 11], 2: ['#d6d8cc', [-13, 1], 10], 3: ['#8f3a2a', [-20, -6, 8], 10], 4: ['#4a6c86', [-26, -13, 0, 13], 9],
};

/** The light's lower edge on the screen, when it has come to this depth. */
export const lightEdge = (m: Metrics, light: number): number => (light >= 4 ? m.H : m.band[light] + (light === 0 ? 0.42 : 0.5) * m.pitch);

/** The depth a point is nearest to. */
export function depthAt(m: Metrics, y: number): number {
  let best = 0;
  for (const d of DEPTHS) if (Math.abs(m.band[d] + (d ? 0 : 16) - y) < Math.abs(m.band[best] + (best ? 0 : 16) - y)) best = d;
  return best;
}

export interface Berth {
  id: string;
  who: Who;
  card: Card;
  seen: Seen;
  x: number;
  y: number;
  /** Its length as it is drawn, and how much its row has made it smaller. */
  long: number;
  high: number;
  k: number;
  depth: number;
  /** How much of it can be taken hold of: where two lie close, each is touched on its own half. */
  grip: number;
}

/** Between bows and sterns there is this much of their length: water while there is any, and past `TIGHT` they lie in files. */
const LOOSE = 1.08, TIGHT = 0.96;

/** What a dark shape measures: the more was paid, the more there is of it. */
export const darkLength = (card: Card): number => 0.68 + 0.055 * Math.min(8, (card.paid?.[0] ?? 0) + (card.paid?.[1] ?? 0));

type Rows = { you: string[]; foe: string[] }[];
/** Since the turn began: where a boat lay at a depth, against its middle line, and how small. */
interface Stood { x: number; y: number; k: number }
/** How much worse than the best a place may be before a boat gives up her own, as a share, and in squares of a plate. */
const STAYS = 1.35, AND = 2;
/** At so many places along her row a gap is looked for; and by so many of her lengths she eases aside. */
const STEPS = 18, EASES = [0, -0.07, 0.07, -0.14, 0.14, -0.22, 0.22, -0.32, 0.32];

/** So far to the depth that a first tap points at a boat is drawn, and there her numbers lie. */
export const ON_ITS_WAY = 0.4;
/** A boat in the hand hangs so far over the place that she gets. */
export const LIFTED = (m: Metrics): number => (m.phone ? 9 : 20);
/** The torpedo looks this far out of her tube: it is seen as well, right across the water. */
const tip = (m: Metrics): number => (m.phone ? 12 : 30);
/** The height of an ordinary number. */
const plate = (m: Metrics): number => (m.phone ? 27 : 38);
const rowsOf = ({ you, foe, cards }: DepthsBoard): Rows => DEPTHS.map((d) => ({ you: you.boats.filter((id) => cards[id]?.depth === d), foe: foe.boats.filter((id) => cards[id]?.depth === d) }));
const lengthOf = (card: Card, who: Who): number => (howSeen(card, who === 'you') === 'dark' ? darkLength(card) : hullOf(card).long);
/** A boat `k` times as large as it is mostly drawn. */
const sized = (card: Card, who: Who, k: number, m: Metrics): Pick<Berth, 'card' | 'seen' | 'k' | 'long' | 'high' | 'grip'> => {
  const seen = howSeen(card, who === 'you'), hull = hullOf(card), long = lengthOf(card, who) * m.boat * k;
  return { card, seen, k, long, high: seen === 'dark' ? long * 0.34 : (long * hull.h) / hull.w, grip: long };
};
/** How much lies on each other in all this water. */
const worth = (all: ReadonlyMap<string, Berth>, m: Metrics, light: number): number => {
  const lie = [...all.values()].map((b) => lain(b, m, light));
  return lie.reduce((sum, a, i) => sum + lie.slice(i + 1).reduce((n, b) => n + crowds(a, b), 0), 0);
};
/** How much of the one that is hidden most lies under another. Nobody who stands moves aside for a new boat within a turn, but where so much of one would be. */
const HIDES = 0.42;
const hides = (row: readonly Berth[]): number => {
  const bodies = row.map((b) => bodyOf(b)), area = (parts: readonly Box[]) => parts.reduce((n, p) => n + p.w * p.h, 0);
  return Math.max(0, ...bodies.flatMap((a, i) => bodies.map((b, j) => (i === j ? 0 : a.reduce((n, p) => n + b.reduce((k, q) => k + covers(p, q), 0), 0) / area(a)))));
};
/** Where two lie close, each is touched on its own half. */
const grips = (all: Map<string, Berth>, m: Metrics): Map<string, Berth> => {
  for (const a of all.values()) for (const b of all.values()) {
    if (a !== b && a.depth === b.depth && Math.abs(a.y - b.y) < m.pitch * 0.3) a.grip = Math.min(a.grip, Math.max(m.phone ? 34 : 48, Math.abs(a.x - b.x)));
  }
  return all;
};

/** A Flagship lies here along the width when a match begins. */
const flagWants = (m: Metrics, who: Who): number => (who === 'you' ? mix(m.left, m.middle, 0.34) : mix(m.middle, m.right, 0.62));
const MID = 2; // where both begin (`FLAG_STARTS` in depths_core.py)
/** The middle of her picture then, and how wide it is: from the door she goes there. */
export const beginsAt = (m: Metrics, who: Who, hull: Hull): { x: number; y: number; w: number } => {
  const w = hull.long * m.boat, half = w / 2;
  return { x: who === 'you' ? Math.max(m.left + half, flagWants(m, who)) : Math.min(m.right - half, flagWants(m, who)), y: m.band[MID] + (0.5 - hull.mid) * w * (hull.h / hull.w), w };
};

export class Berths {
  /** Where along the width each boat would like to lie, 0 at the far left and 1 at the far right. */
  private wants = new Map<string, number>();
  /** Whoever stands keeps the place until the turn ends: boats do not slide about under a finger (critic-13c, 2026-12-24). By boat and depth, so that one that is taken back finds hers. */
  private stood = new Map<string, Stood>();
  private turn = '';
  private size = '';

  /** The person put it down here. */
  put(id: string, x: number, m: Metrics): void {
    this.wants.set(id, clamp(x / m.W, 0.04, 0.96));
    for (const d of DEPTHS) this.stood.delete(`${id} ${d}`); // taken back and launched anew, she lies where she is let go now
  }

  forget(alive: (id: string) => boolean): void {
    for (const id of this.wants.keys()) if (!alive(id)) this.wants.delete(id);
  }

  /** Where every boat lies. `shown`: one that is only held over a depth, or shown there: she finds the gap that she will get, by `x` if she hangs
   * on the pointer, and nobody remembers it. */
  lay(board: DepthsBoard, m: Metrics, shown?: string, x?: number): Map<string, Berth> {
    const rows = rowsOf(board), size = `${m.W} ${m.H}`, turn = `${board.round} ${board.active}`;
    if (size !== this.size) this.stood.clear();
    this.size = size;
    const out = new Map<string, Berth>(), news: Berth[] = [];
    if (!this.stood.size) for (const [id, b] of this.all(board, m, rows)) out.set(id, b);
    else {
      for (const d of DEPTHS) for (const who of SIDES) for (const id of rows[d][who]) {
        const was = id === shown ? undefined : this.stood.get(`${id} ${d}`), b = { id, who, depth: d, x: 0, y: 0, ...sized(board.cards[id], who, was?.k ?? 1, m) };
        if (was) out.set(id, { ...b, x: clamp(was.x, b.long / 2, m.W - b.long / 2), y: m.band[d] + was.y }); // one that is found may be longer than its shape was
        else news.push(b);
      }
      for (const b of news) {
        // Where nobody has put her it is a guess, and she goes far for free water: a third Drone lay across a Frigate's bow, with room in her row (2026-12-28).
        const holds = b.id === shown || this.wants.has(b.id) ? 0.22 : 0.03; // asked before `want`, which writes its guess down
        out.set(b.id, this.gap(b, x ?? this.want(b.id, b.who, b.depth, b.long, m, rows, out) * m.W, holds, board, m, rows, out));
      }
      for (const d of shown === undefined ? new Set(news.map((b) => b.depth)) : []) { // the row is full, and she would hide somebody, or be hidden: it opens for her (F7, 2026-12-29)
        const of = (from: ReadonlyMap<string, Berth>) => [...from.values()].filter((b) => b.depth === d);
        if (hides(of(out)) < HIDES) continue;
        const anew = of(this.all(board, m, rows));
        if (hides(anew) < hides(of(out))) for (const b of anew) out.set(b.id, b);
      }
      if (turn !== this.turn && shown === undefined) { // between two turns they lie down anew, where that is much better
        const all = this.all(board, m, rows);
        if (worth(out, m, board.light) > worth(all, m, board.light) * STAYS + AND * plate(m) ** 2) for (const [id, b] of all) out.set(id, b);
        this.stood.clear();
      }
    }
    if (shown === undefined) {
      this.turn = turn;
      for (const b of out.values()) {
        this.stood.set(`${b.id} ${b.depth}`, { x: b.x, y: b.y - m.band[b.depth], k: b.k });
        this.wants.set(b.id, b.x / m.W);
      }
    }
    return grips(out, m);
  }

  /** The gap that one more boat gets, near `x` (`holds`: how much that counts) and where she covers least; smaller, where there is none for all of her. The others stay where they are. */
  private gap(b: Berth, x: number, holds: number, board: DepthsBoard, m: Metrics, rows: Rows, laid: ReadonlyMap<string, Berth>): Berth {
    const { who, depth: d } = b, card = board.cards[b.id], others = [...laid.values()].filter((o) => o.id !== b.id), near = others.filter((o) => Math.abs(o.depth - d) < 2).map((o) => lain(o, m, board.light));
    const [start, end] = this.reaches(m, d, who, rows, board), row = others.filter((o) => o.depth === d && o.who === who), k0 = Math.min(1, ...row.map((o) => o.k));
    // None of theirs lies on the far side of mine: the fifth of a row went there, past my Wolf Cub (2026-12-29).
    const from = who === 'you' ? start : Math.max(start, ...others.filter((o) => o.depth === d && o.who === 'you').map((o) => Math.min(o.x + o.long / 2, end - b.long)));
    // Let go past the middle, one of mine lies there as far as the water is free: she was squeezed in between two of mine, with empty water beside them (2026-12-27).
    const free = who === 'foe' ? end : Math.min(this.edge(m, d, who), ...others.filter((o) => o.depth === d && o.who === 'foe').map((o) => o.x - o.long / 2 - plate(m))), to = Math.max(end, Math.min(free, x + b.long / 2));
    let best = b, least = Infinity;
    for (const k of [...new Set([k0, k0 * 0.9, k0 * 0.8, 0.7])]) {
      if (k > k0 || (k < 0.6 && k < k0)) continue;
      const it: Berth = { ...b, ...sized(card, who, k, m), x: 0, y: m.band[d] }, me = lain(it, m, board.light), half = it.long / 2, span = Math.max(0, to - from - it.long);
      const first = who === 'you' || span ? from + half : Math.max(m.left + half, to - half); // theirs lie from the right edge on, however little is left for them
      const beside = others.filter((o) => o.depth === d).flatMap((o) => [-1, 1].map((side) => o.x + (side * (o.long + it.long)) / 2 * LOOSE)); // close up to whoever lies there
      for (const wish of [x, ...beside, ...Array.from({ length: STEPS + 1 }, (_, i) => first + (span * i) / STEPS)]) {
        const at = clamp(wish, first, first + span);
        for (const up of d === 0 ? [0] : d === LOWEST ? [0, -0.16, -0.32] : [0, -0.16, 0.16, -0.27, 0.27]) {
          const off = up * m.pitch, cost = near.reduce((n, o) => n + crowds(me, o, at, off), 0) + (Math.abs(at - x) * holds + Math.abs(off) * 0.1 + (k0 - k) * it.long * 0.8) * plate(m);
          if (cost < least) [best, least] = [{ ...it, x: at, y: it.y + off }, cost];
        }
      }
    }
    return best;
  }

  /** As if nobody had lain anywhere yet: each row by itself, and then every boat a little aside where that frees a number. */
  private all(board: DepthsBoard, m: Metrics, rows: Rows): Map<string, Berth> {
    const out = new Map<string, Berth>();
    for (const who of SIDES) for (const d of DEPTHS) for (const b of this.row(d, who, board, m, rows, out)) out.set(b.id, b);
    const lie = new Map([...out].map(([id, b]) => [id, lain(b, m, board.light)]));
    for (let turn = 0; turn < 2; turn++) {
      for (const b of [...out.values()]) {
        const me = lie.get(b.id)!, near = [...out.values()].filter((o) => o.id !== b.id && Math.abs(o.depth - b.depth) < 2).map((o) => lie.get(o.id)!), half = b.long / 2, off = b.y - m.band[b.depth];
        const [lo, hi] = [Math.min(b.x, m.left + half), Math.max(b.x, (b.depth === LOWEST && m.W >= 700 ? m.right - 150 : m.right - (b.who === 'you' ? tip(m) : 0)) - half)];
        let best = { dx: 0, dy: 0 }, least = Infinity;
        for (const to of EASES) for (const up of b.depth === 0 ? [0] : [0, -0.12, 0.12]) {
          const dx = clamp(b.x + to * b.long, lo, hi) - b.x, dy = clamp(off + up * m.pitch, -0.33 * m.pitch, (b.depth === LOWEST ? 0 : 0.33) * m.pitch) - off;
          const cost = near.reduce((n, o) => n + crowds(me, o, dx, dy), 0) + (Math.abs(dx) + Math.abs(dy)) * 0.3 * plate(m);
          if (cost < least) [best, least] = [{ dx, dy }, cost];
        }
        if (!best.dx && !best.dy) continue;
        const moved = { ...b, x: b.x + best.dx, y: b.y + best.dy };
        out.set(b.id, moved);
        lie.set(b.id, lain(moved, m, board.light));
      }
    }
    return out;
  }

  /** One side's boats at one depth, bow to stern: each as near to where she wants to lie, or lies, as her neighbours let her. */
  private row(d: number, who: Who, board: DepthsBoard, m: Metrics, rows: Rows, out: ReadonlyMap<string, Berth>): Berth[] {
    const ids = rows[d][who];
    if (!ids.length) return [];
    const [from, to] = this.reaches(m, d, who, rows, board);
    const row = ids.map((id) => {
      const card = board.cards[id], long = lengthOf(card, who) * m.boat, at = out.get(id);
      return { id, card, long, x: at?.depth === d ? at.x : this.want(id, who, d, long, m, rows, out) * m.W, y: 0 };
    }).sort((a, b) => a.x - b.x);
    const half = (i: number) => (row[i - 1].long + row[i].long) / 2;
    const ends = (row[0].long + row[row.length - 1].long) / 2;
    const between = row.reduce((sum, _, i) => sum + (i ? half(i) : 0), 0);
    // Bows and sterns may cross a little; past that the row lies in files, and then it is drawn smaller. At the Surface there is no room for files.
    const files = (to - from) / (between * TIGHT + ends) > (d ? 0.8 : 0.5) ? 1 : Math.min(3, Math.ceil(row.length / (m.phone ? 2 : 3)));
    const tuck = files === 1 ? clamp((to - from - ends) / (between || 1), TIGHT, LOOSE) : [0, 0.52, 0.42][files - 1];
    const gap = (i: number) => half(i) * tuck;
    const need = between * tuck + ends;
    const k = Math.min([1, 0.86, 0.76][files - 1], (to - from) / need);
    // At Crush the last file keeps to the middle line: below it lies the hand.
    row.forEach((b, i) => { b.y = ((i % files) - (d === LOWEST ? files - 1 : (files - 1) / 2)) * (files === 3 ? 0.31 : 0.46) * m.pitch; });
    // Each as near to where it wants to lie as its neighbours let it: pushed apart from either end, and the mean of both.
    const lo = (b: { long: number }) => from + (b.long * k) / 2;
    const hi = (b: { long: number }) => to - (b.long * k) / 2;
    const inside = row.map((b) => clamp(b.x, lo(b), hi(b)));
    const right = [...inside];
    const left = [...inside];
    const settle = (x: number[], first: 'up' | 'down') => {
      const up = () => { for (let i = 1; i < x.length; i++) x[i] = Math.max(x[i], x[i - 1] + gap(i) * k); };
      const down = () => { for (let i = x.length - 2; i >= 0; i--) x[i] = Math.min(x[i], x[i + 1] - gap(i + 1) * k); };
      if (first === 'up') { up(); x[x.length - 1] = Math.min(x[x.length - 1], hi(row[row.length - 1])); down(); } else { down(); x[0] = Math.max(x[0], lo(row[0])); up(); }
    };
    settle(right, 'up');
    settle(left, 'down');
    row.forEach((b, i) => { b.x = Math.max(lo(b), Math.min(hi(b), (right[i] + left[i]) / 2)); }); // in files a longer one lies behind the last, and ends where that does
    // Neighbours lie a little higher and lower, so that a fleet is seen and not one long hull.
    if (files === 1 && d) row.forEach((b, i) => { if ([i, i + 1].some((n) => n > 0 && n < row.length && row[n].x - row[n - 1].x < half(n) * k * 1.3)) b.y = ((i % 2) - (d === LOWEST ? 1 : 0.5)) * 0.32 * m.pitch; });
    return row.map((b) => ({ id: b.id, who, depth: d, ...sized(b.card, who, k, m), x: b.x, y: m.band[d] + (d ? b.y : Math.max(0, b.y)) }));
  }

  /** From where to where a side lies at a depth, with the water between its boats. */
  private reaches(m: Metrics, d: number, who: Who, rows: Rows, board: DepthsBoard): [number, number] {
    const needs = (side: Who) => rows[d][side].reduce((sum, id) => sum + lengthOf(board.cards[id], side) * m.boat * LOOSE, 0), [from, end] = this.span(m, who, needs('you'), needs('foe'));
    // Up there lie the small cards of standing orders, in both corners, and they cut a ship and her numbers in two (S3, Y3, Q16, 2026-12-29).
    if (d) return [who === 'foe' ? Math.max(from, m.left + tip(m)) : from, Math.min(end, this.edge(m, d, who))];
    const cards = (side: Who) => (board[side].standing?.length ?? 0) + (board[side].unguarded ? 1 : 0), each = m.phone ? 51 : 84, mine = cards('you'), theirs = cards('foe'), corner = m.lies ? CORNER : 0;
    const left = mine ? (m.phone ? 10 : m.left) + mine * each + tip(m) / 2 : 0, right = theirs || corner ? m.W - corner - (theirs ? theirs * each + (m.phone ? 10 : 22) : 0) : Infinity;
    return [Math.max(who === 'foe' ? Math.max(from, m.left + tip(m)) : from, left), Math.min(end, this.edge(m, d, who), right)];
  }

  /** So far to the right a boat can lie at a depth: at Crush the big button stands there. */
  private edge(m: Metrics, d: number, who: Who): number {
    return d === LOWEST && m.W >= 700 ? m.right - 150 : who === 'you' ? m.right - tip(m) : m.right;
  }

  /** Its own half, and of the other's what its row needs and that one leaves. */
  private span(m: Metrics, who: Who, you: number, foe: number): [number, number] {
    const all = m.right - m.left;
    if (!you || !foe) {
      const long = clamp(you || foe, (who === 'you' ? m.middle - m.left : m.right - m.middle) + all * 0.12, all);
      return who === 'you' ? [m.left, m.left + long] : [m.right - long, m.right];
    }
    const [mine, theirs] = [m.left + you, m.right - foe];
    const line = mine <= theirs ? clamp(m.middle, mine, theirs) : m.left + all * clamp(you / (you + foe), 0.36, 0.64);
    const water = !m.phone ? 10 : mine <= theirs ? -0.03 * all : 0; // on a phone bows may cross, where there is room beside them
    return who === 'you' ? [m.left, line - water] : [line + water, m.right];
  }

  /** Where a boat lies along the width: where it was, or for a new one the emptiest water of its own half. */
  private want(id: string, who: Who, depth: number, long: number, m: Metrics, rows: Rows, laid: ReadonlyMap<string, Berth>): number {
    const known = this.wants.get(id);
    if (known !== undefined) return known;
    const [from, to] = who === 'you' ? [m.left, m.middle] : [m.middle, m.right];
    const flag = id === 'f0' || id === 'f1';
    let best = flagWants(m, who);
    if (!flag) {
      let most = -Infinity;
      for (let i = 0; i <= 12; i++) {
        const x = mix(from + long / 2, to - long / 2, i / 12);
        let room = 0;
        for (const d of [depth - 1, depth, depth + 1]) {
          for (const other of rows[d]?.[who] ?? []) {
            const at = laid.get(other)?.x ?? (this.wants.has(other) ? this.wants.get(other)! * m.W : null);
            if (at === null || other === id) continue;
            const apart = Math.abs(at - x) / long;
            room -= Math.max(0, 1.15 - apart) * (d === depth ? 3 : 1);
          }
        }
        // nearer to the enemy, if nothing speaks against it
        room -= Math.abs(i / 12 - (who === 'you' ? 0.72 : 0.28)) * 0.5;
        if (room > most) {
          most = room;
          best = x;
        }
      }
    }
    this.wants.set(id, best / m.W);
    return best / m.W;
  }
}

type Spot = { x: number; y: number; w: number; h: number };
type Sea = { w: number; h: number; water: number; taken: Spot[] };
const AIR = 14, STEP = 10;
/** Where a boat `thin` times as long as she is high touches nothing `taken`, `w` long or as long as she can be, as near to `near` as she can lie: on
 * its half of the page, under the water. `goes`: she moves so far either way, in lengths of herself. */
function openWater(sea: Sea, thin: number, near: { x: number; y: number }, long: number, goes = 0): Spot {
  const right = near.x > sea.w / 2;
  for (let w = long; w > 40; w *= 0.94) {
    const h = w / thin, reach = w * (0.5 + goes) + AIR; let best: Spot | null = null, far = Infinity;
    for (let y = sea.water + AIR + h / 2; y <= sea.h - AIR - h / 2; y += STEP) for (let x = right ? sea.w / 2 : w / 2 + AIR; x <= (right ? sea.w - w / 2 : sea.w / 2); x += STEP) {
      const d = Math.hypot(x - near.x, y - near.y);
      if (d < far && !sea.taken.some((t) => t.x < x + reach && t.x + t.w > x - reach && t.y < y + h / 2 + AIR && t.y + t.h > y - h / 2 - AIR)) { best = { x, y, w, h }; far = d; }
    }
    if (best) return best;
  }
  return { ...near, w: 0, h: 0 };
}

/** Both Flagships in the open water of the door, about as large as each other: mine low, theirs under the light, and it goes by (`dp-goes-by`). */
export function bothIn(sea: Sea, mine: number, theirs: number): { mine: Spot; theirs: Spot } {
  for (let long = Math.min(sea.w * (sea.w < 700 ? 0.6 : 0.36), 900); ; long *= 0.94) {
    const a = openWater(sea, mine, { x: sea.w * 0.4, y: sea.h * 0.8 }, long);
    const b = openWater({ ...sea, taken: [...sea.taken, { ...a, x: a.x - a.w / 2, y: a.y - a.h / 2 }] }, theirs, { x: sea.w * 0.64, y: sea.water }, long, 0.14);
    if (b.w > a.w * 0.8 || long < 120) return { mine: a, theirs: b };
  }
}
