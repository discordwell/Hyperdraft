// What flies, splashes, breaks off and is drawn where a blow lands: each a burst with a beginning, laid out as flat
// shapes at a moment. A burst's pieces are thrown by its own dice, and where each is follows from the time alone, so a
// held clock shows the same picture twice. Pieces of a figure are cut out of its own picture, and what falls stays on
// the ground until the fight is over.

import type { Mark } from "./blows.ts";
import { clamp, dice, ease, part } from "./shape.ts";

export type Burst = {
  readonly kind: "mark" | "chips" | "drops" | "dust" | "seat" | "limb" | "claw" | "sand" | "spray" | "dart" | "jar" | "crack";
  readonly t: number; readonly x: number; readonly y: number;
  readonly dir: number; readonly force: number; readonly size: number; readonly seed: number;
  readonly mark?: Mark;
  /** A blow the shell held. */
  readonly held?: boolean;
  /** The picture its pieces are cut from, how many, and whether they are great ones. */
  readonly of?: string; readonly n?: number; readonly big?: boolean;
  /** The ground they fall on. */
  readonly floor?: number;
  readonly to?: { readonly x: number; readonly y: number; readonly ms: number };
  /** It stays where it fell. */
  readonly lies?: boolean;
};

/** An ink: red, green, blue and how solid, 0 to 1. */
export type Ink = readonly [number, number, number, number];
export type Sink = {
  /** A convex shape of one ink: x, y, x, y, ... */
  poly(points: readonly number[], ink: Ink): void;
  /** A convex piece of a picture: its corners, and where each is in the picture. */
  piece(pic: string, points: readonly number[], uvs: readonly number[], shade: number): void;
};

const DARK: Ink = [0.075, 0.095, 0.11, 1];
const PALE: Ink = [0.985, 0.97, 0.92, 1];
const BONE: Ink = [0.9, 0.85, 0.72, 1];
const DUST: Ink = [0.83, 0.78, 0.68, 0.9];
const WET: Ink = [0.88, 0.92, 0.91, 0.62];
const BLUE: Ink = [0.29, 0.38, 0.5, 1];
const SAND: Ink = [0.8, 0.7, 0.5, 1];
const STEAM: Ink = [0.93, 0.9, 0.78, 0.85];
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

// ---- where a blow lands ---------------------------------------------------------------------------------------------

