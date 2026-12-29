/** What lies on what: a boat as it is drawn, tower and all, and its numbers. A place in the water is as good as little of either is covered there. */
import { DEPTHS } from '../board-state';
import { hullOf, outlineOf } from './hulls';
import type { Berth, Metrics } from './layout';
import { clamp } from './maths';

/** From its middle. */
export interface Box { x: number; y: number; w: number; h: number }
/** What two have in common, the first of them moved by so much. */
export const covers = (a: Box, b: Box, dx = 0, dy = 0): number => Math.max(0, (a.w + b.w) / 2 - Math.abs(a.x + dx - b.x)) * Math.max(0, (a.h + b.h) / 2 - Math.abs(a.y + dy - b.y));

/** At Crush the hand reaches up to the boats, and so their numbers ride on their backs. */
export const LOWEST = DEPTHS[DEPTHS.length - 1];
/** How high the part of a boat is that can be taken hold of: its numbers hang at the foot of that. */
export const tall = (b: Pick<Berth, 'high'>, m: Metrics): number => clamp(b.high * 0.62, m.phone ? 34 : 52, m.pitch * 0.94);
/** Where numbers lie when nothing is in their way, from the middle of their boat. */
export const hangs = (b: Pick<Berth, 'who' | 'seen' | 'depth' | 'grip'>, tall: number): { x: number; y: number } => (
  b.seen === 'hull' ? { x: (b.who === 'you' ? 0.04 : -0.04) * b.grip, y: (tall / 2) * (b.depth === LOWEST ? -1 : 1) } : { x: 0, y: 0 });

type Lies = Pick<Berth, 'who' | 'card' | 'seen' | 'x' | 'y' | 'long' | 'high' | 'k' | 'depth' | 'grip'>;

/** The boat as it is drawn, an eighth of its length at a time. */
export function bodyOf({ who, card, seen, x, y, long }: Lies): Box[] {
  const { top, foot } = outlineOf(seen === 'dark' ? null : hullOf(card)), w = long / top.length;
  return top.map((up, i) => ({ x: x + (who === 'you' ? 1 : -1) * ((i + 0.5) * w - long / 2), y: y + ((up + foot[i]) / 2) * long, w, h: (foot[i] - up) * long }));
}

/** Its numbers, as large as they mostly are (`depths.css`): the page measures them once they stand there, and lays them out anew (`spread`). */
export function numbersOf(b: Lies, m: Metrics, light: number): Box {
  const small = b.k < 0.8, s = (m.phone ? 27 : 38) * (small ? 0.82 : 1), gap = m.phone ? 3 : 6, { card } = b, dark = b.who === 'foe' && !card.seen;
  const flag = card.flagship ? (small ? 1.28 : 1.42) : 1, [torpedoes, sonar] = card.paid ?? [1, 0];
  const has = b.seen === 'dark' ? [1.28, torpedoes && sonar ? 2.2 : 1.32] : [1.04 * flag, card.kind === 'boat' ? 1.26 : 0, b.who === 'you' && b.depth > light ? 0.75 : 0, dark ? 1.28 : 0];
  const wide = has.filter(Boolean), w = wide.reduce((sum, n) => sum + n * s, 0) + (wide.length - 1) * gap, h = s * Math.max(flag, dark ? 1.28 : 1), at = hangs(b, tall(b, m));
  return { x: b.x + at.x, y: b.y + at.y, w, h };
}

export interface Lain { body: Box[]; /** All of it. */ hull: Box; numbers: Box }
/** The water that each boat keeps before its bow and behind its stern while there is any: hulls that crossed by a little cost next to nothing, and with a whole empty
 * depth beside them two lay bow over stern (2026-12-29). */
const AIR = (m: Metrics): number => (m.phone ? 5 : 12);
export const lain = (b: Lies, m: Metrics, light: number): Lain => {
  const body = bodyOf({ ...b, long: b.long + 2 * AIR(m) }), up = Math.min(...body.map((p) => p.y - p.h / 2)), down = Math.max(...body.map((p) => p.y + p.h / 2));
  return { body, hull: { x: b.x, y: (up + down) / 2, w: b.long + 2 * AIR(m), h: down - up }, numbers: numbersOf(b, m, light) };
};

const HULLS = 1.6, UNDER = 1, NUMBERS = 2.5;
const under = (body: readonly Box[], box: Box, dx = 0, dy = 0): number => body.reduce((sum, part) => sum + covers(part, box, dx, dy), 0);
/** How much two lie on each other, in px², with the first moved by so much: hulls may cross a little, a number on another's hull costs more, and
 * one on another number most. */
export const crowds = (a: Lain, b: Lain, dx = 0, dy = 0): number => NUMBERS * covers(a.numbers, b.numbers, dx, dy)
  + (covers(a.hull, b.numbers, dx, dy) && UNDER * under(a.body, b.numbers, dx, dy)) + (covers(a.numbers, b.hull, dx, dy) && UNDER * under(b.body, a.numbers, -dx, -dy))
  + (covers(a.hull, b.hull, dx, dy) && HULLS * b.body.reduce((sum, part) => sum + (covers(a.hull, part, dx, dy) && under(a.body, part, dx, dy)), 0));

/** Whether this lies on the boat as it is drawn. */
export const onHull = (box: Box, b: Lies): boolean => under(bodyOf(b), box) > 0;

/** How far above or below its flags the name of a depth stands: on no number and on no other name, where there is a place beside them. */
export function nameAt(name: Box, m: Metrics, taken: readonly Box[]): number {
  const lies = [0, 0.24, -0.24, 0.4, -0.4].map((by) => ({ by: by * m.pitch, on: taken.reduce((n, o) => n + covers(name, { ...o, x: Math.max(o.x, o.w / 2 + 4) }, 0, by * m.pitch), 0) }));
  return lies.reduce((best, it) => (it.on < best.on ? it : best)).by;
}

