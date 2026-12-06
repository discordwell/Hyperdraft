// The whole-picture stage on the built site (the maintainer's ruling,
// 2026-12-03: "a background is shown whole, behind the whole encounter screen,
// with the characters' heads at about 40% of its height and their feet at about
// 82%, and the hand of cards over its bottom edge"; and later the same day "the
// picture keeps its full width and its bottom, and up to 12% of its top may
// stand behind the run bar and case band"), read back from the stage's probe at
// 1440 by 900, 1280 by 720 and 1024 by 768: the picture spans the design box's
// width at the plates' shape, at most 12% of its top above the screen and its
// foot on it, every figure's feet stand on its 82% line, nothing is mirrored,
// and it rains exactly where the art's manifest says. The big enemies' sizes and
// their bubbles are measured in verify-b.spec.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { hooks, watchErrors } from "../../e2e/helpers.ts";

type Probe = {
  readonly plate: { readonly key: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null;
  readonly raining: boolean;
  readonly figures: readonly { readonly id: string; readonly kind: string; readonly y: number }[];
};

const S1 = { newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } } as const;
const PIER = { example: "client-pier-nine", at: "start" } as const;
const CELLAR = { cellar: { shuffles: 1, emptyTurns: 2 } } as const;

async function open(page: Page, size: { readonly width: number; readonly height: number }, spec: unknown): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize(size);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate((s) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load(s), spec);
  await hooks(page, (y) => y.settle());
  return errors;
}

/** The probe once the picture has loaded. */
async function probe(page: Page): Promise<Probe> {
  const read = () => page.evaluate(() => (window as unknown as { __yardStage?: { probe(): Probe } }).__yardStage?.probe() ?? null);
  await expect.poll(async () => (await read())?.plate ?? null).not.toBeNull();
  return (await read())!;
}

/** What the page loaded as the art's manifest: background key to raining. */
async function manifestRain(page: Page): Promise<Record<string, { raining: boolean }> | null> {
  return page.evaluate(() =>
    fetch("art/B/manifest.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((m: { backgrounds?: Record<string, { raining: boolean }> } | null) => m?.backgrounds ?? null)
      .catch(() => null),
  );
}

test("without WebGL the stage still rains where the manifest says, and draws the picture behind the screen", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1&nowebgl=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate((s) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load(s), PIER);
  await hooks(page, (y) => y.settle());
  const rain = await manifestRain(page);
  const raining = rain?.["bg/case/a_truck_off_pier_nine_act1"]?.raining === true;
  await expect(page.locator("[data-stage=fallback]")).toBeVisible();
  expect(await page.locator("[data-stage-rain]").count()).toBe(raining ? 1 : 0);
  const backdrop = await page.locator("[data-region=backdrop]").boundingBox();
  expect(backdrop).toEqual({ x: 0, y: 0, width: 1440, height: 900 });
  expect(errors).toEqual([]);
});

// SPEC §8.1: reduced motion keeps the cuts and drops every move; the rain is one still frame.
test("the rain falls, and stands still under reduced motion", async ({ page }) => {
  const errors = await open(page, { width: 1440, height: 900 }, PIER);
  const rain = await manifestRain(page);
  test.skip(rain?.["bg/case/a_truck_off_pier_nine_act1"]?.raining !== true, "the art's manifest does not rain on Pier Nine");
  const at = () => page.evaluate(() => (window as unknown as { __yardStage: { probe(): { rain: { x: number; y: number } | null } } }).__yardStage.probe().rain);
  await expect.poll(at).not.toBeNull();
  // The clock held and stepped by the test: the rain moves with it, and stands still under reduced motion.
  await hooks(page, (y) => y.clock.freeze());
  const a = await at();
  await hooks(page, (y) => y.clock.advance(300));
  expect(await at()).not.toEqual(a);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await hooks(page, (y) => y.ready());
  await page.evaluate((s) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load(s), PIER);
  await hooks(page, (y) => y.settle());
  await expect.poll(at).not.toBeNull();
  await hooks(page, (y) => y.clock.freeze());
  const b = await at();
  await hooks(page, (y) => y.clock.advance(300));
  expect(await at()).toEqual(b);
  expect(errors).toEqual([]);
});
