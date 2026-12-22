// What a thing's body does when it is the one something is done to (2026-12-22): a kind of body each, so what has wings,
// what runs on wheels and what goes on four feet each answer in their own way, and no blow, run or door is the same jolt
// on all of them. A row says where the body goes and how it stands from moment to moment (foe-pose.ts); its
// limbs are the figure's own (kit.ts `Mood`). No three here.

import { ease, type FoePose, leap, swell, trip } from "./foe-pose.ts";

const { sin, min, max, PI } = Math;

export type Body = {
  /**
   * Running into the cage in fright, `t` ms after it set off to the left, `of` ms the whole way (the coordinator, 2026-12-22: "This is the joke
   * of the game: they are so frightened that they run into the cage by themselves"): at rest again `SETTLES` ms after it is in.
   */
  readonly runs: (t: number, of: number) => FoePose;
  /** Taking a blow of his from the left, `t` ms after it landed, `far` for how hard it was: home again by `FLINCH`. */
  readonly flinch: (t: number, far: number) => FoePose;
  /** Behind the door from the moment it slams, `t` ms on: up with a start, round to the door, and down `late` ms after the first. */
  readonly shut: (t: number, late: number) => FoePose;
};

/** How long a thing takes to have a blow out of its body, in ms at Normal (the coordinator, 2026-12-22: "about 250 to 300 ms"). */
export const FLINCH = 300;
/** How far a blow throws it, `hard` from 0 to 1 (stage/director.ts `Struck`): one he pays more for throws it further. */
const farOf = (hard: number): number => 0.45 + 1.15 * hard;
/** Its limbs flung at once and let go, its eyes screwed shut and then wide. */
const stung = (t: number): FoePose => ({ hit: 1 - ease(t, 100, FLINCH), eyes: 1 + 0.45 * trip(t, 110, 170, 220, FLINCH) });
/** A swing that dies away: `beats` there and backs in the time of a flinch. */
const wags = (t: number, beats: number): number => sin((t / FLINCH) * 2 * PI * beats) * max(0, 1 - t / FLINCH);

