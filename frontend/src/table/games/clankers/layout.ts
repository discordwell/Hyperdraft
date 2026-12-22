/**
 * Where everything stands in the hall, in the hall's own units: from its middle outwards (`d`), down to the feet (`y`).
 * Pure sums over how many there are, so that a robot keeps its place as long as nobody comes or goes.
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
  /** The radius of its two numbers. */
  r: number;
  /** How far each of the two stands from its middle, in radii. */
  spread: number;
  row: number;
  /** Others stand before it: what its parts are worth is told when one points at it. */
  behind?: boolean;
}

const ROWS: Record<number, readonly (readonly [y: number, h: number])[]> = {
  1: [[640, 320]],
  2: [[452, 212], [692, 300]],
  3: [[408, 168], [540, 204], [694, 250]],
  4: [[388, 128], [484, 146], [584, 165], [695, 188]],
  5: [[380, 106], [454, 116], [530, 126], [610, 138], [696, 152]],
};
/** For one, two and three robots, the ground is set by eye. */
const FEW: Record<number, readonly (readonly [d: number, y: number, h: number])[]> = {
  1: [[340, 688, 330]],
  2: [[592, 548, 262], [318, 692, 322]],
  3: [[150, 412, 205], [596, 545, 258], [330, 694, 318]],
};

/** How many stand in each row, the back one first: never fewer in front than... than the back can hold. */
function split(n: number, rows: number): number[] {
  const each = Math.floor(n / rows), more = n % rows;
  return Array.from({ length: rows }, (_, i) => each + (i < more ? 1 : 0));
}

const signsWide = (spread: number) => 2 * (spread + 1.13);

/** The ground for `n` robots of one side, from `lo` to `hi` out of the middle, the back row first; `below` a row at the wall. */
export function ground(hall: Hall, who: Who, n: number, lo: number, hi: number, below = false): Spot[] {
  if (n === 0) return [];
  if (hall.phone) return groundOfPhone(hall, who, n, lo, hi);
  const roomy = lo < 130 && hi > 800 * hall.k;
  if (n <= 3 && roomy) {
    return FEW[n].map(([d, y, h], row) => ({ x: across(hall, who, d * hall.k), y, h, r: 9 + h * 0.073, spread: 1.95, row }));
  }
  let best: { rows: number; r: number } = { rows: 1, r: 0 };
  for (let rows = 1; rows <= 5; rows++) {
    const cell = (hi - lo) / Math.ceil(n / rows);
    const r = Math.min(9 + ROWS[rows][0][1] * 0.073, cell / signsWide(cell < 150 ? 1.25 : 1.8));
    if (r > best.r + (rows > 2 ? 0.4 : -4)) best = { rows, r };
  }
  const out: Spot[] = [];
  split(n, best.rows).forEach((cols, row) => {
    const [y0, tall] = ROWS[best.rows][row], y = below ? 700 - (700 - y0) * (best.rows > 1 ? 0.72 : 1) : y0;
    const end = y - tall < 330 ? Math.min(hi, lo + Math.max(180, 640 * hall.k - lo)) : hi; // the back row ends where the core stands
    const cell = (end - lo) / cols;
    const h = Math.min(tall, cell * 1.35);
    const spread = cell < 150 ? 1.25 : 1.85;
    for (let i = 0; i < cols; i++) out.push({ x: across(hall, who, lo + cell * (i + 0.5)), y, h, r: Math.min(9 + h * 0.073, cell / signsWide(spread)), spread, row, behind: row < best.rows - 1 });
  });
  return out;
}

function groundOfPhone(hall: Hall, who: Who, n: number, lo: number, hi: number): Spot[] {
  const top = hall.wall + 92, low = hall.bench - 16;
  const most = Math.max(3, Math.floor((low - top) / 52) + 1);
  const cols = n <= 4 ? 1 : Math.max(2, Math.ceil(n / most));
  const rows = Math.ceil(n / cols);
  const cell = (hi - lo) / cols;
  const gap = rows > 1 ? (low - top) / (rows - 1) : 0;
  const spread = cols === 1 ? 1.7 : cell < 60 ? 1.12 : 1.35;
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols);
    const left = Math.min(cols, n - row * cols);
    const y = rows === 1 ? (top + low) / 2 + 60 : top + gap * row;
    const h = Math.min(cols === 1 ? 132 : 104, cell * 1.4, rows === 1 ? 132 : gap * (cols === 1 ? 1.02 : 1.3));
    const nudge = cols === 1 && n > 1 ? (row % 2 ? -16 : 14) : cols === 2 && row % 2 ? -6 : 0;
    const at = lo + ((hi - lo) / left) * ((i % cols) + 0.5) + nudge;
    return { x: across(hall, who, at), y, h, r: Math.min(8 + h * 0.068, cell / signsWide(spread)), spread, row, behind: cols > 1 && row < rows - 1 };
  });
}

