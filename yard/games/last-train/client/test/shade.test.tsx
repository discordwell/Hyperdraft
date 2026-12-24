// The Devil as a shadow (rail/shade.ts): what the drawing reckons with is held by a phone's numbers of 16 bits too.

import { afterEach, expect, it, vi } from "vitest";
import { makeShade } from "../rail/shade.ts";

afterEach(() => vi.unstubAllGlobals());

it("is there on a phone: every number his shadow is drawn by is one of 16 bits", () => {
  vi.stubGlobal("document", { createElement: () => ({ getContext: () => null }) });
  const { uniforms } = makeShade().filter.resources["shadow"] as { readonly uniforms: Readonly<Record<string, number | Float32Array>> };
  const all = Object.values(uniforms).flatMap((u) => (typeof u === "number" ? [u] : [...u]));
  expect(all.length).toBeGreaterThan(4);
  expect(Math.max(...all.map(Math.abs))).toBeLessThanOrEqual(65_504);
});
