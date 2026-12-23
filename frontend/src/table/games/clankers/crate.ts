/**
 * The container of the last page, painted once: ribbed steel in a workshop's paint with the words stencilled on it, and the flat plate
 * under them for what is small. Dropped, it has holes and soot. In its own units; every chance comes from a seed.
 */
import { dice } from './paints';
import type { Shop } from './types';

/** The hall's stencil (`signs.tsx`) goes on into letters: ten high, with its bridges. How wide, and the strokes. */
const LETTERS: Record<string, readonly [number, string]> = {
  A: [6, 'M1 9.9V2.8Q1 1 2.8 1H3.2Q5 1 5 2.8V9.9M2.4 6.2H3.6'], B: [6, 'M1 .1V9.9M2.3 1H3Q4.8 1 4.8 2.7V3.1Q4.8 4.9 3 4.9H2.3M3 5Q5 5 5 6.8V7.2Q5 9 3 9H2.3'],
  C: [6, 'M5 3.2V2.8Q5 1 3.4 1M2.6 1Q1 1 1 2.8V7.2Q1 9 2.6 9M3.4 9Q5 9 5 7.2V6.8'], D: [6, 'M1 .1V9.9M2.3 1H3Q5 1 5 3V7Q5 9 3 9H2.3'],
  E: [5.4, 'M5.3 1H1V9H5.3M2.3 5H4.6'], F: [5.4, 'M5.3 1H1V9.9M2.3 5H4.6'], G: [6, 'M5 3V2.8Q5 1 3.4 1M2.6 1Q1 1 1 2.8V7.2Q1 9 2.6 9M3.4 9Q5 9 5 7.2V5.5H3.3'],
  H: [6, 'M1 .1V9.9M5 .1V9.9M2.3 5H3.7'], I: [2, 'M1 .1V9.9'], J: [5.6, 'M4.6 .1V7.2Q4.6 9 3 9M2.2 9Q.9 9 .9 6.8'], K: [6, 'M1 .1V9.9M5.3 .2 2.7 4.8 5.4 9.8'], L: [5.2, 'M1 .1V9H5.2'],
  M: [8, 'M1 9.9V.1M1.8 1.2 4 6 6.2 1.2M7 .1V9.9'], N: [6.4, 'M1 9.9V.1M1.6 1.4 4.8 8.6M5.4 .1V9.9'], O: [6, 'M2.6 1Q1 1 1 2.8V7.2Q1 9 2.6 9M3.4 1Q5 1 5 2.8V7.2Q5 9 3.4 9'],
  P: [6, 'M1 .1V9.9M2.3 1H3.2Q5 1 5 2.8V3.7Q5 5.5 3.2 5.5H2.3'], Q: [6, 'M2.6 1Q1 1 1 2.8V7.2Q1 9 2.6 9M3.4 1Q5 1 5 2.8V7.2Q5 9 3.4 9M3.4 6.6 5.4 10'], R: [6, 'M1 .1V9.9M2.3 1H3.2Q5 1 5 2.8V3.5Q5 5.2 3.2 5.2H2.3M3.2 5.8 5.2 9.9'],
  S: [6, 'M5 3.1V2.8Q5 1 3.4 1M2.6 1Q1 1 1 2.8V3.2Q1 4.4 3 5T5 6.8V7.2Q5 9 3.4 9M2.6 9Q1 9 1 7.2V6.9'], T: [6, 'M.3 1H5.7M3 2.4V9.9'], U: [6, 'M1 .1V7.2Q1 9 2.6 9M5 .1V7.2Q5 9 3.4 9'],
  V: [6, 'M.9 .1 2.6 9.4M5.1 .1 3.4 9.4'], W: [8, 'M1 .1V9.9M1.8 8.8 4 4 6.2 8.8M7 .1V9.9'], X: [6, 'M.8 .2 5.2 9.8M5.2 .2 3.7 3.5M2.3 6.5 .8 9.8'], Y: [6, 'M.8 .1 2.6 4.5M5.2 .1 3.4 4.5M3 5.4V9.9'], Z: [6, 'M.8 1H5L1 9H5.4'],
  ' ': [3.4, ''], '-': [4.4, 'M.6 5H3.8'], "'": [2, 'M1 .1V3'], '.': [2, 'M1 8V9.9'],
};
const GAP = 1.15;
export const lettersWide = (text: string): number => [...text].reduce((sum, c) => sum + (LETTERS[c]?.[0] ?? 6) + GAP, -GAP);