/** Two that fight stand face to face over the yellow line, each pair in a place of its own. */
function duels(hall: Hall, attack: Attack): { spots: Map<string, Spot>; out: number } {
  const n = attack.lanes.length, spots = new Map<string, Spot>();
  if (hall.phone) {
    const top = hall.wall + 96, low = hall.bench - 16;
    const half = 104, gap = n > 1 ? (low - top) / (n - 1) : 0, h = Math.min(120, n === 1 ? 120 : gap * 1.05);
    const spread = 1.35, r = Math.min(8 + h * 0.068, (half - 4) / signsWide(spread)), side = attack.by === 'you' ? 1 : -1;
    attack.lanes.forEach((lane, row) => {
      const y = n === 1 ? (top + low) / 2 + 50 : top + gap * row;
      spots.set(lane.attacker, { x: hall.mid + (side * half) / 2, y, h, r, spread, row });
      if (lane.blocker) spots.set(lane.blocker, { x: hall.mid - (side * half) / 2, y, h, r, spread, row });
    });
    return { spots, out: half };
  }
  const cols = Math.ceil(n / 3), rows = Math.ceil(n / cols);
  const wide = [0, 470, 380, 300, 250, 210][Math.min(5, cols)] * hall.k;
  attack.lanes.forEach((lane, i) => {
    const col = Math.floor(i / rows), row = i % rows, c = hall.mid + (col - (cols - 1) / 2) * wide * (attack.by === 'you' ? 1 : -1);
    const [y, tall] = rows === 1 ? [660, 290] : ROWS[rows][row], gap = rows > 1 ? (ROWS[rows][rows - 1][0] - ROWS[rows][0][0]) / (rows - 1) : 400;
    const h = Math.min(tall, wide * 0.62, gap * 1.32), spread = wide < 330 ? 1.2 : 1.6, r = Math.min(9 + h * 0.073, (wide / 2 - 6) / signsWide(spread));
    const side = attack.by === 'you' ? 1 : -1;
    spots.set(lane.attacker, { x: c + side * wide * 0.26, y, h, r, spread, row });
    if (lane.blocker) spots.set(lane.blocker, { x: c - side * wide * 0.26, y, h, r, spread, row });
  });
  return { spots, out: (cols * wide) / 2 };
}

const bulk = (card: Card | undefined): number => (card ? (card.mounts ?? 0) * 10 + bodyOf(card).k : 0);

/** So many that attack stand together on their own ground instead of each in a lane. */
export const inPack = (hall: Hall, attack: Attack): boolean => attack.lanes.length > (hall.phone ? 5 : 3);