/** Up or down by so many heights, aside by so many widths. */
const SHIFTS = [0, -0.3, 0.3, -0.6, 0.6, -1.05, 1.05, -1.6, -2.1].flatMap((dy) => [0, -0.12, 0.12, -0.25, 0.25, -0.38, 0.38, -0.5, 0.5, -0.7, 0.7].map((dx): [number, number] => [dy, dx]));
export interface Tags { b: Berth; at: { x: number; y: number }; w: number; h: number; tall: number; grip: number; /** Who is first to choose. */ rank: number }
/** The boat that one more tap is for, and what lies there meanwhile: the ring over it, the same under a finger, or the Sonar glass (`.dp-again` and `.dp-lens` in depths.css). */
export interface Ringed { id: string; by: 'ring' | 'finger' | 'glass' }
function ringOver({ at, b, tall: high }: Tags, by: Ringed['by'], m: Metrics): Box {
  const s = m.phone ? 27 : 38, w = by === 'glass' ? (m.phone ? 92 : 122) : s * 1.9;
  return { x: at.x, y: by === 'glass' ? at.y - (m.phone ? 30 : 0) : by === 'finger' ? at.y : at.y - high / 2 - s * (b.depth === LOWEST ? 1.5 : 0.72), w, h: w };
}
/** So much water stands between the numbers of two boats: "5>3 0" and "5>3 0" were read as one (critic-14e, 2026-12-24). */
export const APART = (m: Metrics): number => (m.phone ? 13 : 22);

/** No boat's numbers lie on another's, nor on another boat, nor under the ring of the one that is tapped again. Each keeps its own by its boat, and
 * gives way where something lies already: first those the moment is about. What comes out is by how much each has moved, and where it lies, from the middle of its boat. */
export function spread(all: readonly Tags[], m: Metrics, taken: readonly Box[], ringed: Ringed | null = null): Map<string, Box & { dx: number; dy: number }> {
  const on = all.find(({ b }) => b.id === ringed?.id), ring = on && ringOver(on, ringed!.by, m);
  const out = new Map<string, Box & { dx: number; dy: number }>(), laid = [...taken], bodies = all.map(({ b, at }) => ({ id: b.id, parts: bodyOf({ ...b, x: at.x, y: at.y }) }));
  for (const { b, at, w, h, tall: high, grip } of [...all].sort((x, y) => x.rank - y.rank)) {
    const own = hangs({ ...b, grip }, high), wait = b.card.waits ? h * 0.3 : 0; // its sandglass stands out above
    const box = (dx: number, dy: number): Box => ({ x: at.x + own.x + dx, y: at.y + own.y + dy - wait / 2, w: w + 6, h: h + wait });
    const near = bodies.flatMap(({ id, parts }) => (id === b.id ? [] : parts.filter((p) => Math.abs(p.x - at.x) < w * 1.5 + p.w && Math.abs(p.y - at.y) < h * 3.2 + p.h)));
    const side = clamp(at.x + own.x, w / 2 + 4, m.W - w / 2 - 4) - at.x - own.x;
    let best = { dx: side, dy: 0, cost: Infinity };
    for (const [dy, sx] of SHIFTS) {
      const dx = side + sx * w, here = box(dx, dy * h);
      if (Math.abs(here.x - m.W / 2) > m.W / 2 - w / 2 + 1) continue;
      const free = { ...here, w: w + APART(m) }, cost = laid.reduce((n, o) => n + covers(free, o), 0) + (ring && b.id !== ringed!.id ? 2 * covers(here, ring) : 0) + near.reduce((n, o) => n + covers(here, o), 0) * 0.45 + (Math.abs(dy * h) + Math.abs(sx * w) * 0.6) * h * 0.22;
      if (cost < best.cost) best = { dx, dy: dy * h, cost };
    }
    const here = box(best.dx, best.dy);
    laid.push(here);
    out.set(b.id, { ...here, x: here.x - at.x, y: here.y - at.y, dx: best.dx, dy: best.dy });
  }
  return out;
}

/** Where a card of theirs is held up: in their water, `w` by `h`, where it lies on the fewest boats and numbers, and on none that it is about. Over my hand it looked like one of
 * mine, and I could read neither (two who had never seen the game, 2026-12-29). Its upper left corner. */
export function shownAt(w: number, h: number, boats: readonly Lies[], about: ReadonlySet<string>, ids: (b: Lies) => string, m: Metrics, light: number, taken: readonly Box[]): { x: number; y: number } {
  const lie = boats.map((b) => ({ ...lain(b, m, light), dear: about.has(ids(b)) ? 5 : 1 })), top = m.phone ? 48 : 30, foot = m.hand - (m.phone ? 12 : 8) - h, right = m.W - w - (m.phone ? 6 : 16), from = Math.min(right, m.W * (m.phone && !m.lies ? 0.3 : 0.36));
  let best = { x: right, y: top }, least = Infinity;
  for (let i = 0; i <= 14; i++) for (let k = 0; k <= 12; k++) {
    const x = from + ((right - from) * i) / 14, y = top + (Math.max(0, foot - top) * k) / 12, box = { x: x + w / 2, y: y + h / 2, w, h };
    const lies = lie.reduce((sum, o) => sum + o.dear * (2.5 * covers(box, o.numbers) + covers(box, o.hull)), 0) + taken.reduce((sum, o) => sum + 2 * covers(box, o), 0);
    const cost = lies + 0.02 * w * h * (Math.abs(box.x / m.W - 0.72) + 0.6 * Math.abs(y - (top + foot) / 2) / m.H);
    if (cost < least) [best, least] = [{ x, y }, cost];
  }
  return best;
}
