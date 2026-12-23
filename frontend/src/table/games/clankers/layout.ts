/**
 * Where everything stands in the hall, in the hall's own units: from its middle outwards (`d`), down to the feet (`y`).
 * Pure sums over who has which place at home (`Homes`), so that whoever stands, stands.
 */
import type { Who } from '../../types';
import { bodyOf, cutOf } from './art';
import { other, type Attack, type Card, type Clankers } from './types';

export interface Hall {
  phone: boolean;
  /** Pixels in one unit. */
  s: number;
  w: number;
  h: number;
  mid: number;
  /** How much nearer the middle things stand in a narrow window. */
  k: number;
  /** Where the wall meets the floor, and the floor the bench. */
  wall: number;
  bench: number;
  /** The underside of the crane's girder. */
  girder: number;
}

export function hallFor(width: number, height: number): Hall {
  if (width <= 700) {
    const s = width / 390, h = height / s, bench = h - 204;
    return { phone: true, s, w: 390, h, mid: 195, k: 1, wall: (150 / 596) * bench, bench, girder: (29 / 596) * bench };
  }
  const s = height / 904, w = width / s;
  return { phone: false, s, w, h: 904, mid: w / 2, k: Math.min(1, w / 1728), wall: 285, bench: 728, girder: 83 };
}

/** Yours stand right of the middle, theirs left. */
export const across = (hall: Hall, who: Who, d: number): number => hall.mid + (who === 'you' ? 1 : -1) * d;

export interface Spot {
  x: number;
  /** Its feet. */
  y: number;
  /** How tall a robot of the common size is there. */
  h: number;
  /** No figure is wider there: its neighbours stand beside it, or the hall ends. */
  wide: number;
  /** The radius of its two numbers. */
  r: number;
  /** How far each of the two stands from its middle, in radii. */
  spread: number;
  /** Another stands before it: what its parts are worth is told when one points at it. */
  behind?: boolean;
}

/** One place: a robot `h` tall in `cell` of the floor's width, its two numbers as large and as far apart as fit in there. */
function stand(hall: Hall, x: number, y: number, h: number, cell: number, wide = cell * (hall.phone ? 1.2 : 1.3)): Spot {
  const want = hall.phone ? 8 + h * 0.068 : 9 + h * 0.073, r = Math.min(want, cell / 4.5);
  return { x, y, h, r, spread: Math.max(1.12, Math.min(hall.phone ? 1.6 : 1.9, cell / (2 * r) - 1.13)), wide };
}

interface Floor {
  /** Out of the middle. */
  lo: number;
  hi: number;
  /** The feet of the front row. */
  low: number;
  /** Nobody's head goes above this, and nobody's feet above `top`. */
  roof: number;
  top: number;
  tall: number;
  /** Rows whose feet are above `y` end at `hi`: something else stands there. */
  short?: { y: number; hi: number };
  /** They only wait there: shoulder before shoulder, so many of its cells wide a figure may be. */
  over?: number;
}

const BACK = 0.87; // a row is so much smaller than the one before it
const SNUG = 1.2; // and a head may stand so far before the feet of the row behind

/** `n` robots of one side in rows, each row in the gaps of the one before it, as large as they can stand without one
 * hiding another. The first ones are at the back. */
