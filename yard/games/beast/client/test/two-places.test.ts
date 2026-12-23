// The low-security lockers and SCP-261 (low-security.tsx, machine.tsx): what a page puts into them has its room, at every size they are drawn at.

import { describe, expect, it } from "vitest";
import { lockersInside } from "../low-security.tsx";
import { machineInside } from "../machine.tsx";
import { STOPS } from "../stops.ts";

type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const DESK = [[1500, 800], [1280, 700], [1100, 600], [900, 480]] as const;
const PHONE = [[820, 280], [688, 192], [636, 236], [540, 260]] as const;
const within = (r: Rect, w: number, h: number): boolean => r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h;
const apart = (a: Rect, b: Rect): boolean => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
const allApart = (rs: readonly Rect[]): boolean => rs.every((a, i) => rs.slice(i + 1).every((b) => apart(a, b)));

describe("the lockers", () => {
  it.each([...DESK, ...PHONE])("%i by %i: each inside is clear of the others, on the wall, for one, two or three", (w, h) => {
    for (const n of [1, 2, 3]) {
      const inside = lockersInside(w, h, n);
      expect(inside).toHaveLength(n);
      expect(inside.every((r) => within(r, w, h))).toBe(true);
      expect(allApart(inside)).toBe(true);
    }
  });

  it("have room for a thing and its words on a phone", () => {
    for (const r of lockersInside(540, 260, 3)) expect([r.w >= 160, r.h >= 190]).toEqual([true, true]);
  });

  it("are shut before he has waited", () => expect(STOPS.chooses.shuts).toBeLessThanOrEqual(450));
});

describe("the machine", () => {
  it.each([...DESK, ...PHONE])("%i by %i: five hatches, the chute, the slot, none over another", (w, h) => {
    const m = machineInside(w, h);
    expect(m.hatches).toHaveLength(5);
    const parts = [...m.hatches, m.chute, m.slot];
    expect(parts.every((r) => within(r, w, h))).toBe(true);
    expect(allApart(parts)).toBe(true);
    expect([m.chute.w >= 130, m.chute.h >= 44]).toEqual([true, true]);
    expect(Math.min(...m.hatches.map((r) => r.h))).toBeGreaterThanOrEqual(88);
  });

  it("leaves room on a desk under each row for a tag that hangs over its rim", () => {
    for (const [w, h] of DESK) {
      const [first, , , under] = machineInside(w, h).hatches;
      expect(under!.y - first!.y - first!.h).toBeGreaterThanOrEqual(16);
    }
  });
});
