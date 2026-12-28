// What flies, splashes, breaks off and is drawn where a blow lands: each a burst with a beginning, laid out as flat
// shapes at a moment. A burst's pieces are thrown by its own dice, and where each is follows from the time alone, so a
// held clock shows the same picture twice. Pieces of a figure are cut out of its own picture, and what falls stays on
// the ground until the fight is over.

import { LEAVES } from "./leaves.ts";
import { SOLID } from "./solid.ts";
import { clamp, dice, ease, part } from "./shape.ts";

export type Burst = {
  readonly kind: "chips" | "drops" | "litter" | "limb" | "claw" | "sand" | "spray" | "vinegar" | "dart" | "jar" | "cloud" | "crack" | "gauntlet" | "flakes" | "stroke" | "nail";
  readonly t: number; readonly x: number; readonly y: number;
  readonly dir: number; readonly force: number; readonly size: number; readonly seed: number;
  /** The ground it is thrown up off (`LITTER`). */
  readonly ground?: string;
  /** The picture its pieces are cut from, how many, and whether they are great ones. */
  readonly of?: string; readonly n?: number; readonly big?: boolean;
  /** The ground they fall on. */
  readonly floor?: number;
  readonly to?: { readonly x: number; readonly y: number; readonly ms: number };
  /** What it was struck with (blows.ts `Mark`), and how it weighs, for a stroke of the pen where it met. */
  readonly mark?: string; readonly weight?: 0 | 1 | 2;
  /** Pieces of a new shell, still pale. */
  readonly pale?: boolean;
  /** How far the shell they are of has been cooked, 0 to 1. */
  readonly red?: number;
  /** It stays where it fell. */
  readonly lies?: boolean;
  /**
   * What it comes to rest in: the picture, from side to side, down to where they stand on it, and how much of the ground over that is
   * lain on. Under their feet is what is written of the foes: a thrown claw lay over the Stag's name and health (a stranger, 2026-12-23).
   */
  readonly room?: Room;
  /** Whom it was struck off, when it is swept away, and how many pieces of it are left lying then. */
  readonly whose?: string; readonly swept?: number; readonly keeps?: number | undefined;
};

export type Room = { readonly left: number; readonly right: number; readonly foot: number; readonly deep: number };
/** How long it takes to sweep the ground, ms. */
export const SWEEPS_MS = 340;

/** An ink: red, green, blue and how solid, 0 to 1. */
export type Ink = readonly [number, number, number, number];
export type Sink = {
  /** A convex shape of one ink: x, y, x, y, ... */
  poly(points: readonly number[], ink: Ink): void;
  /** A convex piece of a picture: its corners, and where each is in the picture. */
  piece(pic: string, points: readonly number[], uvs: readonly number[], shade: number): void;
};

/** The book's contour. */
const INK: Ink = [0.16, 0.11, 0.1, 1];
const IRON: Ink = [0.5, 0.5, 0.52, 1];
const DARK: Ink = [0.075, 0.095, 0.11, 1];
const PALE: Ink = [0.985, 0.97, 0.92, 1];
const BONE: Ink = [0.9, 0.85, 0.72, 1];
const WET: Ink = [0.88, 0.92, 0.91, 0.62];
const SAND: Ink = [0.8, 0.7, 0.5, 1];
const STEAM: Ink = [0.93, 0.9, 0.78, 0.85];
const VINEGAR: Ink = [0.66, 0.74, 0.42, 0.95];
const LIME: Ink = [0.985, 0.975, 0.94, 1];
/** What lies about on each ground, to be thrown up off it. */
type Litter = { readonly leaf: boolean; readonly bits: readonly Ink[] };
const WOOD: Litter = { leaf: true, bits: [[0.55, 0.36, 0.18, 1], [0.44, 0.28, 0.15, 1], [0.64, 0.45, 0.25, 1], [0.36, 0.25, 0.16, 1], [0.7, 0.55, 0.35, 1]]};
const STONE: Litter = { leaf: false, bits: [[0.74, 0.7, 0.62, 1], [0.6, 0.56, 0.49, 1], [0.86, 0.82, 0.74, 1]]};
export const LITTER: Readonly<Record<string, Litter>> = {
  "ground/hanger-wood": WOOD, "ground/hollow-beech": WOOD,
  "ground/fallen-oak": { leaf: false, bits: [[0.45, 0.4, 0.34, 1], [0.33, 0.28, 0.23, 1], [0.6, 0.55, 0.47, 1]]},
  "ground/sand-pit": { leaf: false, bits: [[0.82, 0.71, 0.5, 1], [0.7, 0.58, 0.38, 1], [0.88, 0.79, 0.6, 1]]},
  "ground/chalk-hole": { leaf: false, bits: [[0.9, 0.89, 0.85, 1], [0.76, 0.75, 0.71, 1], [0.6, 0.58, 0.53, 1]]},
  // A town: chips of its pale stone; splinters and dust off boards; and on wet flags drops, and hardly any dust.
  "ground/hasp-street": STONE, "ground/hasp-front": STONE,
  "ground/hasp-stair": { leaf: false, bits: [[0.6, 0.53, 0.44, 1], [0.46, 0.4, 0.33, 1], [0.72, 0.66, 0.57, 1]]},
  "ground/hasp-kitchen": { leaf: false, bits: [[0.8, 0.87, 0.9, 0.85], [0.66, 0.75, 0.79, 0.8], [0.52, 0.56, 0.58, 1]]},
};
/** How long a burst can go on, ms. */
export const lasts = (b: Burst): number => (b.kind === "litter" ? 3600 : 1400);
const thin = (ink: Ink, a: number): Ink => [ink[0], ink[1], ink[2], ink[3] * a];

