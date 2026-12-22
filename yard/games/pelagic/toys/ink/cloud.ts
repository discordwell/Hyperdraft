// The ink in the water, one thing a function: what pools round her while it is only promised, the cloud that goes out
// over the board, and what each colour is in it: a flash, a scald, a shape. Told where, when and how much; keeps nothing
// but its own drawings.

import type { Colour } from "../base/cards.ts";
import { eyeAt, sizeOf } from "../../client/board/size.ts";
import { drawFlat } from "../../client/board/cast.ts";
import type { Measure, Pt } from "../../client/board/measure.ts";
import { TAU, clamp, lerp, smooth } from "../../client/board/measure.ts";
import { marks } from "../../skin/marks.ts";
import type { Act } from "../../skin/palette.ts";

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
  const S = 220;
  const [made, g] = canvas(S, S);
  for (let i = 0; i < 26; i++) {
    const a = dice(seed, i) * TAU;
    const d = S * 0.31 * Math.sqrt(dice(seed + 7, i));
    const r = S * lerp(0.17, 0.08, d / (S * 0.31)) * (0.7 + 0.6 * dice(seed + 3, i));
    const x = S / 2 + Math.cos(a) * d;
    const y = S / 2 + Math.sin(a) * d;
    const f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, `rgba(${col},.5)`);
    f.addColorStop(0.7, `rgba(${col},.4)`);
    f.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = f;
    g.fillRect(0, 0, S, S);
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
    if (cols.length > 0) puff(g, rgb(cols[i % cols.length]!), i, at.x + Math.cos(a) * 9, at.y + Math.sin(a) * 9 - 3, r * 1.1, a, 0.42 * full);
    puff(g, DARK, i + 1, at.x, at.y, r, -a, 0.8 * full);
  }
  g.restore();
}

/** The cloud going out over the whole board from her, `t` seconds after it left her. */
export function out(g: G, m: Measure, t: number, cols: readonly string[]): void {
  if (t < 0 || t > 1.7) return;
  g.save();
  const from = { x: m.maren.x + 40, y: m.maren.y + 24 };
  const N = 54;
  const each = (fn: (i: number, x: number, y: number, r: number, rot: number, alpha: number) => void): void => {
    for (let i = 0; i < N; i++) {
      const to = { x: lerp(m.maren.x - 190, m.W - 60, ((i * 0.618034) % 1) ** 0.9), y: lerp(m.y(70), m.y(560), dice(i, 5)) };
      const far = Math.hypot(to.x - from.x, to.y - from.y) / m.W;
      const u = t - far * 0.12;
      if (u <= 0) continue;
      const e = 1 - Math.exp(-u * 6.4);
      const swirl = 46 * Math.sin(u * 2.1 + i);
      const r = lerp(34, 150 + 90 * dice(i, 6), 1 - Math.exp(-u * 4.2));
      fn(i, lerp(from.x, to.x, e) + swirl * 0.4, lerp(from.y, to.y, e) - 70 * e * (1 - e) + swirl * 0.3 - 16 * u, r, i + u * 0.7 * (i % 2 === 0 ? 1 : -1), smooth(0, 0.07, u) * (1 - smooth(0.42, 1.25 + 0.3 * dice(i, 8), u)));
    }
  };
  if (cols.length > 0) each((i, x, y, r, rot, a) => puff(g, rgb(cols[i % cols.length]!), i, x + 8, y - 13, r * 1.09, rot, a * 0.62));
  each((i, x, y, r, rot, a) => puff(g, DARK, i + 2, x, y, r, -rot, a * 0.9));
  if (cols.length > 0) each((i, x, y, r, rot, a) => i % 3 === 0 && puff(g, rgb(cols[(i / 3) % cols.length]!), i + 1, x - 12, y - 16, r * 0.5, rot * 1.4, a * 0.5));
  g.restore();
}

/** The whole water lit for a blink, `t` seconds after the flash. */
export function flash(g: G, m: Measure, t: number): void {
  if (t < -0.05 || t > 0.9) return;
  const a = t < 0 ? 1 + t / 0.05 : Math.exp(-t / 0.17);
  g.save();
  const x = m.maren.x + 220;
  const y = m.maren.y - 60;
  const f = g.createRadialGradient(x, y, 30, x, y, m.W * 0.95);
  f.addColorStop(0, `rgba(255,255,248,${0.96 * a})`);
  f.addColorStop(0.45, `rgba(255,250,222,${0.82 * a})`);
  f.addColorStop(1, `rgba(255,244,196,${0.6 * a})`);
  g.fillStyle = f;
  g.fillRect(-20, -20, m.W + 40, m.H + 40);
  g.translate(x, y);
  g.fillStyle = "#fffdf0";
  for (let i = 0; i < 18; i++) {
    const th = (i / 18) * TAU + 0.2 * dice(i, 9);
    const w = 0.022 + 0.03 * dice(i, 10);
    g.globalAlpha = 0.5 * a;
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, m.W * (0.5 + 0.5 * dice(i, 11)), th - w, th + w);
    g.fill();
  }
  g.restore();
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

