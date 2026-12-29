/** Where everything stands, in pixels of the board. Thought out at 1728 by 894 on a desk, 390 by 800 on a phone and 1688 by 700 on one that is held
 *  sideways; `u` is what one of those pixels has become. */
import type { Who } from '../../types';
import { sprite } from './art';
import type { Card } from './types';

export interface Box { x: number; y: number; w: number; h: number }

export interface Layout {
  phone: boolean;
  /** A phone held sideways: as wide as a desk and half as high. Drawn as the desk is, only smaller, its words were 6 px high (2026-12-29). `@media` has the same bounds in finance.css. */
  side: boolean;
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
  const side = !phone && H <= 460; // a window of 500 px, without the strip
  const u = phone ? Math.min(1.25, W / 390, H / 720) : side ? Math.min(W / 1688, H / 700) : Math.min(W / 1728, H / 894);
  const box = (x0: number, y0: number, x1: number, y1: number): Box => ({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
  if (phone) {
    const ledge = H - 122 * u;
    const counts = 106 * u, top = counts + 3 * u, floor = ledge - 58 * u, mid = top + (floor - top) * 0.42;
    return { phone, side, W, H, u, ledge, counts, half: { foe: box(6 * u, top, W - 56 * u, mid), you: box(58 * u, mid, W - 4 * u, floor) } };
  }
  const ledge = H - 112 * u;
  const edge = 232 * u, right = side ? 308 * u : edge /* there a card of theirs is held up, and lay on whoever stood at the end of a row (2026-12-29) */, [counts, top, floor] = side ? [120 * u, 122 * u, ledge - 46 * u] : [134 * u, 150 * u, ledge - 128 * u], mid = side ? top + (floor - top) * 0.49 : 396 * u;
  return { phone, side, W, H, u, ledge, counts, half: { foe: box(edge, top, W - right, mid), you: box(edge, mid, W - right, floor) } };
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

/** Half a row of numbers. */
const footOf = (lay: Layout) => (lay.phone ? 15 : lay.side ? 31 : 27) * lay.u;

/** How large one is drawn who has so much room in a row so `tall`. `near`: it stands in the middle of the street, as large as yours. */
function drawnIn(lay: Layout, card: Card | undefined, room: number, tall: number, near: boolean, free = false): Pick<Spot, 'scale' | 'room' | 'most'> & { half: number } {
  const { phone, u } = lay, s = sprite(card?.draw ?? 'balloon'), cost = card?.cost ?? 1, foot = footOf(lay);
  const wish = (phone ? 62 + 8 * cost : 132 + 17 * cost) * u * (near ? 1.1 : 1) * (phone ? Math.max(Math.min(1, room / (78 * u) + 0.12), Math.min(1.45, room / (105 * u))) : Math.min(1, room / (215 * u) + 0.12)); // one or two on a phone have the street to themselves
  const scale = Math.min(wish / Math.sqrt(s.w * s.h), (room * 1.16) / s.w, (tall - foot * 1.7) * (phone ? 1 : 0.92) / s.h);
  return { scale, room, most: free ? Infinity : tall - foot * 1.7, half: scale * s.w * 0.54 + 2 * u };
}

/** Every Trader in its row, none over another's numbers: smaller as they get more. `seats`: rows that leave a free end, for whoever comes while the turn lasts. */
export function spots(lay: Layout, box: Box, rows: readonly (readonly (Card | undefined)[])[], near: (card: Card | undefined) => boolean, seats = false): Spot[] {
  const { phone, u } = lay;
  const n = rows.flat().length, across = Math.max(1, ...rows.map((r) => r.length)), tall = box.h / Math.max(1, rows.length);
  let room = Math.min(box.w / across, (phone ? (n > 2 ? 118 : 160) : 292) * u), lean = 0;
  if (seats && !phone && across <= 5) { // four leave a seat at both ends, five one on the right
    const last = box.w / 2 - 1.55 * NEED.desk * u;
    room = Math.min(room, across < 5 ? 2 * last / Math.max(1, across - 1) : (box.w / 2 + last) / (across - 0.5));
    lean = Math.min(0, last - (across - 1) / 2 * room);
  }
  return rows.flatMap((row, r) => row.map((card, i) => {
    const at = seats && phone && row.length === 2 && across === 3 ? i * 2 - 1 : i - (row.length - 1) / 2; // two behind three stand at the ends
    const { half, ...size } = drawnIn(lay, card, room, tall, near(card), phone && rows.length < 2 && box.y > lay.half.foe.y);
    const y = box.y + tall * (r + 1) - footOf(lay) - (!phone && row.length > 5 && i % 2 ? 16 * u : 0);
    const x = box.x + box.w / 2 + at * room + lean + past(lay, box, y);
    return { x: phone ? Math.max(half, Math.min(lay.W - half, x)) : x, y, ...size };
  }));
}
/** So far to the right goes a row of theirs that is beside your banner, which hangs from there. */
const past = (lay: Layout, box: Box, y: number): number => (lay.phone && box.x < lay.half.you.x && y > lay.H * 0.44 - 6 * lay.u ? lay.half.you.x - box.x : 0);

type Stands = { id: string; card: Card | undefined; ghost?: boolean };
/** Where everybody has his place while the turn lasts. */
export interface Seats { half: Record<Who, Box>; spots: Map<string, Spot>; whose: Map<string, Who> }
/** Who is pulled in, and over which place of the board the pointer holds it, px from its left edge. */
export interface Led { id: string; x: number }
/** One who comes needs so much of a row, px at `u` 1, and takes so much where it is free. */
const NEED = { phone: 84, desk: 152 }, TAKES = { phone: 109, desk: 292 };

/** Whoever stands keeps his place while the turn lasts; who comes takes the free end of a row, the place of one who has gone, or on a phone a row behind.
 *  One that is pulled in by hand (`led`) takes the free place nearest to where it is held: two of three players let it go at one end and found it at the other (2026-12-28).
 *  Everybody made room before, and a finger met another one than it went for (a critic, 2026-12-24). The rows are drawn up again as the turn goes over (`again`),
 *  in the order they stand in, and where there is no place left. Whoever is taken goes over at once: his place was among the others (2026-12-24: Undertow's
 *  Unicorn stood in their row, half behind the Golden Calf, until the turn was over). */
export function seated(lay: Layout, floors: Record<Who, readonly Stands[]>, before: Seats | null, again: boolean, led: Led | null = null): Seats {
  const half = before && !again ? before.half : halves(lay, { foe: standing(floors.foe), you: standing(floors.you) }), out = new Map<string, Spot>();
  const whose = new Map((['you', 'foe'] as const).flatMap((who) => floors[who].map(({ id }) => [id, who] as const)));
  for (const who of ['you', 'foe'] as const) {
    const had = new Map([...before?.spots ?? []].filter(([id]) => before!.whose.get(id) === who));
    const keep = before && !again && comeIn(lay, half[who], floors[who], had, who === 'you', led);
    if (keep) keep.forEach((spot, id) => out.set(id, spot));
    if (keep) continue;
    const next = [...had.values()].sort((a, b) => b.y - a.y)[0]; // the row is drawn up anew, and who is led in has his place in it by where he is held
    if (led && next && !had.has(led.id) && floors[who].some(({ id }) => id === led.id)) had.set(led.id, { ...next, x: led.x });
    const cards = new Map(inOrder(lay, floors[who], had).map(({ id, card }) => [id, card]));
    const rows = inRows(lay, [...cards.keys()].map((id) => [id]), half[who].h, lay.phone ? Math.min(cards.size, ABREAST.phone) : 0).reverse(), row = rows.flat(); // the row that is not full is the one behind
    spots(lay, half[who], rows.map((r) => r.map((id) => cards.get(id))), () => who === 'you', true).forEach((spot, i) => out.set(row[i], spot));
  }
  return { half, spots: out, whose };
}
/** As they stand: the nearest row first, each from the left to the right, and whoever is new after them. */
function inOrder(lay: Layout, floor: readonly Stands[], at?: ReadonlyMap<string, Spot>): Stands[] {
  const had = floor.filter(({ id }) => at?.has(id)), of = ({ id }: Stands) => at!.get(id)!;
  return [...had.sort((a, b) => (sameRow(lay, of(a).y, of(b).y) ? of(a).x - of(b).x : of(b).y - of(a).y)), ...floor.filter(({ id }) => !at?.has(id))];
}
const sameRow = (lay: Layout, a: number, b: number): boolean => Math.abs(a - b) < 30 * lay.u;

/** Those who stand, each where he stood, and the new ones between and beside them; or null, where there is no room for one. */
function comeIn(lay: Layout, box: Box, floor: readonly Stands[], at: ReadonlyMap<string, Spot>, near: boolean, led: Led | null): Map<string, Spot> | null {
  const size = sizeOf(lay), need = NEED[size] * lay.u, takes = TAKES[size] * lay.u, foot = footOf(lay);
  const out = new Map(floor.flatMap(({ id }) => { const spot = at.get(id); return spot ? [[id, spot] as const] : []; }));
  if (!out.size) return null;
  for (const { id, card } of floor) {
    if (out.has(id)) continue;
    const all = [...out.values()], ys = all.map((s) => s.y).sort((a, b) => b - a).filter((y, i, them) => !i || !sameRow(lay, y, them[i - 1]));
    const free = (least: number) => { for (const y of ys) {
      const xs = all.filter((s) => sameRow(lay, s.y, y)).map((s) => s.x).sort((a, b) => a - b), right = box.x + box.w + past(lay, box, y), left = box.x + past(lay, box, y);
      const last = xs[xs.length - 1], r = Math.min(last + takes, (2 * right + last) / 3), l = Math.max(xs[0] - takes, (2 * left + xs[0]) / 3);
      const far = (x: number) => (led?.id === id ? Math.abs(x - led.x) : 0), seat = [
        { x: r, room: Math.min(r - last, 2 * (right - r)) }, { x: l, room: Math.min(xs[0] - l, 2 * (l - left)) }, ...xs.slice(1).map((x, i) => ({ x: (x + xs[i]) / 2, room: (x - xs[i]) / 2 })),
      ].filter(({ room }) => room >= least).sort((a, b) => far(a.x) - far(b.x))[0];
      if (seat) return { ...seat, y };
    } };
    let seat = (led?.id === id ? undefined : free(Math.min(takes, need * 1.25))) ?? free(need); // rather the place of one who has gone than a corner
    const tall = box.h / 2;
    if (!seat && lay.phone && ys.length === 1 && tall >= LOWEST.phone * lay.u && ys[0] + foot >= box.y + tall * 2 - 1) {
      const y = ys[0] - tall;
      seat = { x: box.x + box.w / 2 + past(lay, box, y), y, room: takes };
      for (const s of floor) { // who stands before him no longer reaches up to where his numbers are
        const was = out.get(s.id);
        if (was) out.set(s.id, { ...was, ...sizes(lay, s.card, was.room, tall, near) });
      }
    }
    seat ??= free(need * 0.9);
    if (!seat) return null;
    const beside = [...out.values()].find((s) => sameRow(lay, s.y, seat!.y)), high = beside ? (beside.most === Infinity ? box.h : beside.most + foot * 1.7) : tall;
    for (const s of floor) { // and who stands beside him is as much smaller as he needs
      const was = out.get(s.id), room = was && sameRow(lay, was.y, seat.y) ? Math.min(was.room, Math.abs(was.x - seat.x)) : Infinity;
      if (was && room < was.room) out.set(s.id, { ...was, ...sizes(lay, s.card, room, high, near), most: was.most });
    }
    const { half, ...drawn } = drawnIn(lay, card, seat.room, high, near, beside?.most === Infinity);
    out.set(id, { x: lay.phone ? Math.max(half, Math.min(lay.W - half, seat.x)) : seat.x, y: seat.y, ...drawn });
  }
  return out;
}
function sizes(...of: Parameters<typeof drawnIn>): Pick<Spot, 'scale' | 'room' | 'most'> {
  const { scale, room, most } = drawnIn(...of);
  return { scale, room, most };
}

/** Where everybody stands: in his seat. From the block on the two who fight stand side by side in the row of those who attack, yours on the left and theirs on the
 *  right, as the banners hang; the place the blocker left stays bare, so that nobody else moves, and those who fight have it if they need it. */
export function street(lay: Layout, floors: Record<Who, readonly Stands[]>, blocks: Readonly<Record<string, string>>, active: Who, seats = seated(lay, floors, null, true)): Map<string, Spot> {
  const cards = new Map([...floors.you, ...floors.foe].map(({ id, card }) => [id, card]));
  const blocker = new Map(Object.entries(blocks).filter((two) => two.every((id) => cards.has(id))).map(([b, a]) => [a, b])), fights = new Set([...blocker].flat());
  const out = new Map(seats.spots);
  if (!fights.size) return out;
  const { half } = seats, still: Who = active === 'you' ? 'foe' : 'you', foot = footOf(lay), own = half[active], other = half[still];
  // As far as to those of the other side who only look on.
  const look = floors[still].flatMap(({ id }) => { const s = seats.spots.get(id); return s && !fights.has(id) ? [s] : []; });
  const bare = !look.length ? other.h : still === 'you' ? Math.min(...look.map((s) => s.y + foot - (s.most === Infinity ? other.h : s.most + foot * 1.7))) - other.y : other.y + other.h - Math.max(...look.map((s) => s.y + foot));
  const free = own.h + Math.max(0, bare);
  const rows = inRows(lay, inOrder(lay, floors[active], seats.spots).map(({ id }) => { const b = blocker.get(id); return b === undefined ? [id] : active === 'you' ? [id, b] : [b, id]; }), free);
  const h = Math.min(free, Math.max(own.h, rows.length > 1 ? rows.length * HIGH[sizeOf(lay)] * lay.u : 0)), row = rows.flat(), near = new Set([...fights].map((id) => cards.get(id)));
  spots(lay, { ...own, y: active === 'you' ? own.y + own.h - h : own.y, h }, rows.map((r) => r.map((id) => cards.get(id))), (card) => active === 'you' || near.has(card))
    .forEach((spot, i) => out.set(row[i], fights.has(row[i]) ? { ...spot, fights: active === 'you' ? -1 : 1 } : spot));
  return out;
}
const standing = (floor: readonly { ghost?: boolean }[]): number => floor.filter((c) => !c.ghost).length;

/** One after another in as many rows as they need, no two who belong together parted: somebody who stands alone goes before them, or that row is
 *  shorter. Where so many rows would be too low, more stand side by side. */
function inRows(lay: Layout, groups: readonly string[][], high: number, abreast = 0): string[][] {
  const n = groups.flat().length, size = sizeOf(lay), most = Math.max(1, Math.floor(high / (LOWEST[size] * lay.u)));
  for (let across = abreast || Math.max(2, Math.ceil(n / Math.ceil(n / ABREAST[size]))); ; across++) {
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
  const { u, phone, side } = lay, own = (phone ? 62 : side ? 122 : 104) * u, free = phone ? room * 0.8 : room - 12 * u, each = (free - own) / Math.max(1, places);
  const more = (!phone && !side) || debt < places, slip = !side && places && each >= (phone ? 7 : 12) * u ? Math.min((phone ? 15 : 26) * u, each) : 0;
  const full = own + (slip ? slip * places : side ? (places ? 50 * u : 0) : places ? (Number(debt > 0) + Number(more)) * (phone ? 17 : 27) * u : 0), scale = Math.min(1, free / full);
  return { slip, more, scale, wide: full * scale };
}
