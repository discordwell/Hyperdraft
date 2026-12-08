// Resizing, frame by frame (the owner, 2026-12-06, BRIEF 5.13: "it'd be nice to handle resizing much more gracefully
// because right now it just kind of awkwardly pops in"). Each kind of screen is opened, then the window is dragged,
// flung, snapped, taken in and out of full screen and zoomed, one frame per step with the client's clock stepped 16 ms
// a frame (gfx/resize.ts). Every frame, read after layout and before paint, must show: a stage that is never blank; a
// stage drawn at the size of the box it sits in, and the design box where the window puts it, both at most one frame
// behind; nothing (a figure, a plate, a panel) moving more than the frame's change of size explains, so nothing walks,
// slides or pops into place once the size has stopped changing; and no picture fetched again. Before the fix every
// screen's layout was a frame or two behind the window, the stage's figures walked up to 900 ms to their new places,
// and the Fence and the card reward swapped their columns for rows at 1280 wide in one frame.

import { expect, test } from "@playwright/test";
import { watchErrors } from "../../e2e/helpers.ts";
import type { Motion } from "../resize.ts";
import { SCREENS, analyze, openPage, play, settle, summarize } from "../resize.ts";
import { STAGE_MAX_RESOLUTION } from "../../src/stage/resolution.ts";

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

for (const s of SCREENS)
  test(`resizing ${s.name}: never blank, the stage and the layout in step with the window, nothing moving after`, async ({ page }) => {
    test.setTimeout(240_000);
    const errors = watchErrors(page);
    const cdp = await openPage(page);
    await s.open(page);
    await settle(page, cdp, DPR);
    const { samples, fetched } = await play(page, cdp, SWEEP);
    expect(samples.length).toBeGreaterThan(SWEEP.steps.length);
    expect(summarize(analyze(samples, fetched), 5)).toEqual([]);
    expect(errors).toEqual([]);
  });

// Regression (ux look, 2026-12-06, defect 3): on a 5K screen (2560 by 1440 at ratio 2) the stage drew 4608 by 2880 and
// a drag resized and redrew that buffer before every paint, 20 frames a second. The stage's resolution is capped at
// what the art holds (stage/resolution.ts), so a drag that only changes the design box's scale keeps one buffer.
test("a drag on a 5K window keeps the fight's stage at one buffer, the art's own resolution", async ({ page }) => {
  test.setTimeout(240_000);
  const errors = watchErrors(page);
  const cdp = await openPage(page);
  await SCREENS.find((s) => s.name === "fight")!.open(page);
  await settle(page, cdp, 2);
  const big = (w: number, h: number) => ({ w, h, dpr: 2 });
  const drag = (from: readonly [number, number], to: readonly [number, number], n: number) =>
    Array.from({ length: n }, (_, i) => big(Math.round(from[0] + ((to[0] - from[0]) * (i + 1)) / n), Math.round(from[1] + ((to[1] - from[1]) * (i + 1)) / n)));
  const motion: Motion = { name: "5k-drag", what: "full screen on a 5K display, an edge dragged in and out", steps: [{ ...big(2560, 1440), hold: 10 }, ...drag([2560, 1440], [2300, 1300], 12), ...drag([2300, 1300], [2560, 1440], 12)] };
  const { samples, fetched } = await play(page, cdp, motion);
  const sizes = new Set(samples.filter((s) => s.vw >= 2300 && s.canvas !== null).map((s) => `${s.canvas!.bw}x${s.canvas!.bh}`));
  expect([...sizes]).toEqual([`${1440 * STAGE_MAX_RESOLUTION}x${900 * STAGE_MAX_RESOLUTION}`]);
  expect(summarize(analyze(samples, fetched), 5)).toEqual([]);
  expect(errors).toEqual([]);
});
