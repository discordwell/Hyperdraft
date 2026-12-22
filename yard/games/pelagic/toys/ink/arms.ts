// Maren's reaching arms: one for each card her next ink takes. At rest only their curled ends show behind her head, so
// what the next ink costs can be counted; with a card in the hand they come up and hold out a hook each; one that has a
// card goes round it. An arm is one line from her body to its end whatever it does, so it is never seen to change.
// Everything here is told what to draw and keeps nothing.

import type { Measure, Pt } from "../../client/board/measure.ts";
import { TAU, clamp, lerp, smooth } from "../../client/board/measure.ts";

type G = CanvasRenderingContext2D;

/** Her own colours, as the stage's light makes them (skin/cephalopods.ts `maren`). */
const SKIN = { line: "#571a73", rim: "#b8a0b4", body: "#93688a", lit: "#a97e9e", glint: "#f5d4ec", spot: "#73506a", sucker: "#ecc9e0", hollow: "#b27f9f" } as const;

/** Where a card rests in an arm, and how big it is there, in the stage's units; `s` is against the hand's card. */
export type Slot = Pt & { readonly w: number; readonly h: number; readonly s: number; readonly rot: number; readonly side: 1 | -1 };

/** Her head's middle and size: what hides the arms at rest. */
const head = (m: Measure): Pt & { readonly r: number } => ({ x: m.maren.x - 40, y: m.maren.y - 60, r: 60 });

/** The arms' places over her head, `n` of them side by side; past what there is room for they overlap. */
export function slotsAt(n: number, m: Measure): readonly Slot[] {
  const s = m.phone ? 0.5 : 0.62;
  const w = (120 * s) / m.k;
  const h = (170 * s) / m.k;
  const step = n < 2 ? 0 : Math.min(w * 1.16, (m.phone ? 520 : 470) / (n - 1));
  const y = Math.max(h / 2 + 16, m.maren.y - 200 - h / 2);
  const mid = m.maren.x + (n === 1 ? 46 : 14);
  return Array.from({ length: n }, (_, i) => {
    const d = i - (n - 1) / 2;
    return { x: Math.max(w / 2 + 10, mid - ((n - 1) * step) / 2 + 0) + i * step, y: y + Math.abs(d) * Math.abs(d) * (m.phone ? 5 : 9), w, h, s, rot: d * 0.05, side: d < 0 ? -1 : 1 };
  });
}

const cubic = (a: Pt, b: Pt, c: Pt, d: Pt, t: number): Pt => {
  const u = 1 - t;
  return { x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x, y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y };
};
const LONG = 30;
const TURN = 24;
/** The point of an arm from which it is before what it holds, not behind it. */
export const FRONT = LONG + 9;

