// The golden hand (skin/golden.ts) is sculpted in the page, a second's work on a desk and four and a half on a phone. Regression
// (the live page on a phone's processor, 2027-01-02): all of it was done as she was first put on a stage, and the title stood still for it.

import { expect, it, vi } from "vitest";
import { goldenHand } from "../skin/golden.ts";

it("is sculpted a little with every picture, on none that stands still, and is there at once where its moment comes first", async () => {
  const hand = goldenHand(), parts = () => hand.root.children.length;
  hand.show(null, 0, 0);
  let longest = 0, frames = 0;
  for (; parts() === 0 && frames < 5000; frames++) {
    const from = performance.now();
    hand.show(null, 0, 1 + frames / 60);
    longest = Math.max(longest, performance.now() - from);
  }
  // Its parts, in many pictures; what one of them waits is a step of the work past its share of 4 ms, on a busy machine too.
  expect([parts() > 0, frames > 20, longest < 250]).toEqual([true, true, true]);
  expect(goldenHand().root.children.length).toBe(0);
  vi.resetModules();
  const early = (await import("../skin/golden.ts")).goldenHand();
  early.show("golden_five", 0.5, 1);
  expect([early.root.visible, early.root.children.length]).toEqual([true, parts()]);
});