function mark(b: Burst, u: number, out: Sink): void {
  const d = b.dir || 1, r = b.size * (0.34 + 0.4 * b.force), rnd = dice(b.seed), { x, y } = b;
  if (b.held === true) {
    // The shell holds: it glances off, two ribs of light where it struck.
    const k = clamp(u / 190);
    if (k < 1) for (let i = 0; i < 2; i++) blade(out, i === 0 ? DARK : PALE, x + d * (14 + i * 9) * (1 + k), y - r * (0.5 + 0.3 * k), x + d * (14 + i * 9) * (1 + k), y + r * (0.5 + 0.3 * k), (13 - i * 4) * (1 - k), 0.5, -d * r * 0.24);
  }
  switch (b.mark) {
    case "crush": {
      if (u < 90) {
        const p: number[][] = [], n = 9, big = r * (u < 40 ? 0.62 : 0.4);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + rnd(), l = big * (0.55 + 0.75 * rnd());
          p.push([x + Math.cos(a - 0.3) * big * 0.32, y + Math.sin(a - 0.3) * big * 0.32, x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.3) * big * 0.32, y + Math.sin(a + 0.3) * big * 0.32]);
        }
        blob(out, PALE, x, y, big * 0.4, big * 0.4);
        for (const q of p) out.poly(q, PALE);
      }
      const k = clamp(u / 210);
      if (k >= 1) return;
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + 0.5 * rnd(), way = 1 + 0.5 * Math.cos(a) * d, near = r * (0.42 + 0.6 * ease.out(k)) * way, l = r * (0.4 + 0.45 * rnd()) * (1 - ease.in(k)) * way;
        blade(out, DARK, x + Math.cos(a) * near, y + Math.sin(a) * near * 0.86, x + Math.cos(a) * (near + l), y + Math.sin(a) * (near + l) * 0.86, 15 * (0.6 + b.force) * (1 - k), 0.22);
      }
      return;
    }
    case "snip": {
      const k = clamp(u / 150);
      if (k >= 1) return;
      const l = r * 1.15, tilt = (rnd() - 0.5) * 1.1 - 0.35 * d, ax = Math.cos(tilt) * l, ay = Math.sin(tilt) * l, from = -1 + 1.2 * ease.in(k);
      blade(out, DARK, x + ax * from, y + ay * from, x + ax, y + ay, 15 * (1 - k * 0.8), 0.62, 26 * d);
      blade(out, PALE, x + ax * (from + 0.1), y + ay * (from + 0.1), x + ax * 0.92, y + ay * 0.92, 7 * (1 - k * 0.8), 0.62, 26 * d);
      return;
    }
    case "stab": {
      const k = clamp(u / 190);
      if (k >= 1) return;
      const l = r * 1.7;
      blade(out, DARK, x - d * l * (0.8 - 0.7 * k), y - 4, x + d * l * (0.5 + 0.35 * k), y + 3, 19 * (1 - k), 0.72);
      blade(out, PALE, x - d * l * (0.6 - 0.55 * k), y - 3, x + d * l * (0.42 + 0.3 * k), y + 2, 8 * (1 - k), 0.72);
      for (let i = -1; i <= 1; i += 2) blade(out, DARK, x + d * 6, y + i * 12, x + d * r * (0.35 + 0.4 * k), y + i * r * (0.3 + 0.35 * k), 9 * (1 - k), 0.3);
      return;
    }
    case "bite": {
      // Two jaws shut across it from above and below, and the nip where they meet.
      const r = 0.62 * b.size * (0.34 + 0.4 * b.force), shut = ease.in(clamp(u / 45)), k = clamp((u - 60) / 140);
      if (k >= 1) return;
      for (const up of [-1, 1]) {
        const hx = x - d * r * 0.5, hy = y + up * r * (0.95 - 0.25 * shut), tx = x + d * r * 0.3, ty = y + up * r * (0.75 - 0.72 * shut);
        blade(out, DARK, hx, hy, tx, ty, r * 0.24 * (1 - k), 0.35, up * d * r * 0.34);
        blade(out, PALE, hx + d * r * 0.1, hy, tx, ty, r * 0.07 * (1 - k), 0.35, up * d * r * 0.34);
      }
      for (let i = 0; shut >= 1 && i < 5; i++) {
        const a = -1.1 + i * 0.55 + 0.2 * rnd(), near = r * (0.2 + 0.5 * ease.out(k));
        blade(out, DARK, x + d * (r * 0.3 + Math.cos(a) * near), y + Math.sin(a) * near, x + d * (r * 0.3 + Math.cos(a) * (near + r * 0.3 * (1 - k))), y + Math.sin(a) * (near + r * 0.3 * (1 - k)), 9 * (1 - k), 0.3);
      }
      return;
    }
    case "butt": {
      const k = clamp(u / 200);
      if (k >= 1) return;
      if (u < 50) blob(out, PALE, x, y, r * 0.3, r * 0.34);
      for (let i = 0; i < 6; i++) {
        const a = -1.25 + i * 0.5 + 0.2 * rnd(), near = r * (0.34 + 0.45 * ease.out(k));
        blade(out, DARK, x + d * Math.cos(a) * near, y + Math.sin(a) * near, x + d * Math.cos(a) * (near + r * 0.42 * (1 - k)), y + Math.sin(a) * (near + r * 0.42 * (1 - k)), 12 * (1 - k), 0.3);
      }
      return;
    }
    case "shove": case "press": {
      const k = clamp(u / 270), flat = b.mark === "press" ? 0.5 : 1;
      if (k >= 1) return;
      for (let i = 0; i < 3; i++) {
        const far = r * (0.18 + 0.24 * i + 0.65 * ease.out(k)), h = r * (0.95 - 0.2 * i) * flat;
        blade(out, i === 1 ? PALE : DARK, x + d * far, y - h, x + d * far, y + h * (b.mark === "press" ? 1.6 : 0.9), (20 - 5 * i) * (1 - k), 0.5, -d * h * 0.42);
      }
      return;
    }
    case "rake": {
      for (let i = 0; i < 3; i++) {
        const k = clamp((u - i * 22) / 190);
        if (k <= 0 || k >= 1) continue;
        const l = r * 1.1, oy = (i - 1) * r * 0.36, from = -1 + 1.3 * ease.in(k);
        blade(out, DARK, x - d * l * -from * 1, y + oy + from * l * 0.3, x + d * l, y + oy + l * 0.34, 15 * (1 - k * 0.7), 0.6, -d * 24);
        blade(out, PALE, x + d * l * (from + 0.12), y + oy + (from + 0.12) * l * 0.3, x + d * l * 0.9, y + oy + l * 0.3, 6 * (1 - k * 0.7), 0.6, -d * 24);
      }
      return;
    }
    case "splash": {
      const k = clamp(u / 260);
      if (k >= 1) return;
      for (let i = 0; i < 12; i++) {
        const a = -Math.PI / 2 + (rnd() - 0.5) * 3.4, near = r * (0.2 + 0.7 * ease.out(k)) * (0.6 + 0.6 * rnd());
        blade(out, i % 3 === 0 ? DARK : BONE, x + Math.cos(a) * near, y + Math.sin(a) * near + 60 * k * k, x + Math.cos(a) * (near + 34 * (1 - k)), y + Math.sin(a) * (near + 34 * (1 - k)) + 60 * k * k, 11 * (1 - k), 0.7);
      }
      return;
    }
    default: return;
  }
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

