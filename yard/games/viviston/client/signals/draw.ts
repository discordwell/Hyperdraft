// Paintings used small, sixty times a second: each is brought to its size once, and once more as it looks far off in the dark.

import type { G } from "./scene.ts";

type Copy = { readonly high: number; readonly lit: HTMLCanvasElement; readonly dark: HTMLCanvasElement };
export type Painting = HTMLImageElement | HTMLCanvasElement;
const copies = new WeakMap<Painting, Copy>();
/** How large it was painted. */
export const sizeOf = (im: Painting): { readonly w: number; readonly h: number } => (im instanceof HTMLImageElement ? { w: im.naturalWidth, h: im.naturalHeight } : { w: im.width, h: im.height });
const sheet = (w: number, h: number): readonly [HTMLCanvasElement, G] => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d") as G]; };

function copyOf(im: Painting, high: number): Copy {
  const had = copies.get(im), own = sizeOf(im), h = Math.min(own.h, Math.ceil(high));
  if (had !== undefined && had.high >= h * 0.9) return had;
  const w = Math.round((own.w / own.h) * h), [lit, a] = sheet(w, h), [dark, b] = sheet(w, h);
  a.imageSmoothingQuality = "high"; a.drawImage(im, 0, 0, w, h);
  b.drawImage(lit, 0, 0); b.globalCompositeOperation = "source-atop"; b.fillStyle = "rgba(24,26,33,.86)"; b.fillRect(0, 0, w, h);
  const made = { high: h, lit, dark };
  copies.set(im, made);
  return made;
}
const scaleOf = (g: G): number => { const q = g.getTransform(); return Math.hypot(q.a, q.b); };
/** A painting with its middle here, `high` tall; `dark` 1: only its outline is seen, 0: all of it. */
export function painting(g: G, im: Painting | null, x: number, y: number, high: number, full: number, turn = 0, dark = 0): void {
  if (im === null || high <= 0) return;
  const { lit, dark: shade } = copyOf(im, full * scaleOf(g)), own = sizeOf(im), w = (high * own.w) / own.h;
  g.save();
  g.translate(x, y); g.rotate(turn);
  if (dark < 1) g.drawImage(lit, -w / 2, -high / 2, w, high);
  if (dark > 0) { g.globalAlpha *= dark; g.drawImage(shade, -w / 2, -high / 2, w, high); }
  g.restore();
}

/** One man alone before a small house, as a print on stiff paper: 3 wide and 2.2 high. Made once. */
let print: HTMLCanvasElement | null = null;
export function printOf(man: HTMLImageElement | null): HTMLCanvasElement | null {
  if (print !== null || man === null) return print;
  const W = 660, H = 484, rim = 26, [c, g] = sheet(W, H), flat = (color: string, pts: readonly (readonly [number, number])[]): void => { g.fillStyle = color; g.beginPath(); pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.closePath(); g.fill(); };
  flat("#e9dfc9", [[0, 0], [W, 0], [W, H], [0, H]]);
  g.save(); g.beginPath(); g.rect(rim, rim, W - 2 * rim, H - 2 * rim); g.clip();
  // A great deal of sky, in three planes, and a low bare field.
  flat("#8c9ea3", [[0, 0], [W, 0], [W, H], [0, H]]);
  flat("#a5b1ad", [[0, 176], [190, 158], [420, 172], [W, 150], [W, H], [0, H]]);
  flat("#c3c4b2", [[0, 262], [240, 250], [480, 262], [W, 244], [W, H], [0, H]]);
  flat("#7c7a57", [[0, 344], [210, 336], [W, 342], [W, H], [0, H]]);
  flat("#686848", [[0, 392], [260, 380], [W, 398], [W, H], [0, H]]);
  flat("#a39870", [[418, 346], [440, 346], [392, H], [286, H]]);
  // The house: one lit wall, one in the shade, a door, one window, nobody at it.
  flat("#57573d", [[372, 352], [556, 352], [640, 374], [470, 372]]);
  flat("#d9ceb3", [[388, 268], [478, 268], [478, 354], [388, 354]]);
  flat("#8f8571", [[478, 268], [548, 274], [548, 350], [478, 354]]);
  flat("#6e4a3d", [[376, 270], [404, 222], [512, 226], [484, 270]]);
  flat("#4d342f", [[484, 270], [512, 226], [558, 276]]);
  flat("#e6bfa0", [[376, 270], [404, 222], [408, 222], [381, 270]]);
  flat("#4b4038", [[418, 298], [444, 298], [444, 354], [418, 354]]);
  flat("#3c4346", [[498, 292], [522, 294], [522, 318], [498, 317]]);
  // He stands off from it, his shadow long.
  const h = 212, w = (h * man.naturalWidth) / man.naturalHeight, x = 176, foot = 432;
  flat("#4d4e38", [[x - 20, foot - 6], [x + 24, foot - 8], [x + 176, foot + 26], [x + 128, foot + 32]]);
  g.imageSmoothingQuality = "high"; g.drawImage(man, x - w / 2, foot - h, w, h);
  g.restore();
  g.fillStyle = "rgba(255,250,236,.8)"; g.fillRect(0, 0, W, 4); g.fillRect(0, 0, 4, H);
  g.fillStyle = "rgba(70,54,44,.35)"; g.fillRect(0, H - 4, W, 4); g.fillRect(W - 4, 0, 4, H);
  print = c;
  return print;
}
