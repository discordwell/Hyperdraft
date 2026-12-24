// How ships drive: an even bend of so many spaces, and a rim that sweeps along whoever reaches it. Everything here is
// written into buffers that are used again, because the players drive some hundred thousand of these a second.

import { K } from "./numbers.ts";

export const RAD = Math.PI / 180;
/** Three places after the point: what a state keeps. Never minus nought, which a save does not keep. */
export const r3 = (v: number): number => Math.round(v * 1000) / 1000 + 0;
export const norm = (h: number): number => { const a = h % 360; return (a > 180 ? a - 360 : a <= -180 ? a + 360 : a) + 0; };

const MAXN = 160;
/** A drive in steps: where the ship is after each, its heading in radians, and that heading's cosine and sine. */
export type Drive = { n: number; ds: number; readonly x: Float64Array; readonly y: Float64Array; readonly h: Float64Array; readonly c: Float64Array; readonly s: Float64Array };
export const newDrive = (): Drive => ({ n: 0, ds: 0, x: new Float64Array(MAXN), y: new Float64Array(MAXN), h: new Float64Array(MAXN), c: new Float64Array(MAXN), s: new Float64Array(MAXN) });

/** A drive of `len` spaces that bends by `turn` degrees along it; `back`: and then the same way back, tail first turned round. */
export function drive(b: Drive, x: number, y: number, heading: number, len: number, turn: number, back = false): Drive {
  const n = Math.max(4, Math.min(MAXN / 2 - 1, Math.ceil(len / 0.45)));
  const ds = len / n;
  const half = (turn * RAD) / n / 2;
  const rc = Math.cos(half);
  const rs = Math.sin(half);
  const A2 = K.A * K.A;
  const B2 = K.B * K.B;
  let h = heading * RAD;
  let c = Math.cos(h);
  let q = Math.sin(h);
  let t = 0;
  b.x[0] = x; b.y[0] = y; b.h[0] = h; b.c[0] = c; b.s[0] = q;
  for (let i = 1; i <= n; i++) {
    t = c * rc - q * rs; q = q * rc + c * rs; c = t;
    x += c * ds; y += q * ds;
    t = c * rc - q * rs; q = q * rc + c * rs; c = t;
    h += 2 * half;
    const e = (x * x) / A2 + (y * y) / B2;
    if (e > 1) {
      const k = 1 / Math.sqrt(e);
      x *= k; y *= k;
      let tx = -y / B2;
      let ty = x / A2;
      if (tx * c + ty * q < 0) { tx = -tx; ty = -ty; }
      const m = Math.hypot(tx, ty);
      c = tx / m; q = ty / m; h = Math.atan2(q, c);
    }
    b.x[i] = x; b.y[i] = y; b.h[i] = h; b.c[i] = c; b.s[i] = q;
  }
  b.n = n; b.ds = ds;
  if (back) {
    for (let i = 1; i <= n; i++) {
      b.x[n + i] = b.x[n - i]!; b.y[n + i] = b.y[n - i]!; b.h[n + i] = b.h[n - i]! + Math.PI;
      b.c[n + i] = -b.c[n - i]!; b.s[n + i] = -b.s[n - i]!; b.n = n + i;
    }
  }
  return b;
}

/**
 * A change of lanes: as much of a bend one way as the other, so that it ends facing as it began. Who drives in lanes is
 * not swept along the rim: the road goes on there, and so does the ship.
 */
export function merge(b: Drive, x: number, y: number, heading: number, len: number, turn: number): Drive {
  const n = 2 * Math.max(2, Math.min(MAXN / 4 - 1, Math.ceil(len / 0.9)));
  const half = (turn * RAD) / (n / 2) / 2;
  let h = heading * RAD;
  b.x[0] = x; b.y[0] = y; b.h[0] = h; b.c[0] = Math.cos(h); b.s[0] = Math.sin(h);
  b.ds = len / n;
  b.n = n;
  for (let i = 1; i <= n; i++) {
    const by = i <= n / 2 ? half : -half;
    x += Math.cos(h + by) * b.ds; y += Math.sin(h + by) * b.ds;
    h += 2 * by;
    b.x[i] = x; b.y[i] = y; b.h[i] = h; b.c[i] = Math.cos(h); b.s[i] = Math.sin(h);
    if (rim(x, y) >= 1) { b.n = i; break; }
  }
  return b;
}
/** The way of something that nobody steers: straight on, and off the rim as a ball goes. It is wide, so it turns back before the rim. */
export function bounce(b: Drive, x: number, y: number, heading: number, len: number): Drive {
  const n = Math.max(4, Math.min(MAXN / 2 - 1, Math.ceil(len / 0.45)));
  let c = Math.cos(heading * RAD);
  let q = Math.sin(heading * RAD);
  b.ds = len / n;
  b.n = n;
  for (let i = 0; i <= n; i++) {
    if (i > 0) { x += c * b.ds; y += q * b.ds; }
    const nx = x / (K.A * K.A);
    const ny = y / (K.B * K.B);
    const m = Math.hypot(nx, ny);
    const out = (c * nx + q * ny) / (m || 1);
    if (rim(x, y) > 0.78 && out > 0) { c -= (2 * out * nx) / m; q -= (2 * out * ny) / m; }
    b.x[i] = x; b.y[i] = y; b.c[i] = c; b.s[i] = q; b.h[i] = Math.atan2(q, c);
  }
  return b;
}
/** How much a change of lanes bends each way, to end so far to the side of where it began. */
export function bendFor(aside: number, len: number): number {
  const q = Math.min(0.59, Math.abs(aside) / len);
  let t = 2 * q;
  for (let i = 0; i < 5; i++) t = 2 * q + t ** 3 / 12;
  return (Math.sign(aside) * Math.round((t / RAD) * 10)) / 10 + 0;
}
/** The way a driver has planned. */
export const course = (b: Drive, at: { readonly x: number; readonly y: number; readonly h: number }, p: { readonly len: number; readonly turn: number; readonly lane?: 1; readonly bounce?: 1 }): Drive =>
  p.bounce ? bounce(b, at.x, at.y, at.h, p.len) : p.lane ? merge(b, at.x, at.y, at.h, p.len, p.turn) : drive(b, at.x, at.y, at.h, p.len, p.turn);

