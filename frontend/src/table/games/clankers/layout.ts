/**
 * Where everything stands in the hall, in the hall's own units: from its middle outwards (`d`), down to the feet (`y`).
 * Pure sums over how many there are, so that a robot keeps its place as long as nobody comes or goes.
 */
import type { Who } from '../../types';
import { bodyOf, cutOf } from './art';
import { other, type Attack, type Card, type Clankers, type Lane } from './types';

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

/** For one, two and three robots, the ground is set by eye. */
const FEW: Record<number, readonly (readonly [d: number, y: number, h: number])[]> = {
  1: [[340, 688, 330]],
  2: [[592, 548, 262], [318, 692, 322]],
  3: [[150, 412, 205], [596, 545, 258], [330, 694, 318]],
};

/** One place: a robot `h` tall in `cell` of the floor's width, its two numbers as large and as far apart as fit in there. */
function stand(hall: Hall, x: number, y: number, h: number, cell: number): Spot {
  const want = hall.phone ? 8 + h * 0.068 : 9 + h * 0.073, r = Math.min(want, cell / 4.5);
  return { x, y, h, r, spread: Math.max(1.12, Math.min(hall.phone ? 1.6 : 1.9, cell / (2 * r) - 1.13)), wide: cell * (hall.phone ? 1.2 : 1.3) };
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
}

const BACK = 0.87; // a row is so much smaller than the one before it
const SNUG = 1.2; // and a head may stand so far before the feet of the row behind

/** `n` robots of one side in rows, each row in the gaps of the one before it, as large as they can stand without one
 * hiding another. The first ones are at the back. */
function ranks(hall: Hall, who: Who, n: number, f: Floor): Spot[] {
  if (n <= 0) return [];
  let best: { h: number; rows: { y: number; k: number; n: number; lo: number; cell: number }[] } | null = null;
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
    let left = n;
    const rows = at.map((row, j) => {
      const own = j === count - 1 ? left : Math.min(left, Math.max(1, Math.round((n * ends[j]) / all)));
      left -= own;
      return { ...row, n: own, lag: count > 1 && own > 1 ? 0.5 : 0, end: ends[j] };
    });
    if (rows.some((r) => r.n < 1)) continue;
    const cells = rows.map((r) => r.end / (r.n + r.lag));
    const gap = Math.min(...at.slice(1).map((r, j) => (at[j].y - r.y) / at[j].k));
    const h = Math.min(f.tall, gap * SNUG, (at[count - 1].y - f.roof) / at[count - 1].k, ...cells.map((c, j) => (c * (hall.phone ? 1.45 : 1.3)) / rows[j].k));
    if (!best || h > best.h * 1.03) best = { h, rows: rows.map((r, j) => ({ y: r.y, k: r.k, n: r.n, lo: f.lo + (r.lag && j % 2 ? cells[j] * 0.5 : 0), cell: cells[j] })) };
  }
  if (!best) return [];
  const { h, rows } = best;
  return rows.reverse().flatMap((row) => Array.from({ length: row.n }, (_, i) => stand(hall, across(hall, who, row.lo + row.cell * (i + 0.5)), row.y, h * row.k, row.cell)));
}

/** The ground of a side where nobody fights. */
function ground(hall: Hall, who: Who, n: number, yard: boolean): Spot[] {
  if (hall.phone) {
    const lo = yard ? 30 : 12, top = hall.wall + 92, low = hall.bench - 16;
    if (n === 1) return [stand(hall, across(hall, who, 101), (top + low) / 2 + 60, 132, 178)];
    if (n <= 4) {
      const gap = (low - top) / (n - 1);
      return Array.from({ length: n }, (_, i) => ({ ...stand(hall, across(hall, who, (lo + 190) / 2 + (i % 2 ? -15 : 13)), top + gap * i, Math.min(132, gap * 1.02), 128), spread: 1.6 }));
    }
    return ranks(hall, who, n, { lo, hi: 192, low, top, roof: hall.wall + 24, tall: 118 });
  }
  if (n <= 3) return (FEW[n] ?? []).map(([d, y, h]) => stand(hall, across(hall, who, d * hall.k), y, h, h * 1.1));
  return ranks(hall, who, n, { lo: 96 * hall.k, hi: 850 * hall.k, low: 696, top: 392, roof: 236, tall: 300, short: { y: 486, hi: 636 * hall.k } });
}

