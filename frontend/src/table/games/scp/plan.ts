/** Where everything stands, in the units of `plan.json`: 1728 by 894 at a desk, 390 by 800 on a phone. The light was baked
 *  from the same numbers (`scripts/scp-house`). One unit is `--u` on the page. */
import type { CSSProperties } from 'react';
import plan from './plan.json';

export type Rect = [x0: number, y0: number, x1: number, y1: number];

export interface Plan {
  size: [number, number];
  /** How far the baked picture goes on past the edges: left, top, right, bottom. */
  bleed: [number, number, number, number];
  cam: [number, number, number];
}
export interface House extends Plan {
  /** The office, then the four cells. */
  places: Rect[];
  shafts: Rect[];
  /** On a phone each floor has its corridor beside it. */
  halls: Rect[];
  slots: number[];
  slab: number;
  boss: Rect;
  posts: Rect[];
  deck: Rect | null;
  gone: Rect;
  vault: Rect[];
  drain: Rect;
  water: number;
  doors: Rect;
}
export interface Hall extends Plan {
  far: number;
  door: Rect;
}

export interface Site {
  phone: boolean;
  /** Pixels of the page in a unit, and where the plan's corner lies in the board. */
  u: number;
  x: number;
  y: number;
  w: number;
  h: number;
  house: House;
  hall: Hall;
}

export function site(w: number, h: number): Site {
  const phone = w < 700;
  const house = (phone ? plan.phone : plan.desk) as unknown as House;
  const [W, H] = house.size;
  const u = Math.min(w / W, h / H);
  return { phone, u, x: (w - W * u) / 2, y: h - H * u, w, h, house, hall: (phone ? plan.hallPhone : plan.hallDesk) as unknown as Hall };
}

/** The slab of door `i` (0 is met first) before a place. */
export function slotOf({ house, phone }: Pick<Site, 'house' | 'phone'>, place: number, i: number): Rect {
  const at = house.slots[Math.min(i, house.slots.length - 1)];
  if (phone) return [at, house.halls[place][1], at + house.slab, house.halls[place][3]];
  return [house.shafts[place][0], at, house.shafts[place][2], at + house.slab];
}

/** The doorway of the corridor as it is seen. */
export function doorway({ hall }: Pick<Site, 'hall'>): Rect {
  const [cx, cy, z] = hall.cam, k = z / (z + hall.far), [x0, y0, x1, y1] = hall.door;
  return [cx + (x0 - cx) * k, cy + (y0 - cy) * k, cx + (x1 - cx) * k, cy + (y1 - cy) * k];
}

/** The opening somebody goes in by to a place: its shaft, or on a phone the corridor beside it. */
export const placeWay = ({ house, phone }: Pick<Site, 'house' | 'phone'>, place: number): Rect => (phone ? house.halls : house.shafts)[place];

export const unit = (n: number): string => `calc(${Math.round(n * 100) / 100} * var(--u))`;
export const box = ([x0, y0, x1, y1]: Rect, more?: CSSProperties): CSSProperties => ({ position: 'absolute', left: unit(x0), top: unit(y0), width: unit(x1 - x0), height: unit(y1 - y0), ...more });
export const spot = (x: number, y: number, more?: CSSProperties): CSSProperties => ({ position: 'absolute', left: unit(x), top: unit(y), ...more });

/** So far under the cell they mean they wait on a phone's ladder. */
export const BELOW = 38;
/** The middle of that ladder: one for all the cells. */
export const LADDER = 26;
/** On the ladder to a place: where the feet are, and how much smaller somebody is up there. They wait half way up, or
 *  below the first door; `gone` in, only the feet are left under the curtain. A phone's cells have a corridor instead. */
export function rung({ house, phone }: Pick<Site, 'house' | 'phone'>, place: number, doors: number, gone: boolean): { x: number; y: number; k: number } {
  if (phone) {
    const [, , end, floor] = house.halls[place];
    return { x: gone && !doors ? end - 20 : LADDER, y: gone ? floor : floor + BELOW, k: 0.44 };
  }
  const [x0, top, x1] = house.shafts[place], mid = house.size[0] / 2;
  return { x: mid + ((x0 + x1) / 2 - mid) * 0.965, y: doors ? house.slots[0] + house.slab + 146 : top + (gone ? 52 : 232), k: 0.72 };
}

/** Where the thieves' boxes stand, and the `i`th of them. */
export const lootOf = (s: Pick<Site, 'phone'>): [x: number, y: number, box: number, gap: number] => (s.phone ? [298, 484, 26, 3] : [30, 638, 36, 5]);
export function lootAt(s: Site, i: number): Rect {
  const [x, y, b, gap] = lootOf(s), left = x + (i % 3) * (b + gap), top = y + Math.floor(i / 3) * (b + gap);
  return [left, top, left + b, top + b];
}
/** A place of the plan in pixels of the board. */
export const onBoard = (s: Site, [x0, y0, x1, y1]: Rect) => ({ x: s.x + x0 * s.u, y: s.y + y0 * s.u, w: (x1 - x0) * s.u, h: (y1 - y0) * s.u });
