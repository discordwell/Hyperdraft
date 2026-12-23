// A heavy blow is felt by all there is, and only a heavy one: the moon, the tower and the water are struck aside with the
// one it hits, held there as long as the blow holds, and rock back. On Pip the sea holds its breath before one that takes a
// third of all there is, and the lantern goes on swinging after.

import { HEAVY } from "./heft.ts";

/** From this share of all Pip's health on the sea falls quiet before the blow. */
export const HUSHED = 1 / 3;
/** How long the sea is quiet before the blow, in ms. */
export const HUSH_MS = 200;
/** How long after Pip's silk tears the rest of the blow is felt, in ms. */
export const TORN_MS = 120;
/** How far the lightest and the heaviest that move it do, as shares of the stage's height: 8 and 24 px on the desk's. */
const JOLT = { least: 0.012, most: 0.036 } as const;
/** How long it rocks once the blow has let go, in ms. */
const ROCKS = { least: 240, most: 460 } as const;
const SWING_MS = 2600, NEVER = -1e9;

export function makeQuake() {
  let at = NEVER, far = 0, held = 0, rocks = 1, way = -1, swungAt = NEVER, swung = 0, quiet: readonly [number, number] = [NEVER, NEVER];
  return {
    /** A blow this heavy lands at `t` and holds for `hold` ms: on Pip, or Pip's own on a foe. Whether it moves the picture. */
    strikes(t: number, heft: number, hold: number, onPip: boolean): boolean {
      if (heft < HEAVY) return false;
      const k = (heft - HEAVY) / (1 - HEAVY);
      [at, held, way] = [t, hold, onPip ? -1 : 1];
      [far, rocks] = [JOLT.least + (JOLT.most - JOLT.least) * k, ROCKS.least + (ROCKS.most - ROCKS.least) * k];
      return true;
    },
    /** Pip is struck at `t` for `share` of all there is. */
    swings(t: number, share: number) { [swungAt, swung] = [t, Math.min(1, 0.12 + 1.9 * share)]; },
    hush(from: number, until: number) { quiet = [from, until]; },
    still() { at = swungAt = NEVER; quiet = [NEVER, NEVER]; },
    /** How far the whole picture stands off its place, as shares of the stage's height, and how much larger it is drawn to cover its edges. */
    jolt(t: number): { readonly x: number; readonly y: number; readonly grown: number } | null {
      const ms = t - at, u = (ms - held) / rocks;
      if (ms < 0 || u >= 1) return null;
      if (u < 0) return { x: way * far, y: 0.35 * far, grown: far };
      const left = far * (1 - u) ** 1.7, turns = rocks / 62;
      return { x: way * left * Math.cos(u * turns), y: 0.35 * left * Math.cos(u * turns * 0.7 + 0.4), grown: left };
    },
    /** From the blow until the picture is still again, in ms. */
    joltMs: () => held + rocks,
    /** 0 to 1: how far the light is down while the sea holds its breath. */
    quiet: (t: number) => (t < quiet[0] || t > quiet[1] + 60 ? 0 : Math.min(1, (t - quiet[0]) / 90, (quiet[1] + 60 - t) / 60)),
    /** How far the lantern swings on its ring, in radians. */
    swing(t: number): number {
      const ms = t - swungAt;
      return ms < 0 || ms > SWING_MS ? 0 : -0.95 * swung * Math.exp(-ms / 780) * Math.sin(ms / 105) * Math.min(1, (SWING_MS - ms) / 300);
    },
    moving: (t: number) => t - at < held + rocks + 40 || t - swungAt < SWING_MS || t < quiet[1] + 80,
  };
}
