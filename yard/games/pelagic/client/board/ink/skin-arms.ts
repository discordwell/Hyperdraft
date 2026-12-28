// Maren's reaching arms: one for each card her next ink takes, each holding up a card's empty place (place.ts). With a card
// in the hand an arm opens and leans to it; one that has a card closes on its corner. Asleep, once she has inked, only
// their curled ends show behind her head, each with its small dark place, so what the next ink costs can be counted. An
// arm is one line from her body to its end whatever it does, so it is never seen to change. Everything here is told what
// to draw and keeps nothing.

import type { Measure, Pt } from "../measure.ts";
import { TAU, clamp, lerp, letter, smooth } from "../measure.ts";
import type { Act } from "../../../skin/palette.ts";
import { hers, outline } from "../../../skin/palette.ts";

type G = CanvasRenderingContext2D;

/** Her own colours, as the stage's light makes them (skin/cephalopods.ts `maren`). */
const HERS = { rim: "#cf8dab", body: "#a8577f", lit: "#c7779d", glint: "#fac0d6", spot: "#6b3050", sucker: hers.ring, hollow: hers.deep } as const;
/** The same without strength. */
const PALE: Readonly<Record<keyof typeof HERS, string>> = { rim: "#f6ebe8", body: "#dfccd0", lit: "#f3e6e4", glint: "#fffaf6", spot: "#b39aa6", sucker: "#fbf2ee", hollow: "#a98d9d" };
const mixed = (a: string, b: string, k: number): string => `rgb(${[1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k))).join(",")})`;
let skins: { readonly wan: number; readonly of: Readonly<Record<keyof typeof HERS, string>> } = { wan: 0, of: HERS };
/** Her colours, so far gone pale. */
function skinAt(wan: number): Readonly<Record<keyof typeof HERS, string>> {
  const k = Math.round(20 * wan) / 20;
  if (skins.wan !== k) skins = { wan: k, of: Object.fromEntries(Object.entries(HERS).map(([part, c]) => [part, mixed(c, PALE[part as keyof typeof HERS], k)])) as Record<keyof typeof HERS, string> };
  return skins.of;
}

/** Where a card rests in an arm, and how big it is there, in the stage's units; `s` is against the hand's card. */
export type Slot = Pt & { readonly w: number; readonly h: number; readonly s: number; readonly rot: number; readonly side: 1 | -1 };

/** Her head's middle and size: what hides the arms at rest. */
const head = (m: Measure): Pt & { readonly r: number } => ({ x: m.maren.x - 40, y: m.maren.y - 60, r: 60 });

/** Where the arms' places end, however many they are: whoever strikes in a crowd stands beyond it (stand.ts). */
export const slotsEnd = (m: Measure): number => lerp(m.zone.l, m.zone.r, 0.42) - 44;

/**
 * The arms' places over her head, `n` of them side by side from the edge of the water behind her, so that no fish that
 * waits is under one: the last nearest the attack's sign and clear of it. Past what there is room for they are smaller, and from five on they overlap.
 */
export function slotsAt(n: number, m: Measure): readonly Slot[] {
  const whole = m.phone ? 0.5 : 0.62;
  // Three and four are held smaller, so that a card in one leaves the next one's place to be seen (the lead, 2026-12-23, of an ink of three).
  const s = clamp(((slotsEnd(m) - m.zone.l - 8) * m.k) / (n * 1.06 * 120), whole * 0.68, whole);
  const w = (120 * s) / m.k;
  const h = (170 * s) / m.k;
  const left = m.zone.l + w / 2 + 8;
  const step = n < 2 ? 0 : Math.min(w * 1.13, (slotsEnd(m) - w / 2 - left) / (n - 1));
  // One alone stands over the middle of her.
  const first = n === 1 ? Math.max(left, m.maren.x - 34) : left;
  const y = Math.max(h / 2 + 12, m.maren.y - 172 - h / 2);
  return Array.from({ length: n }, (_, i) => {
    const d = i - (n - 1) / 2;
    return { x: first + i * step, y: y + d * d * (m.phone ? 4 : 6), w, h, s, rot: d * 0.05, side: i === n - 1 ? 1 : -1 };
  });
}

/** Where the two prices of her ink stand, under those places (ink.tsx `InkPrice`). */
export function pricesBox(n: number, m: Measure): { readonly l: number; readonly t: number; readonly r: number; readonly b: number } {
  const box = slotsBox(n, m), size = letter(m, 24, 15) / m.k, mid = (box.l + box.r) / 2;
  return { l: mid - 4.6 * size, t: box.b - 4, r: mid + 4.6 * size, b: box.b - 4 + 1.42 * size };
}

