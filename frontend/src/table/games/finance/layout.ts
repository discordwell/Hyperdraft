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
  /** So far down reach their cards, Cash and piles, which one counts with: nobody of theirs reaches up there, whatever he has eaten, wears or owes. */
  counts: number;
}

export function layoutOf(W: number, H: number): Layout {
  const phone = W < 700;
  const u = phone ? Math.min(1.25, W / 390, H / 720) : Math.min(W / 1728, H / 894);
  const box = (x0: number, y0: number, x1: number, y1: number): Box => ({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
  if (phone) {
    const ledge = H - 122 * u;
    const counts = 106 * u, top = counts + 3 * u, floor = ledge - 58 * u, mid = top + (floor - top) * 0.42;
    return { phone, W, H, u, ledge, counts, half: { foe: box(6 * u, top, W - 56 * u, mid), you: box(58 * u, mid, W - 4 * u, floor) } };
  }
  const ledge = H - 112 * u;
  const side = 232 * u;
  return { phone, W, H, u, ledge, counts: 134 * u, half: { foe: box(side, 150 * u, W - side, 396 * u), you: box(side, 396 * u, W - side, ledge - 128 * u) } };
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

/** So many stand side by side at most, and a row of them is no lower than this, px at `u` 1: rather stand they closer then. */
const ABREAST = { phone: 3, desk: 10 }, LOWEST = { phone: 66, desk: 110 };
/** A row that is not the only one is as high as this where there is room. */
const HIGH = { phone: 120, desk: 200 };
const sizeOf = (lay: Layout) => (lay.phone ? 'phone' : 'desk');

/** What is let go counts from half the way on: the height on the board, px, from which a Trader that was `pressed` at one height and is pulled
 *  up the street (`up`) attacks, or pulled back is called home. Its `middle` goes as far as the pointer does, wherever it was taken;
 *  `edge` is where the other half begins. */
export function halfWay(u: number, edge: number, middle: number, pressed: number, up: boolean): number {
  const to = up ? -1 : 1, way = Math.max(0, (edge - middle) * to) / 2;
  const there = to * Math.min(to * edge, to * pressed + way); // half the way, or in the other half already
  return to * Math.max(to * pressed + LEAST * u, to * there);
}
const LEAST = 24; // taken near the edge or over it, it still has to be pulled

/** The two halves for so many Traders. On a phone whoever stands in more rows has more of the street. */
export function halves(lay: Layout, many: Record<Who, number>): Record<Who, Box> {
  const { foe, you } = lay.half;
  if (!lay.phone) return lay.half;
  const rows = (who: Who) => Math.max(1, Math.ceil(many[who] / ABREAST.phone)), high = foe.h + you.h, up = 0.42 + 0.5 * (rows('foe') - 1), down = 0.58 + 0.5 * (rows('you') - 1);
  const mid = high * up / (up + down);
  return { foe: { ...foe, h: mid }, you: { ...you, y: foe.y + mid, h: high - mid } };
}

/** Every Trader in its row, none over another's numbers: smaller as they get more. `near`: it stands in the middle of the street, as large as yours. */
export function spots(lay: Layout, box: Box, rows: readonly (readonly (Card | undefined)[])[], near: (card: Card | undefined) => boolean): Spot[] {
  const { phone, u } = lay;
  const n = rows.flat().length, across = Math.max(1, ...rows.map((r) => r.length));
  const room = Math.min(box.w / across, (phone ? (n > 2 ? 118 : 160) : 292) * u);
  const tall = box.h / Math.max(1, rows.length);
  const foot = (phone ? 15 : 27) * u;                                     // half a row of numbers
  return rows.flatMap((row, r) => row.map((card, i) => {
    const at = i - (row.length - 1) / 2;
    const s = sprite(card?.draw ?? 'balloon');
    const cost = card?.cost ?? 1;
    const wish = (phone ? 62 + 8 * cost : 132 + 17 * cost) * u * (near(card) ? 1.1 : 1) * (phone ? Math.max(Math.min(1, room / (78 * u) + 0.12), Math.min(1.45, room / (105 * u))) : Math.min(1, room / (215 * u) + 0.12)); // one or two on a phone have the street to themselves
    const scale = Math.min(wish / Math.sqrt(s.w * s.h), (room * 1.16) / s.w, (tall - foot * 1.7) * (phone ? 1 : 0.92) / s.h), most = phone && rows.length < 2 && box.y > lay.half.foe.y ? Infinity : tall - foot * 1.7;
    const y = box.y + tall * (r + 1) - foot - (!phone && row.length > 5 && i % 2 ? 16 * u : 0), half = scale * s.w * 0.54 + 2 * u;
    const past = phone && box.x < lay.half.you.x && y > lay.H * 0.44 - 6 * u ? lay.half.you.x - box.x : 0; // beside your banner, which hangs from there
    const x = box.x + box.w / 2 + at * room + past;
    return { x: phone ? Math.max(half, Math.min(lay.W - half, x)) : x, y, scale, room, most };
  }));
}

/** Where everybody stands. From the block on the two who fight stand side by side in the row of those who attack, yours on the left and theirs on the
 *  right, as the banners hang; the place the blocker left stays bare, so that nobody else moves, and those who fight have it if they need it. */
export function street(lay: Layout, floors: Record<Who, readonly { id: string; card: Card | undefined; ghost?: boolean }[]>, blocks: Readonly<Record<string, string>>, active: Who): Map<string, Spot> {
  const cards = new Map([...floors.you, ...floors.foe].map(({ id, card }) => [id, card]));
  const blocker = new Map(Object.entries(blocks).filter((two) => two.every((id) => cards.has(id))).map(([b, a]) => [a, b])), fights = new Set([...blocker].flat());
  const half = halves(lay, { foe: standing(floors.foe), you: standing(floors.you) }), still: Who = active === 'you' ? 'foe' : 'you';
  const out = new Map<string, Spot>();
  const stay = inRows(lay, floors[still].map(({ id }) => [id]), half[still].h);
  spots(lay, half[still], stay.map((row) => row.map((id) => cards.get(id))), () => still === 'you').forEach((spot, i) => out.set(stay.flat()[i], spot));
  // As far as to those of the other side who only look on.
  const held = stay.flatMap((row, r) => (row.some((id) => !fights.has(id)) ? [r] : [])), tall = half[still].h / Math.max(1, stay.length);
  const bare = still === 'you' ? (held.length ? held[0] : stay.length) : held.length ? stay.length - 1 - held[held.length - 1] : stay.length;
  const own = half[active], free = own.h + (fights.size ? bare * tall : 0);
  const rows = inRows(lay, floors[active].map(({ id }) => { const b = blocker.get(id); return b === undefined ? [id] : active === 'you' ? [id, b] : [b, id]; }), free);
  const h = Math.min(free, Math.max(own.h, rows.length > 1 ? rows.length * HIGH[sizeOf(lay)] * lay.u : 0)), row = rows.flat(), near = new Set([...fights].map((id) => cards.get(id)));
  spots(lay, { ...own, y: active === 'you' ? own.y + own.h - h : own.y, h }, rows.map((r) => r.map((id) => cards.get(id))), (card) => active === 'you' || near.has(card))
    .forEach((spot, i) => out.set(row[i], fights.has(row[i]) ? { ...spot, fights: active === 'you' ? -1 : 1 } : spot));
  return out;
}
const standing = (floor: readonly { ghost?: boolean }[]): number => floor.filter((c) => !c.ghost).length;

/** One after another in as many rows as they need, no two who belong together parted: somebody who stands alone goes before them, or that row is
 *  shorter. Where so many rows would be too low, more stand side by side. */
function inRows(lay: Layout, groups: readonly string[][], high: number): string[][] {
  const n = groups.flat().length, size = sizeOf(lay), most = Math.max(1, Math.floor(high / (LOWEST[size] * lay.u)));
  for (let across = Math.max(2, Math.ceil(n / Math.ceil(n / ABREAST[size]))); ; across++) {
    const rows: string[][] = [[]], left = [...groups];
    while (left.length) {
      const row = rows[rows.length - 1], free = across - row.length, next = left.findIndex((g) => g.length <= free);
      if (next < 0) rows.push([]);
      else row.push(...left.splice(next, 1)[0]);
    }
    if (rows.length <= most || across >= n) return n ? rows : [];
  }
}

/** A Trader's row of numbers, so that it touches nobody else's: how wide each place of Credit is drawn between the two (0: there is no room for each, and one
 *  slip says the sum, with `more` beside it: an open place), and how much smaller the whole is. */
export function plate(lay: Layout, room: number, places: number, debt: number): { slip: number; more: boolean; scale: number; wide: number } {
  const { u, phone } = lay, own = (phone ? 62 : 104) * u, free = phone ? room * 0.8 : room - 12 * u, each = (free - own) / Math.max(1, places);
  const more = !phone || debt < places, slip = places && each >= (phone ? 7 : 12) * u ? Math.min((phone ? 15 : 26) * u, each) : 0;
  const full = own + (slip ? slip * places : places ? (Number(debt > 0) + Number(more)) * (phone ? 17 : 27) * u : 0), scale = Math.min(1, free / full);
  return { slip, more, scale, wide: full * scale };
}
