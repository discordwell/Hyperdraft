/**
 * Where everything stands: one land, seen from the side on a wide screen and from behind your own base on a tall one. The
 * scene draws by it and the page lays what can be touched over it by it.
 */
import type { Who } from '../../../types';
import { camera, type Camera, type P3 } from './gl.js';
import { layoutOf, type Kind, type Layout } from './land.js';
import type { Fig } from './folk.js';
import { U, type Vox } from './vox.js';

export interface Box { left: number; top: number; width: number; height: number }

/** The box round all of these. */
export const around = (...boxes: Box[]): Box => {
  const left = Math.min(...boxes.map((b) => b.left)), top = Math.min(...boxes.map((b) => b.top));
  return { left, top, width: Math.max(...boxes.map((b) => b.left + b.width)) - left, height: Math.max(...boxes.map((b) => b.top + b.height)) - top };
};

export interface Places {
  w: number;
  h: number;
  kind: Kind;
  phone: boolean;
  /** Two side by side have no room for the signs beside their numbers. */
  tight: boolean;
  L: Layout;
  cam: Camera;
  /** Where the painting of the empty land lies that stands there first. */
  painted: Box;
  square(who: Who, q: number): P3;
  /** Where a mob's numbers stand: on a wide screen all in one line along the front of the lane, on a tall one on its own legs (null). Where the mobs stand: crowd.ts. */
  line(lane: number): number | null;
  /** Where the ground ends and the foot of the page begins, with the hand in it. */
  foot: number;
  /** Numbers stand no lower than this: under it lie the buttons. */
  floor: number;
  node(who: Who, lane: number): P3;
  /** `aside`, here and in `out`: a step farther out, on a wide screen, because something stands on the square behind them. */
  home(who: Who, aside?: boolean): P3;
  /** Where a player stands who mines a lane, or has struck down it: at its outer edge, beside the ore, so that the mobs have the rest of it; seen from behind,
   * with mobs before them, at the gate, so far below their numbers that a finger takes the one it is meant for. */
  out(who: Who, lane: number, mobs?: number, aside?: boolean): P3;
  torch(lane: number): P3;
  /** Where the sun or the moon stands when `station` turns of its half day are gone, and how large it is. */
  sun(station: number): { x: number; y: number; r: number };
  yaw(who: Who): number;
  /** How large folk, built things and the ground's piles are drawn. */
  size: { you: number; folk: number; built: number; tall: number; node: number };
  /** What the page lays over them. */
  squareBox(who: Who, q: number): Box;
  laneBox(lane: number, from?: number, to?: number): Box;
  /** A box round something `wide` and `high` (in cells) that stands at `at`. */
  round(at: P3, wide: number, high: number): Box;
}

const side = (who: Who): 0 | 1 => (who === 'you' ? 0 : 1);

const DESK = {
  yaw: [52, -52],
  size: { you: 1.24, folk: 1, built: 1, tall: 1, node: 0.84 },
};
const PHONE = {
  yaw: [-42, -96],
  size: { you: 0.86, folk: 0.76, built: 0.7, tall: 0.74, node: 0.56 },
};

const hull = (points: [number, number][]): Box => {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
};

/** The windows the land was painted for (scripts/minecraft-art/door.mjs), and a block there, px. The phone's is wider than a phone: in a low one the lanes do not reach its edges. */
export const PAINTED: Record<Kind, { w: number; h: number; block: number }> = { desk: { w: 2100, h: 934, block: 934 / 8.25 }, wide: { w: 3000, h: 934, block: 934 / 8.25 }, phone: { w: 640, h: 960, block: 390 / 4.58 } };
const MIDDLE = 0.402; // how far down a phone the camera looks
const unit = (w: number, h: number) => (isPhone(w) ? Math.min(w / 4.58, h / 9.3) : Math.min(w / 15.25, h / 8.25));

/** Where that painting lies in a window of this size. */
function paintedBox(w: number, h: number, px: number): Box {
  const of = PAINTED[kindOf(w, h)], k = px / of.block;
  return { left: (w - of.w * k) / 2, top: isPhone(w) ? (h - of.h * k) * MIDDLE : h - of.h * k, width: of.w * k, height: of.h * k };
}

/** Board and all: a phone on its side. Numbers are smaller there (minecraft.css, at 500 px of the whole window). */
export const LOW = 460;
/** From the right edge, on a wide screen: the other player's heart, and beside it on the sky what they hold (.mc-foe in minecraft.css, small and lower). */
const HELD = (w: number, h: number) => 124 + (h <= LOW ? 256 : w <= 1360 || h <= 760 ? 372 : 438);
/** A window this narrow is seen from behind your own base. */
export const isPhone = (w: number) => w < 700;
/** Wider than this, for its height, a window sees past both ends of the usual land: a phone on its side, a long screen. */
const WIDE = 1.96;
export const kindOf = (w: number, h: number): Kind => (isPhone(w) ? 'phone' : w / h > WIDE ? 'wide' : 'desk');
/** The land of the match that begins in this window: over it lies the frame's line. */
export const kindHere = () => kindOf(window.innerWidth, window.innerHeight - LINE);
/** How high that line is, px (`--t-strip`). */
const LINE = 44;
/** A phone, held upright or on its side: cards are too small there for their names (minecraft.css asks the same of the window). */
export const isSmall = () => isPhone(window.innerWidth) || window.innerHeight <= 500;

