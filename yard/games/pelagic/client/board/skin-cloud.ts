// The ink in the water, one thing a function: what pools round her before it goes, the cloud that goes out over the board,
// and what each colour is in it: a flash that blinds, a scald, ink that draws together where a ghost is. Told where, when
// and how much; keeps nothing but its own drawings.

import type { Colour } from "../../mechanics/types.ts";
import type { Act } from "../../skin/palette.ts";
import { profile } from "../../skin/profile.ts";
import { drawFlat, flatIsHere } from "./cast.ts";
import { eyeAt, sizeOf } from "./size.ts";
import { crossed } from "./skin-paint.ts";
import type { Measure, Pt } from "./measure.ts";
import { TAU, clamp, lerp, smooth } from "./measure.ts";

type G = CanvasRenderingContext2D;

/** A colour as it is in the ink: light enough for violet, and none of them the water's own green. */
export const IN_INK: Readonly<Record<Colour, string>> = { glow: "#fff2b3", drift: "#cbb2f3", heat: "#ffb04a" };
const DARK = "38,20,54";

const frac = (x: number): number => x - Math.floor(x);
/** The same number for the same two, between 0 and 1. */
const dice = (i: number, j: number): number => frac(Math.sin(i * 127.1 + j * 311.7) * 43758.5453);

const canvas = (w: number, h: number): readonly [HTMLCanvasElement, G] => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!];
};

