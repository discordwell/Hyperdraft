// The title in a real browser: over a saved run REGULAR turns into the question in its own place, and the page is the
// window at every shape of it. The rule point by point is held by the unit tests (test/run/title.test.ts).

import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { hooks, watchErrors } from "../../e2e/helpers.ts";

test("REGULAR asks in its own place before it gives a saved run up, and CONTINUE goes on with it", async ({ page }) => {
  const errors = watchErrors(page);
  const saved = readFileSync(new URL("../../test/shared/old-saves/hosted.board.json", import.meta.url), "utf8").trim();
  await page.goto("index.html?hooks=1");
  await page.evaluate((text) => {
    localStorage.clear();
    localStorage.setItem("yard.noir.save", text);
  }, saved);
  await page.reload();
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await expect(page.locator("[data-control=continue]")).toContainText("day 3", { ignoreCase: true });
  const regular = page.locator("[data-control=regular]");
  // A double click is one press: the button asks, saying what is given up, and Escape turns it back.
  await regular.dblclick();
  await expect(regular).toHaveAttribute("data-asks", "true");
  await expect(regular).toContainText("day 3", { ignoreCase: true });
  await page.keyboard.press("Escape");
  await expect(regular).not.toHaveAttribute("data-asks", "true");
  await expect(page.locator("body")).toHaveAttribute("data-screen", "title");
  await page.locator("[data-control=continue]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "board");
  expect(errors).toEqual([]);
});

// Regression (2026-12-24): at 1280 by 720 a strip of bare ground 40 px wide stood at each side of the title's picture.
test("the title reaches the window's edges at every shape of it", async ({ page }) => {
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  for (const [width, height] of [[1280, 720], [1440, 900], [1728, 934], [1920, 1080], [1024, 768], [2560, 1080], [844, 390]] as const) {
    await page.setViewportSize({ width, height });
    await expect.poll(async () => { const b = (await page.locator("[data-region=title]").boundingBox())!; return [b.x, b.y, b.width, b.height].map((n) => Math.round(n) + 0); }).toEqual([0, 0, width, height]);
  }
});
