// The first fight's guide by a finger on a phone held landscape (wiki/Tutorial.tsx; the YARD kit's design 2.5), for a
// game whose run opens with an introduction over its first fight and gives a guide (skipped for one that does not):
// the guide waits while the introduction covers the fight, so nothing of it lies over the introduction's controls.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { finger, opened, pressable, tap } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no run");

const guide = (page: Page) => page.evaluate(() => document.querySelector("[data-region=guide]")?.getAttribute("data-guide-step") ?? null);
const intro = (page: Page) => page.evaluate(() => document.querySelector("[data-region=intro]") !== null);

// Regression (shell-wiki verify, round 2): the guide was drawn while the run's introduction covered its fight. At 844 by
// 390 its box hid half of CONTINUE and its SKIP lay over CONTINUE's top: a tap there ended the guide for good and left
// the introduction up.
test.describe("a phone held landscape at 844 by 390", () => {
  test.use({ viewport: { width: 844, height: 390 } });
  test("a tap on the top of the introduction's CONTINUE goes on with it, and the guide comes after it", async ({ page, browserName }) => {
    await opened(page);
    test.skip((await page.locator('[data-control="new-run"]').count()) === 0, "the game draws its own title");
    await page.tap('[data-control="new-run"]');
    await page.tap('[data-setting="difficulty-regular"]');
    await pressable(page);
    await page.tap('[data-control="start"]');
    const up = await page.waitForSelector("[data-region=intro]", { timeout: 5_000 }).catch(() => null);
    test.skip(up === null, "the game's run opens with no introduction");
    test.skip((await page.evaluate(() => document.body.getAttribute("data-page-kind"))) !== "fight", "the introduction covers no fight");
    // A while for the guide to be drawn, as it is at once where nothing holds it back.
    await page.waitForTimeout(600);
    expect(await guide(page), "no guide over the introduction").toBeNull();
    const f = await finger(page, browserName);
    for (let i = 0; i < 12 && (await intro(page)); i++) {
      const top = await page.evaluate(() => {
        const r = document.querySelector('[data-region=intro] [data-control="intro-continue"]')!.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + 4 };
      });
      await tap(f, top);
      await page.waitForTimeout(300);
    }
    expect(await intro(page), "CONTINUE tapped at its top went on to the end").toBe(false);
    // A game with a guide holds its flag on this device from its first fight on (wiki/Tutorial.tsx `guideKey`).
    test.skip(!(await page.evaluate(() => Object.keys(localStorage).some((k) => /^yard\..+\.guide$/.test(k)))), "the game gives no guide");
    await expect(page.locator("[data-region=guide]"), "the guide comes once the introduction is gone, not ended by a tap meant for CONTINUE").toHaveCount(1);
  });
});
