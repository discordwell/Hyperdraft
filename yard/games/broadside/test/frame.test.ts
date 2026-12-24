// The upper edge of the page (play/grid/board/frame.js): each great ship cut open, with a room for each mark of its hull. The lead,
// 2026-12-23: "Count of rooms and number always the same, in every hull from 5 to 24 and at 1152 wide."

import { expect, it } from "vitest";
import { notches, ship } from "../play/grid/board/frame.js";

/** A plain hull, 300 long and 100 wide: two triangles seen from above. */
const POINTS = [[-150, -50], [150, -50], [150, 50], [-150, -50], [150, 50], [-150, 50]] as const;
const box = { index: null, attributes: { position: { count: POINTS.length, getX: (i: number) => POINTS[i]?.[0] ?? 0, getZ: (i: number) => POINTS[i]?.[1] ?? 0 } } };
const rooms = (html: string) =>
  [...html.matchAll(/<i class="([^"]*)" style="left:([\d.]+)px;width:([\d.]+)px/g)].map(([, is, left, width]) => ({ is, left: Number(left), width: Number(width) }));

for (const size of ["", "narrow", "column", "phone"])
  it(`a hull of 5 to 24 has a room for each mark, side by side inside its outline (${size || "desk"})`, () => {
    for (let of = 5; of <= 24; of++)
      for (const hull of [0, 1, of - 2, of]) {
        const html = ship(box, of, { size, is: (i: number) => (i < hull ? "on" : "") });
        const all = rooms(html);
        expect(all).toHaveLength(of);
        expect(all.filter((q) => q.is === "on")).toHaveLength(hull);
        for (const [i, q] of all.entries()) {
          expect(q.width).toBeGreaterThan(size === "phone" ? 4 : 5); // the corner with its four signs took the hulls some room on a phone
          if (i > 0) expect(q.left).toBeCloseTo((all[i - 1]?.left ?? 0) + (all[i - 1]?.width ?? 0), 0);
        }
        expect((all.at(-1)?.left ?? 0) + (all.at(-1)?.width ?? 0)).toBeLessThan(Number(/class="rooms" style="width:(\d+)px/.exec(html)?.[1]));
      }
  });

it("between the ships stands a notch for every turn, and where no turn is the last one for each that has begun", () => {
  expect(notches(4, 12).match(/<u /g)).toHaveLength(12);
  expect(notches(4, 12).match(/class="gone"/g)).toHaveLength(3);
  expect(notches(3, undefined).match(/<u /g)).toHaveLength(3);
});
