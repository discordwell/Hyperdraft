// The last ship before the city hides some of its lights on the first two maps.

import { expect, test } from "vitest";
import { book } from "../../content/game.ts";
import { beforeRect } from "../../look/city/before.ts";
import { CITY, lampOf } from "../../look/city/draw.ts";
import { GREAT, staysOf } from "../../look/city/order.ts";
import type { CityHangs } from "../berths.ts";

const LAST = Object.keys(book.groups).filter((id) => book.groups[id]?.act === book.numbers.acts && book.groups[id]?.rank === "boss");
test("a light that the ship before the city hides goes out after all that are in sight, but for the six great ones", () => {
  const hidden = new Set<number>();
  for (const id of LAST) for (const near of ["far", "middle"] as const) {
    const at = beforeRect(id, { x: 500, y: 500 * CITY, w: 1000, near } as CityHangs)!;
    for (let q = 0; q < 40; q++) { const lamp = lampOf(near, q); if (Math.abs(lamp.x - at.x) < at.w && Math.abs(lamp.y - at.y) < at.h && !GREAT.has(q)) hidden.add(q); }
  }
  expect(hidden.size).toBeGreaterThan(0);
  for (const city of [1, 2, 3, 77]) {
    const stays = staysOf(city, 40), seen = stays.filter((_, q) => !GREAT.has(q) && !hidden.has(q));
    for (const q of hidden) expect(stays[q]).toBeLessThan(Math.min(...seen));
  }
});
