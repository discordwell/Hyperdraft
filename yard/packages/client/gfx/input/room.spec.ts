// What the core now gives the band and the stage as data, in the built page
// (screen T0; screen-core-asks items 1, 3 and 4): the rival's meter with the
// runner's face and its end glyph, the optional step's coin and "+10", the
// room's chips on its hazard (Pier Nine's water, Tar Street's fire, the
// cellar's drain, the coal heap, the Jungle's shacks), and the reward's
// receipt and the LOG drawer with no turn number (defect 8). Photographed at
// the three sizes into shots/v2/.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { hooks, watchErrors } from "../../e2e/helpers.ts";

const OUT = new URL("../out/shots/v2/", import.meta.url).pathname;
const SIZES = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
] as const;

type Size = (typeof SIZES)[number];

async function open(page: Page, spec: unknown, size: Size): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize(size);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate((s) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load(s), spec);
  await hooks(page, (y) => y.settle());
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => [...document.images].every((i) => i.complete))).toBe(true);
  return errors;
}

async function shoot(page: Page, name: string, size: Size): Promise<void> {
  await page.screenshot({ path: `${OUT}${name}-${size.width}x${size.height}.png` });
}

/** The room's chip row's centre as a share of the picture, and where its foot stands as a share of the screen's height. */
async function roomChips(page: Page): Promise<{ x: number; bottom: number } | null> {
  const row = page.locator("[data-scene-chips][data-scene-at=hazard]");
  if ((await row.count()) === 0) return null;
  const b = (await row.boundingBox())!;
  const vw = page.viewportSize()!.width;
  return { x: (b.x + b.width / 2) / vw, bottom: (b.y + b.height) / page.viewportSize()!.height };
}

test("the reward's receipt and the LOG drawer name no turn", async ({ page }) => {
  for (const size of SIZES) {
    const errors = await open(page, { example: "wine-cellar", at: "end" }, size);
    await expect(page.locator("[data-region=receipt]")).toBeVisible();
    expect(await page.locator("[data-region=receipt]").innerText()).not.toMatch(/\bturns?\s*\d+/i);
    await shoot(page, "receipt", size);
    await page.keyboard.press("l");
    const log = page.locator("[role=dialog]");
    await expect(log).toBeVisible();
    expect(await log.innerText()).not.toMatch(/\bturns?\s*\d+/i);
    expect(await page.locator("[data-log-turn]").count()).toBeGreaterThan(1);
    await shoot(page, "log-drawer", size);
    expect(errors).toEqual([]);
  }
});