function ranks(hall: Hall, who: Who, n: number, f: Floor): Spot[] {
  if (n <= 0) return [];
  let best: { h: number; worth: number; rows: { y: number; k: number; n: number; lo: number; cell: number }[] } | null = null;
  for (let count = 1; count <= Math.min(n, 7); count++) {
    const sizes = Array.from({ length: count }, (_, j) => BACK ** j), sum = sizes.reduce((a, b) => a + b, 0);
    const step = (f.low - f.roof) / sum; // what one row at full size takes of the height
    let y = f.low;
    const at = sizes.map((k) => {
      const here = Math.max(y, f.top);
      y -= step * k;
      return { y: here, k };
    });
    if (count > 1 && at[count - 1].y - at[count - 2].y > -14) break;
    const ends = at.map(({ y: feet }) => (f.short && feet < f.short.y ? Math.min(f.hi, f.short.hi) : f.hi) - f.lo);
    if (ends.some((e) => e < 40)) break;
    const all = ends.reduce((a, b) => a + b, 0);
    for (const even of [false, true]) { // what is left over stands at the back, or in every other row
      let left = n, room = all;
      const rows = at.map((row, j) => {
        const own = even || j < count - 1 ? Math.min(left, Math.max(1, Math.round(even ? (left * ends[j]) / room : (n * ends[j]) / all))) : left;
        left -= own;
        room -= ends[j];
        return { ...row, n: own, lag: count > 1 && own > 1 ? 0.5 : 0, end: ends[j] };
      });
      if (rows.some((r) => r.n < 1)) continue;
      const cells = rows.map((r) => r.end / (r.n + r.lag));
      const gap = Math.min(...at.slice(1).map((r, j) => (at[j].y - r.y) / at[j].k));
      const h = Math.min(f.tall, gap * SNUG, (at[count - 1].y - f.roof) / at[count - 1].k, ...cells.map((c, j) => (c * (f.over ?? (hall.phone ? 1.45 : 1.3))) / rows[j].k));
      const worth = h * (hall.phone ? Math.min(1, Math.min(...cells) / 30) : 1); // below that its two numbers are not read on a phone
      if (!best || worth > best.worth * 1.03) best = { h, worth, rows: rows.map((r, j) => ({ y: r.y, k: r.k, n: r.n, lo: f.lo + (r.lag && j % 2 ? cells[j] * 0.5 : 0), cell: cells[j] })) };
    }
  }
  if (!best) return [];
  const { h, rows } = best;
  return rows.reverse().flatMap((row) => Array.from({ length: row.n }, (_, i) => stand(hall, across(hall, who, row.lo + row.cell * (i + 0.5)), row.y, h * row.k, row.cell, f.over && row.cell * f.over)));
}

/** A side has room for so many: only when there are more is the floor laid out anew. */
const ROOMS = { desk: [3, 7, 14, 20, 28, 40], phone: [3, 4, 8, 12, 16, 20, 28, 40] };
const roomFor = (hall: Hall, n: number): number => ROOMS[hall.phone ? 'phone' : 'desk'].find((room) => room >= n) ?? n;

/** The small ones are set by eye, so that the fourth moves the first three as little as can be. The best place comes first. */
const FLOOR: Record<number, readonly (readonly [d: number, y: number, h: number])[]> = {
  3: [[330, 694, 318], [596, 545, 258], [150, 412, 205]],
  7: [[350, 694, 222], [530, 694, 222], [170, 694, 222], [710, 694, 222], [360, 446, 196], [165, 446, 196], [556, 446, 196]],
};

/** The places of a side where nobody fights, the best ones first: in front, and there in the middle. */
function ground(hall: Hall, who: Who, room: number, yard: boolean): Spot[] {
  const best = (spots: Spot[]) => spots.sort((a, b) => b.y - a.y || Math.abs(a.x - across(hall, who, hall.phone ? 101 : 440 * hall.k)) - Math.abs(b.x - across(hall, who, hall.phone ? 101 : 440 * hall.k)));
  if (hall.phone) {
    const lo = yard ? 30 : 12, top = hall.wall + 92, low = hall.bench - 16;
    if (room > 4) return best(ranks(hall, who, room, { lo, hi: 192, low, top, roof: hall.wall + 24, tall: 118 }));
    const gap = (low - top) / (room - 1), column = Array.from({ length: room }, (_, i) => ({ ...stand(hall, across(hall, who, (lo + 190) / 2 + (i % 2 ? -15 : 13)), top + gap * i, Math.min(132, gap * 1.02), 128), spread: 1.6 }));
    return room === 3 ? [column[1], column[2], column[0]] : column.reverse(); // the first one stands in the middle
  }
  if (FLOOR[room]) return FLOOR[room].map(([d, y, h]) => stand(hall, across(hall, who, d * hall.k), y, h, room === 3 ? h * 1.1 : 180 * hall.k));
  return best(ranks(hall, who, room, { lo: 96 * hall.k, hi: 850 * hall.k, low: 696, top: 392, roof: 236, tall: 300, short: { y: 486, hi: 636 * hall.k } }));
}

