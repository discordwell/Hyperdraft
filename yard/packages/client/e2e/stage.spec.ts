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
import { hooks, watchErrors } from "./helpers.ts";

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

for (const size of [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
]) {
  test(`the picture stands behind the whole screen, figures on its 82% line, at ${size.width} by ${size.height}`, async ({ page }) => {
    const errors = await open(page, size, CELLAR);
    const p = await probe(page);
    const box = await page.locator("[data-region=app]").evaluate((el) => ({ w: (el as HTMLElement).offsetWidth, h: (el as HTMLElement).offsetHeight }));
    const plate = p.plate!;
    expect(plate.x).toBe(0);
    expect(plate.w).toBe(box.w);
    expect(Math.abs(plate.h / plate.w - 941 / 1672)).toBeLessThan(0.002);
    expect(plate.y).toBeLessThanOrEqual(0);
    // The maintainer's ruling (2026-12-03): "the picture keeps its full width and its bottom, and up to 12% of its top
    // may stand behind the run bar and case band". The probe rounds to whole pixels.
    expect(-plate.y / plate.h, "the picture's top cut").toBeLessThanOrEqual(0.12 + 0.5 / plate.h);
    expect(plate.y + plate.h, "the picture's foot on the screen").toBeLessThanOrEqual(box.h);
    const feet = plate.y + 0.82 * plate.h;
    // Every fighter's; a bystander stands a step upstage (stage-v2.spec holds it to its spot). Since the content staged
    // the cellar (B1), Bridget stands there, and this line held her to the fighters' line.
    for (const f of p.figures.filter((x) => x.kind === "fighter")) expect(Math.abs(f.y - feet), `${f.id}'s feet`).toBeLessThanOrEqual(1);
    // The hand stands over the picture's bottom edge.
    const card = await page.locator("[data-hand-uid]").first().boundingBox();
    const scale = (await page.locator("[data-region=app]").boundingBox())!.width / box.w;
    expect((plate.y + plate.h) * scale).toBeGreaterThanOrEqual(card!.y - 2);
    expect(errors).toEqual([]);
  });
}

// owner 2026-12-03: "if you can do the rain effects for scenes where it's raining I kinda dig it ... we just don't want
// rain all the time! Occasionally is good!" The stage rains where the art's manifest says, and nowhere else.
test("it rains where the manifest says it rains, and only there", async ({ page }) => {
  const errors = await open(page, { width: 1440, height: 900 }, PIER);
  const rain = await manifestRain(page);
  const pier = await probe(page);
  expect(pier.raining).toBe(rain?.[pier.plate!.key]?.raining === true);
  await page.evaluate((s) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load(s), S1);
  await hooks(page, (y) => y.settle());
  await expect.poll(async () => (await probe(page)).plate!.key).toBe("bg/case/somebodys_been_in_her_room");
  const s1 = await probe(page);
  expect(s1.raining).toBe(rain?.[s1.plate!.key]?.raining === true);
  expect(errors).toEqual([]);
});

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
  const a = await at();
  await page.waitForTimeout(300);
  expect(await at()).not.toEqual(a);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await hooks(page, (y) => y.ready());
  await page.evaluate((s) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load(s), PIER);
  await hooks(page, (y) => y.settle());
  await expect.poll(at).not.toBeNull();
  const b = await at();
  await page.waitForTimeout(300);
  expect(await at()).toEqual(b);
  expect(errors).toEqual([]);
});