const LIMB = { limb: { of: "hero/jab", box: [0.56, 0.12, 1, 0.3] }, claw: { of: "hero/idle", box: [0, 0.4, 0.5, 0.78] } } as const;

/** Lays a burst at the moment `t`; false once there is nothing left of it. */
export function lay(b: Burst, t: number, out: Sink): boolean {
  const u = t - b.t;
  if (u < 0) return true;
  const rnd = dice(b.seed * 7919 + 13), floor = b.floor ?? b.y, d = b.dir;
  switch (b.kind) {
    case "mark": mark(b, u, out); return u < 320;
    case "chips": {
      const n = b.n ?? 6;
      for (let i = 0; i < n; i++) {
        const size = b.size * (b.big === true ? 0.07 + 0.05 * rnd() : 0.026 + 0.038 * rnd()), way = d === 0 ? (rnd() < 0.5 ? -1 : 1) : d;
        const at = thrown(b.x + (rnd() - 0.5) * b.size * 0.16, b.y + (rnd() - 0.5) * b.size * 0.3, way * (0.08 + 0.55 * rnd()) * (0.5 + b.force), (0.25 + 0.75 * rnd()) * (0.5 + b.force * 0.7), floor - 12 + 34 * rnd(), (rnd() - 0.5) * 0.03, u);
        const cu = 0.36 + 0.28 * rnd(), cv = 0.26 + 0.36 * rnd(), sides = 5, flat = at.down ? 0.42 : 0.55 + 0.45 * Math.abs(Math.cos(at.turn * 1.7)), p: number[] = [], q: number[] = [];
        for (let j = 0; j < sides; j++) {
          const a = (j / sides) * Math.PI * 2, r = 0.62 + 0.5 * rnd(), cx = Math.cos(a) * r, cy = Math.sin(a) * r;
          const X = cx * Math.cos(at.turn) - cy * Math.sin(at.turn), Y = cx * Math.sin(at.turn) + cy * Math.cos(at.turn);
          p.push(at.x + X * size, at.y + Y * size * flat);
          q.push(cu + cx * 0.05, cv + cy * 0.05);
        }
        if (at.down) blob(out, thin(DARK, 0.35), at.x + 3, at.y + size * 0.32, size * 0.9, size * 0.26);
        out.piece(b.of ?? "hero/idle", p, q, at.down ? 0.86 : 1.06);
      }
      return true;
    }
    case "limb": case "claw": {
      const src = LIMB[b.kind], [u0, v0, u1, v1] = src.box, w = b.size * (b.kind === "limb" ? 0.3 : 0.36), h = b.size * (b.kind === "limb" ? 0.13 : 0.32);
      let x = b.x, y = b.y, turn = 0, down = false;
      const go = b.to;
      if (go !== undefined && u < go.ms) {
        const k = u / go.ms;
        x = b.x + (go.x - b.x) * k;
        y = b.y + (go.y - b.y) * k - 90 * 4 * k * (1 - k);
        turn = d * u * 0.034;
      } else {
        const at = go === undefined ? thrown(b.x, b.y, d * 0.16, 0.5, floor + 10, d * 0.011, u) : thrown(go.x, go.y, -d * 0.2, 0.42, floor + 14, -d * 0.012, u - go.ms);
        x = at.x; y = at.y; down = at.down;
        turn = down ? Math.round(at.turn / Math.PI) * Math.PI + 0.12 : at.turn;
      }
      const c = Math.cos(turn), s = Math.sin(turn), p: number[] = [];
      if (down) blob(out, thin(DARK, 0.35), x + 8, y + h * 0.36, w * 0.5, h * 0.2);
      for (const [px, py] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] as const) p.push(x + px * w * c - py * h * s, y + (px * w * s + py * h * c) * (down ? 0.75 : 1));
      out.piece(src.of, p, [u0, v0, u1, v0, u1, v1, u0, v1], 1);
      return true;
    }
    case "jar": {
      // It turns over as it goes, breaks where it lands, and what was in it goes on.
      const go = b.to;
      if (go === undefined) return false;
      if (u < go.ms) {
        const k = u / go.ms, x = b.x + (go.x - b.x) * k, y = b.y + (go.y - b.y) * k - 120 * 4 * k * (1 - k), a = d * u * 0.02, c = Math.cos(a), s = Math.sin(a), w = b.size * 0.032, h = b.size * 0.046;
        const box = (x0: number, y0: number, x1: number, y1: number, ink: Ink): void => out.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].flatMap(([p, q]) => [x + p! * c - q! * s, y + p! * s + q! * c]), ink);
        box(-w, -h * 0.55, w, h, DARK);
        box(-w * 0.62, -h, w * 0.62, -h * 0.5, BONE);
        box(-w * 0.62, -h * 0.1, w * 0.62, h * 0.55, PALE);
        return true;
      }
      const k = clamp((u - go.ms) / 420);
      for (let i = 0; i < 12; i++) {
        const a = rnd() * Math.PI * 2, far = b.size * 0.2 * (0.4 + rnd()) * ease.out(k);
        blob(out, thin(i % 3 === 0 ? DARK : STEAM, 1 - k), go.x + Math.cos(a) * far, go.y + Math.sin(a) * far + 70 * k * k, 7 * (1 - 0.5 * k), 6 * (1 - 0.5 * k), a, 5);
      }
      return k < 1;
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
        const land = floor - 8 + 30 * rnd(), g = 0.0031, tl = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, land - sy))) / g;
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
    case "dust": {
      const n = Math.round(5 + 8 * b.force), ms = 420 + 380 * b.force;
      const k = u / ms;
      if (k >= 1) return false;
      for (let i = 0; i < n; i++) {
        const side = d === 0 ? (i % 2 === 0 ? 1 : -1) : rnd() < 0.8 ? d : -d, far = b.size * (0.1 + 0.6 * rnd()) * b.force * ease.out(k), r = b.size * (0.03 + 0.05 * rnd()) * (0.5 + b.force) * Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.2));
        blob(out, thin(DUST, 0.55 + 0.4 * rnd()), b.x + side * (b.size * 0.14 * rnd() + far), b.y - r * 0.4 - b.size * 0.05 * k * rnd() + 8 * (rnd() - 0.3), r * 1.5, r * 0.75, rnd() * 3);
      }
      return true;
    }
    case "seat": {
      // The plates go home, one lapped on the next.
      for (let i = 0; i < 3; i++) {
        const k = clamp((u - i * 38) / 170);
        if (k <= 0 || k >= 1) continue;
        const w = b.size * (0.42 - 0.13 * ease.out(k)), y = b.y - b.size * 0.16 + i * b.size * 0.15;
        blade(out, BLUE, b.x - w, y, b.x + w, y, 22 * (1 - k * 0.6) * (0.6 + 0.6 * b.force), 0.5, b.size * 0.1);
        blade(out, PALE, b.x - w, y - 4, b.x + w, y - 4, 7 * (1 - k), 0.5, b.size * 0.1);
      }
      return u < 300;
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
