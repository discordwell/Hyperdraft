// A page whose drawing throws (src/app/stopped.tsx), on the game served, as a player has it: it says that it stopped, one
// press loads it anew into the run as it was saved, and where it stops again at once it offers the title and goes nowhere
// by itself. Regression (a stranger's run, 2026-12-24): the page went empty in the middle of a fight.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no run");

const STOPPED = '[data-region="stopped"]';

/** From now on the page throws as it next writes what it shows on its body: on this page, or on every one that comes. */
const plant = () => {
  document.body.setAttribute = () => {
    throw new Error("planted");
  };
};
const plantAhead = () => {
  if (sessionStorage.getItem("planted") === null) return;
  const real = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (name, value) {
    if (this === document.body) throw new Error("planted");
    real.call(this, name, value);
  };
};

const run = (page: Page): Promise<unknown> =>
  page.evaluate(() => {
    const slot = Object.keys(localStorage).find((k) => k.startsWith("yard.") && k.endsWith(".save"));
    return slot === undefined ? null : (JSON.parse(localStorage.getItem(slot)!) as { state: unknown }).state;
  });
const kind = (page: Page): Promise<string | null> => page.evaluate(() => document.body.getAttribute("data-page-kind"));

/** Begins a run as a player does, and then stops the page: gives the run as it is saved, and the errors the page told of. */
async function stopped(page: Page): Promise<{ readonly saved: unknown; readonly errors: readonly string[] }> {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(plantAhead);
  await page.goto("index.html");
  await page.click('[data-control="new-run"]');
  await page.click('[data-control="start"]');
  await expect.poll(() => run(page)).not.toBeNull();
  await expect.poll(() => kind(page)).not.toMatch(/title|newRun/);
  await page.evaluate(plant);
  // The settings, over whatever stands there.
  await expect(async () => {
    await page.keyboard.press("Escape");
    await expect(page.locator(STOPPED)).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 20_000 });
  return { saved: await run(page), errors };
}

test("it says so, and one press goes on in the run", async ({ page }) => {
  const { saved, errors } = await stopped(page);
  await expect(page.locator(STOPPED)).toContainText(/the page stopped\..*your run is saved\./i);
  // Whoever listens for a page's errors hears it as before.
  expect(errors).toContain("planted");
  await page.click(`${STOPPED} button`);
  await expect.poll(() => kind(page).catch(() => null), { timeout: 20_000 }).toMatch(/^(?!title|newRun)./);
  await expect(page.locator(STOPPED)).toHaveCount(0);
  expect(await run(page)).toEqual(saved);
});

test("where it stops again at once it offers the title, and goes there by a press alone", async ({ page }) => {
  await stopped(page);
  await page.evaluate(() => sessionStorage.setItem("planted", ""));
  let loads = 0;
  page.on("load", () => loads++);
  await page.click(`${STOPPED} button`);
  await expect(page.locator(STOPPED)).toContainText(/stopped again\..*your run is saved\./i, { timeout: 20_000 });
  await page.waitForTimeout(2000);
  expect(loads).toBe(1);
  await page.evaluate(() => sessionStorage.removeItem("planted"));
  await page.click(`${STOPPED} button`);
  await expect(page.locator('[data-control="continue"]')).toBeVisible({ timeout: 20_000 });
  expect(await kind(page)).toBe("title");
});
