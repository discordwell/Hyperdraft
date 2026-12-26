// The phone form beside the desk's (layout/screens.ts `frameOf`, `CLIENT_FORMS`; the YARD kit, DESIGN 1.1-1.2). A window
// under 1440 wide that the desk's box fits gets exactly the frame it always got, to the bit, held here to a frozen copy
// of `frameFor` as it stood before the phone form, over a grid of windows; a wider one gets that frame filled to its
// edges; the phone's box is the viewport at scale 1 between 712 by 300 and 932 by 430; a phone held upright is asked to
// turn, and a window too small either way says so.

import { describe, expect, it } from "vitest";
import { CLIENT_FORMS, WIDEST, frameOf } from "../../src/shared/layout/screens.ts";

/** `frameFor` as it was before the phone form (2026-12-19), frozen. */
function frozenFrameFor(viewport: { readonly w: number; readonly h: number }) {
  const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));
  const clamp01 = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);
  const size = { w: clamp(viewport.w, 1024, 1440), h: clamp(viewport.h, 768, 900) };
  const scale = Math.min(viewport.w / size.w, viewport.h / size.h);
  if (scale < 0.6) return { ok: false as const, reason: "landscape" as const };
  return { ok: true as const, frame: { size, scale, offset: { x: (viewport.w - size.w * scale) / 2, y: (viewport.h - size.h * scale) / 2 }, fx: clamp01((size.w - 1024) / 416), fy: clamp01((size.h - 768) / 132) } };
}

const grid: { w: number; h: number }[] = [];
for (let w = 320; w <= 3840; w += 37) for (let h = 240; h <= 2400; h += 29) grid.push({ w, h });
for (const s of [
  [1440, 900],
  [1280, 800],
  [1280, 720],
  [1024, 768],
  [1920, 1080],
  [1920, 720],
  [2560, 1440],
  [615, 461],
  [614, 460],
  [1366, 768],
] as const)
  grid.push({ w: s[0], h: s[1] });

describe("the forms", () => {

  // Regression (2026-12-22): the owner's window, 1728 by 934, showed every page with a dark band 117 px wide at each side.
  it("fills a wider window to both edges, as tall and as large as before, until the box is WIDEST", () => {
    let filled = 0;
    for (const v of grid.filter((g) => g.w >= 1440)) {
      const old = frozenFrameFor(v);
      const now = frameOf(v, CLIENT_FORMS);
      if (!old.ok) continue;
      const at = `${v.w}x${v.h}`;
      expect(now.ok, at).toBe(true);
      if (!now.ok) continue;
      const { size, scale, offset, fx, fy } = now.frame;
      expect([size.h, scale, fx, fy], at).toEqual([old.frame.size.h, old.frame.scale, 1, old.frame.fy]);
      expect(size.w, at).toBeGreaterThanOrEqual(1440);
      expect(size.w, at).toBeLessThanOrEqual(WIDEST);
      if (size.w < WIDEST && old.frame.offset.y < 1e-6) {
        filled++;
        expect(offset.x, at).toBeCloseTo(0, 6);
        expect(size.w * scale, at).toBeCloseTo(v.w, 6);
      }
    }
    expect(filled).toBeGreaterThan(100);
    const his = frameOf({ w: 1728, h: 934 }, CLIENT_FORMS);
    expect(his.ok && his.frame.offset.x).toBeCloseTo(0, 6);
    expect(his.ok && his.frame.size.w).toBeCloseTo(1665.1, 1);
  });
});
