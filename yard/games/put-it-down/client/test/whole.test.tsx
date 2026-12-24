// The whole house, small, beside the map: it says how far up the two are, and stands over nothing else.

import { expect, test } from "vitest";
import { engine } from "../engine.ts";
import { houseIn, phoneHigh, plan } from "../house.ts";
import { MapPage, mapOf } from "../pages.tsx";
import { RUN, drawn } from "./drawn.tsx";

const sizes = [{ w: 1440, h: 800 }, { w: 1920, h: 1080 }, { w: 844, h: 390 }, { w: 712, h: 300 }] as const;
const floors = (run = RUN.chart()): readonly (string | undefined)[] => sizes.slice(0, 3).map((size) => /data-floor="(\d+)"/.exec(drawn(size, size.w < 1000 ? "phone" : "desk", (props) => <MapPage {...props} />, { motion: "reduced" }, run))?.[1]);

test("it has the two in the street as a run begins, and on their floor afterwards", () => {
  expect([floors(), floors(engine.starts!["lunch"]!(1)), floors(engine.starts!["lift"]!(1))]).toEqual([["0", "0", "0"], ["5", "5", "5"], ["12", "12", "12"]]);
});

test("it stands clear of what the signs say, and on a phone of the house and of the two in the street", () => {
  const map = mapOf({ obs: engine.observe(RUN.chart()) } as Parameters<typeof mapOf>[0])!;
  for (const { w, h } of sizes) {
    const phone = w < 1000, p = plan(map, w, phone ? phoneHigh(map) : h - 36, phone), at = houseIn(p, phone ? { h: h - 48 } : null);
    // On the lowest phone there is no room, and then it is not there.
    if (at === null) { expect(h).toBe(300); continue; }
    if (phone) expect([at.x + at.w <= p.side, at.y + at.h <= h - 48 - p.tall * 1.5]).toEqual([true, true]);
    else expect([at.x >= p.right, at.x + at.w <= w, at.y + at.h <= p.y(8)]).toEqual([true, true, true]);
  }
});