const PAINTS: Record<Shop | 'none', readonly [wash: string, deep: string]> = {
  forge: ['#c65f38', '#8d3a1c'], mirth: ['#cf6b98', '#963a67'], ethos: ['#4f97a3', '#235c6b'], bulwark: ['#93934f', '#5a5c2c'], none: ['#8d9690', '#535d5a'],
};
const INK = '#241a1c', CREAM = '#fff3d8';

export interface Crate {
  w: number; h: number;
  /** How far one sees onto its top. */
  top: number;
  /** Where the flat plate begins, from the upper edge of the front, and the hazard stripes at its foot. */
  plate: number; foot: number;
  /** The upper edge of the words on the front, and how high they are at most. */
  words: { y: number; high: number };
  text: string;
  shop: Shop | 'none';
  /** It was dropped. */
  fell: boolean;
}

let made: { key: string; sheet: HTMLCanvasElement } | null = null;
/** The painted container, the last one kept. `k`: pixels of the screen in a unit. */
export function crateAt(of: Crate, k: number): HTMLCanvasElement | null {
  const key = JSON.stringify([of, k]);
  if (made?.key === key) return made.sheet;
  const sheet = document.createElement('canvas');
  [sheet.width, sheet.height] = [Math.ceil(of.w * k), Math.ceil((of.h + of.top) * k)];
  const g = sheet.getContext('2d');
  if (!g) return null;
  paintCrate(g, of, k);
  made = { key, sheet };
  return sheet;
}

