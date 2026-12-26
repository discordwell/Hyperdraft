// What a thing's body does when it is the one something is done to (2026-12-22): a kind of body each, so a man, what goes on four
// feet and a heap each answer in their own way, and no blow, run or door is the same jolt
// on all of them. A row says where the body goes and how it stands from moment to moment (foe-pose.ts); its
// limbs are the figure's own (kit.ts `Mood`). No three here.

import { ease, type FoePose, leap, swell, trip } from "./foe-pose.ts";

const { sin, cos, min, max, PI } = Math;

export type Body = {
  /**
   * Running into the cage in fright, `t` ms after it set off to the left, `of` ms the whole way (the coordinator, 2026-12-22: "This is the joke
   * of the game: they are so frightened that they run into the cage by themselves"): at rest again `SETTLES` ms after it is in.
   */
  readonly runs: (t: number, of: number) => FoePose;
  /**
   * Out of a cage that burst, `t` ms after it was told to, `of` ms the whole way to its place at the right: packed against the
   * bars until they give (`GIVES`), then out over the others (the coordinator, 2026-12-22: "the things come out over each
   * other, each its own way"); at rest again `SETTLES` ms after it is there.
   */
  readonly bursts: (t: number, of: number) => FoePose;
  /** Taking a blow of his from the left, `t` ms after it landed, `far` for how hard it was: home again by `FLINCH`. */
  readonly flinch: (t: number, far: number) => FoePose;
  /** Behind the door from the moment it slams, `t` ms on: up with a start, round to the door, and `late` ms after the first the way it stays. */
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

/** When the bars of a cage that bursts give, in ms after the turn's end tells it (../door.tsx `CageBars`). */
export const GIVES = 170;
/** Packed against the bars: squeezed and shaking, until they give. */
const packed = (t: number): number => trip(t, 0, 100, GIVES - 20, GIVES + 50);
/** On its way out, 0 to 1. */
const loose = (t: number, of: number): number => trip(t, GIVES - 10, GIVES + 70, of - 70, of + 40);
/** What every one of them does: `over` how high it goes over the others, higher for one with further to go. */
const outOf = (t: number, of: number, over: number): FoePose & { readonly up: number; readonly tall: number; readonly wide: number; readonly across: number } => {
  const p = packed(t), b = bumps(t, of);
  return { across: 0.05 * sin(t / 9) * p, up: leap(t, GIVES - 20, of, over * (0.55 + of / 900)), tall: 1 + 0.08 * p - 0.16 * b, wide: 1 - 0.1 * p + 0.1 * b, eyes: 1 + 0.5 * trip(t, 0, 60, of, of + SETTLES) };
};
/** Head over heels to the right, `turns` round about its own middle. */
const tumbles = (t: number, of: number, turns: number): { readonly tip: number; readonly across: number; readonly up: number } => {
  const tip = -2 * PI * turns * ease(t, GIVES, of);
  return { tip, across: sin(tip) / 2, up: (1 - cos(tip)) / 2 };
};

/**
 * How much bigger the slam on so many things is than on one: nothing for one, all of it from five up (the coordinator,
 * 2026-12-22: "with four or more in it the slam should be bigger than with one").
 */
export const slamOf = (heads: number): number => min(1, max(0, heads - 1) / 4);

/** When the first one behind a door goes down, and how long it falls, in ms at Normal from the slam. */
export const GOES_DOWN = 250;
const FALLS = 90;
/** How much later each next one behind the same door goes down: a crowd, not a queue. */
export const NEXT_DOWN = 50;

/** What everything does as the door slams: it jumps `high` and looks round at the door. */
const starts = (t: number, late: number, high: number): FoePose => ({ up: leap(t, 0, 210, high), spin: 1.35 * trip(t, 20, 100, GOES_DOWN + late, GOES_DOWN + FALLS + late + 60), eyes: 1 + 0.45 * trip(t, 0, 50, GOES_DOWN + late, GOES_DOWN + FALLS + late) });
/** How far it is into the way it stays: faster and faster, and there. */
const down = (t: number, late: number): number => min(1, Math.max(0, (t - GOES_DOWN - late) / FALLS)) ** 2;
/** The bounce as it lands. */
const lands = (t: number, late: number): number => swell(t, GOES_DOWN + FALLS + late - 20, GOES_DOWN + FALLS + late + 20, GOES_DOWN + FALLS + late + 200);

/**
 * A thing shut in (2026-12-22, the coordinator: a thing is never the joke, nor is "what it looks like shut in"; "Dull, still
 * and turned towards him is worse than teeth"): it comes round from the door to him all at once, `near` the bars and
 * leaning `tip` to them, `tall` and `wide` of itself, and from then on nothing of it moves (cast.ts stops its idle).
 */
const waits = (high: number, near: number, tip: number, tall: number, wide: number, round = 0.2) => (t: number, late: number): FoePose => {
  const d = down(t, late), s = starts(t, late, high);
  return { ...s, attack: 0.55 * trip(t, 0, 80, GOES_DOWN - 60, GOES_DOWN + late + FALLS), across: -near * d, tall: 1 + 0.12 * swell(t, 0, 90, 230) + (tall - 1) * d, wide: 1 - 0.06 * swell(t, 0, 90, 230) + (wide - 1) * d, tip: tip * d, spin: s.spin! - round * d, down: d };
};

/** Each kind of thing's body. */
const THINGS = {
  // On two feet: up on its toes, then up against the bars with its arms at its sides.
  // A blow sends it back on its heels, bent over it, and it steps up again.
  // Runs bent over with its knees up and its arms going, and skids.
  // Comes out thrown on its back, arms and legs going, and gets its feet under it.
  stands: {
    bursts: (t, of) => { const o = outOf(t, of, 0.34), go = loose(t, of); return { ...o, tip: -0.95 * go + 0.1 * sin(t / 40) * go, attack: 0.5 * packed(t) + (0.55 + 0.45 * sin(t / 24)) * go + 0.4 * bumps(t, of) }; },
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of); return { ...scared(t, of), up: 0.1 * step(t, 120) * go, tip: 0.26 * go + 0.1 * sin((t / 120) * PI) * go - 0.3 * b, spin: 0.35 * sin((t / 120) * PI) * go, attack: 0.55 * sin(t / 26) * go, tall: 1 + 0.06 * step(t, 120) * go - 0.1 * b }; },
    flinch: (t, far) => ({ ...stung(t), across: 0.13 * far * trip(t, 0, 70, 140, FLINCH), tip: -0.36 * far * trip(t, 0, 70, 110, 270), up: leap(t, 0, 150, 0.07 * far), tall: 1 - 0.14 * swell(t, 0, 35, 170) + 0.05 * swell(t, 180, 230, FLINCH) }),
    shut: waits(0.14, 0.08, 0.07, 0.98, 0.95),
  },
  // On four feet: straight up off all of them, then low at the bars.
  // A blow has it straight up in the air with its back arched, and down low.
  // Gallops, both ends by turns, and sits down hard.
  // Goes over the rest in one long bound, stretched right out, and lands on its front feet.
  paws: {
    bursts: (t, of) => { const o = outOf(t, of, 0.62), go = loose(t, of); return { ...o, tip: (0.5 * ease(t, GIVES + 60, of) * 2 - 0.5) * go + 0.2 * bumps(t, of), wide: o.wide + 0.26 * go, tall: o.tall - 0.1 * go, attack: 0.9 * go }; },
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of), beat = (t / 190) * PI; return { ...scared(t, of), up: 0.22 * step(t, 190) * go, tip: -0.32 * Math.cos(beat) * Math.sign(sin(beat)) * go - 0.24 * b, wide: 1 + 0.14 * step(t, 190) * go, tall: 1 - 0.1 * step(t, 190) * go - 0.1 * b }; },
    flinch: (t, far) => ({ ...stung(t), up: leap(t, 0, 200, 0.3 * far), across: 0.13 * far * trip(t, 0, 110, 160, FLINCH), tip: -0.24 * far * swell(t, 0, 70, 200), tall: 1 + 0.2 * swell(t, 0, 60, 170) - 0.2 * swell(t, 180, 215, FLINCH), wide: 1 - 0.1 * swell(t, 0, 60, 170) + 0.12 * swell(t, 180, 215, FLINCH) }),
    shut: waits(0.34, 0.12, 0.04, 0.94, 1.02),
  },
  // SCP-939, which is all ears (2026-12-24; scp_939.ts has its limbs): behind the door it lies down again and is still.
  // A blow has it up on its hind legs with both paws on its ears, where it stands: it is the noise that hurts it.
  // Runs so, upright and blind, on short quick steps.
  // Goes over the rest in one long bound, as what goes on four feet does.
  ears: {
    bursts: (t, of) => { const o = outOf(t, of, 0.3), go = loose(t, of); return { ...o, attack: 0.95 * go }; },
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of); return { ...scared(t, of), up: 0.05 * step(t, 90) * go, tip: 0.05 * sin((t / 90) * PI) * go - 0.08 * b }; },
    flinch: (t, far) => ({ ...stung(t), across: 0.1 * far * trip(t, 0, 70, 140, FLINCH), tip: -0.11 * far * swell(t, 0, 70, 200) }),
    shut: (t, late) => ({ ...waits(0, 0.02, 0, 1, 1, 0.02)(t, late), attack: 0 }),
  },
  // SCP-2006 under its sheet (2026-12-24; big/scp_2006.ts has its limbs): three metres of it, so nothing of it is squashed or flies.
  // A blow has it a heavy step back.
  // Runs on its toes with its hands before its mouth.
  // Comes out over the rest with both its arms before it.
  sheeted: {
    bursts: (t, of) => { const o = outOf(t, of, 0.16), go = loose(t, of); return { ...o, tall: 1, wide: 1, up: o.up + 0.03 * step(t, 170) * go, tip: 0.06 * packed(t) - 0.1 * go, attack: 0.3 * packed(t), flees: -go }; },
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of); return { ...scared(t, of), up: 0.045 * step(t, 125) * go, tip: 0.12 * go + 0.035 * sin((t / 125) * PI) * go - 0.14 * b }; },
    flinch: (t, far) => ({ ...stung(t), across: 0.1 * far * trip(t, 0, 80, 150, FLINCH), tip: -0.12 * far * trip(t, 0, 70, 120, 280) }),
    shut: (t, late) => ({ ...waits(0.06, 0.05, 0, 1, 1)(t, late), tall: 1, wide: 1, attack: 0 }),
  },
  // SCP-1048, packed so hard with straw that nothing of it bends (2026-12-24; big/scp_1048.ts has its arms and legs).
  // A blow has it back on its heels like a board, and it comes up again.
  // Runs on two stiff legs, from side to side.
  // Comes out as it went in, on its feet.
  stitched: {
    bursts: (t, of) => { const o = outOf(t, of, 0.24), go = loose(t, of); return { ...o, tall: 1, wide: 1, tip: 0.08 * packed(t) + 0.13 * sin((t / 110) * PI) * go, attack: 0.3 * packed(t), flees: -go }; },
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of); return { ...scared(t, of), up: 0.05 * step(t, 118) * go, tip: 0.06 * go + 0.15 * sin((t / 118) * PI) * go - 0.16 * b }; },
    flinch: (t, far) => ({ ...stung(t), across: 0.12 * far * trip(t, 0, 80, 150, FLINCH), tip: -0.3 * far * trip(t, 0, 80, 120, 290), up: leap(t, 0, 130, 0.03 * far) }),
    shut: (t, late) => ({ ...waits(0.08, 0.06, 0, 1, 1)(t, late), tall: 1, wide: 1, attack: 0 }),
  },
  // The Little Bear is stuffed sleeves (2026-12-24; big/bear.ts lays them): whatever is done to it, it flops.
  // A blow throws it back, and it hangs over it.
  // Runs falling forward from one stump to the other.
  // Is thrown out over the rest.
  sewn: {
    bursts: (t, of) => { const o = outOf(t, of, 0.5), go = loose(t, of); return { ...o, tall: 1, wide: 1, tip: 0.12 * packed(t) - 0.5 * go + 0.14 * sin(t / 40) * go, attack: 0.3 * packed(t), flees: -go }; },
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of); return { ...scared(t, of), up: 0.1 * step(t, 95) * go, tip: 0.2 * go + 0.1 * sin((t / 95) * PI) * go - 0.3 * b }; },
    flinch: (t, far) => ({ ...stung(t), across: 0.2 * far * trip(t, 0, 80, 150, FLINCH), tip: -0.3 * far * trip(t, 0, 80, 120, 290), up: leap(t, 0, 170, 0.12 * far) }),
    shut: (t, late) => ({ ...waits(0.12, 0.08, 0.05, 1, 1)(t, late), tall: 1, wide: 1, attack: 0 }),
  },
  // SCP-682, as heavy as a lorry (2026-12-24; big/scp_682.ts has its limbs): nothing of it is squashed and it leaves the floor for nobody. Behind the
  // door it goes down on its belly again.
  // A blow rocks it back over its hind legs, and that is all.
  // Runs low and long, its own weight pushing it on.
  // Breaks out over the bars and comes down on all four.
  hulk: {
    bursts: (t, of) => { const o = outOf(t, of, 0.1), go = loose(t, of); return { ...o, tall: 1, wide: 1, tip: 0.045 * packed(t) + 0.08 * go - 0.05 * bumps(t, of), attack: 0.3 * packed(t) + 0.5 * go * (1 - ease(t, GIVES + 160, of)), flees: -go }; },
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of); return { ...scared(t, of), up: 0.02 * step(t, 210) * go, tip: 0.03 * sin((t / 210) * PI) * go - 0.05 * b }; },
    flinch: (t, far) => ({ ...stung(t), across: 0.11 * far * trip(t, 0, 80, 160, FLINCH), tip: -0.075 * far * trip(t, 0, 70, 130, 280) }),
    shut: (t, late) => ({ ...waits(0.06, 0.03, 0, 1, 1, 0.03)(t, late), wide: 1, attack: 0 }),
  },
  // SCP-3199, all neck (2026-12-24; big/scp_3199.ts has its limbs): behind the door it is down in its shell, and shut in it.
  // A blow has its neck shoot up and its hands with it, a step back.
  // Runs with its head in its shell, on short quick steps.
  // Comes out over the rest in one hop, its neck straight out before it.
  plucked: {
    bursts: (t, of) => { const o = outOf(t, of, 0.4), go = loose(t, of); return { ...o, tall: 1, wide: 1, tip: 0.07 * packed(t) - 0.14 * go + 0.06 * sin(t / 34) * go, attack: 0.25 * packed(t) + 0.8 * go }; },
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of); return { ...scared(t, of), up: 0.045 * step(t, 100) * go, tip: 0.09 * go + 0.06 * sin((t / 100) * PI) * go - 0.14 * b }; },
    flinch: (t, far) => ({ ...stung(t), across: 0.12 * far * trip(t, 0, 70, 140, FLINCH), tip: -0.1 * far * trip(t, 0, 70, 120, 280), up: leap(t, 0, 160, 0.03 * far) }),
    shut: (t, late) => ({ ...waits(0.08, 0.07, 0, 1, 1, 0.1)(t, late), wide: 1, attack: 0 }),
  },
  // A heap bursts, and gathers up against the bars.
  // A blow splashes it flat and wide, and it runs together again.
  // Pours along the floor, and piles up against the bars.
  // Gushes out under everybody, low and wide, and piles up again.
  heap: {
    bursts: (t, of) => { const o = outOf(t, of, 0.05), go = loose(t, of); return { ...o, tall: o.tall + 0.3 * packed(t) - (0.42 + 0.08 * sin(t / 22)) * go + 0.4 * bumps(t, of), wide: o.wide + (0.5 + 0.1 * sin(t / 22)) * go, tip: 0.1 * sin(t / 30) * go, attack: 0.6 * go }; },
    runs: (t, of) => { const go = flight(t, of), b = bumps(t, of); return { ...scared(t, of), tall: 1 - (0.3 + 0.1 * sin(t / 28)) * go + 0.26 * b, wide: 1 + (0.2 + 0.08 * sin(t / 28)) * go - 0.14 * b, up: 0.05 * step(t, 80) * go, tip: 0.12 * sin(t / 34) * go }; },
    flinch: (t, far) => ({ ...stung(t), wide: 1 + 0.36 * far * swell(t, 0, 60, 250), tall: 1 - 0.36 * far * swell(t, 0, 60, 230) + 0.14 * swell(t, 200, 250, FLINCH), across: 0.06 * far * trip(t, 0, 60, 140, FLINCH) }),
    shut: waits(0.1, 0.08, 0.05, 1.06, 0.88),
  },
  // Stone takes no notice, and is only ever seen to have moved: it is rocked on its foot and stands.
  stone: { runs: () => ({}), bursts: () => ({}), flinch: (t, far) => ({ tip: -0.08 * far * wags(t, 1.5) }), shut: (): FoePose => ({}) },
} as const satisfies Readonly<Record<string, Body>>;
/**
 * One of the men (2026-12-24, as asked for: "more like MTF task force"): grown and trained, so nothing of him is squashed
 * or swells. What his body does for a blow, a run and a door his own bones do (drill.ts); here is only how far it is.
 */
