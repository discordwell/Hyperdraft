// What one does as he only stands there, once in a while: a row for each, of what it adds to how he stands (blows.ts `Sinks`)
// and when. Never two of a kind at once, and never on into a blow or a stride of his. With motion off nobody does any of it.

import * as THREE from "three";
import type { Sinks } from "./blows.ts";
import type { Copying, Does } from "./copies.ts";

type Idle = {
  readonly adds: Sinks;
  /** How long it takes him, s; so long he is on his way into it, and as long out of it; and how long after one of them another does it, at least, and at most. */
  readonly long: number;
  readonly in: number;
  readonly every: readonly [number, number];
};
export const IDLES = {
  /** Down at what he has held out all day, his arm sinking under it, and up again, and the arm with it. */
  glances: { adds: { head: { faces: -10, down: 26 }, trunk: { bent: 4 }, other: { at: -17, out: -0.12 } }, long: 2.7, in: 0.7, every: [6, 11] },
} as const satisfies Readonly<Record<string, Idle>>;
export type IdlesBy = keyof typeof IDLES;

/** Which of a kind did it last, and when the next may, s. */
export type Turns = { by: number; next: number };
export const TURNS = (): Turns => ({ by: -1, next: Number.NEGATIVE_INFINITY });

/** Out of it so fast where something else is to be done, s. */
const DROPS = 0.16;
const soft = (x: number): number => THREE.MathUtils.smoothstep(x, 0, 1);

/** `n`: which of his kind he is; `own`: his own share of a round. Asked at each picture, by a clock that stands still at 0 where nothing is to move. */
export function idler(turns: Turns, n: number, own: number, by: IdlesBy) {
  const idle: Idle = IDLES[by], [least, most] = idle.every;
  let was = 0, from: number | null = null, much = 0;
  return (time: number, does: Does): Copying | null => {
    const dt = Math.max(0, time - was), free = does === "stands";
    was = time;
    if (time === 0) {
      from = null;
      much = 0;
      return null;
    }
    // A clock that starts anew: a new fight.
    if (turns.next === Number.NEGATIVE_INFINITY || turns.next > time + most + idle.long) turns.next = time + least;
    // One after another; and from the first again where nobody is behind him.
    if (free && from === null && time >= turns.next && (n > turns.by || time > turns.next + 0.2)) {
      from = time;
      Object.assign(turns, { by: n, next: time + idle.long + THREE.MathUtils.lerp(least, most, (own * 7 + time) % 1) });
    }
    if (from === null && much === 0) return null;
    const u = from === null ? idle.long : time - from, wants = soft(Math.min(u, idle.long - u) / idle.in);
    much = free ? wants : Math.max(0, much - dt / DROPS);
    if (!free || u >= idle.long) from = null;
    return much === 0 ? null : { adds: [[idle.adds, much]], lift: 0, other: null, on: soft(Math.min(1, 4 * much)) };
  };
}
