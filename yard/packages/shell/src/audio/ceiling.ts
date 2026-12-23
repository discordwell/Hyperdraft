// The output's ceiling (player.ts): what the browser's limiter raises is taken off again, and what it lets through over
// the ceiling is bent under it. Nothing the page plays is ever clipped. Pure.

import { dbToGain } from "./level.ts";

/**
 * The gain that undoes a limiter's own: the Web Audio limiter makes up what it would take off a full-scale wave, to the
 * power 0.6 (its specification), at a threshold of `top` dB, a hard knee and `ratio`.
 */
export const evenGain = (top: number, ratio: number): number => dbToGain(top * (1 - 1 / ratio)) ** 0.6;

/** How far the curve reads: twice full scale, so what reaches it is halved first (`evenGain`'s caller). */
export const REACH = 2;
/** Where under the ceiling it begins to bend. */
const KNEE = 0.8;
const POINTS = 4097;

/**
 * The curve of the ceiling `top` dB for a wave shaper, whose input is the wave over `REACH`: straight up to the knee, then
 * ever flatter, its ends at the ceiling, which it holds for all beyond them.
 */
export function ceilingCurve(top: number): Float32Array<ArrayBuffer> {
  const ceiling = dbToGain(top);
  const knee = ceiling * KNEE;
  const room = ceiling - knee;
  return Float32Array.from({ length: POINTS }, (_, i) => {
    const x = REACH * ((2 * i) / (POINTS - 1) - 1);
    const a = Math.abs(x);
    return Math.sign(x) * (a <= knee ? a : knee + room * Math.tanh((a - knee) / room));
  });
}