const trained: Body = {
  runs: (t, of) => { const go = flight(t, of), b = bumps(t, of); return { ...scared(t, of), up: 0.035 * step(t, 145) * go, tip: 0.07 * go - 0.06 * b }; },
  bursts: (t, of) => { const o = outOf(t, of, 0.05), go = loose(t, of); return { ...o, tall: 1, wide: 1, up: o.up + 0.035 * step(t, 145) * go, tip: -0.07 * go, attack: 0.3 * packed(t), flees: -go }; },
  flinch: (t, far) => ({ ...stung(t), across: 0.1 * far * trip(t, 0, 70, 150, FLINCH), tip: -0.09 * far * trip(t, 0, 60, 110, 260) }),
  shut: (t, late) => ({ up: leap(t, 0, 210, 0.05), spin: 1.35 * trip(t, 20, 100, GOES_DOWN + late, GOES_DOWN + FALLS + late + 60), eyes: 1 + 0.45 * trip(t, 0, 50, GOES_DOWN + late, GOES_DOWN + FALLS + late), down: down(t, late) }),
};
/**
 * One of the small fry (2026-12-24; fodder/): a ball, a flock, a toy or a bird answers with parts of its own, so nothing of it is
 * squashed, tipped or turned to the door here. How far it is into a blow, a run and a door it reads in its mood (kit.ts `Mood`).
 */
