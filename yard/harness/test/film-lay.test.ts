// The sound of a film lies where it was heard. Regression (2026-12-23): on a machine that stood still for a third of a
// second, the blocks of sound made at once after it were laid on top of each other, and a film named peaks nobody heard.

import { expect, it } from "vitest";
import { type Block, lane } from "../film/lay.ts";

const RATE = 48_000, N = 8192, MS = (N / RATE) * 1000;
/** Blocks one after the other from second 1 on, each made `late(i)` ms after its last frame, on a sound clock `fast` times the film's. */
const blocks = (count: number, late: (i: number) => number, o: { readonly heard?: (i: number) => boolean; readonly fast?: number } = {}): Block[] =>
  Array.from({ length: count }, (_, i) => {
    const t = 1000 + ((i + 1) * MS) / (o.fast ?? 1) + late(i);
    return { t, at: Math.round((t * RATE) / 1000) - N, frame: i * N, n: N, heard: o.heard?.(i) ?? true };
  });
/** Every place, handed out as the film does: once a second. */
const laid = (all: readonly Block[]): number[] => {
  const l = lane(RATE), out: number[] = [];
  let i = 0;
  for (let now = 0; now < all.at(-1)!.t + 3000; now += 1000) {
    while (i < all.length && all[i]!.t <= now) l.block(all[i++]!);
    out.push(...l.due(now).map((b) => b.pos));
  }
  return out;
};
const steps = (at: readonly number[]) => at.slice(1).map((x, i) => x - at[i]!);

it("lays blocks made at once after a standstill one after the other", () => {
  // Every fifteenth block comes 360 ms late, and the two after it with it.
  const at = laid(blocks(60, (i) => Math.max(0, 360 - (i % 15) * MS)));
  expect(at).toHaveLength(60);
  expect(new Set(steps(at))).toEqual(new Set([N]));
  expect(Math.abs(at[0]! - RATE)).toBeLessThan(RATE * 0.02);
});

it("keeps a pause of the page's sound as long as it was", () => {
  const at = laid(blocks(40, (i) => (i < 20 ? 0 : 2000)));
  expect(steps(at).filter((x) => x !== N).map((x) => Math.round(((x - N) / RATE) * 1000))).toEqual([2000]);
});

it("comes back to the clock where nothing sounds, and lays nothing on what was heard", () => {
  // A sound clock one in a hundred fast: nine seconds of it are 90 ms ahead by the time of the silence.
  const all = blocks(120, () => 0, { fast: 1.01, heard: (i) => i % 60 < 54 });
  const at = laid(all);
  expect(Math.min(...steps(at.filter((_, i) => all[i]!.heard)))).toBeGreaterThanOrEqual(N);
  expect(Math.abs(at[60]! - all[60]!.at)).toBeLessThan(RATE * 0.02);
});