/** A side at home: for how many it is laid out, and who has which place there. */
export interface Home { phone: boolean; room: number; at: ReadonlyMap<string, number> }
export type Homes = Record<Who, Home>;

/** Who comes takes a free place, the largest the best one; nobody else moves for him. Only with more than there is room for, or hardly
 * anybody left, does everyone take the nearest place on a floor laid out anew. The same again for the same robots. */
function settle(hall: Hall, board: Clankers, who: Who, ids: readonly string[], was?: Home): Home {
  const { phone } = hall, old = was?.phone === phone ? was : undefined, kept = ids.filter((id) => old?.at.has(id)), least = roomFor(hall, ids.length);
  const room = old && kept.length && roomFor(hall, ids.length + 1) === old.room ? old.room : least; // one fewer is no reason to close up
  if (old && room === old.room && kept.length === ids.length && old.at.size === ids.length) return old;
  let at: Map<string, number>;
  if (old && room !== old.room) {
    const yard = board.yard.length > 0, from = ground(hall, who, old.room, yard), to = ground(hall, who, room, yard), near = nearest(kept, to, new Map(kept.map((id) => [id, from[old.at.get(id)!]])));
    at = new Map(kept.map((id) => [id, to.indexOf(near.get(id)!)]));
  } else at = new Map(kept.map((id) => [id, old!.at.get(id)!]));
  const taken = new Set(at.values()), free = Array.from({ length: room }, (_, i) => i).filter((i) => !taken.has(i));
  const size = (id: string) => (board.cards[id]?.mounts ?? 0) * 10 + bodyOf(board.cards[id] ?? { art: '' }).k;
  ids.filter((id) => !at.has(id)).sort((a, b) => size(b) - size(a)).forEach((id, i) => at.set(id, free[i]));
  return { phone, room, at };
}

/** Who has a place on a side: whoever stands there, and until the fight is over whoever has fallen in it, so that nobody changes lanes for that. */
function placed(board: Clankers, zone: (who: Who) => readonly string[], who: Who): string[] {
  const { attack } = board, fight = attack?.lanes.map((l) => (attack.by === who ? l.attacker : l.blocker)) ?? [];
  return [...new Set([...zone(who), ...fight.filter((id) => id !== null)])];
}

/** Everybody's place at home, as they had it until now (`was`) and with those who have come and gone since. */
export function homesOf(hall: Hall, board: Clankers, zone: (who: Who) => readonly string[], was?: Homes): Homes {
  const you = settle(hall, board, 'you', placed(board, zone, 'you'), was?.you), foe = settle(hall, board, 'foe', placed(board, zone, 'foe'), was?.foe);
  return was && you === was.you && foe === was.foe ? was : { you, foe };
}

/** The whole side. */
const AT_HOME = (hall: Hall): Floor => (hall.phone ? { lo: 12, hi: 192, low: hall.bench - 16, top: hall.wall + 96, roof: hall.wall + 24, tall: 112 }
  : { lo: 120 * hall.k, hi: 852 * hall.k, low: 690, top: 400, roof: 270, tall: 240, short: { y: 496, hi: 640 * hall.k } });

/** Two that fight stand face to face over the yellow line, each pair in a place of its own. */
interface Fight {
  spots: Map<string, Spot>;
  /** Where those that do not fight have room beside their own fighters: the best floor first. */
  aside: readonly Floor[];
}

