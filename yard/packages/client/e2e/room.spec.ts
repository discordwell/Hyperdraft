// What the core now gives the band and the stage as data, in the built page
// (screen T0; screen-core-asks items 1, 3 and 4): the rival's meter with the
// runner's face and its end glyph, the optional step's coin and "+10", the
// room's chips on its hazard (Pier Nine's water, Tar Street's fire, the
// cellar's drain, the coal heap, the Jungle's shacks), and the reward's
// receipt and the LOG drawer with no turn number (defect 8). Photographed at
// the three sizes into shots/v2/.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { hooks, watchErrors } from "./helpers.ts";

const OUT = new URL("../shots/v2/", import.meta.url).pathname;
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

test("the rival's meter: the runner's face, its boxes and the clue at its end", async ({ page }) => {
  for (const size of SIZES) {
    const errors = await open(page, { example: "client-sorkin-runner", at: "start" }, size);
    await expect(page.locator("[data-region=rival][data-meter-face=runner][data-meter-end=clue]")).toHaveCount(1);
    await expect(page.locator("[data-region=rival] [data-face=runner]")).toHaveCount(1);
    await shoot(page, "room-meter", size);
    expect(errors).toEqual([]);
  }
});

test("Pier Nine: the glovebox's coin and +10, and the cold water's chip on the water", async ({ page }) => {
  for (const size of SIZES) {
    const errors = await open(page, { example: "client-pier-nine", at: "start" }, size);
    await expect(page.locator("[data-reward=coin][data-reward-n='+10']")).toHaveCount(1);
    const at = await roomChips(page);
    expect(at, "the water's chip on its hazard").not.toBeNull();
    // Over the water's spot as the content stages it (screen M3 moved it from 0.56 to the hull at 0.75; this test still
    // said 0.56, screen fix 3), read from the observation, in the picture the app box draws.
    const o = await hooks(page, (y) => y.observation());
    if (o.screen.view !== "encounter" || o.screen.scene.at === null) throw new Error("no hazard");
    const spot = typeof o.screen.scene.at === "number" ? o.screen.scene.at : o.screen.scene.at.x;
    const app = (await page.locator("[data-region=app]").boundingBox())!;
    expect(Math.abs(at!.x - (app.x + spot * app.width) / page.viewportSize()!.width), `${size.width}: the chip over x ${spot}`).toBeLessThan(0.03);
    await shoot(page, "room-pier", size);
    expect(errors).toEqual([]);
  }
});

for (const [name, spec] of [
  ["room-tar", { example: "junk-and-targets", at: "start" }],
  ["room-cellar", { reference: "v2-cellar-open" }],
  ["room-coal", { example: "passed-by-fighting", at: "start" }],
  ["room-jungle", { example: "on-fill-and-swap", at: "start" }],
] as const) {
  test(`${name}: the room's chips stand on its hazard`, async ({ page }) => {
    for (const size of SIZES) {
      const errors = await open(page, spec, size);
      const o = await hooks(page, (y) => y.observation());
      if (o.screen.view !== "encounter") throw new Error("not an encounter");
      if (o.screen.scene.intent !== null) expect(await roomChips(page), `${name} at ${size.width}`).not.toBeNull();
      await shoot(page, name, size);
      expect(errors).toEqual([]);
    }
  });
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