let shape: HTMLCanvasElement | null = null;
const PAD = 46;
/** Her own outline in ink, lit at its edge: made once, when the drawing it is cut from has come. */
function ghostly(act: Act): HTMLCanvasElement | null {
  if (shape !== null) return shape;
  const z = sizeOf("maren", "fish");
  const k = 300 / z.w;
  const [w, h] = [300 + 2 * PAD, Math.round(z.h * k) + 2 * PAD];
  const cut = (ink: string): HTMLCanvasElement => {
    const [c, g] = canvas(w, h);
    drawFlat(g, { art: "maren", x: w / 2, y: h / 2, h: z.h * k, rot: 0, f: 1, sy: 1 }, act, 1, ink);
    return c;
  };
  const dark = cut("#33204a");
  const pale = cut("#d9c6f7");
  const has = (c: HTMLCanvasElement): boolean => c.getContext("2d")!.getImageData(w >> 1, h >> 1, 1, 1).data[3]! > 0;
  if (!has(dark) || !has(pale)) return null;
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
  f.addColorStop(0, "rgba(206,182,246,.72)");
  f.addColorStop(0.5, "rgba(140,108,188,.32)");
  f.addColorStop(1, "rgba(90,60,130,.1)");
  q.fillStyle = f;
  q.fillRect(0, 0, w, h);
  q.globalCompositeOperation = "source-atop";
  for (let i = 0; i < 9; i++) {
    const r = 34 + 40 * dice(i, 21);
    q.globalAlpha = 0.5;
    q.drawImage(blot(i % 2 === 0 ? "150,118,204" : DARK, i % 4), PAD + 300 * dice(i, 22) - r, PAD + (h - 2 * PAD) * dice(i, 23) - r, 2 * r, 2 * r);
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
    puff(g, i % 3 === 0 ? "172,140,226" : DARK, i, o.x + Math.cos(a) * d, o.y + o.h * 0.12 + Math.sin(a) * d * 0.6, o.w * (0.2 + 0.14 * dice(i, 33)) * (1.6 - 0.6 * born), a, alpha * (0.5 + 0.3 * (1 - born)));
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
    const e = eyeAt("maren");
    if (e !== null && pale < 0.4) for (const [x, y, r] of [[e.x, e.y, 1], [e.x + 0.142, e.y - 0.012, 0.8]] as const) {
      g.globalAlpha = alpha * born * (0.86 + 0.14 * Math.sin(clock * 2.2));
      g.fillStyle = "#f6edff";
      g.beginPath();
      g.ellipse(x * o.w, y * o.h, e.r * o.h * 1.25 * r, e.r * o.h * 0.9 * r, 0, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

const pictures = new Map<Colour, HTMLImageElement>();
/** One of the three marks, as the cards and the cup have them, on a drop of ink. `on`: the one it is over. */
export function orb(g: G, c: Colour, at: Pt, r: number, on: number, alpha: number): void {
  if (alpha < 0.02) return;
  let img = pictures.get(c);
  if (img === undefined) {
    img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24">${marks[c]}</svg>`)}`;
    pictures.set(c, img);
  }
  g.save();
  g.translate(at.x, at.y);
  const k = r * lerp(0.86, 1.16, on);
  if (on > 0.02) {
    const f = g.createRadialGradient(0, 0, k * 0.6, 0, 0, k * 1.9);
    f.addColorStop(0, IN_INK[c]);
    f.addColorStop(1, `rgba(${rgb(IN_INK[c])},0)`);
    g.globalAlpha = alpha * on * 0.85;
    g.fillStyle = f;
    g.fillRect(-2 * k, -2 * k, 4 * k, 4 * k);
  }
  g.globalAlpha = alpha * lerp(0.86, 1, on);
  g.fillStyle = "#1b4135";
  g.strokeStyle = on > 0.5 ? "#fcfff5" : IN_INK[c];
  g.lineWidth = r * lerp(0.08, 0.13, on);
  g.beginPath();
  g.arc(0, 0, k, 0, TAU);
  g.fill();
  g.stroke();
  if (img.complete && img.naturalWidth > 0) g.drawImage(img, -k * 0.64, -k * 0.64, k * 1.28, k * 1.28);
  g.restore();
}

/** A number on the water, not yet for good. */
export function faint(g: G, s: string, at: Pt, size: number, alpha: number): void {
  if (alpha < 0.02) return;
  g.save();
  g.globalAlpha = clamp(alpha);
  g.font = `850 ${size}px ui-rounded, system-ui, sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.strokeStyle = "#1b4135";
  g.lineWidth = size * 0.28;
  g.strokeText(s, at.x, at.y);
  g.fillStyle = "#fcfff5";
  g.fillText(s, at.x, at.y);
  g.restore();
}
