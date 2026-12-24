// The settings (src/ui/Settings.tsx) under a mouse (settings.spec.ts) and a finger (settings.touch.spec.ts): a volume is set
// where it is let go, a blow of the game's own is heard at it once, and Escape shuts the page with the slider in hand.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

type Win = { readonly __yard: { ready(): Promise<void>; audio(): { readonly log: readonly { readonly from: string; readonly bus: string | null; readonly outcome: string }[] } | null } };

/** Takes the slider from one place to another, 0 to 1 of its length, and lets it go. */
export type Slide = (page: Page, box: { readonly x: number; readonly y: number; readonly width: number; readonly height: number }, from: number, to: number) => Promise<void>;

const settings = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.startsWith("yard.") && k.endsWith(".settings"))!)!) as { music: number; effects: number });
/** The game's own effects heard since the last look, at no step of a run: its blow. The hand's own touches are the interface's. */
const blows = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.audio()!.log.filter((l) => l.bus === "effects" && l.outcome === "played").length);

export function volumes(slide: Slide, open: (page: Page) => Promise<void>): void {
  test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no settings");

  test("a volume is where it was let go, and one blow is heard at it", async ({ page }) => {
    await page.goto("index.html?hooks=1");
    await page.waitForFunction(() => "__yard" in window);
    await page.evaluate(() => (window as unknown as Win).__yard.ready());
    await open(page);
    for (const id of ["effects", "music"] as const) {
      const slider = page.locator(`input[data-setting="${id}"]`);
      await slider.scrollIntoViewIfNeeded();
      await blows(page);
      const box = (await slider.boundingBox())!;
      expect(box.height, "a finger's height").toBeGreaterThanOrEqual(40);
      // Where a volume is a row of ten blocks (Delve!), each that lands on a slow hand's way is heard, and the last where it is let go.
      const blocks = Number(await slider.getAttribute("step")) === 10;
      await slide(page, box, 1, 0.4);
      await expect.poll(async () => (await settings(page))[id]).toBeCloseTo(0.4, 1);
      const heard = expect.poll(() => blows(page), { timeout: 20_000 });
      await (blocks ? heard.toBeGreaterThanOrEqual(1) : heard.toBe(1));
      await page.waitForTimeout(400);
      if (!blocks) expect(await blows(page), "once").toBe(0);
    }
  });
}
