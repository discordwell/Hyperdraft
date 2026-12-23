// What a sound of the game is, before it is drawn: how long, how loud beside the others, how many takes of it there are so
// that none is heard twice running, and the strokes it is made of (audio/strokes.ts).

import type { Synth } from "../../../../shell/src/audio/synth.ts";

export type Patch = {
  /** How long it is drawn, its tail included, in ms. */
  readonly ms: number;
  /** How many takes of it there are: three at least of whatever is heard often. */
  readonly variants: number;
  /** dB under the heaviest blow (the bus's peak and its loudness ceiling, audio/takes.ts). */
  readonly level: number;
  readonly draw: (s: Synth) => void;
};

export const fx = (ms: number, level: number, draw: (s: Synth) => void, variants = 3): Patch => ({ ms, variants, level, draw });
