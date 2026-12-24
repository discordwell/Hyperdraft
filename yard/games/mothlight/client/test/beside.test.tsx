import { describe, expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { placeFit } from "../pages/beside.tsx";
import { roomOf, studyFit } from "../pages/offers.tsx";
import { unitOf } from "../shore.tsx";
import { FACE } from "../pages/face.ts";

// Asked for by the owner, 2026-12-23: in every list of cards the one pointed at stands large in a fixed place beside the
// list, at an upgrade today's and tomorrow's side by side. The rooms are those of the pages at 1728 by 934 and 1440 by 900.
describe("the place beside a list", () => {
  const rooms = [[1728, 700], [1440, 670]].map(([w, h]) => ({ w: w! * 0.325, h: h! }));
  it("shows a pair side by side, each larger than in the list, inside its room", () => {
    for (const room of rooms) {
      const fit = placeFit(room, true);
      expect(fit.stacked).toBe(false);
      expect(fit.size).toBeGreaterThanOrEqual(1.2);
      expect(fit.w).toBeLessThanOrEqual(room.w + 1);
      expect(fit.h).toBeLessThanOrEqual(room.h);
    }
  });
  it("stands them one over the other where they do not fit side by side", () => {
    const fit = placeFit({ w: FACE.desk.w * 1.5, h: 760 }, true);
    expect(fit.stacked).toBe(true);
    expect(fit.w).toBeLessThanOrEqual(FACE.desk.w * 1.5);
    expect(fit.h).toBeLessThanOrEqual(760);
  });
});

// From film, 2026-12-24: the ninth card of an upgrade was cut off at the page's foot, even while it was pointed at.
it("shows ten different cards of an upgrade whole at once, and the pair beside them", () => {
  for (const [w, h] of [[1728, 934], [1440, 900]] as const) {
    const got = boxFor({ w, h });
    if (!got.ok) throw new Error("no such window");
    const { box } = got, room = roomOf(box, false), u = unitOf(box);
    for (let n = 1; n <= 10; n++) {
      const { place, aside, fit } = studyFit(n, room, box.size.w, u), rows = Math.ceil(n / fit.cols);
      expect(fit.scrolls, `${n} cards at ${w} by ${h}`).toBe(false);
      expect(rows * fit.face.h * fit.size + (rows - 1) * fit.gap, `${n} high`).toBeLessThanOrEqual(room.h + 0.01);
      expect(fit.cols * fit.face.w * fit.size + (fit.cols - 1) * fit.gap + aside + place.w, `${n} wide`).toBeLessThanOrEqual(room.w + 0.01);
      expect(place.h).toBeLessThanOrEqual(room.h + 0.01);
    }
  }
});
