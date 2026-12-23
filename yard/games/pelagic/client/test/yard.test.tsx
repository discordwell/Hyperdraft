// Where a card is practised (yard.tsx): her gang on its stones, and the pair of the one pointed at. On a phone the pairs slide.
// That every key has its control there on both is shop.test's and stops.test's.

import { describe, expect, it } from "vitest";
import { moveOf } from "../turns.ts";
import { yardLay } from "../yard.tsx";

describe("the yard", () => {
  it("has a place for every one of a deck, and leaves its two cards a size they can be read at", () => {
    for (const [w, h] of [[1560, 690], [1300, 660], [1160, 480]] as const)
      for (let n = 1; n <= 40; n++) {
        const lay = yardLay(n, w, h);
        expect(lay.across * lay.every, `${n} in ${w}`).toBeLessThanOrEqual(w);
        expect(lay.every, `${n} in ${w}`).toBeGreaterThanOrEqual(106);
        expect(lay.high, `${n} in ${w}`).toBeGreaterThanOrEqual(268);
        if (n <= 24 && w > 1500) expect(lay.high, `${n} in ${w}`).toBeGreaterThanOrEqual(400);
      }
  });

  it("is come to and gone from as every other page is, and a card practised there goes on as before", () => {
    for (const stop of ["rest", "service:fence", "service:unknown"]) {
      expect(moveOf(stop, `${stop}:yard`)).toBe("yard");
      expect(moveOf(`${stop}:yard`, stop)).toBe("back");
      expect(moveOf(`${stop}:yard`, "run")).toBe("out");
      expect(moveOf("run", stop)).toBe("into");
    }
    expect(moveOf("rest", "rest")).toBeNull();
  });
});
