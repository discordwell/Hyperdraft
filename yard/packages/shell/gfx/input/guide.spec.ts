// The first fight's guide (wiki/Tutorial.tsx; the YARD kit's design 2.5), on the game served, for a game that gives one
// (skipped for one that gives none): it runs in the first fight of a new run on a fresh browser and never comes back
// unasked, whichever way its fight is left.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Win } from "./finger.ts";
import { opened } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no run");

const guide = (page: Page) => page.evaluate(() => document.querySelector("[data-region=guide]")?.getAttribute("data-guide-step") ?? null);
const pageKind = (page: Page) => page.evaluate(() => document.body.getAttribute("data-page-kind"));

/** From the shell's title, a new run on Regular, past its introduction, to its first fight; false where none is reached. */
async function firstFight(page: Page): Promise<boolean> {
  await page.click('[data-control="new-run"]');
  await page.click('[data-setting="difficulty-regular"]');
  await page.click('[data-control="start"]');
  for (let i = 0; i < 30; i++) {
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    if ((await page.locator("[data-region=intro]").count()) > 0) {
      await page.click('[data-region=intro] [data-control="intro-continue"]');
      continue;
    }
    if ((await pageKind(page)) === "fight") return true;
    const ahead = await page.evaluate(() => (window as unknown as Win).__yard.ahead());
    const go = ahead.find((a) => a.page === "fight") ?? ahead[0];
    if (go === undefined) return false;
    await page.evaluate((key) => (window as unknown as Win).__yard.press(key), go.key);
  }
  return false;
}

// Regression (shell-wiki verify, round 1): its fight left by Settings' BACK TO THE TITLE, the guide's flag stayed at its
// step, since the guide was drawn on the game's screen alone and was gone before it saw the fight left; the next run's
// first fight showed it again.
test("the guide of a first fight left for the title does not come back in the next run", async ({ page }) => {
  await opened(page);
  test.skip((await page.locator('[data-control="new-run"]').count()) === 0, "the game draws its own title");
  expect(await firstFight(page)).toBe(true);
  const first = await page.waitForSelector("[data-region=guide]", { timeout: 5_000 }).catch(() => null);
  test.skip(first === null, "the game gives no guide");
  await page.click('[data-control="settings"]');
  await page.click('[data-control="to-title"]');
  await expect(page.locator('[data-control="new-run"]')).toHaveCount(1);
  expect(await firstFight(page)).toBe(true);
  await page.waitForTimeout(600);
  expect(await guide(page)).toBeNull();
});