function paintCrate(g: CanvasRenderingContext2D, { w, h, top, plate, foot, words, text, shop, fell }: Crate, k: number): void {
  const R = dice(w + (fell ? 7 : 3)), [wash, deep] = PAINTS[shop], u = w / 700, thick = Math.max(1.6, 4.2 * u);
  const box = (x: number, y: number, bw: number, bh: number, ink: string | CanvasGradient) => { g.fillStyle = ink; g.fillRect(x, y, bw, bh); };
  const down = (y0: number, y1: number, ...inks: string[]) => { const s = g.createLinearGradient(0, y0, 0, y1); inks.forEach((c, i) => s.addColorStop(i / (inks.length - 1), c)); return s; };
  /** A line by hand: it wavers a little. */
  const line = (x0: number, y0: number, x1: number, y1: number, wide: number, ink = INK) => {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / (46 * u)));
    g.beginPath(); g.moveTo(x0, y0);
    for (let i = 1; i <= n; i++) g.lineTo(x0 + ((x1 - x0) * i) / n + (i < n ? (R() - 0.5) * 1.6 * u : 0), y0 + ((y1 - y0) * i) / n + (i < n ? (R() - 0.5) * 1.6 * u : 0));
    g.lineWidth = wide; g.strokeStyle = ink; g.stroke();
  };
  g.setTransform(k, 0, 0, k, 0, 0);
  g.lineCap = g.lineJoin = 'round';
  // The top, seen from over the bench, and the front.
  const inset = top * 1.15;
  const roof = new Path2D(`M${inset} 2H${w - inset}L${w - 2} ${top}H2Z`);
  g.fillStyle = down(0, top, wash, wash); g.fill(roof);
  g.fillStyle = 'rgb(255 238 205 / .34)'; g.fill(roof);
  for (let i = 1; i < 12; i++) line(inset + ((w - 2 * inset) * i) / 12, 4, (w * i) / 12, top - 3, 2 * u, 'rgb(60 30 26 / .28)');
  g.save(); g.translate(0, top);
  box(2, 0, w - 4, h - 2, down(0, h, wash, wash, deep));
  const rib = 25 * u, rail = 15 * u;
  for (let x = rail; x < w - rail; x += rib) { // the ribs, lit from the left
    box(x, rail, rib * 0.2, plate - rail, 'rgb(255 236 206 / .2)');
    box(x + rib * 0.2, rail, rib * 0.34, plate - rail, 'rgb(255 236 206 / .06)');
    box(x + rib * 0.62, rail, rib * 0.2, plate - rail, 'rgb(38 14 22 / .2)');
  }
  // As the hall is painted: broad dry strokes over it, and rust that runs from its edges.
  for (let i = 0; i < 46; i++) box(R() * w, R() * h, (40 + R() * 150) * u, (2 + R() * 9) * u, R() < 0.55 ? 'rgb(255 232 196 / .055)' : 'rgb(50 20 26 / .06)');
  for (let i = 0; i < (fell ? 30 : 17); i++) { const x = R() * w, y = R() < 0.6 ? rail : plate, l = (16 + R() * 62) * u; box(x, y, (1.5 + R() * 5) * u, l, down(y, y + l, 'rgb(74 32 16 / .42)', 'rgb(74 32 16 / 0)')); }
  box(2, 0, w - 4, rail, down(0, rail, 'rgb(255 238 210 / .5)', 'rgb(255 238 210 / .12)'));
  line(4, rail, w - 4, rail, thick * 0.5);
  // The plate, riveted on.
  const px = rail * 1.1, ph = h - foot - plate - 7 * u;
  box(px, plate, w - 2 * px, ph, down(plate, plate + ph, '#3b3234', '#2b2427'));
  for (let i = 0; i < 26; i++) box(px + R() * (w - 2 * px) * 0.86, plate + R() * ph, (30 + R() * 90) * u, (1 + R() * 3) * u, 'rgb(255 236 214 / .035)');
  g.lineWidth = thick * 0.55; g.strokeStyle = INK; g.strokeRect(px, plate, w - 2 * px, ph);
  line(px + 3, plate + 2.5 * u, w - px - 3, plate + 2.5 * u, 1.5 * u, 'rgb(255 236 214 / .36)');
  for (const x of [px + 9 * u, w - px - 9 * u]) for (const y of [plate + 11 * u, plate + ph - 9 * u]) { g.beginPath(); g.arc(x, y, 3.6 * u, 0, 7); g.fillStyle = '#8b827c'; g.fill(); g.lineWidth = 1.4 * u; g.strokeStyle = INK; g.stroke(); }
  // Hazard stripes at its foot, as on the boxes of the two AIs.
  box(2, h - foot, w - 4, foot - 2, down(h - foot, h, '#f1c13f', '#b57d1c'));
  g.save(); g.beginPath(); g.rect(2, h - foot, w - 4, foot - 2); g.clip(); g.fillStyle = '#2b2226';
  for (let x = -foot; x < w + foot; x += foot * 1.9) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + foot, h - foot); g.lineTo(x + foot * 1.95, h - foot); g.lineTo(x + foot * 0.95, h); g.fill(); }
  g.restore();
  line(4, h - foot, w - 4, h - foot, thick * 0.5);
  // The castings the hooks take hold of.
  for (const x of [2, w - 2 - 34 * u]) { box(x, 0, 34 * u, 27 * u, down(0, 27 * u, '#6d6c69', '#3d3b3d')); g.lineWidth = thick * 0.5; g.strokeStyle = INK; g.strokeRect(x, 0, 34 * u, 27 * u); g.beginPath(); g.ellipse(x + 17 * u, 14 * u, 8 * u, 6 * u, 0, 0, 7); g.fillStyle = '#17110f'; g.fill(); }

  // The words, sprayed through the stencil: a little beside its edges, and worn since.
  const sheet = document.createElement('canvas');
  sheet.width = Math.ceil(w * k); sheet.height = Math.ceil((plate + 4) * k);
  const s = sheet.getContext('2d');
  if (s) {
    const said = text.toUpperCase(), known = [...said].every((c) => LETTERS[c]), wide = lettersWide(said), room = w - 74 * u;
    const high = Math.min(words.high, (room / wide) * 10), y = words.y + (words.high - high) / 2;
    s.setTransform(k, 0, 0, k, 0, 0);
    s.strokeStyle = s.fillStyle = CREAM;
    if (known) {
      let x = (w - (wide * high) / 10) / 2;
      for (const c of said) {
        const [cw, d] = LETTERS[c];
        s.setTransform((k * high) / 10, 0, 0, (k * high) / 10, k * x, k * y);
        s.lineWidth = 1.95; s.stroke(new Path2D(d));
        x += ((cw + GAP) * high) / 10;
      }
    } else { // a name the stencil has no letters for
      s.font = `800 ${words.high * 1.1}px 'Barlow Semi Condensed', sans-serif`; s.textAlign = 'center'; s.textBaseline = 'middle';
      s.fillText(said, w / 2, words.y + words.high / 2, room);
    }
    s.setTransform(k, 0, 0, k, 0, 0);
    s.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < (fell ? 520 : 260); i++) { s.globalAlpha = 0.25 + R() * 0.6; s.beginPath(); s.arc(R() * w, y + R() * high, (0.4 + R() * (fell ? 2.3 : 1.5)) * u, 0, 7); s.fill(); }
    s.lineCap = 'round'; s.lineWidth = 1.5 * u;
    for (let i = 0; i < (fell ? 26 : 9); i++) { const x = R() * w, y0 = y + R() * high, a = -0.5 + R() * 0.4, l = (20 + R() * 70) * u; s.globalAlpha = 0.75; s.beginPath(); s.moveTo(x, y0); s.lineTo(x + Math.cos(a) * l, y0 + Math.sin(a) * l); s.stroke(); }
    g.save(); g.setTransform(1, 0, 0, 1, 0, k * top);
    g.shadowColor = 'rgb(255 243 216 / .55)'; g.shadowBlur = high * 0.09 * k; g.globalAlpha = 0.5; g.drawImage(sheet, 0, 0);
    g.shadowColor = 'transparent'; g.globalAlpha = fell ? 0.93 : 1; g.drawImage(sheet, 0, 0);
    g.restore();
  }

  if (fell) { // soot, dents, and what went through it
    const dark = (x: number, y: number, r: number, much: number) => { const s_ = g.createRadialGradient(x, y, r * 0.1, x, y, r); s_.addColorStop(0, `rgb(20 12 18 / ${much})`); s_.addColorStop(1, 'rgb(20 12 18 / 0)'); g.fillStyle = s_; g.fillRect(2, 0, w - 4, h - 2); };
    box(2, 0, w - 4, h - 2, 'rgb(44 34 58 / .26)');
    dark(w, 0, 250 * u, 0.72); dark(0, h, 210 * u, 0.6); dark(w * 0.2, 0, 150 * u, 0.42);
    for (const [x, y, r] of [[w - 34 * u, plate - 4 * u, 23], [w - 84 * u, plate + 3 * u, 8], [30 * u, 48 * u, 12]] as const) {
      g.beginPath();
      for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, d = r * u * (i % 5 === 2 ? 1.5 + R() * 0.5 : 0.7 + R() * 0.45); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85); }
      g.closePath();
      g.save(); g.translate(1.6 * u, 2 * u); g.fillStyle = 'rgb(255 233 196 / .55)'; g.fill(); g.restore();
      const fire = g.createRadialGradient(x, y + r * u * 0.5, 0, x, y, r * u * 1.4); fire.addColorStop(0, '#a8360f'); fire.addColorStop(0.5, '#3a1712'); fire.addColorStop(1, '#150e10');
      g.fillStyle = fire; g.fill(); g.lineWidth = 1.8 * u; g.strokeStyle = '#120c0e'; g.stroke();
    }
    for (let i = 0; i < 22; i++) { const x = R() * w, y = R() * plate; line(x, y, x + (18 + R() * 60) * u, y + (R() - 0.7) * 30 * u, (0.8 + R()) * u, R() < 0.5 ? 'rgb(255 236 210 / .3)' : 'rgb(24 12 16 / .45)'); }
  }
  g.restore();
  // Its outline, last.
  g.lineWidth = thick; g.strokeStyle = INK;
  g.stroke(roof); g.strokeRect(2, top, w - 4, h - 2);
}
