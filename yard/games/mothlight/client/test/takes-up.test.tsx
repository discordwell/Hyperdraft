// Pip on the title's sea takes the place of the picture of it (pages/title.tsx, skin/pip.ts `stirs`).

import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { POSED, makePip } from "../skin/pip.ts";

// A browser as far as Pip asks for one, as in hurt.test.tsx.
beforeAll(() => {
  const pen: object = new Proxy({}, { get: () => () => pen, set: () => true });
  vi.stubGlobal("document", { createElement: () => ({ getContext: () => pen }) });
  vi.stubGlobal("Path2D", class {});
  vi.stubGlobal("location", { search: "" });
  vi.stubGlobal("WebGL2RenderingContext", class {});
});
afterAll(() => void vi.unstubAllGlobals());

// Regression (a stranger, 2026-12-24): "the moth is a still picture for twenty seconds and then jumps into movement".
it("begins in the pose of its picture, whenever that is, and moves as ever when it is awake", () => {
  const pip = makePip(), { wings, scarf, arm, lantern, feet } = pip.joints;
  const pose = (time: number, stirs: number) => {
    pip.stirs(stirs);
    pip.animate(time, 0, 0);
    // How it leans to and fro is its hovering, which the picture does too; a wing leans against that, to stay level.
    const lean = pip.joints.flight.rotation.z;
    return [...wings.flatMap((w) => [w.rotation.y, w.rotation.z + lean * 0.85]), scarf.rotation.z, arm.rotation.z, lantern.rotation.z, ...feet.map((f) => f.rotation.x), ...pip.feelers.map((f) => f.rotation.z)];
  };
  const far = (a: readonly number[], b: readonly number[]) => Math.max(...a.map((x, i) => Math.abs(x - b[i]!)));
  const drawn = pose(POSED, 1);
  for (const time of [0, 7.31, 12.8, 33.07]) {
    expect(far(pose(time, 0), drawn)).toBeLessThan(1e-9);
    const first = far(pose(time, 0.02), drawn);
    expect(first).toBeLessThan(0.03);
  }
  // Awake, a wing beats as wide as it does in a fight.
  const beats = Array.from({ length: 40 }, (_, i) => pose(9 + i * 0.02, 1)[0]!);
  expect(Math.max(...beats) - Math.min(...beats)).toBeGreaterThan(0.8);
});
