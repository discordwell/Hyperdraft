// What lies ahead where an act ends. After the first: the plain of Corrigan's ring, out of its painting, she flies over it and the city stands at its end. After the second: Corrigan with its night side to us, drawn once. Places are in the pixels of the page it is laid for (asked for so, 2026-12-23).
import { dealt } from '../client/shapes.ts';
import type { Stand } from '../client/her-layer.tsx';
import { type Body, corrigan, type Painted } from './corrigan.ts';

/** The window, in the pixels of the page. */
export type View = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** The painting of the plain: how large it is, where on its far edge the city stands, the middle of its foot, and how `wide` that is there, and how far it all drifts as she flies on. The city is the one that hangs over the chart, as it is from far off: at this size lights and an outline (asked for so, 2026-12-24). */
export const PLAIN = { src: 'crossing', w: 1672, h: 941, city: [1385, 422], wide: 236, drifts: 40 } as const;
/** How it fills the window: so many pixels of the page are one of its dots, and where its upper left corner is as she begins. */
export const plainIn = ({ x, y, w, h }: View): { readonly k: number; readonly x: number; readonly y: number } => { const k = Math.max((w + PLAIN.drifts) / PLAIN.w, h / PLAIN.h); return { k, x: x - (PLAIN.w * k - w - PLAIN.drifts) / 2, y }; };

/** What lies ahead: where she flies, and where the act's name and what is said stand: the middle of them, how `wide` the words are, or for a name at the upper left nothing. */
export type Ahead = { readonly flies: Stand; readonly says: { readonly x: number; readonly y: number; readonly wide: number; readonly name?: number } };
/** She is small over the plain, higher than the city, so that it stays a landscape and the hands that hang under her do not walk on it. */
export const FLIES: Readonly<Record<1 | 2, Stand>> = { 1: { x: 600, y: 208, w: 420 }, 2: { x: 505, y: 676, w: 850 } };
/** The city in Corrigan's shadow: its middle, and how wide it is. */
export const SHADOWED = { x: 1190, y: 392, w: 452 } as const;
export function aheadOf(act: 1 | 2, view: View, wide: number): Ahead {
  if (act === 2) return { flies: FLIES[2], /* clear of her bow */ says: { x: 960 + wide / 2, y: 640, wide } };
  const at = plainIn(view), x = at.x + PLAIN.city[0] * at.k - PLAIN.drifts / 2; return { flies: FLIES[1], says: { x: Math.min(x, view.x + view.w - wide / 2 - 20), y: 178, wide, name: 92 } };
}
/** Corrigan is much nearer after the second act and stands before the sun, and the city is in the night behind it. */
const NIGHT: Body = { x: 1120, y: 372, r: 336, roll: 0.13, tilt: 0.1, far: 3000, bow: 0.4, ring: [1.28, 2.2], behind: true };

/** Paints that on a canvas that shows the page it is laid for from `x`, `y`, with `dots` of its own to a pixel there. */
export function paintNight(c: HTMLCanvasElement, x: number, y: number, dots: number, by: Painted | null): void {
  const g = c.getContext('2d') as CanvasRenderingContext2D; g.setTransform(dots, 0, 0, dots, -x * dots, -y * dots); const d = dealt('far');
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(251,230,214,${(0.1 + 0.4 * d() ** 3).toFixed(3)})`; const s = 0.8 + 0.9 * d() ** 4; g.fillRect(-300 + 2300 * d(), -200 + 1200 * d(), s, s); }
  if (by !== null) corrigan(g, NIGHT, by);
}
