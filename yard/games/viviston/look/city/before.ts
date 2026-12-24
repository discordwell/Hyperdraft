// Who lies before the city: from the first map on the last ship of this run is a dark shape between her and the lights, and each day it strikes one of them out (asked for so, 2026-12-24).
import { GROUPS } from '../../content/groups.ts';
import type { CityHangs, Nearness, Rect } from '../../client/berths.ts';
import { smallShip } from '../corvettes.ts';
import { CITY, type Spot, lampOf } from './draw.ts';

/** `x`, `y`, `w`: its left upper corner and how wide it is, in a city 1000 wide. `cut`: what of its picture is seen, in dots. `layers`: so often it is laid on itself, for the ends of one that has none are lost in the dark, and over the lights they would be a haze. */
type Lies = Spot & { readonly w: number; readonly cut: readonly [x: number, y: number, w: number, h: number]; readonly layers: number };
/** Where each of them lies: across the way in from her side, over a corner of the great gate, with lights above it and below, so that it is seen to be before them. Appeal is the wall with its three cells empty, for who stands in them is only known at the end. */
const LIES: Readonly<Record<string, Lies>> = {
  everythingInItsPlace: { x: -310, y: 326, w: 920, cut: [0, 56, 1200, 234], layers: 5 },
  sentence: { x: -70, y: 318, w: 570, cut: [0, 0, 900, 267], layers: 1 },
  appeal: { x: -140, y: 322, w: 680, cut: [0, 0, 1200, 266], layers: 1 },
};
/** So much of its stone is seen: from far off it is a black shape before the lights, nearer by one knows what it is made of. */
export const STONE: Readonly<Record<Exclude<Nearness, 'near'>, string>> = { far: '#140e16', middle: '#4a4050' };
export type Before = Lies & { /** The address of its picture, the same it has at its stop. */ readonly src: string };
/** Null: nobody knows yet who it is, or it lies at its own stop. */
export function beforeOf(last: string | null, near: Nearness): Before | null {
  const at = last === null || near === 'near' ? undefined : LIES[last], [src] = (last !== null && smallShip(GROUPS[last]?.foes[0] ?? '', 0, true, true)) || [];
  return at === undefined || src === undefined ? null : { ...at, src };
}
/** That on the page. */
export function beforeRect(last: string | null, { x, y, w, near }: CityHangs): Rect | null {
  const at = beforeOf(last, near), k = w / 1000; if (at === null) return null;
  const h = (at.w * at.cut[3]) / at.cut[2]; return { x: x - w / 2 + (at.x + at.w / 2) * k, y: y - (w * CITY) / 2 + (at.y + h / 2) * k, w: (at.w * k) / 2, h: (h * k) / 2 };
}
/** From where on it strikes, for its width and height: the same place each day. */
const MOUTH = { x: 0.7, y: 0.02 } as const;
export const mouthOf = (r: Rect): Spot => ({ x: r.x + (MOUTH.x * 2 - 1) * r.w, y: r.y + (MOUTH.y * 2 - 1) * r.h });
/** Where the light lies that is struck: what it covers itself is struck behind its edge. */
export function struckAt(q: number, { x, y, w, near }: CityHangs, by: Rect | null): Spot {
  const lamp = lampOf(near, q), k = w / 1000, at = { x: x - w / 2 + lamp.x * k, y: y - (w * CITY) / 2 + lamp.y * k };
  return by !== null && Math.abs(at.x - by.x) < by.w && at.y > by.y - by.h ? { x: at.x, y: by.y - by.h } : at;
}
