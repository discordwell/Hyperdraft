// What a noise is made of. Each fight has one: it lies under all of it, it is what gets on his nerves, and when the fight
// is won it stops, the way that thing stops, and one hears birds.

import type { Sides, Stroke } from "./tape.ts";

/** Three loops of one noise that go in step: from far off and through a window, as it is, and what one hears of it only from beside it. */
export type Layers = { readonly far: Sides; readonly body: Sides; readonly close: Sides };
/** Something that happens in it now and then, and is never where the loop comes round: a stone under the blade. */
export type Happens = {
  /** From one to the next, s, while it is near; it takes twice as long far off. */
  readonly every: readonly [number, number];
  readonly takes: number;
  readonly draw: (take: number) => Stroke;
  readonly loud: number;
  /** From how near on it is heard, 0 to 1. Absent: always. */
  readonly from?: number;
};
export type Noise = {
  readonly seconds: number;
  readonly rate: number;
  draw(): Generator<void, Layers>;
  readonly happens?: readonly Happens[];
  /** How it stops: laid over the loop's last moment, as the fight is won. */
  stops(): Generator<void, Sides>;
  /** How far it strays from left to right, 0 to 1, and how long one way takes, s. */
  readonly strays?: readonly [far: number, period: number];
};
