// The size the build serves a painting at (scripts/picture-sizes.ts): as wide as CSS `cover` draws it, never wider than it
// was painted, and nothing the stage measures in the painting's own pixels.

import { describe, expect, it } from "vitest";
import { smallWidth, servedWidth } from "../../scripts/picture-sizes.ts";

describe("the size a painting is served at", () => {
  it("fills its largest frame both ways, whatever the painting's shape", () => {
    for (const [w, h] of [[1536, 512], [1536, 768], [1536, 1024]] as const) {
      const at = servedWidth("card.jab", w, h);
      expect(at).toBeGreaterThanOrEqual(720);
      expect((at * h) / w).toBeGreaterThanOrEqual(422.9);
      expect(at).toBeLessThan(w);
    }
  });

  it("gives a card a small copy that fills the hand's window, a face one for a disc, and a place none", () => {
    for (const [w, h] of [[768, 256], [768, 384], [768, 512]] as const) {
      const at = smallWidth("card.jab", w, h)!;
      expect(at).toBeGreaterThanOrEqual(320);
      expect((at * h) / w).toBeGreaterThanOrEqual(159.9);
      expect(at).toBeLessThan(w);
    }
    expect(smallWidth("bust.augie", 448, 448)).toBe(160);
    expect(smallWidth("bg.act.1", 1672, 941)).toBeNull();
  });

  it("leaves a small painting, a place and a figure as they are", () => {
    expect(servedWidth("card.jab", 400, 300)).toBe(400);
    expect(servedWidth("bg.act.1", 1672, 941)).toBe(1672);
    expect(servedWidth("char.augie.idle", 900, 800)).toBe(900);
  });
});