/** The whole side. */
const AT_HOME = (hall: Hall): Floor => (hall.phone ? { lo: 12, hi: 192, low: hall.bench - 16, top: hall.wall + 96, roof: hall.wall + 24, tall: 112 }
  : { lo: 120 * hall.k, hi: 852 * hall.k, low: 690, top: 400, roof: 270, tall: 240, short: { y: 496, hi: 640 * hall.k } });

/** Two that fight stand face to face over the yellow line, each pair in a place of its own. */
interface Fight {
  spots: Map<string, Spot>;
  /** Where those that do not fight have room beside their own fighters. */
  aside: Floor;
}

/** So many are left at home on the side that has more. */
function duels(hall: Hall, attack: Attack, home: number): Fight {
  const { lanes, by } = attack, n = lanes.length, spots = new Map<string, Spot>(), side = by === 'you' ? 1 : -1;
  const set = (lane: Lane, c: number, y: number, h: number, wide: number) => {
    spots.set(lane.attacker, stand(hall, c + side * wide * 0.26, y, h, wide / 2));
    if (lane.blocker) spots.set(lane.blocker, stand(hall, c - side * wide * 0.26, y, h, wide / 2));
  };
  if (hall.phone) {
    const top = hall.wall + 96, low = hall.bench - 16, roof = hall.wall + 24;
    const gap = n > 1 ? (low - top) / (n - 1) : 0, beside = { lo: 104, hi: 192, low, top, roof, tall: 112 };
    let best = { h: n === 1 ? 120 : Math.min(112, gap * 1.04), aside: beside, y: (i: number) => (n === 1 ? (top + low) / 2 + 50 : top + gap * i) };
    const worth = (h: number, aside: Floor) => Math.min(h, 1.2 * (ranks(hall, 'you', home, aside)[0]?.h ?? h));
    // Many at home have more room behind the ones that fight than beside them.
    for (const h of [104, 92, 80, 70, 60]) {
      const step = h * 0.98, behind = { lo: 10, hi: 192, low: low - n * step, top, roof, tall: 112 };
      if (behind.low >= top && worth(h, behind) > worth(best.h, best.aside) * 1.05) best = { h, aside: behind, y: (i) => low - step * (n - 1 - i) };
    }
    lanes.forEach((lane, i) => set(lane, hall.mid, best.y(i), best.h, 200));
    return { spots, aside: best.aside };
  }
  const cols = n <= 2 ? 1 : n <= 4 ? 2 : Math.ceil(n / 3), rows = Math.ceil(n / cols), wide = [0, 470, 440, 306, 250, 210][Math.min(5, cols)] * hall.k;
  let i = 0;
  for (let row = 0; row < rows; row++) { // the back row has what does not fill one
    const own = row === 0 ? n - (rows - 1) * cols : cols;
    const y = rows === 1 ? 664 : rows === 2 ? [446, 694][row] : [404, 540, 694][row], tall = rows === 1 ? 290 : rows === 2 ? [212, 246][row] : [132, 142, 160][row];
    for (let col = 0; col < own; col++) set(lanes[i++], hall.mid + (col - (own - 1) / 2) * wide * side, y, Math.min(tall, wide * 0.62), wide);
  }
  const all = AT_HOME(hall);
  return { spots, aside: { ...all, lo: (cols * wide) / 2 + 8 } };
}

const bulk = (card: Card | undefined): number => (card ? (card.mounts ?? 0) * 10 + bodyOf(card).k : 0);

/** So many that attack stand together on their own ground instead of each in a lane. */
export const inPack = (hall: Hall, attack: Attack): boolean => attack.lanes.length > (hall.phone ? 6 : 2);

type Sorted = (ids: readonly string[]) => string[];

/** A crowd attacks: whoever is stopped steps out of it to the line, face to face; those that stay at home wait at the wall. */
function pack(hall: Hall, attack: Attack, home: readonly string[], theirs: number, bySize: Sorted): Fight {
  const { by } = attack, spots = new Map<string, Spot>(), stopped = attack.lanes.filter((l) => l.blocker), free = attack.lanes.filter((l) => !l.blocker);
  const line = stopped.length ? duels(hall, { ...attack, lanes: stopped }, theirs) : null;
  line?.spots.forEach((spot, id) => spots.set(id, spot));
  const { phone } = hall, back = phone ? hall.wall + 8 : 372;
  const wall = ranks(hall, by, home.length, phone ? { lo: 6, hi: 128, low: back, top: hall.wall - 34, roof: hall.wall - 74, tall: 56 }
    : { lo: line?.aside.lo ?? 130, hi: 596 * hall.k, low: back, top: 306, roof: 218, tall: 112 });
  bySize(home).forEach((id, i) => spots.set(id, wall[i]));
  const roof = back + (wall.length ? (phone ? 14 : 22) : phone ? 16 : -136);
  const lo = line ? line.aside.lo - 4 : hall.phone ? 2 : theirs < 3 ? -84 : 8; // with nobody in their way they come over the line, up to whoever stands there
  const places = ranks(hall, by, free.length, hall.phone ? { lo, hi: 192, low: line?.aside.low ?? hall.bench - 16, top: hall.wall + 72, roof, tall: 112 } : { lo, hi: 850 * hall.k, low: 698, top: 440, roof, tall: 270, short: { y: 486, hi: 636 * hall.k } });
  bySize(free.map((l) => l.attacker)).forEach((id, i) => spots.set(id, places[i]));
  return { spots, aside: line?.aside ?? AT_HOME(hall) };
}

