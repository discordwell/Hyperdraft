// The hand that holds what a fight brought, as it is painted for this look. It is two pictures, all of it (`hold-up`) and its thumb alone (`hold-up-front`), and what it holds is drawn between them. In dots of the picture.
import { url } from './art.ts';

/** From below, its fingers up: it has a thing by its left edge, or turned over by its right one. */
export const HOLD = { w: 416, h: 558, wrist: { x: 141, y: 496 }, half: 70, heel: 400, pinch: { x: 313, y: 236 } };
export const holds = (front: boolean): string => url(front ? 'hold-up-front' : 'hold-up');
/** Her open hand, palm up, somebody standing in it. Its back is towards us, so all of it lies before them (asked for so, 2026-12-23). `pinch`: where they stand. In the picture its fingers are up: `level` is how far it turns over for its palm to lie, its arm coming up from the right, and `down` where that comes from above. */
export const PALM = { hand: { w: 339, h: 760, wrist: { x: 81, y: 707 }, half: 60, pinch: { x: 140, y: 299 } }, src: url('hold-palm'), level: -1.17, down: -2.3 };
/** Open and empty, upright: a hand that has nothing yet, or that wants nothing (asked for so, 2026-12-23). */
export const EMPTY = { hand: { w: 360, h: 641, wrist: { x: 225, y: 595 }, half: 56, heel: 470, pinch: { x: 180, y: 250 } }, src: url('hand-empty') };
/** That hand shut, its fingers to the right: laid on the wrist of the open one it is that hand, closed on what it was given (asked for so, 2026-12-23). */
export const SHUT = { hand: { w: 608, h: 456, wrist: { x: 74, y: 159.5 }, half: 72.5, pinch: { x: 74, y: 159.5 } }, src: url('hand-fist') };
