import { read, write } from '../../memory';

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

/** One that hardly moves for so long has been laid on; any other is carried past. */
const LAID_MS = 110;
/** One who rests there and has never pulled is shown which way; this browser remembers that they have. */
const ASKS_MS = 550, PULLED = 'hyperdraft:finance:pulled';

export interface Pulls {
  /** So many strokes there are to make. */
  most: number;
  /** The pump itself is in the hand and has been carried up to somebody: a pull down is the first stroke. Else what is laid on it comes from above, and
   *  is there as it turns. */
  carried?: boolean;
  /** Whether the hand has come to the handle, and is not only a fingertip away. */
  reached?: (x: number, y: number) => boolean;
  /** The stroke number `k`. */
  pull: (k: number) => void;
  /** One more than there are. */
  refuse: () => void;
  /** How far down the handle is. */
  down: (part: number) => void;
  /** Whether it is shown which way to pull. */
  asks: (yes: boolean) => void;
}

/** A hand at the handle, from where it is now: laid on it makes one stroke, and one more for each pull down. */
export function handAt(at: { x: number; y: number }, { most, carried, reached, pull, refuse, down, asks }: Pulls): { to: (x: number, y: number) => void; gone: () => void } {
  let { x, y } = at, k = 0, handle = laidOn(y), held = false, stood = at, top = y;
  let laid: ReturnType<typeof setTimeout>, timer: ReturnType<typeof setTimeout>, asking: ReturnType<typeof setTimeout>;
  const shows = () => down(k < most ? downBy(handle, y) : 1);
  const comes = () => {
    held ||= reached?.(x, y) ?? true;
    if (!held) handle = laidOn(y);
  };
  const rests = () => {
    if (!held || !k) return;
    handle = rested(handle, y);
    shows();
  };
  const waits = () => {
    clearTimeout(timer);
    clearTimeout(asking);
    timer = setTimeout(rests, RESTS_MS);
    if (k < most && !read(PULLED, false)) asking = setTimeout(() => asks(true), ASKS_MS);
  };
  const lies = () => {
    clearTimeout(laid);
    if (carried) handle = laidOn(y);
    pull(++k);
    shows();
    waits();
  };
  const comesOn = () => {
    clearTimeout(laid);
    laid = setTimeout(lies, LAID_MS);
  };
  comes();
  comesOn();
  return {
    to(nx, ny) {
      [x, y] = [nx, ny];
      comes();
      if (Math.hypot(x - stood.x, y - stood.y) > STILL_PX) {
        stood = { x, y };
        if (k) waits();
        else comesOn();
      }
      if (!k && carried) {
        top = Math.min(top, y);
        if (y - top >= PULLS) lies();
        return;
      }
      const next = moved(handle, y);
      handle = next.handle;
      if (!k && handle.up !== null) lies();
      else if (next.stroke) {
        write(PULLED, true);
        asks(false);
        if (k < most) pull(++k);
        else refuse();
      }
      if (k) shows();
    },
    gone() {
      for (const t of [laid, timer, asking]) clearTimeout(t);
    },
  };
}
