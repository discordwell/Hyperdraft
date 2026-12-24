// The numbers that fall off them in the lift: under its lamps, and each by itself.

import { expect, test } from "vitest";
import { type Fell, SUM, fallIn } from "../fight/talks.ts";

/** The cabin on a page of 1440, on one of 1280, and on a phone, where what is read is drawn larger: its lamps end at `top`. */
const ROOMS = [{ x: 1214, w: 210, top: 200, q: 1 }, { x: 1094, w: 170, top: 76, q: 1 }, { x: 900, w: 252, top: 90, q: 1.3 }] as const;
const TALL = 192, SHORT = 148, HIGH = 244;

// Of two who were hit there one number stood on the lamps, and its sum in the other number (a marker, 12-23).
test("two who are hit in the lift lose their numbers side by side, under the lamps and inside the cabin", () => {
  for (const { q, ...where } of ROOMS) for (const n of [8, 24, 120]) {
    const room = { ...where, h: HIGH }, mid = room.x + room.w / 2, all: Fell[] = [{ uid: "a", x: mid - 34, head: room.top + HIGH - TALL, n, sum: true }, { uid: "b", x: mid + 34, head: room.top + HIGH - SHORT, n, sum: true }];
    const at = fallIn(all, room, q), [a, b] = [at.get("a")!, at.get("b")!];
    const half = (size: number): number => ((0.4 + 0.6 * String(n).length) * size + 7 * q) / 2;
    expect(a.x + half(a.size)).toBeLessThanOrEqual(b.x - half(b.size));
    for (const o of [a, b]) {
      expect(o.top).toBeGreaterThan(room.top);
      expect(o.top + o.size + SUM.high * q).toBeLessThan(room.top + HIGH);
      expect([o.x - half(o.size) >= room.x, o.x + half(o.size) <= room.x + room.w]).toEqual([true, true]);
      expect(o.size).toBeGreaterThan(24);
    }
  }
});
