// The rig (SPEC §8.1, §9.6 motion): breathing, lunge, knockback and shake as
// plain transforms over time, read from the client's clock. Poses swap hard.

import { skin } from "../shared/theme/skin-a.ts";

/** Breathing: a vertical scale of 1.2% over 3.2 s. */
export function breath(now: number, phase: number): number {
  const m = skin.motion;
  return 1 + m.breathScale * 0.5 * (1 + Math.sin(((now + phase) / m.breathPeriod) * Math.PI * 2));
}

/** An offset that jumps to `peak` and eases back to 0 over `ms` from `start`. */
export function easeBack(now: number, start: number, ms: number, peak: number): number {
  const t = (now - start) / ms;
  if (t < 0 || t >= 1) return 0;
  return peak * (1 - t) * (1 - t);
}

/** A shake of `amp` pixels for `ms`, alternating each 30 ms. */
export function shake(now: number, start: number, ms: number, amp: number): number {
  const t = now - start;
  if (t < 0 || t >= ms) return 0;
  return (Math.floor(t / 30) % 2 === 0 ? 1 : -1) * amp * (1 - t / ms);
}
