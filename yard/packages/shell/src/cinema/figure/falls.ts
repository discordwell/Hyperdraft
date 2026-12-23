// How a body goes down, by a word of its game's table: each a line of what its bones and the whole of it do over the fall.
// The stage says when he falls and what the ground does then (stage/director.ts `goDown`); whatever way he lies, he is laid
// on the floor by his own shape (cast.ts).

import { GOES_DOWN } from "../../stage/timing.ts";

/** What a fall has done to a body by a moment. Angles in radians, lengths in its heights. */
export type Fallen = {
  /** The whole of it turned over in the picture's plane, away from whom it faces, from its soles; and first about its own upright, away from whom it faces. */
  readonly over: number;
  readonly round: number;
  /** The whole of it pitched forward, about its hips. */
  readonly pitch: number;
  /** Its legs bent back from the hips, and how far they are brought together, 0 to 1. */
  readonly knees: number;
  readonly close: number;
  /** Bent forward at the chest and the neck. */
  readonly chest: number;
  readonly crown: number;
  /** The arm with what it carries, down from where it holds it. */
  readonly arm: number;
};
export type Fall = {
  /** When it knocks on the ground, ms from the end of the blow's stop, and how hard, 1 for a man's whole weight. */
  readonly knocks: readonly { readonly at: number; readonly hard: number }[];
  /** `own`: this body's own number, 0 to 1, so that three of a kind do not go down as one. */
  at(ms: number, own: number): Fallen;
};

const UP: Fallen = { over: 0, round: 0, pitch: 0, knees: 0, close: 0, chest: 0, crown: 0, arm: 0 };
const part = (ms: number, from: number, to: number): number => Math.min(1, Math.max(0, (ms - from) / (to - from)));
const soft = (u: number): number => u * u * (3 - 2 * u);
/** What gives a little and settles as it meets the ground at `at`: 0 before it, and soon after. */
const jar = (ms: number, at: number, lasts: number): number => (ms < at || ms > at + lasts ? 0 : Math.sin(((ms - at) / lasts) * Math.PI) * (1 - (ms - at) / lasts));

/** When he lies: the time the stage and the sound of it give a fall. */
const LIES = GOES_DOWN.fall;

export const FALLS = {
  /** He stands a moment, and goes over from his heels in one piece, slowly and then fast, and the ground knows it. */
  tree: {
    knocks: [{ at: LIES, hard: 1.9 }],
    at(ms, own) {
      const down = part(ms, 50 + 40 * own, LIES) ** 2.4, jars = jar(ms, LIES, 170);
      return { ...UP, over: 1.5 * down - 0.09 * jars, round: -(0.55 + 0.45 * own) * Math.sqrt(down), chest: -0.1 * soft(part(ms, 0, 120)) + 0.06 * jars, crown: -0.22 * down + 0.3 * soft(part(ms, 0, 110)) * (1 - down), arm: -1.2 * down, close: 0.6 * down };
    },
  },
  /** His knees go, and then the rest of him, forward over them or onto his side. */
  fold: {
    knocks: [{ at: 130, hard: 0.45 }, { at: LIES, hard: 0.8 }],
    at(ms, own) {
      const knees = part(ms, 0, 118 + 24 * own) ** 1.7, down = part(ms, 135 + 24 * own, LIES) ** 1.8, jars = jar(ms, LIES, 130), sags = soft(part(ms, 20, 170));
      const aside = own > 0.55;
      return {
        over: aside ? 1.36 * down - 0.06 * jars : 0,
        round: aside ? 0.5 * down : -(0.6 + own * 0.6) * down,
        pitch: 0.16 * sags + (aside ? 0.1 : 1.3) * down - (aside ? 0 : 0.07 * jars),
        knees: 1.3 * knees * (1 - (aside ? 0.45 : 0.9) * down),
        close: 0.5 * sags + 0.35 * down,
        chest: 0.3 * sags - (aside ? 0 : 0.36) * down,
        crown: 0.55 * sags - (aside ? 0.1 : 0.6) * down,
        arm: (aside ? 0.4 : -0.8) * down,
      };
    },
  },
} as const satisfies Readonly<Record<string, Fall>>;
export type Falls = keyof typeof FALLS;
