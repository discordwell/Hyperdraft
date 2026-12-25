// The settings (src/ui/Settings.tsx) under a mouse and a finger: a volume is set where it is let go, a blow of the game's own is
// heard at it once, and Escape shuts the page with the slider in hand.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

test.skip(!process.env["YARD_GAME"], "no game is served: the contract page has no settings");
test.use({ hasTouch: true });

type Win = { readonly __yard: { ready(): Promise<void>; audio(): { readonly log: readonly { readonly from: string; readonly bus: string | null; readonly outcome: string }[] } | null } };

/** Takes the slider from one place to another, 0 to 1 of its length, and lets it go. */
type Slide = (page: Page, box: { readonly x: number; readonly y: number; readonly width: number; readonly height: number }, from: number, to: number) => Promise<void>;

const settings = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.startsWith("yard.") && k.endsWith(".settings"))!)!) as { music: number; effects: number });
/** The game's own effects a touch made since the last look (a look empties the log): its blow. The hand's other touches are the interface's, and what a title plays by itself is the page's. */
const blows = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.audio()!.log.filter((l) => l.from === "touch" && l.bus === "effects" && l.outcome === "played").length);

const at = (box: Parameters<Slide>[1], n: number) => [box.x + 8 + (box.width - 16) * n, box.y + box.height / 2] as const;
const WAYS: Readonly<Record<string, Slide>> = {
  "a mouse": async (page, box, from, to) => {
    await page.mouse.move(...at(box, from));
    await page.mouse.down();
    await page.mouse.move(...at(box, (from + to) / 2), { steps: 4 });
    // Let go beside it, as a hand does.
    await page.mouse.move(at(box, to)[0], box.y + box.height + 60, { steps: 4 });
    await page.mouse.up();
  },
  "a finger": (page, box, _, to) => page.touchscreen.tap(...at(box, to)),
};

for (const [by, slide] of Object.entries(WAYS))
  test(`by ${by} a volume is where it was let go, and one blow is heard at it`, async ({ page }) => {
    await page.goto("index.html?hooks=1");
    await page.waitForFunction(() => "__yard" in window);
    await page.evaluate(() => (window as unknown as Win).__yard.ready());
    await page.locator('[data-control="settings"]').first().click();
    for (const id of ["effects", "music"] as const) {
      const slider = page.locator(`input[data-setting="${id}"]`);
      await slider.scrollIntoViewIfNeeded();
      await blows(page);
      const box = (await slider.boundingBox())!;
      expect(box.height, "a finger's height").toBeGreaterThanOrEqual(40);
      // Where a volume is a row of ten blocks, each that lands on a slow hand's way is heard, and the last where it is let go.
      const blocks = Number(await slider.getAttribute("step")) === 10;
      await slide(page, box, 1, 0.4);
      await expect.poll(async () => (await settings(page))[id]).toBeCloseTo(0.4, 1);
      let heard = 0;
      await expect.poll(async () => (heard += await blows(page)), { timeout: 20_000 }).toBeGreaterThanOrEqual(1);
      await page.waitForTimeout(400);
      if (!blocks) expect(heard + (await blows(page)), "once").toBe(1);
    }
  });

// Regression (2026-12-23): a slider is an input as a field is, and with one in hand no key reached the page.
test("Escape shuts the settings with a slider in hand", async ({ page }) => {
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