/** Everyone goes to the lane nearest to his place at home (`from`). So many (`rest`) are left there on the side that has more. */
function duels(hall: Hall, attack: Attack, rest: number, from: ReadonlyMap<string, Spot>): Fight {
  const { lanes, by } = attack, n = lanes.length, side = by === 'you' ? 1 : -1, pairs: (readonly [attacker: Spot, blocker: Spot])[] = [];
  const set = (c: number, y: number, h: number, wide: number) => pairs.push([stand(hall, c + side * wide * 0.26, y, h, wide / 2), stand(hall, c - side * wide * 0.26, y, h, wide / 2)]);
  const inLanes = (): Map<string, Spot> => {
    const goes = nearest(lanes.map((lane) => lane.attacker), pairs.map(([attacker]) => attacker), from);
    return new Map([...goes, ...lanes.flatMap(({ attacker, blocker }) => (blocker ? [[blocker, pairs.find((pair) => pair[0] === goes.get(attacker))![1]] as const] : []))]);
  };
  if (hall.phone) {
    const top = hall.wall + 96, low = hall.bench - 16, roof = hall.wall + 24;
    const gap = n > 1 ? (low - top) / (n - 1) : 0, beside: Floor = { lo: 104, hi: 192, low, top, roof, tall: 112, over: 1.9 };
    let best = { h: n === 1 ? 120 : Math.min(112, gap * 1.04), aside: beside, y: (i: number) => (n === 1 ? (top + low) / 2 + 50 : top + gap * i) };
    const worth = (h: number, aside: Floor) => Math.min(h, 1.2 * (ranks(hall, 'you', rest, aside)[0]?.h ?? h));
    // Many at home have more room behind the ones that fight than beside them.
    for (const h of [104, 92, 80, 70, 60]) {
      const step = h * 0.98, behind = { ...beside, lo: 10, low: low - n * step };
      if (behind.low >= top && worth(h, behind) > worth(best.h, best.aside) * 1.05) best = { h, aside: behind, y: (i) => low - step * (n - 1 - i) };
    }
    lanes.forEach((_, i) => set(hall.mid, best.y(i), best.h, 200));
    return { spots: inLanes(), aside: best.aside === beside ? [beside] : [best.aside, beside] };
  }
  const cols = n <= 2 ? 1 : n <= 4 ? 2 : Math.ceil(n / 3), rows = Math.ceil(n / cols), wide = [0, 470, 440, 306, 250, 210][Math.min(5, cols)] * hall.k;
  for (let row = 0; row < rows; row++) { // the back row has what does not fill one
    const own = row === 0 ? n - (rows - 1) * cols : cols;
    const y = rows === 1 ? 664 : rows === 2 ? [446, 694][row] : [404, 540, 694][row], tall = rows === 1 ? 290 : rows === 2 ? [212, 246][row] : [132, 142, 160][row];
    for (let col = 0; col < own; col++) set(hall.mid + (col - (own - 1) / 2) * wide * side, y, Math.min(tall, wide * 0.62), wide);
  }
  const all = AT_HOME(hall);
  return { spots: inLanes(), aside: [{ ...all, lo: (cols * wide) / 2 + 8 }] };
}

/** So many that attack stand together on their own ground instead of each in a lane. */
export const inPack = (hall: Hall, attack: Attack): boolean => attack.lanes.length > (hall.phone ? 6 : 2);

/** A crowd attacks, everyone from where he stands straight at the others: whoever is stopped steps out of it to the line, face to face; those that stay at home (`rest`) wait at the wall. */
function pack(hall: Hall, attack: Attack, rest: readonly string[], theirs: number, home: ReadonlyMap<string, Spot>): Fight {
  const { by } = attack, spots = new Map<string, Spot>(), stopped = attack.lanes.filter((l) => l.blocker), free = attack.lanes.filter((l) => !l.blocker);
  const line = stopped.length ? duels(hall, { ...attack, lanes: stopped }, Math.max(theirs, free.length), home) : null;
  line?.spots.forEach((spot, id) => spots.set(id, spot));
  const { phone } = hall, back = phone ? hall.wall + 8 : 372;
  const wall = ranks(hall, by, rest.length, phone ? { lo: 6, hi: 128, low: back, top: hall.wall - 34, roof: hall.wall - 74, tall: 74, over: 2.3 }
    : { lo: line?.aside[0].lo ?? 130, hi: 596 * hall.k, low: back, top: 306, roof: 218, tall: 112, over: 1.9 });
  nearest(rest, wall, home).forEach((spot, id) => spots.set(id, spot));
  const roof = back + (wall.length ? (phone ? 14 : 22) : phone ? 16 : -136);
  const lo = line ? line.aside[0].lo - 4 : hall.phone ? 2 : theirs < 3 ? -84 : 8; // with nobody in their way they come over the line, up to whoever stands there
  const goes = free.map((l) => l.attacker), hi = Math.min(850 * hall.k, Math.max(lo + 640 * hall.k, ...goes.map((id) => Math.abs((home.get(id)?.x ?? hall.mid) - hall.mid)))); // nobody goes back to attack
  const places = ranks(hall, by, goes.length, phone ? { lo, hi: 192, low: line?.aside[0].low ?? hall.bench - 16, top: hall.wall + 72, roof, tall: 112, over: line ? 1.9 : undefined } : { lo, hi, low: 698, top: 440, roof, tall: 270, short: { y: 486, hi: Math.min(hi, 636 * hall.k) } });
  nearest(goes, places, home).forEach((spot, id) => spots.set(id, spot));
  return { spots, aside: line?.aside ?? [AT_HOME(hall)] };
}

