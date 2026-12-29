/**
 * Where everything stands. The court is seen by one eye from above; what stands on it is a block with a place, a size and
 * a height, and `project` says where each of its corners is on the page. The floor's picture was painted by the same eye
 * (`eye.json`, `scripts/yugioh/court.mjs`), so what is drawn here stands on it.
 */
import eye from './eye.json';
import type { Side } from './types';

export type Point = [number, number];

/** A block: the middle of its foot, how wide, high and deep it is, in units of the court. */
export interface Block {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
}

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

const SI = Math.sin((eye.tilt * Math.PI) / 180);
const CO = Math.cos((eye.tilt * Math.PI) / 180);
const FAR = eye.far;
const SLOTS = 5;
/** The column of each slot: the engine fills them in order, the court from its middle. */
const FROM_MIDDLE = [2, 1, 3, 0, 4];
export interface Court {
  phone: boolean;
  /** A phone on its side: laid out like a desk, and touched with a finger. */
  short: boolean;
  W: number;
  H: number;
  /** Pixels in a unit, in the middle of the court. */
  s: number;
  project: (x: number, y: number, z: number) => Point;
  /** The floor's `z` at this height of the page, and its `x` at this place across, there. */
  zAt: (py: number) => number;
  xAt: (px: number, z: number) => number;
  floor: Rect & { name: keyof typeof eye.floors };
  /** Where a monster stands: its slot, how many stand there, and how. */
  monster: (side: Side, slot: number, row: readonly (string | null)[], stands: 'atk' | 'def' | 'set', atk: number) => Block;
  back: (side: Side, slot: number, row: readonly (string | null)[], live: boolean) => Block;
  /** The hollows of a row. */
  pits: (side: Side, row: 'monsters' | 'backs', cards: readonly (string | null)[]) => Block[];
  /** Where each life stands now, and where it is at home, over whoever is hewn into the floor there: struck at, one of them comes out into the middle (stage.ts). */
  life: Record<Side, Block>;
  lair: Record<Side, Block>;
  staged?: Side;
  /** Where the leader of each deck is hewn into the floor, behind that life; null where there is no room. */
  relief: Record<Side, Block> | null;
  deck: Record<Side, Rect>;
  grave: Record<Side, Rect>;
  gone: Record<Side, Rect>;
  hand: Rect;
  card: Point;
  theirs: Rect;
  controls: Rect;
}

function eyeAt(cx: number, cy: number, s: number) {
  const project = (x: number, y: number, z: number): Point => {
    const far = FAR - z * CO - y * SI;
    return [cx + (s * FAR * x) / far, cy - (s * FAR * (y * CO - z * SI)) / far];
  };
  const zAt = (py: number) => {
    const v = (py - cy) / s;
    return (v * FAR) / (FAR * SI + v * CO);
  };
  const xAt = (px: number, z: number) => ((px - cx) / s) * ((FAR - z * CO) / FAR);
  return { project, zAt, xAt };
}

/** A block as high as it is strong. */
const height = (stands: string, atk: number) => (stands === 'atk' ? 26 + Math.min(4000, atk) * 0.024 : stands === 'def' ? 30 : 20);

type Laid = Omit<Court, 'lair'>;

