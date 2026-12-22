// How a thing's body stands at a moment, and the curves its acts, its stances and its answers are drawn with (foe-acts.ts,
// foe-bodies.ts). No three here: the beats read the acts too.

/** How a thing stands in the middle of an act: nothing named is as it stands at rest. */
export type FoePose = {
  /** How far into its own blow its limbs are, 0 to 1. */
  readonly attack?: number;
  /** How far from its place, right and up, in its own heights. */
  readonly across?: number;
  readonly up?: number;
  /** Turned about its height, and tipped to the left on its foot, in radians. */
  readonly spin?: number;
  readonly tip?: number;
  /** How tall and how wide, 1 as it stands; its foot stays on the floor. */
  readonly tall?: number;
  readonly wide?: number;
  /** How wide its eyes are open, 1 as it stands: frightened over it, sulking under it. */
  readonly eyes?: number;
  /** How far down it is behind a door, 0 to 1, for the limbs that hang or fold (kit.ts `Mood`). */
  readonly down?: number;
};

const { min, max } = Math;
/** 0 before `from`, 1 after `to`, eased between. */
export const ease = (t: number, from: number, to: number): number => {
  const u = min(1, max(0, (t - from) / (to - from)));
  return u * u * (3 - 2 * u);
};
/** Up to 1 at `top` and back to 0 at `to`, from `from`. */
export const swell = (t: number, from: number, top: number, to: number): number => ease(t, from, top) * (1 - ease(t, top, to));
/** Out by `there`, held until `leaves`, back by `home`. */
export const trip = (t: number, from: number, there: number, leaves: number, home: number): number => ease(t, from, there) * (1 - ease(t, leaves, home));
/** A leap `high` between two moments, along the arc a thing thrown takes. */
export const leap = (t: number, from: number, to: number, high: number): number => {
  const u = (t - from) / (to - from);
  return u <= 0 || u >= 1 ? 0 : 4 * high * u * (1 - u);
};
