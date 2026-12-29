/** Whoever leads the deck that loses stands behind their life for the last blow, and breaks with it: at the beginning both had come down into the stones
 *  (sinks.ts), and at the end only a number split (two pairs of eyes, 29 December 2026). */
import { still } from '../../kit/motion';
import { paints } from './element';
import { FIGURES, address, fiveOf } from './leaders';
import type { Court } from './layout';
import { unpacked } from './paintings';
import type { Side } from './types';

interface Defeat {
  on: HTMLCanvasElement;
  /** The middle of him, from the corner of the court, and how large he is. */
  x: number; y: number; size: number;
}
let now: Defeat | null = null, stands = 0;
const FINE = 640, STEP = 1 / 60;
const any = (a: number, b: number) => a + Math.random() * (b - a);

/** Where he is cut apart: a net of corners, none in line with another, two pieces to each mesh. */
function net(n: number): [number, number][][] {
  const at = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j): [number, number] => [(j + (j % n ? any(-0.32, 0.32) : 0)) / n, (i + (i % n ? any(-0.32, 0.32) : 0)) / n]));
  return at.slice(1).flatMap((row, i) => row.slice(1).flatMap((_, j) => {
    const [a, b, c, d] = [at[i][j], at[i][j + 1], at[i + 1][j + 1], at[i + 1][j]];
    return Math.random() < 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
  }));
}
let cuts: [number, number][][] = [];

/** He rises there, in the dark, behind the number at (x, y). */
async function faces(court: Element, deck: string, x: number, y: number, size: number, ms: number): Promise<void> {
  const [him] = fiveOf(deck), figure = FIGURES[deck], mine = ++stands;
  leaves();
  if (!him || !figure || still()) return;
  const [painting, outline] = await Promise.all([unpacked(address(him[1])), unpacked(figure)]).catch(() => []);
  if (!painting || !outline || mine !== stands) return;
  const on = document.createElement('canvas'), to = on.getContext('2d');
  if (!to || typeof on.animate !== 'function') return;
  Object.assign(on, { className: 'yg-loser', width: FINE, height: FINE });
  to.drawImage(painting, 0, 0, FINE, FINE);
  to.globalCompositeOperation = 'destination-in';
  to.drawImage(outline, 0, 0, FINE, FINE);
  to.globalCompositeOperation = 'source-over';
  Object.assign(on.style, { left: `${x - size / 2}px`, top: `${y - size / 2}px`, width: `${size}px`, height: `${size}px` });
  court.append(on);
  on.animate([{ opacity: 0, translate: '0 8%', scale: '.9' }, { opacity: 1, translate: '0 0', scale: '1' }], { duration: ms, easing: 'cubic-bezier(.1, .7, .3, 1)' });
  now = { on, x, y, size };
  cuts = net(6);
}

/** The blow is there: he is thrown back, and cracks from end to end. `way`: from the left is 1; `from`: up the page is -1. */
function struck(way: number, from: number): void {
  const to = now?.on.getContext('2d');
  if (!now || !to) return;
  to.globalCompositeOperation = 'source-atop';
  to.lineJoin = 'bevel';
  for (const [colour, thick, off] of [['rgb(255 244 214 / .75)', 5, 2], ['#120f1f', 4, 0]] as const) {
    to.strokeStyle = colour;
    to.lineWidth = thick;
    to.beginPath();
    for (const [first, ...rest] of cuts) {
      to.moveTo(first[0] * FINE + off, first[1] * FINE + off);
      for (const p of rest) to.lineTo(p[0] * FINE + off, p[1] * FINE + off);
      to.closePath();
    }
    to.stroke();
  }
  to.globalCompositeOperation = 'source-over';
  now.on.animate([
    { translate: '0 0', filter: 'brightness(2.6)' }, { translate: `${way * 5}% ${from * 3}%`, filter: 'brightness(1.5)', offset: 0.12 }, { translate: `${way * 3.4}% ${from * 2}%`, filter: 'brightness(1)', offset: 0.5 }, { translate: `${way * 3.4}% ${from * 2}%` },
  ], { duration: 460, easing: 'ease-out', fill: 'forwards' });
}

/** And comes apart with the last of the life: every piece flies, turns over and is dust before it lies. */
export function breaks(way: number): void {
  if (!now) return;
  const { on, x, y, size } = now, k = size / FINE;
  now = null;
  const all = cuts.flatMap((points) => {
    const xs = points.map((p) => p[0] * FINE), ys = points.map((p) => p[1] * FINE), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.ceil(Math.max(...xs) - x0), h = Math.ceil(Math.max(...ys) - y0), one = document.createElement('canvas'), to = one.getContext('2d');
    if (!to || w < 4 || h < 4) return [];
    Object.assign(one, { width: w, height: h });
    to.beginPath();
    points.forEach((p) => to.lineTo(p[0] * FINE - x0, p[1] * FINE - y0));
    to.clip();
    to.drawImage(on, -x0, -y0);
    const cx = x0 + w / 2 - FINE / 2, cy = y0 + h / 2 - FINE / 2, far = Math.hypot(cx, cy) / FINE;
    return [{ one, w, h, x: cx * k + way * size * 0.034, y: cy * k, vx: (cx / FINE) * size * any(1.1, 2.2) + way * size * any(0.3, 1.1), vy: (cy / FINE) * size * any(0.7, 1.5) - size * any(0.5, 1.3), turn: 0, spins: any(-7, 7), tilt: 0, tilts: any(-11, 11), after: far * 0.13 }];
  });
  on.remove();
  let told = 0;
  const LONG = 1.25, wide = size * 2.6, tall = size * 1.9;
  paints('chips', x, y + size * 0.95, wide, tall, LONG * 1000, (to, ms) => {
    const t = ms / 1000;
    for (; told + STEP <= t; told += STEP) for (const p of all) {
      if (told < p.after) continue;
      p.vy += size * 3.4 * STEP;
      p.x += p.vx * STEP;
      p.y += p.vy * STEP;
      p.turn += p.spins * STEP;
      p.tilt += p.tilts * STEP;
    }
    to.translate(0, -size * 0.95);
    const base = to.getTransform();
    for (const p of all) {
      const goes = Math.max(0, (t - p.after - 0.55) / 0.55);
      if (goes >= 1) continue;
      to.setTransform(base);
      to.globalAlpha = 1 - goes;
      to.translate(p.x, p.y);
      to.rotate(p.turn);
      to.scale(k, k * Math.max(0.12, Math.abs(Math.cos(p.tilt))));
      to.drawImage(p.one, -p.w / 2, -p.h / 2);
    }
    to.globalAlpha = 1;
  });
}

/** Nobody stands there any more: the match goes on, or another has begun. */
export function leaves(): void {
  now?.on.remove();
  now = null;
}

/** Whose life ends stands behind it, is struck with it, and breaks with it (defeat.ts). */
export function falls(court: Court, deck: string, loser: Side, at: { x: number; y: number }, meets: number): void {
  const into = document.querySelector('.yg-court'), tall = court.H > court.W, way = loser === 'foe' ? 1 : -1;
  if (!into || still()) return;
  void faces(into, deck, at.x + (tall ? 0 : way * court.W * 0.03), tall ? at.y : court.H * 0.52, tall ? Math.min(court.W, court.H * 0.48) : court.H * 0.96, Math.min(320, meets * 0.4));
  setTimeout(() => struck(tall ? 0.4 : way, loser === 'foe' ? -1 : 1), meets);
}