/** Who takes which of these places, so that they walk least from where they stand: two never change places, and no ways cross. */
function nearest(ids: readonly string[], spots: readonly Spot[], from: ReadonlyMap<string, Spot>): Map<string, Spot> {
  const to = [...spots], far = (id: string, spot: Spot) => Math.hypot(spot.x - from.get(id)!.x, spot.y - from.get(id)!.y);
  for (let again = true; again;) {
    again = false;
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        if (far(ids[i], to[j]) + far(ids[j], to[i]) < far(ids[i], to[i]) + far(ids[j], to[j]) - 0.5) {
          [to[i], to[j]] = [to[j], to[i]];
          again = true;
        }
      }
    }
  }
  return new Map(ids.map((id, i) => [id, to[i]]));
}

/** Everyone's place. Whoever is built big stands in front; those that came first stand further out. Who is attacked stays where he is; once
 * one of them steps into the way, the others make what room it takes. */
export function placesOf(hall: Hall, board: Clankers, zone: (who: Who) => readonly string[]): Map<string, Spot> {
  const out = new Map<string, Spot>();
  const bySize: Sorted = (ids) => ids.map((id, i) => ({ id, i, size: bulk(board.cards[id]) })).sort((a, b) => a.size - b.size || a.i - b.i).map((o) => o.id);
  const atHome = (who: Who): Map<string, Spot> => {
    const ids = bySize(zone(who)), spots = ground(hall, who, ids.length, board.yard.length > 0);
    return new Map(ids.map((id, i) => [id, spots[i]]));
  };
  const { attack } = board, sent = new Set(attack?.lanes.map((l) => l.attacker));
  const left = (who: Who) => zone(who).filter((id) => !sent.has(id) && !attack!.lanes.some((l) => l.blocker === id));
  const fight = attack ? (inPack(hall, attack) ? pack(hall, attack, left(attack.by), left(other(attack.by)).length, bySize)
    : duels(hall, attack, Math.max(left('you').length, left('foe').length))) : null;
  fight?.spots.forEach((spot, id) => out.set(id, spot));
  for (const who of ['you', 'foe'] as const) {
    const home = atHome(who), rest = bySize(zone(who).filter((id) => !out.has(id))), fights = fight && rest.length < home.size;
    const stay = !fights || rest.every((id) => clear(board, id, home.get(id)!, fight.spots));
    const at = stay ? home : nearest(rest, ranks(hall, who, rest.length, fight.aside), home);
    for (const id of rest) out.set(id, at.get(id)!);
  }
  return seen(hall, board, out);
}

/**
 * They send a crowd, one after another. Whoever is sent goes at once to where it will stand when all have gone; everybody else
 * stays where he is until then, and the hall is laid out once and not for each of them. `last`: the attack as far as it is known.
 */
export function settingOut(hall: Hall, board: Clankers, last: Attack, zone: (who: Who) => readonly string[]): Map<string, Spot> {
  const at = placesOf(hall, { ...board, attack: null }, zone), then = placesOf(hall, { ...board, attack: last }, zone);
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
    const figure = sizeOf(card, spot).w / 2, reach = Math.min(hall.w / 2, Math.max((spot.spread + 1.13) * spot.r, hall.phone ? Math.min(figure + 1, hall.w / 2 - Math.abs(spot.x - hall.w / 2) + 5) : 0));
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
    const x = hall.mid - way * (wide / 2 + (hall.phone ? 14 : 50)), low = hall.bench - (hall.phone ? 24 : 44);
    out.set(source, grown > 1.12 ? { x: way > 0 ? Math.max(x, from.x) : Math.min(x, from.x), y: from.y + (low - from.y) * 0.8, grown } : { x: from.x, y: from.y, grown });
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