const small: Body = {
  runs: (t, of) => scared(t, of),
  bursts: (t, of) => { const o = outOf(t, of, 0.12), go = loose(t, of); return { ...o, tall: 1, wide: 1, attack: 0.3 * packed(t), flees: -go }; },
  flinch: (t, far) => ({ ...stung(t), across: 0.1 * far * trip(t, 0, 70, 150, FLINCH) }),
  shut: (t, late) => ({ up: leap(t, 0, 210, 0.05), eyes: 1 + 0.45 * trip(t, 0, 50, GOES_DOWN + late, GOES_DOWN + FALLS + late), down: down(t, late) }),
};
/** SCP-096 and SCP-035 (2026-12-24; big/): as the small fry, all of it their own limbs' doing; but a blow of theirs is one whole act, so nothing here begins one as they press against the bars. */
const limbed: Body = { ...small, bursts: (t, of) => ({ ...small.bursts(t, of), attack: 0 }) };
/** SCP-914, which weighs several tons (2026-12-25; big/scp_914.ts): as the small fry, but struck it does not stir. What jams, swings and falls off it are its own parts'. */
const iron: Body = { ...small, flinch: (t) => stung(t) };
/** O5, whom nobody moves from her place (2026-12-24; big/o5.ts): struck she only tugs her cape straight. */
const upright: Body = { ...trained, flinch: (t) => stung(t) };
/** The Doorman, a man who never hops, tips or hurries (2026-12-24; big/doorman.ts): struck, only his cap jumps. */
const polite: Body = {
  runs: (t, of) => ({ ...trained.runs(t, of), up: 0, tip: 0 }),
  bursts: (t, of) => ({ ...trained.bursts(t, of), up: 0, tip: 0 }),
  flinch: (t, far) => ({ ...stung(t), across: 0.02 * far * trip(t, 0, 70, 150, FLINCH) }),
  shut: (t, late) => ({ ...trained.shut(t, late), up: 0, spin: 0 }),
};
/** SCP-106, a pillar of tar in a pool (2026-12-24; big/scp_106.ts): struck he sinks a little and comes up; in fright, and out of a cage that burst, only his pool runs. */
const tar: Body = {
  runs: (t, of) => scared(t, of),
  bursts: (t, of) => ({ eyes: 1, flees: -loose(t, of) }),
  flinch: (t) => stung(t),
  shut: (t, late) => ({ eyes: 1 + 0.45 * trip(t, 0, 50, GOES_DOWN + late, GOES_DOWN + FALLS + late), down: down(t, late) }),
};
export const BODIES = { ...THINGS, trained, upright, polite, tar, small, limbed, iron } as const satisfies Readonly<Record<string, Body>>;
export type BodyKind = keyof typeof BODIES;

