// What lies ahead where an act ends. After the first: the plain of Corrigan's ring, out of its painting, she flies over it and the city stands at its end. After the second: Corrigan with its night side to us, drawn once. Places are in the pixels of the page it is laid for (asked for so, 2026-12-23).
import { dealt } from '../client/shapes.ts';
import type { Stand } from '../client/her-layer.tsx';
import { CITY, lampOf } from './city/draw.ts';
import { GREAT } from './city/order.ts';
import { type Body, corrigan, type Painted } from './corrigan.ts';

/** The window, in the pixels of the page. */
export type View = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** The painting of the plain: how large it is, the middle of the city in it, how far it drifts as she flies on, and the windows of the city that are painted lit: left, top, width, height. `more`: where on its walls the others are that make them as many as it has lights. */
export const PLAIN = { src: 'crossing', w: 1672, h: 941, city: [1385, 390], drifts: 40, painted: [[1381, 377, 6, 6], [1389, 377, 5, 6], [1363, 390, 4, 5], [1373, 390, 5, 5], [1378, 390, 6, 5], [1356, 398, 15, 5], [1341, 400, 8, 8], [1372, 400, 5, 5], [1390, 397, 3, 3], [1402, 403, 6, 4], [1408, 403, 6, 7], [1416, 402, 6, 6], [1309, 408, 5, 6], [1324, 406, 4, 7], [1329, 410, 13, 4], [1349, 408, 9, 7], [1366, 410, 8, 5], [1384, 408, 9, 6], [1425, 411, 9, 4], [1438, 411, 8, 5], [1455, 412, 4, 4]], more: [[1410, 362], [1402, 374], [1405, 384], [1392, 370], [1377, 373], [1375, 383], [1401, 394], [1342, 391], [1350, 397], [1435, 395], [1430, 401], [1421, 398], [1460, 408], [1449, 410], [1395, 405], [1361, 411], [1398, 411], [1344, 409], [1414, 411]] } as const;
type Pane = readonly [x: number, y: number, w: number, h: number, ours: boolean];
let panes: readonly Pane[] | null = null;
/** For each quarter of the city, by its number, the window that stands in the painting about where its light hangs on the map: so the same light is out there and here (asked for so, 2026-12-24). */
export function windowsOf(of: number): readonly Pane[] {
  if (panes?.length === of) return panes;
  const free: Pane[] = [...PLAIN.painted.map(([x, y, w, h]): Pane => [x, y, w, h, false]), ...PLAIN.more.map(([x, y]): Pane => [x, y, 3, 3, true])], all: Pane[] = [];
  // The great ones choose first.
  for (const q of [...Array(of).keys()].sort((a, b) => Number(GREAT.has(b)) - Number(GREAT.has(a)) || a - b)) {
    const at = lampOf('middle', q), x = 1300 + at.x * 0.17, y = 360 + (at.y / (1000 * CITY)) * 56, far = ([a, b]: Pane): number => Math.hypot(a - x, (b - y) * 2);
    const best = free.reduce((a, b) => (far(b) < far(a) ? b : a)); all[q] = best; free.splice(free.indexOf(best), 1);
  }
  return (panes = all);
}
/** How it fills the window: so many pixels of the page are one of its dots, and where its upper left corner is as she begins. */
export const plainIn = ({ x, y, w, h }: View): { readonly k: number; readonly x: number; readonly y: number } => { const k = Math.max((w + PLAIN.drifts) / PLAIN.w, h / PLAIN.h); return { k, x: x - (PLAIN.w * k - w - PLAIN.drifts) / 2, y }; };

/** What lies ahead: where she flies, where the city is, its middle and how wide it is, and where the act's name and what is said stand: the middle of them, how `wide` the words are, or for a name at the upper left nothing. */
export type Ahead = { readonly flies: Stand; readonly city: { readonly x: number; readonly y: number; readonly w: number }; readonly says: { readonly x: number; readonly y: number; readonly wide: number; readonly name?: number } };
/** She is small over the plain, higher than the city, so that it stays a landscape and the hands that hang under her do not walk on it. */
export const FLIES: Readonly<Record<1 | 2, Stand>> = { 1: { x: 600, y: 208, w: 420 }, 2: { x: 505, y: 676, w: 850 } };
export function aheadOf(act: 1 | 2, view: View, wide: number): Ahead {
  if (act === 2) return { flies: FLIES[2], city: { x: 1190, y: 392, w: 452 }, /* clear of her bow */ says: { x: 960 + wide / 2, y: 640, wide } };
  const at = plainIn(view), x = at.x + PLAIN.city[0] * at.k - PLAIN.drifts / 2; return { flies: FLIES[1], city: { x, y: at.y + PLAIN.city[1] * at.k, w: 180 * at.k }, says: { x: Math.min(x, view.x + view.w - wide / 2 - 20), y: 178, wide, name: 92 } };
}
/** Corrigan is much nearer after the second act and stands before the sun, and the city is in the night behind it. */
const NIGHT: Body = { x: 1120, y: 372, r: 336, roll: 0.13, tilt: 0.1, far: 3000, bow: 0.4, ring: [1.28, 2.2], behind: true };

/** Paints that on a canvas that shows the page it is laid for from `x`, `y`, with `dots` of its own to a pixel there. */
export function paintNight(c: HTMLCanvasElement, x: number, y: number, dots: number, by: Painted | null): void {
  const g = c.getContext('2d') as CanvasRenderingContext2D; g.setTransform(dots, 0, 0, dots, -x * dots, -y * dots); const d = dealt('far');
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(251,230,214,${(0.1 + 0.4 * d() ** 3).toFixed(3)})`; const s = 0.8 + 0.9 * d() ** 4; g.fillRect(-300 + 2300 * d(), -200 + 1200 * d(), s, s); }
  if (by !== null) corrigan(g, NIGHT, by);
}