/** The water those places take up together, with the ends of the arms that hold them. */
export function slotsBox(n: number, m: Measure): { readonly l: number; readonly t: number; readonly r: number; readonly b: number } {
  const all = slotsAt(n, m);
  return { l: Math.min(...all.map((s) => s.x - s.w / 2)), t: Math.min(...all.map((s) => s.y - s.h / 2)), r: Math.max(...all.map((s) => s.x + s.w / 2)), b: Math.max(...all.map((s) => s.y + s.h / 2)) + 14 };
}

const cubic = (a: Pt, b: Pt, c: Pt, d: Pt, t: number): Pt => {
  const u = 1 - t;
  return { x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x, y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y };
};
const LONG = 30;
const TURN = 24;
/** The point of an arm from which it is before what it holds, not behind it. */
export const FRONT = LONG + 9;

/** Where a sleeping arm's end curls, over the top of her head: `i` of `n`. */
function curlAt(i: number, n: number, m: Measure, { low, nod, clock }: Doing): Pt & { readonly turn: number; readonly way: 1 | -1 } {
  const hd = head(m);
  const spread = Math.min(0.62, 1.9 / Math.max(1, n - 1));
  const turn = nod + (n === 1 ? -0.12 : (i - (n - 1) / 2) * spread - 0.06);
  const R = hd.r + 17 - 17 * low + 2.5 * Math.sin(clock * 1.5 + i * 1.9) * (1 - low);
  return { x: hd.x + Math.sin(turn) * R, y: hd.y - Math.cos(turn) * R, turn, way: turn < 0 ? -1 : 1 };
}

/** What an arm is doing: `up` out of its sleep, `grip` closed on what it holds, `low` hidden behind her, `lean` where its end is drawn to, `nod` shaken in its sleep. */
export type Doing = { readonly up: number; readonly grip: number; readonly low: number; readonly lean: Pt; readonly nod: number; readonly clock: number };

/** What an arm holds up: a card's place, small and close to her head in its sleep. */
export function placeOf(i: number, n: number, m: Measure, slot: Slot, o: Doing): Pt & { readonly w: number; readonly h: number; readonly rot: number } {
  const c = curlAt(i, n, m, o);
  const up = smooth(0, 1, o.up);
  const small = lerp(0.4, 1, up);
  const sway = Math.sin(o.clock * 1.15 + i * 2.1);
  const at = { x: slot.x + o.lean.x + 3 * sway * (1 - o.grip * 0.5), y: slot.y + o.lean.y + 3 * Math.cos(o.clock * 1.4 + i) * (1 - o.grip * 0.5) };
  const off = 6 + (slot.h * small) / 2;
  return { x: lerp(c.x + Math.sin(c.turn) * off, at.x, up), y: lerp(c.y - Math.cos(c.turn) * off, at.y, up), w: slot.w * small, h: slot.h * small, rot: lerp(c.turn, slot.rot, up) };
}