/** Who takes which of these places, so that they walk least from where they stand: two never change places, and no ways cross. There may be more places than they need. */
function nearest(ids: readonly string[], spots: readonly Spot[], from: ReadonlyMap<string, Spot>): Map<string, Spot> {
  const to = [...spots], far = (i: number, spot: Spot) => {
    const at = from.get(ids[i]); // whoever is not there any more takes what the others leave
    return at ? Math.hypot(spot.x - at.x, spot.y - at.y) : 0;
  };
  for (let again = true; again;) {
    again = false;
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < to.length; j++) {
        if (far(i, to[j]) + far(j, to[i]) < far(i, to[i]) + far(j, to[j]) - 0.5) {
          [to[i], to[j]] = [to[j], to[i]];
          again = true;
        }
      }
    }
  }
  return new Map(ids.map((id, i) => [id, to[i]]));
}

/** Everyone's place. Who is attacked stays where he is; once one of them steps into the way, the others make what room it takes. */
export function placesOf(hall: Hall, board: Clankers, zone: (who: Who) => readonly string[], homes = homesOf(hall, board, zone)): Map<string, Spot> {
  const out = new Map<string, Spot>();
  const atHome = (who: Who): Map<string, Spot> => {
    const spots = ground(hall, who, homes[who].room, board.yard.length > 0);
    return new Map(placed(board, zone, who).flatMap((id) => (homes[who].at.has(id) ? [[id, spots[homes[who].at.get(id)!]] as const] : [])));
  };
  const at = { you: atHome('you'), foe: atHome('foe') };
  const { attack } = board, sent = new Set(attack?.lanes.map((l) => l.attacker));
  const left = (who: Who) => zone(who).filter((id) => !sent.has(id) && !attack!.lanes.some((l) => l.blocker === id));
  const fight = attack ? (inPack(hall, attack) ? pack(hall, attack, left(attack.by), left(other(attack.by)).length, at[attack.by])
    : duels(hall, attack, Math.max(left('you').length, left('foe').length), at[attack.by])) : null;
  fight?.spots.forEach((spot, id) => out.set(id, spot));
  for (const who of ['you', 'foe'] as const) {
    const home = at[who], rest = zone(who).filter((id) => !out.has(id)), fights = fight && rest.length < home.size;
    const goes = fights ? (asideOf(hall, board, who, rest, home, fight) ?? nearest(rest, ranks(hall, who, rest.length, fight.aside[0]), home)) : home;
    for (const id of rest) out.set(id, goes.get(id)!);
  }
  return seen(hall, board, out);
}

/**
 * They send a crowd, one after another. Whoever is sent goes at once to where it will stand when all have gone; everybody else
 * stays where he is until then, and the hall is laid out once and not for each of them. `last`: the attack as far as it is known.
 */
export function settingOut(hall: Hall, board: Clankers, last: Attack, zone: (who: Who) => readonly string[], homes = homesOf(hall, board, zone)): Map<string, Spot> {
  const at = placesOf(hall, { ...board, attack: null }, zone, homes), then = placesOf(hall, { ...board, attack: last }, zone, homes);
  for (const { attacker } of board.attack?.lanes ?? []) if (then.has(attacker)) at.set(attacker, then.get(attacker)!);
  return at;
}
/** The attack that comes of what they are sending now: `n` is the step on the screen. Null while they send nobody, and as soon as the last has gone. */
export function sending(steps: readonly { kind: string; by: string | null; board: Clankers }[], n: number | undefined): Attack | null {
  if (n === undefined || steps[n]?.kind !== 'send' || steps[n].by !== 'foe') return null;
  let last = n;
  while (steps[last + 1]?.kind === 'send' && steps[last + 1].by === 'foe') last++;
  return steps[last].board.phase === 'attacking' && (last > n || !steps[last + 1]) ? steps[last].board.attack : null;
}

