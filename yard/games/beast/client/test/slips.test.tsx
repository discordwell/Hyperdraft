// What hangs on the open cage (pay.tsx): what it pays and the room's bonus, in one line on its foot rail, across the legs of
// whoever is in it (asked for so, 2026-12-24: hung from the top rail, they hid the faces). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/slips.test.tsx

import { describe, expect, it } from "vitest";
import { onFootRail, slipsIn } from "../pay.tsx";
import type { CageView } from "../shape.tsx";

type Step = NonNullable<CageView["step"]>;
const prices = (n: number): CageView["pays"]["rungs"] => Array.from({ length: n }, (_, i) => ({ least: (i + 1) ** 2, most: (i + 1) ** 2 }));
const step = { name: "", gives: { kind: "gold", n: 12 }, now: "open" } as unknown as Step;
/** The open cage of a desk 1728 px wide, of a phone and of the smallest phone. */
const DESK = 310, PHONE = 134, SMALLEST = 104;

describe("the slips on the cage", () => {
  it("hang side by side where the cage has room for both, however many prices there are", () => {
    for (const n of [2, 3, 4, 5]) expect(slipsIn(DESK, prices(n), step, "desk"), `${n} prices`).toMatchObject({ bonus: true });
    expect(slipsIn(PHONE, prices(3), step, "phone").bonus).toBe(true);
    // SCP-3199 and its seven more.
    const eight = slipsIn(DESK, prices(8), step, "desk"), four = slipsIn(DESK, prices(4), step, "desk");
    expect([eight.bonus, eight.wide <= DESK, eight.set.pays.gap < four.set.pays.gap]).toEqual([true, true, true]);
  });

  it("have no number under 16 px on a desk, and are never wider than the cage", () => {
    for (let n = 1; n <= 8; n++) {
      const { set, wide } = slipsIn(DESK, prices(n), step, "desk");
      expect([set.pays.px >= 16, set.bonus.px >= 16, wide <= DESK], `${n} prices`).toEqual([true, true, true]);
    }
  });

  it("leave out the bonus, and never the price, where there is no room for both", () => {
    const wide = [16, 25, 36].map((n) => ({ least: n, most: n + 1 }));
    expect(slipsIn(SMALLEST, wide, step, "phone").bonus).toBe(false);
    // The bonus of a fight just won has the line to itself.
    expect(slipsIn(SMALLEST, [], step, "phone").bonus).toBe(true);
  });

  it("have room for the 0 of those who bring nothing, beside the prices and the bonus", () => {
    for (const [room, n, on] of [[DESK, 5, "desk"], [PHONE, 3, "phone"]] as const) {
      const without = slipsIn(room, prices(n), step, on), beside = slipsIn(room, prices(n), step, on, true);
      expect([beside.bonus, beside.wide <= room, beside.wide > without.wide || beside.set !== without.set], on).toEqual([true, true, true]);
    }
  });

  it("hang low, clear of the plate, and begin no further left than the cage", () => {
    const cage = { x: 100, y: 200, w: 134, h: 72 }, plate = { x: 100, y: 275, w: 134, h: 45 };
    for (const wide of [40, 90, 130]) {
      const page = onFootRail(cage, null, wide, true).at as { readonly left: number; readonly top: number };
      expect([page.top >= cage.y + cage.h, page.top < plate.y, page.left - wide / 2 >= cage.x, page.left + wide / 2 <= cage.x + cage.w]).toEqual([true, true, true, true]);
      // A part of the plate, it stands over its top edge, however many rows the plate has.
      const on = onFootRail(cage, plate, wide, true).at;
      expect([on.top, String(on.bottom).startsWith("calc(100% + "), Math.abs((on.left as number) + plate.x - page.left) < 4]).toEqual([undefined, true, true]);
    }
  });
});
