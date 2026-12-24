/**
 * Where everything of the room stands, in the pixels of the board. Drawn for 1728 by 894 (a desk) and 390 by 800 (a
 * phone) and scaled from there; what a longer or wider window has over goes to the floor and the walls. No page here:
 * plain numbers, so that the painter in its worker and the page go by the same ones.
 */
import type { PoseName } from './paint/poses';
import type { PlaceName, Who } from './types';

/** The board in this window, under the frame's strip. */
export const windowBox = () => ({ w: window.innerWidth, h: window.innerHeight - (window.innerWidth < 700 ? 44 : 40) });

export type Dot = [number, number];
export interface Area { x: number; y: number; w: number; h: number }
/** Someone's three places. `base` lines are where feet stand. */
export interface HouseAt {
  couch: { x: number; y: number; w: number };
  /** The sunlight on the floor: far left, far right, near right, near left. */
  beam: [Dot, Dot, Dot, Dot];
  bowl: { x: number; y: number; w: number };
  /** The head of the house: feet, and how large. */
  head: { x: number; y: number; u: number };
  shelf: { x: number; y: number; w: number };
  score: { x: number; y: number; h: number };
  /** The bow, when the next cat is better (its middle): no ticket at the number lies over it. */
  next: Dot;
  rule: Area;
  /** How far down the sunbeam the first row of cats lies: what is over it is behind something. */
  beamFrom: number;
  /** Where each place's number stands (its middle), and how high it is. The sunbeam's never on a cat that lies there: yours on the window sill, on a phone beside the light, theirs where the wall ends. */
  signs: Record<PlaceName, { x: number; y: number }>;
  sign: number;
  /** What to touch when a place is meant. */
  touch: Record<PlaceName, Area>;
  /** How large a cat lies here when there are few. */
  u: number;
}
export interface Layout {
  phone: boolean;
  W: number;
  H: number;
  /** Pixels to a unit of the drawing. */
  s: number;
  /** How thick things are painted: 1 on the desk's drawing, half on the phone's. */
  k: number;
  paper: number;
  floor: number;
  skirt: number;
  vx: number;
  vy: number;
  win: Area;
  sill: Area;
  opp: Area & { floor: number };
  hedge: { y: number; h: number };
  curtains: Area[];
  plant: [number, number, number] | null;
  you: HouseAt;
  foe: HouseAt;
  lap: { y: number; amp: number; mid: number; len: number; folds: [number, number, number][]; stitch: Dot };
  hand: Area & { base: number; u: number; step: number };
  /** Their hand, behind the hedge. */
  ears: { x: number; y: number; w: number; u: number };
  /** The two cats on the sill: theirs and yours. */
  stand: Record<Who, { x: number; y: number }>;
  standU: number;
  /** What the trick is about, between them. */
  stake: Area;
  /** Where the signs of the two stand, under each on the sill (their middle), how high and how wide they may be; `hand`: how high under a cat of the hand. */
  marks: Record<Who, { x: number; y: number }> & { high: number; wide: number; hand: number };
  /** Who of theirs may answer you, while nobody of theirs sits on the sill; and who may lie under the blanket. */
  rivals: Record<'open' | 'covered', Area>;
  tag: number;
  basket: { x: number; y: number; w: number };
  tools: Area;
  /** The end of a match (last-count.ts): the heads of the houses on the sill (their feet), how large they are, and how high the plate is that each has before it; beside them, on the lawn, stands who won. */
  tally: Record<Who, { x: number; y: number }> & { u: number; plate: number; words: Area };
}

const scaled = (v: unknown, s: number, key = ''): unknown =>
  typeof v === 'number' ? (['u', 'standU', 'k', 'paper', 'beamFrom'].includes(key) ? v : v * s)
    : Array.isArray(v) ? v.map((x) => scaled(x, s, key))
      : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, scaled(x, s, k)]))
        : v;

/** No sign of the rules is smaller than this, in pixels of the page. */
export const LEAST = 24;

export function layoutOf(width: number, height: number): Layout {
  const phone = width < 700;
  const s = phone ? width / 390 : Math.min(width / 1728, height / 894);
  const plain = phone ? small(height / s) : large(width / s, height / s);
  const at = scaled(plain, s) as Omit<Layout, 's'>, { high, hand } = at.marks;
  return { ...at, marks: { ...at.marks, high: Math.max(LEAST, high), hand: Math.max(LEAST, hand) }, s }; // a phone on its side makes everything else small
}