/** A crowd attacks: whoever is stopped steps out of it to the line, face to face; those that stay at home wait at the wall. */
function pack(hall: Hall, board: Clankers, attack: Attack, home: readonly string[]): { spots: Map<string, Spot>; out: number } {
  const { by } = attack, spots = new Map<string, Spot>(), stopped = attack.lanes.filter((l) => l.blocker);
  const size = (id: string) => bulk(board.cards[id]);
  atWall(hall, by, home.length).forEach((spot, i) => spots.set(home[i], spot));
  if (hall.phone) { // the stopped ones have the places along the line, and whoever stops them stands just across it
    const free = attack.lanes.filter((l) => !l.blocker), rows = Math.ceil(attack.lanes.length / 2);
    const order: (typeof attack.lanes[number] | undefined)[] = Array(rows * 2).fill(undefined);
    [...stopped, ...free].forEach((lane, i) => { order[i < rows ? i * 2 : (i - rows) * 2 + 1] = lane; });
    const ground = groundOfPhone(hall, by, rows * 2, 6, 190);
    order.forEach((lane, i) => {
      if (!lane) return;
      const spot = ground[i];
      spots.set(lane.attacker, spot);
      if (lane.blocker) spots.set(lane.blocker, { ...spot, x: across(hall, other(by), i % 2 ? 60 : 50), y: spot.y + (i % 2 ? 24 : 0) });
    });
    return { spots, out: stopped.length ? 98 : 12 };
  }
  const pairs = stopped.length ? duels(hall, { ...attack, lanes: stopped }) : null;
  pairs?.spots.forEach((spot, id) => spots.set(id, spot));
  const free = attack.lanes.filter((l) => !l.blocker).map((l, i) => ({ id: l.attacker, i, size: size(l.attacker) })).sort((a, b) => a.size - b.size || a.i - b.i);
  const places = ground(hall, by, free.length, pairs ? pairs.out + 8 : 44, 846 * hall.k, home.length > 0);
  free.forEach(({ id }, i) => spots.set(id, places[i]));
  return { spots, out: pairs?.out ?? 100 };
}

/** Everyone's place. Whoever is built big stands in front; those that came first stand further out. */
export function placesOf(hall: Hall, board: Clankers, zone: (who: Who) => readonly string[]): Map<string, Spot> {
  const out = new Map<string, Spot>();
  const { attack } = board, sent = new Set(attack?.lanes.map((l) => l.attacker));
  const fight = attack ? (inPack(hall, attack) ? pack(hall, board, attack, zone(attack.by).filter((id) => !sent.has(id))) : duels(hall, attack)) : null;
  fight?.spots.forEach((spot, id) => out.set(id, spot));
  for (const who of ['you', 'foe'] as const) {
    const all = zone(who), rest = all.filter((id) => !out.has(id)).map((id, i) => ({ id, i, size: bulk(board.cards[id]) }));
    rest.sort((a, b) => a.size - b.size || a.i - b.i);
    const lo = hall.phone ? (fight ? fight.out + 2 : board.yard.length ? 30 : 12) : (fight ? Math.max(120, fight.out + 6) : 96) * (fight ? 1 : hall.k);
    const hi = hall.phone ? 190 : 846 * hall.k;
    const spots = ground(hall, who, rest.length, Math.min(lo, hi - 170), hi);
    rest.forEach(({ id }, i) => out.set(id, spots[i]));
  }
  for (const [id, spot] of out) { // the outermost keep their feet inside the hall
    const card = board.cards[id], half = card ? sizeOf(card, spot).w / 2 : 0;
    out.set(id, { ...spot, x: Math.max(Math.min(half, hall.mid * 0.4), Math.min(hall.w - Math.min(half, hall.mid * 0.4), spot.x)) });
  }
  return out;
}

/** Those that stay at home while the others attack wait small along the wall. */
function atWall(hall: Hall, who: Who, n: number): Spot[] {
  const { phone } = hall, lo = phone ? 6 : 130, hi = phone ? 128 : 590 * hall.k;
  const rows = n > (phone ? 3 : 7) ? 2 : 1, cols = Math.ceil(n / rows), cell = Math.min(phone ? 56 : 116, (hi - lo) / Math.max(1, cols));
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols), h = Math.min(phone ? 56 : 104, cell * 1.3);
    return { x: across(hall, who, lo + cell * ((i % cols) + 0.5)), y: hall.wall + (phone ? 6 : 84) + (row - rows + 1) * (phone ? 34 : 60), h, r: Math.min(phone ? 8.6 : 15.5, cell / signsWide(1.1)), spread: 1.1, row: -2 + row };
  });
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
export function sizeOf(card: Card, spot: Spot): { w: number; h: number } {
  const cut = cutOf(card), k = bodyOf(card).k;
  if (!cut) return { w: spot.h * 0.8, h: spot.h * 0.8 };
  let h = spot.h * k, w = (h * cut.w) / cut.h;
  const most = spot.h * 1.3;
  if (w > most) [w, h] = [most, (most * cut.h) / cut.w];
  return { w, h };
}

/** Whose workshop an attack goes for. */
export const struck = (attack: Attack): Who => other(attack.by);