/** A blade: from `a` to `b`, widest `at` of the way, `w` wide, bowed sideways by `bow`. */
function blade(out: Sink, ink: Ink, ax: number, ay: number, bx: number, by: number, w: number, at = 0.5, bow = 0): void {
  const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  if (Math.abs(bow) < 1) {
    const mx = ax + dx * at, my = ay + dy * at;
    out.poly([ax, ay, mx + nx * w * 0.5, my + ny * w * 0.5, bx, by, mx - nx * w * 0.5, my - ny * w * 0.5], ink);
    return;
  }
  const n = 7;
  let px = ax, py = ay, pw = 0;
  for (let i = 1; i <= n; i++) {
    const k = i / n, b = bow * 4 * k * (1 - k), x = ax + dx * k + nx * b, y = ay + dy * k + ny * b;
    const q = w * 0.5 * Math.sin(Math.PI * k ** (at < 0.5 ? 0.7 : at > 0.5 ? 1.5 : 1));
    out.poly([px + nx * pw, py + ny * pw, x + nx * q, y + ny * q, x - nx * q, y - ny * q, px - nx * pw, py - ny * pw], ink);
    px = x; py = y; pw = q;
  }
}
function blob(out: Sink, ink: Ink, x: number, y: number, rx: number, ry: number, turn = 0, sides = 9): void {
  const p: number[] = [];
  for (let i = 0; i < sides; i++) {
    const a = turn + (i / sides) * Math.PI * 2;
    p.push(x + Math.cos(a) * rx, y + Math.sin(a) * ry);
  }
  out.poly(p, ink);
}

// ---- what falls -----------------------------------------------------------------------------------------------------

/** A thing thrown from `x`, `y`, that bounces once and lies: where it is after `u`, and how far it has turned. */
function thrown(x: number, y: number, vx: number, vy: number, floor: number, spin: number, u: number): { readonly x: number; readonly y: number; readonly turn: number; readonly down: boolean } {
  const g = 0.0031;
  const t1 = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * Math.max(0, floor - y)))) / g;
  if (u < t1) return { x: x + vx * u, y: y - vy * u + 0.5 * g * u * u, turn: spin * u, down: false };
  const v2 = (g * t1 - vy) * 0.3, t2 = (2 * v2) / g, w = Math.min(u - t1, t2), x1 = x + vx * t1;
  return { x: x1 + vx * 0.4 * w, y: floor - v2 * w + 0.5 * g * w * w, turn: spin * t1 + spin * 0.5 * w, down: u >= t1 + t2 };
}

/** Where a piece so large lies, down the page: its farthest corner, laid flat, and the contour round it are over the ground's foot. */
const lain = (b: Burst, size: number, k: number): number => (b.room === undefined ? (b.floor ?? b.y) - 12 + 34 * k : b.room.foot - size * 0.59 - 1.7 - b.room.deep * k);
/** How fast it goes across, so that it comes to rest within the picture: one that would be out of it is thrown back from the side. */
function kept(room: Room | undefined, x: number, y: number, vx: number, vy: number, floor: number, pad: number): number {
  if (room === undefined) return vx;
  const g = 0.0031, t1 = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * Math.max(0, floor - y)))) / g, t = t1 + 0.4 * ((2 * (g * t1 - vy) * 0.3) / g), to = x + vx * t, lo = room.left + pad, hi = room.right - pad;
  const ends = to < lo ? Math.min(hi, lo + (lo - to) * 0.45) : to > hi ? Math.max(lo, hi - (to - hi) * 0.45) : to;
  return ends === to || t <= 0 ? vx : (ends - x) / t;
}