/** The hand on a phone held sideways, px. */
const HAND = { w: 432, h: 64 };
function desk(W: number, H: number): Laid {
  const s = Math.min(W / 1728, H / 894), spare = H - 894 * s, cx = W / 2, cy = 376 * s + spare * 0.42;
  const { project, zAt, xAt } = eyeAt(cx, cy, s);
  const pitch = 238, col = (slot: number) => (FROM_MIDDLE[slot] - (SLOTS - 1) / 2) * pitch;
  const ROW = { foe: -255, you: 229 }, BACK = { foe: -92, you: 62 };
  const px = (x: number, y: number, w: number, h: number, low = false): Rect => ({ left: cx + (x - 864) * s, top: low ? H - (894 - y) * s : cy + (y - 396) * s, width: w * s, height: h * s });
  const painted = (x: number, y: number, w: number, d: number): Block => {
    const z = zAt(cy + (y - 396) * s);
    return { x: xAt(cx + (x - 864) * s, z), y: 0, z, w, h: 0, d };
  };
  // Held sideways there is floor to spare on both sides: the lives stand out there, clear of whoever stands in the last hollow (29 December 2026: on their last digit).
  const out = H < 440 ? (cx / s - 864) * 0.82 : 0;
  return {
    phone: false, short: H < 440, W, H, s, project, zAt, xAt,
    floor: { name: 'court', ...floorAt('court', cx, cy, s) },
    monster: (side, slot, _row, stands, atk) => ({ x: col(slot), y: 0, z: ROW[side], w: stands === 'atk' ? 186 : 220, d: stands === 'atk' ? 198 : 152, h: height(stands, atk) }),
    back: (side, slot, _row, live) => ({ x: col(slot), y: live ? -6 : 0, z: BACK[side], w: 150, d: 106, h: live ? 12 : 22 }),
    pits: (side, row) => Array.from({ length: SLOTS }, (_, i) => (row === 'monsters'
      ? { x: col(i), y: 0, z: ROW[side], w: 200, h: 0, d: 204 } : { x: col(i), y: 0, z: BACK[side], w: 156, h: 0, d: 112 })),
    life: { foe: painted(144 - out, 166, 262, 116), you: painted(122 - out, 590, 220, 112) },
    relief: { foe: painted(286, 232, 560, 560), you: painted(290, 700, 620, 640) },
    deck: { foe: px(1484, 124, 92, 104), you: px(1478, 446, 98, 112) },
    grave: { foe: px(1598, 124, 92, 104), you: px(1600, 446, 98, 112) },
    gone: { foe: px(1598, 254, 62, 60), you: px(1600, 584, 66, 64) },
    // On a phone on its side the hand lies between the life and the buttons, every card whole and wide enough for its name (`Board` makes them wider where they are few).
    hand: H < 440 ? { left: cx + 474 * s - 8 - HAND.w, top: H - HAND.h - 5, width: HAND.w, height: HAND.h + 5 } : px(330, 712, 990, 182, true), card: H < 440 ? [74, HAND.h] : [130 * s, 172 * s],
    theirs: { left: cx + 588 * s, top: 6 * s, width: 262 * s, height: 60 * s },
    controls: px(1338, 726, 372, 150, true),
  };
}

