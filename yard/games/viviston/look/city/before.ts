// Who lies before the city: from the first map on the last ship of this run is a dark shape between her and the lights, and each day it strikes one of them out (asked for so, 2026-12-24).
import { GROUPS } from '../../content/groups.ts';
import type { CityHangs, Nearness, Rect } from '../../client/berths.ts';
import { smallShip } from '../ships.ts';
import { CITY, type Spot, lampOf } from './draw.ts';

/** `x`, `y`, `w`: its left upper corner and how wide it is, in a city 1000 wide. `size`: of its picture, `cut`: what of that is seen, in dots, and `light`: where its one light is in that. `layers`: so often it is laid on itself, for the picture of one that has no ends grows thin toward them, and here it is a block like the others. */
type Lies = Spot & { readonly w: number; readonly size: readonly [w: number, h: number]; readonly cut: readonly [x: number, y: number, w: number, h: number]; readonly light: readonly [x: number, y: number]; readonly layers: number };
/** Where each of them lies: across the way in from her side, over a corner of the great gate, with lights above it and below, so that it is seen to be before them. Its one light is the sign of all the Court's ships, a small gold door low in the middle. Appeal is the wall with its three cells empty, for who stands in them is only known at the end. */
const LIES: Readonly<Record<string, Lies>> = {
  everythingInItsPlace: { x: -80, y: 342, w: 533, size: [1200, 302], cut: [200, 56, 800, 234], light: [600, 262], layers: 9 },
  sentence: { x: -60, y: 342, w: 526, size: [900, 267], cut: [0, 0, 900, 267], light: [450, 212], layers: 1 },
  appeal: { x: -140, y: 342, w: 676, size: [1200, 266], cut: [0, 0, 1200, 266], light: [600, 234], layers: 1 },
};
/** So much of its stone is seen, and how dark the darkest of it is: from far off hardly more than that there is a body to it, nearer by one knows what it is made of. */
export const STONE: Readonly<Record<Exclude<Nearness, 'near'>, readonly [ink: string, least: string]>> = { far: ['#332a38', '#150f18'], middle: ['#574c5e', '#130d16'] };
export type Before = Lies & { /** The address of its picture, the same it has at its stop. */ readonly src: string };
/** What it is from far off; null: nobody knows yet who it is. */
export function shapeOf(last: string | null): Before | null {
  const at = last === null ? undefined : LIES[last], [src] = (last !== null && smallShip(GROUPS[last]?.foes[0] ?? '', 0, true, true)) || [];
  return at === undefined || src === undefined ? null : { ...at, src };
}
/** Null, too, where it lies at its own stop. */
export const beforeOf = (last: string | null, near: Nearness): Before | null => (near === 'near' ? null : shapeOf(last));
/** On Hard a second one lies behind the first, over its stern and nearer to the lights: farther off, so smaller. `low`: so far down it goes, behind the other. In the last act the first lies at its own stop, and there it is counted from the light of that (asked for so, 2026-12-24). */
const SECOND = { x: 75, w: 430, low: 382 } as const, PAST = { x: 165, w: 230, low: -46 } as const;
export function secondRect(of: Before, at: CityHangs, stop: Spot | null): Rect | null {
  const high = of.cut[3] / of.cut[2], k = at.w / 1000;
  if (at.near !== 'near') return rectOf({ ...of, x: SECOND.x, w: SECOND.w, y: SECOND.low - SECOND.w * high }, at);
  return stop === null ? null : { x: stop.x + PAST.x * k, y: stop.y + (PAST.low - (PAST.w * high) / 2) * k, w: (PAST.w * k) / 2, h: (PAST.w * high * k) / 2 };
}
/** That on the page. */
export function rectOf(at: Before, { x, y, w }: CityHangs): Rect {
  const k = w / 1000, h = (at.w * at.cut[3]) / at.cut[2]; return { x: x - w / 2 + (at.x + at.w / 2) * k, y: y - (w * CITY) / 2 + (at.y + h / 2) * k, w: (at.w * k) / 2, h: (h * k) / 2 };
}
/** Its one light on the page, in the shape of it that lies there. Out of it comes the stroke. */
export const lightOf = ({ cut: [x, y, w, h], light }: Before, r: Rect): Spot => ({ x: r.x + (((light[0] - x) / w) * 2 - 1) * r.w, y: r.y + (((light[1] - y) / h) * 2 - 1) * r.h });
/** The same where the group `last` lies at its stop, its picture `wide` across about `at` and turned by so many degrees. */
export function lightAtStop(last: string, at: Spot, wide: number, turned: number): Spot {
  const its = LIES[last]; if (its === undefined) return at;
  const k = wide / its.size[0], x = (its.light[0] - its.size[0] / 2) * k, y = (its.light[1] - its.size[1] / 2) * k, a = (turned * Math.PI) / 180; return { x: at.x + x * Math.cos(a) - y * Math.sin(a), y: at.y + x * Math.sin(a) + y * Math.cos(a) };
}
/** Where the light lies that is struck: what they cover themselves is struck behind their edge. */
export function struckAt(q: number, { x, y, w, near }: CityHangs, by: readonly Rect[]): Spot {
  const lamp = lampOf(near, q), k = w / 1000, at = { x: x - w / 2 + lamp.x * k, y: y - (w * CITY) / 2 + lamp.y * k };
  return { x: at.x, y: Math.min(at.y, ...by.filter((r) => Math.abs(at.x - r.x) < r.w && at.y > r.y - r.h).map((r) => r.y - r.h)) };
}