/** An arm's shape as it does that. */
export function reach(i: number, n: number, m: Measure, slot: Slot, o: Doing): Pt[] {
  const { side } = slot;
  const root = { x: m.maren.x - 18 + side * 10, y: m.maren.y - 16 };
  const c0 = curlAt(i, n, m, o);
  const a = c0.turn;
  const small = 12.5;
  const rest = (u: number): Pt => {
    // Up out of the head's edge along the outer side, then round.
    const foot = { x: c0.x - c0.way * small * Math.cos(a) * 0.9 - Math.sin(a) * 34, y: c0.y - c0.way * small * Math.sin(a) * 0.9 + Math.cos(a) * 34 };
    const t = u * (LONG + TURN);
    if (t <= LONG) return cubic(root, { x: lerp(root.x, foot.x, 0.4), y: lerp(root.y, foot.y, 0.5) }, foot, { x: c0.x - c0.way * small * Math.cos(a), y: c0.y - c0.way * small * Math.sin(a) }, t / LONG);
    const q = ((t - LONG) / TURN) * TAU * 0.84;
    const r = small * (1 - 0.52 * (q / (TAU * 0.84)));
    const p = -Math.PI / 2 + q;
    // Round `c0`, in the head's own turn there.
    const x = c0.way * r * Math.sin(p);
    const y = -r * Math.cos(p);
    return { x: c0.x + x * Math.cos(a) - y * Math.sin(a), y: c0.y + x * Math.sin(a) + y * Math.cos(a) };
  };
  // Out: up beside her head and into a hook under the place, or behind it and round its corner.
  const c = placeOf(i, n, m, slot, { ...o, up: 1 });
  const { w, h } = slot;
  const cr = Math.cos(slot.rot);
  const sr = Math.sin(slot.rot);
  const at = (x: number, y: number): Pt => ({ x: c.x + side * x * cr - y * sr, y: c.y + side * x * sr + y * cr });
  const r1 = Math.min(30, h * 0.24);
  const hook = (q: number): Pt => {
    const p = q * TAU * 0.8;
    const r = r1 * (1 - 0.5 * q ** 1.3);
    return at(w * 0.16 + r * Math.sin(p), h * 0.42 + r * Math.cos(p));
  };
  // The one over her comes out beside her head; those further off, each outside the last.
  const wide = side > 0 ? 84 : 58 + 34 * (n - 2 - i);
  const arm = (end: Pt, into: Pt, t: number): Pt => cubic(root, { x: root.x + side * wide, y: root.y - 74 }, { x: end.x - into.x, y: end.y - into.y }, end, t);
  const lift = Math.max(70, (root.y - c.y) * 0.32);
  const open = (u: number): Pt => {
    const t = u * (LONG + TURN);
    return t <= LONG ? arm(hook(0), { x: side * 46, y: -lift * 0.5 }, t / LONG) : hook((t - LONG) / TURN);
  };
  // Round the lower corner on its own side and a little over the front, so that nothing written on a card is under it.
  const behind = at(w * 0.16, h * 0.5);
  const edge = at(w * 0.5 + 10, h * 0.33);
  const held = (u: number): Pt => {
    const t = u * (LONG + TURN);
    if (t <= LONG) return arm(behind, { x: -side * 10, y: -lift }, t / LONG);
    if (t <= FRONT) return cubic(behind, at(w * 0.3, h * 0.42), at(w * 0.5 + 8, h * 0.46), edge, (t - LONG) / (FRONT - LONG));
    const v = (t - FRONT) / (LONG + TURN - FRONT);
    return v < 0.6 ? cubic(edge, at(w * 0.5 + 11, h * 0.2), at(w * 0.36, h * 0.2), at(w * 0.27, h * 0.3), v / 0.6) : cubic(at(w * 0.27, h * 0.3), at(w * 0.21, h * 0.38), at(w * 0.33, h * 0.43), at(w * 0.37, h * 0.35), (v - 0.6) / 0.4);
  };
  const up = smooth(0, 1, o.up);
  return Array.from({ length: LONG + TURN + 1 }, (_, j) => {
    const u = j / (LONG + TURN);
    const p = rest(u);
    const q = open(u);
    const z = held(u);
    const x = lerp(q.x, z.x, o.grip);
    const y = lerp(q.y, z.y, o.grip);
    const wave = 5 * up * Math.sin(Math.PI * Math.min(1, u * 1.6)) * Math.sin(u * 9 - o.clock * 2.2 + i);
    return { x: lerp(p.x, x, up) + wave, y: lerp(p.y, y, up) };
  });
}

export type Tint = { readonly cols: readonly string[]; /** How far down from its end the colour has come, 0 to 1. */ readonly fill: number };

/** An arm drawn along its points, from `from` to `to` of them: line, body, light, spots and suckers, and a card's colour running down it. */
export function limb(g: G, act: Act, pts: readonly Pt[], o: { readonly up: number; readonly clock: number; readonly side: 1 | -1; readonly alpha?: number; readonly dusk?: number; readonly tint?: Tint | null; readonly from?: number; readonly to?: number; /** How much thicker than one that holds a card. */ readonly thick?: number; /** How pale it is, 0 to 1. */ readonly wan?: number }): void {
  const SKIN = skinAt(o.wan ?? 0);
  const n = pts.length - 1;
  const [from, to] = [o.from ?? 0, o.to ?? n];
  const base = lerp(15, 25, o.up);
  const wide = (u: number): number => (o.thick ?? 1) * (u < 0.56 ? lerp(base, lerp(12, 17, o.up), u / 0.56) : lerp(lerp(12, 17, o.up), 6.5, ((u - 0.56) / 0.44) ** 0.9));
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
  g.fillStyle = outline[act];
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
  // Two rows of suckers, on the side it closes with.
  g.globalAlpha = (o.alpha ?? 1) * smooth(0.1, 0.5, o.up);
  for (let i = 12; i < n - 1; i++) if (i >= from && i <= to) {
    const q = way[i]!;
    const d = -o.side * q.w * (i % 2 === 0 ? 0.68 : 0.06);
    const [x, y] = [q.x - q.nx * d, q.y - q.ny * d];
    g.fillStyle = SKIN.sucker;
    g.beginPath();
    g.arc(x, y, q.w * 0.28, 0, TAU);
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
