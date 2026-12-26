// What a ship leaves behind it and strikes out of her, as a pen draws it: lines, and no light (ink dress).
import type { Ship } from './ships.ts';

const INK = '#26212c';
/** Behind each engine two or three quick lines, that end where the numbers of the next ship begin, `clear`, in dots of its picture. */
export function trails(g: CanvasRenderingContext2D, s: Ship, clear: number, seen: number, now: number): void {
  if (seen < 0.05) return; const was = g.globalAlpha, one = s.w / 1200; g.save(); g.strokeStyle = INK; g.lineCap = 'round';
  for (const [n, [x, y, high]] of s.fires.entries()) for (const [aside, from, long, thick] of [[-0.3, 1.4, 1.5, 6], [0.05, 1.9, 1.2, 5], [0.34, 1.2, 1.8, 5]] as const) {
    const a = x + high * (from + 0.16 * Math.sin(now * 9 + 3 * n + 7 * aside)), b = Math.min(clear, a + high * long * (0.9 + 0.2 * Math.sin(now * 13 + n + 5 * aside))); if (b - a < 0.5 * high) continue;
    g.globalAlpha = was * seen * 0.5; g.lineWidth = thick * one; g.beginPath(); g.moveTo(a, y + aside * high); g.lineTo(b, y + aside * high * 0.8); g.stroke();
  }
  g.restore();
}
/** Where steel works in her: short strokes that fly off, black and ochre. `rnd`: the same for as long as they are the same. */
export function chips(g: CanvasRenderingContext2D, rnd: (i: number) => number, how: number, way: number, z: number): void {
  for (let i = 0; i < 11; i++) { const a = way + (rnd(i) - 0.5) * 1.5, far = (16 + 58 * rnd(i + 40) ** 1.6) * how * z, was = far * (0.45 + 0.3 * rnd(i + 80)); g.strokeStyle = i % 3 === 0 ? '#c4532f' : INK; g.lineWidth = how * z * (1.2 + 1.4 * rnd(i + 160)); g.beginPath(); g.moveTo(Math.cos(a) * was, Math.sin(a) * was); g.lineTo(Math.cos(a) * far, Math.sin(a) * far); g.stroke(); }
}
/** Each picture by halves, as small as it is ever seen. */
const halves = new WeakMap<CanvasImageSource & object, HTMLCanvasElement[]>();
/** A picture in its own dots, taken from one that is not much finer than what is seen: drawn at once from a large one the pen lines of a small ship broke up into dots. */
export function lays(g: CanvasRenderingContext2D, im: HTMLImageElement | HTMLCanvasElement, x: number, y: number): void {
  const { a, b, c, d } = g.getTransform(), one = Math.max(Math.hypot(a, b), Math.hypot(c, d)); let n = 0; while (one * 2 ** (n + 1) <= 1.02 && n < 5) n++; if (n === 0 || im.width < 8) { g.drawImage(im, x, y); return; }
  const all = halves.get(im) ?? []; halves.set(im, all);
  for (let i = all.length; i < n; i++) { const from = all[i - 1] ?? im, it = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(from.width / 2)), height: Math.max(1, Math.round(from.height / 2)) }), q = it.getContext('2d')!; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(from, 0, 0, it.width, it.height); all.push(it); }
  g.drawImage(all[n - 1]!, x, y, im.width, im.height);
}