function large(W: number, H: number): Omit<Layout, 's'> {
  const x0 = (W - 1728) / 2, more = H - 894, floor = 470 + more * 0.45, lap = 706 + more;
  const X = (x: number) => x + x0;
  return {
    phone: false, W, H, k: 1, paper: 1, floor, skirt: 24, vx: X(640), vy: 150,
    win: { x: X(118), y: 24, w: 1030, h: 392 + more * 0.45 },
    sill: { x: X(92), y: 412 + more * 0.45, w: 1082, h: 26 },
    opp: { x: X(196), y: 30, w: 874, h: 262, floor: 150 },
    hedge: { y: 290, h: 40 },
    curtains: [{ x: X(62), y: 6, w: 84, h: 438 + more * 0.45 }, { x: X(1120), y: 6, w: 84, h: 438 + more * 0.45 }],
    plant: [X(1700), floor + 34, 0.94],
    you: {
      couch: { x: X(1196), y: 688 + more * 0.8, w: 506 },
      beam: [[X(478), floor], [X(860), floor], [X(1130), 700 + more * 0.8], [X(560), 700 + more * 0.8]],
      beamFrom: 0.36,
      bowl: { x: X(236), y: 640 + more * 0.7, w: 176 },
      head: { x: X(1322), y: 232 + more * 0.3, u: 1.32 },
      shelf: { x: X(1322), y: 232 + more * 0.3, w: 226 },
      score: { x: X(1508), y: 176 + more * 0.3, h: 104 },
      next: [X(1435), 124 + more * 0.3],
      rule: { x: X(1452), y: 262 + more * 0.3, w: 236, h: 84 },
      signs: { couch: { x: X(1449), y: 652 + more * 0.8 }, sunbeam: { x: X(500), y: 440 + more * 0.45 }, bowl: { x: X(236), y: 616 + more * 0.7 } },
      sign: 44,
      touch: {
        couch: { x: X(1180), y: 424 + more * 0.7, w: 536, h: 274 + more * 0.1 },
        sunbeam: { x: X(470), y: floor + 4, w: 690, h: 226 + more * 0.35 },
        bowl: { x: X(8), y: floor + 4, w: 452, h: 226 + more * 0.35 },
      },
      u: 1.16,
    },
    foe: {
      couch: { x: X(210), y: 250, w: 306 },
      beam: [[X(556), 150], [X(716), 150], [X(800), 266], [X(552), 266]],
      beamFrom: 0.36,
      bowl: { x: X(938), y: 232, w: 104 },
      head: { x: X(572), y: 104, u: 0.62 },
      shelf: { x: X(572), y: 104, w: 108 },
      score: { x: X(664), y: 78, h: 56 },
      next: [X(664), 123],
      rule: { x: X(812), y: 42, w: 236, h: 60 },
      signs: { couch: { x: X(363), y: 236 }, sunbeam: { x: X(774), y: 147 }, bowl: { x: X(938), y: 216 } },
      sign: 32,
      touch: {
        couch: { x: X(206), y: 98, w: 304, h: 160 },
        sunbeam: { x: X(526), y: 146, w: 288, h: 128 },
        bowl: { x: X(816), y: 146, w: 248, h: 128 },
      },
      u: 0.6,
    },
    lap: { y: lap, amp: 20, mid: X(864), len: 420, folds: [[X(290), 90, 0.3], [X(1390), 110, 0.3], [X(820), 60, 0.14]], stitch: [10.8, 8.4] },
    hand: { x: X(250), y: lap - 6, w: 1110, h: H - lap + 6, base: H - 66, u: 1.3, step: 208 },
    ears: { x: X(633), y: 298, w: 700, u: 0.56 },
    stand: { foe: { x: X(262), y: 428 + more * 0.45 }, you: { x: X(1004), y: 428 + more * 0.45 } },
    standU: 1.42,
    stake: { x: X(538), y: 304 + more * 0.3, w: 190, h: 118 },
    marks: { foe: { x: X(262), y: 466 + more * 0.45 }, you: { x: X(1004), y: 466 + more * 0.45 }, high: 46, wide: 190, hand: 46 },
    rivals: { open: { x: X(158), y: 290 + more * 0.45, w: 366, h: 126 }, covered: { x: X(368), y: 290 + more * 0.45, w: 196, h: 126 } },
    tag: 25,
    basket: { x: X(118), y: H - 18, w: 158 },
    tools: { x: X(1388), y: H - 138, w: 316, h: 126 },
    tally: { foe: { x: X(776), y: 424 + more * 0.45 }, you: { x: X(980), y: 424 + more * 0.45 }, u: 1.95, plate: 74, words: { x: X(152), y: 310, w: 510, h: 102 + more * 0.45 } },
  };
}

