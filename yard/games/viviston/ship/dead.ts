// How she goes when she dies (asked for so, 2026-12-23): she does not breathe any more; then she drifts off from the eye, smaller and darker, and turns
// slowly as she goes, for nobody steers her: out here there is no way down. Nothing here draws: her skin and her places (index.ts) go by it, as by a blow (struck.ts).

import type { Sway } from './struck.ts';

/** "still": she holds as she is. "goes": she drifts off now. "lies": she is seen where she has come to rest, and hardly moves. */
export type Dead = 'still' | 'goes' | 'lies';
/** Degrees: about her own length, so that her belly comes to the eye and her wounds with it; about her middle, her head going from us; and on the glass, her head a little higher. */
const ROLL = -50, YAW = 11;
export const TILT = -4;
/** So much farther from the eye, of what it was; and dots of a page 1728 wide, up and aside. */
const FAR = 0.3, UP = 84, ASIDE = 84;
/** Seconds until she has turned so, until she is so far away, and until her light is out. */
const TURNS = 3, SECS = 1.6, FADES = 1.2;
const RAD = Math.PI / 180;
const ease = (t: number, long: number): number => { const u = Math.max(0, Math.min(1, t / long)); return u * u * u * (u * (6 * u - 15) + 10); };
/** How far away she is `t` seconds since she went, 1 after SECS: slow to begin, for she is heavy, and then nothing stops her. */
const gone = (t: number): number => { const far = (x: number): number => x - 0.5 * (1 - Math.exp(-x / 0.5)); return Math.min(1.3, far(Math.max(0, t)) / far(SECS)); };
/** How she is seen `t` seconds since she went. `off`: how much of the way is still seen, for the page after it shows her where she belongs. A blow may still be on her. `calm`: she does not move there. */
export const drifts = (blow: Sway | null, t: number, off: number, calm: boolean): Sway => {
  const turned = ease(t, TURNS), way = gone(calm ? SECS : t) * off, idle = (1 - off) * (calm ? 0 : 1), slow = (secs: number): number => Math.sin((2 * Math.PI * t) / secs) * idle;
  return {
    dents: blow?.dents ?? [], hops: blow?.hops ?? [0, 0, 0, 0], hopsAt: blow?.hopsAt ?? 0,
    roll: (blow?.roll ?? 0) + (ROLL * turned + 3 * slow(47)) * RAD, yaw: (YAW * turned + 3 * slow(71)) * RAD, tilt: (blow?.tilt ?? 0) + (TILT * turned + 0.6 * slow(59)) * RAD,
    down: (blow?.down ?? 0) - UP * way + 5 * slow(37), aside: ASIDE * way + 6 * slow(83), far: FAR * way,
  };
};
/** Whatever she is drawn on loses its light, or has it again at once. Where she lies there is a little more of it, for her wounds to be seen. */
export function dims(canvas: HTMLElement, how: Dead | null, calm: boolean): void {
  const out = how === 'goes' || how === 'lies';
  canvas.style.transition = out && !calm && (how === 'goes' || canvas.style.filter !== '') ? `filter ${FADES}s cubic-bezier(.4,0,.7,1) .1s` : 'none';
  canvas.style.filter = how === 'goes' ? 'brightness(.4) saturate(.6)' : how === 'lies' ? 'brightness(.56) saturate(.8)' : '';
}
