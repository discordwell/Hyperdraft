// His weight in the room (2026-12-24, asked for so): where he lands or slams, the floor gives a low thud (beats.tsx) and
// those near him hop with it (theatre.tsx). It holds nothing up. No three here.

import { LANDS, type MotionName } from "./motions.ts";

/** The motions that end on the floor or against a door with all of him: how hard, 0 to 1, how far through it, and how long after that, ms. */
export const LANDS_HARD: Readonly<Partial<Record<MotionName, { readonly much: number; readonly at?: number; readonly after?: number }>>> = {
  stomp: { much: 1 },
  slam: { much: 0.75 },
  bars: { much: 0.55 },
  pounce: { much: 0.45, after: 70 },
  falls: { much: 1, at: LANDS },
};

let last: { readonly at: number; readonly much: number } | null = null;
export function thuds(at: number, much: number): void { last = { at, much }; }

/** How high the nearest hop, in their own heights, how far off nobody does, in his, how long one is in the air and how late the floor gets there, ms. */
const HOPS = { high: 0.075, reaches: 2.4, ms: 210, late: 55 } as const;
/** How high off the floor one is who stands `far` from him, in his heights. */
export function hopAt(now: number, far: number): number {
  if (last === null) return 0;
  const u = (now - last.at - HOPS.late * far) / HOPS.ms;
  return u <= 0 || u >= 1 ? 0 : 4 * u * (1 - u) * HOPS.high * last.much * Math.max(0, 1 - far / HOPS.reaches);
}