/** When somebody sets off for home, and how long the way takes, in ms. */
export interface Way { wait: number; ms: number }
/**
 * After a fight they walk home one after another: first those who struck, and of them the one whose place is farthest out, so
 * that nobody runs across another; then those who stood in the way; and those who only waited close up last. `quick`: 1 at the usual pace, less on a faster one.
 */
export function homeward(hall: Hall, from: ReadonlyMap<string, Spot>, to: ReadonlyMap<string, Spot>, { lanes }: Attack, quick = 1): Map<string, Way> {
  const out = new Map<string, Way>(), farthest = (ids: string[]) => ids.filter((id) => from.has(id) && to.has(id)).sort((a, b) => Math.abs(to.get(b)!.x - hall.mid) - Math.abs(to.get(a)!.x - hall.mid));
  const struck_ = farthest(lanes.map((l) => l.attacker)), stopped = farthest(lanes.flatMap((l) => l.blocker ?? [])), fought = new Set([...struck_, ...stopped]);
  const walks = (id: string): number => (230 + Math.min(130, Math.hypot(from.get(id)!.x - to.get(id)!.x, from.get(id)!.y - to.get(id)!.y) * (hall.phone ? 0.9 : 0.24))) * quick;
  const apart = (n: number) => Math.min(110, 330 / Math.max(1, n)) * quick;
  struck_.forEach((id, i) => out.set(id, { wait: apart(struck_.length) * i, ms: walks(id) }));
  const then = apart(struck_.length) * struck_.length;
  stopped.forEach((id, i) => out.set(id, { wait: then + apart(stopped.length) * 0.6 * i, ms: walks(id) }));
  for (const id of to.keys()) if (from.has(id) && !fought.has(id)) out.set(id, { wait: then + 60 * quick, ms: walks(id) });
  return out;
}

/** Beside a fight whoever is not in its way stays where he is, and the others go to the nearest place that is free, a smaller one only if there is no other. Null: there is not room enough for that. */
function asideOf(hall: Hall, board: Clankers, who: Who, rest: readonly string[], home: ReadonlyMap<string, Spot>, fight: Fight): Map<string, Spot> | null {
  const stay = new Map(rest.filter((id) => clear(board, id, home.get(id)!, fight.spots)).map((id) => [id, home.get(id)!])), goes = rest.filter((id) => !stay.has(id));
  if (!goes.length) return stay;
  const attacks = board.attack?.by === who; // these stand large; of the others, one is just being put in the way, and they move as little as can be
  const free = (attacks ? fight.aside.slice(0, 1) : fight.aside).flatMap((floor) => [0, 1, 2, 3].flatMap((more) => ranks(hall, who, rest.length + more, floor))), high = Math.min(...ranks(hall, who, rest.length, fight.aside[0]).map((spot) => spot.h));
  for (const least of attacks ? [0.85] : [0.85, 0.65]) {
    const out = new Map(stay);
    for (const id of goes) {
      const { x, y } = home.get(id)!, far = (spot: Spot) => Math.hypot(spot.x - x, spot.y - y), taken = new Map([...fight.spots, ...out]);
      const [there] = free.filter((spot) => spot.h >= high * least && clear(board, id, spot, taken)).sort((a, b) => far(a) - far(b));
      if (there) out.set(id, there);
    }
    if (out.size < rest.length) continue;
    nearest(goes, goes.map((id) => out.get(id)!), home).forEach((spot, id) => out.set(id, spot)); // nobody goes where another would have been sooner
    return out;
  }
  return null;
}

