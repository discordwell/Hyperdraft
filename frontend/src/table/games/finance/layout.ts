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
  /** It blocks, or is blocked: which way the two have stepped forward together (-1 up the street, 1 down). */
  fights?: -1 | 1;
}

/** On a phone more than four stand in two rows. */
const acrossOf = (lay: Layout, n: number): number => (lay.phone && n > 4 ? Math.ceil(n / 2) : n);

/** Every Trader of a side in its half, none over another's numbers: smaller as they get more, and on a phone in two rows. `near`: it stands in the middle of the street, as large as yours. */
export function spots(lay: Layout, who: Who, floor: readonly (Card | undefined)[], across = acrossOf(lay, floor.length), near: (i: number) => boolean = () => who === 'you'): Spot[] {
  const { phone, u, half } = lay;
  const box = half[who];
  const n = floor.length;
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
    const wish = (phone ? 62 + 8 * cost : 132 + 17 * cost) * u * (near(i) ? 1.1 : 1) * (phone ? Math.max(Math.min(1, room / (78 * u) + 0.12), Math.min(1.45, room / (105 * u))) : Math.min(1, room / (215 * u) + 0.12)); // one or two on a phone have the street to themselves
    const scale = Math.min(wish / Math.sqrt(s.w * s.h), (room * 1.16) / s.w, (tall - foot * 1.7) * (phone ? 1 : 0.92) / s.h), most = phone ? Infinity : tall - foot * 1.7;
    return { x: box.x + box.w / 2 + at * room, y: box.y + tall * (row + 1) - foot - (!phone && n > 5 && i % 2 ? 16 * u : 0), scale, room, most };
  });
}

/** Where everybody stands. From the block on the two who fight stand side by side in the row of those who attack, yours on the left and theirs on the
 *  right, as the banners hang; the place the blocker left stays bare, so that nobody else moves. */
export function street(lay: Layout, floors: Record<Who, readonly { id: string; card: Card | undefined }[]>, blocks: Readonly<Record<string, string>>, active: Who): Map<string, Spot> {
  const cards = new Map([...floors.you, ...floors.foe].map(({ id, card }) => [id, card]));
  const blocker = new Map(Object.entries(blocks).filter((two) => two.every((id) => cards.has(id))).map(([b, a]) => [a, b]));
  const out = new Map<string, Spot>(), still: Who = active === 'you' ? 'foe' : 'you';
  spots(lay, still, floors[still].map(({ card }) => card)).forEach((spot, i) => out.set(floors[still][i].id, spot));
  const groups = floors[active].map(({ id }) => { const b = blocker.get(id); return b === undefined ? [id] : active === 'you' ? [id, b] : [b, id]; });
  const { row, across } = inRows(groups, acrossOf(lay, groups.flat().length)), fights = new Set([...blocker].flat());
  spots(lay, active, row.map((id) => cards.get(id)), across, (i) => active === 'you' || fights.has(row[i])).forEach((spot, i) => out.set(row[i], fights.has(row[i]) ? { ...spot, fights: active === 'you' ? -1 : 1 } : spot));
  return out;
}

/** One after another, so that no two who belong together are parted by the end of the first row: somebody who stands alone goes before them, or that row is longer by one. */
function inRows(groups: readonly string[][], across: number): { row: string[]; across: number } {
  const row: string[] = [], left = [...groups];
  let wide = across;
  while (left.length) {
    const free = wide - row.length, next = free === 1 && left[0].length > 1 ? left.findIndex((g) => g.length === 1) : 0;
    if (next < 0) wide++;
    row.push(...left.splice(Math.max(0, next), 1)[0]);
  }
  return { row, across: wide };
}

/** How wide one open place of Credit can be drawn between a Trader's two numbers; 0: there is no room for each. */
export function slipWidth(lay: Layout, room: number, places: number): number {
  const each = (room - (lay.phone ? 62 : 104) * lay.u) / Math.max(1, places);
  const most = (lay.phone ? 15 : 26) * lay.u;
  return each < (lay.phone ? 7 : 12) * lay.u ? 0 : Math.min(most, each);
}
