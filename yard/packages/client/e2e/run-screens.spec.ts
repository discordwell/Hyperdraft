// The run screens in a real browser (SPEC §7, read by eye since screen R4):
// the title's save and profile, NEW RUN over a run in progress, the board's
// leads (picture, name, hook, the facts as symbols, the whole text a click
// away) at both sizes, Rest, Study's marked upgrade and stamp, and a lost Hard
// run's Room 9, its row of days and AGAIN. Each fails on any console error.

import { expect, test } from "@playwright/test";
import { perform, waitIdle } from "./drive.ts";
import { hooks, leadsCut, shot, watchErrors } from "./helpers.ts";

/** Every lead on screen shows its name, hook and facts whole, and its whole text when turned over: none is cut. */
const leadTextsFit = (page: import("@playwright/test").Page): Promise<string[]> => leadsCut(page, "[data-lead-id]", "data-lead-id");

test("a lost Hard run: Room 9, its days, and AGAIN on Hard", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await hooks(page, (y) => y.load({ newRun: { seed: 2, difficulty: "hard" } }, { save: true }));
  expect(await hooks(page, (y) => y.driveTo("over", 3000))).toBe(true);
  const over = await hooks(page, (y) => y.observation());
  expect(over.screen).toEqual({ view: "over", result: "lost" });
  await expect(page.locator("body")).toHaveAttribute("data-screen", "room9");
  await page.locator("[data-control=room9-next]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "over");
  const days = page.locator("[data-region=account] [data-day-tile]");
  expect(await days.count()).toBeGreaterThan(0);
  // The fatal day says where he went down, never on which turn (screen look 1, defect 8; the owner: "I don't want a timer").
  const fatal = page.locator("[data-region=account] [data-fatal=true]");
  await expect(fatal).toHaveAttribute("aria-label", /went down/);
  await expect(fatal).not.toHaveAttribute("aria-label", /\bturn\b/i);
  await expect(page.locator("[data-region=fatal]")).toBeVisible();
  await shot(page, "run-over-lost");
  // A finished run offers its account on the title, never CONTINUE (owner: no continue after a loss).
  await page.reload();
  await hooks(page, (y) => y.ready());
  await expect(page.locator("[data-control=continue]")).toContainText("THE LAST RUN");
  await expect(page.locator("[data-control=new-run]")).toHaveClass(/spot-fill/);
  await page.locator("[data-control=continue]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "over");
  // AGAIN, FROM THE TOP opens the new-run screen on its epigraph (story v3 7.5; Her Mark stage 1's look, finding 11),
  // and HARD from there starts a Hard run (regression, 2026-12-03: AGAIN after a Hard loss started a Regular run).
  await page.locator("[data-control=again]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "newRun");
  await expect(page.getByText("her carbon copy smelled like both", { exact: false })).toBeVisible();
  await page.locator("[data-control=hard]").click();
  await waitIdle(page);
  expect((await hooks(page, (y) => y.observation())).run.difficulty).toBe("hard");
  // The finished run counts on the title.
  await page.reload();
  await hooks(page, (y) => y.ready());
  await expect(page.locator("[data-profile-runs]")).toHaveAttribute("data-profile-runs", "1");
  expect(errors).toEqual([]);
});
