import { describe, expect, it } from "vitest";
import { placeFit } from "../pages/beside.tsx";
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