/** An arm's shape: `up` out of hiding (0 to 1), `hold` round its card. `i` of `n`, `lean` where its end is drawn to. */
export function reach(i: number, n: number, m: Measure, slot: Slot, o: { readonly up: number; readonly hold: number; readonly low: number; readonly lean: Pt; readonly clock: number }): Pt[] {
  const hd = head(m);
  const { side } = slot;
  const root = { x: m.maren.x - 18 + side * 10, y: m.maren.y - 16 };
  const spread = Math.min(0.52, 1.9 / Math.max(1, n - 1));
  const a = n === 1 ? 0.5 : (i - (n - 1) / 2) * spread + 0.12;
  // At rest: a small curl over the top of her head, nodding.
  const nod = Math.sin(o.clock * 1.5 + i * 1.9);
  const R = hd.r + 17 - 17 * o.low + 2.5 * nod * (1 - o.low);
  const small = 12.5;
  const curlSide = a < 0 ? -1 : 1;
  const c0 = { x: hd.x + Math.sin(a) * R, y: hd.y - Math.cos(a) * R };
  const rest = (u: number): Pt => {
    // Up out of the head's edge along the outer side, then round.
    const foot = { x: c0.x - curlSide * small * Math.cos(a) * 0.9 - Math.sin(a) * 34, y: c0.y - curlSide * small * Math.sin(a) * 0.9 + Math.cos(a) * 34 };
    const t = u * (LONG + TURN);
    if (t <= LONG) return cubic(root, { x: lerp(root.x, foot.x, 0.4), y: lerp(root.y, foot.y, 0.5) }, foot, { x: c0.x - curlSide * small * Math.cos(a), y: c0.y - curlSide * small * Math.sin(a) }, t / LONG);
    const q = ((t - LONG) / TURN) * TAU * 0.84;
    const r = small * (1 - 0.52 * (q / (TAU * 0.84)));
    const p = -Math.PI / 2 + q;
    // Round `c0`, in the head's own turn there.
    const x = curlSide * r * Math.sin(p);
    const y = -r * Math.cos(p);
    return { x: c0.x + x * Math.cos(a) - y * Math.sin(a), y: c0.y + x * Math.sin(a) + y * Math.cos(a) };
  };
  // Out: up beside her head and into a hook under the slot, or behind its card and round it.
  const sway = Math.sin(o.clock * 1.15 + i * 2.1);
  const c = { x: slot.x + o.lean.x + 4 * sway * (1 - o.hold), y: slot.y + o.lean.y + 3 * Math.cos(o.clock * 1.4 + i) * (1 - o.hold) };
  const { w, h } = slot;
  const cr = Math.cos(slot.rot);
  const sr = Math.sin(slot.rot);
  const at = (x: number, y: number): Pt => ({ x: c.x + side * x * cr - y * sr, y: c.y + side * x * sr + y * cr });
  const r1 = Math.min(30, h * 0.24);
  const hook = (q: number): Pt => {
    const p = q * TAU * 0.8;
    const r = r1 * (1 - 0.5 * q ** 1.3);
    return { x: c.x + side * r * Math.sin(p), y: c.y + h * 0.16 + r * Math.cos(p) };
  };
  const arm = (end: Pt, into: Pt, t: number): Pt => cubic(root, { x: root.x + side * 112, y: root.y - 74 }, { x: end.x - into.x, y: end.y - into.y }, end, t);
  const lift = Math.max(70, (root.y - c.y) * 0.32);
  const open = (u: number): Pt => {
    const t = u * (LONG + TURN);
    return t <= LONG ? arm(hook(0), { x: side * 62, y: -lift * 0.5 }, t / LONG) : hook((t - LONG) / TURN);
  };
  const behind = at(w * 0.02, h * 0.5);
  const edge = at(w * 0.5 + 9, h * 0.22);
  const held = (u: number): Pt => {
    const t = u * (LONG + TURN);
    if (t <= LONG) return arm(behind, { x: side * 16, y: -lift }, t / LONG);
    if (t <= FRONT) return cubic(behind, at(w * 0.24, h * 0.36), at(w * 0.5 + 9, h * 0.42), edge, (t - LONG) / (FRONT - LONG));
    const v = (t - FRONT) / (LONG + TURN - FRONT);
    return v < 0.72 ? cubic(edge, at(w * 0.5 + 8, h * 0.05), at(w * 0.18, h * 0.04), at(-w * 0.18, h * 0.25), v / 0.72) : cubic(at(-w * 0.18, h * 0.25), at(-w * 0.34, h * 0.35), at(-w * 0.42, h * 0.24), at(-w * 0.33, h * 0.17), (v - 0.72) / 0.28);
  };
  const up = smooth(0, 1, o.up);
  return Array.from({ length: LONG + TURN + 1 }, (_, j) => {
    const u = j / (LONG + TURN);
    const p = rest(u);
    const q = open(u);
    const z = held(u);
    const x = lerp(q.x, z.x, o.hold);
    const y = lerp(q.y, z.y, o.hold);
    const wave = 5 * up * Math.sin(Math.PI * Math.min(1, u * 1.6)) * Math.sin(u * 9 - o.clock * 2.2 + i);
    return { x: lerp(p.x, x, up) + wave, y: lerp(p.y, y, up) };
  });
}

