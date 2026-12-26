// The hand that holds what a fight brought, as it is painted for this look. It is two pictures, all of it (`hold-up`) and its thumb alone (`hold-up-front`), and what it holds is drawn between them. In dots of the picture.
import { url } from './art.ts';
import { inked } from './dress.ts';

/** `like`: so high would its picture be, were its hand as large in it as the others are (`LIKE` in `parts.ts`). From below, its fingers up: it has a thing by its left edge, or turned over by its right one. */
export const HOLD = { w: 416, h: 558, wrist: { x: 141, y: 496 }, half: 70, heel: 400, like: 1005, pinch: inked ? { x: 282, y: 306 } : { x: 313, y: 236 } };
export const holds = (front: boolean): string => url(front ? 'hold-up-front' : 'hold-up');
/** Between the fingers of this one lies what is not painted in a hand of its own. */
export const PLAIN = { hand: HOLD, src: holds(false) };
/** Open and empty, upright: a hand that has nothing yet, or that wants nothing (asked for so, 2026-12-23). */
export const EMPTY = { hand: { w: 360, h: 641, wrist: { x: 225, y: 595 }, half: 56, heel: 470, like: 727, pinch: { x: 180, y: 250 } }, src: url('hand-empty') };
