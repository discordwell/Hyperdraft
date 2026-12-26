// The box a page is drawn in (layout/screens.ts).

import { expect, it } from "vitest";
import type { Form } from "../src/layout/screens.ts";
import { FORMS, boxOf, smallestFor } from "../src/layout/screens.ts";

const BOTH: readonly Form[] = ["desk", "phone"];
const NOTCH = { top: 0, right: 47, bottom: 21, left: 47 };

// Ruling 5.12, the owner on 2026-12-06: "The side button to move on sometimes was clipped." A window wider than 1440 and
// shorter than 768 took its height as the box's, and the box clipped the bottom of every page.
it("stands whole in every window, and clear of a phone's notch", () => {
  let stood = 0;
  for (const forms of [["desk"], BOTH] as const)
    for (const fills of [false, true])
      for (const insets of [undefined, NOTCH])
        for (let w = 200; w <= 3840; w += 91)
          for (let h = 200; h <= 2160; h += 71) {
            const r = boxOf({ w, h }, forms, insets, fills);
            if (!r.ok) continue;
            stood++;
            const { size, scale, offset, form } = r.box, least = FORMS[form ?? "desk"].narrow, clear = insets ?? { top: 0, right: 0, bottom: 0, left: 0 }, at = `${w} by ${h}`;
            expect(Math.min(size.w - least.w, size.h - least.h), `${at}: room for what a page is drawn for`).toBeGreaterThanOrEqual(-0.001);
            expect(offset.x, at).toBeGreaterThanOrEqual(clear.left - 0.001);
            expect(offset.y, at).toBeGreaterThanOrEqual(clear.top - 0.001);
            expect(offset.x + size.w * scale, at).toBeLessThanOrEqual(w - clear.right + 0.001);
            expect(offset.y + size.h * scale, at).toBeLessThanOrEqual(h - clear.bottom + 0.001);
          }
  expect(stood).toBeGreaterThan(5000);
});

// The owner's window, 2026-12-22: at 1728 by 934 a plain band 117 px wide stood at each side of every page of both games he plays.
it("is as wide as the owner's window in a game that fills it", () => {
  const r = boxOf({ w: 1728, h: 934 }, BOTH, undefined, true);
  expect(r.ok && [r.box.size.w * r.box.scale, r.box.offset.x]).toEqual([expect.closeTo(1728, 5), expect.closeTo(0, 5)]);
});

// 2026-12-26, a player's look at a small phone: the page was drawn smaller than its window is high, with a plain band over and under it, and its rows lay on each other.
it("is as high as the window of a phone narrower than any page", () => {
  for (const [w, h] of [[640, 360], [667, 375]] as const) {
    const r = boxOf({ w, h }, BOTH);
    expect(r.ok && [r.box.form, r.box.size.h * r.box.scale, r.box.offset.y]).toEqual(["phone", expect.closeTo(h, 5), expect.closeTo(0, 5)]);
  }
});

// 2026-12-20: a game with no page for phones told one already held on its side to "turn the device to landscape".
it("asks a phone to turn only where it stands upright and turning helps", () => {
  const asks = (w: number, h: number, forms: readonly Form[]) => ((r) => (r.ok ? r.box.form : r.reason))(boxOf({ w, h }, forms));
  expect([asks(844, 390, BOTH), asks(390, 844, BOTH)]).toEqual(["phone", "turn"]);
  // 2026-12-25: an iPhone SE's window in Safari, whose bars are gone when it is turned, was told to find a bigger screen.
  expect(asks(375, 553, BOTH)).toBe("turn");
  expect([asks(844, 390, ["desk"]), asks(390, 844, ["desk"])]).toEqual(["small", "small"]);
  expect([asks(1024, 768, BOTH), asks(500, 900, ["desk"])]).toEqual(["desk", "landscape"]);
  for (const forms of [["desk"], BOTH] as const) {
    const { w, h } = smallestFor(forms);
    expect([boxOf({ w, h }, forms).ok, boxOf({ w: w - 1, h }, forms).ok, boxOf({ w, h: h - 1 }, forms).ok]).toEqual([true, false, false]);
  }
});
