// What is left of a ship she has broken, from the moment its hull gives until it lies on her (asked for so, 2026-12-24): it hangs bent in the
// hands that broke it, tears, and the hand that has it hauls it down. Only the times and the ways; hull.ts and parting.ts draw it, stage.ts moves it.
// Whoever makes a sound of it goes by TEARS and LANDS: seconds after the `break`.

/** Of its own, and not art.ts's: whoever only wants the times gets no pictures with them. */
const clamp = (x: number): number => Math.max(0, Math.min(1, x));

/** Seconds the hull hangs there bent before it tears in two: in hands, and with none on it. */
export const TEARS = { held: 0.3, loose: 0.1 } as const;
/** Seconds the hand takes to bring it down, and when it is there. */
export const HAULS = 0.6, LANDS = TEARS.held + HAULS, /** So long before that the stage says `down`, and in how many ms it will be. */ SAID = 0.15;
/** So many seconds a block of stone comes away in one piece in the hands that haul it off, before it gives between them; and how far down that is, in parts of its breadth: it gives a little at the first pull, and all of it comes with the second (asked for so, 2026-12-24). */
export const HAULED = 0.9;
export const hauledTo = (since: number): number => { const soft = (u: number): number => { const w = clamp(u); return w * w * (3 - 2 * w); }, u = since / HAULED; return 0.04 * soft(u / 0.3) + 0.12 * soft((u - 0.42) / 0.58); };
/** And for a block out of a wall: that is heavier, and the way from there to her is long. */
export const QUARRIED = 1;
/** How steep it stands in her cubicle, in radians: its bow down, its torn end up to the right. */
export const STANDS = 1.08;
/** How far bow and stern hang down by then, in radians: over a hand, and where nothing holds it. */
const FOLDS = { held: 0.5, loose: 0.2 } as const;

/** How far its bow and its stern hang down so long after it gave, from how far they did before: at once, a little too far, and then slowly further. */
export function folds(t: number, from: number, held: boolean): number {
  const to = held ? FOLDS.held : FOLDS.loose, u = Math.max(0, t) / 0.09;
  return from + (to - from) * (1 - Math.exp(-2.4 * u) * Math.cos(1.5 * u)) + 0.35 * Math.max(0, t - 0.1);
}
/** How much of the way down it has come, `u` of the time that its hand takes for it: it hangs in the hand first, and gives it a pull upwards; it is heavy, slow to begin with and fastest as it lands. */
export const comesDown = (u: number): number => clamp(u) ** 2.3 - 0.045 * Math.sin(Math.PI * clamp(u / 0.34));
/** And how much of the way to that side: it is over its place before it goes down into it. */
export const comesOver = (u: number): number => { const w = clamp(u / 0.72); return w * w * (3 - 2 * w); };
/** How far she goes down under it, of the most, `t` seconds after it landed: at once, and home as a heavy thing does, a little past it. */
export function dips(t: number): number { return t <= 0 || t > 0.9 ? 0 : t < 0.07 ? Math.sin((Math.PI / 2) * (t / 0.07)) : Math.exp(-5.2 * (t - 0.07)) * Math.cos(7.5 * (t - 0.07)); }
/** The most of that, in points of a page 1728 wide, for what is left of a ship that was so far across there. */
export const deep = (across: number): number => 7 + 13 * clamp((across - 120) / 220);
