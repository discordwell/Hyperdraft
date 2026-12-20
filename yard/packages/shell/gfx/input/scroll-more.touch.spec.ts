// A list's scroll-more control on a phone (ui/ScrollMore.tsx `PHONE_STRIP`) stands whole inside its strip and the
// window, a tap's size: on the pages and drawers that scroll (the settings, the deck drawer, the study), at the four
// phone sizes, in both browsers.
// Regression (shell-mend, 2026-12-20; the phone verifiers): a 44 px button in a 44 px strip with a hairline on top
// reached a pixel below the window at every phone size (WebKit's settings and deck drawers, 603,387 64x44 at 932x430;
// 800x360 in Chromium).

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Win } from "./finger.ts";
import { opened } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no list");

/** Each scroll-more control drawn, by where it stands: its box against the window's. */
const controls = (page: Page, where: string) =>
  page.evaluate((w) =>
    [...document.querySelectorAll<HTMLElement>('[data-control="scroll-more"]')]
      .filter((b) => b.closest("[inert]") === null)
      .map((b) => {
        const r = b.getBoundingClientRect();
        return { where: w, top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: r.height, w: r.width, win: { w: innerWidth, h: innerHeight } };
      }),
  where);

for (const size of [
  { width: 750, height: 340 },
  { width: 800, height: 360 },
  { width: 844, height: 390 },
  { width: 932, height: 430 },
]) {
  test.describe(`at ${size.width}x${size.height}`, () => {
    test.use({ viewport: size });
    test("every scroll-more control stands whole in the window, a tap's size", async ({ page }) => {
      await opened(page);
      const seen: Awaited<ReturnType<typeof controls>> = [];
      // The title's settings.
      const settings = await page.evaluate(() => [...document.querySelectorAll('[data-control="settings"]')].some((b) => b.closest("[inert]") === null && b.getClientRects().length > 0));
      if (settings) {
        await page.locator('[data-control="settings"]:not([inert] *)').first().click();
        await page.waitForTimeout(300);
        seen.push(...(await controls(page, "settings")));
      }
      // The frames that scroll: a drawer open on a fight, the study.
      const ids = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.tags.some((t) => /^drawer/.test(t)) || f.id === "study").map((f) => f.id));
      for (const id of ids) {
        await page.evaluate((i) => {
          const w = window as unknown as Win;
          const fr = w.__yard.frames().find((x) => x.id === i)!;
          return w.__yard.loadSave(fr.save).then(() => w.__yard.place(fr.tags));
        }, id);
        await page.evaluate(() => (window as unknown as Win).__yard.settled());
        seen.push(...(await controls(page, id)));
      }
      test.skip(seen.length === 0, "nothing scrolls at this size");
      const faults = seen.filter((c) => c.top < 0 || c.left < 0 || c.bottom > c.win.h || c.right > c.win.w || c.h < 44 || c.w < 44).map((c) => `${c.where}: ${Math.round(c.left)},${Math.round(c.top)} ${c.w}x${c.h} in ${c.win.w}x${c.win.h} (bottom ${c.bottom})`);
      expect(faults).toEqual([]);
    });
  });
}
