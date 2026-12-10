// The page starts before the file beside it that names the build's commit answers (app/build.ts). Regression (HI check,
// 2026-12-09): main.tsx awaited build.json before it made the store and the test hooks, so a page opened as every loop
// opens one (goto, then `__yard.ready()` at once) had no hooks while the file was slow, and on a loaded machine a gate's
// resize sweep on the second game's lane failed: "reward could not be swept: ... Cannot read properties of undefined
// (reading 'ready')". A player's page drew nothing until the file answered too. Here the file answers 1.5 s late: the
// hooks are there once the page has loaded, `ready()` waits for the commit, and the title names it after.

import { expect, test } from "@playwright/test";

type Win = { __yard?: { ready(): Promise<void> } };

test("the page and its hooks start before build.json answers, and the commit comes after", async ({ page }) => {
  await page.route("**/build.json", async (r) => {
    await new Promise((done) => setTimeout(done, 1500));
    await r.continue();
  });
  await page.goto("index.html?hooks=1");
  expect(await page.evaluate(() => (window as unknown as Win).__yard !== undefined), "the hooks once the page has loaded").toBe(true);
  await page.evaluate(() => (window as unknown as Win).__yard!.ready());
  const commit = await page.evaluate(async () => {
    const r = await fetch("build.json", { cache: "no-store" });
    return r.ok ? ((await r.json()) as { commit: string | null }).commit : null;
  });
  if (commit !== null) await expect(page).toHaveTitle(new RegExp(`· ${commit.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`));
});
