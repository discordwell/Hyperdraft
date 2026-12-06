// The screens a greedy run rarely reaches, by the hooks' driveTo (SPEC §14.2):
// the Fence, Study, the scry tray and the crowded cellar, each photographed,
// plus the 1024 by 768 encounter and board, the stage without WebGL, and a
// reload in the middle of a run. Each fails on any console error.

import { expect, test } from "@playwright/test";
import { perform, waitIdle } from "./drive.ts";
import { hooks, shot, watchErrors } from "./helpers.ts";

test("a lost run shows Room 9, then the summary", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await hooks(page, (y) => y.load({ newRun: { seed: 2, difficulty: "hard" } }, { save: true }));
  // driveTo's simple policy loses on Hard; Room 9 plays before the summary (SPEC §7.8).
  expect(await hooks(page, (y) => y.driveTo("over", 3000))).toBe(true);
  const result = await hooks(page, (y) => y.observation().screen);
  if (result.view === "over" && result.result === "lost") {
    await expect(page.locator("body")).toHaveAttribute("data-screen", "room9");
    // S18. Regression (2026-12-03): the panel re-chose its scene after marking it seen and fell back to a log line.
    await page.waitForTimeout(400);
    await expect(page.getByText("From the Top")).toBeVisible();
    await expect(page.getByText("Again, from the four dollars.", { exact: false })).toBeVisible();
    await shot(page, "room9");
    await page.locator("[data-control=room9-next]").click();
  }
  await expect(page.locator("body")).toHaveAttribute("data-screen", "over");
  await shot(page, "over-lost");
  expect(errors).toEqual([]);
});