const rgb = (hex: string): string => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",");
const blots = new Map<string, HTMLCanvasElement>();
/** A blot of ink, thick in the middle and curled at its edge. */
function blot(col: string, seed: number): HTMLCanvasElement {
  const key = `${col}/${seed}`;
  let c = blots.get(key);
  if (c !== undefined) return c;
  const S = 256;
  const [made, g] = canvas(S, S);
  const dab = (x: number, y: number, r: number, a: number): void => {
    const f = g.createRadialGradient(x, y, 0, x, y, r);
    for (const [k, q] of [[0, 1], [0.35, 0.82], [0.65, 0.4], [0.85, 0.12], [1, 0]] as const) f.addColorStop(k, `rgba(${col},${a * q})`);
    g.fillStyle = f;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  dab(S / 2, S / 2, S * 0.4, 0.42);
  // Curls, each a string of dabs that turns in on itself.
  for (let i = 0; i < 9; i++) {
    let a = (i / 9) * TAU + dice(seed, i);
    let x = S / 2 + Math.cos(a) * S * 0.12;
    let y = S / 2 + Math.sin(a) * S * 0.12;
    const turn = (dice(seed + 5, i) < 0.5 ? -1 : 1) * lerp(0.08, 0.2, dice(seed + 9, i));
    for (let k = 0; k < 16; k++) {
      dab(x, y, S * lerp(0.1, 0.035, k / 16), 0.3);
      x += Math.cos(a) * S * 0.0185;
      y += Math.sin(a) * S * 0.0185;
      a += turn * (0.5 + k * 0.13);
    }
  }
  blots.set(key, (c = made));
  return c;
}
function puff(g: G, col: string, seed: number, x: number, y: number, r: number, rot: number, alpha: number): void {
  if (alpha < 0.01 || r < 1) return;
  g.globalAlpha = alpha;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.drawImage(blot(col, seed % 4), -r, -r, 2 * r, 2 * r);
  g.restore();
}

/** The water darkened a little round what is about to happen, so light shows in it. */
export function veil(g: G, m: Measure, alpha: number): void {
  if (alpha < 0.01) return;
  const f = g.createRadialGradient(m.maren.x, m.maren.y, 160, m.maren.x, m.maren.y, m.W * 0.9);
  f.addColorStop(0, `rgba(30,18,48,${0.2 * alpha})`);
  f.addColorStop(1, `rgba(30,18,48,${alpha})`);
  g.fillStyle = f;
  g.fillRect(-20, -20, m.W + 40, m.H + 40);
}

/** Ink pooled behind her, ready: `full` of what this ink needs, 0 to 1, with the colours that are in it. */
export function pooled(g: G, m: Measure, clock: number, full: number, cols: readonly string[]): void {
  if (full < 0.02) return;
  g.save();
  const { x, y } = m.maren;
  const R = lerp(60, 128, full);
  for (let i = 0; i < 13; i++) {
    const a = i * 2.39996 + clock * (0.22 + 0.1 * dice(i, 1));
    const d = R * (0.42 + 0.62 * dice(i, 2)) * (1 + 0.06 * Math.sin(clock * 1.3 + i));
    const at = { x: x + Math.cos(a) * d * 1.2, y: y + 34 + Math.sin(a) * d * 0.66 };
    const r = R * (0.5 + 0.34 * dice(i, 3));
    if (cols.length > 0) puff(g, rgb(cols[i % cols.length]!), i, at.x + Math.cos(a) * 14, at.y + Math.sin(a) * 14 - 4, r * 1.3, a, 0.7 * full);
    puff(g, DARK, i + 1, at.x, at.y, r * 1.25, -a, 0.95 * full);
  }
  g.restore();
}

/**
 * The cloud going out from her, `t` seconds after it left her: a wave of ink that passes over the board and is gone behind
 * itself, so that she, the strikes and each foe are in sight again as soon as it has been over them; `REACH` seconds to
 * the far side. What is Drift's in it stays near and draws together where its ghosts are (`into`).
 */
export const REACH = 0.42;
export function out(g: G, m: Measure, t: number, cols: readonly string[], into: readonly Pt[]): void {
  if (t < 0 || t > 1.1) return;
  g.save();
  const from = { x: m.maren.x + 40, y: m.maren.y + 24 };
  const far = m.W - 40 - from.x;
  const N = 52;
  const wave = cols.filter((c) => into.length === 0 || c !== IN_INK.drift);
  const each = (fn: (i: number, x: number, y: number, r: number, rot: number, alpha: number) => void): void => {
    if (wave.length > 0) for (let i = 0; i < N; i++) {
      // Each leaves in its own moment and direction, and is thickest on its way.
      const u = (t - 0.09 * dice(i, 2)) / (REACH * (0.86 + 0.34 * dice(i, 3)));
      if (u <= 0 || u >= 1.25) continue;
      const a = lerp(-0.62, 0.36, (i * 0.618034) % 1);
      const d = far * lerp(0.34, 1, dice(i, 7)) * (1 - (1 - clamp(u)) ** 1.7);
      const x = from.x + Math.cos(a) * d;
      const y = clamp(from.y + Math.sin(a) * d * 0.95 + 30 * Math.sin(u * 4 + i), m.y(40), m.y(600));
      fn(i, x, y, lerp(46, 118 + 50 * dice(i, 6), smooth(0, 0.8, u)), i + u * 1.6 * (i % 2 === 0 ? 1 : -1), 0.74 * smooth(0, 0.1, u) * (1 - smooth(0.45, 1.1, u)));
    }
    if (into.length > 0) for (let i = 0; i < 26; i++) {
      const u = t - 0.1 * dice(i, 4);
      if (u <= 0) continue;
      const a = i * 2.39996 + u * 5;
      const wide = 1 - Math.exp(-u * 11);
      const k = smooth(0.08, 0.36, u);
      const to = into[i % into.length]!;
      // Out behind her and down, off her face.
      const at = { x: from.x - 40 - 100 * wide + Math.cos(a) * 150 * wide * Math.sqrt(dice(i, 5)), y: from.y + 20 + 34 * wide + Math.sin(a) * 96 * wide * Math.sqrt(dice(i, 5)) };
      fn(i * 2 + 1, lerp(at.x, to.x, k) + 60 * Math.cos(a) * k * (1 - k), lerp(at.y, to.y, k) + 60 * Math.sin(a) * k * (1 - k), lerp(lerp(34, 66, wide), 26, k), i + u, 0.9 * smooth(0, 0.06, u) * (1 - smooth(0.82, 1, k)));
    }
  };
  if (cols.length > 0) each((i, x, y, r, rot, a) => puff(g, rgb(cols[i % cols.length]!), i, x + 6, y - 14, r * 1.24, rot, a));
  each((i, x, y, r, rot, a) => puff(g, DARK, i + 2, x, y, r * 1.08, -rot, a));
  g.restore();
}

/** The whole water lit for a blink, `t` seconds after the flash. */
export function flash(g: G, m: Measure, t: number): void {
  if (t < -0.05 || t > 0.9) return;
  const a = t < 0 ? 1 + t / 0.05 : Math.exp(-t / 0.17);
  g.save();
  const x = m.maren.x + 40;
  const y = m.maren.y - 10;
  const f = g.createRadialGradient(x, y, 30, x, y, m.W * 0.95);
  f.addColorStop(0, `rgba(255,255,248,${0.96 * a})`);
  f.addColorStop(0.45, `rgba(255,250,222,${0.82 * a})`);
  f.addColorStop(1, `rgba(255,244,196,${0.6 * a})`);
  g.fillStyle = f;
  g.fillRect(-20, -20, m.W + 40, m.H + 40);
  g.translate(x, y);
  g.fillStyle = "#fffdf0";
  for (let i = 0; i < 26; i++) {
    const th = (i / 26) * TAU + 0.3 * dice(i, 9);
    const w = 0.008 + 0.036 * dice(i, 10) ** 2;
    g.globalAlpha = a * (0.25 + 0.4 * dice(i, 11));
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, m.W * 1.2, th - w, th + w);
    g.fill();
  }
  g.restore();
}

