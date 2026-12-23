// How she goes when she dies (asked for so, 2026-12-23): she does not breathe any more; then she rolls over, her bow goes down first and all of her
// after it, and her light goes out. So she lies from then on. Nothing here draws: her skin and her places (index.ts) go by it, as by a blow (struck.ts).

import type { Sway } from './struck.ts';

/** "still": she holds as she is. "goes": she goes down now. "lies": she has come to rest, where she is seen now. */
export type Dead = 'still' | 'goes' | 'lies';
/** Degrees about her own length: her belly comes up to the eye, and her wounds with it. Degrees her bow is lower, and dots of a page 1728 wide. */
const ROLL = -50, TILT = 6.5, DOWN = 118;
/** Seconds until she is down, and until her light is out. */
const SECS = 1.5, FADES = 1.2;
const RAD = Math.PI / 180;
/** Slow to begin, for she is heavy, and slow to end, for nothing stops her. */
const ease = (from: number, long: number, t: number): number => { const u = Math.max(0, Math.min(1, (t - from) / long)); return u * u * u * (u * (6 * u - 15) + 10); };
/** How she lies `t` seconds since she went. `sank`: how much of the way down is still seen, for the page after it shows her where she belongs. A blow may still be on her. */
export const falls = (blow: Sway | null, t: number, sank: number): Sway => ({
  dents: blow?.dents ?? [], hops: blow?.hops ?? [0, 0, 0, 0], hopsAt: blow?.hopsAt ?? 0,
  roll: (blow?.roll ?? 0) + ROLL * RAD * ease(0, SECS * 0.85, t), tilt: (blow?.tilt ?? 0) + TILT * RAD * ease(0.12, SECS * 0.85, t), down: (blow?.down ?? 0) + DOWN * sank * ease(0.2, SECS - 0.2, t),
});
/** Whatever she is drawn on loses its light, or has it again at once. Where she lies there is a little more of it, for her wounds to be seen. */
export function dims(canvas: HTMLElement, how: Dead | null, calm: boolean): void {
  const out = how === 'goes' || how === 'lies';
  canvas.style.transition = out && !calm && (how === 'goes' || canvas.style.filter !== '') ? `filter ${FADES}s cubic-bezier(.4,0,.7,1) .1s` : 'none';
  canvas.style.filter = how === 'goes' ? 'brightness(.4) saturate(.6)' : how === 'lies' ? 'brightness(.56) saturate(.8)' : '';
}