/** `px`: how large a block is seen, where the window does not say it (the paintings). */
export function placesOf(w: number, h: number, px = unit(w, h)): Places {
  const kind = kindOf(w, h), phone = kind === 'phone';
  const L = layoutOf(kind);
  const cam = phone
    ? camera({ target: L.at(L.cx, L.floor + 6, L.z[1] + L.W[1] / 2), yaw: -90, pitch: 50, dist: 26, px, cx: w / 2, cy: h * MIDDLE, w, h })
    : (() => {
      const o = { target: L.at(L.w / 2, L.floor + 20, L.back + 33), pitch: 27, dist: 25, px, cx: w / 2, cy: 0, w, h };
      const foot: P3 = [L.w / 2 / U, -L.floor / U, (L.d - L.back - 3) / U];
      return camera({ ...o, cy: h + 3 - camera(o).project(foot)[1] });
    })();
  const set = phone ? PHONE : DESK;
  const foot = phone ? h : cam.project(L.at(L.cx, L.H[2], L.d))[1];
  const along = (who: Who, x: number) => (who === 'you' ? x : L.lane - x) / L.lane;
  const lift = (p: P3, cells: number): P3 => [p[0], p[1] + cells / U, p[2]];
  /** Four corners of a piece of ground, at its foot and `high` cells up, seen from here. */
  const block = (x0: number, x1: number, lane: number, high: number) => {
    const y = L.H[lane];
    const z0 = L.z[lane];
    const z1 = z0 + L.W[lane];
    const ground = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([x, z]) => cam.project(L.at(x, y, z)));
    const far = (phone ? [[x1, z0], [x1, z1]] : [[x0, z0], [x1, z0]]).map(([x, z]) => cam.project(L.at(x, y + high, z)));
    return hull([...ground, ...far]);
  };
  return {
    w, h, kind, phone, tight: phone ? w <= 380 : h <= LOW, L, cam, size: set.size, painted: paintedBox(w, h, px),
    square: (who, q) => L.square(side(who), q),
    line: (lane) => (phone ? null : Math.min(cam.project(L.spot(lane, 0.5, [1, 1, 0.68][lane]))[1], foot - (h <= LOW ? 20 : 26))),
    foot,
    floor: phone ? h - 192 : h,
    node: (who, lane) => (phone ? L.spot(lane, along(who, who === 'you' ? 7 : 6), lane === 1 ? 0.13 : 0.2) : L.spot(lane, along(who, 15), 0.24)),
    home: (who, aside = false) => (phone ? L.spot(1, along(who, 4), 0.62) : L.spot(1, along(who, aside ? 7 : 2), 0.8)),
    out: (who, lane, mobs = 0, aside = false) => (phone ? L.spot(lane, along(who, mobs ? 1 : 13), mobs ? 0.77 : 0.62) : L.spot(lane, along(who, aside ? 14 : 9), 0.8)),
    torch: (lane) => L.spot(lane, 0.5 - 4.5 / L.lane, 0.1),
    sun: (station) => {
      const k = (station % 4) / 3;
      return phone ? { x: 24 + 74 * k, y: 26 - Math.sin(k * Math.PI) * 6, r: 13 } : { x: w * 0.36 + (Math.min(w * 0.64, w - HELD(w, h) - 40) - w * 0.36) * k, y: 54 - Math.sin(k * Math.PI) * 20, r: 30 };
    },
    yaw: (who) => set.yaw[side(who)],
    squareBox: (who, q) => {
      const row = Math.floor(q / 3);
      const x = who === 'you' ? L.x0 - L.tile * (row + 1) : L.x1 + L.tile * row;
      return block(x, x + L.tile, q % 3, phone ? 3 : [19, 15, 16][q % 3]);
    },
    laneBox: (lane, from = 0, to = 1) => block(L.x0 + L.lane * from, L.x0 + L.lane * to, lane, phone ? 5 : [20, 16, 16][lane]),
    round: (at, wide, high) => {
      const s = cam.scaleAt(at) / U;
      const [x, y] = cam.project(at);
      const top = cam.project(lift(at, high))[1];
      return { left: x - (wide * s) / 2, top, width: wide * s, height: y - top + 3 * s };
    },
  };
}

// ── how large a model is ──
const bounds = new WeakMap<Vox, number[]>();
function filled(v: Vox): number[] {
  let b = bounds.get(v);
  if (b) return b;
  b = [v.w, v.h, v.d, 0, 0, 0];
  for (let y = 0, i = 0; y < v.h; y++) for (let z = 0; z < v.d; z++) for (let x = 0; x < v.w; x++, i++) {
    if (!v.c[i]) continue;
    b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], z);
    b[3] = Math.max(b[3], x + 1); b[4] = Math.max(b[4], y + 1); b[5] = Math.max(b[5], z + 1);
  }
  bounds.set(v, b);
  return b;
}

const extents = new WeakMap<Fig, { wide: number; high: number; thick: number }>();
/** Its width and height in cells as it stands, without what sticks out behind it; `thick`: how high it lies on its side. */
export function extentOf(f: Fig): { wide: number; high: number; thick: number } {
  let e = extents.get(f);
  if (e) return e;
  let high = 0;
  let wide = 0;
  let thick = 0;
  for (const p of f.parts) {
    if (!p.vox || /^(wing|claw|back|right|left|tail)/.test(p.name)) continue;
    const b = filled(p.vox);
    let y = p.off[1];
    for (let q: typeof p | null = p; q; q = q.parent) y += q.pivot[1];
    high = Math.max(high, y + b[4]);
    wide = Math.max(wide, b[3] - b[0], (b[5] - b[2]) * 0.8);
    thick = Math.max(thick, b[3] - b[0]);
  }
  e = { wide: Math.max(10, wide), high, thick };
  extents.set(f, e);
  return e;
}
