// What an event's picture does: what stirs in it while she reads, and what her answer does to it. The tables: answered.ts for
// the wood, answers-later.ts for the town and the King. An answer is given in the order its event has them
// (content/events.ts), and is done as its price is paid (trade.ts); the picture stays as that left it for as long as the
// page is up. A limb is cut in the measure of its piece, 2000 wide; one painted anew is measured again.
// Where nothing is painted behind a limb it moves a little and comes back, or stands still: a coat with a hole in it is
// worse than an arm that hangs (2026-12-28). tools/see-events.mjs with AFTER=1 shows every one as it stays.

import type { SoundName } from "../audio/table.ts";
import type { Limb, Move } from "./lively.tsx";

type Heard = { readonly sound: SoundName; readonly after: number; readonly rate?: number; readonly gain?: number };
type Answer<L extends string> = {
  /** What each limb does; where its piece lies there more than once, `<place> <limb>` is the one at that place on the leaf. */
  readonly limbs?: Readonly<Partial<Record<L | `${number} ${L}`, Move>>>;
  /** Whole pieces, by their name or their place on the leaf (leaves.ts `parts`): a length is in hundredths of the piece. */
  readonly pieces?: Readonly<Record<number | string, Move>>;
  /** It gets dark. */
  readonly dusk?: true;
  readonly heard?: readonly Heard[];
};
export type Stirs = { readonly limbs: Readonly<Record<string, Readonly<Record<string, Limb>>>>; readonly answers: readonly Answer<string>[] };
export const stirs = <P extends string, L extends string>(limbs: Readonly<Record<P, Readonly<Partial<Record<L, Limb>>>>>, answers: readonly Answer<L>[]): Stirs => ({ limbs: limbs as Stirs["limbs"], answers });

/** Clean off the leaf, however small the picture stands on it: the last frame of what is thrown or carried away. On a phone's leaf it lay over the words else (2026-12-24). */
export const GONE = "translate(-60000u, 0u)";
/** Hangs, and goes `deg` to either side; the next beside it in another time. */
export const sways = (deg: number, ms: number, after = 0): Move => ({ after: -after, ms, over: true, frames: [`rotate(${-deg}deg)`, `rotate(${deg}deg)`] });
/** Lies still for the most of `ms`, and moves at its end. */
export const twitches = (ms: number, a: string, b: string): Move => ({ ms, over: true, frames: [[0, "none"], [0.72, "none"], [0.8, a], [0.88, b], [0.94, a], [1, "none"]] });
export const nods = (after: number, by = 7): Move => ({ after, ms: 620, frames: [[0, "none"], [0.3, `skewX(${by}deg) scaleY(.965)`], [0.62, `skewX(${-by / 4}deg)`], [1, "none"]] });
/** Set swinging, and it comes to hang as it hung. */
export const swung = (deg: number, ms = 1500, after = 0): Move => ({ after, ms, frames: [[0, "none"], [0.12, `rotate(${deg}deg)`], [0.32, `rotate(${-0.7 * deg}deg)`], [0.52, `rotate(${0.45 * deg}deg)`], [0.7, `rotate(${-0.24 * deg}deg)`], [0.86, `rotate(${0.1 * deg}deg)`], [1, "none"]] });
/** Struck so many times, `gap` ms apart. */
export const shakes = (after: number, times: number, gap: number, deg: number): Move => ({
  after, ms: times * gap, ease: "linear",
  frames: [[0, "none"], ...Array.from({ length: times }, (_, i): readonly (readonly [number, string])[] => [[(i + 0.2) / times, `rotate(${deg}deg)`], [(i + 0.55) / times, `rotate(${-deg / 3}deg)`], [(i + 0.9) / times, "none"]]).flat(), [1, "none"]],
});
/** Up out of where it lies, and back into it. */
export const leaps = (after: number, high: number, deg: number): Move => ({ after, ms: 620, frames: [[0, "none"], [0.42, `translate(0u, ${-high}u) rotate(${deg}deg)`], [0.86, "translate(0u, 6u)"], [1, "none"]] });
/** Thrown: so far along, so high and turned so often, in its own widths and heights, and it lies where it falls. */
export const tossed = (after: number, x: number, high: number, turns: number, down = 0, ms = 640): Move => ({
  after, ms, ease: "linear",
  frames: Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [t, `translate(${(100 * x * t).toFixed(0)}%, ${(100 * (down * t - 4 * high * t * (1 - t))).toFixed(0)}%) rotate(${(360 * turns * t).toFixed(0)}deg)`] as const; }),
});
