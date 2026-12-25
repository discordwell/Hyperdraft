// The settings as his camera's own menu (camera-menu.tsx): all there is to set stands on the page in every window, each
// value one press away, and the close stands where the menu was opened.

import { describe, expect, it } from "vitest";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { formOf } from "../camera-menu.tsx";

const WINDOWS = [
  [1728, 934, "desk"], [1280, 720, "desk"], [1024, 768, "desk"], [2560, 1300, "desk"],
  [844, 390, "phone"], [667, 375, "phone"], [740, 360, "phone"], [932, 430, "phone"],
] as const;
const boxOf = (w: number, h: number, form: "desk" | "phone") => {
  const b = boxFor({ w, h }, form, true);
  if (!b.ok) throw new Error("no box");
  return b.box;
};

const inside = (r: Rect, w: number, h: number) => r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h;
const meet = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("the settings as his camera's menu", () => {
  it.each(WINDOWS)("has every setting and every way out on the page, a finger high on a phone: %i by %i", (w, h, kind) => {
    const { size } = boxOf(w, h, kind), form = formOf(size, kind === "phone", 7, 4), all = [form.head, ...form.rows, ...form.ways];
    for (const r of all) expect(inside(r, size.w, size.h), JSON.stringify(r)).toBe(true);
    // With the words larger a desk's lines are longer, for the note beside one.
    for (const r of formOf(size, kind === "phone", 7, 4, true).rows) expect(inside(r, size.w, size.h), JSON.stringify(r)).toBe(true);
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(meet(a, b), `${JSON.stringify(a)} on ${JSON.stringify(b)}`).toBe(false)));
    for (const r of [...form.rows, ...form.ways]) expect(r.h).toBeGreaterThanOrEqual(44);
    expect(form.sign + form.title + form.bars).toBeLessThanOrEqual(form.rows[0]!.w);
  });
});
