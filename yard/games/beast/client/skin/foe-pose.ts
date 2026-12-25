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
  /** How far its limbs are thrown by a blow it takes, 0 to 1. */
  readonly hit?: number;
  /** How far it is in flight into the cage, 0 to 1, for what it lets go of or holds on to (kit.ts `Mood`); below 0 for one of the men on his way out of one that burst. */
  readonly flees?: number;
  /** How many steps of its own it has gone, for legs that walk: whole as they stand together (kit.ts `Mood`). */
  readonly steps?: number;
  /** Which way it looks for somebody it cannot find, -1 to 1, from one side of the room to the other, for its head (kit.ts `Mood`). */
  readonly seeks?: number;
  /** How long it has been on its way in, in ms at Normal, for one that comes to its own place in the picture (Ruth to her desk; kit.ts `Mood`). */
  readonly comes?: number;
  /** How far it is through laying an egg, and through coming out of one, 0 to 1, for a body of its own that does it (SCP-3199; kit.ts `Mood`). */
  readonly lays?: number;
  /** How far it is through throwing a lock, 0 to 1, for an arm of its own that does it (the Doorman; lock-throw.ts, kit.ts `Mood`). */
  readonly throws?: number;
  readonly hatches?: number;
  /** How far it is into something only its own body can do, 0 to 1, for an act that means it: a pin that goes over, a bundle of bars in its arms (kit.ts `Mood`). */
  readonly own?: number;
  /** Which of its arms are out for whom, for a body of many that strikes from where it is (SCP-3125, O-5's cameras; kit.ts `Mood`). */
  readonly grasps?: Grasps;
};
/** How far each of its arms is on its way to him, 1 on him, below 0 drawn back for it, and where he stands from its own place, in its heights. */
export type Grasps = { readonly arms: readonly number[]; readonly to: { readonly across: number; readonly up: number; readonly tall: number } };

const { min, max } = Math;
/** Standing one way and another at once, the second thrown `toward` the right (1) or the left (-1). */
export const both = (a: FoePose, b: FoePose, toward: 1 | -1): FoePose => {
  const adds = (k: "attack" | "across" | "up" | "spin" | "tip" | "down" | "flees" | "seeks", side = 1): number => (a[k] ?? 0) + side * (b[k] ?? 0);
  const times = (k: "tall" | "wide" | "eyes"): number => (a[k] ?? 1) * (b[k] ?? 1);
  return { attack: adds("attack"), across: adds("across", toward), up: adds("up"), spin: adds("spin", toward), tip: adds("tip", toward), down: adds("down"), flees: adds("flees"), seeks: adds("seeks"), tall: times("tall"), wide: times("wide"), eyes: times("eyes"), hit: max(a.hit ?? 0, b.hit ?? 0) };
};
/** 0 before `from`, 1 after `to`, eased between. */
export const ease = (t: number, from: number, to: number): number => {
  const u = min(1, max(0, (t - from) / (to - from)));
  return u * u * (3 - 2 * u);
};
/** Up to 1 at `top` and back to 0 at `to`, from `from`. */
export const swell = (t: number, from: number, top: number, to: number): number => ease(t, from, top) * (1 - ease(t, top, to));
/** Out by `there`, held until `leaves`, back by `home`. */
export const trip = (t: number, from: number, there: number, leaves: number, home: number): number => ease(t, from, there) * (1 - ease(t, leaves, home));
/** What is packed too tight shoves all together: up to 1 and back, over and over, so the bars go with it (../door.tsx). */
export const heave = (t: number): number => Math.max(0, Math.sin((t / 860) * 2 * Math.PI)) ** 2;
/** A leap `high` between two moments, along the arc a thing thrown takes. */
export const leap = (t: number, from: number, to: number, high: number): number => {
  const u = (t - from) / (to - from);
  return u <= 0 || u >= 1 ? 0 : 4 * high * u * (1 - u);
};