/** Where an animal's near eye is in the water; its middle, where the drawing has none to see. */
export function eyeOn(a: { readonly art: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly rot: number; readonly f: number; readonly roll?: number }): Pt {
  const e = eyeAt(a.art);
  if (e === null) return a;
  const [x, y] = [a.f * e.x * a.w, e.y * a.h * Math.cos(Math.PI * clamp(a.roll ?? 0, 0, 1.12))];
  return { x: a.x + x * Math.cos(a.rot) - y * Math.sin(a.rot), y: a.y + x * Math.sin(a.rot) + y * Math.cos(a.rot) };
}

/** The light that is on a foe it will blind: a bloom over its eyes, with its rays. */
export function blinded(g: G, at: Pt, r: number, clock: number, alpha: number): void {
  if (alpha < 0.02) return;
  g.save();
  g.translate(at.x, at.y);
  const beat = 1 + 0.07 * Math.sin(clock * 5.4 + at.x);
  const f = g.createRadialGradient(0, 0, 0, 0, 0, r * beat);
  f.addColorStop(0, `rgba(255,255,246,${0.92 * alpha})`);
  f.addColorStop(0.32, `rgba(255,247,206,${0.6 * alpha})`);
  f.addColorStop(1, "rgba(255,243,184,0)");
  g.fillStyle = f;
  g.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
  g.fillStyle = "#fffbe4";
  g.rotate(clock * 0.24 + at.y);
  for (let i = 0; i < 10; i++) {
    g.rotate(TAU / 10);
    const long = r * (i % 2 === 0 ? 1.12 : 0.74) * (1 + 0.12 * Math.sin(clock * 6 + i * 2));
    g.globalAlpha = alpha * 0.85;
    g.beginPath();
    g.moveTo(r * 0.2, -r * 0.045);
    g.lineTo(long, 0);
    g.lineTo(r * 0.2, r * 0.045);
    g.fill();
  }
  g.restore();
}

