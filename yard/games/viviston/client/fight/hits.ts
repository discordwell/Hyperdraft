// How a ship takes what is thrown at it: one of 1 is a tick, one of 22 another event (asked for so, 2026-12-23). Everything here goes by what it takes off the hull.

export type Force = {
  /** Seconds in which everything stands still with the thing in the hull. */ readonly stop: number;
  /** Dots the whole picture is pushed, once, the way the blow goes. */ readonly shove: number;
  /** Dots a second the ship is thrown back. */ readonly back: number;
  /** Radians it tips over. */ readonly tips: number;
  /** Pieces of its own plates that come off it. */ readonly plates: number;
  readonly sparks: number;
};
/** What takes less is felt by nobody but the ship. */
const FELT = 5;
/** What takes as much as this is as hard as it gets. */
const MOST = 22;
export function forceOf(n: number): Force {
  const k = Math.min(1, Math.max(0, n) / MOST), felt = n >= FELT;
  return { stop: felt ? 0.03 + 0.08 * k : 0, shove: felt ? 4 + 11 * k : 0, back: 240 + 2500 * k, tips: 0.02 + 0.42 * k, plates: felt ? 2 + Math.round(5 * k) : 0, sparks: Math.round(3 + 25 * k) };
}
/** How large the number of a blow is written, in dots of a page 1728 wide. */
export const pxOf = (n: number): number => Math.min(76, 28 + 9 * Math.sqrt(Math.abs(n)));
/** Dots a ship on its spring goes for each dot a second it is thrown back with (the spring is in stage.ts: 120, damped 0.82). */
export const FAR_PER_SPEED = 0.038;

/** Seconds until a ship that was struck hangs level again. */
const LEVEL = 1.2;
/** The ships that swing after a hit. */
export class Tips {
  private readonly all = new Map<string, { readonly at: number; readonly how: number }>();
  add(id: string, how: number, now: number): void { this.all.set(id, { at: now, how: how + this.lean(id, now) * 0.5 }); }
  /** How it leans of that: over at once, past level, and home. */
  lean(id: string, now: number): number {
    const it = this.all.get(id); if (it === undefined) return 0;
    const t = now - it.at; if (t >= LEVEL) { this.all.delete(id); return 0; }
    return 2.05 * it.how * Math.exp(-5 * t) * Math.sin(9 * t) * Math.min(1, (LEVEL - t) / 0.3);
  }
}
