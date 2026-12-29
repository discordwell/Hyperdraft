// Whoever sits in the row can't keep still. Each has a knee, and the longer he waits the faster it goes; now and then a
// chair says something. It lies under everything else, and is heard when nothing else is.

import type { SoundAsk } from "../../../packages/shell/src/game.ts";
import type { Sound } from "./sounds.ts";
import { clamp, mix } from "./tape.ts";

/** Beats a second of the knee of somebody who has waited so many days. */
export const pace = (days: number): number => mix(2.1, 7.2, 1 - Math.exp(-days / 2.6));

export class Knees {
  private readonly play: (a: SoundAsk & { readonly sound: Sound }) => void; private waits: readonly number[] = []; private clocks: ReturnType<typeof setTimeout>[] = [];
  constructor(play: (a: SoundAsk & { readonly sound: Sound }) => void) { this.play = play; }
  /** Who sits there, by how many days each has waited. An empty row is still. */
  row(waits: readonly number[]): void {
    if (waits.length === this.waits.length && waits.every((w, i) => w === this.waits[i])) return;
    for (const c of this.clocks) clearTimeout(c); this.clocks = []; this.waits = waits; waits.forEach((days, i) => this.goes(i, days, 200 + i * 310));
  }
  private goes(i: number, days: number, wait: number): void {
    this.clocks[i] = setTimeout(() => {
      // He holds it still for a moment. It does not last.
      if (Math.random() < 0.05 + 0.03 / (1 + days)) return this.goes(i, days, 700 + 1600 * Math.random());
      if (Math.random() < 0.02) this.play({ sound: "chair", gain: -3 });
      this.play({ sound: "knee", rate: 0.9 + 0.09 * (i % 5) + 0.05 * Math.random(), gain: mix(-7, 1, clamp(days / 6)) - 2.2 * Math.log2(Math.max(1, this.waits.length)) }); this.goes(i, days, (1000 / pace(days)) * (0.94 + 0.12 * Math.random()));
    }, wait);
  }
}
