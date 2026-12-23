import { Graphics } from "pixi.js";
import { expect, it } from "vitest";
import { FxLayer } from "../../src/stage/effects.ts";

// Regression (2026-12-23): the first blow of a fight stood still for up to 650 ms. Its mark has more points than the
// library puts in the batch by itself, and the browser built another program for it while the blow waited.
it("draws every mark of a blow in the batch, so that no fight's first blow waits for a program to be built", () => {
  const drawn = new FxLayer().root.children.filter((c) => c instanceof Graphics);
  expect(drawn.length).toBeGreaterThan(0);
  expect(drawn.map((g) => g.context.batchMode)).toEqual(drawn.map(() => "batch"));
});