function small(H: number): Omit<Layout, 's'> {
  const W = 390, more = H - 800, top = Math.min(0, more) * 0.3, room = more - top; // a short phone takes from the garden first
  const headU = Math.min(0.62, (90 + room * 0.3) / 114);
  const sill = 262 + top, floor = 352 + top + room * 0.2, lap = 598 + more;
  return {
    phone: true, W, H, k: 0.5, paper: 0.52, floor, skirt: 11, vx: 190, vy: 150 + top,
    win: { x: 10, y: 4, w: 370, h: sill - 8 },
    sill: { x: 2, y: sill - 6, w: 386, h: 15 },
    opp: { x: 22, y: 7, w: 346, h: 139, floor: 78 },
    hedge: { y: 144, h: 22 },
    curtains: [{ x: 0, y: 0, w: 17, h: sill + 10 }, { x: 373, y: 0, w: 17, h: sill + 10 }],
    plant: null,
    you: {
      couch: { x: 152, y: 452 + top + room * 0.5, w: 232 },
      beam: [[134, floor], [262, floor], [384, 590 + more], [196, 590 + more]],
      beamFrom: 0.56,
      bowl: { x: 92, y: 552 + top + room * 0.8, w: 84 },
      head: { x: 40, y: 396 + top + room * 0.3, u: headU }, // on a short phone smaller: its ears stay clear of the signs under their cat (`marks`)
      shelf: { x: 40, y: 396 + top + room * 0.3, w: 70 },
      score: { x: 109, y: 372 + top + room * 0.3, h: 42 },
      next: [80, 351 + top + room * 0.3],
      rule: { x: 6, y: 404 + top + room * 0.3, w: 140, h: 40 },
      signs: { couch: { x: 268, y: 441 + top + room * 0.5 }, sunbeam: { x: 371, y: 467 + top + room * 0.5 + Math.min(0, more) * 0.17 }, bowl: { x: 92, y: 541 + top + room * 0.8 } },
      sign: 25,
      touch: {
        couch: { x: 148, y: 326 + top + room * 0.4, w: 240, h: 132 },
        sunbeam: { x: 158, y: 460 + top + room * 0.5, w: 230, h: 136 + room * 0.4 },
        bowl: { x: 0, y: 460 + top + room * 0.5, w: 156, h: 136 + room * 0.4 },
      },
      u: 0.66,
    },
    foe: {
      couch: { x: 28, y: 134, w: 126 },
      beam: [[166, 78], [222, 78], [262, 142], [164, 142]],
      beamFrom: 0.36,
      bowl: { x: 316, y: 123, w: 56 },
      head: { x: 166, y: 54, u: 0.42 },
      shelf: { x: 166, y: 54, w: 50 },
      score: { x: 208, y: 38, h: 33 },
      next: [126, 38],
      rule: { x: 266, y: 14, w: 99, h: 42 },
      signs: { couch: { x: 91 + Math.min(32, -top * 0.7), y: 127 }, sunbeam: { x: 251, y: 72 }, bowl: { x: 316, y: 115 } },
      sign: 19,
      touch: {
        couch: { x: 24, y: 62, w: 132, h: 82 },
        sunbeam: { x: 158, y: 76, w: 104, h: 68 },
        bowl: { x: 264, y: 76, w: 104, h: 68 },
      },
      u: 0.36,
    },
    lap: { y: lap, amp: 6, mid: 195, len: 62, folds: [[96, 40, 0.3], [300, 44, 0.3]], stitch: [6.2, 5] },
    hand: { x: 0, y: lap - 4, w: 390, h: 148, base: lap + 96, u: 0.84, step: 78 },
    ears: { x: 195, y: 162, w: 210, u: 0.36 },
    stand: { foe: { x: 58, y: sill }, you: { x: 330, y: sill } },
    standU: 0.92,
    stake: { x: 112, y: 172 + top * 0.6, w: 166, h: 86 + top * 0.4 },
    marks: { foe: { x: 60, y: sill + 27 }, you: { x: 330, y: sill + 27 }, high: 32, wide: 112, hand: 30 },
    rivals: { open: { x: 16, y: sill - 98, w: 122, h: 92 }, covered: { x: 4, y: sill + 12, w: 188, h: Math.min(48, 122 + room * 0.3 - 114 * headU) } }, // over the ears of your head of the house
    tag: 15,
    basket: { x: 44, y: H - 8, w: 68 },
    tools: { x: 92, y: H - 52, w: 292, h: 46 },
    tally: { foe: { x: 231, y: sill - 1 }, you: { x: 321, y: sill - 1 }, u: 1.02, plate: 38, words: { x: 18, y: 160, w: 160, h: sill - 166 } },
  };
}

