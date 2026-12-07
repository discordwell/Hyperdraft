// The coach's margin notes (run/hub/Margin.tsx, office-and-city.md §8) stand where they are read: inside the window,
// and only over the place they teach. Regression (tidy, 2026-12-06, from the earlier looks): at 1024 "Spend a card for
// its symbols instead." ran off the right edge and "Days off are earned: close a case first." was clipped; the office's
// "The map is the way out." stayed over Study's and Rest's looks, and the map's notes over the Fence's, since a day
// off's look is drawn over the place it was opened from.

import { expect, test } from "@playwright/test";
import { openDayOff } from "../../e2e/drive.ts";
import { hooks, watchErrors } from "../../e2e/helpers.ts";
import { frameObs, frameWhere, loadFrame } from "./frames.ts";

const note = "[data-region=margin-note]";

test("a fight's spend note stands inside the window at 1024 by 768", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  // As a run the player continues, with a new profile: every note untaught.
  await loadFrame(page, ["turn-start", "case:wine_cellar"], { save: true });
  await hooks(page, (y) => y.settle());
  await hooks(page, (y) => y.clock.freeze());
  // Each note before the spend clip's stands its 6 s and goes.
  for (let i = 0; i < 4 && (await page.locator(`${note}[data-note=spend]`).count()) === 0; i++) {
    await expect(page.locator(note)).toHaveCount(1);
    await hooks(page, (y) => y.clock.advance(6100));
  }
  const spend = page.locator(`${note}[data-note=spend]`);
  await expect(spend).toBeVisible();
  const r = (await spend.boundingBox())!;
  expect(r.x, "the note's left edge").toBeGreaterThanOrEqual(0);
  expect(r.x + r.width, "the note's right edge").toBeLessThanOrEqual(1024);
  expect(errors).toEqual([]);
});

test("the office's closed-day note stands inside the window at 1024 by 768", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  // An Act 1 office on a day no day off may be taken yet (rule 109): the cot and the lamp say CLOSED.
  const office = frameObs(["screen:office", "act:1"], (o) => o.screen.view === "board" && o.screen.offDutyNot !== null && o.screen.offDutyLeft > 0);
  await loadFrame(page, [office.id], { save: true });
  await hooks(page, (y) => y.settle());
  await page.keyboard.press("Escape");
  await hooks(page, (y) => y.clock.freeze());
  for (let i = 0; i < 6 && (await page.locator(`${note}[data-note=day-off-closed]`).count()) === 0; i++) {
    await expect(page.locator(note)).toHaveCount(1);
    await hooks(page, (y) => y.clock.advance(6100));
  }
  const closed = page.locator(`${note}[data-note=day-off-closed]`);
  await expect(closed).toBeVisible();
  const r = (await closed.boundingBox())!;
  expect(r.x, "the note's left edge").toBeGreaterThanOrEqual(0);
  expect(r.x + r.width, "the note's right edge").toBeLessThanOrEqual(1024);
  expect(r.y + r.height, "the note's foot").toBeLessThanOrEqual(768);
  expect(errors).toEqual([]);
});

test("no note stands over a day off's look: Rest and Study over the office, the Fence over the map", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  // An Act 1 office whose cot can be rested on today (Rest and Study are in the office, the Fence on the map).
  const office = frameWhere(["screen:office", "act:1"], (a) => a.t === "offDuty" && a.what === "rest");
  await loadFrame(page, [office.id], { save: true });
  await hooks(page, (y) => y.settle());
  await page.keyboard.press("Escape");
  // The office teaches its way out.
  await expect(page.locator(`${note}[data-note=office]`)).toBeVisible();
  for (const off of ["rest", "study"] as const) {
    await openDayOff(page, off);
    await expect(page.locator(note), `a note over ${off}'s look`).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.locator(`[data-region=dayoff-look]`)).toHaveCount(0);
    await expect(page.locator(`${note}[data-note=office]`), `the office's note back after ${off}'s look`).toBeVisible();
  }
  // On the map a note teaches the pins; the Fence's look covers the map, and no note stands over it.
  await page.locator("[data-thing=wall_map]").click();
  await expect(page.locator("[data-region=map]")).toBeVisible();
  await expect(page.locator(note)).toHaveCount(1);
  await openDayOff(page, "fence");
  await expect(page.locator(note), "a note over the Fence's look").toHaveCount(0);
  expect(errors).toEqual([]);
});