function phone(W: number, H: number): Laid {
  const s = W / 706, f = Math.min(1.16, Math.max(0.72, (H - 40) / 760)), u = W / 390;
  // from the top: their line, their monsters, their backs, the channel, mine, my line, my hand
  const top = 60 * u, mon = 122 * f, back = 54 * f, gap = 9;
  const y1 = top + gap, y2 = y1 + mon + gap, y3 = y2 + back + 14, cy = y3 + 7 * s;
  const y4 = y3 + 12, y5 = y4 + back + gap, y6 = y5 + mon + 6 * f + gap, line = 62 * u;
  const { project, zAt, xAt } = eyeAt(W / 2, cy, s);
  const lane = (from: number, to: number) => {
    const a = zAt(from), b = zAt(to);
    return { z: (a + b) / 2, d: b - a };
  };
  const ROW = { foe: lane(y1, y1 + mon), you: lane(y5, y5 + mon + 6 * f) }, BACK = { foe: lane(y2, y2 + back), you: lane(y4, y4 + back) };
  const order = (row: readonly (string | null)[], slot: number) => {
    const taken = row.flatMap((id, i) => (id === null && i !== slot ? [] : [i])), n = Math.max(3, taken.length);
    return { at: taken.indexOf(slot) + (n - taken.length) / 2, n };
  };
  const cell = (n: number, at: number, z: number) => {
    // The near edge of a slab is wider than its middle: the outer two must not reach over the side of the screen.
    const side = n > 3 ? 6 : 0, wide = (W - 2 * side) / n, left = xAt(side + wide * at + 3, z), right = xAt(side + wide * (at + 1) - 3, z);
    return { x: (left + right) / 2, w: right - left };
  };
  const box = (left: number, y: number, width: number, h: number): Rect => ({ left, top: y, width, height: h });
  const card = Math.min(132, (H - y6 - line - 8) / 1.34);
  const painted = (px: number, py: number, w: number, d: number): Block => {
    const z = zAt(py);
    return { x: xAt(px, z), y: 0, z, w: w / s, h: 0, d: d / s };
  };
  return {
    phone: true, short: false, W, H, s, project, zAt, xAt,
    floor: { name: 'court-phone', ...floorAt('court-phone', W / 2, cy, s) },
    monster: (side, slot, row, stands, atk) => {
      const { z, d } = ROW[side], { at, n } = order(row, slot), { x, w } = cell(n, at, z), low = stands !== 'atk', h = height(stands, atk);
      // However high it is, its top ends below the line above it (their life): what is over is taken off its depth.
      const over = low ? 0 : Math.max(0, h * CO - 9 / s) / SI;
      return { x, y: 0, z: z + over / 2, w: low ? w * 0.95 : w * 0.87, d: low ? d * 0.74 : d - over, h };
    },
    back: (side, slot, row, live) => {
      const { z, d } = BACK[side], { at, n } = order(row, slot), { x, w } = cell(n, at, z);
      return { x, y: live ? -6 : 0, z, w: w * 0.86, d, h: live ? 12 : 22 };
    },
    pits: (side, row, cards) => {
      const { z, d } = (row === 'monsters' ? ROW : BACK)[side], n = Math.max(3, cards.filter(Boolean).length);
      return Array.from({ length: n }, (_, i) => {
        const { x, w } = cell(n, i, z);
        return { x, y: 0, z, w: row === 'monsters' ? w * 0.96 : w * 0.89, h: 0, d: d + 5 };
      });
    },
    relief: { foe: painted(150 * u, (y3 - 7) / 2, 300 * u, y3 - 7), you: painted(160 * u, (y4 + y6 + line) / 2, 330 * u, y6 + line - y4) },
    life: { foe: painted(64 * u, 26 * u, 112 * u, 46 * u), you: painted(68 * u, y6 + line / 2, 114 * u, 52 * u) },
    deck: { foe: box(252 * u, 8 * u, 38 * u, 46 * u), you: box(140 * u, y6 + 8 * u, 38 * u, 46 * u) },
    grave: { foe: box(300 * u, 8 * u, 38 * u, 46 * u), you: box(186 * u, y6 + 8 * u, 38 * u, 46 * u) },
    gone: { foe: box(347 * u, 14 * u, 32 * u, 38 * u), you: box(232 * u, y6 + 14 * u, 0, 0) },
    hand: box(12, y6 + line + 4, W - 24, H - y6 - line - 4), card: [card, card * 1.32],
    theirs: box(136 * u, 10 * u, 106 * u, 40 * u),
    controls: box(232 * u, y6 + 4 * u, 154 * u, line - 8 * u),
  };
}

function floorAt(name: keyof typeof eye.floors, cx: number, cy: number, s: number): Rect {
  const { w, h, above } = eye.floors[name];
  return { left: cx - (w / 2) * s, top: cy - above * s, width: w * s, height: h * s };
}

export function courtOf(W: number, H: number): Court {
  const laid = W < 700 ? phone(W, H) : desk(W, H);
  return { ...laid, lair: laid.life };
}

// ------------------------------------------------------------------------------------------------ a block on the page

export interface Solid {
  /** The box round its top, on the page. */
  box: Rect;
  /** The top as a picture of `size`, laid into its four corners. */
  size: Point;
  lay: string;
  /** What is seen of its sides and the shadows it throws at noon and at dusk, as paths from the corner of `box`. */
  front: string;
  side: string;
  shade: Record<'noon' | 'dusk', string>;
}

const path = (points: Point[]) => `M${points.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}Z`;

/** The CSS matrix that lays a picture `w` by `h` into four corners: top left, top right, bottom right, bottom left. */
export function laid(w: number, h: number, [a, b, c, d]: Point[]): string {
  const x1 = b[0] - c[0], x2 = d[0] - c[0], x3 = a[0] - b[0] + c[0] - d[0], y1 = b[1] - c[1], y2 = d[1] - c[1], y3 = a[1] - b[1] + c[1] - d[1];
  const det = x1 * y2 - x2 * y1, g = (x3 * y2 - x2 * y3) / det, k = (x1 * y3 - x3 * y1) / det;
  const m = [
    (b[0] - a[0] + g * b[0]) / w, (b[1] - a[1] + g * b[1]) / w, 0, g / w,
    (d[0] - a[0] + k * d[0]) / h, (d[1] - a[1] + k * d[1]) / h, 0, k / h,
    0, 0, 1, 0, a[0], a[1], 0, 1,
  ];
  return `matrix3d(${m.map((v) => +v.toFixed(8)).join(',')})`;
}

