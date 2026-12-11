// The first game's one tuning in a real browser (the owner, 2026-12-08, BRIEF 5.19: "we shouldn't have two selectors for
// 'sort of more powerful' and 'even more powerful' ... I like the regular and hard selections"): NEW RUN offers REGULAR
// and HARD alone, whole and inside the window; an address that names a variant (an old link: `?variant=extra-loose`)
// changes nothing; the fight's run bar carries no variant mark; and a save of the old extra loose continues on the one
// tuning. By mouse and by touch, at 1440x900 and 1024x768. The variant mechanism the harness's other games use is held
// by the unit tests on a test game (test/run/variants.test.ts).

import { readFileSync } from "node:fs";
import type { Browser, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { hooks, shot, watchErrors } from "../../e2e/helpers.ts";

const SIZES = [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
] as const;

async function pageFor(browser: Browser, size: { readonly width: number; readonly height: number }, touch: boolean): Promise<Page> {
  const ctx = await browser.newContext({ viewport: size, hasTouch: touch, isMobile: false });
  return ctx.newPage();
}

const press = (page: Page, selector: string, touch: boolean): Promise<void> => (touch ? page.locator(selector).tap() : page.locator(selector).click());

for (const size of SIZES)
  for (const touch of [false, true])
    test(`a new run offers Regular and Hard alone, by ${touch ? "touch" : "mouse"} at ${size.width}x${size.height}`, async ({ browser }) => {
      const page = await pageFor(browser, size, touch);
      const errors = watchErrors(page);
      await page.goto("index.html?hooks=1&variant=extra-loose");
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      await hooks(page, (y) => y.ready());
      await hooks(page, (y) => y.setSpeed("instant"));
      await press(page, "[data-control=new-run]", touch);
      await expect(page.locator("[data-region=variants]")).toHaveCount(0);
      await expect(page.locator("[role=radio]")).toHaveCount(0);
      await expect(page).not.toHaveTitle(/loose/i);
      for (const sel of ["[data-control=regular]", "[data-control=hard]"]) {
        const box = (await page.locator(sel).boundingBox())!;
        expect(box.x >= 0 && box.y >= 0 && box.x + box.width <= size.width && box.y + box.height <= size.height, `${sel} inside ${size.width}x${size.height}`).toBe(true);
      }
      await shot(page, `one-tuning-new-run-${touch ? "touch" : "mouse"}`);
      await press(page, "[data-control=hard]", touch);
      await expect(page.locator("body")).toHaveAttribute("data-screen", /intro|encounter/);
      const obs = await hooks(page, (y) => y.observation());
      expect(obs.run.tuning).toBeNull();
      expect(obs.run.difficulty).toBe("hard");
      await hooks(page, (y) => y.settle());
      await expect(page.locator("[data-region=run-bar] [data-variant]")).toHaveCount(0);
      await shot(page, `one-tuning-fight-${touch ? "touch" : "mouse"}`);
      expect(errors).toEqual([]);
      await page.context().close();
    });

test("a save of the old extra loose continues on the one tuning", async ({ page }) => {
  const errors = watchErrors(page);
  const saved = readFileSync(new URL("../../test/shared/old-saves/extra-loose.board.json", import.meta.url), "utf8").trim();
  await page.goto("index.html?hooks=1");
  await page.evaluate((text) => {
    localStorage.clear();
    localStorage.setItem("yard.noir.save", text);
  }, saved);
  await page.reload();
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.locator("[data-control=continue]").click();
  await hooks(page, (y) => y.settle());
  const obs = await hooks(page, (y) => y.observation());
  expect(obs.run.tuning).toBeNull();
  expect([obs.run.act, obs.run.day]).toEqual([1, 2]);
  expect(errors).toEqual([]);
});

// The 4d look: at 1024 a pointer left resting where the title's NEW RUN stood opened HARD's tooltip above HARD, over
// REGULAR, the choice beside it. It opens below HARD, and REGULAR stays clear.
for (const size of SIZES)
  test(`HARD's tooltip leaves REGULAR clear at ${size.width}x${size.height}`, async ({ browser }) => {
    const page = await pageFor(browser, size, false);
    const errors = watchErrors(page);
    await page.goto("index.html?hooks=1");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await hooks(page, (y) => y.ready());
    await page.locator("[data-control=new-run]").click();
    await page.locator("[data-control=hard]").hover();
    const tip = page.locator("[data-tip-open=Hard]");
    await expect(tip).toBeVisible();
    const t = (await tip.boundingBox())!;
    const r = (await page.locator("[data-control=regular]").boundingBox())!;
    const h = (await page.locator("[data-control=hard]").boundingBox())!;
    expect(t.x < r.x + r.width && r.x < t.x + t.width && t.y < r.y + r.height && r.y < t.y + t.height, JSON.stringify({ t, r })).toBe(false);
    expect(t.y).toBeGreaterThanOrEqual(h.y + h.height);
    expect(errors).toEqual([]);
    await page.context().close();
  });