/** Nobody of the fight stands before it or behind it there, and no number on another. */
function clear(board: Clankers, id: string, spot: Spot, fight: ReadonlyMap<string, Spot>): boolean {
  const { w, h } = sizeOf(board.cards[id], spot), numbers = (s: Spot) => [-1, 1].map((d) => s.x + d * s.spread * s.r);
  return [...fight].every(([other_, at]) => {
    if (numbers(spot).some((x) => numbers(at).some((x2) => Math.hypot(x - x2, spot.y - at.y) < spot.r + at.r))) return false;
    const { w: w2, h: h2 } = sizeOf(board.cards[other_], at), wide = (w + w2) / 2 - Math.abs(spot.x - at.x), high = Math.min(spot.y, at.y) - Math.max(spot.y - h, at.y - h2) + spot.r + at.r;
    return wide < Math.min(w, w2) * 0.2 || high < 0;
  });
}

/** Every figure and every number stands inside the hall; and who has another right before it is marked. */
function seen(hall: Hall, board: Clankers, places: Map<string, Spot>): Map<string, Spot> {
  const all = [...places].flatMap(([id, spot]) => {
    const card = board.cards[id];
    if (!card) return [];
    const figure = sizeOf(card, spot).w / 2, reach = Math.min(hall.w / 2, Math.max((spot.spread + 1.13) * spot.r, hall.phone ? Math.min(figure + 1, hall.w / 2 - Math.abs(spot.x - hall.w / 2) + Math.min(5, spot.r / 2)) : 0));
    const x = Math.max(reach, Math.min(hall.w - reach, spot.x)), wide = Math.min(spot.wide, 2 * (Math.min(x, hall.w - x) - (hall.phone ? 1 : 4))), { w, h } = sizeOf(card, { h: spot.h, wide }); // it steps in a little, and what still sticks out is drawn smaller
    return [{ id, w, h, spot: { ...spot, x, wide } }];
  });
  return new Map(all.map(({ id, spot, w, h }) => {
    const covers = ({ id: other_, w: w2, h: h2, spot: s2 }: (typeof all)[number]) => {
      if (other_ === id || s2.y <= spot.y) return 0;
      const wide = Math.min(spot.x + w * 0.4, s2.x + w2 * 0.4) - Math.max(spot.x - w * 0.4, s2.x - w2 * 0.4), high = spot.y - (s2.y - h2);
      return Math.max(0, wide / (w * 0.8)) * Math.max(0, Math.min(1, high / h));
    };
    return [id, { ...spot, behind: all.some((o) => covers(o) > 0.3) }];
  }));
}

export interface Lying {
  x: number;
  y: number;
  /** How wide a part lies there. */
  w: number;
  r: number;
}

/** The yard: what came off lies on the yellow line; during a fight it is swept up to the wall. */
export function yardOf(hall: Hall, n: number, fight: boolean): Lying[] {
  if (hall.phone) {
    const top = hall.wall + (fight ? -4 : 44), low = fight ? hall.wall + 14 : hall.bench - 34, w = fight ? 38 : n > 5 ? 52 : 64;
    return Array.from({ length: n }, (_, i) => (fight
      ? { x: hall.mid + (i - (n - 1) / 2) * Math.min(34, 180 / n), y: top, w, r: 6.4 }
      : { x: hall.mid + (n > 5 ? (i % 2 ? 17 : -17) : 0), y: n === 1 ? (top + low) / 2 : top + ((low - top) * i) / (n - 1), w, r: 7.6 }));
  }
  if (fight) {
    const wide = Math.min(96, 460 / Math.max(1, n));
    return Array.from({ length: n }, (_, i) => ({ x: hall.mid + (i - (n - 1) / 2) * wide, y: 306, w: 78, r: 10.5 }));
  }
  const cols = n > 5 ? 2 : 1, rows = Math.ceil(n / cols), top = rows > 3 ? 366 : 440, low = 672;
  const w = rows > 3 ? 112 : 138;
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols), y = rows === 1 ? 560 : rows === 2 ? [500, 652][row] : top + ((low - top) * row) / (rows - 1);
    return { x: hall.mid + (cols === 1 ? (row % 2 ? 10 : -10) : (i % 2 ? 46 : -46)), y, w: cols === 1 ? w : 92, r: cols === 1 ? 14 : 11.5 };
  });
}