/** Where two cats fight: in the middle of the garden, near each other and as much larger as it has room for. */
export interface Ring { mid: number; y: number; half: number; grow: number }
export function ringOf({ phone, stand: { you, foe }, standU, s }: Pick<Layout, 'phone' | 'stand' | 'standU' | 's'>): Ring {
  const grow = phone ? 1.36 : 1.65;
  return { mid: (you.x + foe.x) / 2, y: you.y, half: (phone ? 68 : 100) * standU * s * grow, grow };
}

export const edgeAt = (lap: Layout['lap'], x: number) => lap.y + lap.amp * Math.cos((x - lap.mid) / lap.len);

/** One cat's place in a house: where its feet are, how large, which way, how it lies. */
export interface Seat { x: number; y: number; u: number; flip: boolean; pose: PoseName }

const LYING: Record<PlaceName, PoseName[]> = {
  couch: ['loaf', 'curl', 'sprawl', 'sit'],
  sunbeam: ['belly', 'stretch', 'curl', 'sprawl', 'loaf'],
  bowl: ['eat'],
};
const sum = (id: string) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
const mixed = (a: number, b: number, t: number) => a + (b - a) * t;

/** How a cat lies at a place where `i` came before it. */
export const poseAt = (key: string, place: PlaceName, i: number): PoseName => LYING[place][(sum(key) + (place === 'couch' ? i : 0)) % LYING[place].length];

/** Where `ids` lie at a place of a house, the first who came first. `sick`: they lie on their backs round the bowl. */
export function seats(at: HouseAt, place: PlaceName, ids: string[], keys: (id: string) => string, sick = false): Seat[] {
  const n = ids.length, pose = (id: string, i: number) => poseAt(keys(id), place, i);
  if (place === 'couch') {
    const { x, y, w } = at.couch, q = w / 506;
    const front = n <= 4 ? n : Math.ceil(n / 2), wide = 372 * q;
    return ids.map((id, i) => {
      const back = i >= front, row = back ? n - front : front, j = back ? i - front : i;
      const u = at.u * (back ? 0.78 : row <= 3 ? 1 : Math.max(0.62, 3.4 / row));
      const step = wide / Math.max(row, 2);
      return {
        x: x + w / 2 + (j - (row - 1) / 2) * step, y: back ? y - 226 * q : y - 92 * q, u,
        flip: j % 2 === 1, pose: back ? (j % 2 ? 'loaf' : 'curl') : pose(id, i),
      };
    });
  }
  if (place === 'sunbeam') {
    const [a, b, c, d] = at.beam;
    const rows = n <= 2 ? 1 : n <= 6 ? 2 : n <= 12 ? 3 : 4, per = Math.ceil(n / rows);
    const u = at.u * [1, 0.98, 0.9, 0.74, 0.6][rows] * (per > 3 ? 3 / per : 1);
    return ids.map((id, i) => {
      const r = Math.floor(i / per), row = Math.min(per, n - r * per), j = i - r * per;
      const t = rows === 1 ? 0.76 : mixed(at.beamFrom, 0.97, r / (rows - 1));
      const left = mixed(a[0], d[0], t), right = mixed(b[0], c[0], t), y = mixed(a[1], c[1], t), w = right - left;
      const spread = Math.min(1, 0.34 * row);
      return { x: left + w / 2 + (j - (row - 1) / 2) * ((w * spread) / Math.max(1, row - 0.35)) + (r % 2 ? w * 0.05 : 0), y, u, flip: j % 2 === 1, pose: pose(id, i) };
    });
  }
  const { x, y, w } = at.bowl, u = at.u * (n <= 4 ? 0.86 : n <= 7 ? 0.74 : 0.6);
  // The two before it lie beside the row that says how full it is, not under it.
  const ring: [number, number, PoseName][] = [
    [-0.86, 0.12, 'eat'], [0.86, 0.12, 'eat'], [-0.42, -0.3, 'eatfront'], [0.42, -0.3, 'eatfront'],
    [-0.5, 0.46, 'eat'], [0.54, 0.48, 'eat'], [-1.15, -0.22, 'eat'], [1.15, -0.22, 'eat'],
    [0, -0.36, 'eatfront'], [-1.08, 0.42, 'loaf'], [1.08, 0.42, 'loaf'],
  ];
  return ids.map((id, i) => {
    const [dx, dy, p] = ring[i % ring.length], flip = dx < 0 /* its head is at the bowl: painted, it looks to the left */, out = 1 + Math.floor(i / ring.length) * 0.3;
    return { x: x + dx * w * out, y: y + dy * w * 0.62, u, flip, pose: sick ? (['belly', 'sprawl', 'curl'] as const)[(sum(keys(id)) + i) % 3] : p };
  });
}