function hull(points: Point[]): Point[] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (row: Point[]) => {
    const out: Point[] = [];
    for (const q of row) {
      while (out.length > 1 && turn(out[out.length - 2], out[out.length - 1], q) <= 0) out.pop();
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return [...half(p), ...half(p.reverse())];
}

const CORNERS: Point[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

/** The four corners of a rectangle on the floor. */
export const flat = (court: Court, b: Block, y = b.y): Point[] => CORNERS.map(([i, j]) => court.project(b.x + (i * b.w) / 2, y, b.z + (j * b.d) / 2));

/** From where to where a block reaches down the page. */
export const spanOf = (court: Court, b: Block): Point => {
  const ys = [...flat(court, b, b.y + b.h), ...flat(court, b, Math.min(0, b.y))].map((p) => p[1]);
  return [Math.min(...ys), Math.max(...ys)];
};

/** The tallest strip of the page, from its top to its foot, that none of these spans reaches into. */
export function clearOf(H: number, spans: Point[]): Point {
  let from = 0, best: Point = [0, 0];
  for (const [top, foot] of [...spans, [H, H] as Point].sort((a, b) => a[0] - b[0])) {
    if (top - from > best[1] - best[0]) best = [from, top];
    from = Math.max(from, foot);
  }
  return best;
}

export function solid(court: Court, b: Block): Solid {
  const top = flat(court, b, b.y + b.h), foot = flat(court, b, Math.max(0, b.y));
  const left = Math.min(...top.map((p) => p[0])), up = Math.min(...top.map((p) => p[1]));
  const box: Rect = { left, top: up, width: Math.max(...top.map((p) => p[0])) - left, height: Math.max(...top.map((p) => p[1])) - up };
  const own = (points: Point[]): Point[] => points.map(([x, y]) => [x - left, y - up]);
  const t = own(top), f = own(foot), size: Point = [Math.round(b.w * court.s), Math.round(b.d * SI * court.s)];
  const rises = b.y + b.h;
  const thrown = ([az, el]: number[]) => {
    const far = Math.max(0, rises) / Math.tan(el), dx = -Math.sin(az) * far, dz = -Math.cos(az) * far;
    return path(hull(own([...foot, ...CORNERS.map(([i, j]) => court.project(b.x + (i * b.w) / 2 + dx, 0, b.z + (j * b.d) / 2 + dz))])));
  };
  const inner = b.x > 0 ? [t[0], t[3], f[3], f[0]] : [t[1], t[2], f[2], f[1]];
  return {
    box, size, lay: laid(size[0], size[1], t),
    front: path([t[3], t[2], f[2], f[3]]), side: Math.abs(b.x) < 8 ? '' : path(inner),
    shade: { noon: thrown(eye.sun.noon), dusk: thrown(eye.sun.dusk) },
  };
}

/** A hollow in the floor, its edge worn: its bed, the bank that keeps the sun off it, and the edge the sun falls on. */
export function hollow(court: Court, b: Block): { bed: string; bank: string; lit: string } {
  const rim = flat(court, b), { s } = court, deep = 8 * s;
  let n = Math.abs(Math.round(b.x * 7 + b.z * 13)) + 11;
  const worn = () => ((n = (n * 16807) % 2147483647) / 2147483647 - 0.5) * 5 * s;
  const [far, right, near, left] = rim.map((p, i) => {
    const q = rim[(i + 1) % 4], [x, y] = [q[0] - p[0], q[1] - p[1]], long = Math.hypot(x, y) || 1, corner = Math.min(0.25, (11 * s) / long);
    return [corner, 0.28, 0.46, 0.71, 1 - corner].map((t, k): Point => {
      const off = k % 4 ? worn() / long : 0;
      return [p[0] + x * t - y * off, p[1] + y * t + x * off];
    });
  });
  const shore = [...near, ...left], inner = shore.map(([x, y], i): Point => (i < near.length ? [x + (i === near.length - 1 ? deep : 0), y - deep] : [x + deep * 0.8, y])).reverse();
  return { bed: path([...far, ...right, ...near, ...left]), bank: path([...shore, ...inner]), lit: path([...far, ...right]).slice(0, -1) };
}