/** The scald on a foe: a glow under it and what boils off it. */
export function scald(g: G, at: Pt, w: number, h: number, clock: number, alpha: number): void {
  if (alpha < 0.02) return;
  g.save();
  g.translate(at.x, at.y);
  g.save();
  g.scale(1, 0.72);
  const R = w * 0.78;
  const f = g.createRadialGradient(0, h * 0.3, 0, 0, h * 0.3, R);
  f.addColorStop(0, `rgba(255,196,88,${0.85 * alpha})`);
  f.addColorStop(0.45, `rgba(250,146,52,${0.5 * alpha})`);
  f.addColorStop(1, "rgba(240,110,40,0)");
  g.fillStyle = f;
  g.fillRect(-R, -R, 2 * R, 2.4 * R);
  g.restore();
  g.lineCap = "round";
  g.lineJoin = "round";
  for (let i = 0; i < 4; i++) {
    const t = frac(clock * 0.62 + i * 0.27);
    const x = (i - 1.5) * w * 0.23;
    const y0 = h * 0.16 - t * h * 1.05;
    const a = alpha * Math.sin(Math.PI * t);
    for (const [col, lw] of [["#c4571c", 7.5], ["#ffe09a", 3.6]] as const) {
      g.globalAlpha = a;
      g.strokeStyle = col;
      g.lineWidth = lw;
      g.beginPath();
      for (let k = 0; k <= 10; k++) {
        const u = k / 10;
        const px = x + 6.5 * Math.sin(u * 7 + clock * 3 + i);
        const py = y0 - u * 34;
        if (k === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.stroke();
    }
  }
  g.restore();
}

let hers: readonly (readonly [x: number, y: number, r: number])[] | null = null;
/** Where her eyes are in her outline, the near one first, from its middle in its widths and heights, and how big. */
export function eyesOf(): NonNullable<typeof hers> {
  if (hers !== null) return hers;
  const { w, h, scale, eyes } = profile("maren", "blue");
  return (hers = eyes().sort((a, b) => b.r - a.r).map((e) => [e.x / w / scale, e.y / h / scale, e.r / h / scale] as const));
}
let shape: HTMLCanvasElement | null = null;
/** The two inks her outline is cut in: its body and its edge. */
const [BODY, EDGE] = ["#5c4386", "#efe4ff"] as const;
export const PAD = 46;
/** Her own outline in ink, lit at its edge: made once, when the drawing it is cut from has come. */
export function ghostly(act: Act): HTMLCanvasElement | null {
  if (shape !== null) return shape;
  // Asked of the drawings and never of the canvas: a pixel read back waits for all the graphics chip has to do, at every frame.
  const here = [BODY, EDGE].map((ink) => flatIsHere("maren", act, ink));
  if (here.includes(false)) return null;
  const z = sizeOf("maren", "fish");
  const k = 300 / z.w;
  const [w, h] = [300 + 2 * PAD, Math.round(z.h * k) + 2 * PAD];
  const cut = (ink: string): HTMLCanvasElement => {
    const [c, g] = canvas(w, h);
    drawFlat(g, { art: "maren", x: w / 2, y: h / 2, h: z.h * k, rot: 0, f: 1, roll: 0 }, act, 1, ink);
    return c;
  };
  const dark = cut(BODY);
  const pale = cut(EDGE);
  const [c, g] = canvas(w, h);
  g.shadowColor = "#bfa2f0";
  g.shadowBlur = 26;
  g.globalAlpha = 0.8;
  g.drawImage(pale, 0, 0);
  g.shadowBlur = 0;
  g.globalAlpha = 1;
  for (let i = 0; i < 12; i++) g.drawImage(pale, 5 * Math.cos((i / 12) * TAU), 5 * Math.sin((i / 12) * TAU));
  g.drawImage(dark, 0, 0);
  // Smoke inside it, and the light from above.
  const [s, q] = canvas(w, h);
  q.drawImage(dark, 0, 0);
  q.globalCompositeOperation = "source-in";
  const f = q.createLinearGradient(0, PAD, 0, h - PAD);
  f.addColorStop(0, "rgba(222,202,255,.9)");
  f.addColorStop(0.45, "rgba(164,134,214,.62)");
  f.addColorStop(1, "rgba(74,46,112,.55)");
  q.fillStyle = f;
  q.fillRect(0, 0, w, h);
  q.globalCompositeOperation = "source-atop";
  for (let i = 0; i < 9; i++) {
    const r = 34 + 40 * dice(i, 21);
    q.globalAlpha = 0.4;
    q.drawImage(blot(i % 2 === 0 ? "214,192,255" : DARK, i % 4), PAD + 300 * dice(i, 22) - r, PAD + (h - 2 * PAD) * dice(i, 23) - r, 2 * r, 2 * r);
  }
  g.drawImage(s, 0, 0);
  return (shape = c);
}

/** What Drift holds: her own shape, in ink. `born`: how far it has come together. `pale`: it is going. */
export function ghost(g: G, act: Act, o: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly rot: number; readonly f: number }, clock: number, alpha: number, born: number, pale: number): void {
  if (alpha < 0.02) return;
  const c = ghostly(act);
  g.save();
  // The ink it is made of, drawing in.
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + clock * 0.5;
    const d = o.w * (0.3 + 0.28 * dice(i, 31)) + o.w * 1.1 * (1 - born) * (0.5 + dice(i, 32));
    puff(g, i % 3 === 0 ? "196,170,240" : "96,70,142", i, o.x + Math.cos(a) * d, o.y + o.h * 0.12 + Math.sin(a) * d * 0.6, o.w * (0.34 + 0.18 * dice(i, 33)) * (1.5 - 0.5 * born), a, alpha * (0.42 + 0.4 * (1 - born)));
  }
  if (c !== null) {
    g.translate(o.x, o.y);
    g.rotate(o.rot);
    g.scale(o.f, 1);
    const k = o.w / 300;
    const strips = 22;
    const sh = c.height / strips;
    g.globalAlpha = alpha * smooth(0.1, 0.8, born) * (0.94 - 0.3 * pale);
    for (let i = 0; i < strips; i++) {
      const u = i / strips;
      const dx = (3 + 9 * (1 - born) * 3) * u * u * Math.sin(u * 8 - clock * 2.6);
      g.drawImage(c, 0, i * sh, c.width, sh + 1, (-c.width / 2 + dx) * k, (-c.height / 2 + i * sh) * k, c.width * k, (sh + 1) * k);
    }
    for (const [x, y, r] of eyesOf()) {
      // Two lights in it, and the slit her own have.
      const [ex, ey, q] = [x * o.w, y * o.h, 1.25 * r * o.h];
      g.globalAlpha = alpha * born * (1 - pale);
      g.fillStyle = "#fffbe6";
      g.strokeStyle = "#3f2a63";
      g.lineWidth = 2.2;
      g.beginPath();
      g.ellipse(ex, ey, q, q * 0.92, 0, 0, TAU);
      g.fill();
      g.stroke();
      g.fillStyle = "#3f2a63";
      g.beginPath();
      g.ellipse(ex + q * 0.1, ey, q * 0.56, q * 0.3, 0, 0, TAU);
      g.fill();
    }
    const near = eyesOf()[0];
    // As light as its eyes were (2026-12-23), the cross of one that sinks was not seen.
    g.globalAlpha = alpha;
    if (pale > 0.05 && near !== undefined) crossed(g, near[0] * o.w, near[1] * o.h, Math.max(1.3 * near[2] * o.h, 7.5), Math.min(1, pale * 1.4));
  }
  g.restore();
}
