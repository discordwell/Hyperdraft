// What a sheet of the game says of what is pointed at.
import { expect, it } from "vitest";
import { cloth } from "../ink/cloth.ts";

// Regression (2026-12-26): on a phone what had been touched last stayed blue, as if it were pointed at, and blue also says that nothing is left to do.
it("points at nothing where a finger is used", () => {
  const rule = cloth(".hf-plain:is(:hover, :focus-visible) { color: #123456; }");
  expect(rule).toContain(':hover:where(:root:not([data-input="touch"]) *)');
  expect(rule.replaceAll(/:hover:where\([^{]*?\*\)/g, "")).not.toContain(":hover");
});