/** The white a new shell's blue is let down with. */
export const LET_DOWN: Ink = [0.7, 0.8, 0.92, 0.66];
/** A piece cut out of a picture (`<name>#0`: the first of what turns on a pin). What the book has no picture of is not there: it is never a blank in its shape. */
export const inBook = (pic: string): boolean => { const [name, part] = pic.split("#") as [string, string?]; return LEAVES[name] !== undefined && (part === undefined || LEAVES[name].arm?.[Number(part)] !== undefined); };
function cut(out: Sink, pic: string, points: readonly number[], uvs: readonly number[], shade: number): void {
  if (inBook(pic)) out.piece(pic, points, uvs, shade);
}
/**
 * What comes off her, along its own contour, px of the picture: `edge`, the line it is cut at, along a joint, from above or from
 * the left; `far`, how far it goes beyond that, to the right or down. All else about it is its own outline.
 */
const LIMB: Readonly<Record<"limb" | "claw", { readonly of: string; readonly edge: readonly (readonly [number, number])[]; readonly far: number; readonly down: boolean }>> = {
  limb: { of: "hero/jab", down: false, far: 794, edge: [[449, 110], [450, 147], [455.5, 153], [463, 163], [467, 176], [468, 190], [466, 203], [461, 217], [452.5, 225], [446, 233], [441, 244], [441.5, 262]] },
  claw: { of: "hero/idle#0", down: true, far: 660, edge: [[45, 448], [48, 440], [52, 424], [61, 404], [72, 394], [86, 388], [95, 383.6], [108, 386], [118, 392], [132, 386], [146, 385.6], [162, 390.4], [178, 400], [196, 403.6], [212, 406.4], [228, 415.6], [237, 420], [244, 428], [250, 435], [258, 428], [392, 428]] },
};

/** How a limb lies: turned so far, and so flat. */
const LIES = { turn: 0.12, flat: 0.75 } as const;

/** How long a stroke stands where a blow met, ms. */
const STROKES_MS = 330;
type Stroke = readonly [ax: number, ay: number, bx: number, by: number, bow: number, thick: number];
/** A blow's strokes by what struck, the way it went to the right, 1 as long as the longest: the first three whatever it weighs, and one more for each weight. */
const STROKES: Readonly<Record<string, readonly Stroke[]>> = {
  // Two edges that close on it.
  snip: [[-0.62, -0.5, 0.5, 0.02, -0.12, 1], [-0.62, 0.46, 0.5, 0.06, 0.12, 0.85], [0.1, -0.34, 0.56, -0.2, 0, 0.5], [0.12, 0.38, 0.56, 0.24, 0, 0.5], [-0.3, -0.02, 0.2, 0.03, 0, 0.4]],
  crush: [[-0.7, -0.66, 0.6, -0.04, -0.2, 1.2], [-0.7, 0.6, 0.6, 0.1, 0.2, 1.05], [0.16, -0.52, 0.8, -0.34, 0, 0.6], [0.16, 0.56, 0.78, 0.42, 0, 0.6], [-0.24, 0, 0.46, 0.03, 0, 0.5]],
  // One line, in at the one side and out at the other.
  stab: [[-0.8, 0.05, 1.9, -0.1, 0, 1.15], [0.62, -0.34, 1.06, -0.1, 0, 0.6], [0.62, 0.24, 1.06, 0, 0, 0.6]],
  // The one row of teeth, and the other.
  bite: [[-0.42, -0.6, -0.26, -0.08, 0.05, 0.9], [-0.36, 0.56, -0.22, 0.1, -0.05, 0.9], [-0.04, -0.66, 0.02, -0.1, 0, 1], [0, 0.6, 0.04, 0.12, 0, 1], [0.34, -0.54, 0.28, -0.08, -0.05, 0.8]],
  rake: [[-0.6, -0.5, 0.5, -0.22, -0.08, 0.7], [-0.66, -0.22, 0.56, 0.04, -0.08, 0.8], [-0.62, 0.08, 0.54, 0.3, -0.08, 0.7], [-0.5, 0.36, 0.42, 0.54, -0.08, 0.6]],
  // The breadth of what it was, one line behind another.
  butt: [[-0.02, -0.5, -0.02, 0.5, 0.18, 1], [0.24, -0.36, 0.24, 0.36, 0.14, 0.7], [0.44, -0.22, 0.44, 0.22, 0.1, 0.5]],
};
const PRESSED: readonly Stroke[] = [[-0.6, -0.34, -0.2, 0.02, 0.06, 0.8], [0, -0.56, 0, -0.06, 0, 1], [0.6, -0.34, 0.2, 0.02, -0.06, 0.8]];
Object.assign(STROKES, { shove: STROKES["butt"], press: PRESSED });

/** How fast a flake of gold comes down, shares of her height each ms: thin, and yet it is on the ground in a second. */
const FLAKE_SINKS = 0.0011;

