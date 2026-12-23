// Whether he is afraid, told by the page as his health goes (low-health.tsx), as the last room's lines are (saying.ts):
// his body (hero.ts), the bars (door.tsx) and the lamp over him (world.ts) go by it. One stage is drawn at a time. No three here.

let now = false;
export function fears(is: boolean): void {
  now = is;
}
export const afraid = (): boolean => now;

/**
 * He holds on to his bars, so they rattle with him (asked for so, 2026-12-23: "THE BARS RATTLE WITH HIM ... in step with
 * each shiver one sees", every 2 to 3 s, never while a blow is played). A shiver is these knocks, ms from its start: he
 * and the steel go over to one side with each and back with the next, and the sound has a tick on each (`bars.shiver`).
 */
export const KNOCKS = [0, 70, 140, 215, 300] as const;
export const SHIVER = { every: 2600, lasts: 480 } as const;
/** How far over they are, -1 to 1, so many ms into a shiver. */
export function shiverAt(ms: number): number {
  const i = KNOCKS.findLastIndex((k) => k <= ms);
  return i < 0 || ms >= SHIVER.lasts ? 0 : (i % 2 === 0 ? 1 : -1) * (1 - 0.15 * i) * Math.exp(-(ms - KNOCKS[i]!) / 55);
}

let over = 0;
/** What shakes with him: told how far over it is, and whether any bar is up (with none it is the loose gate that rattles). */
type Shakes = (by: number, bars: boolean) => void;
const shaken = new Set<Shakes>();
export function shakes(by: number, bars: boolean): void {
  if (by === over && by === 0) return;
  over = by;
  shaken.forEach((shake) => shake(by, bars));
}
export const shaking = (): number => over;
export function onShakes(shake: Shakes): () => void {
  shaken.add(shake);
  return () => void shaken.delete(shake);
}

/** How bright a strip light that fails is at a moment, in seconds: two stutters close together, a long steady while, one more. Never three in a second. */
export function failing(time: number): number {
  const t = time % 4.3;
  return t < 0.07 ? 0.15 : t < 0.42 ? 0.9 : t < 0.56 ? 0.08 : t < 2.5 ? 0.86 + 0.05 * Math.sin(time * 40) : t < 2.6 ? 0.2 : 1;
}