/** How large a robot stands on its spot: a flat one is as wide as it may be, a tall one as high. */
export function sizeOf(card: Card, spot: Pick<Spot, 'h' | 'wide'>): { w: number; h: number } {
  const cut = cutOf(card), k = bodyOf(card).k;
  if (!cut) return { w: spot.h * 0.8, h: spot.h * 0.8 };
  let h = spot.h * k, w = (h * cut.w) / cut.h;
  const most = Math.min(spot.h * 1.3, spot.wide);
  if (w > most) [w, h] = [most, (most * cut.h) / cut.w];
  return { w, h };
}

/** One that strikes is as large as if it stood in front, however small a crowd has made it; and nobody is a toy then. */
const FRONT = { desk: { h: 292, wide: 330 }, phone: { h: 114, wide: 146 } }, LEAST = 0.78;
export function grownFor(hall: Hall, card: Card, spot: Spot): number {
  const here = sizeOf(card, spot), front = sizeOf(card, FRONT[hall.phone ? 'phone' : 'desk']);
  return Math.max(1, Math.min(front.w / here.w, front.h / here.h) * Math.max(1, LEAST / bodyOf(card).k));
}

/** Where one of the two in a blow is at the contact, down to its feet, and how much larger than at home. */
export interface Meets { x: number; y: number; grown: number }
/** Who strikes and who stands in its way, at the contact. `shoots`: it does not go there, but out of the crowd it does, to be seen. */
export function meets(hall: Hall, board: Clankers, places: ReadonlyMap<string, Spot>, cores: Record<Who, { x: number; y: number }>, source: string, target: string, shoots: boolean): Map<string, Meets> {
  const out = new Map<string, Meets>(), from = places.get(source), to = places.get(target), card = board.cards[source];
  if (!from || !card) return out;
  const way = board.you.robots.includes(source) ? -1 : 1, grown = grownFor(hall, card, from), wide = sizeOf(card, from).w * grown, high = sizeOf(card, from).h * grown;
  if (to && board.cards[target]) {
    const more = grownFor(hall, board.cards[target], to), its = sizeOf(board.cards[target], to).w, x = to.x + way * (more - 1) * its * 0.2;
    out.set(target, { x, y: to.y, grown: more });
    const near = x - way * its * more * 0.42, least = grown * more > 1.1 ? near : way > 0 ? Math.max(near, from.x + (hall.phone ? 9 : 26)) : Math.min(near, from.x - (hall.phone ? 9 : 26));
    out.set(source, shoots ? { x: from.x, y: from.y, grown } : { x: least, y: to.y, grown });
  } else if (shoots) {
    // Out of the crowd it comes forward from its own place, up to the line at the most: two guns one after the other do not stand before each other, and nobody runs down the hall to shoot.
    const line = hall.mid - way * (wide / 2 + (hall.phone ? 14 : 50)), ahead = from.x + way * (hall.phone ? 34 : 120), low = hall.bench - (hall.phone ? 24 : 44), x = way > 0 ? Math.max(from.x, Math.min(line, ahead)) : Math.min(from.x, Math.max(line, ahead));
    out.set(source, grown > 1.12 ? { x: Math.max(wide / 2, Math.min(hall.w - wide / 2, x)), y: from.y + Math.max(0, Math.min(hall.phone ? 24 : 90, (low - from.y) * 0.8)), grown } : { x: from.x, y: from.y, grown });
  } else {
    const core = cores[target === board.you.core ? 'you' : 'foe'];
    out.set(source, { x: core.x - way * ((hall.phone ? 20 : 46) + wide * 0.32), y: core.y + high * 0.12, grown });
  }
  return out;
}
/** The same as a place to stand on, for all that is reckoned from one. */
export const grownSpot = (spot: Spot, at: Meets | undefined): Spot => (at ? { ...spot, x: at.x, y: at.y, h: spot.h * at.grown, wide: spot.wide * at.grown } : spot);

/** Whose workshop an attack goes for. */
export const struck = (attack: Attack): Who => other(attack.by);
