// The size the build serves a painting at (scripts/picture-sizes.ts): as wide as CSS `cover` draws it, never wider than it
// was painted, and nothing the stage measures in the painting's own pixels.

import { describe, expect, it } from "vitest";
import { servedWidth } from "../../scripts/picture-sizes.ts";

describe("the size a painting is served at", () => {
  it("fills its largest frame both ways, whatever the painting's shape", () => {
    for (const [w, h] of [[1536, 512], [1536, 768], [1536, 1024]] as const) {
      const at = servedWidth("card.jab", w, h);
      expect(at).toBeGreaterThanOrEqual(720);
      expect((at * h) / w).toBeGreaterThanOrEqual(422.9);
      expect(at).toBeLessThan(w);
    }
  });

  it("leaves a small painting, a place and a figure as they are", () => {
    expect(servedWidth("card.jab", 400, 300)).toBe(400);
    expect(servedWidth("bg.act.1", 1672, 941)).toBe(1672);
    expect(servedWidth("char.augie.idle", 900, 800)).toBe(900);
  });
});
