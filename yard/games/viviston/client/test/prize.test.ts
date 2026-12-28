// How a prize is taken (`look/prize.ts`).
import { expect, it } from "vitest";
import { prize } from "../../look/prize.ts";

// Regression (2026-12-26): after a fight with several wrecks the first prize took two presses and the next only one, so the press meant to confirm fell on the wreck after it, and its prize was lost unseen.
it("the next prize takes as many presses as the last one did", () => {
  expect(prize.picked("point"), "a mouse picks what it points at").toBe(true);
  prize.taken("press");
  expect(prize.picked("point"), "pointing alone does not pick the next one").toBe(false);
  expect(prize.picked("press")).toBe(true);
  prize.taken("point");
  expect(prize.picked("point")).toBe(true);
});
