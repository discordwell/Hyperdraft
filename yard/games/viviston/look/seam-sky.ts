// What lies ahead where the first act ends: Corrigan with its night side to us, its ring rising across the page, seen from low over its plane, and the rocks in it. Drawn once; the page moves it. Places are in the pixels of the page it is laid for (asked for so, 2026-12-23).
import { dealt } from '../client/shapes.ts';
import { type Body, corrigan, type Painted } from './corrigan.ts';

/** What lies ahead as an act ends: Corrigan there, and where the city hangs, its middle and how wide it is; what is said of it begins at `says`. */
export type Ahead = { readonly body: Body; readonly city: { readonly x: number; readonly y: number; readonly w: number }; readonly says: number };
export const AHEAD: Readonly<Record<1 | 2, Ahead>> = {
  // Its ring, with the sun on it.
  1: { body: { x: 1290, y: 350, r: 284, roll: -0.1, tilt: 0.16, far: 3800, bow: 0.5, ring: [1.32, 2.62] }, city: { x: 1336, y: 428, w: 372 }, says: 604 },
  // Its shadow: it is much nearer and stands before the sun, and the city is in the night behind it.
  2: { body: { x: 1120, y: 372, r: 336, roll: 0.13, tilt: 0.1, far: 3000, bow: 0.4, ring: [1.28, 2.2], behind: true }, city: { x: 1190, y: 392, w: 452 }, says: 640 },
};

/** Paints it on a canvas that shows the page it is laid for from `x`, `y`, with `dots` of its own to a pixel there. */
export function paintAhead({ body }: Ahead, c: HTMLCanvasElement, x: number, y: number, dots: number, by: Painted | null): void {
  const g = c.getContext('2d') as CanvasRenderingContext2D; g.setTransform(dots, 0, 0, dots, -x * dots, -y * dots); const d = dealt('far');
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(251,230,214,${(0.1 + 0.4 * d() ** 3).toFixed(3)})`; const s = 0.8 + 0.9 * d() ** 4; g.fillRect(-300 + 2300 * d(), -200 + 1200 * d(), s, s); }
  if (by !== null) corrigan(g, body, by);
}
