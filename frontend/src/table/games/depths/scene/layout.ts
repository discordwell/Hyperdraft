/**
 * Where everything lies: the water's five depths, and a berth for every boat. The rules know a boat's depth and nothing
 * of left and right; a boat keeps to the place it was launched at, and gives way only as far as its neighbours need.
 */
import { DEPTHS, SIDES, howSeen, type Card, type DepthsBoard, type Seen } from '../board-state';
import type { Who } from '../../../types';
import { hullOf } from './hulls';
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

/** A window lower than this is a phone on its side (`depths.css` says the same). */
const LOW = 480;
export function measure(W: number, H: number): Metrics {
  const phone = W < 700 || H < LOW, lies = phone && W >= 700;
  if (lies) { // on its side: all is as small as upright, and the hand lies between the purse and the buttons
    const water = 102, foot = 90;
    const pitch = (H - foot - water - 6) / 4.55;
    return { W, H, phone, lies, answer: 40, water, pitch, band: DEPTHS.map((d) => water + 8 + pitch * (d + (d ? 0.06 : 0))), boat: 156, middle: W * 0.5, lead: 18, left: 28, right: W - 6, hand: H - foot, purse: { right: 236, top: H - 74 } };
  }
  if (phone) {
    const water = Math.round(clamp(H * 0.135, 96, 124));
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
const LOOSE = 1.08, TIGHT = 0.88;

/** What a dark shape measures: the more was paid, the more there is of it. */
export const darkLength = (card: Card): number => 0.68 + 0.055 * Math.min(8, (card.paid?.[0] ?? 0) + (card.paid?.[1] ?? 0));

export class Berths {
  /** Where along the width each boat would like to lie, 0 at the far left and 1 at the far right. */
  private wants = new Map<string, number>();

  /** The person put it down here. */
  put(id: string, x: number, m: Metrics): void {
    this.wants.set(id, clamp(x / m.W, 0.04, 0.96));
  }

  forget(alive: (id: string) => boolean): void {
    for (const id of this.wants.keys()) if (!alive(id)) this.wants.delete(id);
  }

  lay(board: DepthsBoard, m: Metrics): Map<string, Berth> {
    const out = new Map<string, Berth>();
    const rows = DEPTHS.map((d) => ({
      you: board.you.boats.filter((id) => board.cards[id]?.depth === d),
      foe: board.foe.boats.filter((id) => board.cards[id]?.depth === d),
    }));
    const long = (id: string, who: Who) => {
      const card = board.cards[id];
      return m.boat * (howSeen(card, who === 'you') === 'dark' ? darkLength(card) : hullOf(card).long);
    };
    /** How long this row is, bow to stern. */
    const needs = (d: number, who: Who) => rows[d][who].reduce((sum, id) => sum + long(id, who), 0);
    for (const who of SIDES) {
      for (const d of DEPTHS) {
        const ids = rows[d][who];
        if (!ids.length) continue;
        const [from, end] = this.span(m, who, needs(d, 'you'), needs(d, 'foe'));
        const to = d === 4 && m.W >= 700 ? Math.min(end, m.right - 150) : end; // the big button stands there
        const row = ids.map((id) => {
          const card = board.cards[id];
          return { id, card, seen: howSeen(card, who === 'you'), hull: hullOf(card), long: long(id, who), x: this.want(id, who, d, long(id, who), m, rows, out) * m.W, y: 0 };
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
        row.forEach((b, i) => { b.y = ((i % files) - (d === 4 ? files - 1 : (files - 1) / 2)) * (files === 3 ? 0.31 : 0.46) * m.pitch; });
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
        row.forEach((b, i) => { b.x = (right[i] + left[i]) / 2; });
        // Neighbours lie a little higher and lower, so that a fleet is seen and not one long hull.
        if (files === 1 && d) row.forEach((b, i) => { if ([i, i + 1].some((n) => n > 0 && n < row.length && row[n].x - row[n - 1].x < half(n) * k * 1.3)) b.y = ((i % 2) - (d === 4 ? 1 : 0.5)) * 0.32 * m.pitch; });
        for (const b of row) {
          const long = b.long * k;
          out.set(b.id, { id: b.id, who, card: b.card, seen: b.seen, depth: d, k, long, grip: long, high: b.seen === 'dark' ? long * 0.34 : (long * b.hull.h) / b.hull.w, x: b.x, y: m.band[d] + (d ? b.y : Math.max(0, b.y)) });
        }
      }
    }
    for (const a of out.values()) {
      for (const b of out.values()) {
        const near = Math.abs(a.y - b.y) < m.pitch * 0.3 && a.depth === b.depth;
        if (a !== b && near) a.grip = Math.min(a.grip, Math.max(m.phone ? 34 : 48, Math.abs(a.x - b.x)));
      }
    }
    return out;
  }

  /** From where to where a side lies at a depth: its own half, and of the other's what its row needs and that one leaves. */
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
  private want(id: string, who: Who, depth: number, long: number, m: Metrics, rows: { you: string[]; foe: string[] }[], laid: Map<string, Berth>): number {
    const known = this.wants.get(id);
    if (known !== undefined) return known;
    const [from, to] = who === 'you' ? [m.left, m.middle] : [m.middle, m.right];
    const flag = id === 'f0' || id === 'f1';
    let best = who === 'you' ? mix(from, to, 0.34) : mix(from, to, 0.62);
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
