// The LOOK setting (README "Skins"): the way a player compares the skins. Every screen in both skins is drawn by
// pnpm gfx (its sample in skin A, gfx/run.ts; the client's own screens, gfx/drawn/screens.spec.ts).

import { expect, test } from "@playwright/test";
import { hooks, watchErrors } from "../../e2e/helpers.ts";

// The LOOK setting is the way a player compares the skins: picking A saves it and reloads into A, a ?skin= on the page
// wins over the setting, and picking B again comes back to the default.
test("the LOOK setting switches the skin and keeps it across a reload", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await expect(page.locator("html")).toHaveAttribute("data-skin", "B");
  await page.locator("[data-control=settings]").click();
  await Promise.all([page.waitForEvent("load"), page.locator("[data-setting=skin-A]").click()]);
  await hooks(page, (y) => y.ready());
  await expect(page.locator("html")).toHaveAttribute("data-skin", "A");
  await page.reload();
  await hooks(page, (y) => y.ready());
  await expect(page.locator("html")).toHaveAttribute("data-skin", "A");
  await page.goto("index.html?hooks=1&skin=B");
  await hooks(page, (y) => y.ready());
  await expect(page.locator("html")).toHaveAttribute("data-skin", "B");
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await page.locator("[data-control=settings]").click();
  await Promise.all([page.waitForEvent("load"), page.locator("[data-setting=skin-B]").click()]);
  await hooks(page, (y) => y.ready());
  await expect(page.locator("html")).toHaveAttribute("data-skin", "B");
  expect(errors).toEqual([]);
});
