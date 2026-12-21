// The design box's forms (layout/screens.ts `Form`, `FORMS`, `boxFor`, `boxOf`, `smallestFor`; the YARD kit, DESIGN
// 1.2). The desk box is held to a frozen copy of `boxFor` as it stood before the phone form, over a grid of windows:
// a desk game's every rectangle is the same to the bit. The phone box is the window itself at scale 1 on the phones
// the kit names, and a game is given only the forms it lists.

import { describe, expect, it } from "vitest";
import type { DesignBox } from "../src/game.ts";
import type { Form, Size } from "../src/layout/screens.ts";
import { FORMS, MIN_SCALE, NARROW, WIDE, between, boxFor, boxOf, smallestFor } from "../src/layout/screens.ts";

/** `boxFor` as it stood on yard-kit before the phone form (3e81700a0), copied whole: the desk box's reference. */
function frozenBoxFor(viewport: Size): { readonly ok: true; readonly box: Omit<DesignBox, "form"> } | { readonly ok: false; readonly reason: "landscape" } {
  const W = { w: 1440, h: 900 };
  const N = { w: 1024, h: 768 };
  const clamp01 = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);
  const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));
  const size = { w: clamp(viewport.w, N.w, W.w), h: clamp(viewport.h, N.h, W.h) };
  const scale = Math.min(viewport.w / size.w, viewport.h / size.h);
  if (scale < 0.6) return { ok: false, reason: "landscape" };
  return {
    ok: true,
    box: {
      size,
      scale,
      offset: { x: (viewport.w - size.w * scale) / 2, y: (viewport.h - size.h * scale) / 2 },
      fx: clamp01((size.w - N.w) / (W.w - N.w)),
      fy: clamp01((size.h - N.h) / (W.h - N.h)),
    },
  };
}

/** Windows from a phone held upright to a 5K screen, in uneven steps, with the edges of both ranges and fractions. */
function grid(): readonly Size[] {
  const ws = [1, 200, 320, 390, 430, 568, 600, 614, 614.4, 615, 667, 712, 750, 800, 844, 932, 1000, 1023, 1024, 1025, 1100, 1280, 1366, 1439, 1440, 1441, 1600, 1920, 2560, 3840, 5120, 1024.5, 1234.567];
  const hs = [1, 200, 300, 340, 360, 390, 430, 460, 460.8, 461, 500, 600, 700, 720, 767, 768, 769, 800, 844, 899, 900, 901, 1000, 1080, 1440, 2160, 2880, 777.77];
  return ws.flatMap((w) => hs.map((h) => ({ w, h })));
}

describe("the desk form", () => {
  it("is today's box to the bit at every window of a grid, and says it is the desk's", () => {
    let compared = 0;
    for (const v of grid()) {
      const was = frozenBoxFor(v);
      for (const now of [boxFor(v), boxFor(v, "desk"), boxOf(v, ["desk"]), boxOf(v, [])]) {
        if (!was.ok) {
          // No box where there was none. Which ask `boxOf` gives is its own (below): a turn only where turning fits.
          expect(now.ok, `${v.w}x${v.h}`).toBe(false);
          continue;
        }
        expect(now.ok, `${v.w}x${v.h}`).toBe(true);
        if (!now.ok) continue;
        const { form, ...rest } = now.box;
        expect(form).toBe("desk");
        // Object.is on every number: the same double, not a close one.
        expect(Object.is(rest.scale, was.box.scale) && Object.is(rest.fx, was.box.fx) && Object.is(rest.fy, was.box.fy), `${v.w}x${v.h}`).toBe(true);
        expect(rest).toStrictEqual(was.box);
        compared++;
      }
    }
    expect(compared).toBeGreaterThan(1500);
    for (const v of grid()) if (!frozenBoxFor(v).ok) expect(boxFor(v), `${v.w}x${v.h}`).toEqual({ ok: false, reason: "landscape" });
  });

  it("keeps the desk's constants as its range", () => {
    expect(FORMS.desk).toEqual({ narrow: NARROW, wide: WIDE, minScale: MIN_SCALE });
  });
});

describe("the phone form", () => {
  // The phones the kit names: a screen's whole size (an installed app), and Safari's real landscape viewport (750x340).
  const PHONES: readonly Size[] = [
    { w: 844, h: 390 },
    { w: 932, h: 430 },
    { w: 800, h: 360 },
    { w: 750, h: 340 },
  ];

  it("is the window itself at scale 1 on every phone the kit names", () => {
    for (const v of PHONES) {
      const r = boxFor(v, "phone");
      expect(r.ok, `${v.w}x${v.h}`).toBe(true);
      if (!r.ok) continue;
      expect(r.box).toEqual({ size: v, scale: 1, offset: { x: 0, y: 0 }, fx: expect.any(Number), fy: expect.any(Number), form: "phone" });
    }
  });

  it("draws Chrome's landscape viewport under its toolbar at scale 1, and an iPhone SE's a little smaller", () => {
    const chrome = boxFor({ w: 800, h: 300 }, "phone");
    expect(chrome.ok && chrome.box.scale).toBe(1);
    const se = boxFor({ w: 667, h: 375 }, "phone");
    expect(se.ok && se.box.scale).toBeCloseTo(667 / 712, 6);
  });

  it("scales a window under its narrow size down to its least scale, then asks: turned when upright, too small when not", () => {
    const least = smallestFor(["phone"]);
    expect(boxFor(least, "phone").ok).toBe(true);
    expect(boxFor({ w: least.w - 1, h: least.h }, "phone")).toEqual({ ok: false, reason: "small" });
    expect(boxFor({ w: least.w, h: least.h - 1 }, "phone")).toEqual({ ok: false, reason: "small" });
    expect(boxFor({ w: 390, h: 844 }, "phone")).toEqual({ ok: false, reason: "turn" });
  });

  it("interpolates between() inside its own range", () => {
    const narrow = boxFor(FORMS.phone.narrow, "phone");
    const wide = boxFor(FORMS.phone.wide, "phone");
    if (!narrow.ok || !wide.ok) throw new Error("no phone box at its own sizes");
    expect([narrow.box.fx, narrow.box.fy, wide.box.fx, wide.box.fy]).toEqual([0, 0, 1, 1]);
    const a = { x: 0, y: 0, w: 100, h: 50 };
    const b = { x: 20, y: 10, w: 300, h: 150 };
    expect(between(a, b, narrow.box)).toEqual(a);
    expect(between(a, b, wide.box)).toEqual(b);
  });
});