/** The drive as x, y, heading, x, y, heading and so on, up to a step. */
export function pathOf(b: Drive, upto = b.n): number[] {
  const p: number[] = [];
  for (let i = 0; i <= upto; i++) p.push(r3(b.x[i]!), r3(b.y[i]!), r3(b.h[i]! / RAD));
  return p;
}

/** Where a ship on a drive comes beside a place: the step, or -1; then which side it is on (0 left, 1 right) and how far from the middle. */
export const beside = { side: 0, gap: 0 };
export function abeam(b: Drive, x: number, y: number, last = b.n): number {
  for (let k = 0; k <= last; k++) {
    const c = b.c[k]!;
    const s = b.s[k]!;
    const dx = x - b.x[k]!;
    const dy = y - b.y[k]!;
    const along = dx * c + dy * s;
    if ((along <= 0 && along >= -K.HALF) || (k === last && along > 0 && along <= K.HALF)) {
      const across = dy * c - dx * s;
      beside.side = across < 0 ? 0 : 1;
      beside.gap = Math.abs(across);
      return k;
    }
  }
  return -1;
}

/** How far ahead a round thing stands in line with a front, or -1. The heading is in radians. */
export function ahead(x: number, y: number, h: number, tx: number, ty: number, tr: number, reach: number): number {
  const c = Math.cos(h);
  const s = Math.sin(h);
  const dx = tx - x;
  const dy = ty - y;
  const along = dx * c + dy * s;
  return along > 0 && along - tr <= reach && Math.abs(dy * c - dx * s) <= 0.25 + tr ? along : -1;
}

/** Where a front or a back looks, against the way a ship goes. */
export const LOOKS = { bow: 0, stern: Math.PI } as const;

export type Side = "port" | "starboard" | "bow" | "stern";
export const SIDES: readonly Side[] = ["port", "starboard", "bow", "stern"];

/** One bit for each side, for a set of them in a number. */
export const bit = (side: Side): number => 1 << SIDES.indexOf(side);

/** The side of a ship that faces a place. */
export function sideOf(x: number, y: number, heading: number, fx: number, fy: number): Side {
  const h = heading * RAD;
  const dx = fx - x;
  const dy = fy - y;
  const along = dx * Math.cos(h) + dy * Math.sin(h);
  const across = dy * Math.cos(h) - dx * Math.sin(h);
  return Math.abs(across) >= Math.abs(along) ? (across < 0 ? "port" : "starboard") : along > 0 ? "bow" : "stern";
}

/** Whether a place lies outside the rim, by how much: 1 is the rim itself. */
export const rim = (x: number, y: number): number => (x * x) / (K.A * K.A) + (y * y) / (K.B * K.B);

/** Whether the way between two places crosses a line of x, y, x, y and so on. */
export function crosses(p: readonly number[], x1: number, y1: number, x2: number, y2: number): boolean {
  for (let i = 0; i + 3 < p.length; i += 2) {
    const ax = p[i]!;
    const ay = p[i + 1]!;
    const bx = p[i + 2]!;
    const by = p[i + 3]!;
    const d1 = (x2 - x1) * (ay - y1) - (y2 - y1) * (ax - x1);
    const d2 = (x2 - x1) * (by - y1) - (y2 - y1) * (bx - x1);
    const d3 = (bx - ax) * (y1 - ay) - (by - ay) * (x1 - ax);
    const d4 = (bx - ax) * (y2 - ay) - (by - ay) * (x2 - ax);
    if (d1 * d2 < 0 && d3 * d4 < 0) return true;
  }
  return false;
}