/** Lays a burst at the moment `t`; false once there is nothing left of it. */
export function lay(b: Burst, t: number, out: Sink): boolean {
  const u = t - b.t;
  if (u < 0) return true;
  const rnd = dice(b.seed * 7919 + 13), floor = b.floor ?? b.y, d = b.dir;
  switch (b.kind) {
    case "chips": {
      const n = b.n ?? 6, of = b.of ?? "hero/idle", spots = SOLID[of], pic = LEAVES[of];
      if (spots === undefined || pic === undefined) return true;
      for (let i = 0; i < n; i++) {
        const size = b.size * (b.big === true ? 0.07 + 0.05 * rnd() : 0.028 + 0.05 * rnd() * rnd() + 0.022 * b.force), way = d === 0 || rnd() < 0.34 ? (rnd() < 0.5 ? -1 : 1) : d;
        const x0 = b.x + (rnd() - 0.5) * b.size * 0.16, y0 = b.y + (rnd() - 0.5) * b.size * 0.3, vx = way * (0.08 + 0.55 * rnd()) * (0.5 + b.force), vy = (0.25 + 0.75 * rnd()) * (0.5 + b.force * 0.7), land = lain(b, size, rnd());
        const at = thrown(x0, y0, kept(b.room, x0, y0, vx, vy, land, size), vy, land, (rnd() - 0.5) * 0.03, u);
        const off = b.swept === undefined || i < (b.keeps ?? 0) ? 0 : ease.in(part(t, b.swept + 110 * ((i * 0.618) % 1), b.swept + SWEEPS_MS));
        const [cu, cv, whole] = spots[Math.floor(rnd() * spots.length)]!, sides = 4 + Math.floor(rnd() * 2), narrow = 0.34 + 0.6 * rnd(), flat = at.down ? 0.42 : 0.55 + 0.45 * Math.abs(Math.cos(at.turn * 1.7)), p: number[] = [], q: number[] = [];
        for (let j = 0; j < sides; j++) {
          const a = (j / sides) * Math.PI * 2, r = 0.6 + 0.62 * rnd(), cx = Math.cos(a) * r * 1.15, cy = Math.sin(a) * r * narrow, z = size * (1 - off);
          const X = cx * Math.cos(at.turn) - cy * Math.sin(at.turn), Y = cx * Math.sin(at.turn) + cy * Math.cos(at.turn);
          p.push(at.x + X * z, at.y + Y * z * flat);
          q.push(cu + (cx / 1.4) * whole, cv + (((cy / 1.4) * whole) * pic.w) / pic.h);
        }
        if (off >= 1) continue;
        // Its own contour goes round it, as round all there is in the book: a chip of brown before a brown beast is seen.
        out.poly(p.map((v, j) => { const m = j % 2 === 0 ? at.x : at.y, far = v - m; return m + far + Math.sign(far) * Math.min(1.7, size * 0.16); }), INK);
        cut(out, of, p, q, at.down ? 0.92 : 1.12);
        if (b.pale === true) out.poly(p, LET_DOWN);
        if (b.red !== undefined) out.poly(p, [0.72, 0.21, 0.12, 0.82 * b.red]);
      }
      return true;
    }
    case "stroke": {
      // Where it met: drawn as a pen draws, in ink with the bare leaf in it, and thin again to nothing.
      if (u > STROKES_MS) return false;
      const w = b.weight ?? 0, long = b.size * [0.19, 0.26, 0.35][w]!, wide = b.size * [0.021, 0.028, 0.036][w]!, tilt = (rnd() - 0.5) * 0.3;
      const c = Math.cos(tilt), n = Math.sin(tilt), thinner = 1 - ease.both(part(u, 130 + 40 * w, STROKES_MS));
      for (const [i, [ax, ay, bx, by, bow, thick]] of (STROKES[b.mark ?? ""] ?? STROKES["snip"]!).entries()) {
        if (i > 2 + w) break;
        const k = ease.out(part(u, i * 9, i * 9 + 46));
        if (k <= 0) continue;
        const at = (px: number, py: number): readonly [number, number] => { const X = px * d * long, Y = py * long; return [b.x + X * c - Y * n, b.y + X * n + Y * c]; };
        const [x0, y0] = at(ax, ay), [x1, y1] = at(ax + (bx - ax) * k, ay + (by - ay) * k), q = wide * thick * thinner;
        blade(out, INK, x0, y0, x1, y1, q + 3.6 * Math.min(1, thinner * 2), 0.6, bow * d * long * k);
        if (q > 1.4) blade(out, PALE, x0 + (x1 - x0) * 0.05, y0 + (y1 - y0) * 0.05, x1 - (x1 - x0) * 0.05, y1 - (y1 - y0) * 0.05, q, 0.6, bow * d * long * k);
      }
      return true;
    }
    case "flakes": {
      // Leaf gold off the ground of the page: it is thrown up, turns over as it comes down, its back the red earth it was laid on, and is gone where it meets the floor.
      const n = b.n ?? 14 + Math.round(22 * b.force);
      let left = false;
      for (let i = 0; i < n; i++) {
        const way = (rnd() - 0.5) * 2.4 + d * 0.5, up = 0.25 + 0.7 * rnd(), slow = 1 - Math.exp(-u / 190), size = b.size * (0.014 + 0.034 * rnd() * rnd()), turn = rnd() * 6 + u * 0.006 * (rnd() - 0.5), over = Math.cos(u * (0.006 + 0.008 * rnd()) + rnd() * 6);
        const x = b.x + b.size * (0.42 * way * slow * (0.4 + b.force) + 0.02 * Math.sin(u * 0.008 + i)), y = b.y - b.size * 0.4 * up * slow * (0.4 + b.force) + b.size * FLAKE_SINKS * (0.75 + 0.5 * rnd()) * (u - 190 * slow);
        const p: number[] = [], sides = 4 + Math.floor(rnd() * 2), gone = clamp((floor - y) / (b.size * 0.09));
        if (gone > 0) left = true;
        for (let j = 0; j < sides; j++) { const a = (j / sides) * Math.PI * 2, r = size * (0.7 + 0.6 * rnd()); const cx = Math.cos(a) * r, cy = Math.sin(a) * r * over; p.push(x + cx * Math.cos(turn) - cy * Math.sin(turn), y + cx * Math.sin(turn) + cy * Math.cos(turn)); }
        out.poly(p, thin(over > 0 ? (rnd() < 0.4 ? [1, 0.93, 0.68, 1] : [0.72, 0.5, 0.14, 1]) : [0.5, 0.2, 0.13, 1], gone));
      }
      return left;
    }
    case "limb": case "claw": {
      const src = LIMB[b.kind], pic = LEAVES[src.of.split("#")[0]!];
      if (pic === undefined) return true;
      const xs = src.edge.map(([x]) => x), ys = src.edge.map(([, y]) => y), [l, r, o, m] = [Math.min(...xs), src.down ? Math.max(...xs) : src.far, Math.min(...ys), src.down ? src.far : Math.max(...ys)], k = (b.size * pic.tall) / pic.h;
      const rests = Math.min(floor - 8, (b.room?.foot ?? Infinity) - LIES.flat * k * (((r - l) / 2) * Math.sin(LIES.turn) + ((m - o) / 2) * Math.cos(LIES.turn)));
      let x = b.x, y = b.y, turn = 0, down = false;
      const go = b.to;
      if (go !== undefined && u < go.ms) {
        const f = u / go.ms;
        x = b.x + (go.x - b.x) * f;
        y = b.y + (go.y - b.y) * f - 90 * 4 * f * (1 - f);
        turn = d * u * 0.034;
      } else {
        const at = go === undefined ? thrown(b.x, b.y, kept(b.room, b.x, b.y, d * 0.16, 0.5, rests, b.size * 0.16), 0.5, rests, d * 0.011, u) : thrown(go.x, go.y, -d * 0.2, 0.42, rests, -d * 0.012, u - go.ms);
        x = at.x; y = at.y; down = at.down;
        turn = down ? Math.round(at.turn / Math.PI) * Math.PI + LIES.turn : at.turn;
      }
      const c = Math.cos(turn), n = Math.sin(turn), at = ([u, v]: readonly [number, number]): readonly [number, number] => { const px = (u - (l + r) / 2) * k, py = (v - (o + m) / 2) * k; return [x + px * c - py * n, y + (px * n + py * c) * (down ? LIES.flat : 1)]; };
      for (let i = 0; i + 1 < src.edge.length; i++) {
        const [p, q] = [src.edge[i]!, src.edge[i + 1]!], four = src.down ? [p, q, [q[0], src.far] as const, [p[0], src.far] as const] : [p, [src.far, p[1]] as const, [src.far, q[1]] as const, q];
        cut(out, src.of, four.flatMap(at), four.flatMap(([u, v]) => [u / pic.w, v / pic.h]), 1);
      }
      return true;
    }
    case "jar": {
      // The jar itself, as it stood on her page, or the shell she shed: it turns over as it goes, and breaks where it lands.
      const go = b.to, of = b.of ?? "";
      if (go === undefined || !inBook(of)) return false;
      const pic = of.startsWith("cast/") ? LEAVES[of] : undefined, [wide, slim] = pic === undefined ? [b.size * 0.19, 1] : [b.size * pic.tall, pic.w / pic.h];
      if (u < go.ms) {
        const k = u / go.ms, x = b.x + (go.x - b.x) * k, y = b.y + (go.y - b.y) * k - b.size * 0.3 * 4 * k * (1 - k), a = d * u * 0.02, c = Math.cos(a) * wide * 0.5, s = Math.sin(a) * wide * 0.5;
        cut(out, of, [[-slim, -1], [slim, -1], [slim, 1], [-slim, 1]].flatMap(([p, q]) => [x + p! * c - q! * s, y + p! * s + q! * c]), [0, 0, 1, 0, 1, 1, 0, 1], 1);
        return true;
      }
      const v = u - go.ms, n = 6, small = wide * (1 - ease.in(part(v, 700, 1050)));
      if (small <= 0) return false;
      for (let i = 0; i < n; i++) {
        const at = thrown(go.x, go.y, (rnd() - 0.5 - 0.15 * d) * 0.45, 0.15 + 0.45 * rnd(), floor - 8 + 22 * rnd(), (rnd() - 0.5) * 0.03, v), c = Math.cos(at.turn), s = Math.sin(at.turn);
        const [p, q] = [i, i + 1].map((j) => [0.5 + 0.48 * Math.cos((j / n) * Math.PI * 2), 0.52 + 0.46 * Math.sin((j / n) * Math.PI * 2)] as const) as [readonly [number, number], readonly [number, number]], mx = (0.5 + p[0] + q[0]) / 3, my = (0.52 + p[1] + q[1]) / 3;
        const corners = [[0.5, 0.52] as const, p, q];
        cut(out, of, corners.flatMap(([m, o]) => [at.x + ((m - mx) * slim * c - (o - my) * s) * small * 1.15, at.y + ((m - mx) * slim * s + (o - my) * c) * small * 1.15]), corners.flat(), 1);
      }
      return true;
    }
    case "cloud": {
      // Quicklime, as the book draws a cloud: round after round in one line of ink, flat within; it stands, and goes from its edge.
      const n = 11, wide = b.size * (0.13 + 0.05 * b.force), k = ease.out(part(u, 0, 110)), goes = part(u, 330, 640);
      if (goes >= 1) return false;
      const rounds = Array.from({ length: n }, (_, i) => {
        const a = (i / (n - 1)) * Math.PI * 2, out_ = i === n - 1 ? 0 : wide * (0.75 + 0.35 * rnd()), r = (i === n - 1 ? 0.95 : 0.42 + 0.22 * rnd()) * wide, left = 1 - clamp(goes * 1.6 - 0.6 * rnd());
        return { x: b.x + Math.cos(a) * out_ * k * 1.15, y: b.y + Math.sin(a) * out_ * k * 0.85 - wide * 0.3 * goes, r: r * k * left };
      });
      for (const r of rounds) if (r.r > 1) blob(out, INK, r.x, r.y, r.r + 2.2, r.r + 2.2, 0, 14);
      for (const r of rounds) if (r.r > 1) blob(out, LIME, r.x, r.y, r.r, r.r, 0, 14);
      return true;
    }
    case "crack": {
      // Down her back from the neck, a joint at a time, and dark inside.
      const ms = b.n ?? 160, k = clamp(u / ms);
      if (u > ms) return false;
      const at = [[-0.1, 0.9], [-0.155, 0.8], [-0.115, 0.71], [-0.17, 0.62], [-0.13, 0.52], [-0.175, 0.42], [-0.14, 0.33]] as const;
      const far = Math.ceil(k * 1.5 * (at.length - 1));
      for (let i = 0; i < Math.min(far, at.length - 1); i++) {
        const [ax, ay] = at[i]!, [bx, by] = at[i + 1]!, wa = b.size * 0.016 * k * Math.sin((Math.PI * (i + 0.4)) / at.length), wb = b.size * 0.016 * k * Math.sin((Math.PI * (i + 1.4)) / at.length);
        const X = (v: number) => b.x + v * b.size, Y = (v: number) => b.y - v * b.size * 0.93;
        out.poly([X(ax) - wa * 1.4, Y(ay), X(ax) + wa * 1.4, Y(ay), X(bx) + wb * 1.4, Y(by), X(bx) - wb * 1.4, Y(by)], BONE);
        out.poly([X(ax) - wa, Y(ay), X(ax) + wa, Y(ay), X(bx) + wb, Y(by), X(bx) - wb, Y(by)], DARK);
      }
      return true;
    }
    case "drops": {
      const n = Math.round(2 + 18 * b.force);
      for (let i = 0; i < n; i++) {
        const vx = (d * 0.25 + (rnd() - 0.5) * 0.9) * (0.4 + b.force), vy = 0.15 + 0.85 * rnd() * b.force, sx = b.x + (rnd() - 0.5) * b.size * 0.4, sy = b.y + (rnd() - 0.5) * b.size * 0.6, r = 2.2 + 4.2 * rnd() * rnd();
        const land = lain(b, r, rnd()), g = 0.0031, tl = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, land - sy))) / g;
        if (u < tl) {
          const v = vy - g * u, x = sx + vx * u, y = sy - vy * u + 0.5 * g * u * u, l = Math.hypot(vx, v) || 1, e = r * (1.6 + 2.2 * l);
          blade(out, WET, x - (vx / l) * e, y + (v / l) * e, x + (vx / l) * r, y - (v / l) * r, r * 1.5, 0.72);
        } else if (u < tl + 420) {
          const k = (u - tl) / 420;
          blob(out, thin(DARK, 0.3 * (1 - k)), sx + vx * tl, land, r * (1.4 + 1.6 * ease.out(k)), r * 0.5);
        }
      }
      return u < 1300;
    }
    case "gauntlet": {
      // An old one put down on the ground; there once it is painted.
      const pic = LEAVES["foe/loy/gauntlet"];
      if (pic === undefined) return true;
      const w = b.size * 0.25, h = (w * pic.h) / pic.w, y = Math.min(b.y, (b.room?.foot ?? Infinity) - h);
      cut(out, "foe/loy/gauntlet", [-w, -h, w, -h, w, h, -w, h].map((v, i) => (i % 2 === 0 ? b.x + d * v : y + v)), [0, 0, 1, 0, 1, 1, 0, 1], 1);
      return true;
    }
    case "litter": {
      // Off the ground where the blow is felt, and down again: a leaf turns over as it comes, a crumb drops.
      const g = LITTER[b.ground ?? ""] ?? WOOD, n = Math.round(4 + 20 * b.force), small = b.room === undefined ? 1 : clamp(b.room.deep / 26, 0.45, 1);
      let left = false;
      for (let i = 0; i < n; i++) {
        const ink = g.bits[Math.floor(rnd() * g.bits.length)]!, side = d === 0 || rnd() < 0.3 ? (rnd() < 0.5 ? -1 : 1) : d, x0 = b.x + (rnd() - 0.5) * b.size * 0.5, low = rnd(), size = (g.leaf ? 7 + 8 * rnd() : 2.5 + 5 * rnd()) * (0.7 + 0.4 * b.force) * small, land = lain(b, size, low), v = u - 60 * rnd(), spin = rnd() * 6.3, turns = 0.005 + 0.01 * rnd();
        if (v < 0) { left = true; continue; }
        if (!g.leaf) {
          const at = thrown(x0, land - 4, side * (0.04 + 0.4 * rnd()) * (0.4 + b.force), (0.25 + 0.7 * rnd()) * (0.4 + b.force), land, 0.01, v);
          if (at.down && v > 1100) continue;
          left = true;
          blob(out, ink, at.x, at.y, size, size * 0.75, spin, 5);
          continue;
        }
        const up = 170 + 150 * rnd(), high = b.size * (0.08 + 0.5 * rnd()) * (0.3 + b.force), over = side * b.size * (0.05 + 0.45 * rnd()) * (0.3 + b.force), sinks = 0.09 + 0.09 * rnd(), k = clamp(v / up), falls = Math.max(0, v - up);
        const y = Math.min(land, land - high * ease.out(k) + falls * sinks), down = y >= land && falls > 0, lies = down ? v - up - high / sinks : 0;
        if (lies > 700) continue;
        left = true;
        const x = x0 + over * ease.out(k) + 12 * Math.sin(Math.min(falls, high / sinks) * 0.009 + spin) * clamp(falls / 200), a = spin + (down ? 0 : v * turns), open = down ? 0.4 : 0.16 + 0.5 * Math.abs(Math.cos(v * turns * 1.6 + spin)), c = Math.cos(a), sn = Math.sin(a);
        out.poly([[-1, 0], [-0.35, 0.55], [0.4, 0.5], [1, 0], [0.4, -0.5], [-0.35, -0.55]].flatMap(([p, q]) => [x + (p! * c - q! * open * sn) * size, y + (p! * sn + q! * open * c) * size]), thin(ink, 1 - clamp((lies - 350) / 350)));
      }
      return left;
    }
    case "sand": case "spray": {
      const go = b.to ?? { x: b.x + d * 400, y: b.y, ms: 200 }, jet = b.kind === "spray", n = jet ? 34 : 54, ink = jet ? STEAM : SAND;
      for (let i = 0; i < n; i++) {
        const late = rnd() * go.ms * 0.55, k = (u - late) / (go.ms * 0.62), spread = (rnd() - 0.5) * (jet ? 110 : 150), r = jet ? 5 + 13 * rnd() : 3 + 7 * rnd() * rnd(), lift = jet ? 6 : 120 + 60 * rnd();
        if (k <= 0) continue;
        if (k < 1) {
          const x = b.x + (go.x - b.x) * k, y = b.y + (go.y - b.y) * k + spread * k - lift * 4 * k * (1 - k);
          blade(out, i % 5 === 0 ? thin(DARK, 0.7) : ink, x - d * r * (jet ? 5 : 2.6), y - (spread * 0.02 + (jet ? 0 : lift * 0.02 * (1 - 2 * k))), x + d * r, y, r * (jet ? 1.2 : 1), 0.75);
        } else if (jet) {
          const q = (k - 1) * 0.5;
          if (q < 1) blob(out, thin(STEAM, 0.5 * (1 - q)), go.x - d * 40 * q + spread * 0.6, go.y + spread * 0.7 - 90 * q, r * (1.4 + 2 * q), r * (1.1 + 1.6 * q));
        } else {
          const at = thrown(go.x, go.y + spread * 0.5, (rnd() - 0.6) * 0.35 * d, 0.3 * rnd(), floor - 6 + 26 * rnd(), 0, u - late - go.ms * 0.62);
          if (!at.down || u < 1100) blob(out, ink, at.x, at.y, r * 0.5, r * (at.down ? 0.25 : 0.5), 0, 5);
        }
      }
      return u < 1300;
    }
    case "vinegar": {
      // Out in one spurt, over its back in a bow, and it breaks where it meets her and runs down.
      const go = b.to ?? { x: b.x + d * 400, y: b.y, ms: 200 }, bow = Math.abs(go.x - b.x) * 0.13, s = clamp(b.size / 360, 0.5, 1.3);
      for (let i = 0; i < 46; i++) {
        const late = (i / 46) * go.ms * 0.8, k = (u - late) / go.ms, wide = (rnd() - 0.5) * 2, r = (3.5 + 7 * rnd() * rnd()) * s, ink = i % 6 === 0 ? DARK : i % 3 === 0 ? PALE : VINEGAR, away = rnd(), runs = rnd();
        if (k <= 0) continue;
        if (k < 1) {
          const at = (q: number): readonly [number, number] => [b.x + (go.x - b.x) * q, b.y + (go.y - b.y) * q + wide * (6 + 34 * q) * s - bow * 4 * q * (1 - q)], [x, y] = at(k), [x0, y0] = at(Math.max(0, k - 0.05 - 0.05 * away));
          blade(out, ink, x0, y0, x, y, r * 1.5, 0.8);
          continue;
        }
        const v = u - late - go.ms, x = go.x + wide * 26 * s, y = go.y + wide * 34 * s;
        if (i % 2 === 0) {
          const f = thrown(x, y, -d * (0.05 + 0.3 * away) * s, (0.15 + 0.4 * runs) * s, floor - 4 + 20 * away * s, 0, v);
          if (!f.down) blob(out, ink, f.x, f.y, r * 0.8, r * 0.8, 0, 5);
          else if (v < 1100) blob(out, thin(ink, 1 - clamp((v - 700) / 400)), f.x, f.y, r * 1.3, r * 0.35, 0, 5);
        } else if (v < 900) blob(out, thin(ink, 1 - clamp((v - 500) / 400)), x, Math.min(floor - r, y + v * (0.05 + 0.13 * runs) * s), r * 0.85, r * (1.2 + v * 0.0024), 0, 6);
      }
      return u < go.ms * 1.8 + 1100;
    }
    case "nail": {
      const s = b.size, hx = b.x + 0.022 * s, hy = b.y - 0.016 * s;
      blade(out, INK, b.x - 0.03 * s, b.y + 0.016 * s, hx, hy, 0.024 * s, 0.6);
      blob(out, INK, hx, hy, 0.015 * s, 0.021 * s, 0);
      blob(out, IRON, hx + 0.001 * s, hy - 0.001 * s, 0.01 * s, 0.015 * s, 0);
      return true;
    }
    case "dart": {
      const go = b.to ?? { x: b.x + d * 400, y: b.y, ms: 40 };
      const k = part(u, 0, go.ms), back = part(u, go.ms + 150, go.ms + 290);
      if (back >= 1) return false;
      const hx = b.x + (go.x + d * 30 - b.x) * (k - back), hy = b.y + (go.y - b.y) * (k - back);
      blade(out, DARK, b.x, b.y, hx, hy, 22, 0.2);
      blade(out, PALE, b.x, b.y - 2, hx - d * 14, hy - 1, 11, 0.2);
      return true;
    }
  }
}
