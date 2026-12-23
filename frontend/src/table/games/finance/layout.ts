/** Where everything stands, in pixels of the board. Thought out at 1728 by 894 on a desk and 390 by 800 on a phone; `u` is what
 *  one of those pixels has become. */
import type { Who } from '../../types';
import { sprite } from './art';
import type { Card } from './types';

export interface Box { x: number; y: number; w: number; h: number }

export interface Layout {
  phone: boolean;
  W: number;
  H: number;
  u: number;
  /** The top of the ledge you stand behind. */
  ledge: number;
  half: Record<Who, Box>;
}

export function layoutOf(W: number, H: number): Layout {
  const phone = W < 700;
  const u = phone ? Math.min(1.25, W / 390, H / 720) : Math.min(W / 1728, H / 894);
  const box = (x0: number, y0: number, x1: number, y1: number): Box => ({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
  if (phone) {
    const ledge = H - 122 * u;
    const top = 92 * u, floor = ledge - 58 * u, mid = top + (floor - top) * 0.42;
    return { phone, W, H, u, ledge, half: { foe: box(6 * u, top, W - 56 * u, mid), you: box(58 * u, mid, W - 4 * u, floor) } };
  }
  const ledge = H - 112 * u;
  const side = 232 * u;
  return { phone, W, H, u, ledge, half: { foe: box(side, 150 * u, W - side, 396 * u), you: box(side, 396 * u, W - side, ledge - 128 * u) } };
}

/** One Trader's place: the middle of its row of numbers, how large its balloon is drawn, and the room it has. */
export interface Spot {
  x: number;
  y: number;
  /** Pixels in a unit of its model. */
  scale: number;
  room: number;
  /** As high as it may be drawn, however full of air: under the numbers of the row above it, also once it has stepped forward. */
  most: number;
}

/** Every Trader of a side in its half, none over another's numbers: smaller as they get more, and on a phone in two rows. */
export function spots(lay: Layout, who: Who, floor: readonly (Card | undefined)[]): Spot[] {
  const { phone, u, half } = lay;
  const box = half[who];
  const n = floor.length;
  const across = phone ? (n > 4 ? Math.ceil(n / 2) : n) : n;
  const rows = across ? Math.ceil(n / across) : 1;
  const room = Math.min(box.w / Math.max(1, across), (phone ? (n > 2 ? 118 : 160) : 292) * u);
  const tall = box.h / rows;
  const foot = (phone ? 15 : 27) * u;                                     // half a row of numbers
  return floor.map((card, i) => {
    const row = Math.floor(i / across);
    const here = Math.min(across, n - row * across);
    const at = i - row * across - (here - 1) / 2;
    const s = sprite(card?.draw ?? 'balloon');
    const cost = card?.cost ?? 1;
    const wish = (phone ? 62 + 8 * cost : 132 + 17 * cost) * u * (who === 'you' ? 1.1 : 1) * (phone ? Math.max(Math.min(1, room / (78 * u) + 0.12), Math.min(1.45, room / (105 * u))) : Math.min(1, room / (215 * u) + 0.12)); // one or two on a phone have the street to themselves
    const scale = Math.min(wish / Math.sqrt(s.w * s.h), (room * 1.16) / s.w, (tall - foot * 1.7) * (phone ? 1 : 0.92) / s.h), most = phone ? Infinity : tall - foot * 1.7;
    return { x: box.x + box.w / 2 + at * room, y: box.y + tall * (row + 1) - foot - (!phone && n > 5 && i % 2 ? 16 * u : 0), scale, room, most };
  });
}

/** How wide one open place of Credit can be drawn between a Trader's two numbers; 0: there is no room for each. */
export function slipWidth(lay: Layout, room: number, places: number): number {
  const each = (room - (lay.phone ? 62 : 104) * lay.u) / Math.max(1, places);
  const most = (lay.phone ? 15 : 26) * lay.u;
  return each < (lay.phone ? 7 : 12) * lay.u ? 0 : Math.min(most, each);
}
