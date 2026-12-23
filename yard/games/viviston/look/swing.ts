// The way of a hand that goes somewhere by itself, as a crane does it: one from under her sinks back behind her belly, comes up out of her back and swings over the top down to what it takes; one that goes home goes the same way back. It never goes through her (asked for so, 2026-12-23).
import type { Spot } from '../client/fight/arms-types.ts';

/** In seconds: how long it sinks, how long it comes out and is there. `waits`: how much of its way it has made when what it takes goes with it. */
export const SWING = { sinks: 0.09, comes: 0.25, waits: 0.7 } as const;
export type Swing = {
  readonly from: number;
  /** Where it goes: under her, or over her back. */ readonly under: boolean;
  /** From where, if it is on that side already; null: it comes out of her. */ readonly start: Spot | null;
  /** How heavy it is, from 0: it sets out the more slowly, and is there at the same moment. */ readonly weight: number;
};
const clamp = (t: number): number => Math.max(0, Math.min(1, t)), smooth = (t: number): number => { const c = clamp(t); return c * c * (3 - 2 * c); };
const sinks = (s: Swing): number => (s.start === null ? SWING.sinks : 0);
/** Where on its way it is: `sunk`, how far it is still seen while it goes back into her; then `on`, how much of the way out it has made; null: it is there. */
export function wayOf(s: Swing, now: number): { readonly sunk: number } | { readonly on: number } | null {
  const t = now - s.from; if (t < sinks(s)) return { sunk: 1 - (t / sinks(s)) ** 2 };
  const how = (t - sinks(s)) / SWING.comes; return how >= 1 ? null : { on: 1 - (1 - how ** (1 + 0.5 * s.weight)) ** 3 };
}
/** When what it takes goes with it. */
export const taken = (s: Swing): number => s.from + sinks(s) + SWING.waits * SWING.comes;
/** Its palm on the way: up beside its foot first, then over, and down on what is low over her back; `line`: her back there, or her belly; `u`: a unit. */
export function swung(s: Swing, on: number, foot: Spot, to: Spot, line: number, u: number): Spot {
  const way = s.under ? 1 : -1, a = s.start ?? { x: foot.x, y: line + way * 34 * u }, high = Math.max(0, (line - to.y) / u), far = Math.hypot(to.x - a.x, to.y - a.y) / u;
  // What is far over her is reached from below: only over what is low it swings.
  const over = s.under ? 0 : Math.min(90, 0.4 * far) * clamp(1.4 - high / 190), c = { x: a.x + (s.under ? 0.5 : 0.3) * (to.x - a.x), y: s.under ? (a.y + to.y) / 2 : Math.min(a.y, to.y) - over * u }, e = smooth(on) * 0.35 + on * 0.65;
  const at = (p: number, q: number, r: number): number => (1 - e) ** 2 * p + 2 * e * (1 - e) * q + e * e * r; return { x: at(a.x, c.x, to.x), y: at(a.y, c.y, to.y) };
}
