/** A pump's handle under a hand: laid on, it goes down once; for each stroke more the hand pulls it down again. It comes up
 *  with the hand, and by itself under one that rests. Time alone never makes a stroke. */

/** px down for a stroke, and px up after which the handle has come along. */
export const PULLS = 14, RISES = 8;
/** So long has a hand lain still when the handle has come up to it. */
export const RESTS_MS = 140;
/** A hand that wanders less than this lies still. */
export const STILL_PX = 3;

export interface Handle {
  /** From where the next pull is measured; null: it is down, and has not come up yet. */
  up: number | null;
  /** The lowest the hand has been since it went down. */
  low: number;
}

/** It lies in a hand at height `y` and is down. */
export const laidOn = (y: number): Handle => ({ up: null, low: y });

/** The hand has moved to `y`: where the handle is then, and whether that was a stroke. */
export function moved({ up, low }: Handle, y: number): { handle: Handle; stroke: boolean } {
  if (up === null) return { handle: y <= low - RISES ? { up: y, low } : { up, low: Math.max(low, y) }, stroke: false };
  if (y - up >= PULLS) return { handle: laidOn(y), stroke: true };
  return { handle: { up: Math.min(up, y), low }, stroke: false };
}

/** The hand lies still at `y`: the handle has come up to it. */
export const rested = (handle: Handle, y: number): Handle => ({ up: y, low: handle.low });

/** How far down it is, 0 to 1, with the hand at `y`. */
export const downBy = ({ up, low }: Handle, y: number): number => Math.max(0, Math.min(1, up === null ? 1 - (low - y) / RISES : (y - up) / PULLS));
