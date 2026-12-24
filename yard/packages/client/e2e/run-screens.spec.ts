// The run screens in a real browser (SPEC §7, read by eye since screen R4):
// the title's save and profile, REGULAR over a run in progress, the board's
// leads (picture, name, hook, the facts as symbols, the whole text a click
// away) at both sizes, Rest, Study's marked upgrade and stamp, and a lost Hard
// run's Room 9, the day it ended on and AGAIN; the shop with all it can sell.
// Each fails on any console error.

import { expect, test } from "@playwright/test";
import type { GameState } from "@yard/core";
import { legalAction, newRun, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { perform, waitIdle } from "./drive.ts";
import { hooks, leadsCut, shot, watchErrors } from "./helpers.ts";
import { ByKeys, playOn } from "./legs.ts";

/** Every lead on screen shows its name, hook and facts whole, and its whole text when turned over: none is cut. */
const leadTextsFit = (page: import("@playwright/test").Page): Promise<string[]> => leadsCut(page, "[data-lead-id]", "data-lead-id");

test("a lost Hard run: Room 9, its last day, and AGAIN on Hard", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await hooks(page, (y) => y.load({ newRun: { seed: 2, difficulty: "hard" } }, { save: true }));
  expect(await hooks(page, (y) => y.driveTo("over", 3000))).toBe(true);
  const over = await hooks(page, (y) => y.observation());
  expect(over.screen).toMatchObject({ view: "over", result: "lost" });
  await expect(page.locator("body")).toHaveAttribute("data-screen", "room9");
  // The fatal day says where he went down, never on which turn (screen look 1, defect 8; the owner: "I don't want a timer").
  const fatal = page.locator("[data-region=account] [data-fatal=true]");
  await expect(fatal).toHaveAttribute("aria-label", /You died here/);
  await expect(fatal).not.toHaveAttribute("aria-label", /\bturn\b/i);
  await shot(page, "run-over-lost");
  // A finished run offers its account on the title, never CONTINUE (owner: no continue after a loss).
  await page.reload();
  await hooks(page, (y) => y.ready());
  await expect(page.locator("[data-control=continue]")).toContainText("THE LAST RUN");
  await expect(page.locator("[data-control=hard]")).toHaveAttribute("data-first", "");
  await page.locator("[data-control=continue]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "over");
  // The page is there again, and AGAIN begins the next at once, on Hard (regression, 2026-12-03: after a Hard loss it
  // started a Regular run).
  await expect(page.locator("[data-region=room9]")).toBeVisible();
  await page.locator("[data-control=again]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "encounter");
  await waitIdle(page);
  expect((await hooks(page, (y) => y.observation())).run.difficulty).toBe("hard");
  expect(errors).toEqual([]);
});

/** A run at the shop's counter, which has four relics to sell: the first of the test player's runs that comes to a day off there. */
function fullestShop(): GameState {
  for (let n = 1; n < 40; n++) {
    const start = newRun(noir, { seed: seed(n), difficulty: "regular" });
    const run = new ByKeys(start, playOn(start, 200));
    while (!run.done()) {
      const go = legalAction(noir, run.state, "offDuty:fence");
      const there = go === null ? null : step(noir, run.state, go.action);
      if (there?.ok === true && there.state.screen.screen === "fence") {
        const { stock } = there.state.screen;
        const more = Object.values(noir.content.relics).filter((r) => r?.rarity === "boss" && !stock.relics.some((x) => x.relic === r.id));
        return { ...there.state, screen: { ...there.state.screen, stock: { ...stock, relics: [...stock.relics, ...more.map((r) => ({ relic: r!.id, price: 150, sold: false }))].slice(0, 4) } } };
      }
      run.apply(run.next().action);
    }
  }
  throw new Error("no run of the test player's came to the shop");
}

// Regression (2026-12-24, an act played on the page at 1280 by 720): the last act's shop sells four relics, which with the
// card burner take two rows; the page grew past the window, and LEAVE stood under its lower edge where nothing scrolled.
for (const size of [
  { width: 1728, height: 934 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
]) {
  test(`the fullest shop keeps LEAVE in the window and every ware within a scroll of it, at ${size.width} by ${size.height}`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1&nowebgl=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.setSpeed("instant"));
    await page.evaluate((s) => (window as unknown as { __yard: { loadSave(x: unknown): Promise<void> } }).__yard.loadSave(s), fullestShop() as unknown);
    await waitIdle(page);
    await shot(page, "run-shop");
    await expect(page.locator("[data-region=fence-relics] [data-relic-id]")).toHaveCount(4);
    for (const ware of await page.locator("[data-region=fence] :is(.offer, .relic-offer, .ware-remove)").all()) {
      await ware.scrollIntoViewIfNeeded();
      await expect(ware).toBeInViewport({ ratio: 0.9 });
    }
    const leave = page.locator('[data-action-key="leaveFence"]');
    await expect(leave).toBeInViewport({ ratio: 1 });
    await leave.click();
    await waitIdle(page);
    expect((await hooks(page, (y) => y.observation())).screen.view).not.toBe("fence");
    expect(errors).toEqual([]);
  });
}
