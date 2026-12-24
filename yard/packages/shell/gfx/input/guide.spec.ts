// The Tutorial that is one whole fight with the guide's words beside it (wiki/Tutorial.tsx; game.ts `GameClient.guided`), on
// the game served, for a game that has one (skipped for one that teaches another way): it opens by a press and never in a
// run's own fight, says its first step, and is left at any moment for where it was opened.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { begin, wayTo } from "../drive.ts";
import type { Win } from "./finger.ts";
import { opened, towardFight } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no run");

const GUIDED = '[data-region="lesson"][data-guided]';
const LEAVE = `${GUIDED} [data-control="lesson-skip"]`;
const pageKind = (page: Page) => page.evaluate(() => document.body.getAttribute("data-page-kind"));
const saved = (page: Page) => page.evaluate(() => Object.entries(localStorage).find(([k]) => /^yard\..+\.save$/.test(k))?.[1] ?? null);

/** Opens the Tutorial from the title by a press; skips a game whose Tutorial is another kind. */
async function tutorial(page: Page): Promise<void> {
  await page.locator(wayTo("regular")).or(page.locator('[data-control="new-run"]')).first().waitFor();
  const way = page.locator(wayTo("tutorial")).first();
  test.skip((await way.count()) === 0, "the game has no Tutorial");
  await way.click();
  await page.locator('[data-region="lesson"], [data-lesson-step]').first().waitFor({ timeout: 10_000 }).catch(() => undefined);
  test.skip((await page.locator(GUIDED).count()) === 0, "the game's Tutorial is no guided fight");
}

// The owner, 2026-12-24: "as well as a tutorial that you can click on".
test("a new run's first fight on a fresh browser has no guide in it", async ({ page }) => {
  await opened(page);
  await begin(page);
  for (let i = 0; i < 30 && (await pageKind(page)) !== "fight"; i++) {
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    if ((await page.locator("[data-region=intro]").count()) > 0) await page.click('[data-region=intro] [data-control="intro-continue"]');
    else if (!(await towardFight(page))) break;
  }
  expect(await pageKind(page)).toBe("fight");
  // A while for the guide to be drawn, as it would be at once.
  await page.waitForTimeout(600);
  expect(await page.locator("[data-region=guide], [data-region=lesson]").count()).toBe(0);
});

test("the Tutorial opens from the title with its first words, and Leave and Escape lead back to the title, with nothing saved", async ({ page }) => {
  await opened(page);
  for (const way of ["Leave", "Escape"] as const) {
    await tutorial(page);
    expect(await pageKind(page)).toBe("fight");
    // A game that says its steps on its own page has none for the shell to say.
    await expect(page.locator("[data-region=guide]")).toHaveCount((await page.locator(GUIDED).getAttribute("data-guided")) === "0" ? 0 : 1);
    if (way === "Leave") await page.click(LEAVE);
    else await page.keyboard.press("Escape");
    await expect.poll(() => pageKind(page), { message: way }).toBe("title");
    expect(await saved(page), way).toBeNull();
  }
});

test("over a saved run it leaves the save byte for byte, played in or not, and gives the run back", async ({ page }) => {
  await opened(page);
  await begin(page);
  await expect.poll(() => saved(page)).not.toBeNull();
  for (let i = 0; i < 12 && (await page.locator("[data-region=intro]").count()) > 0; i++) await page.click('[data-region=intro] [data-control="intro-continue"]');
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  const [save, kind] = [await saved(page), await pageKind(page)];
  await page.reload();
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  await tutorial(page);
  await page.evaluate(() => {
    const y = (window as unknown as Win).__yard;
    y.setSpeed("instant");
    for (let i = 0; i < 5; i++) {
      const next = y.legal()[0];
      if (next !== undefined) y.act(next.key);
    }
  });
  expect(await saved(page)).toBe(save);
  await page.click(LEAVE);
  await expect.poll(() => pageKind(page)).toBe("title");
  expect(await saved(page)).toBe(save);
  await page.locator(wayTo("continue")).first().click();
  await expect.poll(() => pageKind(page)).toBe(kind);
});
