import { expect, it } from "vitest";
import { PAGE_KEPT } from "../framing.ts";
import { PAINTED, eyeAt, shotOf, shownBy } from "../film/shots.ts";

/** Those whose camera is meant to come so near, or to begin so near, that somebody is out of the picture for a while (film/shots.ts). */
const NEAR = new Set(["scene/a3-not-this-one", "scene/a3-all-of-it", "scene/a3-end-grass", "scene/a3-end-last"]);
/** Desks, and phones lying down. */
const SCREENS = [{ w: 1728, h: 934 }, { w: 1440, h: 810 }, { w: 844, h: 390 }, { w: 667, h: 331 }];

// 2026-12-27, a new player's phone lying down: he stood on the van in the yard without his horns and with half a camera, and at the end of act 2 one
// horn was cut: the camera set out from the middle of a painting of which such a screen shows four fifths.
it("has nobody's head outside a story page at any moment of its camera's way, on a desk or on a phone lying down", () => {
  const cut: string[] = [];
  for (const size of SCREENS) for (const [key, kept] of Object.entries(PAGE_KEPT)) {
    if (NEAR.has(key)) continue;
    for (let ms = 0; ms <= 16000; ms += 1000) {
      const { x, y, w, h } = shownBy(eyeAt(shotOf(key), ms, size), size);
      for (const [what, [x0, y0, x1, y1]] of Object.entries(kept!)) {
        if (!/head|face|cap|camera/.test(what)) continue;
        const past = Math.max(x * PAINTED.w - x0, x1 - (x + w) * PAINTED.w, y * PAINTED.h - y0, y1 - (y + h) * PAINTED.h);
        if (past > 1) cut.push(`${key}, ${size.w}x${size.h}, ${ms} ms: ${what} by ${Math.round(past)}`);
      }
    }
  }
  expect(cut).toEqual([]);
});
