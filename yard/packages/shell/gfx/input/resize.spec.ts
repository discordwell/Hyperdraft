// Resizing, frame by frame (the owner, 2026-12-06, BRIEF 5.13: "it'd be nice to handle resizing much more gracefully
// because right now it just kind of awkwardly pops in"), on every kind of page the game's frames hold (one frame of
// each, gfx/resize.ts `screensOf`). The window is dragged, flung, snapped, taken in and out of full screen and zoomed,
// one frame per step with the page's clock stepped 16 ms a frame. Every frame, read after layout and before paint,
// must show: a stage that is never blank; a stage drawn at the size of the box it sits in, and the design box where
// the window puts it, both at most one frame behind; nothing moving more than the frame's change of size explains; no
// picture fetched again; and no error the page counts. Copied from the first game's client (gfx/input/resize.spec.ts),
// cut of its screens by name and its 5K stage test (the stage's resolution is the stage's own tests' to hold).

import { expect, test } from "@playwright/test";
import type { Motion } from "../resize.ts";
import { analyze, openPage, play, screensOf, settle, summarize } from "../resize.ts";

const DPR = 1;
const HOLD = 70;
const at = (w: number, h: number, z = 1, hold = HOLD) => ({ w: Math.round(w / z), h: Math.round(h / z), dpr: DPR * z, hold });
const steps = (from: readonly [number, number], to: readonly [number, number], n: number) =>
  Array.from({ length: n }, (_, i) => ({ w: Math.round(from[0] + ((to[0] - from[0]) * (i + 1)) / n), h: Math.round(from[1] + ((to[1] - from[1]) * (i + 1)) / n), dpr: DPR }));

/** One motion of every kind a player makes, short: a drag across the 1280 line, a fling, a snap, full screen, zoom. */
const SWEEP: Motion = {
  name: "sweep",
  what: "drag 1440 to 1200, fling to 1024 by 768, snap to 1920 by 1080, full screen on a laptop, 125% zoom, back",
  steps: [...steps([1440, 900], [1200, 900], 12), at(1200, 900), ...steps([1200, 900], [1024, 768], 4), at(1024, 768), at(1920, 1080), at(1512, 862), at(1512, 982), at(1440, 900, 1.25), at(1440, 900)],
};

type Hooks = { __yard: { errors(): readonly string[] } };

test("resizing every kind of page: never blank, the stage and the layout in step with the window, nothing moving after", async ({ page }) => {
  test.setTimeout(600_000);
  const cdp = await openPage(page);
  const screens = await screensOf(page);
  expect(screens.length).toBeGreaterThan(0);
  for (const s of screens) {
    await test.step(s.name, async () => {
      await s.open(page);
      await settle(page, cdp, DPR);
      const { samples, fetched } = await play(page, cdp, SWEEP);
      expect(samples.length).toBeGreaterThan(SWEEP.steps.length);
      expect(summarize(analyze(samples, fetched), 5), s.name).toEqual([]);
      expect(await page.evaluate(() => (window as unknown as Hooks).__yard.errors()), s.name).toEqual([]);
    });
  }
});
