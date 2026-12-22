// The first fight's guide (wiki/Tutorial.tsx; the YARD kit's design 2.5), on the game served, for a game that gives one
// (skipped for one that gives none): it runs in the first fight of a new run on a fresh browser and never comes back
// unasked, whichever way its fight is left.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Win } from "./finger.ts";
import { opened, pressable } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no run");

const guide = (page: Page) => page.evaluate(() => document.querySelector("[data-region=guide]")?.getAttribute("data-guide-step") ?? null);
const pageKind = (page: Page) => page.evaluate(() => document.body.getAttribute("data-page-kind"));
/** Whether this browser holds the guide's flag (wiki/Tutorial.tsx `guideKey`), as a game with a guide writes it in its first fight. */
const guided = (page: Page) => page.evaluate(() => Object.keys(localStorage).some((k) => /^yard\..+\.guide$/.test(k)));

/** From the shell's title, a new run on Regular: START, once the page of it takes a press (`GameClient.settleMs`). */
async function begin(page: Page): Promise<void> {
  await page.click('[data-control="new-run"]');
  await page.click('[data-setting="difficulty-regular"]');
  await pressable(page);
  await page.click('[data-control="start"]');
}

/** A new run (`begin`), past its introduction, to its first fight; false where none is reached. */
async function firstFight(page: Page): Promise<boolean> {
  await begin(page);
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

// Regression (shell-wiki verify, round 2): the guide was drawn while the run's introduction covered its fight, its ring
// round a slot under the introduction and its words beside it; on a phone its SKIP lay over CONTINUE.
test("the guide waits while the run's introduction covers the first fight, and comes once it is gone", async ({ page }) => {
  await opened(page);
  test.skip((await page.locator('[data-control="new-run"]').count()) === 0, "the game draws its own title");
  await begin(page);
  const up = await page.waitForSelector("[data-region=intro]", { timeout: 5_000 }).catch(() => null);
  test.skip(up === null, "the game's run opens with no introduction");
  test.skip((await pageKind(page)) !== "fight", "the introduction covers no fight");
  // A while for the guide to be drawn, as it is at once where nothing holds it back.
  await page.waitForTimeout(600);
  expect(await guide(page), "no guide over the introduction").toBeNull();
  expect(await page.locator("[data-guide-ring]").count()).toBe(0);
  for (let i = 0; i < 12 && (await page.locator("[data-region=intro]").count()) > 0; i++) await page.click('[data-region=intro] [data-control="intro-continue"]');
  test.skip(!(await guided(page)), "the game gives no guide");
  await expect(page.locator("[data-region=guide]"), "the guide comes once the introduction is gone").toHaveCount(1);
});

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
