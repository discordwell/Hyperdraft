// The bench's phone table (phone/table.ts) at each phone the phone form is held to (layout/screens.ts FORMS.phone) and
// at its floor: every part inside the box, nothing pressed under a tap, hand cards tall enough for 12 px rules text,
// and the stage's scene standing each figure where the table puts its plate.

import { describe, expect, it } from "vitest";
import { boxOf } from "../../src/layout/screens.ts";
import { PHONE } from "../../src/theme/css.ts";
import { END_W, phoneTable } from "./phone/table.ts";

const PHONES = [
  [844, 390],
  [932, 430],
  [800, 360],
  [750, 340],
  [800, 300],
  [712, 300],
] as const;

const boxAt = (w: number, h: number) => {
  const r = boxOf({ w, h }, ["desk", "phone"]);
  if (!r.ok) throw new Error(`no box at ${w}x${h}`);
  return r.box;
};

describe("the bench's phone table", () => {
  for (const [w, h] of PHONES)
    it(`lays a fight of three out inside ${w}x${h}`, () => {
      const box = boxAt(w, h);
      expect(box.form).toBe("phone");
      const t = phoneTable(box, [1, 2, 3], 3);
      const { w: W, h: H } = box.size;
      expect(t.bar.h).toBe(PHONE.bar);
      expect(t.stage.y).toBe(t.bar.h);
      expect(t.stage.y + t.stage.h).toBe(t.bandTop);
      // The band holds one card and its margins, to the box's foot.
      expect(H - t.bandTop).toBe(t.card.h + 2 * PHONE.gap);
      expect(t.card.h).toBeGreaterThanOrEqual(100);
      expect(t.card.w).toBeGreaterThanOrEqual(PHONE.tap);
      // The wells, the hand and the right column side by side, inside the width.
      const lastWell = t.well(2);
      expect(lastWell.x + lastWell.w).toBeLessThanOrEqual(t.hand.x);
      expect(t.hand.w).toBeGreaterThanOrEqual(2 * t.card.w);
      expect(t.hand.x + t.hand.w + END_W + PHONE.edge).toBeLessThanOrEqual(W);
      for (const f of t.figures) {
        // A plate under its figure's feet, inside the stage and the width, and no two plates overlapping.
        expect(f.plate.x).toBeGreaterThanOrEqual(0);
        expect(f.plate.x + f.plate.w).toBeLessThanOrEqual(W);
        expect(f.plate.y).toBeGreaterThan(f.feet.y);
        expect(f.plate.y + f.plate.h).toBeLessThanOrEqual(t.bandTop);
        expect(f.feet.x).toBeGreaterThanOrEqual(f.plate.x);
        expect(f.feet.x).toBeLessThanOrEqual(f.plate.x + f.plate.w);
        // The figure and its intent's chips under the bar.
        expect(f.intent.y).toBeGreaterThanOrEqual(t.bar.h);
        expect(f.height).toBeGreaterThanOrEqual(48);
      }
      const plates = t.figures.map((f) => f.plate).sort((a, b) => a.x - b.x);
      for (let i = 1; i < plates.length; i++) expect(plates[i]!.x).toBeGreaterThanOrEqual(plates[i - 1]!.x + plates[i - 1]!.w);
    });
});