export type Tint = { readonly cols: readonly string[]; /** How far down from its end the colour has come, 0 to 1. */ readonly fill: number };

/** An arm drawn along its points, from `from` to `to` of them: line, body, light, spots and suckers, and a card's colour running down it. */
export function limb(g: G, pts: readonly Pt[], o: { readonly up: number; readonly clock: number; readonly side: 1 | -1; readonly alpha?: number; readonly dusk?: number; readonly tint?: Tint | null; readonly from?: number; readonly to?: number }): void {
  const n = pts.length - 1;
  const [from, to] = [o.from ?? 0, o.to ?? n];
  const base = lerp(15, 25, o.up);
  const wide = (u: number): number => (u < 0.56 ? lerp(base, lerp(12, 17, o.up), u / 0.56) : lerp(lerp(12, 17, o.up), 6.5, ((u - 0.56) / 0.44) ** 0.9));
  const way = pts.map((q, i) => {
    const a = pts[Math.max(0, i - 1)]!;
    const b = pts[Math.min(n, i + 1)]!;
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { ...q, nx: -(b.y - a.y) / d, ny: (b.x - a.x) / d, w: wide(i / n) / 2 };
  });
  const last = way[to]!;
  /** The band between two offsets of its half width, from its first point to its last; `out` more all round. */
  const band = (lo: number, hi: number, out = 0, i0 = from): Path2D => {
    const path = new Path2D();
    for (let i = i0; i <= to; i++) {
      const q = way[i]!;
      const d = q.w * hi + out;
      if (i === i0) path.moveTo(q.x + q.nx * d, q.y + q.ny * d);
      else path.lineTo(q.x + q.nx * d, q.y + q.ny * d);
    }
    for (let i = to; i >= i0; i--) {
      const q = way[i]!;
      const d = q.w * lo - out;
      path.lineTo(q.x + q.nx * d, q.y + q.ny * d);
    }
    path.closePath();
    return path;
  };
  const tip = (r: number): void => {
    if (to < n) return;
    g.beginPath();
    g.arc(last.x, last.y, r, 0, TAU);
    g.fill();
  };
  g.save();
  g.globalAlpha *= o.alpha ?? 1;
  g.fillStyle = SKIN.line;
  g.fill(band(-1, 1, 2.7));
  tip(last.w + 2.7);
  g.fillStyle = SKIN.rim;
  g.fill(band(-1, 1));
  tip(last.w);
  g.fillStyle = SKIN.body;
  g.fill(band(-0.8, 0.8));
  tip(last.w * 0.8);
  // The light comes from over her: on whichever side of the arm is up.
  for (const [k, thick, off, col, low] of [[1, 0.42, 0.24, SKIN.lit, -0.35], [2, 0.2, 0.36, SKIN.glint, 0.25]] as const) {
    g.strokeStyle = col;
    g.lineCap = "round";
    for (let i = from; i < to; i++) {
      const q = way[i]!;
      const r = way[i + 1]!;
      const face = -(q.nx * 0.42 + q.ny * 0.9);
      const s = Math.sign(face) || 1;
      const light = smooth(low, 1, Math.abs(face)) * (k === 2 ? 0.75 : 1);
      if (light < 0.04) continue;
      g.globalAlpha = (o.alpha ?? 1) * light;
      g.lineWidth = q.w * 2 * thick;
      g.beginPath();
      g.moveTo(q.x + q.nx * q.w * off * s * 2, q.y + q.ny * q.w * off * s * 2);
      g.lineTo(r.x + r.nx * r.w * off * s * 2, r.y + r.ny * r.w * off * s * 2);
      g.stroke();
    }
  }
  g.globalAlpha = (o.alpha ?? 1) * 0.8;
  g.fillStyle = SKIN.spot;
  for (let i = 5; i < n - 14; i += 5) if (i >= from && i <= to) {
    const q = way[i]!;
    const d = q.w * ((i / 5) % 2 === 0 ? 0.34 : -0.1);
    g.beginPath();
    g.ellipse(q.x + q.nx * d, q.y + q.ny * d, q.w * 0.34, q.w * 0.28, 0, 0, TAU);
    g.fill();
  }
  // Suckers, on the side it closes with.
  g.globalAlpha = (o.alpha ?? 1) * smooth(0.1, 0.5, o.up);
  for (let i = 12; i < n - 1; i += 2) if (i >= from && i <= to) {
    const q = way[i]!;
    const d = -o.side * q.w * 0.62;
    const [x, y] = [q.x - q.nx * d, q.y - q.ny * d];
    g.fillStyle = SKIN.sucker;
    g.beginPath();
    g.arc(x, y, q.w * 0.3, 0, TAU);
    g.fill();
    g.fillStyle = SKIN.hollow;
    g.beginPath();
    g.arc(x, y, q.w * 0.13, 0, TAU);
    g.fill();
  }
  const { tint } = o;
  if (tint != null && tint.fill > 0.02 && tint.cols.length > 0) {
    const top = Math.max(from, Math.round(n * (1 - tint.fill)));
    const k = tint.cols.length;
    for (let i = top; i < to; i++) {
      const q = way[i]!;
      const r = way[i + 1]!;
      const ahead = smooth(0, 7, i - n * (1 - tint.fill));
      // Two colours go round each other on the way down.
      for (let j = 0; j < k; j++) {
        const turn = (z: number): number => (k === 1 ? 0 : 0.42 * Math.sin(z * 0.62 + o.clock * 3 + (j * TAU) / k));
        const d0 = q.w * turn(i);
        const d1 = r.w * turn(i + 1);
        for (const [wd, al] of [[1.7, 0.32], [0.86, 0.95]] as const) {
          g.strokeStyle = tint.cols[j]!;
          g.lineWidth = (q.w * wd) / (k === 1 ? 1 : 1.35);
          g.globalAlpha = (o.alpha ?? 1) * al * ahead;
          g.beginPath();
          g.moveTo(q.x + q.nx * d0, q.y + q.ny * d0);
          g.lineTo(r.x + r.nx * d1, r.y + r.ny * d1);
          g.stroke();
        }
      }
    }
    for (let b = 0; b < 5; b++) {
      const u = 1 - ((o.clock * 0.62 + b / 5) % 1);
      const i = Math.floor(u * n);
      if (i < Math.max(top, from) || i > to) continue;
      const q = way[i]!;
      g.globalAlpha = (o.alpha ?? 1) * smooth(0, 0.14, u) * smooth(1, 0.9, u);
      g.fillStyle = tint.cols[b % k]!;
      g.beginPath();
      g.arc(q.x, q.y, q.w * 0.74, 0, TAU);
      g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(q.x - q.w * 0.16, q.y - q.w * 0.2, q.w * 0.3, 0, TAU);
      g.fill();
    }
  }
  // Asleep, it is in her shade.
  if ((o.dusk ?? 0) > 0.02) {
    g.globalAlpha = (o.alpha ?? 1) * 0.42 * o.dusk!;
    g.fillStyle = "#2b1838";
    g.fill(band(-1, 1));
    tip(last.w);
  }
  g.restore();
}

/** Whether a card's middle is where an arm would take it: over her or among her arms; `more`: once it is, a little further. */
export function near(at: Pt, m: Measure, n: number, more: number, wide = 0): boolean {
  const all = slotsAt(n, m);
  const l = Math.min(m.maren.x - 172, all[0]!.x - all[0]!.w * 0.6) - more - wide;
  const r = Math.max(m.maren.x + 172, all[n - 1]!.x + all[n - 1]!.w * 0.6) + more + wide;
  const t = all[0]!.y - all[0]!.h * 0.6 - more;
  const b = m.maren.y + 128 + more;
  return at.x > l && at.x < r && at.y > t && at.y < b;
}

export const eased = (from: number, to: number, x: number): number => clamp((x - from) / (to - from));
