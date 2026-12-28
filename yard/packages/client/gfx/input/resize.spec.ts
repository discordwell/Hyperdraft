// A window dragged on a large screen (the owner, 2026-12-06, BRIEF 5.13: "it'd be nice to handle resizing much more gracefully
// because right now it just kind of awkwardly pops in"). Every kind of page at every size is loops/resize.ts's.

import { expect, test } from "@playwright/test";
import { hooks, watchErrors } from "../../e2e/helpers.ts";

test.use({ deviceScaleFactor: 2, viewport: { width: 2560, height: 1440 } });

// Regression (ux look, 2026-12-06, defect 3): on a 5K screen (2560 by 1440 at ratio 2) the stage drew 4608 by 2880 and
// a drag resized and redrew that buffer before every paint, 20 frames a second. The stage is drawn no finer than the art
// is (stage/resolution.ts), so a drag that only changes the design box's scale leaves the buffer as it is.
test("a drag on a 5K window leaves the fight's stage the picture it drew, no finer than the art", async ({ page }) => {
  test.setTimeout(120_000);
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.load({ newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }));
  const canvas = page.locator("[data-region=backdrop] canvas:not([data-cinema])");
  const buffer = () => canvas.evaluate((c) => `${(c as HTMLCanvasElement).width}x${(c as HTMLCanvasElement).height}`);
  const drawn = [await buffer()];
  for (const k of [8, 16, 0]) {
    await page.setViewportSize({ width: 2560 - 16 * k, height: 1440 - 9 * k });
    await hooks(page, (y) => y.settle());
    drawn.push(await buffer());
  }
  expect(new Set(drawn).size, drawn.join(" ")).toBe(1);
  expect(Number(drawn[0]!.split("x")[1])).toBeLessThan(2880);
  expect(errors).toEqual([]);
});
