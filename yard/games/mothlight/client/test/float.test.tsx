// The lanterns a won fight leaves on the water: each card the front of one, and none smaller for it.
import { describe, expect, it } from "vitest";
import { boxFor, boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import client from "../index.tsx";
import { ABOVE, SITS } from "../pages/float.tsx";
import { fitCards, floatFit, roomOf } from "../pages/offers.tsx";
import { unitOf } from "../shore.tsx";

const page = (w: number, h: number, phone: boolean, n = 3) => {
  const got = phone ? boxOf({ w, h }, client.forms ?? [], { top: 0, right: 0, bottom: 0, left: 0 }, true, client.bleeds) : boxFor({ w, h });
  if (!got.ok) throw new Error("no such window");
  const box = got.box, room = roomOf(box, true, false, true), u = unitOf(box);
  return { room, plain: fitCards(n, room, u, phone), floats: floatFit(n, room, u, phone) };
};

describe("cards as lanterns on the water", () => {
  it("draws the cards of a reward as large as without them on the owner's desk, in one row", () => {
    const { plain, floats } = page(1728, 934, false);
    expect(floats?.cols).toBe(3);
    expect(floats!.size).toBeGreaterThanOrEqual(plain.size * 0.98);
  });

  it("leaves room under each card for the float it stands on", () => {
    for (const [w, h, phone] of [[1728, 934, false], [1440, 900, false], [844, 390, true]] as const) {
      const { room, floats } = page(w, h, phone);
      if (floats === null) continue;
      expect(floats.face.h * floats.size * (1 + ABOVE) + floats.face.w * floats.size * (phone ? SITS.phone : SITS.desk)).toBeLessThanOrEqual(room.h + 0.01);
    }
  });

  it("goes back to plain cards where a row of lanterns would make them too small to read", () => {
    expect(page(1728, 934, false, 12).floats).toBeNull();
    expect(floatFit(3, { w: 480, h: 180 }, 0.5, true)).toBeNull();
  });
});
