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

/** What is yours, below the house: in units and from a corner of its own (pixels of the house). */
export interface Row {
  u: number;
  x: number;
  y: number;
  tokens: Rect;
  purse: Rect;
  deck: Rect;
  /** Your discard pile, where it does not lie in the house. */
  gone: Rect | null;
  controls: Rect;
  /** Its left edge, top and width. */
  hand: [x: number, y: number, w: number];
}
/** At a desk these are the plan's own units. On a phone the house is drawn as small as the page is low, and a thumb is as large as ever: the
 *  row is as wide as the page there, and what is pressed in it is 44 pixels high, with 20 between the money and the deck: a tap on either
 *  is an action spent, and the second tap on the deck fell on the money (23 December 2026). On its side the row lies beside the hand. */
/** How wide a card is on a phone held sideways, px: by its picture alone one could not tell which it was (2026-12-29). */
const SIDE_CARD = 90;
export const sideways = (s: Pick<Site, 'phone' | 'u'>): boolean => !s.phone && s.u < 0.55;
/** How wide a card of the hand is, px. */
export const cardWidth = (s: Pick<Site, 'phone' | 'u'>): number => (sideways(s) ? SIDE_CARD : (s.phone ? 84 : 154) * s.u);
export function rowOf(s: Site, thieves: boolean): Row {
  const left = -s.x, right = s.w - s.x; // the edges of the page
  if (s.phone) {
    const k = Math.min(s.w / 390, Math.max(s.u, Math.min(1, s.u * 1.8))), wider = k > s.u, y = (wider ? 612 : 616) * s.u, x = (left + right - 390 * k) / 2;
    const [tokens, purse, deck, gone, controls]: Rect[] = thieves ? [[6, 0, 60, 48], [66, 0, 118, 48], [140, 0, 188, 48], [192, 0, 224, 48], [230, 0, 386, 48]] : [[6, 0, 66, 48], [74, 0, 130, 48], [154, 0, 206, 48], [0, 0, 0, 0], [222, 0, 386, 48]];
    return { u: k, x, y, tokens, purse, deck, gone: thieves ? gone : null, controls, hand: [x + 8 * k, Math.max(670 * s.u, y + 48 * k + 2), 374 * k] };
  }
  const hand = 708 * s.u;
  if (sideways(s)) {
    const x = Math.min(1412 * s.u, right - 214), w = right - 4 - x;
    return {
      u: 1, x, y: s.house.size[1] * s.u - 96, tokens: [0, 0, 44, 44], purse: [48, 0, 100, 44], deck: [120, 0, 166, 44], gone: thieves ? [170, 0, w, 44] : null, controls: [0, 48, w, 92],
      hand: [hand, 664 * s.u - 47, Math.min(694 * s.u, x - 6 - hand)], // up to the foot of the shafts: all of a card can be seen, with its signs (`SIDE_CARD`; a card is 103 px high there, `scp.css`)
    };
  }
  return {
    u: s.u, x: 0, y: 0, tokens: [1424, 660, 1540, 772], purse: [1556, 668, 1722, 768], deck: [1424, 793, 1500, 831], gone: thieves ? [1424, 835, 1500, 873] : null,
    controls: thieves ? [1508, 796, 1716, 872] : [1424, 796, 1716, 872], hand: [hand, 664 * s.u, 694 * s.u],
  };
}

/** Where the thieves' boxes stand, and the `i`th of them. */
export const lootOf = (s: Pick<Site, 'phone'>): [x: number, y: number, box: number, gap: number] => (s.phone ? [298, 484, 26, 3] : [30, 638, 36, 5]);
export function lootAt(s: Site, i: number): Rect {
  const [x, y, b, gap] = lootOf(s), left = x + (i % 3) * (b + gap), top = y + Math.floor(i / 3) * (b + gap);
  return [left, top, left + b, top + b];
}
/** The box over the heads of the two who carry it, or of the one there is: how far it goes there, and how far the second steps on, so that both are seen under it. */
export function lifted(s: Pick<Site, 'phone'>, two: readonly Rect[]): { x: number; y: number; apart: number } {
  if (!two.length) return { x: 0, y: 0, apart: 0 };
  const [left, top, b, gap] = lootOf(s), size = 3 * b + 2 * gap, mids = two.map(([x0, , x1]) => (x0 + x1) / 2), last = mids[mids.length - 1];
  const apart = two.length > 1 ? Math.max(0, (s.phone ? 56 : 108) - (last - mids[0])) : 0;
  return { x: (mids[0] + last + apart) / 2 - (left + size / 2), y: Math.min(...two.map((r) => r[1])) + (s.phone ? 7 : 13) - (top + size), apart };
}
/** A place of the plan in pixels of the board. */
export const onBoard = (s: Site, [x0, y0, x1, y1]: Rect) => ({ x: s.x + x0 * s.u, y: s.y + y0 * s.u, w: (x1 - x0) * s.u, h: (y1 - y0) * s.u });
