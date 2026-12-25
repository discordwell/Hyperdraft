// The settings under a mouse and its keys (settings-ways.ts).

import { expect, test } from "@playwright/test";
import { volumes } from "./settings-ways.ts";

const at = (box: { readonly x: number; readonly y: number; readonly width: number; readonly height: number }, n: number) => [box.x + 8 + (box.width - 16) * n, box.y + box.height / 2] as const;

volumes(
  async (page, box, from, to) => {
    await page.mouse.move(...at(box, from));
    await page.mouse.down();
    await page.mouse.move(...at(box, (from + to) / 2), { steps: 4 });
    // Let go beside it, as a hand does.
    await page.mouse.move(at(box, to)[0], box.y + box.height + 60, { steps: 4 });
    await page.mouse.up();
  },
  (page) => page.locator('[data-control="settings"]').first().click(),
);

// Regression (2026-12-23): a slider is an input as a field is, and with one in hand no key reached the page.
test("Escape shuts the settings with a slider in hand", async ({ page }) => {
  test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no settings");
  await page.goto("index.html?hooks=1");
  await page.locator('[data-control="settings"]').first().click();
  const slider = page.locator('input[data-setting="music"]');
  await slider.focus();
  await page.keyboard.press("ArrowLeft");
  // One step down from full: 5 of a hundred, or one block where a volume is a row of ten.
  await expect(slider).toHaveValue(String(100 - Number(await slider.getAttribute("step"))));
  await page.keyboard.press("Escape");
  await expect(slider).toHaveCount(0);
});
