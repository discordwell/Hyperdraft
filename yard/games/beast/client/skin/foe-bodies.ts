// What a thing's body does when it is the one something is done to (2026-12-22): a kind of body each, so what has wings,
// what runs on wheels and what goes on four feet each answer in their own way, and no blow, run or door is the same jolt
// on all of them. A row says where the body goes and how it stands from moment to moment (foe-pose.ts); its
// limbs are the figure's own (kit.ts `Mood`). No three here.

import { ease, type FoePose, leap, swell, trip } from "./foe-pose.ts";

const { sin, min } = Math;

export type Body = {
  /** Behind the door from the moment it slams, `t` ms on: up with a start, round to the door, and down `late` ms after the first. */
  readonly shut: (t: number, late: number) => FoePose;
};

/** When the first one behind a door goes down, and how long it falls, in ms at Normal from the slam. */
const DOWN = 250, FALLS = 90;
/** How much later each next one behind the same door goes down: a crowd, not a queue. */
export const NEXT_DOWN = 50;

/** What everything does as the door slams: it jumps `high` and looks round at the door. */
const starts = (t: number, late: number, high: number): FoePose => ({ up: leap(t, 0, 210, high), spin: 1.35 * trip(t, 20, 100, DOWN + late, DOWN + FALLS + late + 60), eyes: 1 + 0.45 * trip(t, 0, 50, DOWN + late, DOWN + FALLS + late) });
/** How far down it is: falling faster and faster, and there. */
const down = (t: number, late: number): number => min(1, Math.max(0, (t - DOWN - late) / FALLS)) ** 2;
/** The bounce as it lands. */
const lands = (t: number, late: number): number => swell(t, DOWN + FALLS + late - 20, DOWN + FALLS + late + 20, DOWN + FALLS + late + 200);
/** A sigh, once it is down. */
const sighs = (t: number, late: number): number => 0.014 * sin(t / 520) * ease(t, DOWN + 300 + late, DOWN + 700 + late);

/** Down `tall` of its height and `wide` of its width, leaning `tip`. */
const sits = (high: number, tall: number, wide: number, tip: number) => (t: number, late: number): FoePose => {
  const d = down(t, late), b = lands(t, late), s = starts(t, late, high);
  return { ...s, attack: 0.55 * trip(t, 0, 80, DOWN - 60, DOWN + late + FALLS), tall: 1 + 0.12 * swell(t, 0, 90, 230) - (1 - tall) * d - 0.12 * b + sighs(t, late), wide: 1 - 0.06 * swell(t, 0, 90, 230) + (wide - 1) * d + 0.1 * b, tip: tip * d, eyes: s.eyes! - 0.5 * d, down: d };
};

/** Each kind of body. */
export const BODIES = {
  // On two feet: up on its toes, then down on its behind with its head hanging.
  stands: { shut: sits(0.14, 0.8, 1.07, 0.09) },
  // What has wings beats up to the top of the cage and drops out of the air with them folded.
  wings: {
    shut: (t, late) => {
      const d = down(t, late), b = lands(t, late), s = starts(t, late, 0);
      return { ...s, up: 0.3 * ease(t, 0, 120) * (1 - d) + 0.03 * sin(t / 16) * trip(t, 60, 120, DOWN, DOWN + late), attack: 0.9 * swell(t, 0, 70, 180), tall: 1 - 0.24 * d - 0.14 * b + sighs(t, late), wide: 1 + 0.04 * d + 0.12 * b, tip: 0.1 * sin(t / 30) * trip(t, 60, 120, DOWN, DOWN + late) + 0.12 * d, eyes: s.eyes! - 0.5 * d, down: d };
    },
  },
  // What runs on wheels hops round and goes over on its back.
  wheels: {
    shut: (t, late) => {
      const d = down(t, late), b = lands(t, late), s = starts(t, late, 0.2);
      return { ...s, spin: s.spin! * (1 - d), attack: -0.4 * swell(t, 0, 90, 230), tip: 0.12 * sin(t / 24) * trip(t, 60, 140, 200, DOWN) - 1.28 * d + 0.12 * b, across: -0.46 * d, up: s.up! + 0.26 * d + 0.05 * b, eyes: s.eyes! - 0.5 * d, down: d };
    },
  },
  // On four feet: straight up off all of them, then flat on its belly.
  paws: { shut: sits(0.34, 0.7, 1.08, 0.04) },
  // A heap bursts, and falls in on itself.
  heap: { shut: sits(0.1, 0.62, 1.08, 0) },
  // Arms shoot up straight, and go limp.
  arms: { shut: sits(0.05, 0.62, 1.05, 0.16) },
  // A rug of a thing arches, and is a rug.
  rug: { shut: sits(0.2, 0.72, 1.05, 0) },
  // What stands on long legs folds them.
  legs: { shut: sits(0.1, 0.66, 1.1, 0.06) },
} as const satisfies Readonly<Record<string, Body>>;
export type BodyKind = keyof typeof BODIES;

/** The kind of body each thing has, by its figure (cast.ts `castKind`), with no act before it; the rest stand on two feet. */
const HAS: Readonly<Record<string, BodyKind>> = {
  hall_moth: "wings", big_moth: "wings",
  office_chair: "wheels", third_chair: "wheels",
  specimen: "paws", lab_rat: "paws", kennel_dog: "paws", extra_dog: "paws", extra_dog_up: "paws", vents: "paws",
  rat_swarm: "heap", shoes: "heap", shoes_up: "heap", runner: "heap",
  drain_hands: "arms", storm_arm: "arms",
  crawler: "rug",
  fence_walker: "legs", pole: "legs",
};
export const bodyKind = (figure: string): BodyKind => HAS[figure.replace(/^a\d_/, "")] ?? "stands";
