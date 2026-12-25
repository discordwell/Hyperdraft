/** Who is at home on the door, and where: the cats of a deck in the places of the room the match is played in. Plain numbers, by the same plan (`layout.ts`). */
import { edgeAt, poseAt, type Dot, type HouseAt, type Layout, type Seat } from '../layout';
import type { Who } from '../types';
import homes from './homes.json';

interface HomeOf { head: string; couch: string[]; back: string[]; shelf: string[]; sun: string[]; bowl: string[] }
/** By the name of the deck; a test holds it against the lists of the server (tests/table/test_cats_rules.py). */
export const HOMES: Readonly<Record<string, HomeOf>> = homes;

export interface Lies extends Seat { k: string; head: boolean; at: keyof HomeOf }

const mixed = (a: number, b: number, t: number) => a + (b - a) * t;
/** On the light on the floor: how far across, how far down. */
function inBeam([a, b, c, d]: HouseAt['beam'], across: number, down: number): Dot {
  return [mixed(mixed(a[0], d[0], down), mixed(b[0], c[0], down), across), mixed(a[1], c[1], down)];
}

/** Round the head of the house, who has the best of the sun. */
const SUN: [across: number, down: number, u: number, flip: boolean][] = [[0.9, 0.86, 1.36, false], [0.1, 0.82, 1.3, true], [0.62, 0.14, 1.06, false]];
const BOWL: [dx: number, dy: number, front: boolean][] = [[-0.86, 0.12, false], [0.86, 0.16, false], [-0.4, -0.3, true]];

const known = new WeakMap<Layout, Map<string, Lies[]>>();
/** The cats of a deck where they lie in this house; the same list for whoever asks again, so nobody comes twice. */
export function livesIn(layout: Layout, who: Who, deck: string): Lies[] {
  const all = known.get(layout) ?? new Map<string, Lies[]>(), key = `${who} ${deck}`, had = all.get(key) ?? places(layout, who, deck);
  known.set(layout, all.set(key, had));
  return had;
}

function places(layout: Layout, who: Who, deck: string): Lies[] {
  const home = HOMES[deck], at = layout[who];
  if (!home) return [];
  const crowded = who === 'you' && (isShort(layout) || isLow(layout)); // there the names under the window hang over the back of the couch
  const { couch: c, beam } = at, q = c.w / 506, out: Lies[] = [], u = at.u;
  const [hx, hy] = inBeam(beam, 0.47, who === 'you' ? 0.93 : 0.95);
  const couch = isShort(layout) && who === 'you' ? home.couch.slice(0, 2) : home.couch;
  couch.forEach((k, i) => out.push({ k, head: false, at: 'couch', x: c.x + c.w / 2 + (i - (couch.length - 1) / 2) * (couch.length > 2 ? 130 : 170) * q, y: c.y - 92 * q, u: u * 1.1, flip: i > 0 && i === couch.length - 1, pose: poseAt(k, 'couch', i) }));
  if (!crowded) home.back.forEach((k) => out.push({ k, head: false, at: 'back', x: c.x + c.w * 0.4, y: c.y - 222 * q, u: u * 0.94, flip: false, pose: 'loaf' }));
  home.shelf.forEach((k) => out.push({ k, head: false, at: 'shelf', x: at.head.x, y: at.head.y, u: at.head.u * 0.9, flip: false, pose: 'sit' }));
  home.sun.forEach((k, i) => {
    const [across, down, z, flip] = SUN[i], [x, y] = inBeam(beam, across, down);
    out.push({ k, head: false, at: 'sun', x, y, u: u * z, flip, pose: poseAt(k, 'sunbeam', i) });
  });
  home.bowl.forEach((k, i) => out.push({ k, head: false, at: 'bowl', ...eatsAt(layout, who, i) }));
  out.push({ k: home.head, head: true, at: 'head', x: hx, y: hy, u: u * (who === 'foe' ? 1.7 : isShort(layout) ? 1.5 : 1.75), flip: false, pose: 'sit' });
  return out;
}

/** A phone in the bars of its browser: there the title goes up into the strip. */
export const isShort = (at: Layout) => at.phone && at.H / at.s < 740;
/** A phone on its side: the room is small, and there is wall and floor to its left and right. */
export const isLow = (at: Layout) => !at.phone && at.s < 0.55;

/** The places round a bowl; the first ones are taken by who lives there, the next is for who comes by. */
export function eatsAt(layout: Layout, who: Who, i: number): Seat {
  const { bowl, u } = layout[who], [dx, dy, front] = BOWL[i % BOWL.length];
  return { x: bowl.x + dx * bowl.w, y: bowl.y + dy * bowl.w * 0.62, u: u * 1.04, flip: dx < 0, pose: front ? 'eatfront' : 'eat' };
}

/** Where what is written and what is chosen lies on the page, px from the edges of the room: `door.css` reads them. */
export function placesOf(at: Layout) {
  const { s, sill, lap, W, H, you: { couch, shelf }, curtains: [l, r] } = at, x0 = couch.x - 1196 * s;
  if (at.phone) return { s, 'sill-x': 4 * s, 'sill-w': W - 8 * s, 'sill-y': sill.y, 'lap-y': lap.y, 'lap-h': H - lap.y, 'row-x': 4 * s, 'row-w': W - 8 * s, 'lawn-y': at.hedge.y + at.hedge.h, 'under-y': 0, 'wall-x': 0, 'wall-w': 0, 'title-x': 0, 'house-x': 0, 'house-y': 0 };
  const low = isLow(at), row = low ? 8 : x0 + 48 * s, end = low ? Math.max(W * 0.58, 1) : x0 + 990 * s;
  return {
    s, 'sill-x': l.x + l.w, 'sill-w': r.x - l.x - l.w, 'sill-y': sill.y, 'lap-y': lap.y, 'lap-h': H - lap.y, 'row-x': row, 'row-w': end - row,
    'wall-x': x0 + 1230 * s, 'wall-w': W - x0 - 1230 * s - 16, 'lawn-y': 0, 'under-y': shelf.y + 30 * s, 'title-x': shelf.x + shelf.w / 2 + 18 * s, 'house-x': at.foe.shelf.x + 74 * s, 'house-y': at.foe.shelf.y - 58 * s,
  };
}

export interface Spot { x: number; y: number; u: number }
/** The baskets on your blanket: their feet, and how large. */
export function basketAt(at: Layout, i: number, n: number): Spot {
  const p = placesOf(at), x = p['row-x'] + (p['row-w'] / n) * (i + 0.5);
  if (at.phone) return { x, y: at.lap.y + 38 * at.s, u: (62 * at.s) / 176 };
  return { x, y: edgeAt(at.lap, x) + (isLow(at) ? 46 : 124 * at.s), u: (isLow(at) ? 64 : 150 * at.s) / 176 };
}
/** Theirs, who look in over the sill: their chins. */
export function chinAt(at: Layout, i: number, n: number): Spot {
  const p = placesOf(at);
  return { x: p['sill-x'] + (p['sill-w'] / n) * (i + 0.5), y: p['sill-y'] + 2 * at.s, u: (at.phone ? 0.72 : isLow(at) ? 1.5 : 1.3) * at.s };
}

/** Who stands further down stands before the others: on your floor between the wall and the blanket, in their house behind the hedge. */
export function zOf(at: Layout, who: Who, y: number): number {
  const [far, near, from, to] = who === 'you' ? [at.floor, at.lap.y, 12, 23] : [at.opp.y + at.opp.floor, at.hedge.y, 1, 6];
  return Math.round(Math.max(from, Math.min(to, from + ((y - far) / (near - far)) * (to - from))));
}
