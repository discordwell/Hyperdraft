// A page opened a second time, by a reload and in another tab, its files kept by the browser as the site lets it (serve.ts
// `keeps`): it runs as it did the first time, and asks for no file that is not there.
//
// Regression (2026-12-24, ADDENDUM-560): the page put its import map in together with the files it names (src/app/early.ts
// `startScript`). Chromium read a script it had kept before the map counted, asked for its parts by names no file has, and
// the title stood there and answered no press. A page opened for the first time showed nothing of it.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

/** Nothing of the page before the script is left, and the app stands. */
const runs = (page: Page) => page.waitForFunction(() => document.querySelector("[data-early]") === null && document.querySelector('[data-region="app"]') !== null, null, { timeout: 40_000 });

test("whoever comes back has a page that answers, by a reload and in another tab", async ({ page, context }) => {
  test.setTimeout(150_000);
  const lost: string[] = [];
  context.on("response", (r) => void (r.status() >= 400 && lost.push(new URL(r.url()).pathname)));
  await page.goto("index.html");
  await runs(page);
  await page.reload();
  await runs(page);
  const other = await context.newPage();
  await other.goto(page.url());
  await runs(other);
  expect(lost, "files asked for in vain").toEqual([]);
});