/** The kind of body each thing has, by its figure (cast.ts `castKind`), with no act before it; the rest stand on two feet. */
const HAS: Readonly<Record<string, BodyKind>> = {
  // The men, and whoever stands and goes as one (2026-12-24).
  hall_moth: "trained", office_chair: "trained", chair: "trained", office_guard: "trained", drain_hands: "trained", third_chair: "trained", captain: "trained",
  security: "trained", clerk: "trained", typewriter: "trained", lab_rat: "trained", specimen: "trained", masked: "trained", head: "trained", white: "trained", patient: "trained", scp_049: "trained", ruth: "trained",
  crawler: "trained", big_moth: "trained", storm_arm: "trained", gate_guard: "trained",
  shoes: "trained", gold: "trained", twin: "trained", quiet: "trained", fence_walker: "trained", pole: "trained", runner: "trained",
  kennel_dog: "paws", extra_dog: "paws", extra_dog_up: "paws", vents: "paws",
  scp_939: "ears",
  scp_3199: "plucked",
  scp_682: "hulk",
  scp_2006: "sheeted",
  scp_1048: "stitched", bear: "sewn",
  rat_swarm: "heap",
  scp_173: "stone", scp_1471: "stone", tapper: "stone",
  // The machines, whose own parts do it (2026-12-24; big/scp_079.ts, scp_914.ts).
  scp_079: "small", scp_914: "iron",
  // The small fry (2026-12-24; fodder/).
  balloons: "small", king: "small", pin: "small", scout: "small", scrap: "small", gorilla: "small", penguin: "small", suit: "small", hut: "small", lizard: "small", gull: "small",
  // Fourteen more numbers (2026-12-24; scps/), stand-ins yet: one with a body of its own is "small" too. The rest stand on two feet.
  squonk: "small", hawk: "small", ink: "small", hider: "small", corgi: "small", truck: "small", gator: "small", brass: "small", squid: "small",
  robot: "small", goat: "small", crab: "small", snake: "small", grub: "small",
  // Those out of paintings (2026-12-24; big/).
  director: "upright", villain: "polite", scp_106: "tar", scp_096: "limbed", scp_035: "limbed",
  // SCP-3125, what comes through after it, and the Doorman unlocked (2026-12-24; big/): each answers a blow, a run and a door with its own limbs.
  scp_3125: "small", spider: "small", gate_two: "small", scp_457: "limbed", celebrant: "limbed",
};
/** How a body stands `ms` after a blow landed on it, or null once it has it out of its body. */
export const flinchOf = (body: BodyKind, ms: number, hard: number): FoePose | null => (ms >= FLINCH ? null : BODIES[body].flinch(ms, farOf(hard)));
/** Whether a body has a way of its own to be in the cage while it holds (foe-acts.ts `penned`). */
export const isPenned = (body: BodyKind): boolean => (["small", "limbed", "iron", "tar", "upright"] as readonly BodyKind[]).includes(body);
export const bodyKind = (figure: string): BodyKind => HAS[figure.replace(/^a\d_/, "")] ?? "stands";