/** How long one that ran in takes to stand still. */
export const SETTLES = 260;
/** How far into its flight it is, 0 to 1: off with a start, and let go of as it comes in. */
const flight = (t: number, of: number): number => trip(t, 0, 60, of - 30, of + 50);
/** Its eyes as wide as they go, all the way and a moment after. */
const scared = (t: number, of: number): FoePose => ({ eyes: 1 + 0.6 * trip(t, 0, 50, of + 60, of + SETTLES), flees: flight(t, of) });
/** Coming to a stop: up to 1 and back as it runs up against the bars. */
const bumps = (t: number, of: number): number => swell(t, of - 20, of + 50, of + SETTLES);
/** A step's bounce, `ms` a step: off the floor in the middle of each. */
const step = (t: number, ms: number): number => Math.abs(sin((t / ms) * PI));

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
  // A blow sends it back on its heels, bent over it, and it steps up again.
  // Runs bent over with its knees up and its arms going, and skids.
  stands: {
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of); return { ...scared(t, of), up: 0.1 * step(t, 120) * go, tip: 0.26 * go + 0.1 * sin((t / 120) * PI) * go - 0.3 * b, spin: 0.35 * sin((t / 120) * PI) * go, attack: 0.55 * sin(t / 26) * go, tall: 1 + 0.06 * step(t, 120) * go - 0.1 * b }; },
    flinch: (t, far) => ({ ...stung(t), across: 0.13 * far * trip(t, 0, 70, 140, FLINCH), tip: -0.36 * far * trip(t, 0, 70, 110, 270), up: leap(t, 0, 150, 0.07 * far), tall: 1 - 0.14 * swell(t, 0, 35, 170) + 0.05 * swell(t, 180, 230, FLINCH) }),
    shut: sits(0.14, 0.8, 1.07, 0.09),
  },
  // What has wings beats up to the top of the cage and drops out of the air with them folded.
  // A blow blows it up and back, over itself, and it beats its way down again.
  // Flaps for its life, up and down as it goes, and flies into the bars.
  wings: {
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of); return { ...scared(t, of), up: (0.26 + 0.1 * sin(t / 55)) * go + 0.06 * b, tip: (0.3 + 0.16 * sin(t / 38)) * go - 0.4 * b, attack: 0.95 * sin(t / 17) * max(go, b), wide: 1 - 0.2 * b, tall: 1 + 0.1 * b }; },
    flinch: (t, far) => ({ ...stung(t), attack: 1.1 * wags(t, 2.5), across: 0.24 * far * trip(t, 0, 90, 130, FLINCH), up: 0.2 * far * trip(t, 0, 90, 130, FLINCH), tip: -0.7 * far * trip(t, 0, 80, 120, 260) + 0.18 * wags(t, 2) }),
    shut: (t, late) => {
      const d = down(t, late), b = lands(t, late), s = starts(t, late, 0);
      return { ...s, up: 0.3 * ease(t, 0, 120) * (1 - d) + 0.03 * sin(t / 16) * trip(t, 60, 120, DOWN, DOWN + late), attack: 0.9 * swell(t, 0, 70, 180), tall: 1 - 0.24 * d - 0.14 * b + sighs(t, late), wide: 1 + 0.04 * d + 0.12 * b, tip: 0.1 * sin(t / 30) * trip(t, 60, 120, DOWN, DOWN + late) + 0.12 * d, eyes: s.eyes! - 0.5 * d, down: d };
    },
  },
  // What runs on wheels hops round and goes over on its back.
  // A blow sends it rolling, once round on its foot and tipped off two of its wheels.
  // Rolls backwards over its own wheels, twice round, and tips up as it hits the bars.
  wheels: {
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of); return { ...scared(t, of), spin: 4 * PI * ease(t, 40, of), tip: 0.3 * sin(t / 62) * go + 0.5 * b, up: 0.03 * step(t, 70) * go }; },
    flinch: (t, far) => ({ ...stung(t), across: 0.32 * far * trip(t, 0, 110, 130, FLINCH), spin: 2 * PI * (1 - (1 - min(1, t / FLINCH)) ** 2), tip: -0.3 * far * swell(t, 0, 70, 230) }),
    shut: (t, late) => {
      const d = down(t, late), b = lands(t, late), s = starts(t, late, 0.2);
      return { ...s, spin: s.spin! * (1 - d), attack: -0.4 * swell(t, 0, 90, 230), tip: 0.12 * sin(t / 24) * trip(t, 60, 140, 200, DOWN) - 1.28 * d + 0.12 * b, across: -0.46 * d, up: s.up! + 0.26 * d + 0.05 * b, eyes: s.eyes! - 0.5 * d, down: d };
    },
  },
  // On four feet: straight up off all of them, then flat on its belly.
  // A blow has it straight up in the air with its back arched, and down low.
  // Gallops, both ends by turns, and sits down hard.
  paws: {
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of), beat = (t / 190) * PI; return { ...scared(t, of), up: 0.22 * step(t, 190) * go, tip: -0.32 * Math.cos(beat) * Math.sign(sin(beat)) * go - 0.24 * b, wide: 1 + 0.14 * step(t, 190) * go, tall: 1 - 0.1 * step(t, 190) * go - 0.1 * b }; },
    flinch: (t, far) => ({ ...stung(t), up: leap(t, 0, 200, 0.3 * far), across: 0.13 * far * trip(t, 0, 110, 160, FLINCH), tip: -0.24 * far * swell(t, 0, 70, 200), tall: 1 + 0.2 * swell(t, 0, 60, 170) - 0.2 * swell(t, 180, 215, FLINCH), wide: 1 - 0.1 * swell(t, 0, 60, 170) + 0.12 * swell(t, 180, 215, FLINCH) }),
    shut: sits(0.34, 0.7, 1.08, 0.04),
  },
  // A heap bursts, and falls in on itself.
  // A blow splashes it flat and wide, and it runs together again.
  // Pours along the floor, and piles up against the bars.
  heap: {
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of); return { ...scared(t, of), tall: 1 - (0.3 + 0.1 * sin(t / 28)) * go + 0.26 * b, wide: 1 + (0.2 + 0.08 * sin(t / 28)) * go - 0.14 * b, up: 0.05 * step(t, 80) * go, tip: 0.12 * sin(t / 34) * go }; },
    flinch: (t, far) => ({ ...stung(t), wide: 1 + 0.36 * far * swell(t, 0, 60, 250), tall: 1 - 0.36 * far * swell(t, 0, 60, 230) + 0.14 * swell(t, 200, 250, FLINCH), across: 0.06 * far * trip(t, 0, 60, 140, FLINCH) }),
    shut: sits(0.1, 0.62, 1.08, 0),
  },
  // Arms shoot up straight, and go limp.
  // A blow whips them back at the wrist, and they whip round again.
  // Scuttle on their fingers, all over the place, and throw themselves over the rim.
  arms: {
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of); return { ...scared(t, of), tip: 0.2 * go + 0.17 * sin(t / 19) * go - 0.2 * b, attack: 0.6 * sin(t / 23) * go + 0.5 * b, up: 0.06 * step(t, 60) * go, tall: 1 - 0.16 * go + 0.08 * b }; },
    flinch: (t, far) => ({ ...stung(t), attack: -1.1 * far * swell(t, 0, 60, 200) + 0.4 * swell(t, 190, 240, FLINCH), tip: -0.34 * far * trip(t, 0, 70, 90, 220) + 0.1 * swell(t, 190, 240, FLINCH), tall: 1 + 0.16 * swell(t, 0, 50, 150) - 0.1 * swell(t, 160, 200, FLINCH) }),
    shut: sits(0.05, 0.62, 1.05, 0.16),
  },
  // A rug of a thing arches, and is a rug.
  // A blow rucks it up into a hump that runs out of it at the back.
  // Humps along like a caterpillar in a hurry, and concertinas.
  rug: {
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of), hump = step(t, 150); return { ...scared(t, of), tall: 1 + 0.45 * hump * go + 0.2 * b, wide: 1 - 0.24 * hump * go - 0.2 * b, up: 0.04 * hump * go }; },
    flinch: (t, far) => ({ ...stung(t), tall: 1 + 0.5 * far * swell(t, 0, 80, 210) - 0.14 * swell(t, 200, 240, FLINCH), wide: 1 - 0.2 * far * swell(t, 0, 80, 210) + 0.08 * swell(t, 200, 240, FLINCH), across: 0.12 * far * trip(t, 0, 80, 140, FLINCH), tip: -0.16 * far * swell(t, 0, 80, 220) }),
    shut: sits(0.2, 0.72, 1.05, 0),
  },
  // What stands on long legs folds them.
  // A blow sets it swaying from the foot, with its knees gone.
  // Goes in great strides from one leg to the other, and has to hold itself up.
  legs: {
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of); return { ...scared(t, of), tip: 0.12 * go + 0.24 * sin((t / 170) * PI) * go - 0.22 * b, up: 0.08 * step(t, 170) * go, tall: 1 - 0.12 * (1 - step(t, 170)) * go - 0.08 * b, attack: 0.4 * sin(t / 30) * go }; },
    flinch: (t, far) => ({ ...stung(t), tip: -0.34 * far * wags(t, 1.5), tall: 1 - 0.14 * far * swell(t, 0, 50, 220), across: 0.05 * far * trip(t, 0, 60, 120, FLINCH) }),
    shut: sits(0.1, 0.66, 1.1, 0.06),
  },
  // Stone takes no notice, and is only ever seen to have moved: it is rocked on its foot and stands.
  stone: { runs: () => ({}), flinch: (t, far) => ({ tip: -0.08 * far * wags(t, 1.5) }), shut: (): FoePose => ({}) },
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
  scp_173: "stone",
};
/** How a body stands `ms` after a blow landed on it, or null once it has it out of its body. */
export const flinchOf = (body: BodyKind, ms: number, hard: number): FoePose | null => (ms >= FLINCH ? null : BODIES[body].flinch(ms, farOf(hard)));
export const bodyKind = (figure: string): BodyKind => HAS[figure.replace(/^a\d_/, "")] ?? "stands";