describe("the box a game gets", () => {
  const BOTH: readonly Form[] = ["desk", "phone"];

  it("is the desk's wherever the desk fits, and the phone's where only the phone does", () => {
    for (const v of [{ w: 1024, h: 768 }, { w: 1440, h: 900 }, { w: 1920, h: 1080 }, { w: 1024 * MIN_SCALE + 1, h: 768 * MIN_SCALE + 1 }]) {
      expect(boxOf(v, BOTH)).toEqual(boxFor(v));
    }
    const phone = boxOf({ w: 844, h: 390 }, BOTH);
    expect(phone.ok && phone.box.form).toBe("phone");
  });

  it("never gives a game the phone box it did not ask for", () => {
    expect(boxOf({ w: 844, h: 390 }, ["desk"]).ok).toBe(false);
    expect(boxOf({ w: 390, h: 844 }, ["desk"]).ok).toBe(false);
  });

  // Regression (the YARD kit, 2026-12-20): the hosted King Below, a desk-only build, told a phone already held on its
  // side (844 by 390, 932 by 430) to "turn the device to landscape".
  it("never asks a window already on its side to turn, nor one that would not fit turned", () => {
    for (const forms of [["desk"], ["desk", "phone"]] as const) {
      for (const [w, h] of [[844, 390], [932, 430], [800, 360], [600, 250], [500, 300]] as const) {
        const r = boxOf({ w, h }, forms);
        if (!r.ok) expect(r.reason, `${forms.join("+")} at ${w}x${h}`).toBe("small");
      }
    }
    // Held upright, a desk-only game's phone fits neither way: no turn is asked for that would lead to a second ask.
    expect(boxOf({ w: 390, h: 844 }, ["desk"])).toEqual({ ok: false, reason: "small" });
    expect(boxOf({ w: 430, h: 932 }, ["desk"])).toEqual({ ok: false, reason: "small" });
    // Held upright and fitting turned: the desk's ask as it always was.
    expect(boxOf({ w: 500, h: 900 }, ["desk"])).toEqual({ ok: false, reason: "landscape" });
    expect(boxOf({ w: 900, h: 500 }, ["desk"]).ok).toBe(true);
  });

  it("asks a phone-form game held upright to turn, and one too small either way says so", () => {
    expect(boxOf({ w: 390, h: 844 }, BOTH)).toEqual({ ok: false, reason: "turn" });
    expect(boxOf({ w: 430, h: 932 }, BOTH)).toEqual({ ok: false, reason: "turn" });
    expect(boxOf({ w: 340, h: 750 }, BOTH)).toEqual({ ok: false, reason: "turn" });
    expect(boxOf({ w: 400, h: 300 }, BOTH)).toEqual({ ok: false, reason: "small" });
    expect(boxOf({ w: 200, h: 400 }, BOTH)).toEqual({ ok: false, reason: "small" });
  });

  it("fits the box inside the device's insets and places it there", () => {
    // An iPhone 14 held landscape with the page under its notch (viewport-fit=cover): 47 each side, the home bar's 21 below.
    const insets = { top: 0, right: 47, bottom: 21, left: 47 };
    const r = boxOf({ w: 844, h: 390 }, BOTH, insets);
    if (!r.ok) throw new Error("refused");
    expect(r.box.size).toEqual({ w: 750, h: 369 });
    expect(r.box.scale).toBe(1);
    expect(r.box.offset).toEqual({ x: 47, y: 0 });
    const top = boxOf({ w: 1440, h: 900 }, ["desk"], { top: 10, right: 0, bottom: 0, left: 0 });
    if (!top.ok) throw new Error("refused");
    expect(top.box.offset.y).toBeGreaterThanOrEqual(10);
    expect(top.box.offset.y + top.box.size.h * top.box.scale).toBeLessThanOrEqual(900 + 1e-9);
  });

  it("names as the smallest window the desk's for a desk game and the phone's for a phone game", () => {
    expect(smallestFor(["desk"])).toEqual({ w: 615, h: 461 });
    expect(smallestFor([])).toEqual({ w: 615, h: 461 });
    const both = smallestFor(BOTH);
    expect(both).toEqual(smallestFor(["phone"]));
    expect(boxOf(both, BOTH).ok).toBe(true);
    expect(boxOf({ w: both.w - 1, h: both.h }, BOTH).ok).toBe(false);
    expect(boxOf({ w: both.w, h: both.h - 1 }, BOTH).ok).toBe(false);
  });
});
