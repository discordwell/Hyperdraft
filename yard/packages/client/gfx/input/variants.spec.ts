// Variants in a real browser (BUILD.md V1; the owner, 2026-12-06, BRIEF 5.11: "let me play both the loose and the extra
// loose ones"): on NEW RUN the game's variants stand side by side above REGULAR and HARD, loose first, the address's
// chosen; a click or a tap chooses another; the run starts under the choice, the address and the page's title say it,
// and the fight's run bar carries its mark; a page of another variant refuses the save with a sentence and opens it on
// its own variant. By mouse and by touch, at 1440x900 and 1024x768.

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
    test(`a new run chooses its variant by ${touch ? "touch" : "mouse"} at ${size.width}x${size.height}`, async ({ browser }) => {
      const page = await pageFor(browser, size, touch);
      const errors = watchErrors(page);
      await page.goto("index.html?hooks=1&variant=extra-loose");
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      await hooks(page, (y) => y.ready());
      await hooks(page, (y) => y.setSpeed("instant"));
      await press(page, "[data-control=new-run]", touch);
      const options = page.locator("[data-region=variants] [role=radio]");
      await expect(options).toHaveCount(2);
      expect(await options.evaluateAll((els) => els.map((e) => e.getAttribute("data-variant")))).toEqual(["loose", "extra-loose"]);
      // The address preselects extra loose; the page's title names it.
      await expect(page.locator("[data-variant=extra-loose]")).toHaveAttribute("aria-checked", "true");
      await expect(page).toHaveTitle(/Four Dollars · Extra loose/);
      // Each option is whole and inside the window, and the difficulty buttons below it too.
      for (const sel of ["[data-variant=loose]", "[data-variant=extra-loose]", "[data-control=regular]", "[data-control=hard]"]) {
        const box = (await page.locator(sel).boundingBox())!;
        expect(box.x >= 0 && box.y >= 0 && box.x + box.width <= size.width && box.y + box.height <= size.height, `${sel} inside ${size.width}x${size.height}`).toBe(true);
      }
      await shot(page, `variants-new-run-${touch ? "touch" : "mouse"}`);
      // Another is chosen with one press, and the title follows.
      await press(page, "[data-variant=loose]", touch);
      await expect(page.locator("[data-variant=loose]")).toHaveAttribute("aria-checked", "true");
      await expect(page.locator("[data-variant=extra-loose]")).toHaveAttribute("aria-checked", "false");
      await expect(page).not.toHaveTitle(/Extra loose/);
      await press(page, "[data-variant=extra-loose]", touch);
      await press(page, "[data-control=hard]", touch);
      await expect(page.locator("body")).toHaveAttribute("data-screen", /intro|encounter/);
      const obs = await hooks(page, (y) => y.observation());
      expect(obs.run.tuning).toEqual({ name: "extra-loose", title: "Extra loose", isDefault: false });
      expect(obs.run.difficulty).toBe("hard");
      await expect(page).toHaveTitle(/Four Dollars · Extra loose/);
      expect(new URL(page.url()).searchParams.get("variant")).toBe("extra-loose");
      await hooks(page, (y) => y.settle());
      await expect(page.locator("[data-region=run-bar] [data-variant=extra-loose]")).toHaveCount(1);
      await shot(page, `variants-fight-${touch ? "touch" : "mouse"}`);
      expect(errors).toEqual([]);
      await page.context().close();
    });

test("a page of another variant refuses the save with a sentence, and opens it under its own", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1&variant=extra-loose");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.locator("[data-control=new-run]").click();
  await page.locator("[data-control=regular]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", /intro|encounter/);
  await page.goto("index.html?hooks=1&variant=loose");
  await hooks(page, (y) => y.ready());
  await expect(page.locator("[data-region=other-variant]")).toHaveText("Your saved run is Extra loose.");
  await expect(page.locator("[data-control=continue]")).toHaveCount(0);
  await shot(page, "variants-refused-save");
  await page.locator("[data-control=open-variant]").click();
  await page.waitForURL(/variant=extra-loose/);
  await hooks(page, (y) => y.ready());
  await page.locator("[data-control=continue]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", /intro|encounter/);
  const obs = await hooks(page, (y) => y.observation());
  expect(obs.run.tuning?.name).toBe("extra-loose");
  expect(errors).toEqual([]);
});
